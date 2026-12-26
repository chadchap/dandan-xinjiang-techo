#!/usr/bin/env python3
"""Deterministic Dual-Cloud Sync Engine for DanDan (dandan_01) — Final Architecture v4.0.

Implements:
- DANDAN_ARCHITECTURE_v4_FINAL.md (Immutable Verbatim Diary x Personal Travel Database)
- ANTIGRAVITY_GITHUB_SYNC_RULE.md
- PATCH_DAY6_PILOT_OVERWRITE_REDLINE.md
- PATCH_HIDE_CANON_SHEETS_FROM_DIARY.md

Actions:
1. Refreshes `data/travel-database.json` via `extract_travel_db.build_database()` (excludes pilot days).
2. Generates `canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md` strictly <= 1,500 chars (zero escape pollution).
3. Enforces char-count, JSON validity, escape hygiene, and privacy redlines.
4. Mirrors to Google Drive (`--push-drive`):
   - Native Google Doc `DANDAN_SYNC_SNAPSHOT_LIVE.md` (1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g)
     via `gdocs mutate import-md --update` (after verifying 0 unresolved comments).
   - Raw JSON/MD files including `travel-database.json` (11bnDPG8JxmPaVQyf5UUoiSOG4wPAtBQs) in
     `AI_Command_Hub/DanDan_01_Canon_Backup/` via `gdrive mutate update`.
5. Optionally posts a `00_角色分工同交付規則`-compliant Weekly Review Handoff Doc into
   `AI_Command_Hub/99_Shared_Inbox/` (`--weekly-inbox`).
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
from zoneinfo import ZoneInfo

from extract_travel_db import build_database

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
CHAR_DATA_PATH = REPO_ROOT / "data" / "character-data.json"
DAYS_INDEX_PATH = REPO_ROOT / "data" / "days-index.json"
ROUTE_PLAN_PATH = REPO_ROOT / "data" / "route-plan-12days.json"
MANIFEST_PATH = REPO_ROOT / "data" / "processed_manifest.json"
TRAVEL_DB_PATH = REPO_ROOT / "data" / "travel-database.json"
GROWTH_LOG_PATH = REPO_ROOT / "canon-kit" / "DANDAN_GROWTH_LOG.json"
SNAPSHOT_PATH = REPO_ROOT / "canon-kit" / "DANDAN_SYNC_SNAPSHOT_LIVE.md"

MAX_SNAPSHOT_CHARS = 1500
BKK_TZ = ZoneInfo("Asia/Bangkok")

DRIVE_IDS = {
    "snapshot_gdoc": "1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g",
    "character_data": "1RS7B8l2DjAuaReJYLxZXnDf0BjIDiDip",
    "growth_log": "1owojckyZcLX3VsaMT8AEHi82qszvvejh",
    "route_plan": "1VSL0YmOAEOvk_3XdcC6jdB_z73TFFPjk",
    "travel_db": "11bnDPG8JxmPaVQyf5UUoiSOG4wPAtBQs",
    "portable_skill": "1GnGrGihYo6Xb9XTNMHA0dx3K926wzK54",
    "daily_guide": "1u4FPA4TiDF2TFUJEM62qOm-gf8yP3eAy",
    "shared_inbox_folder": "17sbufpLS8oCXQ7PfVpOH02JB6e5I-vMW",
    "drops_folder": "1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX",
}

PRIVACY_BLOCKLIST = [
    "芊浔日記",
    "芊浔私人",
    "Nicha私人日記",
    "Nicha 私人",
]


def load_json(path: pathlib.Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        raise RuntimeError(f"Invalid JSON in {path}: {exc}") from exc


def compute_age_label(birth_iso: str, now_bkk: dt.datetime) -> str:
    birth = dt.date.fromisoformat(birth_iso)
    today = now_bkk.date()
    years = today.year - birth.year
    months = today.month - birth.month
    if today.day < birth.day:
        months -= 1
    if months < 0:
        years -= 1
        months += 12
    return f"{years} 歲 {months} 個月" if months else f"{years} 歲正"


def format_day_ranges(days: list[int]) -> str:
    if not days:
        return "無"
    days = sorted(set(days))
    ranges: list[str] = []
    start = prev = days[0]
    for d in days[1:]:
        if d == prev + 1:
            prev = d
        else:
            ranges.append(f"Day {start}" if start == prev else f"Day {start}–{prev}")
            start = prev = d
    ranges.append(f"Day {start}" if start == prev else f"Day {start}–{prev}")
    return "、".join(ranges)


def build_snapshot(char_data: dict, manifest: dict, growth_log: dict, travel_db: dict, now_bkk: dt.datetime) -> str:
    dna = char_data["immutable_dna"]
    active_rev = char_data["active_revision_id"]
    birth_date = dna["birth_date"]
    age_label = compute_age_label(birth_date, now_bkk)

    manifest_days = manifest.get("days", {})
    grok_days = sorted(
        int(k) for k, v in manifest_days.items()
        if v.get("status") == "published_grok_canon" and not v.get("is_pilot")
    )
    pilot_days = sorted(int(k) for k, v in manifest_days.items() if v.get("is_pilot"))
    awaiting_days = sorted(
        int(k) for k, v in manifest_days.items()
        if v.get("status") == "awaiting_grok_drop"
    )

    grok_label = format_day_ranges(grok_days)
    pilot_label = f"{format_day_ranges(pilot_days)}（試演繹待清場）" if pilot_days else "無（試演繹已清場）"
    route_plan = load_json(ROUTE_PLAN_PATH) if ROUTE_PLAN_PATH.exists() else {}
    plan_awaiting = [
        int(d["day"]) for d in route_plan.get("days", [])
        if d.get("status") == "awaiting_grok_drop"
    ]
    all_awaiting = sorted(set(awaiting_days) | set(plan_awaiting))
    await_label = f"{format_day_ranges(all_awaiting)}（Plan B 待 Grok 原稿）" if all_awaiting else "無"

    latest_day_num = max(grok_days) if grok_days else 0
    latest_day_ver = manifest_days.get(str(latest_day_num), {}).get("content_version", "r1")
    latest_day_photos = len(manifest_days.get(str(latest_day_num), {}).get("localized_photos", []))

    db_stats = travel_db.get("stats", {})
    db_summary = (
        f"共 {db_stats.get('total_records', 0)} 筆（路線 {db_stats.get('destinations', 0)} / "
        f"餐廳 {db_stats.get('restaurants', 0)} / 酒店 {db_stats.get('hotels', 0)} / "
        f"景點 {db_stats.get('attractions', 0)} / 貼士 {db_stats.get('packing_and_tips', 0)}）"
    )

    reviews = growth_log.get("weekly_reviews", [])
    latest_review = reviews[-1] if reviews else {}
    lessons = latest_review.get("lessons_learned", [])[:3]
    lessons_md = "\n".join(
        f"  {i}. {txt[:36] + ('…' if len(txt) > 36 else '')}"
        for i, txt in enumerate(lessons, start=1)
    )
    sync_ts = now_bkk.strftime("%Y-%m-%d %H:%M")

    content = f"""# DanDan (`dandan_01`) 跨平台共用大腦即時快照

