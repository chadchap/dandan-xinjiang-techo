# DanDan Xinjiang 12-Day Techo — Daily Morning Edition Playbook (只增不減鐵則)

Every morning at 07:30 Asia/Bangkok (Day 7 through Day 12), the scheduled agent MUST follow this exact standard — **NEVER cut corners, NEVER reduce richness**:

## 1. Immutable Canon DNA (零走樣紅線)
- Permanent URL: `https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01` (never change main ID!)
- Character: DanDan (`dandan_01`, 蛋蛋 / 蛋蛋ちゃん), Age 15 (高一新生, **strictly NO alcohol** — adult drinks only in `寫俾 Chad & Nicha` notes), Height 152cm, beauty mark on left cheek.
- Locked Hair: Silver-gray short wavy bob (`#C2C2C6`) across ALL AI-composited photos AND ALL Q-version SVG illustrations.
- Locked Eyes: Bright round expressive warm gray-brown (`#6E5A4E`).
- Reference files always in `assets/canon/`:
  - `assets/canon/dandan-character-card.jpg`
  - `assets/canon/dandan-ep01-outfit-sheet.jpg`
  - `assets/canon/dandan-expressions-clean.jpg`

## 2. Minimum Richness Bar Per Daily Edition (只有多不能少)
1. **Fresh Daily Outfit (`今日のコーデ`)**: New weather-accurate winter outfit (never repeat yesterday's coat!), 1 full-body Canon-locked AI DanDan outfit lookbook image (`assets/revisions/dandan-dayXX-outfit.jpg`), synced as a new revision entry in `data/character-data.json` (while `?id=dandan_01` stays fixed!), plus 5 stage color swatches, indoor/outdoor coat toggle support, and non-no magazine styling notes.
2. **Minimum 6–7 Real-Scene Photos per Day**:
   - Download real CC-licensed Wikimedia Commons base photos (`assets/scenes/dayXX/`) with verified attribution URLs.
   - Use `generate_image` with `ImagePaths: [real_scene_photo, assets/canon/dandan-character-card.jpg, assets/revisions/dandan-dayXX-outfit.jpg]` to create **4–5 `真實相片＋AI 合成蛋蛋`** photos (scenic walk/back view, selfie, dining/food POV, hotel check-in, sunset/landmark) + **1–2 pure unedited real landmark photos (`純真實景原圖`)**.
   - Visually inspect EVERY generated image with `view_file` to verify locked silver-gray wavy bob (`#C2C2C6`), warm gray-brown eyes, left cheek beauty mark, and zero artifacts before committing.
3. **Complete Grok-Style Real-Venue Diary Structure**:
   - **8–9 Timeline Rows** (`今日のタイムライン`) — zero clipping at 375px.
   - **Custom Non-Overlapping Day Route SVG Map** (`行過嘅路`) — zero text/marker collision.
   - **6–7 Full Diary Cards**: Breakfast, Morning Activity/Scenic Spot, Lunch, Afternoon Activity/Cafe, Dinner, **Dedicated Hotel Review Card (`今晩のお宿 · 實住評測`)**, and 21:30 Bedtime Pajama Card (`晚安睡衣手記` with sleeping chibi).
   - **Every Meal & Hotel Card** must include verified real venue name (researched via web search — mark unverified details cleanly as `待補`, never fabricate!), star rating, first-person lively HK Cantonese narrative, interactive DanDan Q-version speech bubble + clickable secret tip, and full `今日のメモ` (`叫咗/房型`, `價錢`, `時間`, `避開`, `交通`, `評分/獎項`, `老實講`, `反省`, `寫俾你｜啱你因為`).
   - **Sticky Winter Practical Tips (`寫俾 Chad & Nicha｜今日實戰貼士`)**, **2 Bonus Pocket Cards (`寫俾你｜候選口袋名單`)**, **3–4 Honest Reflections (`今日の反省`)**, and **Tomorrow Preview Checklist (`明日預告`)**.
4. **QA, Deploy & Sync**:
   - Update `data/days/dayXX.json`, `data/days-index.json`, `data/route-plan-12days.json`, and `data/character-data.json`.
   - Run 375px + 1280px headless Chrome QA (zero horizontal overflow, zero broken images, zero SVG overlaps, zero console errors, >= 9.0/10).
   - Commit & push to `chadchap/dandan-xinjiang-techo` (`main`), verify GitHub Pages HTTP 200, and update Google Drive `ANTIGRAVITY_STATUS.md` (`1FO9bivPVeDOROfNGhBx-kgEaBhFkXNVg`).
   - On **Day 12 completion** (`2027-03-02` flight URC -> BKK), conclude the 12-day Xinjiang arc with a celebratory journey summary card and inform Chaddy that Xinjiang is complete and ready to launch the Bangkok influencer daily check-in series!
