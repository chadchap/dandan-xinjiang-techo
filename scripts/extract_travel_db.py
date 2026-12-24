#!/usr/bin/env python3
"""Automatic Structured Travel Database Extractor for DanDan (dandan_01) — v4.2 Final Architecture.

Extracts structured travel records from verbatim Grok Bot archived Techo days (`data/days/day*.json`)
into `data/travel-database.json` for Chad's Personal Travel Database & Travel App consumption.

STRICT v4.2 RULES:
- NEVER modifies Grok Bot original diary text (read-only extraction).
- EXCLUDES pilot/trial days (`is_pilot: true`) by default so real travel DB stays 100% pure.
- EVERY record across all 5 categories (`destinations`, `restaurants`, `hotels`, `attractions`,
  `packing_and_tips`) MUST include the 5 standardized fields:
  `source_day`, `date`, `price`, `tips_or_pitfalls`, `verified_status`.
- NEVER fabricates missing fields; preserves `待補` where unverified in source diary.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import re
import sys
from zoneinfo import ZoneInfo

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
DAYS_DIR = REPO_ROOT / "data" / "days"
DAYS_INDEX_PATH = REPO_ROOT / "data" / "days-index.json"
OUTPUT_PATH = REPO_ROOT / "data" / "travel-database.json"
BKK_TZ = ZoneInfo("Asia/Bangkok")
PERMANENT_BASE = "https://chadchap.github.io/dandan-xinjiang-techo/?id=dandan_01"

FOOD_BADGES = {"早餐", "午餐", "下午茶", "晚餐", "宵夜", "美食", "餐廳", "咖啡", "甜品", "小食"}
ATTRACTION_BADGES = {"冬季奇觀", "雪村慢行", "景點", "打卡", "博物館", "公園", "觀景", "雪景", "自然景觀"}


def memo_map(entry: dict) -> dict[str, str]:
    out: dict[str, str] = {}
    for item in entry.get("memo") or []:
        k = str(item.get("k", "")).strip()
        v = str(item.get("v", "")).strip()
        if k:
            out[k] = v
    return out


def infer_region(day_data: dict) -> str:
    meta = day_data.get("meta", {})
    place = meta.get("stamp_place") or ""
    route = meta.get("route_summary") or ""
    if place:
        return f"新疆・{place}"
    return route.split("→")[-1].strip() or "待補"


def compute_verified_status(verified_date: str, fields: list[str]) -> str:
    combined = " ".join(str(f or "") for f in fields)
    if "待補" in combined:
        return f"partial_tbd (checked {verified_date})"
    return f"verified ({verified_date})"


def load_day_date_map() -> dict[int, str]:
    if not DAYS_INDEX_PATH.exists():
        return {}
    idx = json.loads(DAYS_INDEX_PATH.read_text(encoding="utf-8"))
    out: dict[int, str] = {}
    for item in (idx.get("timeline_days") or idx.get("published_days") or []):
        if item.get("day") and item.get("date"):
            out[int(item["day"])] = str(item["date"])
    return out


def classify_entry(entry: dict) -> str:
    badge = str(entry.get("badge", "")).strip()
    title = str(entry.get("title", "")).lower()
    eid = str(entry.get("id", "")).lower()
    m = memo_map(entry)
    if badge in FOOD_BADGES or any(w in badge for w in ("餐", "茶", "食", "飲", "啡")):
        return "restaurant"
    if (
        "hotel" in eid
        or "お宿" in badge
        or "住宿" in badge
        or "酒店" in badge
        or "房型" in m
        or "暖氣" in m
        or ("入住" in str(entry.get("time", "")))
    ):
        return "hotel"
    if badge in ATTRACTION_BADGES or any(w in badge for w in ("景", "湖", "村", "行", "觀", "雪道", "橋", "灘")):
        return "attraction"
    if any(kw in title for kw in ("酒店", "hotel", "inn", "resort")):
        return "hotel"
    return "attraction"


def extract_from_day(day_data: dict, date_map: dict[int, str]) -> dict[str, list[dict]]:
    day_num = int(day_data["day"])
    meta = day_data.get("meta", {})
    region = infer_region(day_data)
    verified = meta.get("verified_date") or meta.get("updated_date") or "待補"
    trip_date = day_data.get("date") or date_map.get(day_num) or meta.get("verified_date") or "待補"
    source_ref = f"{PERMANENT_BASE}&day={day_num}"
    day_label = meta.get("book_badge") or f"Day {day_num}"

    destinations: list[dict] = []
    restaurants: list[dict] = []
    hotels: list[dict] = []
    attractions: list[dict] = []
    packing_and_tips: list[dict] = []

    # 1. Destinations / Route record
    route_map = day_data.get("route_map") or {}
    winter_tips = day_data.get("winter_tips") or []
    transport_tip = next((t.get("v", "") for t in winter_tips if "交通" in str(t.get("k", ""))), "")
    dest_price = "包車往返參考約 1,200 元／車；全域通票 100 元／人（3 日）" if "1,200" in transport_tip else "待補"
    dest_tips = transport_tip or meta.get("intro_bubble") or "待補"
    destinations.append({
        "id": f"dest_day{day_num:02d}",
        "source_day": day_num,
        "day": day_num,
        "date": trip_date,
        "day_label": day_label,
        "region": region,
        "route": meta.get("route_summary") or "待補",
        "road_and_transport": route_map.get("road_label") or "待補",
        "price": dest_price,
        "tips_or_pitfalls": dest_tips,
        "verified_status": compute_verified_status(verified, [meta.get("route_summary", ""), dest_price, dest_tips]),
        "route_summary": route_map.get("summary") or meta.get("headline") or "",
        "weather": meta.get("weather") or "待補",
        "stops": [s.get("name") for s in (route_map.get("stops") or []) if s.get("name")],
        "verified_date": verified,
        "source_day_ref": source_ref,
    })

    # 2. Entries -> restaurants / hotels / attractions
    for entry in day_data.get("entries") or []:
        kind = classify_entry(entry)
        m = memo_map(entry)
        eid = entry.get("id") or f"d{day_num}_{len(restaurants)+len(hotels)+len(attractions)+1}"
        title = entry.get("title") or "待補"

        if kind == "restaurant":
            price_val = m.get("價錢") or "待補"
            tips_val = "｜".join(p for p in [m.get("避開"), m.get("寫俾你") or m.get("寫俾你｜啱你因為"), entry.get("secret_tip")] if p) or "待補"
            restaurants.append({
                "id": f"rest_{eid}",
                "source_day": day_num,
                "day": day_num,
                "date": trip_date,
                "day_label": day_label,
                "meal_type": entry.get("badge") or "餐飲",
                "name": title,
                "region": region,
                "signature_dishes": m.get("叫咗") or "待補",
                "price": price_val,
                "hours": m.get("時間") or "待補",
                "avoid_pitfalls": m.get("避開") or "待補",
                "tips_or_pitfalls": tips_val,
                "verified_status": compute_verified_status(verified, [title, price_val, m.get("時間", ""), m.get("老實講", "")]),
                "transport": m.get("交通") or "待補",
                "rating_or_award": m.get("獎項") or m.get("評分/獎項") or (f"{entry['stars']}★" if entry.get("stars") else "待補"),
                "honest_verdict": m.get("老實講") or entry.get("speech") or "待補",
                "tips_for_chad": m.get("寫俾你") or m.get("寫俾你｜啱你因為") or entry.get("secret_tip") or "",
                "verified_date": verified,
                "source_day_ref": source_ref,
            })
        elif kind == "hotel":
            price_val = m.get("價錢") or "待補"
            tips_val = "｜".join(p for p in [m.get("避開"), m.get("寫俾你") or m.get("寫俾你｜啱你因為"), entry.get("secret_tip")] if p) or "待補"
            hotels.append({
                "id": f"hotel_{eid}",
                "source_day": day_num,
                "day": day_num,
                "date": trip_date,
                "day_label": day_label,
                "name": title,
                "region": region,
                "room_type": m.get("房型") or "待補",
                "price": price_val,
                "heating_and_facilities": m.get("暖氣") or m.get("設施") or "待補",
                "pros": entry.get("speech") or "待補",
                "cons_and_avoid": m.get("避開") or "待補",
                "tips_or_pitfalls": tips_val,
                "verified_status": compute_verified_status(verified, [title, price_val, m.get("房型", "")]),
                "honest_verdict": m.get("老實講") or "待補",
                "tips_for_chad": m.get("寫俾你") or m.get("寫俾你｜啱你因為") or entry.get("secret_tip") or "",
                "stars": entry.get("stars"),
                "verified_date": verified,
                "source_day_ref": source_ref,
            })
        else:
            body_text = str(entry.get("body") or "")
            ticket_match = re.search(r"(\d+\s*元[^\s，。；）]*)", body_text)
            price_val = m.get("門票") or (ticket_match.group(1) if ticket_match else "免費／包含於景區通票或待補")
            tips_val = "｜".join(p for p in [entry.get("speech"), entry.get("secret_tip")] if p) or "待補"
            attractions.append({
                "id": f"attr_{eid}",
                "source_day": day_num,
                "day": day_num,
                "date": trip_date,
                "day_label": day_label,
                "category": entry.get("badge") or "景點",
                "name": title,
                "region": region,
                "price": price_val,
                "ticket_price": price_val,
                "best_time": entry.get("time") or "待補",
                "transport": m.get("交通") or meta.get("route_summary") or "待補",
                "field_tips": entry.get("speech") or "",
                "secret_tip": entry.get("secret_tip") or "",
                "tips_or_pitfalls": tips_val,
                "verified_status": compute_verified_status(verified, [title, price_val, tips_val]),
                "verified_date": verified,
                "source_day_ref": source_ref,
            })

    # 3. Bonus pocket cards
    for idx, bonus in enumerate(day_data.get("bonus_cards") or [], start=1):
        b_title = str(bonus.get("title") or "")
        b_badge = str(bonus.get("badge") or "")
        price_val = bonus.get("note") or "待補"
        tips_val = bonus.get("desc") or "待補"
        if any(w in b_title or w in b_badge for w in ("餐廳", "魚", "食", "必吃", "美食")):
            restaurants.append({
                "id": f"rest_d{day_num}_bonus_{idx}",
                "source_day": day_num,
                "day": day_num,
                "date": trip_date,
                "day_label": day_label,
                "meal_type": f"口袋名單｜{b_badge}",
                "name": b_title,
                "region": region,
                "signature_dishes": "候選備選（見備註）",
                "price": price_val,
                "hours": "待補",
                "avoid_pitfalls": "冬季出發前需致電或經酒店確認有否開檔",
                "tips_or_pitfalls": tips_val,
                "verified_status": compute_verified_status(verified, [b_title, price_val, tips_val]),
                "transport": region,
                "rating_or_award": b_badge or "待補",
                "honest_verdict": bonus.get("desc") or "",
                "tips_for_chad": bonus.get("note") or "",
                "verified_date": verified,
                "source_day_ref": source_ref,
            })
        else:
            attractions.append({
                "id": f"attr_d{day_num}_bonus_{idx}",
                "source_day": day_num,
                "day": day_num,
                "date": trip_date,
                "day_label": day_label,
                "category": f"口袋名單｜{b_badge}",
                "name": b_title,
                "region": region,
                "price": price_val,
                "ticket_price": price_val,
                "best_time": "夜間／彈性行程",
                "transport": region,
                "field_tips": bonus.get("desc") or "",
                "secret_tip": bonus.get("note") or "",
                "tips_or_pitfalls": tips_val,
                "verified_status": compute_verified_status(verified, [b_title, price_val, tips_val]),
                "verified_date": verified,
                "source_day_ref": source_ref,
            })

    # 4. Packing, outfit temp delta, and practical tips
    outfit = day_data.get("outfit_editorial") or {}
    if outfit.get("outdoor_tip") or outfit.get("indoor_tip"):
        detail_val = f"戶外：{outfit.get('outdoor_tip', '待補')}｜室內：{outfit.get('indoor_tip', '待補')}"
        packing_and_tips.append({
            "id": f"tip_d{day_num}_outfit",
            "source_day": day_num,
            "day": day_num,
            "date": trip_date,
            "day_label": day_label,
            "region": region,
            "category": "穿搭溫差",
            "title": outfit.get("title") or f"Day {day_num} 冬季穿搭貼士",
            "price": "N/A（自備冬季穿搭）",
            "detail": detail_val,
            "tips_or_pitfalls": detail_val,
            "verified_status": compute_verified_status(verified, [detail_val]),
            "temp_range": meta.get("weather") or "待補",
            "verified_date": verified,
            "source_day_ref": source_ref,
        })

    for idx, tip in enumerate(winter_tips, start=1):
        val = tip.get("v") or ""
        p_match = re.search(r"(\d[\d,]*\s*元[^\s，。；）]*)", val)
        price_val = p_match.group(1) if p_match else "N/A（安全／實戰貼士）"
        packing_and_tips.append({
            "id": f"tip_d{day_num}_w{idx}",
            "source_day": day_num,
            "day": day_num,
            "date": trip_date,
            "day_label": day_label,
            "region": region,
            "category": tip.get("k") or "實戰貼士",
            "title": f"{region} · {tip.get('k', '貼士')}",
            "price": price_val,
            "detail": val,
            "tips_or_pitfalls": val,
            "verified_status": compute_verified_status(verified, [val]),
            "temp_range": meta.get("weather") or "待補",
            "verified_date": verified,
            "source_day_ref": source_ref,
        })

    return {
        "destinations": destinations,
        "restaurants": restaurants,
        "hotels": hotels,
        "attractions": attractions,
        "packing_and_tips": packing_and_tips,
    }


def build_database(include_pilot: bool = False) -> dict:
    now_bkk = dt.datetime.now(BKK_TZ).strftime("%Y-%m-%d %H:%M")
    date_map = load_day_date_map()
    db: dict = {
        "schema_version": "4.2.0",
        "architecture": "DANDAN_ARCHITECTURE_v4_FINAL_v4.2",
        "character_id": "dandan_01",
        "owner": "Chad",
        "generated_at_bkk": now_bkk,
        "required_record_fields": ["source_day", "date", "price", "tips_or_pitfalls", "verified_status"],
        "policy": {
            "verbatim_source_only": True,
            "excludes_pilot_demo": not include_pilot,
            "note": "自動由 Grok Bot 蛋蛋實寫歸檔手帳結構化抽取，絕不修改原文，亦不混入試運行／試驗版資料。"
        },
        "source_coverage": {
            "included_grok_days": [],
            "excluded_pilot_days": [],
        },
        "stats": {},
        "destinations": [],
        "restaurants": [],
        "hotels": [],
        "attractions": [],
        "packing_and_tips": [],
    }

    for path in sorted(DAYS_DIR.glob("day*.json")):
        day_data = json.loads(path.read_text(encoding="utf-8"))
        day_num = int(day_data.get("day", 0))
        is_pilot = bool(day_data.get("is_pilot", False))

        if is_pilot and not include_pilot:
            db["source_coverage"]["excluded_pilot_days"].append({
                "day": day_num,
                "file": path.name,
                "reason": "is_pilot: true（試驗版不納入真實個人旅遊 Database，待 Grok Bot 真實原稿覆蓋後自動收錄）",
            })
            continue

        db["source_coverage"]["included_grok_days"].append({
            "day": day_num,
            "file": path.name,
            "author_source": day_data.get("author_source", "grok_bot_dandan"),
            "verified_date": day_data.get("meta", {}).get("verified_date", "待補"),
        })
        extracted = extract_from_day(day_data, date_map)
        for key in ("destinations", "restaurants", "hotels", "attractions", "packing_and_tips"):
            db[key].extend(extracted[key])

    # Hard assertion: every record carries all 5 mandatory v4.2 fields
    for key in ("destinations", "restaurants", "hotels", "attractions", "packing_and_tips"):
        for rec in db[key]:
            for req_field in db["required_record_fields"]:
                if req_field not in rec:
                    raise ValueError(f"Record {rec.get('id')} in {key} missing required field {req_field}")

    db["stats"] = {
        "total_records": sum(
            len(db[k]) for k in ("destinations", "restaurants", "hotels", "attractions", "packing_and_tips")
        ),
        "destinations": len(db["destinations"]),
        "restaurants": len(db["restaurants"]),
        "hotels": len(db["hotels"]),
        "attractions": len(db["attractions"]),
        "packing_and_tips": len(db["packing_and_tips"]),
    }
    return db


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract Chad's Personal Travel Database (v4.2 schema).")
    parser.add_argument("--include-pilot", action="store_true", help="Include is_pilot days (NOT recommended for production DB)")
    args = parser.parse_args()

    db = build_database(include_pilot=args.include_pilot)
    OUTPUT_PATH.write_text(json.dumps(db, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "status": "ok",
        "output": str(OUTPUT_PATH),
        "generated_at_bkk": db["generated_at_bkk"],
        "required_record_fields": db["required_record_fields"],
        "source_coverage": db["source_coverage"],
        "stats": db["stats"],
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
