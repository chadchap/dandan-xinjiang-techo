#!/usr/bin/env python3
"""
sync_presentation_deck.py (v1.0 — Presentation Director / 升維 Pipeline)

Reads the single-source-of-truth Techo datasets updated by the Grok Bot -> Antigravity pipeline:
  - data/days-index.json
  - data/route-plan-12days.json
  - data/days/day01.json .. dayXX.json
  - data/travel-database.json
  - data/i18n/dayXX.{th,jp}.json & travel-db.{th,jp}.json
  - js/i18n-pack.js (DAY_DIGESTS, DAY_SHORT_LABELS, CITY_LABELS, ROADMAP_I18N)

Synthesizes `data/presentation-deck.json` automatically so `presentation.html`
stays 100% live-linked (連動) whenever Grok Bot DanDan adds Day 10–12 or revises any day.
NEVER mutates `data/grok-raw/`, `data/days/`, or `data/travel-database.json`.
"""

from __future__ import annotations

import datetime as dt
import json
import pathlib
import re
import subprocess
import sys
from zoneinfo import ZoneInfo

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"
I18N_DIR = DATA_DIR / "i18n"
OUT_PATH = DATA_DIR / "presentation-deck.json"


def load_json(path: pathlib.Path, default=None):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def load_i18n_pack_via_node() -> dict:
    """Safely evaluate js/i18n-pack.js in Node VM to reuse DAY_DIGESTS / labels without duplication."""
    js_path = REPO_ROOT / "js" / "i18n-pack.js"
    if not js_path.exists():
        return {}
    code = (
        "const fs=require('fs'), vm=require('vm');"
        "const sb={window:{}};"
        f"vm.runInNewContext(fs.readFileSync({json.dumps(str(js_path))},'utf8'),sb);"
        "process.stdout.write(JSON.stringify(sb.window.DANDAN_I18N||{}));"
    )
    proc = subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True)
    return json.loads(proc.stdout or "{}")


def clean_zh_headline(raw: str, day_num: int = 0, fallback_route: str = "") -> str:
    s = str(raw or "").strip()
    s = re.sub(
        r"^蛋蛋ちゃん\s*の?\s*(?:手帳[・｜|]|新疆)?(?:自由行日記|自由行|新疆手帳|新疆篇|手帳)?\s*[·・｜|]?\s*(?:新疆篇\s*)?Day\s*\d+\s*[｜|（(]?\s*",
        "",
        s,
        flags=re.I,
    )
    s = re.sub(
        r"^2027-0[23]-\d{2}\s*(?:星期[一二三四五六日]|（[一二三四五六日]）|[一二三四五六日])?\s*[）)]?\s*[｜|]?\s*",
        "",
        s,
    )
    s = re.sub(r"[（(]新疆\s*6\s*日最終回[）)]", "", s)
    s = re.sub(r"[）)]\s*[—–\-]\s*新疆篇最終回", "", s)
    s = s.strip(" ｜|·・")
    if s.endswith("）") and s.count("（") < s.count("）"):
        s = s[:-1].strip()
    if not s:
        if day_num == 4:
            return "禾木雪鄉 · 吉克普林粉雪滑雪日"
        return fallback_route or f"Day {day_num}"
    return s


