# DanDan Xinjiang Techo — Final Three-Engine Playbook (v4.0)

> **IRONCLAD v4.0 REDLINES**:
> 1. **Grok Bot 蛋蛋係唯一原稿作者**；Antigravity 與 Gemini 嚴禁代寫新一日手帳（07:30 自動代寫 Cron 已永久刪除）。
> 2. **嚴禁修改原文（Verbatim Lock）**：所有從 `01_Grok_Daily_Techo_Drops/` 收錄嘅蛋蛋手帳必須一字不改歸檔至 `data/grok-raw/dayXX/` 並以 SHA-256 鎖定。
> 3. **前台零顯示基準原圖**：6 張官方 Canon 原圖只留後台 `assets/canon/` 及 Drive `00_Canon_Images/`。

## 1. Day 1–6 Clean-Slate Rebuild Gate
- Check readiness safely anytime: `python3 scripts/rebuild_from_grok_day1.py`
- ONLY after **all real Day 1–6 (`is_pilot: false`)** arrive in `01_Grok_Daily_Techo_Drops/` AND Chad explicitly confirms:
  - Run `python3 scripts/rebuild_from_grok_day1.py --confirm-clean-rebuild` to purge all old pilot/trial files (`data/days/day06.json`, `assets/composites/day06/`, `assets/scenes/day06/`, `assets/revisions/dandan-day06-outfit.jpg`), archive Grok Bot Day 1–6 verbatim with SHA-256 hashes, localize photos to `assets/grok-days/dayXX/`, and rebuild cleanly from Day 1.

## 2. Automatic Personal Travel Database (`data/travel-database.json`)
- Run `python3 scripts/extract_travel_db.py` after every new day archive.
- Automatically classifies into 5 tables: `destinations`, `restaurants`, `hotels`, `attractions`, `packing_and_tips`.
- Automatically **excludes `is_pilot: true` trial days** so Chad's real Travel Database & Personal Travel App integration stay 100% pure.

## 3. Dual-Cloud Brain Sync (`scripts/sync_dandan_brain.py`)
- Run `python3 scripts/sync_dandan_brain.py --push-drive` (add `--weekly-inbox` on weekly reviews).
- Refreshes `data/travel-database.json` + `canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md` (strictly ≤ 1,500 chars), mirrors native Google Doc + JSON/MD files to Drive `AI_Command_Hub/DanDan_01_Canon_Backup/`, pushes `main`, verifies HTTP 200 on GitHub Pages, and updates `ANTIGRAVITY_STATUS.md`.
