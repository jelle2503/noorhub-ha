"""Promote a validated public main push that matches the published HACS beta."""
import json
import os
import re
import subprocess

REPO = "jelle2503/noorhub-ha"
ORIGIN = f"https://github.com/{REPO}"
VALIDATOR = ".github/workflows/validate.yml"
PART = r"(?:0|[1-9][0-9]{0,4})"
BETA_SUFFIX = r"b[1-9][0-9]{0,4}"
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
    """Sort numerically, with every beta below its final release."""
    require(isinstance(version, str) and
            re.fullmatch(rf"{PART}\.{PART}\.{PART}(?:{BETA_SUFFIX})?", version),
            "Expected X.Y.Z or X.Y.ZbN")
    base, _, beta = version.partition("b")
    return (*map(int, base.split(".")), not beta, int(beta or 0))


def check_run(sha, branch, expected=None):
    runs = api(f"actions/workflows/validate.yml/runs?event=push&branch={branch}&head_sha={sha}")["workflow_runs"]
    require(runs, "Missing Marketplace validation on " + branch)
    latest = runs[0]
    require(latest["head_sha"] == sha and latest["head_branch"] == branch
            and latest["head_repository"]["full_name"] == REPO and latest["path"] == VALIDATOR
            and latest["event"] == "push" and latest["status"] == "completed"
            and latest["conclusion"] == "success", "Public validation not green on " + branch)
    attempt = latest["id"], latest["run_attempt"]
    if expected is not None:
        require(attempt == expected, "Superseded validation")
    page = api(f"actions/runs/{latest['id']}/attempts/{latest['run_attempt']}/jobs?per_page=100")
    jobs = page["jobs"]
    require(len(jobs) == page["total_count"] and {"hacs", "hassfest"} <= {j["name"] for j in jobs}
            and all(j["head_sha"] == sha and (j["run_id"], j["run_attempt"]) == attempt
                    and j["status"] == "completed" and j["conclusion"] == "success" for j in jobs),
            "Both Marketplace checks must pass for this commit and attempt")


def git(*args):
    return subprocess.check_output(["git", *args])


def tree(sha):
    entries = {}
    for entry in git("ls-tree", "-r", "-z", sha).split(b"\0"):
        if not entry:
            continue
        meta, name = entry.decode().split("\t", 1)
        if name.startswith(".github/") and name != VALIDATOR:
            continue
        mode, kind, oid = meta.split()
        require(mode == "100644" and kind == "blob", "Unexpected public file mode")
        entries[name] = oid
    return entries


def compare_beta(sha, beta_sha, version, tag):
    """Only the same four substitutions as the private HACS publisher are allowed."""
    stable, beta = tree(sha), tree(beta_sha)
    edits = {
        PREFIX + "manifest.json": (f'"version": "{version}"', f'"version": "{tag}"'),
        PREFIX + "const.py": (f'VERSION = "{version}"', f'VERSION = "{tag}"'),
        PREFIX + "frontend/manager.js": (f"NoorHub {version} · Marketplace", f"NoorHub {tag} · Marketplace"),
        "RELEASE_NOTES.md": (f"# NoorHub {version}\n", f"# NoorHub {tag}\n\n" + BETA_NOTES),
    }
    require(stable.keys() == beta.keys() and edits.keys() <= stable.keys()
            and {"LICENSE", VALIDATOR} <= stable.keys(), "Different file sets")
    for name, oid in stable.items():
        if name not in edits:
            require(oid == beta[name], "Public beta and stable differ: " + name)
            continue
        before, after = edits[name]
        data = git("cat-file", "blob", oid)
        require(data.count(before.encode()) == 1 and
                data.replace(before.encode(), after.encode()) == git("cat-file", "blob", beta[name]),
                "Different release content: " + name)


def candidate_beta(version):
    """Check all pages, including reserved drafts. Never fall back after a failed validation."""
    pages = json.loads(gh("api", "--paginate", "--slurp", f"repos/{REPO}/releases?per_page=100"))
    candidates = []
    for page in pages:
        for release in page:
            tag = release["tag_name"]
            require(tag != version, "Release or draft already exists")
            if (re.fullmatch(re.escape(version) + BETA_SUFFIX, tag)
                    and release["prerelease"] is True and release["draft"] is False
                    and release["published_at"]):
                candidates.append(tag)
    require(candidates, "No published beta for " + version)
    return max(candidates, key=number)