- **同步**：{sync_ts} (BKK) ｜ **架構**：`v4.2 不可篡改日誌×旅遊DB` ｜ **版本**：`{active_rev}`
- **永久主站**：https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01
- **公開快照**：https://chadchap.github.io/dandan-xinjiang-techo/canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md
- **旅遊 DB**：https://chadchap.github.io/dandan-xinjiang-techo/data/travel-database.json（{db_summary}）
- **Drive 投遞**：`01_Grok_Daily_Techo_Drops/` ｜ **指令**：`NEXT_DIRECTIVE_FOR_GROK.md`

## 01 · 不可變核心 DNA（三平台鎖定）

- **身份**：DanDan（蛋蛋 / 蛋蛋ちゃん）· `2011-11-02`（現齡 **{age_label}**，15→20 歲定型；**未滿 18 歲禁酒**）· 152→162cm
- **外觀**：銀灰短微捲鮑伯頭 `#C2C2C6`（實景／特寫／Q 版統一）＋圓亮暖灰棕眼 `#6E5A4E`＋左顴下細小暖啡美人痣＋暖象牙真實膚質 `#F1D2C2`
- **色票**：`#C2C2C6`/`#1E2A3A`/`#F5F5F7`/`#D8CEC2`/`#F1D2C2`；活潑廣東話陪 Chad & Nicha（及 Chai Chai、Maiao）

