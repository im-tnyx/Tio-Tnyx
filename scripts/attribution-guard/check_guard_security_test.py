"""Offline adversarial tests; disposable Git fixtures never touch caller history."""
import copy
import importlib.util
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("publisher", ROOT / "publish_guard_checks.py")
publisher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publisher)


class PublicationTests(unittest.TestCase):
    def setUp(self):
        self.env = dict(REPO="im-tnyx/Tio-Tnyx", PR_NUMBER="1", BASE_SHA="a" * 40,
                        HEAD_SHA="b" * 40, RUN_ID="123", APP_SLUG=publisher.APP_SLUG,
                        GH_TOKEN="read-fixture", CHECKS_TOKEN="checks-fixture",
                        ATTRIBUTION="success", INTEGRITY="success", REGRESSION="success")
        self.live = dict(state="open", base=dict(ref="main", sha="a" * 40,
                         repo=dict(full_name=self.env["REPO"])), head=dict(sha="b" * 40))
        self.checks = {}
        self.writes = []
        self.reads = 0
        self.mutate_at = None
        self.bad_app = False
        self.bad_sha = False

    def api(self, token, method, path, data=None):
        if method == "GET":
            self.assertEqual(token, "read-fixture")
            self.reads += 1
            if self.mutate_at == self.reads:
                self.live["head"]["sha"] = "c" * 40
            return copy.deepcopy(self.live)
        self.assertEqual(token, "checks-fixture")
        self.writes.append(copy.deepcopy(data))
        if method == "POST":
            key = len(self.checks) + 1
            self.checks[key] = dict(data, id=key, app=dict(
                id=1 if self.bad_app else publisher.APP_ID, slug=publisher.APP_SLUG))
            if self.bad_sha:
                self.checks[key]["head_sha"] = "c" * 40
        else:
            key = int(path.rsplit("/", 1)[1])
            self.checks[key].update(data)
        return copy.deepcopy(self.checks[key])

    def run_publish(self, fresh=lambda base, head: None):
        publisher.publish(self.env, self.api, fresh)

    def test_exact_head_independent_results(self):
        self.env["INTEGRITY"] = "failure"
        self.run_publish()
        self.assertEqual([c["conclusion"] for c in self.checks.values()], ["success", "failure"])
        self.assertTrue(all(c["head_sha"] == self.env["HEAD_SHA"] for c in self.checks.values()))

    def test_app_id_is_verified_before_success(self):
        self.bad_app = True
        with self.assertRaises(ValueError):
            self.run_publish()
        self.assertFalse(any(x.get("conclusion") == "success" for x in self.writes))

    def test_returned_head_mismatch(self):
        self.bad_sha = True
        with self.assertRaises(ValueError):
            self.run_publish()
        self.assertFalse(any(x.get("conclusion") == "success" for x in self.writes))

    def test_stale_at_every_publication_boundary(self):
        for point in (1, 2, 3, 4):
            with self.subTest(point=point):
                self.setUp()
                self.mutate_at = point
                with self.assertRaises(ValueError):
                    self.run_publish()
                self.assertFalse(any(c.get("conclusion") == "success" for c in self.checks.values()))

    def test_missing_or_failed_steps_never_succeed(self):
        for outcome in ("failure", "cancelled", "skipped", "", None):
            self.setUp()
            self.env["REGRESSION"] = outcome
            self.run_publish()
            self.assertTrue(all(c["conclusion"] == "failure" for c in self.checks.values()))

    def test_closed_retargeted_or_changed_base(self):
        for key in ("closed", "retarget", "base", "repo"):
            self.setUp()
            if key == "closed": self.live["state"] = "closed"
            if key == "retarget": self.live["base"]["ref"] = "other"
            if key == "base": self.live["base"]["sha"] = "c" * 40
            if key == "repo": self.live["base"]["repo"]["full_name"] = "attacker/repo"
            with self.assertRaises(ValueError): self.run_publish()
            self.assertEqual(self.writes, [])

    def test_freshness_or_api_failure(self):
        def fail(*args): raise OSError("offline fixture")
        with self.assertRaises(OSError): self.run_publish(fail)
        self.assertEqual(self.writes, [])
        with self.assertRaises(OSError): publisher.publish(self.env, fail, lambda *_: None)

    def test_injection_and_wrong_repository(self):
        for key, value in (("PR_NUMBER", "1;false"), ("HEAD_SHA", "-h"),
                           ("APP_SLUG", "github-actions"), ("REPO", "attacker/repo")):
            env = dict(self.env, **{key: value})
            with self.assertRaises(ValueError): publisher.publish(env, self.api)
        self.assertEqual(self.writes, [])


class GitSecurityTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.repo = Path(self.tmp.name) / "fixture"
        self.git("init", "-q", "-b", "main", str(self.repo), cwd=self.tmp.name)
        self.git("config", "user.name", "Fixture Human")
        self.git("config", "user.email", "human@example.invalid")
        self.git("config", "commit.gpgsign", "false")
        self.git("commit", "-q", "--allow-empty", "-m", "fixture base")
        self.base = self.git("rev-parse", "HEAD").strip()
        self.git("remote", "add", "origin", str(self.repo))

    def git(self, *args, cwd=None):
        return subprocess.check_output(["git", *args], cwd=cwd or self.repo, text=True,
                                       stderr=subprocess.PIPE)

    def checker(self, script, base, head):
        return subprocess.run(["bash", str(ROOT / script), base, head], cwd=self.repo,
                              capture_output=True, text=True).returncode

    def change(self, path):
        target = self.repo / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text("fixture\n")
        self.git("add", "--", path)
        self.git("commit", "-q", "-m", "fixture change")
        return self.git("rev-parse", "HEAD").strip()

    def test_protected_paths_special_names_and_unrelated_changes(self):
        for path, result in (("scripts/attribution-guard/check.sh", 1),
                             ("scripts/attribution-guard/space\nname", 1),
                             (".github/workflows/another.yml", 1),
                             (".github/.gitattributes", 1), (".gitattributes", 1),
                             ("scripts/.gitattributes", 1), ("AGENTS.md", 1), (".claude/settings.json", 1), (".vscode/settings.json", 1), (".github/copilot/settings.json", 1), (".githooks/commit-msg", 1), (".cursor/rules/attribution.mdc", 1), ("docs/security/COMMIT-ATTRIBUTION-GUARD.md", 1), ("ordinary.txt", 0)):
            head = self.change(path)
            self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), result, path)
            self.git("reset", "--hard", self.base)

    def test_governance_contract_and_mutable_checkpoint_paths(self):
        for path in ("apps/example/AGENTS.md", "apps/example/CLAUDE.md",
                     ".ai/README.md", ".ai/core/workflow.md", ".ai/core/security.md",
                     ".ai/core/engineering.md", ".ai/tasks/TEMPLATE.md",
                     ".github/REVIEW_GUIDE.md", ".github/POST-MERGE-SYNC.md",
                     ".github/PULL_REQUEST_TEMPLATE.md", ".github/PROJECTS.md",
                     ".github/CODEOWNERS", "scripts/governance/check.py"):
            with self.subTest(path=path):
                head = self.change(path)
                self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), 1)
                self.git("reset", "--hard", self.base)
        for path in (".ai/current.md", ".ai/tasks/active/task.md", ".ai/evidence/receipt.md",
                     ".ai/archive/task.md", "README.md", "ordinary.txt"):
            with self.subTest(path=path):
                head = self.change(path)
                self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), 0)
                self.git("reset", "--hard", self.base)

    def test_agent_override_and_configuration_paths(self):
        protected = (
            "AGENTS.override.md", "apps/example/AGENTS.override.md",
            "CLAUDE.local.md", "apps/example/CLAUDE.local.md",
            ".github/instructions", ".github/instructions/example.instructions.md",
            ".github/agents", ".github/agents/reviewer.agent.md",
            ".github/prompts/setup.prompt.md", ".github/skills/example/SKILL.md",
            ".claude/rules/example.md", ".claude/settings.local.json",
            "apps/example/.claude/rules/nested.md", ".codex/config.toml",
            "apps/example/.codex/config.toml", ".agents/skills/example/SKILL.md",
            "apps/example/.agents/skills/example/SKILL.md",
            ".cursor/mcp.json", "apps/example/.cursor/rules/nested.mdc",
            ".cursorrules", ".cursorignore", ".cursorindexingignore",
            ".vscode/settings.local.json", "apps/example/.vscode/settings.json",
            "example.code-workspace", "CODEOWNERS", "docs/CODEOWNERS",
        )
        ordinary = (
            "apps/example/src/index.ts", "docs/architecture/README.md",
            "docs/decisions/001.md", "apps/example/package.json",
            ".ai/tasks/active/first-feature.md", ".ai/current.md",
            ".ai/evidence/first-feature.md", ".vscode/extensions.json",
            "docs/AGENTS.override.md.example",
        )
        for path, expected in [(p, 1) for p in protected] + [(p, 0) for p in ordinary]:
            with self.subTest(path=path):
                head = self.change(path)
                self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), expected)
                self.git("reset", "--hard", self.base)

    def test_mcp_configuration_paths_and_mutations(self):
        protected = (
            ".mcp.json", "apps/example/.mcp.json",
            ".vscode/mcp.json", "apps/example/.vscode/mcp.json",
        )
        ordinary = (
            "mcp.json", "apps/example/config/mcp.json",
            ".mcp.json.example", ".vscode/mcp.json.example",
            ".vscode/extensions.json", ".ai/tasks/active/task.md",
        )
        for path, expected in [(p, 1) for p in protected] + [(p, 0) for p in ordinary]:
            with self.subTest(path=path):
                head = self.change(path)
                self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), expected)
                self.git("reset", "--hard", self.base)

        self.base = self.change(".mcp.json")
        for operation in ("modify", "delete", "rename"):
            with self.subTest(operation=operation):
                self.git("reset", "--hard", self.base)
                if operation == "modify":
                    (self.repo / ".mcp.json").write_text("changed fixture\n")
                    self.git("add", "--", ".mcp.json")
                elif operation == "delete":
                    self.git("rm", "--", ".mcp.json")
                else:
                    self.git("mv", ".mcp.json", "mcp.json")
                self.git("commit", "-q", "-m", "fixture MCP mutation")
                head = self.git("rev-parse", "HEAD").strip()
                self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), 1)

    def test_governance_policy_rename_and_parent_replacement(self):
        self.base = self.change(".ai/core/engineering.md")
        self.git("mv", ".ai/core/engineering.md", ".ai/tasks-active.md")
        self.git("commit", "-q", "-m", "fixture governance rename")
        head = self.git("rev-parse", "HEAD").strip()
        self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), 1)
        self.git("reset", "--hard", self.base)
        self.git("rm", ".ai/core/engineering.md")
        replacement = self.repo / ".ai/core"
        replacement.parent.mkdir(parents=True, exist_ok=True)
        replacement.write_text("replacement\n")
        self.git("add", "--", ".ai/core")
        self.git("commit", "-q", "-m", "fixture governance parent replacement")
        head = self.git("rev-parse", "HEAD").strip()
        self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), 1)

    def test_deletion_rename_and_mode_change(self):
        self.base = self.change("scripts/attribution-guard/check.sh")
        for operation in ("delete", "rename", "mode"):
            self.git("reset", "--hard", self.base)
            if operation == "delete": self.git("rm", "scripts/attribution-guard/check.sh")
            if operation == "rename": self.git("mv", "scripts/attribution-guard/check.sh", "ordinary.txt")
            if operation == "mode": self.git("update-index", "--chmod=+x", "scripts/attribution-guard/check.sh")
            self.git("commit", "-q", "-m", "fixture mutation")
            head = self.git("rev-parse", "HEAD").strip()
            self.assertEqual(self.checker("check_guard_integrity.sh", self.base, head), 1)

    def test_current_base_and_behind_head(self):
        head = self.change("ordinary.txt")
        script = "check_attribution_base_freshness.sh"
        self.assertEqual(self.checker(script, head, head), 0)
        self.assertEqual(self.checker(script, self.base, head), 1)
        self.assertEqual(self.checker(script, head, self.base), 1)
        self.assertEqual(self.checker(script, "-h", head), 2)
        self.git("remote", "set-url", "origin", str(Path(self.tmp.name) / "absent"))
        self.assertEqual(self.checker(script, head, head), 2)

    def test_invalid_or_unavailable_commits_fail_closed(self):
        for script in ("check_guard_integrity.sh", "check_attribution_base_freshness.sh"):
            self.assertEqual(self.checker(script, self.base, "f" * 40), 2)
            self.assertEqual(self.checker(script, self.base, "bad"), 2)

    def catchup(self, ref, anchor, head, cwd=None):
        return subprocess.run(
            ["bash", str(ROOT / "scan_main_catchup.sh"), ref, anchor, head],
            cwd=cwd or self.repo, capture_output=True, text=True)

    def test_main_catchup_clean_range(self):
        head = self.change("ordinary.txt")
        result = self.catchup("refs/heads/main", self.base, head)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_main_catchup_finds_missed_violation_before_clean_tip(self):
        self.git("commit", "-q", "--allow-empty", "-m", "feat: fixture\n\nMade-with: Cursor")
        bad_head = self.git("rev-parse", "HEAD").strip()
        head = self.change("ordinary.txt")
        self.assertEqual(self.checker("check_commit_attribution.sh", bad_head, head), 0)
        result = self.catchup("refs/heads/main", self.base, head)
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn(bad_head, result.stdout)

    def test_main_catchup_rejects_wrong_ref_head_and_missing_anchor(self):
        head = self.change("ordinary.txt")
        for ref, anchor, candidate in (
            ("refs/heads/feature", self.base, head),
            ("refs/heads/main", self.base, self.base),
            ("refs/heads/main", "f" * 40, head),
            ("refs/heads/main", "invalid", head),
        ):
            with self.subTest(ref=ref, anchor=anchor, head=candidate):
                self.assertEqual(self.catchup(ref, anchor, candidate).returncode, 2)

    def test_main_catchup_rejects_unrelated_anchor(self):
        head = self.change("ordinary.txt")
        self.git("checkout", "-q", "--orphan", "unrelated")
        self.git("rm", "-q", "-rf", ".")
        self.git("commit", "-q", "--allow-empty", "-m", "unrelated root")
        unrelated = self.git("rev-parse", "HEAD").strip()
        self.git("checkout", "-q", "main")
        self.assertEqual(self.catchup("refs/heads/main", unrelated, head).returncode, 2)

    def test_main_catchup_rejects_shallow_history(self):
        head = self.change("ordinary.txt")
        shallow = Path(self.tmp.name) / "shallow"
        self.git("clone", "-q", "--depth=1", self.repo.as_uri(), str(shallow),
                 cwd=self.tmp.name)
        self.assertEqual(self.catchup("refs/heads/main", self.base, head, cwd=shallow).returncode, 2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
