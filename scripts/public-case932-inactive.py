"""Validate one public build isolated from unreleased AFW work. Never promote."""
import importlib.util
import io
import json
import os
import re
import subprocess
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = "296fabddb796f23c16822bc15e49170da8064c08"
BUILD_RUN = int(os.environ.get("GITHUB_RUN_ID", "0"))
WORKFLOW = ".github/workflows/afw-case932-inactive.yml"
PROFILE = "case932"
CONTRACT = "output/public-case932-release.json"
RECEIPT = "output/public-case932-receipt.json"
BASELINE = {
    "deploymentId": "e206003d-c2c2-405d-8115-236530ecc3e7",
    "versionId": "1d796756-974c-4fb9-98b1-49f45058d052",
    "bindingsSha256": "7347149d5e22db8d04ef7fcdefa82da44eb9e877b0efde2faa1f1c22d099cf74",
    "settingsSha256": "aa39596bf29a129c7cc803eb9fc8e2a7df6d4de995f4bd8de69c207456f09166",
    "runtimeSha256": "d022a50e3aa634cb5b81066a014c552b59c82ca605ef7473d968cf8da07af739"
}
spec = importlib.util.spec_from_file_location("public_uploader", ROOT / "scripts/public-inactive-upload.py")
uploader = importlib.util.module_from_spec(spec)
spec.loader.exec_module(uploader)
qual = uploader.qual
require = uploader.require
TARGET = {"accountId": uploader.ACCOUNT, "worker": uploader.WORKER,
          "origin": "https://agentfriendlyweb.dev", "entrypoint": "server/index.js", "assets": "client"}


def packet(name):
    require(name == PROFILE, "case932_scope")
    return {"sourceRevision": SOURCE, "contractPath": CONTRACT, "workflow": WORKFLOW, "receiptPath": RECEIPT}


def check_contract(contract, name):
    packet(name)
    require(contract["sourceRevision"] == SOURCE and contract["target"] == TARGET
            and contract["baseline"] == BASELINE and contract["artifact"]["runId"] == BUILD_RUN, "case932_package_scope")


def prepare():
    require(os.environ.get("GITHUB_ACTIONS") == "true" and os.environ.get("GITHUB_REPOSITORY") == uploader.REPO, "runner")
    checkout = subprocess.check_output(["git", "rev-parse", "--verify", "HEAD"], cwd=ROOT, text=True, timeout=5).strip()
    qual.qualifier_context(os.environ, checkout)
    token = os.environ["GH_TOKEN"]
    base = "https://api.github.com/repos/" + uploader.REPO + "/actions"
    aid = os.environ["AFW_BUILD_ID"]
    digest = os.environ["AFW_BUILD_DIGEST"].removeprefix("sha256:")
    require(BUILD_RUN > 0 and re.fullmatch("[1-9][0-9]*", aid) and re.fullmatch("[a-f0-9]{64}", digest), "build")
    artifact = json.loads(qual.github_get(base + "/artifacts/" + aid, token, 65536))
    require(artifact["id"] == int(aid) and artifact["workflow_run"]["id"] == BUILD_RUN
            and artifact["name"] == f"afw-case932-build-{BUILD_RUN}-{os.environ['GITHUB_RUN_ATTEMPT']}"
            and artifact["digest"] == "sha256:" + digest and not artifact["expired"]
            and qual.parse_time(artifact["expires_at"]) > datetime.now(timezone.utc)
            and 0 < artifact["size_in_bytes"] <= qual.MAX_ZIP, "scope")
    raw = qual.github_get(base + "/artifacts/" + aid + "/zip", token, qual.MAX_ZIP, archive=True)
    require(len(raw) == artifact["size_in_bytes"], "size")
    # Reuse the previous public release's ZIP and continuity checks.
    spec = importlib.util.spec_from_file_location("prior_public", ROOT / "scripts/public-pr746-inactive-upload.py")
    prior = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(prior)
    prior.SOURCE = SOURCE
    inventory = prior.inspect_archive(raw, digest)
    evidence = "cases/tokenizart/observed-2026-12-28.json"
    with zipfile.ZipFile(io.BytesIO(raw)) as bundle:
        require(bundle.read("client/" + evidence) == (ROOT / "public" / evidence).read_bytes(), "case")
    digest = artifact["digest"]
    handoff = ROOT / "output/public-cloud-delivery"
    handoff.mkdir(parents=True)
    (handoff / "receipt.json").write_text(json.dumps({"qualifierRevision": checkout, "artifactId": artifact["id"],
                  "zipSha256": digest[7:], "sourceRevision": SOURCE}), encoding="utf8")
    (handoff / "inventory.json").write_text(json.dumps(inventory), encoding="utf8")
    (handoff / "qualified-dist.zip").write_bytes(raw)
    contract = {"sourceRevision": SOURCE, "target": TARGET, "baseline": BASELINE,
                "artifact": {"id": artifact["id"], "runId": BUILD_RUN, "sha256": digest[7:], "expiresAt": artifact["expires_at"]}}
    (ROOT / CONTRACT).write_text(json.dumps(contract), encoding="utf8")


if __name__ == "__main__":
    try:
        prepare()
        uploader.upload_packet = packet
        uploader.check_packet_contract = check_contract
        uploader.main(PROFILE)
    except SystemExit:
        raise
    except Exception:
        print("Case 932 inactive release unavailable. Inspect the receipt before any repeat.", file=sys.stderr)
        sys.exit(2)
