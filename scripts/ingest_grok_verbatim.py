#!/usr/bin/env python3
"""Immutable Verbatim Grok Markdown Ingestion Engine for DanDan (dandan_01) — v4.2.

STRICT v4.2 INVARIANTS:
- Reads archived Grok Bot raw files from `data/grok-raw/dayXX/*.md` (READ-ONLY; never alters a byte).
- Computes & embeds exact SHA-256 checksum of every verbatim raw file.
- Produces structured frontend render payloads (`data/days/day01.json`..`dayXX.json`) with
  `render_mode: "grok_verbatim_markdown"` and 100% verbatim `sections[]` + `raw_markdown_body`.
- Maps localized photos in `assets/grok-days/dayXX/` cleanly to Grok's photo table captions/credits.
- Updates `data/days-index.json` so the continuous Day 1 -> latest timeline loads all published days.
"""

from __future__ import annotations

import datetime as dt
import hashlib
import json
import pathlib
import re
import sys
from zoneinfo import ZoneInfo

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
GROK_RAW_ROOT = REPO_ROOT / "data" / "grok-raw"
GROK_ASSETS_ROOT = REPO_ROOT / "assets" / "grok-days"
DAYS_OUT_DIR = REPO_ROOT / "data" / "days"
DAYS_INDEX_PATH = REPO_ROOT / "data" / "days-index.json"
MANIFEST_PATH = REPO_ROOT / "data" / "processed_manifest.json"
BKK_TZ = ZoneInfo("Asia/Bangkok")

WEEKDAY_ZH = ["一", "二", "三", "四", "五", "六", "日"]

SHORT_LABEL_MAP = {
    1: "烏魯木齊",
    2: "阿勒泰·元宵",
    3: "禾木雪村",
    4: "禾木滑雪",
    5: "喀納斯冰湖",
    6: "布爾津收官",
    7: "魔鬼城·奎屯",
    8: "賽里木湖藍冰",
    9: "果子溝·伊寧",
}

STAMP_PLACE_MAP = {
    1: "烏魯木齊",
    2: "阿勒泰",
    3: "禾木村",
    4: "禾木雪",
    5: "喀納斯",
    6: "布爾津",
    7: "魔鬼城",
    8: "賽里木湖",
    9: "伊寧",
}

REVISION_BY_DAY = {
    1: "v1.1",
    2: "v1.1",
    3: "v1.1",
    4: "v1.1",
    5: "v1.1",
    6: "v2.1",
    7: "v2.2",
    8: "v2.3",
    9: "v2.4",
}

