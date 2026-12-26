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
    8: "賽里木藍冰",
}

STAMP_PLACE_MAP = {
    1: "烏魯木齊",
    2: "阿勒泰",
    3: "禾木村",
    4: "禾木雪",
    5: "喀納斯",
    6: "布爾津",
    7: "奎屯",
    8: "賽里木湖",
}

REVISION_BY_DAY = {
    1: "v1.1",
    2: "v1.1",
    3: "v1.1",
    4: "v1.1",
    5: "v1.1",
    6: "v2.1",
    7: "v2.1",
    8: "v2.1",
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


def extract_photos(day_num: int, sections: list[dict]) -> tuple[list[dict], str, list[str]]:
    """Match localized files in `assets/grok-days/dayXX/` with verbatim captions from Grok's photo table."""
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

    # Fallback metadata extraction from prose & `底相出處` bullets (for days without a ## 相片清單 table, e.g. Day 8)
    prose_credits: dict[str, dict[str, str]] = {}
    all_md = "\n".join(s.get("markdown", "") for s in sections)
    for sec in sections:
        if sec["kind"] == "sources":
            for line in sec["markdown"].splitlines():
                if "底相出處" in line or "xj" in line.lower():
                    for seg in re.split(r"[；;](?=[①②③④⑤⑥]|\s*`?xj)", line):
                        for fn_m in re.finditer(r"`?(xj\d+-\d+[^`）)\s,，。]*?(?:\.jpg|\.jpeg|\.png|\.webp)?)`?", seg, re.I):
                            token = fn_m.group(1)
                            # Match either full filename or prefix like xj8-01
                            for fn in local_grok_files:
                                if fn == token or fn.startswith(token):
                                    clean_seg = re.sub(r"^[①②③④⑤⑥\-\s*]+", "", seg).strip()
                                    prose_credits.setdefault(fn, {})["credit"] = clean_seg
                                    url_m = re.search(r"(https?://[^\s）),，]+)", clean_seg)
                                    if url_m:
                                        prose_credits[fn]["source_url"] = url_m.group(1)

    for fn in local_grok_files:
        if fn in table_meta:
            continue
        cap = ""
        for line in all_md.splitlines():
            if fn in line and "底相出處" not in line:
                # Extract concise sentence or clause around the filename
                plain = re.sub(r"[*`]", "", line).strip("-• ").strip()
                cap = plain[:90] + ("…" if len(plain) > 90 else "")
                break
        is_real = "-real." in fn or "實景" in cap
        table_meta[fn] = {
            "scene": cap or fn,
            "kind": "實景相" if is_real else "真實相片＋AI 合成蛋蛋",
            "credit": prose_credits.get(fn, {}).get("credit", ""),
            "note": "依 Grok 原文及核實來源自動配對",
        }

    photos: list[dict] = []
    used_fnames: set[str] = set()

    # 1. Exact Grok Bot localized assets in assets/grok-days/dayXX/
    ordered_candidates = [fn for fn in expected_names if fn in local_grok_files] + [
        fn for fn in sorted(local_grok_files.keys()) if fn not in expected_names
    ]
    for fname in ordered_candidates:
        meta = table_meta.get(fname, {})
        kind = meta.get("kind") or "Grok Bot 原圖"
        is_comp = "合成" in kind or "selfie" in fname or "pov" in fname or "comp" in fname
        credit_text = meta.get("credit") or "Grok Bot 蛋蛋上傳實景／合成原圖"
        url_match = re.search(r"(https?://[^\s）),，]+)", credit_text)
        photos.append({
            "filename": fname,
            "src": f"./assets/grok-days/day{day_num:02d}/{fname}",
            "tag": f"Grok 原圖 · {'AI 合成蛋蛋' if is_comp else '純實景相'}",
            "is_composite": is_comp,
            "is_grok_original_file": True,
            "caption": meta.get("scene") or fname,
            "credit": credit_text,
            "source_url": url_match.group(1) if url_match else "",
            "note": meta.get("note") or "",
        })
        used_fnames.add(fname)

    if photos:
        return photos, "localized_grok_photos", expected_names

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

    # Day 5+ put wake/sleep inside the `## 今日行程（08:15 起身 → 約 22:30 瞓覺）` heading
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
        # e.g. Day 6: `（三）喀納斯 → 布爾津...` or Day 7+: `星期四｜布爾津 → 烏爾禾世界魔鬼城 → 奎屯）`
        m = re.search(r"(?:（[一二三四五六日]）|星期[一二三四五六日][｜|])\s*(.+?)[）)]?$", h1)
        route_summary = m.group(1).strip() if m else SHORT_LABEL_MAP.get(day_num, f"Day {day_num}")

    # Extract verified date from prose or frontmatter
    ver_m = re.search(r"(\d{4}-\d{2}-\d{2})\s*(?:查|上網查證|網上查證)", intro_md + "\n" + "\n".join(s["heading"] for s in sections))
    verified_date = ver_m.group(1) if ver_m else (fm.get("updated_at", "")[:10] or "2026-12-24")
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

    tags = [
        f"Grok Bot 原稿 {fm.get('content_version', 'r1')}",
        "原文一字不改歸檔",
        SHORT_LABEL_MAP.get(day_num, f"Day {day_num}"),
    ]
    if outfit_theme:
        tags.append(outfit_theme[:28])

    return {
        "book_badge": f"Day {day_num} · {d_obj.month}/{d_obj.day}",
        "series_title": "蛋蛋ちゃん の 手帳・新疆篇（Grok 原汁原味連續收錄）",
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
        photos, photo_status, expected_photos = extract_photos(day_num, sections)

        date_iso = fm.get("date") or f"2027-02-{18 + day_num:02d}"
        weekday = WEEKDAY_ZH[dt.date.fromisoformat(date_iso).weekday()]
        content_ver = fm.get("content_version") or "r1"
        is_pilot = str(fm.get("is_pilot", "false")).lower() == "true"
        rev_id = REVISION_BY_DAY.get(day_num, "v2.1")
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

    default_day = max((d["day"] for d in published_days), default=1)
    days_index = {
        "schema_version": "4.2.0",
        "workflow_mode": "grok_bot_verbatim_archive",
        "book_title": f"蛋蛋ちゃん の 手帳・新疆篇（Day 1–{default_day} 原汁原味收錄）",
        "character_id": "dandan_01",
        "default_day": default_day,
        "updated_date": now_date,
        "verified_date": now_date,
        "timeline_days": timeline_days,
        "published_days": published_days,
    }
    DAYS_INDEX_PATH.write_text(json.dumps(days_index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    return {
        "status": "ok",
        "ingested_days": len(summary),
        "default_day": default_day,
        "days": summary,
    }


def main() -> int:
    res = ingest_all()
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
