#!/usr/bin/env python3
"""Deterministic Dual-Cloud Sync Engine for DanDan (dandan_01) — Protocol v3.2.

Implements:
- ANTIGRAVITY_GITHUB_SYNC_RULE.md
- DANDAN_MASTER_WORKFLOW_v3_GROK_DRIVEN.md & Protocol v3.2
- PATCH_DAY6_PILOT_OVERWRITE_REDLINE.md
- PATCH_HIDE_CANON_SHEETS_FROM_DIARY.md

Actions:
1. Generates canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md strictly <= 1,500 chars (zero escape pollution).
2. Enforces char-count, JSON validity, escape hygiene, and privacy redlines.
3. Mirrors to Google Drive:
   - Native Google Doc DANDAN_SYNC_SNAPSHOT_LIVE.md (1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g)
     via `gdocs mutate import-md --update` (after verifying 0 unresolved comments).
   - Raw JSON/MD files in AI_Command_Hub/DanDan_01_Canon_Backup/ via `gdrive mutate update`.
4. Optionally posts a 00_角色分工同交付規則-compliant Weekly Review Handoff Doc into
   AI_Command_Hub/99_Shared_Inbox/ (`--weekly-inbox`).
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

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
CHAR_DATA_PATH = REPO_ROOT / "data" / "character-data.json"
DAYS_INDEX_PATH = REPO_ROOT / "data" / "days-index.json"
ROUTE_PLAN_PATH = REPO_ROOT / "data" / "route-plan-12days.json"
MANIFEST_PATH = REPO_ROOT / "data" / "processed_manifest.json"
GROWTH_LOG_PATH = REPO_ROOT / "canon-kit" / "DANDAN_GROWTH_LOG.json"
SNAPSHOT_PATH = REPO_ROOT / "canon-kit" / "DANDAN_SYNC_SNAPSHOT_LIVE.md"

MAX_SNAPSHOT_CHARS = 1500
BKK_TZ = ZoneInfo("Asia/Bangkok")

DRIVE_IDS = {
    "snapshot_gdoc": "1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g",
    "character_data": "1RS7B8l2DjAuaReJYLxZXnDf0BjIDiDip",
    "growth_log": "1owojckyZcLX3VsaMT8AEHi82qszvvejh",
    "route_plan": "1VSL0YmOAEOvk_3XdcC6jdB_z73TFFPjk",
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


def build_snapshot(char_data: dict, days_index: dict, manifest: dict, growth_log: dict, now_bkk: dt.datetime) -> str:
    dna = char_data["immutable_dna"]
    active_rev = char_data["active_revision_id"]
    birth_date = dna["birth_date"]
    age_label = compute_age_label(birth_date, now_bkk)

    manifest_days = manifest.get("days", {})
    grok_days = sorted(
        int(k) for k, v in manifest_days.items()
        if v.get("status") == "published_grok_canon" and not v.get("is_pilot")
    )
    pilot_days = sorted(
        int(k) for k, v in manifest_days.items()
        if v.get("is_pilot")
    )
    awaiting_days = sorted(
        int(k) for k, v in manifest_days.items()
        if v.get("status") == "awaiting_grok_drop"
    )

    grok_label = format_day_ranges(grok_days)
    pilot_label = f"{format_day_ranges(pilot_days)}（試演繹待覆蓋）" if pilot_days else "無"
    await_label = format_day_ranges(awaiting_days)

    reviews = growth_log.get("weekly_reviews", [])
    latest_review = reviews[-1] if reviews else {}
    lessons = latest_review.get("lessons_learned", [])[:3]
    # Keep each lesson concise so snapshot stays comfortably under 1,500 chars
    lessons_md = "\n".join(
        f"  {i}. {txt[:68] + ('…' if len(txt) > 68 else '')}"
        for i, txt in enumerate(lessons, start=1)
    )
    sync_ts = now_bkk.strftime("%Y-%m-%d %H:%M")

    content = f"""# DanDan (`dandan_01`) 跨平台共用大腦即時快照

- **同步**：{sync_ts} (BKK) ｜ **協議**：`v3.2 Grok 手帳驅動閉環` ｜ **版本**：`{active_rev}`
- **永久主站**：https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01
- **公開快照**：https://chadchap.github.io/dandan-xinjiang-techo/canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md
- **JSON**：`data/character-data.json` ｜ `canon-kit/DANDAN_GROWTH_LOG.json` ｜ `data/processed_manifest.json`
- **Drive 投遞站**：`AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/`

## 01 · 不可變核心 DNA（三平台鎖定）

- **身份年齡**：DanDan（蛋蛋 / 蛋蛋ちゃん）· `2011-11-02`（現齡 **{age_label}**，15→20 歲定型；**未滿 18 歲嚴禁飲酒**）· 152→162cm
- **外觀紅線**：銀灰短微捲鮑伯頭 `#C2C2C6`（實景／特寫／Q 版統一）＋圓亮暖灰棕眼 `#6E5A4E`＋左顴下細小暖啡美人痣＋暖象牙真實膚質 `#F1D2C2`
- **色票與語氣**：`#C2C2C6`/`#1E2A3A`/`#F5F5F7`/`#D8CEC2`/`#F1D2C2`；活潑香港廣東話陪伴 Chad & Nicha（及 Chai Chai、Maiao）

## 02 · 收錄進度與紅線狀態