# Verbatim photo captions & credits quoted directly from Grok Bot Day 1 & Day 8 prose
# (these two days cite photos inline + in `## 相片出處` / `## 核實來源` instead of a pipe table).
PROSE_PHOTO_FALLBACK_META = {
    "xj1-01-snow-selfie.jpg": {
        "scene": "11:00 烏魯木齊第一次踩雪自拍（薄荷綠冷帽×米白長羽絨）",
        "kind": "真實相片＋AI 合成蛋蛋",
        "credit": "底相：「寒冷的.Cold.雪.Snow 中國新疆烏魯木齊市」— 罗布泊，CC BY 3.0（Wikimedia Commons）",
        "note": "真實底相＋AI 合成蛋蛋，統一濾鏡只調色唔改內容",
    },
    "xj1-02-polo-pov.jpg": {
        "scene": "14:10 午餐：羊腿抓飯 POV（開帝銳抓飯同款菜式示意）",
        "kind": "真實相片＋AI 合成蛋蛋隻手",
        "credit": "底相：「Pilaf with lamb leg at Gülhan Restaurant, Beijing」— N509FZ，CC BY-SA 4.0（Wikimedia Commons，2021）",
        "note": "同款菜式（北京 Gülhan 餐廳實景，唔係開帝銳）",
    },
    "xj1-03-bazaar-back.jpg": {
        "scene": "15:40 新疆國際大巴扎磚塔下背影",
        "kind": "真實相片＋AI 合成蛋蛋",
        "credit": "底相：「20231218 Xinjiang International Grand Bazaar 01」— Windmemories，CC BY-SA 4.0（Wikimedia Commons，2023-12-18）",
        "note": "合成時畫面微幅放大裁窄",
    },
    "xj1-04-bazaar-selfie.jpg": {
        "scene": "15:53 新疆國際大巴扎磚塔前自拍（鼻哥凍紅晒）",
        "kind": "真實相片＋AI 合成蛋蛋",
        "credit": "底相：「20231218 Xinjiang International Grand Bazaar 02」— Windmemories，CC BY-SA 4.0（Wikimedia Commons，2023-12-18）",
        "note": "藍天下實景底相＋AI 合成蛋蛋",
    },
    "xj1-05-samsa-pov.jpg": {
        "scene": "17:30 晚餐輕食：熱辣辣烤包子 POV（同款菜式示意）",
        "kind": "真實相片＋AI 合成蛋蛋隻手",
        "credit": "底相：「Mutton samsa」— Fumikas Sagisavas，CC0（Wikimedia Commons，2024）",
        "note": "同款菜式示意（拍攝地點唔明，唔係烏魯木齊嗰間舖）",
    },
    "xj8-01-sayram-blueice-selfie.jpg": {
        "scene": "14:15 賽里木湖點將台藍冰前自拍（乾燥玫瑰粉羽絨＋奶白毛毛耳罩）",
        "kind": "真實相片＋AI 合成蛋蛋",
        "credit": "底相：base-blueice-seanwang.jpg（Unsplash, Sean Wang, Unsplash License）＋AI 合成蛋蛋",
        "note": "同封面影片同款乾燥玫瑰粉造型，零帽露出銀灰微捲鮑伯頭與左顴美人痣",
    },
    "xj8-02-sayram-icepush-real.jpg": {
        "scene": "14:40 賽里木湖湖岸剔透結晶碎冰晶與冰稜實景",
        "kind": "純實景相（無人物）",
        "credit": "底相：base-melting-ice-pixabay.jpg（Pixabay, iamangela9）https://pixabay.com/photos/sailimu-lake-xinjiang-melting-ice-1562859/",
        "note": "純實景冬季冰岸原圖無改動",
    },
    "xj8-03-sayram-shore-backview-comp.jpg": {
        "scene": "15:00 賽里木湖冰岸 3/4 回望全身照（乾燥玫瑰粉×奶油毛毛雪靴）",
        "kind": "真實相片＋AI 合成蛋蛋",
        "credit": "底相：base-melting-ice-pixabay.jpg（Pixabay, iamangela9）https://pixabay.com/photos/sailimu-lake-xinjiang-melting-ice-1562859/ ＋AI 合成蛋蛋",
        "note": "真實冬季雪湖底相融合全身穿搭",
    },
    "xj8-04-steamed-fish-real.jpg": {
        "scene": "13:00 賽湖月亮灣午餐：清蒸高白鮭同款清蒸魚示意實拍",
        "kind": "純實景食物相（同款菜式示意）",
        "credit": "底相：base-steamed-fish-pixabay.jpg（Pixabay, skyqxb）https://pixabay.com/photos/steamed-fish-chinese-food-perch-3495930/",
        "note": "已裁走背景酒瓶作同款清蒸魚示意（非高白鮭本尊，嚴守 15 歲零酒精紅線）",
    },
}

# Verified local visual companions for Day 5 (when Grok Bot's own xj5-*.jpg binaries
# have not yet been dropped into assets/grok-days/day05/).
DAY5_LOCAL_COMPANIONS = {
    "xj5-01-snowroad-back.jpg": {
        "src": "./assets/composites/day05/01-forest-dandan.jpg",
        "is_grok_original_file": False,
        "source_note": "本地化配套合成圖（對應 Grok Day 5 底相 Snowy Forest Road）",
    },
    "xj5-02-kanas-lake-real.jpg": {
        "src": "./assets/scenes/02-kanas-lake-winter.jpg",
        "is_grok_original_file": True,
        "source_note": "Wikimedia Commons 真實冬季實景原圖（Pazakui，CC BY 4.0）",
    },
    "xj5-03-noodles-pov.jpg": {
        "src": "./assets/composites/day05/03-noodles-dandan.jpg",
        "is_grok_original_file": False,
        "source_note": "本地化配套合成圖（對應 Grok Day 5 同款過油肉拌麵底相）",
    },
    "xj5-04-village-selfie.jpg": {
        "src": "./assets/composites/day05/04-village-selfie.jpg",
        "is_grok_original_file": False,
        "source_note": "本地化配套合成圖（對應 Grok Day 5 喀納斯老村雪徑自拍）",
    },
    "xj5-05-stew-candid.jpg": {
        "src": "./assets/composites/day05/05-dinner-dandan.jpg",
        "is_grok_original_file": False,
        "source_note": "本地化配套合成圖（對應 Grok Day 5 同款熱燉羊肉鍋底相）",
    },
}


