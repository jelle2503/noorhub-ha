"""Offline release tests. Push only to a disposable local repository."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import stable as s

SHA = "a" * 40
BETA = "b" * 40
VERSION = "1.0.1"
TAG = VERSION + "b1"
NOTES = "# NoorHub 1.0.1\n\n- Changes\n"


class Versions(unittest.TestCase):
    def test_numeric_order(self):
        ordered = ["1.0.0", "1.0.1b1", "1.0.1b2", "1.0.1b10", "1.0.1", "1.0.2b1",
                   "1.0.2", "1.0.10b1", "1.1.0", "1.10.0", "2.0.0"]
        self.assertEqual(sorted(reversed(ordered), key=s.number), ordered)

    def test_invalid_versions(self):
        for version in ("v1.0.1", "1.00.1", "1.0.1\n", "1.1", "0.1.1/other", "1.0.1b0",
                        "1.0.1b01", "1.0.1b", "1.0.1-rc1", "1.0.1b2.1", "1.0.1b١", None):
            with self.subTest(version=version), self.assertRaises(ValueError):
                s.number(version)


class Stable(unittest.TestCase):
    def setUp(self):
        self.env = dict(GITHUB_SHA=SHA, GITHUB_EVENT_NAME="workflow_run",
                        GITHUB_REF="refs/heads/main", GITHUB_REPOSITORY=s.REPO)
        self.validation = dict(event="push", head_branch="main", head_sha=SHA, status="completed",
                               path=".github/workflows/validate.yml", conclusion="success",
                               id=42, run_attempt=1, head_repository=dict(full_name=s.REPO))
        self.event = dict(action="completed", repository=dict(full_name=s.REPO), workflow_run=self.validation.copy())
        self.beta_run = dict(self.validation, head_branch="beta", head_sha=BETA, id=19)
        self.jobs = {}
        for run in (self.validation, self.beta_run):
            self.jobs[run["id"]] = [dict(name=name, head_sha=run["head_sha"], status="completed",
                                         conclusion="success", run_id=run["id"], run_attempt=1)
                                    for name in ("hacs", "hassfest")]
        self.beta = dict(tag_name=TAG, prerelease=True, draft=False, published_at="2026-01-01")
        self.pages = [[self.beta]]
        self.latest = "1.0.0"
        self.tags = []
        self.head = SHA
        self.beta_sha = BETA
        self.origin = "https://github.com/jelle2503/noorhub-ha.git"
        self.enterContext(patch.object(s, "api", side_effect=self.read))
        self.gh = self.enterContext(patch.object(s, "gh", side_effect=self.command))
        self.push = self.enterContext(patch.object(s, "push_refs"))
        self.compare = self.enterContext(patch.object(s, "compare_beta"))
        self.data = self.enterContext(patch.object(s, "release_data", return_value=(VERSION, NOTES)))
        self.git = self.enterContext(patch.object(s, "git", return_value=self.origin.encode()))

    def command(self, *args):
        if args == ("api", "--paginate", "--slurp", f"repos/{s.REPO}/releases?per_page=100"):
            return json.dumps(self.pages)
        if args == ("auth", "setup-git"):
            return ""
        if args[:3] == ("release", "create", VERSION):
            self.latest = VERSION
            return ""
        raise AssertionError(args)

    def read(self, path):
        if path == "releases/latest":
            return dict(tag_name=self.latest, draft=False, prerelease=False)
        if path.startswith("git/ref/tags/" + VERSION + "b"):
            return {"object": dict(sha=self.beta_sha, type="commit")}
        if path == "git/matching-refs/tags/" + VERSION:
            return self.tags
        for branch, sha, row in (("beta", BETA, self.beta_run), ("main", SHA, self.validation)):
            if path == f"actions/workflows/validate.yml/runs?event=push&branch={branch}&head_sha={sha}":
                return {"workflow_runs": [row]}
        for key, jobs in self.jobs.items():
            if path == f"actions/runs/{key}/attempts/1/jobs?per_page=100":
                return {"jobs": jobs, "total_count": len(jobs)}
        if path in ("git/ref/heads/main", "git/ref/heads/stable", "git/ref/tags/" + VERSION):
            return {"object": dict(sha=self.head, type="commit")}
        raise AssertionError(path)

    def publish(self):
        s.publish(self.env, self.event)

    def not_released(self):
        self.assertFalse(any(c.args[0] == "release" for c in self.gh.call_args_list))

    def blocked(self):
        with self.assertRaises(ValueError):
            self.publish()
        self.push.assert_not_called()
        self.not_released()

    def test_only_exact_validated_main(self):
        for key, value in (("event", "pull_request"), ("head_sha", BETA), ("head_branch", "beta"),
                           ("head_repository", {"full_name": "other/repo"}), ("conclusion", "cancelled"),
                           ("path", "other.yml"), ("run_attempt", 2), ("status", "in_progress")):
            with self.subTest(key=key), patch.dict(self.event["workflow_run"], {key: value}):
                self.blocked()
        for key, value in (("GITHUB_EVENT_NAME", "pull_request"), ("GITHUB_SHA", BETA),
                           ("GITHUB_REF", "refs/heads/beta"), ("GITHUB_REPOSITORY", "other/repo")):
            with self.subTest(key=key), patch.dict(self.env, {key: value}):
                self.blocked()

    def test_failed_or_superseded_validation(self):
        for key, value in (("conclusion", "failure"), ("id", 77), ("status", "in_progress"),
                           ("run_attempt", 2), ("path", "other.yml"), ("head_sha", BETA)):
            with self.subTest(key=key), patch.dict(self.validation, {key: value}):
                self.blocked()

    def test_required_jobs_on_both_commits(self):
        for key, jobs in self.jobs.items():
            for job in jobs:
                for attr, value in (("name", "other"), ("conclusion", "skipped"), ("conclusion", "failure"),
                                    ("head_sha", "c" * 40), ("run_attempt", 2), ("run_id", 90)):
                    with self.subTest(run=key, job=job["name"], field=attr), patch.dict(job, {attr: value}):
                        self.blocked()

    def test_missing_or_unpublished_beta(self):
        for key, value in (("draft", True), ("prerelease", False), ("published_at", None),
                           ("tag_name", "1.0.0b1"), ("tag_name", "1.0.10b1"), ("tag_name", "1.0.1b01")):
            with self.subTest(key=key), patch.dict(self.beta, {key: value}):
                self.blocked()
        self.pages = [[]]
        self.blocked()

    def test_latest_matching_published_beta_across_pages(self):
        self.pages.extend([[dict(self.beta, tag_name="1.0.1b10")],
                           [dict(self.beta, tag_name="1.0.1b2"), dict(self.beta, tag_name="1.0.2b1"),
                            dict(self.beta, tag_name="1.0.1b11", draft=True)]])
        self.tags = [{"ref": "refs/tags/1.0.1b10"}]
        self.publish()
        self.compare.assert_called_once_with(SHA, BETA, VERSION, "1.0.1b10")
        self.push.assert_called_once_with(SHA, VERSION)

    def test_no_fallback_to_older_beta(self):
        self.pages.append([dict(self.beta, tag_name="1.0.1b2")])
        self.beta_run["conclusion"] = "failure"
        self.blocked()
        self.compare.assert_called_once_with(SHA, BETA, VERSION, "1.0.1b2")

    def test_mismatch_or_moved_beta(self):
        self.compare.side_effect = ValueError("unreviewed difference")
        self.blocked()
        self.compare.side_effect = lambda *_: setattr(self, "beta_sha", SHA)
        self.blocked()
        self.beta_sha = BETA
        self.compare.side_effect = lambda *_: self.pages.append([dict(self.beta, tag_name="1.0.1b2")])
        self.blocked()

    def test_already_published_and_beta_manifests_are_no_ops(self):
        self.latest = VERSION
        self.pages = [[]]
        self.publish()
        self.latest = "1.0.0"
        self.data.return_value = (TAG, NOTES)
        self.publish()
        self.gh.assert_not_called()
        self.push.assert_not_called()

    def test_beta_does_not_block_final_of_same_version(self):
        self.latest = TAG
        self.publish()
        self.push.assert_called_once_with(SHA, VERSION)
        self.assertEqual(self.latest, VERSION)

    def test_prior_version_existing_tag_and_draft(self):
        self.latest = "1.0.2"
        self.blocked()
        self.latest = "1.0.0"
        self.tags = [{"ref": "refs/tags/" + VERSION}]
        self.blocked()
        self.tags = []
        self.pages.append([dict(tag_name=VERSION, draft=True)])
        self.blocked()

    def test_stale_notes(self):
        self.data.return_value = (VERSION, "# NoorHub 1.0.0\n\n- wrong")
        self.blocked()

    def test_wrong_or_multiple_push_urls(self):
        for url in ("", "https://github.com/jelle2503/noorhub.git", self.origin + "\n" + self.origin):
            with self.subTest(url=url):
                self.git.return_value = url.encode()
                self.blocked()

    def test_main_moved_before_or_after_push(self):
        self.head = BETA
        self.blocked()
        self.head = SHA
        self.push.side_effect = lambda *_: setattr(self, "head", BETA)
        with self.assertRaisesRegex(ValueError, "Remote ref mismatch"):
            self.publish()
        self.push.assert_called_once()
        self.not_released()

    def test_tag_switched_after_push_blocks_release(self):
        def read(path):
            if path == "git/ref/tags/" + VERSION:
                return {"object": dict(sha=BETA, type="commit")}
            return self.read(path)
        with patch.object(s, "api", side_effect=read), self.assertRaisesRegex(ValueError, "Remote ref mismatch"):
            self.publish()
        self.push.assert_called_once_with(SHA, VERSION)
        self.not_released()

    def test_push_failure_stops_release(self):
        self.push.side_effect = subprocess.CalledProcessError(1, ["git", "push"])
        with self.assertRaises(subprocess.CalledProcessError):
            self.publish()
        self.not_released()

    def test_official_release_pins_commit_and_notes(self):
        self.git.return_value = self.origin.removesuffix(".git").encode()
        self.publish()
        self.data.assert_called_once_with(SHA)
        self.compare.assert_called_once_with(SHA, BETA, VERSION, TAG)
        self.git.assert_called_once_with("remote", "get-url", "--push", "--all", "origin")
        self.push.assert_called_once_with(SHA, VERSION)
        release = self.gh.call_args.args
        self.assertEqual(release[:3], ("release", "create", VERSION))
        self.assertEqual(release[release.index("--target") + 1], SHA)
        self.assertEqual(release[release.index("--notes") + 1], NOTES)
        self.assertIn("--latest", release)
        self.assertIn("--verify-tag", release)
        self.assertNotIn("--prerelease", release)


class LocalGit(unittest.TestCase):
    def setUp(self):
        tmp = Path(self.enterContext(tempfile.TemporaryDirectory()))
        # On Windows, invoke the local Git service directly without an MSYS shell.
        windows = os.name == "nt"
        remote = "ext::git %s ../remote.git" if windows else str(tmp / "remote.git")
        self.enterContext(patch.dict(os.environ, GIT_ALLOW_PROTOCOL="ext" if windows else "file",
                                     GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1"))
        self.addCleanup(os.chdir, Path.cwd())
        os.chdir(tmp)
        s.git("init", "--bare", "-q", "remote.git")
        s.git("init", "-q", "work")
        os.chdir("work")
        s.git("remote", "add", "origin", remote)
        s.git("config", "core.autocrlf", "false")

    @staticmethod
    def put(name, value):
        path = Path(name)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(value.encode())

    @staticmethod
    def commit():
        s.git("add", "-A")
        s.git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "fixture")
        return s.git("rev-parse", "HEAD").decode().strip()

    def package(self, name):
        self.put(s.PREFIX + "manifest.json", json.dumps({"domain": "noorhub", "version": name}))
        self.put(s.PREFIX + "const.py", f'VERSION = "{name}"')
        self.put(s.PREFIX + "frontend/manager.js", f"NoorHub {name} · Marketplace")
        self.put("RELEASE_NOTES.md", NOTES if name == VERSION else
                 f"# NoorHub {name}\n\n" + s.BETA_NOTES + "\n- Changes\n")
        return self.commit()

    def test_public_package_comparison(self):
        self.put(".github/workflows/validate.yml", "checks")
        self.put("LICENSE", "original")
        self.put(s.PREFIX + "content.json", "unchanged")
        tag = VERSION + "b10"
        beta = self.package(tag)
        stable = self.package(VERSION)
        s.compare_beta(stable, beta, VERSION, tag)
        with self.assertRaises(ValueError):
            s.compare_beta(stable, beta, VERSION, TAG)
        for name in (s.PREFIX + "content.json", "LICENSE", ".github/workflows/validate.yml", "unexpected"):
            s.git("reset", "--hard", stable)
            self.put(name, "changed")
            with self.subTest(path=name), self.assertRaises(ValueError):
                s.compare_beta(self.commit(), beta, VERSION, tag)

    def test_checkout_and_inputs_are_bound_to_commit(self):
        beta = self.package(TAG)
        stable = self.package(VERSION)
        with self.assertRaisesRegex(ValueError, "Wrong checkout"):
            s.release_data(beta)
        self.put("RELEASE_NOTES.md", "uncommitted")
        self.put(s.PREFIX + "manifest.json", "{}")
        self.assertEqual(s.release_data(stable), (VERSION, NOTES))

    def test_atomic_push_pins_both_refs_and_rejects_replacement(self):
        first = self.package(VERSION)
        second = self.package("1.0.2")
        s.push_refs(first, VERSION)
        refs = s.git("ls-remote", "--refs", "origin").decode().splitlines()
        self.assertCountEqual(refs, [f"{first}\trefs/heads/stable", f"{first}\trefs/tags/{VERSION}"])
        with self.assertRaises(subprocess.CalledProcessError):
            s.push_refs(second, VERSION)
        self.assertEqual(s.git("ls-remote", "--refs", "origin").decode().splitlines(), refs)

    def test_branch_rejection_creates_no_tag(self):
        first = self.package(VERSION)
        second = self.package("1.0.2")
        s.git("push", "origin", f"{second}:refs/heads/stable")
        with self.assertRaises(subprocess.CalledProcessError):
            s.push_refs(first, VERSION)
        self.assertEqual(s.git("ls-remote", "--refs", "origin").decode().strip(),
                         f"{second}\trefs/heads/stable")


if __name__ == "__main__":
    unittest.main()