- **Grok 原稿**：{grok_label} ｜ **待補傳**：{await_label} ｜ **試驗版**：{pilot_label}
- **已落實紅線**：① 已永久刪除 07:30 自動代寫 Cron，唯 Grok Bot 為作者；② 前台徹底移除 6 張基準原圖（只留後台 `assets/canon/`）；③ Day 1 起連續時間軸；④ 真實 Day 6（`is_pilot: false`）一到即徹底清舊覆蓋。
- **最近成長領悟**：
{lessons_md}

## 03 · 三方閉環分工

- **Grok Bot**：唯一每日手帳作者，投遞原稿至 `01_Grok_Daily_Techo_Drops/`。
- **Gemini**：宏觀總控室，每週綜合日記出 A/B/C 成長選項俾 Chaddy 拍板。
- **Antigravity**：Pull-Before-Work 防重複拉取、相片本地化至 `assets/grok-days/dayXX/`、375px 質檢並同步 GitHub＋Drive。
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


def push_to_drive(snapshot_path: pathlib.Path) -> list[str]:
    logs: list[str] = []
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
        ("DANDAN_PORTABLE_SKILL.md", DRIVE_IDS["portable_skill"], REPO_ROOT / "canon-kit" / "DANDAN_PORTABLE_SKILL.md"),
        ("DAILY_EDITION_GUIDE.md", DRIVE_IDS["daily_guide"], REPO_ROOT / "docs" / "DAILY_EDITION_GUIDE.md"),
    ]
    for label, file_id, local_path in raw_mirrors:
        res = run_cmd(["gdrive", "mutate", "update", file_id, str(local_path)])
        logs.append(f"gdrive update {label}: {res.splitlines()[-1] if res else 'OK'}")

    return logs


def deliver_weekly_inbox(char_data: dict, growth_log: dict, now_bkk: dt.datetime, custom_topic: str | None) -> dict:
    reviews = growth_log.get("weekly_reviews", [])
    latest = reviews[-1] if reviews else {}
    period = latest.get("period", "新疆篇進度復盤")
    lessons = latest.get("lessons_learned", [])[:3]
    personality = latest.get("personality_growth", "")

    ts_display = now_bkk.strftime("%Y-%m-%d %H:%M")
    ts_fname = now_bkk.strftime("%Y-%m-%d_%H%M")
    topic = custom_topic or "DanDan_v32閉環協議同步報告"
    doc_title = f"{ts_fname}_Antigravity_{topic}"

    lessons_bullets = "\n".join(f"- {item}" for item in lessons)
    body = f"""# {doc_title}

- **From**: Antigravity
- **To**: Chad / Gro / 蛋蛋ちゃん / Gemini
- **Date**: {ts_display} (Asia/Bangkok)
- **Topic**: {topic}
- **Status**: 完成
- **Key points**:
  1. 已全面落實永久閉環協議 v3.2：永久刪除每日 07:30 自動代寫未來日記 Cron，改為只從 `01_Grok_Daily_Techo_Drops/` 按最大 `rN` 拉取 Grok Bot 蛋蛋實寫原稿。
  2. 前台徹底移除 6 張防走樣基準原圖（退居後台 `assets/canon/`），並改為 Day 1 起完整連續時間軸與 Grok 手帳原生閱讀流；現有 Day 6 已標記 `is_pilot: true` 並建立 `data/processed_manifest.json` 待真實 Day 6 強制覆蓋。
  3. 濃縮大腦快照 `canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md`（≤1,500 字）已實測同步至 GitHub Pages 及 Google Drive 原生 Doc。
- **Next action**: 等待 Grok Bot 蛋蛋補傳 Day 1–5 原稿及真實 Day 6 至 `01_Grok_Daily_Techo_Drops/`；Antigravity 隨時執行 `scripts/pull_grok_drops.py` 增量收錄並本地化相片至 `assets/grok-days/dayXX/`。
- **Sources**: [DanDan 永久主站](https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01) ｜ [公開即時快照](https://chadchap.github.io/dandan-xinjiang-techo/canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md) ｜ [processed_manifest.json](https://chadchap.github.io/dandan-xinjiang-techo/data/processed_manifest.json)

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
    parser = argparse.ArgumentParser(description="Sync DanDan (dandan_01) v3.2 live snapshot across GitHub and Drive.")
    parser.add_argument("--push-drive", action="store_true", help="Mirror snapshot and JSON/MD files to Google Drive")
    parser.add_argument("--weekly-inbox", action="store_true", help="Post 00_角色分工同交付規則 handoff doc to 99_Shared_Inbox")
    parser.add_argument("--topic", type=str, default=None, help="Custom topic suffix for weekly inbox doc")
    args = parser.parse_args()

    now_bkk = dt.datetime.now(BKK_TZ)
    char_data = load_json(CHAR_DATA_PATH)
    days_index = load_json(DAYS_INDEX_PATH)
    manifest = load_json(MANIFEST_PATH)
    growth_log = load_json(GROWTH_LOG_PATH)

    snapshot_md = build_snapshot(char_data, days_index, manifest, growth_log, now_bkk)
    stats = validate_snapshot(snapshot_md)
    SNAPSHOT_PATH.write_text(snapshot_md, encoding="utf-8")

    result: dict = {
        "status": "ok",
        "synced_at_bkk": now_bkk.strftime("%Y-%m-%d %H:%M"),
        "snapshot_path": str(SNAPSHOT_PATH),
        "validation": stats,
    }

    if args.push_drive:
        result["drive_sync"] = push_to_drive(SNAPSHOT_PATH)

    if args.weekly_inbox:
        result["weekly_inbox"] = deliver_weekly_inbox(char_data, growth_log, now_bkk, args.topic)

    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