def sha256_file(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def parse_frontmatter(raw: str) -> tuple[dict[str, str], str]:
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n(.*)$", raw, re.DOTALL)
    if not m:
        return {}, raw
    fm: dict[str, str] = {}
    for line in m.group(1).splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            fm[k.strip()] = v.strip()
    return fm, m.group(2).lstrip("\r\n")


def split_sections(body: str) -> tuple[str, str, list[dict]]:
    """Split markdown body into (h1_title, intro_block, sections[]) without altering any text."""
    lines = body.splitlines()
    h1_title = ""
    start_idx = 0
    for i, line in enumerate(lines):
        if line.startswith("# ") and not line.startswith("## "):
            h1_title = line[2:].strip()
            start_idx = i + 1
            break

    intro_lines: list[str] = []
    sections: list[dict] = []
    cur_heading: str | None = None
    cur_lines: list[str] = []

    for line in lines[start_idx:]:
        if line.startswith("## "):
            if cur_heading is not None:
                sections.append({
                    "heading": cur_heading,
                    "kind": classify_section(cur_heading),
                    "markdown": "\n".join(cur_lines).strip(),
                })
            cur_heading = line[3:].strip()
            cur_lines = []
        else:
            if cur_heading is None:
                intro_lines.append(line)
            else:
                cur_lines.append(line)

    if cur_heading is not None:
        sections.append({
            "heading": cur_heading,
            "kind": classify_section(cur_heading),
            "markdown": "\n".join(cur_lines).strip(),
        })

    return h1_title, "\n".join(intro_lines).strip(), sections


def classify_section(heading: str) -> str:
    h = heading.strip()
    if "コーデ" in h:
        return "outfit"
    if "時間線" in h or "今日行程" in h:
        return "timeline"
    if "寫俾你" in h:
        return "tips_for_chad"
    if "反省" in h:
        return "reflection"
    if "旅程總結" in h or "明日預告" in h:
        return "preview_or_summary"
    if "相片" in h:
        return "photos"
    if "旅遊資料庫" in h:
        return "travel_db_summary"
    if "待補" in h:
        return "tbd"
    if "來源" in h or "核實" in h:
        return "sources"
    if "基本資料" in h:
        return "basic_info"
    return "general"


def extract_disclaimer_and_bullets(intro_md: str) -> tuple[str, list[str]]:
    quote_lines: list[str] = []
    bullets: list[str] = []
    for line in intro_md.splitlines():
        s = line.strip()
        if s.startswith(">"):
            quote_lines.append(s.lstrip(">").strip())
        elif s.startswith("- "):
            bullets.append(s[2:].strip())
    return "\n".join(quote_lines), bullets


def extract_outfit_swatches(sections: list[dict]) -> list[dict]:
    swatches: list[dict] = []
    seen: set[str] = set()
    for sec in sections:
        if sec["kind"] != "outfit":
            continue
        for line in sec["markdown"].splitlines():
            for m in re.finditer(r"([^\s、，＋+（(「『:：-]{1,18})[（(]`?(#[0-9A-Fa-f]{6})`?[）)]", line):
                label = re.sub(r"[*`]", "", m.group(1)).strip()
                hx = m.group(2).upper()
                if hx not in seen:
                    seen.add(hx)
                    swatches.append({"label": label, "hex": hx})
            for m in re.finditer(r"`?(#[0-9A-Fa-f]{6})`?", line):
                hx = m.group(1).upper()
                if hx not in seen:
                    seen.add(hx)
                    swatches.append({"label": hx, "hex": hx})
    return swatches


def parse_markdown_table(md_text: str) -> list[dict[str, str]]:
    lines = [l.strip() for l in md_text.splitlines() if l.strip().startswith("|")]
    if len(lines) < 3:
        return []
    headers = [c.strip() for c in lines[0].strip("|").split("|")]
    rows: list[dict[str, str]] = []
    for line in lines[2:]:
        if re.match(r"^\|?[\s:\-|]+\|?$", line):
            continue
        cells = [c.strip() for c in line.strip("|").split("|")]
        if len(cells) < len(headers):
            cells.extend([""] * (len(headers) - len(cells)))
        rows.append({headers[i]: cells[i] for i in range(len(headers))})
    return rows


def extract_photos(day_num: int, sections: list[dict], fm: dict[str, str] | None = None) -> tuple[list[dict], str, list[str]]:
    """Match localized files in `assets/grok-days/dayXX/` with verbatim captions from Grok's photo table or prose fallback."""
    fm = fm or {}
    day_asset_dir = GROK_ASSETS_ROOT / f"day{day_num:02d}"
    local_grok_files: dict[str, pathlib.Path] = {}
    if day_asset_dir.exists():
        for p in sorted(day_asset_dir.iterdir()):
            if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
                local_grok_files[p.name] = p

    table_meta: dict[str, dict[str, str]] = {}
    expected_names: list[str] = []
    for sec in sections:
        if sec["kind"] != "photos":
            continue
        rows = parse_markdown_table(sec["markdown"])
        for r in rows:
            raw_fname = r.get("檔名") or r.get("檔案") or ""
            fname = pathlib.Path(raw_fname.strip("` ")).name
            if not fname or not re.search(r"\.(jpg|jpeg|png|webp)$", fname, re.I):
                continue
            expected_names.append(fname)
            table_meta[fname] = {
                "scene": r.get("場景") or r.get("內容") or r.get("時段／內容") or fname,
                "kind": r.get("類型") or r.get("性質") or "相片",
                "credit": r.get("底相出處與授權") or r.get("底相出處及授權") or r.get("底相來源與授權") or r.get("底相") or "",
                "note": r.get("備註") or r.get("裁切／備註") or r.get("裁切檢查") or r.get("裁切") or "",
            }

    photos: list[dict] = []
    used_fnames: set[str] = set()
    is_page_extract = fm.get("source_mode") == "grok_book2_page_extract"

    # 1. Exact Grok Bot localized assets in assets/grok-days/dayXX/
    ordered_candidates = [fn for fn in expected_names if fn in local_grok_files] + [
        fn for fn in sorted(local_grok_files.keys()) if fn not in expected_names
    ]
    for fname in ordered_candidates:
        meta = table_meta.get(fname) or PROSE_PHOTO_FALLBACK_META.get(fname, {})
        kind = meta.get("kind") or "Grok Bot 原圖"
        is_comp = "合成" in kind or "selfie" in fname or "pov" in fname or "comp" in fname or "back" in fname or "candid" in fname or "overlook" in fname
        credit_text = meta.get("credit") or "Grok Bot 蛋蛋上傳實景／合成原圖"
        url_match = re.search(r"(https?://[^\s）)]+)", credit_text)
        origin_prefix = "Grok Page 擷取" if is_page_extract else "Grok 原圖"
        photos.append({
            "filename": fname,
            "src": f"./assets/grok-days/day{day_num:02d}/{fname}",
            "tag": f"{origin_prefix} · {'AI 合成蛋蛋' if is_comp else '純實景相'}",
            "is_composite": is_comp,
            "is_grok_original_file": not is_page_extract,
            "caption": meta.get("scene") or fname,
            "credit": credit_text,
            "source_url": url_match.group(1) if url_match else "",
            "note": meta.get("note") or "",
        })
        used_fnames.add(fname)

    if photos:
        status = "grok_page_extracted_photos" if is_page_extract else "localized_grok_photos"
        return photos, status, expected_names or list(used_fnames)

    # 2. Day 5 verified local visual companions (honestly labeled)
    if day_num == 5:
        for fname in expected_names:
            comp = DAY5_LOCAL_COMPANIONS.get(fname)
            if not comp:
                continue
            p_abs = REPO_ROOT / comp["src"].lstrip("./")
            if not p_abs.exists():
                continue
            meta = table_meta.get(fname, {})
            kind = meta.get("kind") or "相片"
            is_comp = "合成" in kind
            photos.append({
                "filename": fname,
                "src": comp["src"],
                "tag": "純實景原圖" if not is_comp else "本地化配套合成圖",
                "is_composite": is_comp,
                "is_grok_original_file": comp["is_grok_original_file"],
                "caption": meta.get("scene") or fname,
                "credit": f"{meta.get('credit', '')}｜{comp['source_note']}".strip("｜"),
                "source_url": "",
                "note": meta.get("note") or "",
            })
        if photos:
            return photos, "local_fallback_companions", expected_names

    return [], "awaiting_photo_upload", expected_names


def infer_meta_from_day(day_num: int, fm: dict[str, str], h1: str, intro_md: str, sections: list[dict]) -> dict:
    date_iso = fm.get("date") or f"2027-02-{18 + day_num:02d}"
    d_obj = dt.date.fromisoformat(date_iso)
    weekday = WEEKDAY_ZH[d_obj.weekday()]
    disclaimer, bullets = extract_disclaimer_and_bullets(intro_md)

    # Also check basic_info section (Day 4 uses `## 基本資料`)
    for sec in sections:
        if sec["kind"] == "basic_info":
            for line in sec["markdown"].splitlines():
                s = line.strip()
                if s.startswith("- "):
                    bullets.append(re.sub(r"\*\*", "", s[2:].strip()))

    region_line = next((b for b in bullets if b.startswith(("地區：", "地點："))), "")
    wake_line = next((b for b in bullets if "起身" in b or "瞓覺" in b), "")
    weather_line = next((b for b in bullets if b.startswith(("氣溫：", "天氣參考："))), "")

    # Day 5, 6, 7, 8, 9 put wake/sleep inside the `## 今日行程（08:15 起身 → 約 22:30 瞓覺）` heading
    if not wake_line:
        for sec in sections:
            if sec["kind"] == "timeline":
                wm = re.search(r"[（(]([^）)]*起身[^）)]*)[）)]", sec["heading"])
                if wm:
                    wake_line = wm.group(1)
                    break

    # Extract route from H1 or region_line
    route_summary = region_line.replace("地區：", "").replace("地點：", "").strip()
    if not route_summary:
        # e.g. 蛋蛋ちゃん 新疆自由行 Day 6｜2027-02-24（三）喀納斯 → 布爾津（新疆 6 日最終回）
        m = re.search(r"(?:（[一二三四五六日]）|星期[一二三四五六日][｜|])\s*(.+?)(?:）|$)", h1)
        route_summary = m.group(1).strip() if m else SHORT_LABEL_MAP.get(day_num, f"Day {day_num}")

    # Extract verified date from prose or frontmatter
    ver_m = re.search(r"(\d{4}-\d{2}-\d{2})\s*(?:查|上網查證|網上查證)", intro_md + "\n" + "\n".join(s["heading"] for s in sections))
    verified_date = ver_m.group(1) if ver_m else (fm.get("updated_at", "")[:10] or "2026-12-27")
    updated_date = (fm.get("updated_at", "")[:10] or dt.datetime.now(BKK_TZ).strftime("%Y-%m-%d"))

    # Outfit theme tag
    outfit_theme = ""
    for sec in sections:
        if sec["kind"] == "outfit":
            tm = re.search(r"「([^」]+)」", sec["heading"] + "\n" + sec["markdown"])
            if tm:
                outfit_theme = tm.group(1)
            else:
                tm2 = re.search(r"\*\*主題\*\*[：:]\s*(.+)", sec["markdown"])
                if tm2:
                    outfit_theme = tm2.group(1).strip()
            break

    is_page_extract = fm.get("source_mode") == "grok_book2_page_extract"
    tags = [
        f"Grok Page 收錄 {fm.get('content_version', 'r1')}" if is_page_extract else f"Grok Bot 原稿 {fm.get('content_version', 'r1')}",
        "原文一字不改歸檔",
        SHORT_LABEL_MAP.get(day_num, f"Day {day_num}"),
    ]
    if outfit_theme:
        tags.append(outfit_theme[:28])

    return {
        "book_badge": f"Day {day_num} · {d_obj.month}/{d_obj.day}",
        "series_title": "蛋蛋ちゃん の 手帳・新疆篇（Day 1–9 原汁原味收錄＋封面影片）",
        "headline": h1 or f"蛋蛋ちゃん の 手帳・新疆篇 Day {day_num}",
        "route_summary": route_summary,
        "wake_sleep": wake_line or f"{date_iso}（{weekday}）· 當地北京時間 UTC+8",
        "weather": weather_line.replace("氣溫：", "").replace("天氣參考：", "").strip(),
        "stamp_month_day": f"{d_obj.month}月/{d_obj.day:02d}",
        "stamp_place": STAMP_PLACE_MAP.get(day_num, SHORT_LABEL_MAP.get(day_num, f"Day {day_num}")[:3]),
        "updated_date": updated_date,
        "verified_date": verified_date,
        "prev_book_label": f"新疆第 {'1' if day_num <= 4 else '2'} 本 · {fm.get('content_version', 'r1')}",
        "disclaimer": disclaimer or "Grok Bot 蛋蛋實寫原稿，依 v4.2 規則一字不改完整歸檔。",
        "tags": tags,
        "intro_bullets": bullets,
    }


def find_raw_md_for_day(day_num: int, manifest: dict) -> pathlib.Path | None:
    day_rec = (manifest.get("days") or {}).get(str(day_num), {})
    raw_rel = day_rec.get("raw_archive_path")
    if raw_rel:
        p = REPO_ROOT / raw_rel
        if p.exists():
            return p
    day_dir = GROK_RAW_ROOT / f"day{day_num:02d}"
    if not day_dir.exists():
        return None
    mds = sorted(day_dir.glob("*.md"))
    if not mds:
        return None
    # Pick highest rN if multiple
    def rev_key(path: pathlib.Path) -> tuple[int, str]:
        rm = re.search(r"_r(\d+)_", path.name, re.I)
        return (int(rm.group(1)) if rm else 1, path.name)
    return max(mds, key=rev_key)


def ingest_all() -> dict:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    DAYS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    now_date = dt.datetime.now(BKK_TZ).strftime("%Y-%m-%d")

    timeline_days: list[dict] = []
    published_days: list[dict] = []
    summary: list[dict] = []

    day_dirs = sorted(
        int(m.group(1))
        for p in GROK_RAW_ROOT.iterdir()
        if p.is_dir() and (m := re.match(r"day(\d+)$", p.name))
    )

    for day_num in day_dirs:
        raw_path = find_raw_md_for_day(day_num, manifest)
        if not raw_path:
            continue

        raw_text = raw_path.read_text(encoding="utf-8")
        digest = sha256_file(raw_path)
        fm, body = parse_frontmatter(raw_text)
        h1, intro_md, sections = split_sections(body)
        meta = infer_meta_from_day(day_num, fm, h1, intro_md, sections)
        swatches = extract_outfit_swatches(sections)
        photos, photo_status, expected_photos = extract_photos(day_num, sections, fm)

        date_iso = fm.get("date") or f"2027-02-{18 + day_num:02d}"
        weekday = WEEKDAY_ZH[dt.date.fromisoformat(date_iso).weekday()]
        content_ver = fm.get("content_version") or "r1"
        is_pilot = str(fm.get("is_pilot", "false")).lower() == "true"
        rev_id = REVISION_BY_DAY.get(day_num, "v2.4")
        rel_raw = str(raw_path.relative_to(REPO_ROOT))
        out_path = DAYS_OUT_DIR / f"day{day_num:02d}.json"
        rel_out = f"./data/days/day{day_num:02d}.json"

        payload = {
            "day": day_num,
            "date": date_iso,
            "weekday": weekday,
            "content_version": content_ver,
            "is_pilot": is_pilot,
            "author_source": "grok_bot_dandan",
            "source_mode": fm.get("source_mode", "drive_verbatim_md"),
            "render_mode": "grok_verbatim_markdown",
            "verbatim_locked": True,
            "sha256": digest,
            "raw_archive_path": rel_raw,
            "grok_page_url": fm.get("grok_page_url", ""),
            "updated_at": fm.get("updated_at", ""),
            "revision_id": rev_id,
            "meta": meta,
            "outfit_swatches": swatches,
            "photos": photos,
            "photo_sync_status": photo_status,
            "expected_photo_files": expected_photos,
            "sections": sections,
            "raw_markdown_body": body,
        }
        out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        nav_item = {
            "day": day_num,
            "badge": meta["book_badge"],
            "short_label": SHORT_LABEL_MAP.get(day_num, meta["stamp_place"]),
            "date": date_iso,
            "weekday": weekday,
            "status": "published",
            "is_pilot": is_pilot,
            "content_version": content_ver,
            "author": "Grok Bot 蛋蛋",
            "revision_id": rev_id,
            "data_file": rel_out,
            "raw_archive_path": rel_raw,
            "photo_count": len(photos),
            "photo_sync_status": photo_status,
        }
        timeline_days.append(nav_item)
        published_days.append(nav_item)
        summary.append({
            "day": day_num,
            "version": content_ver,
            "sha256_short": digest[:12],
            "sections": len(sections),
            "photos_attached": len(photos),
            "photo_sync_status": photo_status,
            "expected_photos": len(expected_photos),
            "output": str(out_path.relative_to(REPO_ROOT)),
        })

    existing_cover = {}
    if DAYS_INDEX_PATH.exists():
        try:
            existing_cover = json.loads(DAYS_INDEX_PATH.read_text(encoding="utf-8")).get("cover_media", {}) or {}
        except Exception:
            existing_cover = {}

    default_day = max((d["day"] for d in published_days), default=1)
    max_day = default_day
    days_index = {
        "schema_version": "4.3.0",
        "workflow_mode": "grok_bot_verbatim_archive",
        "book_title": f"蛋蛋ちゃん の 手帳・新疆篇（Day 1–{max_day} 原汁原味收錄＋封面影片）",
        "character_id": "dandan_01",
        "default_day": default_day,
        "updated_date": now_date,
        "verified_date": now_date,
        "cover_media": {
            "video_src": existing_cover.get("video_src", "./assets/media/xinjiang-cover-v2.mp4"),
            "poster_src": existing_cover.get("poster_src", "./assets/grok-days/day08/xj8-01-sayram-blueice-selfie.jpg"),
            "title": existing_cover.get("title", "新疆冬季 9 日綜合動態封面影片 v2（15 秒 9:16 旅拍 Reel）"),
            "drive_file_id": existing_cover.get("drive_file_id", "1QiduXBut1c0ip4Ckv4wPqEVtvUh4BkKo"),
            "grok_book1_url": existing_cover.get("grok_book1_url", "https://sunny-ember-r4ad4r.pages.grok.bot/"),
            "grok_book2_url": existing_cover.get("grok_book2_url", "https://2-day-5-6lc5.pages.grok.bot/"),
            "total_photos": sum(d["photo_count"] for d in published_days),
        },
        "timeline_days": timeline_days,
        "published_days": published_days,
    }
    DAYS_INDEX_PATH.write_text(json.dumps(days_index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Stage 3 Live-Link (連動): auto-refresh Public Presentation Deck JSON whenever Techo ingests new days
    pres_sync = "skipped"
    try:
        from sync_presentation_deck import build_deck as build_presentation_deck
        deck = build_presentation_deck()
        pres_sync = f"ok (slides={len(deck.get('chapters', [])) + 5}, photos={deck.get('stats', {}).get('total_photos', 0)})"
    except Exception as exc:
        pres_sync = f"warn ({exc})"

    return {
        "status": "ok",
        "ingested_days": len(summary),
        "total_photos": sum(d["photo_count"] for d in published_days),
        "default_day": default_day,
        "presentation_sync": pres_sync,
        "days": summary,
    }


def main() -> int:
    res = ingest_all()
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
