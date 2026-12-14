"""Publish only validated, current-head results using the dedicated App token.

Only trusted-base code calls this module. PR files are never imported/executed.
Strict up-to-date branch protection remains necessary after publication.
"""
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

APP_ID = 5032971
APP_SLUG = "tio-attribution-guard"
REPOSITORY = "im-tnyx/Tio-Tnyx"


def api(token, method, path, payload=None):
    request = urllib.request.Request(
        "https://api.github.com/" + path,
        data=None if payload is None else json.dumps(payload).encode(),
        headers={"Authorization": "Bearer " + token,
                 "Accept": "application/vnd.github+json",
                 "X-GitHub-Api-Version": "2022-11-28",
                 "Content-Type": "application/json"}, method=method)
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def freshness(base, head):
    subprocess.run(["bash", str(Path(__file__).with_name(
        "check_attribution_base_freshness.sh")), base, head], check=True)


def publish(env, request=api, fresh=freshness):
    repo, pr = env["REPO"], env["PR_NUMBER"]
    base, head = env["BASE_SHA"], env["HEAD_SHA"]
    if (repo != REPOSITORY or env["APP_SLUG"] != APP_SLUG
            or not re.fullmatch(r"[1-9][0-9]*", pr)
            or not all(re.fullmatch(r"[0-9a-f]{40}", s) for s in (base, head))
            or not re.fullmatch(r"[1-9][0-9]*", env["RUN_ID"])):
        raise ValueError("Unexpected repository, App, or event metadata")
    prefix = "repos/" + repo
    opened = []

    def verify_live():
        fresh(base, head)
        live = request(env["GH_TOKEN"], "GET", prefix + "/pulls/" + pr)
        if not (live["state"] == "open" and live["base"]["ref"] == "main"
                and live["base"]["repo"]["full_name"] == repo
                and live["base"]["sha"] == base and live["head"]["sha"] == head):
            raise ValueError("PR closed, retargeted, or refs changed")

    def verify_check(check, name, check_id=None):
        if not (type(check["id"]) is int and check["id"] > 0
                and (check_id is None or check["id"] == check_id)
                and check["app"]["id"] == APP_ID
                and check["app"]["slug"] == APP_SLUG
                and check["name"] == name and check["head_sha"] == head):
            raise ValueError("Unexpected App check identity or target")

    try:
        verify_live()
        # Open both as non-successful; verify App ID before publishing success.
        for name, outcome in (("Commit attribution guard", env.get("ATTRIBUTION")),
                              ("Attribution guard integrity", env.get("INTEGRITY"))):
            check = request(env["CHECKS_TOKEN"], "POST", prefix + "/check-runs", {
                "name": name, "head_sha": head, "status": "in_progress",
                "external_id": env["RUN_ID"],
                "details_url": "https://github.com/" + repo + "/actions/runs/" + env["RUN_ID"]})
            verify_check(check, name)
            opened.append((check["id"], name, outcome))
        for check_id, name, outcome in opened:
            verify_live()
            conclusion = "success" if (outcome == "success" and
                                        env.get("REGRESSION") == "success") else "failure"
            result = request(env["CHECKS_TOKEN"], "PATCH", prefix + "/check-runs/" + str(check_id), {
                "status": "completed", "conclusion": conclusion,
                "output": {"title": name, "summary": "Trusted base " + base +
                           "; exact head " + head + "; result " + conclusion}})
            verify_check(result, name, check_id)
            if result["status"] != "completed" or result["conclusion"] != conclusion:
                raise ValueError("Check update was not confirmed")
        verify_live()
    except Exception:
        # Revoke results already published by this run if freshness/API validation
        # fails. Failed writes leave checks pending or previously written; strict
        # base freshness enforcement is required to close the post-write race.
        for check_id, _, _ in opened:
            try:
                request(env["CHECKS_TOKEN"], "PATCH", prefix + "/check-runs/" + str(check_id),
                        {"status": "completed", "conclusion": "failure"})
            except Exception:
                pass
        raise


if __name__ == "__main__":
    try:
        publish(os.environ)
    except Exception:
        # Never echo HTTP bodies, tokens, private key data, or untrusted metadata.
        print("Attribution check publication failed closed.", file=sys.stderr)
        sys.exit(2)
