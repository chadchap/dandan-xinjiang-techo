---
description: Final v4.2 Three-Engine Closed-Loop Architecture for DanDan (dandan_01) — Unidirectional Read/Write Matrix, 22:00 BKK Strict No-Op Scanner, Immutable Verbatim Diary & Personal Travel Database.
---

# DanDan (`dandan_01`) 最終落地協議 v4.2（單向讀寫矩陣 × 22:00 空跑秒退 × 旅遊 Database）

- **生效日期**：2026-12-24
- **目標 Repo**：`chadchap/dandan-xinjiang-techo`｜**永久主站**：`https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01`

## 1. 單向讀寫權限矩陣（嚴防跨平台撞車）
- **Antigravity 唯讀（嚴禁修改或覆寫）**：
  - `AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/`（`1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX`）
  - `NEXT_DIRECTIVE_FOR_GROK.md`（`1kSJoZQk0_VTIBBpk03tMpCLP0azo8CKInqvSPEvo4D0`）
  - `DANDAN_ARCHITECTURE_v4_FINAL.md`（`1IfXOuD70vjoXDF4YQaG9ml316BK-PPe1pMbq3-v75Tk`）
- **Antigravity 專責寫入**：
  - GitHub Repo：`data/processed_manifest.json`、`data/travel-database.json`、`data/character-data.json`、`canon-kit/DANDAN_GROWTH_LOG.json`、`canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md`、`assets/grok-days/dayXX/`
  - Drive 鏡像：`DANDAN_SYNC_SNAPSHOT_LIVE.md`（`1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g`）、`ANTIGRAVITY_STATUS.md`（`1FO9bivPVeDOROfNGhBx-kgEaBhFkXNVg`）及結構化 JSON 鏡像。
- **格式相容規則**：讀取 Drive 檔案統一用 `scripts/pull_grok_drops.py --read-file <ID>`，自動判斷 MIME——純文字 `.md` 直接下載，原生 Google Docs 自動以 Drive Export `text/plain` 讀取，絕不報錯。

## 2. 排程與空跑秒退機制（保護 5 小時 Pro Quota）
- 原每日 `07:30 Asia/Bangkok` 自動代寫未來日記 Cron 已永久刪除（嚴禁重開任何代寫排程）。
- 每晚 `0 22 * * *`（`Asia/Bangkok`）輕量唯讀巡檢 Cron（`model_tier: flash`）執行 `python3 scripts/pull_grok_drops.py --strict-noop`：
  - **IF 輸出 `NO_NEW_DROPS`（無新日子且無更大 `rN`）→ 立即退出（零改碼、零 commit、零耗 quota）**。
  - **IF 有新檔 → 原文無改歸檔、相片落地 `assets/grok-days/dayXX/`、重跑 `extract_travel_db.py`、375px 質檢並 `git push origin main` ＋鏡像 Drive**。

## 3. 不可篡改原文 × 個人旅遊 Database × 清場重建
- **嚴禁改原文**：原稿存 `data/grok-raw/dayXX/` 並寫入 SHA-256 校驗；前台維持 `0` 張 `assets/canon/` 基準原圖。
- **個人旅遊 Database（`data/travel-database.json`）**：5 大表（`destinations`, `restaurants`, `hotels`, `attractions`, `packing_and_tips`），每筆紀錄必帶 `source_day`, `date`, `price`, `tips_or_pitfalls`, `verified_status`，自動排除 `is_pilot: true` 試驗版。
- **Day 1–6 清場重建**：現有 Day 6 鎖定 `is_pilot: true`；一旦 `01_Grok_Daily_Techo_Drops/` 集齊 Grok Bot 真實 Day 1–6（`is_pilot: false`），執行 `scripts/rebuild_from_grok_day1.py --confirm-clean-rebuild` 徹底清除舊試運行資料與 Day 6 試驗版，由 Day 1 完整重建。
