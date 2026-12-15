"""Dependency-free candidate governance checks; not a trusted merge gate.

Reads tracked regular Git blobs at HEAD. Checks a deliberately limited subset
of inline Markdown relative paths, not anchors, external URLs or all syntax.
"""
import argparse
import posixpath
import re
import subprocess
import sys
import unittest
from urllib.parse import unquote

REQUIRED = (
    "AGENTS.md", "CLAUDE.md", "README.md", ".ai/README.md", ".ai/current.md",
    ".ai/core/workflow.md", ".ai/core/security.md", ".ai/core/engineering.md",
    ".ai/tasks/TEMPLATE.md", ".github/REVIEW_GUIDE.md", ".github/PROJECTS.md",
    ".github/POST-MERGE-SYNC.md", ".github/PULL_REQUEST_TEMPLATE.md",
    ".github/copilot-instructions.md", ".cursor/rules/governance.mdc",
    "docs/security/COMMIT-ATTRIBUTION-GUARD.md",
)
TEMPLATE = ".ai/tasks/TEMPLATE.md"
COPY = ".ai/tasks/active/example.md"
TEMPLATE_FIELDS = (
    "Task ID / assignment ID", "Owner authority / scope", "Observed base / head",
    "Context / development / publication / security",
    "Local workspace / competing writes", "## Requirement and expected outcome",
    "## Approved scope and acceptance", "## Technical decisions",
    "## Current checkpoint and agent contributions", "## Validation and review",
    "## Handoff", "Current / pending work", "Task phase", "Verified & Complete",
)
ENGINEERING = ".ai/core/engineering.md"
ENGINEERING_HEADINGS = (
    "## Understand the task", "## First-development startup",
    "## Decision and approval matrix", "## Architecture and decision records",
    "## Implementation standards", "## Risk-based validation",
    "## Definition of Ready", "## Self-review and correction",
    "## Definition of Done and handoff",
)
WORKFLOW = ".ai/core/workflow.md"
WORKFLOW_HEADINGS = (
    "## Task lifecycle and foundation transition", "## Repository-only acceptance",
    "## Agent switching and recovery", "## Checkpoints and validation",
)
LINK = re.compile(r"(?<!!)\[[^\]\n]+\]\((<[^>\n]+>|[^()\s]+)(?:\s+['\"][^'\"]*['\"])?\)")
FENCE = re.compile(r"^\s{0,3}(" + chr(96) + r"{3,}|~{3,})")
INLINE_CODE = re.compile(chr(96) + r"+[^" + chr(96) + r"]*" + chr(96) + r"+")
SCHEME = re.compile(r"^[a-zA-Z][a-zA-Z0-9+.-]*:")


def git(*args):
    return subprocess.check_output(["git", *args], stderr=subprocess.PIPE)


def regular_blobs():
    records = {}
    for entry in git("ls-tree", "-r", "-z", "HEAD").split(b"\0"):
        if not entry:
            continue
        meta, path = entry.split(b"\t", 1)
        mode, kind, sha = meta.decode("ascii").split()
        if mode in ("100644", "100755") and kind == "blob":
            records[path.decode("utf-8", errors="surrogateescape")] = sha
    return records


def relative_paths(text):
    fence = None
    for line in text.splitlines():
        marker = FENCE.match(line)
        if fence is not None:
            if marker and marker[1][0] == fence[0] and len(marker[1]) >= len(fence):
                if not line[marker.end():].strip():
                    fence = None
            continue
        if marker:
            fence = marker[1]
            continue
        if line.startswith(("    ", "\t")):
            continue
        line = INLINE_CODE.sub("", line)
        for match in LINK.finditer(line):
            target = match[1].strip("<>")
            if SCHEME.match(target) or target.startswith("//"):
                continue
            target = unquote(target.split("#", 1)[0].split("?", 1)[0])
            if target:
                yield target


def link_errors(source, text, regular):
    dirs = set()
    for path in regular:
        parent = posixpath.dirname(path)
        while parent:
            dirs.add(parent)
            parent = posixpath.dirname(parent)
    errors = []
    for target in relative_paths(text):
        resolved = posixpath.normpath(posixpath.join(posixpath.dirname(source), target))
        if (target.startswith("/") or "\\" in target or resolved == ".."
                or resolved.startswith("../")
                or (resolved not in regular and resolved not in dirs and resolved != ".")):
            errors.append(f"{source}: missing/unsafe relative target {target!r}")
    return errors


