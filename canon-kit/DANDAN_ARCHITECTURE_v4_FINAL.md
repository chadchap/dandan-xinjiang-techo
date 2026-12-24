# DanDan (`dandan_01`) 最終三引擎架構 v4.0（不可篡改日誌 × 個人旅遊 Database）

- **生效日期**：2026-12-24
- **永久主站與 Repo**：`chadchap/dandan-xinjiang-techo`（`https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01`）
- **個人旅遊 Database JSON**：`https://chadchap.github.io/dandan-xinjiang-techo/data/travel-database.json`
- **共用大腦資料夾**：`AI_Command_Hub/DanDan_01_Canon_Backup/`

## 三大平台不可越界分工

1. **Grok Bot 蛋蛋（唯一原稿作者）**
   - 只負責寫每日旅行／生活手帳並上傳至 `01_Grok_Daily_Techo_Drops/`。
   - 每次開工前唯讀 `NEXT_DIRECTIVE_FOR_GROK.md` 與 `DANDAN_SYNC_SNAPSHOT_LIVE.md`，沿住 15→20 歲藍圖向前進化（唔走回頭路）。
2. **Gemini（質檢官 × 15→20 歲成長總導演）**
   - 讀取 `01_Grok_Daily_Techo_Drops/` 覆核蛋蛋手帳，向 Chad 回報問題與提出下一步成長方向建議。
   - 將 Chad 拍板嘅改進方向寫入 `NEXT_DIRECTIVE_FOR_GROK.md`，令 Grok Bot 下次上線自動接軌。
3. **Antigravity（宏觀成長紀錄日誌 × 個人旅遊 Database 引擎）**
   - **開機清場重置**：一旦確認 `01_Grok_Daily_Techo_Drops/` 收到 Grok Bot 蛋蛋真實 Day 1–6，經 Chad 確認後以 `scripts/rebuild_from_grok_day1.py --confirm-clean-rebuild` 徹底清除所有舊試運行資料與 Day 6 試驗版，由 Day 1 重新正式建庫。
   - **嚴禁修改原文**：收錄 Grok Bot 蛋蛋每日手帳入宏觀成長日誌時，一字不改保留蛋蛋原汁原味（原文存 `data/grok-raw/dayXX/` 並記錄 SHA-256 鎖定；前台隱藏防走樣基準原圖）。
   - **自動建構個人旅遊 Database（`data/travel-database.json`）**：透過 `scripts/extract_travel_db.py` 自動抽取分類：`destinations`、`restaurants`、`hotels`、`attractions`、`packing_and_tips`，供 Chad 個人真實旅行查閱及直接接駁個人旅遊 App 使用。
