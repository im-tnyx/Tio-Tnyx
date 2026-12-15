"""Offline adversarial tests; disposable Git fixtures never touch caller history."""
import copy
import importlib.util
import os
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
        self.env = dict(REPO="im-tnyx/Tnyx", PR_NUMBER="1", BASE_SHA="a" * 40,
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

    def git(self, *args, cwd=None, env=None, input=None):
        return subprocess.check_output(["git", *args], cwd=cwd or self.repo, text=True,
                                       stderr=subprocess.PIPE, env=env, input=input)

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

    def audit(self, script, *args, cwd=None):
        return subprocess.run(
            ["bash", str(ROOT / script), *args],
            cwd=cwd or self.repo, capture_output=True, text=True)

    def catchup(self, ref, head, cwd=None):
        return self.audit("scan_main_catchup.sh", ref, head, cwd=cwd)

    def parentless(self, message="clean root", **identity):
        # Disposable fixture object, not a real repository finalization.
        env = dict(os.environ, **identity)
        tree = self.git("rev-parse", "HEAD^{tree}").strip()
        root = self.git("commit-tree", tree, input=message + "\n", env=env).strip()
        self.git("checkout", "-q", "--detach", root)
        self.assertEqual(self.git("rev-list", "--count", root).strip(), "1")
        return root

    def test_main_catchup_supports_original_bootstrap_history(self):
        head = self.change("ordinary.txt")
        result = self.catchup("refs/heads/main", head)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_main_catchup_finds_missed_violation_before_clean_tip(self):
        self.git("commit", "-q", "--allow-empty", "-m", "feat: fixture\n\nMade-with: Cursor")
        bad_head = self.git("rev-parse", "HEAD").strip()
        head = self.change("ordinary.txt")
        self.assertEqual(self.checker("check_commit_attribution.sh", bad_head, head), 0)
        result = self.catchup("refs/heads/main", head)
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn(bad_head, result.stdout)

    def test_main_catchup_rejects_wrong_ref_head_and_invalid_input(self):
        head = self.change("ordinary.txt")
        for ref, candidate in (
            ("refs/heads/feature", head),
            ("refs/heads/main", self.base),
            ("refs/heads/main", "f" * 40),
            ("refs/heads/main", "invalid"),
            ("refs/heads/main", "0" * 40),
        ):
            with self.subTest(ref=ref, head=candidate):
                self.assertEqual(self.catchup(ref, candidate).returncode, 2)
        for args in ((), ("refs/heads/main",), ("refs/heads/main", self.base, head)):
            self.assertEqual(self.audit("scan_main_catchup.sh", *args).returncode, 2)

    def test_parentless_same_tree_root_passes_without_bootstrap_ancestry(self):
        old_tree = self.git("rev-parse", "HEAD^{tree}").strip()
        root = self.parentless()
        self.assertEqual(self.git("rev-parse", "HEAD^{tree}").strip(), old_tree)
        self.assertEqual(self.audit("check_commit_attribution.sh", "--root-inclusive", root).returncode, 0)
        self.assertEqual(self.catchup("refs/heads/main", root).returncode, 0)
        # The old object exists here but is not an ancestor; no anchor exclusion.
        result = self.audit("scan_push.sh", self.base, root)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Non-fast-forward history replacement detected", result.stdout)

    def test_root_author_committer_and_message_are_scanned(self):
        cases = (
            ("root message\n\nMade-with: Cursor", {}),
            ("root author", dict(GIT_AUTHOR_NAME="cursor[bot]",
                                 GIT_AUTHOR_EMAIL="bot@example.invalid")),
            ("root committer", dict(GIT_COMMITTER_NAME="cursor[bot]",
                                    GIT_COMMITTER_EMAIL="bot@example.invalid")),
        )
        for message, identity in cases:
            with self.subTest(message=message):
                root = self.parentless(message, **identity)
                for script, args in (
                    ("check_commit_attribution.sh", ("--root-inclusive", root)),
                    ("scan_main_catchup.sh", ("refs/heads/main", root)),
                    ("scan_push.sh", ("0" * 40, root)),
                    ("scan_push.sh", (self.base, root)),
                ):
                    result = self.audit(script, *args)
                    self.assertEqual(result.returncode, 1, (script, result.stderr))
                    self.assertIn(root, result.stdout)

    def test_root_human_credits_and_technical_mentions_are_preserved(self):
        root = self.parentless("Document Cursor settings\n\nCo-authored-by: Jane Developer <jane@example.com>")
        self.assertEqual(self.catchup("refs/heads/main", root).returncode, 0)

    def test_root_violation_survives_clean_descendant_and_replace_ref(self):
        root = self.parentless("root\n\nMade-with: Cursor")
        head = self.change("clean.txt")
        self.assertEqual(self.checker("check_commit_attribution.sh", root, head), 0)
        self.assertEqual(self.catchup("refs/heads/main", head).returncode, 1)
        clean = self.git("commit-tree", self.git("rev-parse", "HEAD^{tree}").strip(),
                         input="clean replacement\n").strip()
        self.git("replace", root, clean)
        self.assertEqual(self.catchup("refs/heads/main", head).returncode, 1)
        self.assertEqual(self.audit("scan_push.sh", "0" * 40, head).returncode, 1)

    def test_clean_root_descendant_violation_is_detected(self):
        root = self.parentless()
        self.git("commit", "-q", "--allow-empty", "-m", "later\n\nMade-with: Cursor")
        head = self.git("rev-parse", "HEAD").strip()
        for script, args in (
            ("scan_main_catchup.sh", ("refs/heads/main", head)),
            ("scan_push.sh", ("0" * 40, head)),
            ("scan_push.sh", (root, head)),
            ("scan_push.sh", (self.base, head)),
        ):
            self.assertEqual(self.audit(script, *args).returncode, 1, script)

    def test_all_roots_and_merged_side_history_are_scanned(self):
        bad = self.parentless("side root\n\nMade-with: Cursor")
        tree = self.git("rev-parse", "HEAD^{tree}").strip()
        merged = self.git("commit-tree", tree, "-p", self.base, "-p", bad,
                          input="clean merge message\n").strip()
        self.git("checkout", "-q", "--detach", merged)
        for script, args in (
            ("check_commit_attribution.sh", ("--root-inclusive", merged)),
            ("scan_main_catchup.sh", ("refs/heads/main", merged)),
            ("scan_push.sh", ("0" * 40, merged)),
            ("scan_push.sh", (self.base, merged)),
        ):
            result = self.audit(script, *args)
            self.assertEqual(result.returncode, 1, script)
            self.assertIn(bad, result.stdout)

    def test_fresh_clone_after_rewrite_needs_no_old_bootstrap_object(self):
        root = self.parentless()
        self.git("branch", "-f", "main", root)
        self.git("checkout", "-q", "main")
        fresh = Path(self.tmp.name) / "rewritten-clone"
        self.git("clone", "-q", "--single-branch", "--branch", "main",
                 self.repo.as_uri(), str(fresh), cwd=self.tmp.name)
        self.assertNotEqual(subprocess.run(
            ["git", "cat-file", "-e", self.base], cwd=fresh,
            capture_output=True).returncode, 0)
        self.assertEqual(self.catchup("refs/heads/main", root, cwd=fresh).returncode, 0)
        result = self.audit("scan_push.sh", "0" * 40, root, cwd=fresh)
        self.assertEqual(result.returncode, 0, result.stderr)
        # A new branch with an actual descendant must also work in this clone.
        self.git("-c", "user.name=Fixture Human", "-c", "user.email=human@example.invalid",
                 "-c", "commit.gpgsign=false", "commit", "-q", "--allow-empty", "-m", "new feature", cwd=fresh)
        head = self.git("rev-parse", "HEAD", cwd=fresh).strip()
        self.assertEqual(self.audit("scan_push.sh", "0" * 40, head, cwd=fresh).returncode, 0)

    def test_fast_forward_push_only_scans_introduced_commits(self):
        self.git("commit", "-q", "--allow-empty", "-m", "old violation\n\nMade-with: Cursor")
        before = self.git("rev-parse", "HEAD").strip()
        head = self.change("ordinary.txt")
        result = self.audit("scan_push.sh", before, head)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Fast-forward push", result.stdout)
        self.assertEqual(self.catchup("refs/heads/main", head).returncode, 1)
        self.git("commit", "-q", "--allow-empty", "-m", "new violation\n\nMade-with: Cursor")
        bad = self.git("rev-parse", "HEAD").strip()
        self.assertEqual(self.audit("scan_push.sh", head, bad).returncode, 1)
        clean_tip = self.change("later.txt")
        self.assertEqual(self.audit("scan_push.sh", head, clean_tip).returncode, 1)

    def test_rewind_is_detected_and_entire_remaining_history_is_audited(self):
        root = self.parentless("root\n\nMade-with: Cursor")
        before = self.change("ordinary.txt")
        self.git("checkout", "-q", "--detach", root)
        result = self.audit("scan_push.sh", before, root)
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn("Non-fast-forward history replacement detected", result.stdout)
        self.assertIn(root, result.stdout)

    def test_push_fetches_missing_before_and_fails_if_unavailable(self):
        head = self.change("ordinary.txt")
        fresh = Path(self.tmp.name) / "push-clone"
        self.git("clone", "-q", self.repo.as_uri(), str(fresh), cwd=self.tmp.name)
        # Create a previous-event object only in origin, after cloning.
        previous = self.git("commit-tree", self.git("rev-parse", "HEAD^{tree}").strip(),
                            input="previous event root\n").strip()
        self.assertNotEqual(subprocess.run(["git", "cat-file", "-e", previous],
                                          cwd=fresh, capture_output=True).returncode, 0)
        result = self.audit("scan_push.sh", previous, head, cwd=fresh)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Non-fast-forward history replacement detected", result.stdout)
        self.assertEqual(self.audit("scan_push.sh", "f" * 40, head, cwd=fresh).returncode, 2)

    def test_missing_parent_objects_fail_closed(self):
        head = self.change("ordinary.txt")
        (self.repo / ".git" / "objects" / self.base[:2] / self.base[2:]).unlink()
        for script, args in (
            ("check_commit_attribution.sh", ("--root-inclusive", head)),
            ("scan_main_catchup.sh", ("refs/heads/main", head)),
            ("scan_push.sh", ("0" * 40, head)),
            ("scan_push.sh", (self.base, head)),
        ):
            self.assertEqual(self.audit(script, *args).returncode, 2, script)

    def test_push_and_full_history_invalid_inputs_fail_closed(self):
        head = self.change("ordinary.txt")
        for args in ((), (self.base,), (self.base, head, self.base),
                     ("bad", head), (self.base, "bad"), ("0" * 40, "0" * 40),
                     (self.base, self.base), (self.base, "f" * 40)):
            with self.subTest(args=args):
                self.assertEqual(self.audit("scan_push.sh", *args).returncode, 2)
        for candidate in ("bad", "f" * 40, "0" * 40, "--all"):
            self.assertEqual(self.audit("check_commit_attribution.sh", "--root-inclusive", candidate).returncode, 2)

    def test_branch_deletion_is_explicitly_not_an_audit(self):
        result = self.audit("scan_push.sh", self.base, "0" * 40)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Deleted branch: no introduced commits to scan", result.stdout)

    def test_main_catchup_rejects_shallow_history(self):
        head = self.change("ordinary.txt")
        shallow = Path(self.tmp.name) / "shallow"
        self.git("clone", "-q", "--depth=1", self.repo.as_uri(), str(shallow),
                 cwd=self.tmp.name)
        self.assertEqual(self.catchup("refs/heads/main", head, cwd=shallow).returncode, 2)
        self.assertEqual(self.audit("check_commit_attribution.sh", "--root-inclusive", head, cwd=shallow).returncode, 2)
        for before in (self.base, "0" * 40):
            self.assertEqual(self.audit("scan_push.sh", before, head, cwd=shallow).returncode, 2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
