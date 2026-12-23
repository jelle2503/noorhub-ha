"""Promote a validated public main push that matches the published HACS beta."""
import json
import os
from pathlib import Path
import re
import subprocess

REPO = "jelle2503/noorhub-ha"
PREFIX = "custom_components/noorhub/"
BETA_NOTES = ("**Pre-release** · Back up Home Assistant before updating. Restart after installation.\n\n"
              "**Bèta** · Maak voor de update een back-up van Home Assistant. Herstart na installatie.\n")


def gh(*args):
    return subprocess.check_output(["gh", *args], text=True).strip()


def api(path):
    return json.loads(gh("api", f"repos/{REPO}/{path}"))


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def number(version):
    require(re.fullmatch(r"(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}", version),
            "Expected a stable version")
    return tuple(map(int, version.split(".")))


def check_run(sha, branch, expected=None):
    runs = api(f"actions/workflows/validate.yml/runs?event=push&branch={branch}&head_sha={sha}")["workflow_runs"]
    require(runs and runs[0]["head_sha"] == sha and runs[0]["head_branch"] == branch
            and runs[0]["event"] == "push" and runs[0]["status"] == "completed"
            and runs[0]["conclusion"] == "success", "Public validation not green")
    latest = runs[0]
    if expected:
        require((latest["id"], latest["run_attempt"]) == expected, "Superseded validation")
    page = api(f"actions/runs/{latest['id']}/attempts/{latest['run_attempt']}/jobs?per_page=100")
    jobs = page["jobs"]
    require(len(jobs) == page["total_count"] and all(j["conclusion"] == "success" for j in jobs)
            and {"hacs", "hassfest"} <= {j["name"] for j in jobs}, "Both Marketplace checks must pass")


def git(*args):
    return subprocess.check_output(["git", *args])


def tree(sha):
    entries = {}
    for entry in git("ls-tree", "-r", "-z", sha).split(b"\0"):
        if not entry:
            continue
        meta, name = entry.decode().split("\t", 1)
        if name.startswith(".github/") and name != ".github/workflows/validate.yml":
            continue
        mode, kind, oid = meta.split()
        require(mode == "100644" and kind == "blob", "Unexpected public file mode")
        entries[name] = oid
    return entries


def compare_beta(sha, beta_sha, version):
    """Only the same four substitutions as the private HACS publisher are allowed."""
    stable, beta = tree(sha), tree(beta_sha)
    tag = version + "b1"
    edits = {
        PREFIX + "manifest.json": (f'"version": "{version}"', f'"version": "{tag}"'),
        PREFIX + "const.py": (f'VERSION = "{version}"', f'VERSION = "{tag}"'),
        PREFIX + "frontend/manager.js": (f"NoorHub {version} · Marketplace", f"NoorHub {tag} · Marketplace"),
        "RELEASE_NOTES.md": (f"# NoorHub {version}\n", f"# NoorHub {tag}\n\n" + BETA_NOTES),
    }
    require(stable.keys() == beta.keys() and edits.keys() <= stable.keys()
            and {"LICENSE", ".github/workflows/validate.yml"} <= stable.keys(), "Different file sets")
    for name, oid in stable.items():
        if name not in edits:
            require(oid == beta[name], "Public beta and stable differ: " + name)
            continue
        before, after = edits[name]
        data = git("cat-file", "blob", oid)
        require(data.count(before.encode()) == 1 and
                data.replace(before.encode(), after.encode()) == git("cat-file", "blob", beta[name]),
                "Different release content: " + name)


def unused(version):
    require(not any(item["ref"] == "refs/tags/" + version
                    for item in api("git/matching-refs/tags/" + version)), "Stable tag already exists")
    # Include drafts, which may have reserved a version before the tag exists.
    tags = gh("api", "--paginate", f"repos/{REPO}/releases?per_page=100", "--jq", ".[].tag_name")
    require(version not in tags.splitlines(), "Release already exists")


def validate(env, event, version, notes):
    sha = env["GITHUB_SHA"]
    run = event["workflow_run"]
    require(env["GITHUB_EVENT_NAME"] == "workflow_run" and env["GITHUB_REPOSITORY"] == REPO
            and env["GITHUB_REF"] == "refs/heads/main" and event["repository"]["full_name"] == REPO
            and event["action"] == "completed" and run["head_repository"]["full_name"] == REPO
            and run["path"] == ".github/workflows/validate.yml" and run["event"] == "push"
            and run["head_branch"] == "main" and run["head_sha"] == sha
            and re.fullmatch("[a-f0-9]{40}", sha) and run["conclusion"] == "success",
            "Expected successful validation of this exact main push")
    latest = api("releases/latest")["tag_name"]
    if number(version) == number(latest):
        return None  # Documentation and workflow changes do not create releases.
    require(number(version) > number(latest), "Version superseded")
    require(notes.startswith(f"# NoorHub {version}\n") and len(notes.strip().splitlines()) > 1,
            "Release notes missing or stale")
    unused(version)
    expected = (run["id"], run["run_attempt"])
    tag = version + "b1"
    release = api("releases/tags/" + tag)
    require(release["tag_name"] == tag and release["prerelease"] is True and release["draft"] is False
            and release["published_at"], "Missing published pre-release")
    ref = api("git/ref/tags/" + tag)["object"]
    require(ref["type"] == "commit" and re.fullmatch("[a-f0-9]{40}", ref["sha"]), "Unexpected beta tag")
    check_run(ref["sha"], "beta")
    compare_beta(sha, ref["sha"], version)
    require(api("git/ref/tags/" + tag)["object"] == ref, "Beta changed during validation")
    check_run(sha, "main", expected)
    require(api("releases/latest")["tag_name"] == latest, "Stable release changed")
    require(api("git/ref/heads/main")["object"]["sha"] == sha, "Public main changed")
    return sha


def publish(env, event, version, notes):
    sha = validate(env, event, version, notes)
    if not sha:
        print("Already published, nothing to do.")
        return
    gh("auth", "setup-git")
    # No force. A divergent branch or a conflicting tag blocks both updates.
    subprocess.run(["git", "push", "--atomic", f"https://github.com/{REPO}.git",
                    f"{sha}:refs/heads/stable", f"{sha}:refs/tags/{version}"], check=True)
    for name in ("heads/stable", "tags/" + version, "heads/main"):
        require(api("git/ref/" + name)["object"]["sha"] == sha, "Remote ref mismatch")
    print(gh("release", "create", version, "--repo", REPO, "--verify-tag", "--latest",
             "--title", f"NoorHub {version} for Home Assistant", "--notes-file", "RELEASE_NOTES.md"))
    current = api("releases/latest")
    require(current["tag_name"] == version and not current["draft"] and not current["prerelease"],
            "Check the Marketplace release before retrying")


if __name__ == "__main__":
    manifest = json.loads(Path(PREFIX + "manifest.json").read_bytes())
    require(manifest["domain"] == "noorhub", "Unexpected integration")
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_bytes())
    publish(os.environ, event, manifest["version"], Path("RELEASE_NOTES.md").read_text("utf-8"))