def contract_errors(documents, regular):
    errors = []
    for path in REQUIRED:
        if path not in regular or path not in documents:
            errors.append(f"Missing regular tracked governance document: {path}")
    for path, required in ((TEMPLATE, TEMPLATE_FIELDS), (ENGINEERING, ENGINEERING_HEADINGS),
                           (WORKFLOW, WORKFLOW_HEADINGS)):
        if path in documents:
            for marker in required:
                if marker not in documents[path]:
                    errors.append(f"{path}: missing contract marker {marker!r}")
    for path, text in sorted(documents.items()):
        errors.extend(link_errors(path, text, regular))
    if TEMPLATE in documents:
        errors.extend(link_errors(COPY, documents[TEMPLATE], regular))
    return errors


def run():
    records = regular_blobs()
    selected = set(REQUIRED)
    selected.update(p for p in records if p.endswith(".md") and
                    (p.startswith(".ai/tasks/active/") or p.startswith(".ai/core/")
                     or p == "AGENTS.md" or p.endswith("/AGENTS.md")
                     or p.endswith("/CLAUDE.md")))
    documents = {p: git("cat-file", "blob", records[p]).decode("utf-8")
                 for p in sorted(selected & records.keys())}
    errors = contract_errors(documents, records)
    for error in errors:
        print(error, file=sys.stderr)
    if errors:
        return 1
    print(f"Governance contract PASS: {len(documents)} committed documents; "
          "supported relative paths and template-copy location checked.")
    return 0


class GovernanceTests(unittest.TestCase):
    def test_relative_targets_and_fragment(self):
        self.assertEqual(link_errors(".ai/current.md", "[x](core/workflow.md#start)",
                                    {".ai/core/workflow.md"}), [])

    def test_missing_escape_and_absolute(self):
        self.assertEqual(len(link_errors(".ai/current.md",
                          "[missing](no.md) [escape](../../outside) [absolute](/README.md)",
                          {"README.md"})), 3)

    def test_external_anchor_and_examples_ignored(self):
        fence = chr(96) * 3
        sample = "[web](https://example.invalid) [section](#heading)\n"
        sample += fence + "\n[example](missing)\n" + fence + "\n"
        sample += chr(96) + "[code](missing)" + chr(96)
        self.assertEqual(list(relative_paths(sample)), [])

    def test_tracked_directory_and_encoded_path(self):
        self.assertEqual(link_errors("README.md", "[dir](docs/) [file](docs/a%20b.md)",
                                    {"docs/a b.md"}), [])

    def test_template_copy_detects_depth_change(self):
        regular = {".ai/core/workflow.md"}
        self.assertEqual(link_errors(TEMPLATE, "[workflow](../core/workflow.md)", regular), [])
        self.assertEqual(len(link_errors(COPY, "[workflow](../core/workflow.md)", regular)), 1)

    def test_missing_required_and_contract_markers(self):
        errors = contract_errors({TEMPLATE: "short"}, {TEMPLATE})
        self.assertTrue(any("Missing regular tracked" in x for x in errors))
        self.assertTrue(any("missing contract marker" in x for x in errors))

    def test_startup_and_lifecycle_contract_markers(self):
        documents = {ENGINEERING: "## Understand the task", WORKFLOW: "## Agent switching and recovery"}
        errors = contract_errors(documents, set(documents))
        for marker in ("## First-development startup", "## Architecture and decision records",
                       "## Task lifecycle and foundation transition", "## Repository-only acceptance"):
            self.assertTrue(any(marker in error for error in errors), marker)

    def test_symlink_target_is_not_regular(self):
        self.assertEqual(len(link_errors("README.md", "[x](link.md)", set())), 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        suite = unittest.defaultTestLoader.loadTestsFromTestCase(GovernanceTests)
        return 0 if unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful() else 1
    try:
        return run()
    except (OSError, ValueError, subprocess.CalledProcessError):
        print("Governance validation could not read committed Git evidence.", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
