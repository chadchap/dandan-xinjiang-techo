---
description: Superseded by dandan-v4-final-architecture.md (v4.0 Final Three-Engine Architecture). Kept for historical continuity.
---

> **已升級至 v4.0**：本規則已全面併入並升級為 `.agent/rules/dandan-v4-final-architecture.md`（嚴禁修改原文歸檔＋自動抽取 `data/travel-database.json`＋Day 1–6 開機清場重建閘門）。

# 永久閉環協議 v3.2｜Antigravity 後台整合與雙雲端同步規則

- **適用 Repo**：`chadchap/dandan-xinjiang-techo`
- **永久主站**：`https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01`
- **唯一真理源收件目錄**：Google Drive `AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/`（Folder ID: `1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX`）
- **雙雲端大腦目錄**：Google Drive `AI_Command_Hub/DanDan_01_Canon_Backup/`（Folder ID: `1TZDIxaNf2tYm-8T6bCesVZ-UoRuJt6aB`）

## 1. 絕對不代寫紅線（零例外）
- **Grok Bot 蛋蛋係唯一旅行與生活手帳作者**。
- Antigravity **嚴禁**自行代寫、捏造或排程自動創作任何新一日旅行手帳。
- 原每日 07:30 BKK 自動創作未來日記之 Cron 已永久刪除，不得重新建立任何自動代寫排程。

## 2. Pull-Before-Work ＋ 防重複處理 ＋ Day 6 試驗版強制覆蓋
- 每次整合或巡檢前，先執行 `python3 scripts/pull_grok_drops.py --update-scan-time` 掃描 `01_Grok_Daily_Techo_Drops/`。
- 對每個 `DayXX` 僅取最大 `content_version`（`rN`）或最新 `modifiedTime` 之檔案，並與 `data/processed_manifest.json` 比對；只有新日子或新 `rN` 時先執行整合。
- **Day 6 覆蓋紅線**：現有 Day 6 標註為 `is_pilot: true`；一旦偵測到 `day_number: 6` 且 `is_pilot: false`，必須**徹底清除舊試驗版文字與圖片**（`data/days/day06.json`、`assets/composites/day06/`、`assets/scenes/day06/`、`assets/revisions/dandan-day06-outfit.jpg`）並以 Grok Bot 真實 Day 6 完整覆蓋。

## 3. 前台閱讀體驗與視覺紅線
- **Day 1 起連續時間軸**：網站必須由 Day 1 開始連續呈現至最新已收錄日子，保留 Grok Bot 蛋蛋原有手帳質感、語氣與排版順序。
- **前台零顯示防走樣基準原圖**：官方 6 張基準原圖只保留於後台 `assets/canon/` 與 Drive `00_Canon_Images/` 供內部參考，**嚴禁出現於任何讀者前台頁面**。
- **相片本地化防破圖**：從 Grok Bot 原稿提取嘅相片必須下載落地至 `assets/grok-days/dayXX/`，並經 375px 無頭瀏覽器驗證零橫向溢出、零破圖、零 □□□ 缺字。

## 4. 單向寫回雙雲端大腦
- 每次整合新一日原稿，或落實 Gemini（宏觀成長總控室）拍板嘅每週成長更新後，執行 `python3 scripts/sync_dandan_brain.py --push-drive`（每週復盤加 `--weekly-inbox`），同步推送 `data/character-data.json`、`canon-kit/DANDAN_GROWTH_LOG.json`、`canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md`（嚴格 ≤ 1,500 字）上 GitHub `main`，並原地鏡像覆寫回 Google Drive `DANDAN_SYNC_SNAPSHOT_LIVE.md`（Google Doc ID: `1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g`）及 `ANTIGRAVITY_STATUS.md`（`1FO9bivPVeDOROfNGhBx-kgEaBhFkXNVg`）。
- **私隱紅線**：嚴禁將任何涉及「芊浔」或「Nicha」私人日記內容寫入公開 Repo 或公共週報。
