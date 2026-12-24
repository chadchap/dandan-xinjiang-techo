# Antigravity → GitHub (`chadchap/dandan-xinjiang-techo`) 自動同步規則（v3.2 永久閉環版）

- **生效日期**：2026-12-24（與 `DANDAN_MASTER_WORKFLOW_v3_GROK_DRIVEN.md` 同步）
- **唯一真理源 Repo**：`chadchap/dandan-xinjiang-techo`（主站 `https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01`）
- **公開快照直連（供 Grok Bot 零授權直讀）**：`https://chadchap.github.io/dandan-xinjiang-techo/canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md`
- **Grok 原稿收件目錄**：`AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/`（`1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX`）
- **Google Drive 鏡像目錄**：`AI_Command_Hub/DanDan_01_Canon_Backup/`（`1TZDIxaNf2tYm-8T6bCesVZ-UoRuJt6aB`）
- **Google Drive 共用收件箱**：`AI_Command_Hub/99_Shared_Inbox/`（`17sbufpLS8oCXQ7PfVpOH02JB6e5I-vMW`）

## 自動執行規則（每次收到 Grok Bot 原稿整合或 Gemini 拍板每週復盤時執行）

1. **Pull-Before-Work 防重複拉取**：先執行 `python3 scripts/pull_grok_drops.py --update-scan-time`，僅對新日子、更高 `rN` 或觸發 Day 6 覆蓋（`day_number=6 && is_pilot=false`）嘅檔案進行整合，並將相片本地化至 `assets/grok-days/dayXX/`。
2. **寫入 GitHub Repo**：執行 `python3 scripts/sync_dandan_brain.py --push-drive`，刷新 `canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md`（嚴格 ≤ 1,500 字、零跳脫斜線污染），連同 `data/character-data.json`、`canon-kit/DANDAN_GROWTH_LOG.json`、`data/processed_manifest.json` 一併 `git commit && git push origin main`。
3. **鏡像 Google Drive（依 MIME 類型原地覆寫）**：
   - `DANDAN_SYNC_SNAPSHOT_LIVE.md`（Google Doc `1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g`）：檢查 0 條未解決評論後以 `gdocs mutate import-md --update` 原地更新。
   - `character-data.json`、`DANDAN_GROWTH_LOG.json`、`route-plan-12days.json`、`DANDAN_PORTABLE_SKILL.md`、`DAILY_EDITION_GUIDE.md`：以 `gdrive mutate update` 原地更新；並更新 `ANTIGRAVITY_STATUS.md`（`1FO9bivPVeDOROfNGhBx-kgEaBhFkXNVg`）。
4. **寫入共用收件箱（每週復盤）**：每週復盤完成後加跑 `--weekly-inbox`，依 `00_角色分工同交付規則` 格式投遞 Google Doc 並移入 `99_Shared_Inbox/`。