## 02 · 收錄進度與 v4.2 紅線

- **Grok 原稿**：{grok_label}（最新 Day {latest_day_num} `{latest_day_ver}`＋{latest_day_photos} 真圖落地） ｜ **待收錄**：{await_label} ｜ **試驗版**：{pilot_label}
- **v4.2 鐵則**：① 嚴禁改原文（`data/grok-raw/` SHA-256 鎖）；② 前台零顯示基準原圖；③ 旅遊 DB 純真稿零試演繹；④ 22:00 巡檢空跑秒退 `NO_NEW_DROPS`。
- **已內化成長**：
{lessons_md}

## 03 · 三引擎不可越界分工

- **Grok Bot**：唯一原稿作者，唯讀 `NEXT_DIRECTIVE_FOR_GROK.md`＋本檔並投遞至 `01_Grok_Daily_Techo_Drops/`。
- **Gemini**：質檢官×15→20 歲總導演，寫入拍板方向至 `NEXT_DIRECTIVE_FOR_GROK.md`。
- **Antigravity**：不可篡改歸檔、相片本地化 `assets/grok-days/`、抽取 `travel-database.json` 並雙雲端同步。
"""
    return content.strip() + "\n"


def validate_snapshot(content: str) -> dict:
    char_count = len(content)
    non_ws = len(re.sub(r"\s+", "", content))
    errors = []
    if char_count > MAX_SNAPSHOT_CHARS:
        errors.append(f"Snapshot length {char_count} exceeds {MAX_SNAPSHOT_CHARS} char limit!")
    for bad_token in ("https\\:", "http\\:", "\\_", "\\+"):
        if bad_token in content:
            errors.append(f"Detected markdown escape pollution: {bad_token!r}")
    for blocked in PRIVACY_BLOCKLIST:
        if blocked in content:
            errors.append(f"Privacy redline violation: detected {blocked!r}")
    if "dandan_01" not in content or "#C2C2C6" not in content:
        errors.append("Missing mandatory Canon anchor (`dandan_01` or `#C2C2C6`)")
    if errors:
        raise ValueError("; ".join(errors))
    return {"total_chars": char_count, "non_ws_chars": non_ws, "limit": MAX_SNAPSHOT_CHARS}


def run_cmd(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(
            f"Command failed ({proc.returncode}): {' '.join(cmd)}\nSTDOUT: {proc.stdout}\nSTDERR: {proc.stderr}"
        )
    return proc.stdout.strip()


READ_ONLY_DRIVE_IDS = frozenset({
    "1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX",  # 01_Grok_Daily_Techo_Drops/
    "1kSJoZQk0_VTIBBpk03tMpCLP0azo8CKInqvSPEvo4D0",  # NEXT_DIRECTIVE_FOR_GROK.md
    "1IfXOuD70vjoXDF4YQaG9ml316BK-PPe1pMbq3-v75Tk",  # DANDAN_ARCHITECTURE_v4_FINAL.md
    "1YDNTpYve9vwsO8kpPaDJYHoWV9EIcmcLuJcXIxYKSqE",  # DANDAN_NANNY_OBSERVATION_LOG.md
})


def push_to_drive(snapshot_path: pathlib.Path) -> list[str]:
    logs: list[str] = []
    if DRIVE_IDS["snapshot_gdoc"] in READ_ONLY_DRIVE_IDS:
        raise PermissionError("Refused write to READ_ONLY_DRIVE_IDS target!")
    comments_raw = run_cmd(["gdocs", "readonly", "list-comments", DRIVE_IDS["snapshot_gdoc"], "--json"])
    comments = json.loads(comments_raw) if comments_raw else []
    open_comments = [c for c in comments if not c.get("resolved")]
    if open_comments:
        raise RuntimeError(
            f"Aborted Google Doc overwrite: {len(open_comments)} unresolved comment(s) on {DRIVE_IDS['snapshot_gdoc']}"
        )

    out = run_cmd([
        "gdocs", "mutate", "import-md", str(snapshot_path),
        "--update", DRIVE_IDS["snapshot_gdoc"],
    ])
    logs.append(f"gdocs update DANDAN_SYNC_SNAPSHOT_LIVE.md: {out.splitlines()[-1] if out else 'OK'}")

    raw_mirrors = [
        ("character-data.json", DRIVE_IDS["character_data"], CHAR_DATA_PATH),
        ("DANDAN_GROWTH_LOG.json", DRIVE_IDS["growth_log"], GROWTH_LOG_PATH),
        ("route-plan-12days.json", DRIVE_IDS["route_plan"], ROUTE_PLAN_PATH),
        ("travel-database.json", DRIVE_IDS["travel_db"], TRAVEL_DB_PATH),
        ("DANDAN_PORTABLE_SKILL.md", DRIVE_IDS["portable_skill"], REPO_ROOT / "canon-kit" / "DANDAN_PORTABLE_SKILL.md"),
        ("DAILY_EDITION_GUIDE.md", DRIVE_IDS["daily_guide"], REPO_ROOT / "docs" / "DAILY_EDITION_GUIDE.md"),
    ]
    for label, file_id, local_path in raw_mirrors:
        if file_id in READ_ONLY_DRIVE_IDS:
            raise PermissionError(f"Refused write to READ_ONLY_DRIVE_IDS target: {label} ({file_id})")
        res = run_cmd(["gdrive", "mutate", "update", file_id, str(local_path)])
        logs.append(f"gdrive update {label}: {res.splitlines()[-1] if res else 'OK'}")

    return logs


def deliver_weekly_inbox(char_data: dict, growth_log: dict, travel_db: dict, now_bkk: dt.datetime, custom_topic: str | None) -> dict:
    reviews = growth_log.get("weekly_reviews", [])
    latest = reviews[-1] if reviews else {}
    period = latest.get("period", "新疆篇進度復盤")
    lessons = latest.get("lessons_learned", [])[:3]
    personality = latest.get("personality_growth", "")
    st = travel_db.get("stats", {})

    ts_display = now_bkk.strftime("%Y-%m-%d %H:%M")
    ts_fname = now_bkk.strftime("%Y-%m-%d_%H%M")
    topic = custom_topic or "DanDan_v4最終架構與旅遊DB就緒"
    doc_title = f"{ts_fname}_Antigravity_{topic}"

    lessons_bullets = "\n".join(f"- {item}" for item in lessons)
    body = f"""# {doc_title}