def release_data(sha):
    require(git("rev-parse", "--verify", "HEAD").decode().strip() == sha, "Wrong checkout")
    manifest = json.loads(git("show", f"{sha}:{PREFIX}manifest.json"))
    require(manifest["domain"] == "noorhub", "Unexpected integration")
    return manifest["version"], git("show", f"{sha}:RELEASE_NOTES.md").decode("utf-8")


def validate(env, event):
    sha = env["GITHUB_SHA"]
    run = event["workflow_run"]
    require(env["GITHUB_EVENT_NAME"] == "workflow_run" and env["GITHUB_REPOSITORY"] == REPO
            and env["GITHUB_REF"] == "refs/heads/main" and event["repository"]["full_name"] == REPO
            and event["action"] == "completed" and run["head_repository"]["full_name"] == REPO
            and run["path"] == VALIDATOR and run["event"] == "push" and run["status"] == "completed"
            and run["head_branch"] == "main" and run["head_sha"] == sha
            and re.fullmatch("[a-f0-9]{40}", sha) and run["conclusion"] == "success",
            "Expected successful validation of this exact main push")
    version, notes = release_data(sha)
    target = number(version)
    if "b" in version:
        return None  # A beta manifest must never create an official release.
    latest = api("releases/latest")["tag_name"]
    if version == latest:
        return None  # Documentation and workflow changes do not create releases.
    require(target > number(latest), "Version superseded")
    require(notes.startswith(f"# NoorHub {version}\n") and len(notes.strip().splitlines()) > 1,
            "Release notes missing or stale")
    tag = candidate_beta(version)
    ref = api("git/ref/tags/" + tag)["object"]
    require(ref["type"] == "commit" and re.fullmatch("[a-f0-9]{40}", ref["sha"]), "Unexpected beta tag")
    compare_beta(sha, ref["sha"], version, tag)
    check_run(ref["sha"], "beta")
    check_run(sha, "main", (run["id"], run["run_attempt"]))
    require(candidate_beta(version) == tag, "Beta release changed during validation")
    require(api("git/ref/tags/" + tag)["object"] == ref, "Beta changed during validation")
    require(api("releases/latest")["tag_name"] == latest, "Stable release changed")
    require(not any(item["ref"] == "refs/tags/" + version
                    for item in api("git/matching-refs/tags/" + version)), "Stable tag already exists")
    require(api("git/ref/heads/main")["object"]["sha"] == sha, "Public main changed")
    return sha, version, notes


def push_refs(sha, version):
    # No force. A divergent branch or a conflicting tag blocks both updates.
    subprocess.run(
        ["git", "push", "--atomic", "origin", f"{sha}:refs/heads/stable", f"{sha}:refs/tags/{version}"],
        check=True,
    )


def publish(env, event):
    candidate = validate(env, event)
    if not candidate:
        print("No new stable version to publish.")
        return
    sha, version, notes = candidate
    urls = git("remote", "get-url", "--push", "--all", "origin").decode().splitlines()
    require(urls in ([ORIGIN], [ORIGIN + ".git"]), "Unexpected origin push URL")
    gh("auth", "setup-git")
    push_refs(sha, version)
    for name in ("heads/stable", "heads/main", "tags/" + version):
        ref = api("git/ref/" + name)["object"]
        require(ref["type"] == "commit" and ref["sha"] == sha, "Remote ref mismatch")
    print(gh("release", "create", version, "--repo", REPO, "--verify-tag", "--target", sha, "--latest",
             "--title", f"NoorHub {version} for Home Assistant", "--notes", notes))
    current = api("releases/latest")
    require(current["tag_name"] == version and not current["draft"] and not current["prerelease"],
            "Check the Marketplace release before retrying")


if __name__ == "__main__":
    with open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8") as file:
        publish(os.environ, json.load(file))
