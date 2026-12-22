"""Promote a reviewed public commit to the Home Assistant Marketplace."""
import json
import os
from pathlib import Path
import re
import subprocess

REPO = "jelle2503/noorhub-ha"


def gh(*args):
    return subprocess.check_output(["gh", *args], text=True).strip()


def api(path):
    return json.loads(gh("api", f"repos/{REPO}/{path}"))


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def number(version):
    require(re.fullmatch(r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)", version),
            "Expected a stable version")
    return tuple(map(int, version.split(".")))


def validate(env, version, notes):
    sha = env["GITHUB_SHA"]
    require(env["GITHUB_EVENT_NAME"] == "workflow_dispatch" and env["GITHUB_RUN_ATTEMPT"] == "1"
            and env["GITHUB_REPOSITORY"] == REPO and env["GITHUB_REF"] == "refs/heads/main"
            and env["GITHUB_ACTOR_ID"] == "294238427" and env["GITHUB_TRIGGERING_ACTOR"] == "jelle2503"
            and env["CONFIRMATION"] == "publiceer naar stable branch"
            and env["APPROVED_SHA"] == sha and re.fullmatch("[a-f0-9]{40}", sha),
            "Manual owner approval for this exact public commit required")
    require(notes.startswith(f"# NoorHub {version}\n") and len(notes.strip().splitlines()) > 1,
            "Review the public release notes")
    latest = api("releases/latest")["tag_name"]
    require(number(version) > number(latest), "Version already released or superseded")
    runs = api(f"actions/workflows/validate.yml/runs?event=push&branch=main&head_sha={sha}")["workflow_runs"]
    require(runs and runs[0]["head_sha"] == sha and runs[0]["conclusion"] == "success",
            "Public main validation not green")
    jobs = api(f"actions/runs/{runs[0]['id']}/jobs")["jobs"]
    passed = {job["name"] for job in jobs if job["conclusion"] == "success"}
    require({"hacs", "hassfest"} <= passed, "Both Marketplace checks must pass")
    for ref in api("git/matching-refs/tags/" + version):
        if ref["ref"] == "refs/tags/" + version:
            require(ref["object"]["sha"] == sha, "Existing tag belongs to another commit")
    require(api("git/ref/heads/main")["object"]["sha"] == sha, "Public main changed")
    return sha


def publish(env, version, notes):
    sha = validate(env, version, notes)
    gh("auth", "setup-git")
    # No force. A divergent branch or a conflicting tag blocks both updates.
    subprocess.run(["git", "push", "--atomic", f"https://github.com/{REPO}.git",
                    f"{sha}:refs/heads/stable", f"{sha}:refs/tags/{version}"], check=True)
    for name in ("heads/stable", "tags/" + version):
        require(api("git/ref/" + name)["object"]["sha"] == sha, "Remote ref mismatch")
    print(gh("release", "create", version, "--repo", REPO, "--verify-tag", "--latest",
             "--title", f"NoorHub {version} for Home Assistant", "--notes-file", "RELEASE_NOTES.md"))
    current = api("releases/latest")
    require(current["tag_name"] == version and not current["draft"] and not current["prerelease"],
            "Check the Marketplace release before retrying")


if __name__ == "__main__":
    manifest = json.loads(Path("custom_components/noorhub/manifest.json").read_bytes())
    publish(os.environ, manifest["version"], Path("RELEASE_NOTES.md").read_text("utf-8"))
