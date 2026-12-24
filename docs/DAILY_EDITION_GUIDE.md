# DanDan Xinjiang Techo — Grok-Driven Closed-Loop Playbook (v3.2)

> **IRONCLAD REDLINE**: **Grok Bot 蛋蛋係唯一旅行與生活手帳作者。** Antigravity 與 Gemini **嚴禁自行代寫或排程自動創作**任何新一日旅行手帳；原每日 07:30 BKK 自動創作 Cron 已永久停用刪除。

## 1. Pull-Before-Work & Anti-Duplicate Ingestion (`01_Grok_Daily_Techo_Drops/`)
1. Run `python3 scripts/pull_grok_drops.py --update-scan-time` to scan Google Drive folder `AI_Command_Hub/DanDan_01_Canon_Backup/01_Grok_Daily_Techo_Drops/` (`1syNG-qV2XYLhcvsIyaP1ZmAEp7lyFDxX`).
2. For each `DayXX`, process ONLY the highest `content_version` (`rN`) or latest `modifiedTime` compared against `data/processed_manifest.json`. Skip already-processed versions.
3. **Day 6 Pilot Overwrite Rule**: Current Day 6 is flagged `is_pilot: true`. Once `day_number: 6` with `is_pilot: false` arrives from Grok Bot, **completely purge** old pilot files (`data/days/day06.json`, `assets/composites/day06/`, `assets/scenes/day06/`, `assets/revisions/dandan-day06-outfit.jpg`) and overwrite cleanly with Grok Bot's authentic Day 6!

## 2. Frontend Immersion & Visual Guardrails
- **Continuous Day 1 → Latest Timeline**: Always render Day 1 continuously through the latest ingested day, faithful to Grok Bot DanDan's soft Japanese Techo feel, tone, and reading order.
- **ZERO Frontend Canon Reference Sheets**: The 6 official Canon reference sheets live STRICTLY in backend `assets/canon/` and Drive `00_Canon_Images/` for AI generation lock only — **NEVER** display them on any reader-facing diary page.
- **Localize All Grok Photos**: Download every image extracted from Grok Bot drops into `assets/grok-days/dayXX/` so the site never suffers hotlink rot or broken images.
- **375px QA Bar**: Verify zero horizontal overflow (`scrollWidth <= 375`), zero broken images, zero `assets/canon/` `<img>` tags on frontend, zero SVG overlaps, zero □□□ tofu glyphs, and zero console errors.

## 3. Dual-Cloud Brain Sync (GitHub + Google Drive)
- After ingesting any Grok Bot day or applying a Gemini weekly growth decision:
  - Daily / ingestion sync: `python3 scripts/sync_dandan_brain.py --push-drive`
  - Weekly review sync: `python3 scripts/sync_dandan_brain.py --push-drive --weekly-inbox`
- Enforces `canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md` ≤ 1,500 chars with zero Google Docs escape noise, updates the native Google Doc `1prHo4vv7adOEeVIn82ZnzQrOmVznrejsotNKNslRT7g` via `gdocs mutate import-md --update` (after checking 0 open comments), mirrors raw JSON/MD files to Drive, pushes `main` to `chadchap/dandan-xinjiang-techo`, verifies HTTP 200 on GitHub Pages, and updates `ANTIGRAVITY_STATUS.md` (`1FO9bivPVeDOROfNGhBx-kgEaBhFkXNVg`).
