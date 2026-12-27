#!/usr/bin/env python3
"""Pull-Before-Work scanner, universal Drive text reader & Strict No-Op exit gate (v4.2).

UNIDIRECTIONAL PERMISSION MATRIX (HARD-LOCKED READ-ONLY TARGETS):
- NEVER mutates `01_Grok_Daily_Techo_Drops/` (1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX)
- NEVER mutates `NEXT_DIRECTIVE_FOR_GROK.md` (1kSJoZQk0_VTIBBpk03tMpCLP0azo8CKInqvSPEvo4D0)
- NEVER mutates `DANDAN_ARCHITECTURE_v4_FINAL.md` (1IfXOuD70vjoXDF4YQaG9ml316BK-PPe1pMbq3-v75Tk)

Features:
- Universal reader (`read_drive_file_text`): supports BOTH plain-text `.md`/`.txt`/`.json`
  and native Google Docs (`application/vnd.google-apps.document` -> exports as `text/plain`).
- Strict No-Op Exit (`--strict-noop`): if 0 new days and 0 higher `rN` vs `data/processed_manifest.json`,
  prints `NO_NEW_DROPS` and exits 0 immediately (zero writes, zero commit, zero quota waste).
- Day 6 Pilot Overwrite detection (`day_number == 6 && is_pilot == false`).
- Asset localizer helper (`localize_image`) saving images into `assets/grok-days/dayXX/`.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import urllib.request
from zoneinfo import ZoneInfo

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST_PATH = REPO_ROOT / "data" / "processed_manifest.json"
GROK_ASSETS_ROOT = REPO_ROOT / "assets" / "grok-days"

DROPS_FOLDER_ID = "1joSYpewANIenXCC6gmJVks2ofwRSZRLY"  # GrokBot_Only_Hub/蛋蛋ちゃん/手帳日記/2027-02/
LEGACY_DROPS_FOLDER_ID = "1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX"  # Old 01_Grok_Daily_Techo_Drops/
PHOTOS_FOLDER_ID = "1EUACrrQ4vOYDqxZaKSQr5J0sUH2eq4mV"  # GrokBot_Only_Hub/蛋蛋ちゃん/相片/2027-02/
VIDEOS_FOLDER_ID = "1kgrK99OinHWiqFTyrN8fs_aenSuU7x44"  # GrokBot_Only_Hub/蛋蛋ちゃん/影片/
NEXT_DIRECTIVE_FILE_ID = "1xkorMcPW7vVt2BIJD1tdwNqSNlJu5BKziEibZhks-8Y"  # New NEXT_DIRECTIVE_FOR_GROK
LEGACY_NEXT_DIRECTIVE_FILE_ID = "1kSJoZQk0_VTIBBpk03tMpCLP0azo8CKInqvSPEvo4D0"
ARCH_V4_FILE_ID = "1IfXOuD70vjoXDF4YQaG9ml316BK-PPe1pMbq3-v75Tk"

READ_ONLY_DRIVE_IDS = frozenset({
    DROPS_FOLDER_ID,
    LEGACY_DROPS_FOLDER_ID,
    PHOTOS_FOLDER_ID,
    VIDEOS_FOLDER_ID,
    NEXT_DIRECTIVE_FILE_ID,
    LEGACY_NEXT_DIRECTIVE_FILE_ID,
    ARCH_V4_FILE_ID,
})

BKK_TZ = ZoneInfo("Asia/Bangkok")
DAY_RE = re.compile(r"(?:day|d)[\s_-]*0?(\d{1,2})", re.IGNORECASE)
REV_RE = re.compile(r"(?:^|[_\-\s.])r(\d+)(?:$|[_\-\s.])", re.IGNORECASE)


def run_cmd(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr}")
    return proc.stdout.strip()


def read_drive_file_text(file_id: str) -> dict:
    """Read ANY Drive text file transparently: supports native Google Docs (text/plain export) & raw .md/.txt."""
    info_raw = run_cmd(["gdrive", "readonly", "info", file_id, "--json"])
    info = json.loads(info_raw)
    mime = info.get("mimeType", "")
    name = info.get("name", file_id)

    with tempfile.NamedTemporaryFile(suffix=".txt", delete=False) as tmp:
        tmp_path = pathlib.Path(tmp.name)

    try:
        if mime == "application/vnd.google-apps.document":
            run_cmd(["gdrive", "readonly", "export", file_id, str(tmp_path), "--format", "txt"])
            read_mode = "google_doc_export_text_plain"
        else:
            run_cmd(["gdrive", "readonly", "download", file_id, "--out", str(tmp_path)])
            read_mode = "raw_file_download"
        text = tmp_path.read_text(encoding="utf-8-sig")
    finally:
        tmp_path.unlink(missing_ok=True)

    return {
        "file_id": file_id,
        "name": name,
        "mimeType": mime,
        "modifiedTime": info.get("modifiedTime"),
        "read_mode": read_mode,
        "char_count": len(text),
        "text": text,
    }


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
    req = urllib.request.Request(url, headers={"User-Agent": "DanDan-Techo-Localizer/4.2"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        dest.write_bytes(resp.read())
    return dest


IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".gif")


def is_image_item(item: dict) -> bool:
    mime = str(item.get("mimeType") or "").lower()
    name = str(item.get("name") or "").lower()
    return mime.startswith("image/") or name.endswith(IMAGE_EXTS)


def evaluate_drops(items: list[dict], manifest: dict) -> dict:
    grouped: dict[int, list[dict]] = {}
    unclassified: list[dict] = []
    image_files: list[dict] = []

    for item in items:
        if is_image_item(item):
            image_files.append({
                "id": item.get("id"),
                "name": item.get("name", ""),
                "mimeType": item.get("mimeType"),
                "modifiedTime": item.get("modifiedTime", ""),
            })
            continue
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
        best = max(candidates, key=lambda c: (c["rev_num"], c["modifiedTime"]))
        existing = manifest_days.get(str(day_num), {})

        existing_is_pilot = bool(existing.get("is_pilot", False))
        existing_rev = parse_revision_num(existing.get("content_version"))
        existing_mod = existing.get("modified_time") or ""
        existing_id = existing.get("drive_file_id")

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
        is_page_upgrade = existing.get("source_mode") == "grok_book2_page_extract" and bool(best.get("id"))
        is_higher_rev = best["rev_num"] > existing_rev
        is_newer_file = (
            best["rev_num"] == existing_rev
            and best["modifiedTime"] > existing_mod
            and best["id"] != existing_id
        )

        if is_new_day or is_page_upgrade or is_higher_rev or is_newer_file:
            action_name = (
                "INGEST_NEW_DAY"
                if is_new_day
                else "UPGRADE_FROM_PAGE_EXTRACT"
                if is_page_upgrade
                else "UPGRADE_REVISION"
            )
            pending_ingests.append({
                "action": action_name,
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
        "remote_file_names": [i.get("name", "") for i in items],
        "day6_pilot_overwrite_triggered": day6_pilot_overwrite,
        "pending_ingests": pending_ingests,
        "already_processed": already_processed,
        "image_files": image_files,
        "unclassified_files": unclassified,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="v4.2 Pull-Before-Work scanner & universal Drive text reader.")
    parser.add_argument("--strict-noop", action="store_true", help="Print NO_NEW_DROPS and exit 0 immediately if no new drops/rN")
    parser.add_argument("--update-scan-time", action="store_true", help="Update last_scanned_bkk in data/processed_manifest.json")
    parser.add_argument("--read-file", type=str, default=None, help="Read a Drive File ID (supports raw .md & Google Doc text/plain export)")
    args = parser.parse_args()

    if args.read_file:
        doc = read_drive_file_text(args.read_file)
        print(json.dumps(doc, ensure_ascii=False, indent=2))
        return 0

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    items = scan_drops()
    report = evaluate_drops(items, manifest)

    if args.strict_noop and not report["pending_ingests"] and not report["day6_pilot_overwrite_triggered"]:
        print("NO_NEW_DROPS")
        return 0

    if args.update_scan_time:
        manifest["last_scanned_bkk"] = report["scanned_at_bkk"]
        MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
