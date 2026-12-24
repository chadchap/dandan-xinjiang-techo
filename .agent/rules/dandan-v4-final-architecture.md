---
description: Final v4.0 Three-Engine Architecture for DanDan (dandan_01) — Immutable Verbatim Diary Archive x Personal Travel Database.
---

# DanDan (`dandan_01`) 最終三引擎架構 v4.0（不可篡改日誌 × 個人旅遊 Database）

- **生效日期**：2026-12-24（升級取代 v3.2）
- **永久主站與 Repo**：`chadchap/dandan-xinjiang-techo`（`https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01`）
- **Grok 原稿收件目錄**：Google Drive `AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/`（`1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX`）
- **前進指令檔（Gemini 寫、Grok 讀）**：`AI_Command_Hub/DanDan_01_Canon_Backup/NEXT_DIRECTIVE_FOR_GROK.md`（`1kSJoZQk0_VTIBBpk03tMpCLP0azo8CKInqvSPEvo4D0`）

## 1. 三大平台不可越界分工
1. **Grok Bot 蛋蛋（唯一原稿作者）**：唯寫每日手帳上傳至 `01_Grok_Daily_Techo_Drops/`；每次開工前唯讀 `NEXT_DIRECTIVE_FOR_GROK.md` 與 `DANDAN_SYNC_SNAPSHOT_LIVE.md`，只向前進化唔走回頭路。
2. **Gemini（質檢官 × 15→20 歲成長總導演）**：覆核 `01_Grok_Daily_Techo_Drops/`、向 Chad 報告問題與 A/B/C 成長建議、拍板後寫入 `NEXT_DIRECTIVE_FOR_GROK.md`。
3. **Antigravity（宏觀成長紀錄日誌 × 個人旅遊 Database 引擎）**：
   - **絕對不代寫＋07:30 自動創作 Cron 永久停用**。
   - **嚴禁修改原文（Verbatim Lock）**：收錄 Grok Bot 蛋蛋任何手帳原文時**一字不改**，原文備份至 `data/grok-raw/dayXX/` 並於 `data/processed_manifest.json` 記錄 SHA-256 雜湊校驗；同時前台嚴禁顯示 6 張防走樣基準原圖（只留後台 `assets/canon/`）。
   - **自動建構個人旅遊 Database（`data/travel-database.json`）**：透過 `python3 scripts/extract_travel_db.py` 自動從真實歸檔手帳抽取 5 大表：`destinations`、`restaurants`、`hotels`、`attractions`、`packing_and_tips`（自動排除 `is_pilot: true` 試驗版，供 Chad 真實旅遊查閱及直接接駁個人旅遊 App）。
   - **Day 1–6 開機清場重置（安全閘門）**：先跑 `python3 scripts/rebuild_from_grok_day1.py` 確認 `01_Grok_Daily_Techo_Drops/` 已集齊真實 Day 1–6（`is_pilot: false`）並獲 Chad 確認後，先執行 `--confirm-clean-rebuild` 徹底清除舊試運行資料及 Day 6 試驗版，由 Day 1 正式重建。

## 2. 標準整合與雙雲端寫回流
1. `python3 scripts/pull_grok_drops.py --update-scan-time`（Pull-Before-Work，防重複處理）
2. 原文歸檔至 `data/grok-raw/dayXX/`（SHA-256 鎖定，一字不改）＋相片本地化至 `assets/grok-days/dayXX/`
3. `python3 scripts/extract_travel_db.py`（刷新 `data/travel-database.json`）
4. 375px 無頭瀏覽器質檢（零橫向溢出、零破圖、零 `assets/canon/` 前台圖片、零 □□□）
5. `python3 scripts/sync_dandan_brain.py --push-drive`（同步 `DANDAN_SYNC_SNAPSHOT_LIVE.md` ≤ 1,500 字、`character-data.json`、`DANDAN_GROWTH_LOG.json`、`travel-database.json` 上 GitHub `main` 與 Google Drive）
