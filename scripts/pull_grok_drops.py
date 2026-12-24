#!/usr/bin/env python3
"""Pull-Before-Work scanner & asset localizer for 01_Grok_Daily_Techo_Drops/.

Implements Permanent Closed-Loop Protocol v3.2:
- Scans Google Drive AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/
  (Folder ID: 1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX).
- Groups files by DayXX, selects ONLY the highest content_version (rN) or latest modifiedTime.
- Diffs against data/processed_manifest.json to prevent duplicate processing.
- Triggers DAY6_PILOT_OVERWRITE alert when day_number == 6 and is_pilot == false is detected.
- Provides localize_images() helper to download Grok Bot images safely into assets/grok-days/dayXX/.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import re
import subprocess
import sys
import urllib.request
from zoneinfo import ZoneInfo

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST_PATH = REPO_ROOT / "data" / "processed_manifest.json"
GROK_ASSETS_ROOT = REPO_ROOT / "assets" / "grok-days"
DROPS_FOLDER_ID = "1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX"
BKK_TZ = ZoneInfo("Asia/Bangkok")

DAY_RE = re.compile(r"(?:day|d)[\s_-]*0?(\d{1,2})", re.IGNORECASE)
REV_RE = re.compile(r"(?:^|[_\-\s.])r(\d+)(?:$|[_\-\s.])", re.IGNORECASE)


def run_cmd(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr}")
    return proc.stdout.strip()


def parse_revision_num(version_str: str | None) -> int:
    if not version_str:
        return 0
    m = re.search(r"r(\d+)", str(version_str), re.IGNORECASE)
    return int(m.group(1)) if m else 0


def parse_file_metadata(item: dict) -> dict:
    name = item.get("name", "")
    day_match = DAY_RE.search(name)
    rev_match = REV_RE.search(name)
    is_pilot = "pilot" in name.lower() or "試演繹" in name
    return {
        "id": item.get("id"),
        "name": name,
        "mimeType": item.get("mimeType"),
        "modifiedTime": item.get("modifiedTime", ""),
        "day_number": int(day_match.group(1)) if day_match else None,
        "content_version": f"r{rev_match.group(1)}" if rev_match else "r1",
        "rev_num": int(rev_match.group(1)) if rev_match else 1,
        "is_pilot": is_pilot,
    }


def scan_drops() -> list[dict]:
    raw = run_cmd(["gdrive", "readonly", "ls", DROPS_FOLDER_ID, "--max", "100", "--json"])
    items = json.loads(raw) if raw else []
    return [i for i in items if i.get("mimeType") != "application/vnd.google-apps.folder"]


def localize_image(url: str, day_num: int, filename: str) -> pathlib.Path:
    target_dir = GROK_ASSETS_ROOT / f"day{day_num:02d}"
    target_dir.mkdir(parents=True, exist_ok=True)
    dest = target_dir / filename
    req = urllib.request.Request(url, headers={"User-Agent": "DanDan-Techo-Localizer/3.2"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        dest.write_bytes(resp.read())
    return dest


def evaluate_drops(items: list[dict], manifest: dict) -> dict:
    grouped: dict[int, list[dict]] = {}
    unclassified: list[dict] = []

    for item in items:
        meta = parse_file_metadata(item)
        if meta["day_number"] is None:
            unclassified.append(meta)
        else:
            grouped.setdefault(meta["day_number"], []).append(meta)

    pending_ingests: list[dict] = []
    already_processed: list[dict] = []
    day6_pilot_overwrite = False

    manifest_days = manifest.get("days", {})

    for day_num in sorted(grouped.keys()):
        candidates = grouped[day_num]
        # Select highest content_version (rN), breaking ties by latest modifiedTime
        best = max(candidates, key=lambda c: (c["rev_num"], c["modifiedTime"]))
        existing = manifest_days.get(str(day_num), {})

        existing_is_pilot = bool(existing.get("is_pilot", False))
        existing_rev = parse_revision_num(existing.get("content_version"))
        existing_mod = existing.get("modified_time") or ""
        existing_id = existing.get("drive_file_id")

        # Day 6 Pilot Overwrite Redline (v3.2): real day_number=6 & is_pilot=false forces full overwrite
        if day_num == 6 and existing_is_pilot and not best["is_pilot"]:
            day6_pilot_overwrite = True
            pending_ingests.append({
                "action": "OVERWRITE_PILOT_DAY6",
                "day_number": 6,
                "candidate": best,
                "purge_targets": manifest.get("day_6_pilot_overwrite_rule", {}).get("pilot_assets_to_purge", []),
            })
            continue

        is_new_day = existing.get("status") in (None, "awaiting_grok_drop")
        is_higher_rev = best["rev_num"] > existing_rev
        is_newer_file = (
            best["rev_num"] == existing_rev
            and best["modifiedTime"] > existing_mod
            and best["id"] != existing_id
        )

        if is_new_day or is_higher_rev or is_newer_file:
            pending_ingests.append({
                "action": "INGEST_NEW_DAY" if is_new_day else "UPGRADE_REVISION",
                "day_number": day_num,
                "candidate": best,
                "previous_version": existing.get("content_version"),
            })
        else:
            already_processed.append({
                "day_number": day_num,
                "skipped_file": best["name"],
                "content_version": best["content_version"],
                "reason": "Already processed in data/processed_manifest.json",
            })

    return {
        "scanned_at_bkk": dt.datetime.now(BKK_TZ).strftime("%Y-%m-%d %H:%M"),
        "drops_folder_id": DROPS_FOLDER_ID,
        "total_remote_files": len(items),
        "day6_pilot_overwrite_triggered": day6_pilot_overwrite,
        "pending_ingests": pending_ingests,
        "already_processed": already_processed,
        "unclassified_files": unclassified,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Pull-Before-Work scanner for 01_Grok_Daily_Techo_Drops/.")
    parser.add_argument("--update-scan-time", action="store_true", help="Write last_scanned_bkk into data/processed_manifest.json")
    args = parser.parse_args()

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    items = scan_drops()
    report = evaluate_drops(items, manifest)

    if args.update_scan_time:
        manifest["last_scanned_bkk"] = report["scanned_at_bkk"]
        MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
