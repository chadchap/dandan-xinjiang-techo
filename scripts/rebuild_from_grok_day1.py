#!/usr/bin/env python3
"""Clean-Slate Rebuild Gate for v4.0 Final Architecture (Day 1-6 Grok Bot Reset).

SAFETY-GATED BY DESIGN:
- Default mode (`--check-readiness`) ONLY inspects Google Drive 01_Grok_Daily_Techo_Drops/
  and reports whether ALL real Day 1–6 (is_pilot: false) are present. Never deletes anything.
- Rebuild mode (`--confirm-clean-rebuild`) ONLY runs after:
  (1) ALL of Day 1, 2, 3, 4, 5, 6 exist in 01_Grok_Daily_Techo_Drops/ with is_pilot=false, AND
  (2) Explicit human confirmation via `--confirm-clean-rebuild`.
- Archives raw Grok Bot files verbatim into `data/grok-raw/dayXX/` with SHA-256 hashes (NEVER edits prose),
  purges all old trial/pilot Day 6 assets, and resets `data/processed_manifest.json` cleanly for Day 1+ rebuild.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import pathlib
import shutil
import subprocess
import sys
from zoneinfo import ZoneInfo

from pull_grok_drops import DROPS_FOLDER_ID, parse_file_metadata, scan_drops

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST_PATH = REPO_ROOT / "data" / "processed_manifest.json"
GROK_RAW_DIR = REPO_ROOT / "data" / "grok-raw"
BKK_TZ = ZoneInfo("Asia/Bangkok")

REQUIRED_REBUILD_DAYS = [1, 2, 3, 4, 5, 6]

TRIAL_AND_PILOT_PURGE_TARGETS = [
    "data/days/day06.json",
    "assets/composites/day06",
    "assets/scenes/day06",
    "assets/revisions/dandan-day06-outfit.jpg",
]


def run_cmd(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr}")
    return proc.stdout.strip()


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def check_readiness() -> dict:
    items = scan_drops()
    by_day: dict[int, list[dict]] = {}
    for item in items:
        meta = parse_file_metadata(item)
        if meta["day_number"] is not None and not meta["is_pilot"]:
            by_day.setdefault(meta["day_number"], []).append(meta)

    best_per_day: dict[int, dict] = {}
    for d, cands in by_day.items():
        best_per_day[d] = max(cands, key=lambda c: (c["rev_num"], c["modifiedTime"]))

    missing = [d for d in REQUIRED_REBUILD_DAYS if d not in best_per_day]
    return {
        "checked_at_bkk": dt.datetime.now(BKK_TZ).strftime("%Y-%m-%d %H:%M"),
        "drops_folder_id": DROPS_FOLDER_ID,
        "required_days": REQUIRED_REBUILD_DAYS,
        "ready_for_clean_rebuild": len(missing) == 0,
        "present_real_days": sorted(best_per_day.keys()),
        "missing_real_days": missing,
        "selected_files": {str(d): best_per_day[d] for d in sorted(best_per_day.keys())},
        "purge_targets_when_confirmed": TRIAL_AND_PILOT_PURGE_TARGETS,
    }


def download_verbatim(meta: dict, dest_dir: pathlib.Path) -> pathlib.Path:
    dest_dir.mkdir(parents=True, exist_ok=True)
    safe_name = meta["name"].replace("/", "_")
    if meta["mimeType"] == "application/vnd.google-apps.document":
        out_name = safe_name if safe_name.endswith(".md") else f"{safe_name}.md"
        out_path = dest_dir / out_name
        run_cmd(["gdrive", "readonly", "export", meta["id"], str(out_path), "--format", "md"])
    else:
        out_path = dest_dir / safe_name
        run_cmd(["gdrive", "readonly", "download", meta["id"], "--out", str(out_path)])
    return out_path


def execute_clean_rebuild(readiness: dict) -> dict:
    if not readiness["ready_for_clean_rebuild"]:
        raise RuntimeError(
            f"Refused clean rebuild: missing real Grok Bot days {readiness['missing_real_days']} in 01_Grok_Daily_Techo_Drops/."
        )

    # 1. Purge old Day 6 pilot/trial assets cleanly
    purged: list[str] = []
    for rel in TRIAL_AND_PILOT_PURGE_TARGETS:
        p = REPO_ROOT / rel
        if p.is_dir():
            shutil.rmtree(p)
            purged.append(rel)
        elif p.exists():
            p.unlink()
            purged.append(rel)

    # 2. Download Day 1-6 verbatim into data/grok-raw/dayXX/ with SHA-256 locks
    archived: dict[str, dict] = {}
    for d_str, meta in readiness["selected_files"].items():
        day_num = int(d_str)
        raw_dir = GROK_RAW_DIR / f"day{day_num:02d}"
        out_path = download_verbatim(meta, raw_dir)
        archived[d_str] = {
            "day_number": day_num,
            "status": "archived_raw_verbatim_ready_for_render",
            "is_pilot": False,
            "verbatim_locked": True,
            "content_version": meta["content_version"],
            "drive_file_id": meta["id"],
            "drive_file_name": meta["name"],
            "modified_time": meta["modifiedTime"],
            "raw_archive_path": str(out_path.relative_to(REPO_ROOT)),
            "sha256": sha256_file(out_path),
            "archived_at_bkk": dt.datetime.now(BKK_TZ).strftime("%Y-%m-%d %H:%M"),
        }

    # 3. Record verbatim manifest snapshot
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    manifest["clean_rebuild_executed_at_bkk"] = dt.datetime.now(BKK_TZ).strftime("%Y-%m-%d %H:%M")
    manifest["day_6_pilot_purged"] = True
    for d_str, rec in archived.items():
        manifest.setdefault("days", {})[d_str] = rec
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    return {
        "status": "clean_rebuild_verbatim_archived",
        "purged_pilot_paths": purged,
        "archived_verbatim_days": archived,
        "next_step": "Parse data/grok-raw/day01..06 verbatim into data/days/day01..06.json, localize photos into assets/grok-days/, run scripts/extract_travel_db.py and scripts/sync_dandan_brain.py --push-drive",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="v4.0 Clean-Slate Rebuild Gate for Day 1-6 Grok Bot drops.")
    parser.add_argument("--confirm-clean-rebuild", action="store_true", help="Purge pilot assets and archive verified real Day 1-6 verbatim")
    args = parser.parse_args()

    readiness = check_readiness()
    if not args.confirm_clean_rebuild:
        print(json.dumps(readiness, ensure_ascii=False, indent=2))
        return 0

    result = execute_clean_rebuild(readiness)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