- **From**: Antigravity
- **To**: Chad / Gro / 蛋蛋ちゃん / Gemini
- **Date**: {ts_display} (Asia/Bangkok)
- **Topic**: {topic}
- **Status**: 完成
- **Key points**:
  1. 已全面升級至 `DANDAN_ARCHITECTURE_v4_FINAL`：嚴禁修改 Grok Bot 任何手帳原文（原字歸檔 `data/grok-raw/`＋SHA-256 校驗），並備妥 Day 1–6 安全開機清場重建腳本 `scripts/rebuild_from_grok_day1.py`。
  2. 已建構並實測個人旅遊 Database 抽取引擎 `scripts/extract_travel_db.py` → `data/travel-database.json`（已收錄真實 Day 5 共 {st.get('total_records', 0)} 筆結構化旅遊數據，自動排除 Day 6 試驗版），並上線網站內建速查與 JSON API 匯出介面。
  3. 雙雲端大腦快照 `DANDAN_SYNC_SNAPSHOT_LIVE.md`（≤1,500 字）與 `travel-database.json` 已同步至 GitHub Pages 及 Google Drive。
- **Next action**: 等待 Grok Bot 蛋蛋上傳真實 Day 1–6 至 `01_Grok_Daily_Techo_Drops/`；集齊並經 Chad 確認後，即執行清場重建並生成完整 Day 1–6 個人旅遊 Database。
- **Sources**: [DanDan 永久主站](https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01) ｜ [個人旅遊 Database JSON](https://chadchap.github.io/dandan-xinjiang-techo/data/travel-database.json) ｜ [公開即時快照](https://chadchap.github.io/dandan-xinjiang-techo/canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md)

## 本期復盤摘要（{period}）

{lessons_bullets}

**性格成長軌跡**：{personality}
"""

    with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False, encoding="utf-8") as tmp:
        tmp.write(body)
        tmp_path = pathlib.Path(tmp.name)

    try:
        out = run_cmd(["gdocs", "mutate", "import-md", str(tmp_path), "--title", doc_title, "--json"])
        meta = json.loads(out)
        doc_id = meta.get("documentId") or meta.get("id")
        if not doc_id:
            raise RuntimeError(f"Could not extract documentId from gdocs import-md output: {out}")

        mv_out = run_cmd(["gdrive", "mutate", "mv", doc_id, DRIVE_IDS["shared_inbox_folder"]])
        return {
            "doc_id": doc_id,
            "title": doc_title,
            "url": f"https://docs.google.com/document/d/{doc_id}/edit",
            "move_result": mv_out,
        }
    finally:
        tmp_path.unlink(missing_ok=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync DanDan (dandan_01) v4.0 live snapshot and Travel DB across GitHub and Drive.")
    parser.add_argument("--push-drive", action="store_true", help="Mirror snapshot, travel DB, and JSON/MD files to Google Drive")
    parser.add_argument("--weekly-inbox", action="store_true", help="Post 00_角色分工同交付規則 handoff doc to 99_Shared_Inbox")
    parser.add_argument("--topic", type=str, default=None, help="Custom topic suffix for weekly inbox doc")
    args = parser.parse_args()

    now_bkk = dt.datetime.now(BKK_TZ)
    # 1. Always refresh data/travel-database.json cleanly from non-pilot archived days first
    travel_db = build_database(include_pilot=False)
    TRAVEL_DB_PATH.write_text(json.dumps(travel_db, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    char_data = load_json(CHAR_DATA_PATH)
    manifest = load_json(MANIFEST_PATH)
    growth_log = load_json(GROWTH_LOG_PATH)

    snapshot_md = build_snapshot(char_data, manifest, growth_log, travel_db, now_bkk)
    stats = validate_snapshot(snapshot_md)
    SNAPSHOT_PATH.write_text(snapshot_md, encoding="utf-8")

    result: dict = {
        "status": "ok",
        "synced_at_bkk": now_bkk.strftime("%Y-%m-%d %H:%M"),
        "snapshot_path": str(SNAPSHOT_PATH),
        "validation": stats,
        "travel_db_stats": travel_db["stats"],
    }

    if args.push_drive:
        result["drive_sync"] = push_to_drive(SNAPSHOT_PATH)

    if args.weekly_inbox:
        result["weekly_inbox"] = deliver_weekly_inbox(char_data, growth_log, travel_db, now_bkk, args.topic)

    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
