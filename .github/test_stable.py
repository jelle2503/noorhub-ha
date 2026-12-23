"""Offline release tests. Never push a tag or create a release in this suite."""
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import stable as s

SHA = "a"*40
BETA = "b"*40
VERSION = "1.0.1"
TAG = VERSION+"b1"
NOTES = "# NoorHub 1.0.1\n\n- Changes\n"


class Stable(unittest.TestCase):
    def setUp(self):
        self.env = dict(GITHUB_SHA=SHA, GITHUB_EVENT_NAME="workflow_run",
                        GITHUB_REF="refs/heads/main", GITHUB_REPOSITORY=s.REPO)
        self.validation = dict(event="push", head_branch="main", head_sha=SHA, status="completed",
                               path=".github/workflows/validate.yml", conclusion="success",
                               id=42, run_attempt=1, head_repository=dict(full_name=s.REPO))
        self.event = dict(action="completed", repository=dict(full_name=s.REPO), workflow_run=self.validation.copy())
        self.jobs = [{"name":name,"conclusion":"success"} for name in ("hacs","hassfest")]
        self.beta = dict(tag_name=TAG, prerelease=True, draft=False, published_at="2026-01-01")
        self.latest = "1.0.0"
        self.tags = []
        self.head = SHA
        self.api = patch.object(s,"api",side_effect=self.read)
        self.api.start()
        self.addCleanup(self.api.stop)
        self.gh = self.enterContext(patch.object(s,"gh",return_value=""))
        self.push = self.enterContext(patch.object(s.subprocess,"run"))
        self.compare = self.enterContext(patch.object(s,"compare_beta"))

    def read(self, path):
        if path == "releases/latest":
            return dict(tag_name=self.latest, draft=False, prerelease=False)
        if path == "releases/tags/"+TAG:
            return self.beta
        if path == "git/ref/tags/"+TAG:
            return {"object":dict(sha=BETA,type="commit")}
        if path == "git/matching-refs/tags/"+VERSION:
            return self.tags
        if path.startswith("actions/workflows/validate.yml/runs?"):
            row = (dict(self.validation,head_branch="beta",head_sha=BETA,id=19)
                   if "branch=beta&" in path else self.validation)
            return {"workflow_runs":[row]}
        if path.startswith("actions/runs/"):
            return {"jobs":self.jobs,"total_count":len(self.jobs)}
        if path in ("git/ref/heads/main","git/ref/heads/stable","git/ref/tags/"+VERSION):
            return {"object":{"sha":self.head}}
        raise AssertionError(path)

    def publish(self):
        s.publish(self.env,self.event,VERSION,NOTES)

    def blocked(self):
        with self.assertRaises(ValueError):
            self.publish()
        self.push.assert_not_called()
        self.assertFalse(any(c.args[0]=="release" for c in self.gh.call_args_list))

    def test_only_exact_validated_main(self):
        for key,value in (("event","pull_request"),("head_sha",BETA),("head_branch","beta"),
                          ("head_repository",{"full_name":"other/repo"}),("conclusion","cancelled"),
                          ("path","other.yml"),("run_attempt",2)):
            with self.subTest(key=key), patch.dict(self.event["workflow_run"],{key:value}):
                self.blocked()
        self.head=BETA
        self.blocked()

    def test_failed_or_superseded_validation(self):
        for key,value in (("conclusion","failure"),("id",77),("status","in_progress")):
            with patch.dict(self.validation,{key:value}):
                self.blocked()
        self.jobs[0]["conclusion"]="skipped"
        self.blocked()
        self.jobs.pop(0)
        self.blocked()

    def test_missing_or_changed_beta(self):
        for key,value in (("draft",True),("prerelease",False),("published_at",None),("tag_name","1.0.0b1")):
            with patch.dict(self.beta,{key:value}):
                self.blocked()
        self.compare.side_effect = ValueError("unreviewed difference")
        self.blocked()

    def test_prior_version_existing_tag_and_draft(self):
        self.latest=VERSION
        self.publish()
        self.gh.assert_not_called()
        self.push.assert_not_called()
        self.latest="1.0.2"
        self.blocked()
        self.latest="1.0.0"
        self.tags=[{"ref":"refs/tags/"+VERSION}]
        self.blocked()
        self.tags=[]
        self.gh.return_value="1.0.0\n1.0.1\n"
        self.blocked()

    def test_invalid_version_and_notes(self):
        for version in ("1.0.1b1","v1.0.1","1.00.1","1.0.1\n","1.1","0.1.1/other"):
            with self.assertRaises(ValueError):
                s.number(version)
        with self.assertRaises(ValueError):
            s.validate(self.env,self.event,VERSION,"# NoorHub 1.0.0\n\n- wrong")
        self.push.assert_not_called()

    def test_official_release_no_force(self):
        def command(*args):
            if args[0]=="release":
                self.latest=VERSION
            return ""
        self.gh.side_effect=command
        self.publish()
        self.compare.assert_called_once_with(SHA,BETA,VERSION)
        self.push.assert_called_once()
        cmd=self.push.call_args.args[0]
        self.assertIn("--atomic",cmd)
        self.assertNotIn("--force",cmd)
        self.assertIn(SHA+":refs/tags/"+VERSION,cmd)
        release=self.gh.call_args.args
        self.assertEqual(release[:3],("release","create",VERSION))
        self.assertIn("--latest",release)
        self.assertIn("--verify-tag",release)
        self.assertNotIn("--prerelease",release)


class Content(unittest.TestCase):
    def test_public_package_comparison(self):
        # Exercise git object reads on two isolated local commits, no network.
        with tempfile.TemporaryDirectory() as tmp:
            original = Path.cwd()
            os.chdir(tmp)
            try:
                s.git("init","-q")
                s.git("config","core.autocrlf","false")
                def put(name, value):
                    path=Path(name)
                    path.parent.mkdir(parents=True,exist_ok=True)
                    path.write_bytes(value.encode())
                def commit():
                    s.git("add","-A")
                    s.git("-c","user.name=Test","-c","user.email=test@example.invalid","commit","-qm","fixture")
                    return s.git("rev-parse","HEAD").decode().strip()
                put(".github/workflows/validate.yml","checks")
                put("LICENSE","original")
                put(s.PREFIX+"content.json","unchanged")
                commits=[]
                for name in (TAG,VERSION):
                    put(s.PREFIX+"manifest.json",f'"version": "{name}"')
                    put(s.PREFIX+"const.py",f'VERSION = "{name}"')
                    put(s.PREFIX+"frontend/manager.js",f"NoorHub {name} · Marketplace")
                    put("RELEASE_NOTES.md",NOTES if name==VERSION else
                        f"# NoorHub {TAG}\n\n"+s.BETA_NOTES+"\n- Changes\n")
                    commits.append(commit())
                s.compare_beta(commits[1],commits[0],VERSION)
                put(s.PREFIX+"content.json","changed")
                with self.assertRaises(ValueError):
                    s.compare_beta(commit(),commits[0],VERSION)
                put("unexpected","extra")
                with self.assertRaises(ValueError):
                    s.compare_beta(commit(),commits[0],VERSION)
            finally:
                os.chdir(original)


if __name__=="__main__":
    unittest.main()
