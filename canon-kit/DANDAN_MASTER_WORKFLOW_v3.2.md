# DanDan (`dandan_01`) 永久閉環協議 v3.2（Grok 手帳驅動版）

- **生效日期**：2026-12-24（永久取代原 07:30 自動代寫 Cron）
- **主站與 GitHub Repo**：`chadchap/dandan-xinjiang-techo`（`https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01`）
- **Grok 每日原稿投遞站**：Google Drive `AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/`（`1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX`）
- **雙雲端大腦目錄**：Google Drive `AI_Command_Hub/DanDan_01_Canon_Backup/`（`1TZDIxaNf2tYm-8T6bCesVZ-UoRuJt6aB`）

## 01 · 四大鐵則

1. **絕對不代寫紅線＋已停用自動創作 Cron**：
   - **Grok Bot 蛋蛋係唯一旅行與生活手帳作者**，Gemini 與 Antigravity 絕不代寫或捏造新一日日記。
   - 所有新一日內容均經 `scripts/pull_grok_drops.py` 從 `01_Grok_Daily_Techo_Drops/` 拉取。
2. **Pull-Before-Work ＋ 防重複處理 ＋ Day 6 試驗版強制覆蓋**：
   - 每次掃描只取每個 `DayXX` 之最大 `content_version`（`rN`）或最新 `modifiedTime`，並與 `data/processed_manifest.json` 比對；有新日子或新 `rN` 先執行更新。
   - 現有 Day 6 標註為 `is_pilot: true`；一旦偵測到 `day_number: 6` 且 `is_pilot: false`，必須徹底清除舊試驗版文字與圖片，並以 Grok Bot 真實 Day 6 完整覆蓋。
3. **前台體驗與視覺紅線**：
   - Day 1 起完整連續時間軸呈現至最新已收錄日子，排版、語氣與閱讀感忠於 Grok Bot 蛋蛋手帳風格。
   - **前台零顯示防走樣基準原圖**：官方 6 張基準原圖只留後台 `assets/canon/` 與 Drive `00_Canon_Images/`，嚴禁展示於讀者日記頁。
   - **相片本地化防破圖**：從 Grok Bot 原稿提取相片後下載落地至 `assets/grok-days/dayXX/`，並通過 375px 手機版零橫向捲動、零破圖、零 □□□ 質檢。
4. **單向寫回雙雲端大腦**：
   - 每次完成整合或 Gemini 拍板每週成長選擇後，執行 `python3 scripts/sync_dandan_brain.py --push-drive [--weekly-inbox]`，推送 `data/character-data.json`、`canon-kit/DANDAN_GROWTH_LOG.json`、`canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md`（≤ 1,500 字）至 GitHub `main`，並同步鏡像回 Drive Google Doc 及更新 `ANTIGRAVITY_STATUS.md`。