def strip_md_syntax(text: str) -> str:
    s = str(text or "")
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    s = re.sub(r"https?://\S+", "", s)
    s = re.sub(r"[*_`#>]+", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def trim_clean(text: str, max_len: int) -> str:
    s = str(text or "").strip()
    if len(s) <= max_len:
        return s
    cut = s[:max_len]
    # Prefer cutting at sentence / clause punctuation or whitespace (Thai-safe)
    for sep in ("。", "！", "？", "；", ". ", "，", "、", " "):
        idx = cut.rfind(sep)
        if idx >= int(max_len * 0.52):
            return cut[: idx + (0 if sep.strip() == "" else 1)].rstrip("，、； ") + "…"
    return cut.rstrip() + "…"


def clean_lang_headline(raw: str, lang: str) -> str:
    s = str(raw or "").strip()
    if lang == "jp":
        s = re.sub(r"^Day\s*\d+\s*ハイライト\s*[·・｜|]\s*", "", s, flags=re.I)
    elif lang == "th":
        s = re.sub(r"^สรุปทริป\s*Day\s*\d+\s*[·・｜|]\s*", "", s, flags=re.I)
    return s.strip()


def pick_hero_photo_idx(day_num: int, photos: list[dict]) -> int:
    """Pick the most iconic hero photo for each day's Keynote stage."""
    preferred_prefixes = {
        1: "xj1-04",
        2: "xj2-07",
        3: "xj3-08",
        4: "xj4-07",
        5: "xj5-08",
        6: "xj6-07",
        7: "xj7-05",
        8: "xj8-05",
        9: "xj9-04",
    }
    pref = preferred_prefixes.get(day_num)
    if pref:
        for idx, ph in enumerate(photos):
            if str(ph.get("filename", "")).startswith(pref):
                return idx
    return 0


def extract_zh_story_lead(day_data: dict, fallback: str) -> str:
    """Pull a crisp, natural first-person story lead from the day's sections (distinct from bullet highlights)."""
    sections = day_data.get("sections") or []
    for sec in sections:
        kind = str(sec.get("kind") or "")
        if kind in ("meta", "outfit", "timeline", "map", "packing", "pitfalls"):
            continue
        paras = sec.get("paragraphs") or []
        for p in paras:
            txt = strip_md_syntax(p)
            if len(txt) < 28:
                continue
            if any(bad in txt for bad in ("查證", "待補", "http", "路線總覽", "時間軸", "起身", "穿搭")):
                continue
            return trim_clean(txt, 118)
    return trim_clean(fallback, 118)


def extract_zh_day_summary(day_data: dict, plan_entry: dict, db_items: list[dict]) -> dict:
    """Extract clean, high-signal Cantonese/ZH executive highlights for a published Day slide."""
    day_num = int(day_data.get("day") or 0)
    meta = day_data.get("meta") or {}
    route = str(plan_entry.get("route") or meta.get("route_summary") or "").strip()
    headline = clean_zh_headline(meta.get("headline") or "", day_num, route)
    stay = re.sub(r"[（(][^）)]*待補[^）)]*[）)]", "", str(plan_entry.get("stay") or "")).strip()
    highlights = str(plan_entry.get("highlights") or "").strip()
    highlights = re.sub(r"（\d+\s*張[^）]*已落地[^）]*）|（\d+\s*張圖收錄[^）]*）", "", highlights).strip()

    # Pull top food and top winter pitfall from Travel DB for this day
    rests = [r for r in db_items if r.get("_cat") == "restaurants"]
    pitfalls = [r for r in db_items if r.get("is_pitfall")]
    pitfalls.sort(key=lambda r: (0 if r.get("pitfall_severity") == "high" else 1, 0 if "待補" not in str(r.get("tips_or_pitfalls", "")) else 1))

    food_parts = []
    for r in rests[:2]:
        nm = re.sub(r"[（(][^）)]*待補[^）)]*[）)]", "", str(r.get("name") or "")).strip()
        pr = str(r.get("price") or "").strip()
        short_pr = re.search(r"(?:人均\s*)?(?:¥|HK\$)\d+[–\-~]?\d*", pr)
        if nm:
            food_parts.append(f"{nm}（{short_pr.group(0)}）" if short_pr else nm)
    food_str = " · ".join(food_parts) if food_parts else (stay or "沿途地道新疆暖胃料理")

    tip_str = ""
    for pf in pitfalls:
        raw_tip = strip_md_syntax(pf.get("tips_or_pitfalls") or "")
        # Skip overly noisy citation/flight-table lines if a cleaner pitfall exists
        if raw_tip.startswith("交通：") and len(pitfalls) > 1:
            continue
        if len(raw_tip) >= 12:
            tip_str = trim_clean(raw_tip, 88)
            break
    if not tip_str:
        tip_str = "冬季高寒日照短，建議提早出發並做好防風保暖。"

    lead = extract_zh_story_lead(day_data, highlights or headline)
    food_stay = food_str
    if stay and "待補" not in stay and len(food_stay) < 42:
        food_stay = f"{food_stay} ｜ 住：{stay}"

    return {
        "headline": headline,
        "route": route,
        "lead": lead,
        "highlights": highlights or headline,
        "food_stay": food_stay,
        "tip": tip_str,
    }


def build_deck() -> dict:
    days_index = load_json(DATA_DIR / "days-index.json", {})
    route_plan = load_json(DATA_DIR / "route-plan-12days.json", {})
    travel_db = load_json(DATA_DIR / "travel-database.json", {})
    i18n_pack = load_i18n_pack_via_node()

    db_i18n = {
        "th": (load_json(I18N_DIR / "travel-db.th.json", {}) or {}).get("records", {}),
        "jp": (load_json(I18N_DIR / "travel-db.jp.json", {}) or {}).get("records", {}),
    }

    plan_by_day = {int(d["day"]): d for d in route_plan.get("days", []) if "day" in d}
    digests = i18n_pack.get("DAY_DIGESTS", {})
    short_labels = i18n_pack.get("DAY_SHORT_LABELS", {})
    city_labels = i18n_pack.get("CITY_LABELS", {})
    roadmap_i18n = i18n_pack.get("ROADMAP_I18N", {})

    # Flatten Travel DB with category tag for fast lookup
    all_db_records: list[dict] = []
    for cat in ("destinations", "restaurants", "hotels", "attractions", "packing_and_tips"):
        for rec in travel_db.get(cat, []):
            item = dict(rec)
            item["_cat"] = cat
            all_db_records.append(item)

    def loc_rec_field(rec: dict, field: str, lang: str) -> str:
        if lang == "zh":
            return strip_md_syntax(rec.get(field) or "")
        tr = db_i18n.get(lang, {}).get(rec.get("id"), {})
        return strip_md_syntax(tr.get(field) or rec.get(field) or "")

    def loc_city(city: str, lang: str) -> str:
        if lang == "zh":
            return city
        return (city_labels.get(city) or {}).get(lang) or city

    timeline_days = days_index.get("timeline_days") or days_index.get("published_days") or []
    published_entries = [d for d in timeline_days if d.get("status") == "published" and d.get("data_file")]
    published_entries.sort(key=lambda d: int(d["day"]))

    chapters = []
    total_photos_actual = 0

    for entry in published_entries:
        day_num = int(entry["day"])
        day_path = REPO_ROOT / str(entry["data_file"]).lstrip("./")
        day_data = load_json(day_path, {})
        if not day_data:
            continue

        day_th = load_json(I18N_DIR / f"day{day_num:02d}.th.json", {}) or {}
        day_jp = load_json(I18N_DIR / f"day{day_num:02d}.jp.json", {}) or {}
        plan_entry = plan_by_day.get(day_num, {})
        day_db_items = [r for r in all_db_records if int(r.get("source_day") or r.get("day") or 0) == day_num]

        # Build localized photos array (preserve exact order, skip canon)
        raw_photos = [
            p for p in (day_data.get("photos") or []) if "assets/canon" not in str(p.get("src", ""))
        ]
        total_photos_actual += len(raw_photos)
        th_photos = day_th.get("photos") or {}
        jp_photos = day_jp.get("photos") or {}

        photos_out = []
        for ph in raw_photos:
            fn = ph.get("filename", "")
            photos_out.append(
                {
                    "filename": fn,
                    "src": ph.get("src", ""),
                    "caption": {
                        "zh": str(ph.get("caption") or "").strip(),
                        "jp": str((jp_photos.get(fn) or {}).get("caption") or ph.get("caption") or "").strip(),
                        "th": str((th_photos.get(fn) or {}).get("caption") or ph.get("caption") or "").strip(),
                    },
                }
            )

        hero_idx = pick_hero_photo_idx(day_num, raw_photos)
        zh_sum = extract_zh_day_summary(day_data, plan_entry, day_db_items)

        dg = digests.get(str(day_num)) or digests.get(day_num) or {}
        dg_th = dg.get("th") or {}
        dg_jp = dg.get("jp") or {}
        sl = short_labels.get(str(day_num)) or short_labels.get(day_num) or {}

        # Fallbacks for future Day 10-12 even before DAY_DIGESTS has manual entries
        th_meta = day_th.get("meta") or {}
        jp_meta = day_jp.get("meta") or {}

        chapter = {
            "day": day_num,
            "date": entry.get("date") or day_data.get("date") or "",
            "badge": entry.get("badge") or f"Day {day_num}",
            "hero_index": hero_idx,
            "photo_count": len(photos_out),
            "db_count": len(day_db_items),
            "pitfall_count": sum(1 for r in day_db_items if r.get("is_pitfall")),
            "swatches": (day_data.get("outfit_swatches") or [])[:5],
            "short_label": {
                "zh": sl.get("zh") or entry.get("short_label") or f"Day {day_num}",
                "jp": sl.get("jp") or entry.get("short_label") or f"Day {day_num}",
                "th": sl.get("th") or entry.get("short_label") or f"Day {day_num}",
            },
            "copy": {
                "zh": zh_sum,
                "jp": {
                    "headline": clean_lang_headline(dg_jp.get("badge") or jp_meta.get("headline") or zh_sum["headline"], "jp"),
                    "route": dg_jp.get("route") or jp_meta.get("route_summary") or zh_sum["route"],
                    "lead": dg_jp.get("summary") or zh_sum["lead"],
                    "highlights": dg_jp.get("highlights") or zh_sum["highlights"],
                    "food_stay": dg_jp.get("food") or zh_sum["food_stay"],
                    "tip": dg_jp.get("tip") or zh_sum["tip"],
                },
                "th": {
                    "headline": clean_lang_headline(dg_th.get("badge") or th_meta.get("headline") or zh_sum["headline"], "th"),
                    "route": dg_th.get("route") or th_meta.get("route_summary") or zh_sum["route"],
                    "lead": dg_th.get("summary") or zh_sum["lead"],
                    "highlights": dg_th.get("highlights") or zh_sum["highlights"],
                    "food_stay": dg_th.get("food") or zh_sum["food_stay"],
                    "tip": dg_th.get("tip") or zh_sum["tip"],
                },
            },
            "photos": photos_out,
        }
        chapters.append(chapter)

    # Full 12-day visual route timeline (published + upcoming)
    upcoming_short_labels = {
        10: {"zh": "天鵝泉霧凇", "jp": "白鳥の泉・霧氷", "th": "บึงหงส์อิงถ่ามู่"},
        11: {"zh": "返烏魯木齊", "jp": "ウルムチへ帰還", "th": "กลับอุรุมชี"},
        12: {"zh": "返抵曼谷", "jp": "バンコク帰国", "th": "บินกลับกรุงเทพฯ"},
    }
    published_set = {c["day"] for c in chapters}
    roadmap_out = []
    for d in route_plan.get("days", []):
        dn = int(d["day"])
        rm_tr = roadmap_i18n.get(str(dn)) or roadmap_i18n.get(dn) or {}
        sl = short_labels.get(str(dn)) or short_labels.get(dn) or upcoming_short_labels.get(dn) or {}
        roadmap_out.append(
            {
                "day": dn,
                "date": d.get("date", ""),
                "published": dn in published_set,
                "short_label": {
                    "zh": sl.get("zh") or trim_clean(d.get("route", "").split("→")[-1].strip(), 12),
                    "jp": sl.get("jp") or trim_clean((rm_tr.get("jp") or {}).get("route", "").split("→")[-1].strip(), 12),
                    "th": sl.get("th") or trim_clean((rm_tr.get("th") or {}).get("route", "").split("→")[-1].strip(), 18),
                },
                "route": {
                    "zh": d.get("route", ""),
                    "jp": (rm_tr.get("jp") or {}).get("route") or d.get("route", ""),
                    "th": (rm_tr.get("th") or {}).get("route") or d.get("route", ""),
                },
                "stay": {
                    "zh": d.get("stay", ""),
                    "jp": (rm_tr.get("jp") or {}).get("stay") or d.get("stay", ""),
                    "th": (rm_tr.get("th") or {}).get("stay") or d.get("stay", ""),
                },
            }
        )

    # Curated Top Stays & Eats (auto-selected from travel-database.json)
    featured_stays = []
    for h in travel_db.get("hotels", []):
        name_zh = str(h.get("name") or "")
        price_zh = str(h.get("price") or "")
        if "續住" in name_zh:
            continue
        is_generic = any(k in name_zh for k in ("一帶涉外酒店", "市區涉外酒店", "縣城涉外酒店"))
        has_price_num = bool(re.search(r"(?:¥|HK\$)\d+", price_zh))
        featured_stays.append(
            {
                "_rank": (0 if (not is_generic and has_price_num) else (1 if not is_generic else 2)),
                "id": h.get("id"),
                "day": int(h.get("source_day") or h.get("day") or 0),
                "city": {l: loc_city(h.get("city", ""), l) for l in ("zh", "jp", "th")},
                "name": {l: loc_rec_field(h, "name", l) for l in ("zh", "jp", "th")},
                "price": {l: trim_clean(loc_rec_field(h, "price", l), 68) for l in ("zh", "jp", "th")},
                "note": {l: trim_clean(loc_rec_field(h, "tips_or_pitfalls", l), 96) for l in ("zh", "jp", "th")},
            }
        )
    featured_stays.sort(key=lambda x: (x["_rank"], x["day"]))
    featured_stays = [{k: v for k, v in item.items() if k != "_rank"} for item in featured_stays[:6]]

    featured_eats = []
    seen_rest_days = set()
    for r in travel_db.get("restaurants", []):
        d_id = int(r.get("source_day") or r.get("day") or 0)
        name_zh = str(r.get("name") or "")
        if not name_zh or "待補" in name_zh or d_id in seen_rest_days:
            continue
        seen_rest_days.add(d_id)
        featured_eats.append(
            {
                "id": r.get("id"),
                "day": d_id,
                "city": {l: loc_city(r.get("city", ""), l) for l in ("zh", "jp", "th")},
                "name": {l: loc_rec_field(r, "name", l) for l in ("zh", "jp", "th")},
                "dish": {l: trim_clean(loc_rec_field(r, "signature_dishes", l), 78) for l in ("zh", "jp", "th")},
                "price": {l: trim_clean(loc_rec_field(r, "price", l), 54) for l in ("zh", "jp", "th")},
            }
        )
    featured_eats = featured_eats[:6]

    # Top High-Risk Winter Pitfalls (auto-pulled from travel-database.json)
    high_pitfalls = []
    seen_pit_days = {}
    for rec in all_db_records:
        if not rec.get("is_pitfall") or rec.get("pitfall_severity") != "high":
            continue
        d_id = int(rec.get("source_day") or rec.get("day") or 0)
        if seen_pit_days.get(d_id, 0) >= 1:
            continue
        seen_pit_days[d_id] = seen_pit_days.get(d_id, 0) + 1
        title_key = "name" if rec.get("name") else ("title" if rec.get("title") else "route")
        high_pitfalls.append(
            {
                "id": rec.get("id"),
                "day": d_id,
                "city_key": rec.get("city") or "其他",
                "city": {l: loc_city(rec.get("city", ""), l) for l in ("zh", "jp", "th")},
                "title": {l: trim_clean(loc_rec_field(rec, title_key, l), 64) for l in ("zh", "jp", "th")},
                "warning": {l: trim_clean(loc_rec_field(rec, "tips_or_pitfalls", l), 132) for l in ("zh", "jp", "th")},
            }
        )
    high_pitfalls.sort(key=lambda x: x["day"])
    high_pitfalls = high_pitfalls[:9]

    now_bkk = dt.datetime.now(ZoneInfo("Asia/Bangkok")).strftime("%Y-%m-%d %H:%M BKK")
    cover_media = days_index.get("cover_media") or {}
    db_stats = travel_db.get("stats") or {}

    deck = {
        "schema_version": "1.0.0",
        "director_skill": "presentation-director",
        "sync_mode": "live_coupled_grok_to_techo_to_presentation",
        "generated_at_bkk": now_bkk,
        "source_updated_date": days_index.get("updated_date") or now_bkk[:10],
        "character_id": days_index.get("character_id", "dandan_01"),
        "cover_media": {
            "video_src": cover_media.get("video_src", "./assets/media/xinjiang-cover-v2.mp4"),
            "poster_src": cover_media.get("poster_src", "./assets/grok-days/day08/xj8-01-sayram-blueice-selfie.jpg"),
        },
        "stats": {
            "published_days": len(chapters),
            "total_days": int(route_plan.get("total_days") or 12),
            "total_photos": total_photos_actual,
            "total_cities": int(db_stats.get("cities") or 9),
            "total_records": int(db_stats.get("total_records") or len(all_db_records)),
            "total_pitfalls": int(db_stats.get("pitfalls") or 0),
            "high_pitfalls": int(db_stats.get("high_pitfalls") or 0),
        },
        "roadmap": roadmap_out,
        "chapters": chapters,
        "featured_stays": featured_stays,
        "featured_eats": featured_eats,
        "high_pitfalls": high_pitfalls,
    }

    OUT_PATH.write_text(json.dumps(deck, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return deck


def main() -> int:
    deck = build_deck()
    s = deck["stats"]
    total_slides = 2 + s["published_days"] + 3  # Cover + Overview + N Chapters + Eats/Stays + Pitfalls + Finale
    print(
        f"SYNC_PRESENTATION_OK | slides={total_slides} | days={s['published_days']}/{s['total_days']} "
        f"| photos={s['total_photos']} | stays={len(deck['featured_stays'])} "
        f"| eats={len(deck['featured_eats'])} | high_pitfalls={len(deck['high_pitfalls'])} "
        f"| out={OUT_PATH.relative_to(REPO_ROOT)}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
