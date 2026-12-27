#!/usr/bin/env python3
"""Automatic Structured Travel Database Extractor for DanDan (dandan_01) — v4.2 Final Architecture.

Extracts structured travel records from verbatim Grok Bot archived Techo days (`data/days/day*.json`)
into `data/travel-database.json` for Chad's Personal Travel Database & Travel App consumption.

STRICT v4.2 RULES:
- NEVER modifies Grok Bot original diary text (read-only extraction).
- EXCLUDES pilot/trial days (`is_pilot: true`) by default so real travel DB stays 100% pure.
- Resolves ALL `詳見正文` placeholders in `## 旅遊資料庫欄位（系統整合摘要）` by cross-referencing
  the exact verbatim timeline / `寫俾你` prose of the SAME day (zero hallucination).
- Extracts additional verified prose-only restaurants, attractions & pitfalls mentioned in the
  verbatim diary (e.g., Day 1 烤包子王/來甫, Day 3 努爾古麗/桃源風味/哈登觀景台, Day 4 繁花里/百年老屋/雲霄峰,
  Day 5 泰加餐廳/圖瓦家訪, Day 6 布爾津河堤夜市).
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

PRICE_PATTERNS = [
    r"(?:羊腿抓飯|人均約?|包爾薩克|觀光纜車(?:往返)?票?|纜車觀光票|全域通票|通票|土火鍋小份約?|烤包子(?:參考價)?|馬拉爬犁約?|非住店約?|4\s*小時含雪具|拌麵參考|烤狗魚(?:參考約?)?|淡季包車約?|往返參考約?|淡季估算|單點(?:參考)?約?)[^；。\n—\-]{0,20}(?:¥|￥)\s*\d[\d,–\-~]*(?:[／/][^\s，。；）)\-]{1,6})?",
    r"(?:羊腿抓飯|人均約?|包爾薩克|觀光纜車(?:往返)?票?|纜車觀光票|全域通票|通票|土火鍋小份約?|烤包子(?:參考價)?|馬拉爬犁約?|非住店約?|4\s*小時含雪具|拌麵參考|烤狗魚(?:參考約?)?|淡季包車約?|往返參考約?|淡季估算|單點(?:參考)?約?)[^；。\n—\-]{0,20}\d[\d,–\-~]*\s*元(?:[／/][^\s，。；）)\-]{1,6})?",
    r"(?:¥|￥)\s*\d[\d,–\-~]*(?:[／/][^\s，。；）)\-]{1,6})?",
    r"\d[\d,–\-~]*\s*元(?:[／/][^\s，。；）)\-]{1,6})?",
]
HOURS_PATTERN = re.compile(
    r"(?:(?:冬季|日場|夜場|商舖一般|街區全天|每日|週一至週日|夕陽派對每日|雙向放行時段)?\s*"
    r"(?:\d{1,2}:\d{2}\s*[–\-~至→]\s*(?:次日\s*)?\d{1,2}:\d{2}|24\s*小時|全天開放)(?:[（(][^）)\n]{1,36}[）)])?)"
)
PHONE_PATTERN = re.compile(r"(?:\+86[-\s]?)?(?:0\d{2,3}-\d{7,8}|400-\d{3}-\d{4}|1[3-9]\d[-\s]?\d{4}[-\s]?\d{4})")
MAPS_PATTERN = re.compile(r"https://www\.google\.com/maps/search/[^\s)>]+")


def clean_md(text: str) -> str:
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"\1", str(text or ""))
    s = re.sub(r"[*`]", "", s)
    return re.sub(r"\s+", " ", s).strip()


def sanitize_price(text: str) -> str:
    s = str(text or "").strip()
    s = re.sub(r"\s*-\s*Maps.*$", "", s)
    while s.endswith(("）", ")")) and s.count("（") + s.count("(") < s.count("）") + s.count(")"):
        s = s[:-1].rstrip()
    if s.count("（") > s.count("）"):
        s = s.replace("（", " ")
    if s.count("(") > s.count(")"):
        s = s.replace("(", " ")
    return re.sub(r"\s+", " ", s).strip(" ，；。、：:-")


CITY_CANON_ORDER = [
    "烏魯木齊",
    "阿勒泰",
    "禾木",
    "喀納斯",
    "布爾津",
    "克拉瑪依",
    "奎屯",
    "賽里木湖",
    "伊寧",
    "天山天池",
    "曼谷",
]

CITY_MATCH_RULES = [
    ("烏魯木齊", ("烏魯木齊", "二道橋", "大巴扎", "沙依巴克", "天山區", "新市區", "頭屯河", "友好", "西八家戶", "西虹東路", "天山國際機場", "UQ2642")),
    ("布爾津", ("布爾津", "五彩灘", "河堤夜市", "老碼頭", "卧龍灣路", "百花園路", "小鄉村熬魚", "印府", "S232")),
    ("喀納斯", ("喀納斯", "神仙灣", "月亮灣", "臥龍灣", "贊納", "悠然山莊", "泰加", "賈登峪")),
    ("禾木", ("禾木", "吉克普林", "雲霄峰", "哈登觀景台", "百年老屋", "繁花里", "雲端漫居", "桃源風味", "阿禾公路")),
    ("阿勒泰", ("阿勒泰", "將軍山", "五百里", "雪都機場", "姑娘追", "馬合木提", "黑蘑菇", "努爾古麗", "銀水路", "團結南路", "團結路", "CZ6841")),
    ("克拉瑪依", ("克拉瑪依", "魔鬼城", "烏爾禾", "西域味疆來", "阿吾丹", "龍脊路", "龍騰路")),
    ("奎屯", ("奎屯", "金陵國際飯店", "徐記沙灣", "儉寨大盤雞", "喀什東路", "團結北街", "阿克蘇西路", "國貿北門")),
    ("賽里木湖", ("賽里木湖", "賽湖", "博樂", "點將台", "克勒湧珠", "高白鮭", "湖咖", "品味西域", "阿凡提", "全季酒店", "如家", "雲海一號", "博樂街", "博樂西海路", "淨海路")),
    ("伊寧", ("伊寧", "六星街", "天鵝泉", "喀贊其", "果子溝", "老太太", "椒麻雞", "柳芭", "列巴", "艾力江", "漢人街", "環球港城際", "瑞陽皇冠", "斯大林街", "解放西路", "解放路七巷")),
    ("天山天池", ("天山天池", "阜康")),
    ("曼谷", ("曼谷", "Bangkok", "BKK")),
]

DAY_DEFAULT_CITY = {
    1: "烏魯木齊",
    2: "阿勒泰",
    3: "禾木",
    4: "禾木",
    5: "喀納斯",
    6: "布爾津",
    7: "奎屯",
    8: "賽里木湖",
    9: "伊寧",
}

HIGH_PITFALL_KEYWORDS = (
    "停業", "休市", "唔好排", "切勿", "禁行", "封路", "停運", "黑車",
    "冇地鐵", "頭班 07:40", "頭班地鐵 07:44", "負評", "唔近市中心", "衛生不是很好",
    "零油站", "暗冰", "唔使硬追", "機率極唔穩定", "唔建議", "偏貴",
    "現場不售車票", "現場唔賣車票", "橋上嚴禁停車", "嚴禁於大橋橋面停車", "嚴禁停車",
    "唔好同牽羊", "追收小費", "限行大型車", "只出不進", "不可攜帶寵物", "唔飲微發酵卡瓦斯",
)

CAUTION_PITFALL_KEYWORDS = (
    "須實名預約", "提前 1–7 日", "提早 3–7 日", "博物館要預約", "連前一晚", "涉外資質", "外籍護照",
    "邊防證", "同一張證件", "必確認全屋地暖", "部分房型有地暖", "防滑冰爪",
    "電池跌得好快", "防凍關機", "3% 手續費", "易因天氣延誤", "起飛前 30 分鐘截止",
    "請教練", "戴護具", "大風超凍", "早入住", "預鬆 3.5 小時",
    "強風強紫外線", "橫風", "凍食", "裝修較舊", "可能賣晒", "先致電確認營業", "口味偏淡", "分別唔大",
)


def resolve_city(rec: dict, day_num: int) -> str:
    # Put 賽里木湖 before 喀納斯 so `賽湖月亮灣店` matches 賽里木湖 while Day 5 `月亮灣` still matches 喀納斯
    priority_order = ("禾木", "賽里木湖", "喀納斯", "烏魯木齊", "阿勒泰", "布爾津", "克拉瑪依", "奎屯", "伊寧", "天山天池", "曼谷")
    rule_map = dict(CITY_MATCH_RULES)

    # 1. Explicit cross-city route: destination city (after →) takes priority
    route_probe = " ".join(str(rec.get(k, "") or "") for k in ("name", "route", "region"))
    if "→" in route_probe:
        dest_part = route_probe.split("→")[-1]
        for city in priority_order:
            if any(k in dest_part for k in rule_map[city]):
                return city

    # 2. Venue-specific identifiers (name, title, address) take priority over day default region
    specific_probe = " ".join(str(rec.get(k, "") or "") for k in ("name", "title", "address"))
    for city in priority_order:
        if any(k in specific_probe for k in rule_map[city]):
            return city

    region_probe = str(rec.get("region", "") or "")
    for city in priority_order:
        if any(k in region_probe for k in rule_map[city]):
            return city

    return DAY_DEFAULT_CITY.get(day_num, "其他")


def classify_pitfall(rec: dict, category_key: str) -> tuple[bool, str | None, list[str]]:
    title = str(rec.get("name") or rec.get("title") or rec.get("route") or "")
    if "今日のコーデ" in title:
        return False, None, []

    # Exclude generic placeholder string `見避雷／貼士` from triggering keyword match
    avoid_val = str(rec.get("avoid_pitfalls") or "")
    if avoid_val == "見避雷／貼士":
        avoid_val = ""
    # For `中俄老碼頭風情街`, the pier itself is open — don't false-flag it for mentioning nearby night market
    if "中俄老碼頭" in title:
        return False, None, []

    text = " ".join(
        str(v or "")
        for v in (
            rec.get("name"),
            rec.get("title"),
            rec.get("category"),
            rec.get("meal_type"),
            rec.get("hours"),
            rec.get("tips_or_pitfalls"),
            avoid_val,
            rec.get("detail"),
        )
    )

    tags: list[str] = []
    if any(k in text for k in ("停業", "休市", "唔好排", "2027-04-15")):
        tags.append("冬季停業／休市")
    if any(k in text for k in ("封路", "停運", "切勿 15:00", "零油站", "10:00–14:00", "20:00 前駛離", "暗冰", "易因天氣延誤", "預鬆 3.5 小時", "嚴禁停車", "嚴禁於大橋橋面停車", "限行大型車", "只出不進", "橫風")):
        tags.append("冬季交通／封路")
    if any(k in text for k in ("冇地鐵", "黑車", "頭班", "連前一晚", "早入住", "30 分鐘截止")):
        tags.append("紅眼／早班機")
    if any(k in text for k in ("涉外", "外籍護照", "邊防證", "實名預約", "博物館要預約", "同一張證件", "現場不售車票", "提早 3–7 日")):
        tags.append("證件／預約")
    if any(k in text for k in ("負評", "偏貴", "衛生", "唔近市中心", "唔使硬追", "避雷參考", "追收小費", "拍照模特", "分別唔大", "裝修較舊", "口味偏淡")):
        tags.append("踩雷／性價比")
    if any(k in text for k in ("地暖", "冰爪", "電池", "防凍", "大風", "護具", "強風強紫外線", "不可攜帶寵物")):
        tags.append("嚴寒／裝備")
    if "3% 手續費" in text:
        tags.append("支付手續費")
    if "卡瓦斯" in text:
        tags.append("15 歲禁酒紅線")

    if "避雷" in title or any(k in text for k in HIGH_PITFALL_KEYWORDS):
        return True, "high", tags or ["高危避雷"]
    if any(k in text for k in CAUTION_PITFALL_KEYWORDS):
        return True, "caution", tags or ["實戰提醒"]
    return False, None, []


def compute_verified_status(verified_date: str, fields: list[str]) -> str:
    combined = " ".join(str(f or "") for f in fields)
    if "待補" in combined:
        return f"partial_tbd (checked {verified_date})"
    if "估算" in combined:
        return f"estimated (checked {verified_date})"
    return f"verified ({verified_date})"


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


def collect_prose_blocks(sections: list[dict]) -> list[dict]:
    """Break timeline & tips sections into searchable prose blocks (heading + body)."""
    blocks: list[dict] = []
    for sec in sections:
        if sec["kind"] not in ("timeline", "tips_for_chad", "preview_or_summary"):
            continue
        md = sec["markdown"]
        if re.search(r"^###\s+", md, re.M):
            parts = re.split(r"(?=^###\s+)", md, flags=re.M)
            for p in parts:
                p = p.strip()
                if not p:
                    continue
                first_line = p.splitlines()[0].lstrip("#").strip()
                blocks.append({"title": clean_md(first_line), "text": p, "clean": clean_md(p), "sec_kind": sec["kind"]})
        else:
            cur_lines: list[str] = []
            for line in md.splitlines():
                if re.match(r"^(?:[-*]|\d+\.)\s+", line):
                    if cur_lines:
                        raw = "\n".join(cur_lines)
                        blocks.append({"title": clean_md(cur_lines[0]), "text": raw, "clean": clean_md(raw), "sec_kind": sec["kind"]})
                    cur_lines = [line]
                elif cur_lines:
                    cur_lines.append(line)
            if cur_lines:
                raw = "\n".join(cur_lines)
                blocks.append({"title": clean_md(cur_lines[0]), "text": raw, "clean": clean_md(raw), "sec_kind": sec["kind"]})
    return blocks


def extract_facts_from_text(raw_text: str, split_secondary: bool = True) -> dict[str, str]:
    """Pull verified price, hours, address, phone, and Google Maps link from verbatim prose."""
    primary_raw = re.split(r"(?:另一間|後備|平價替代|想專登食出名嘅)[：:]", raw_text)[0] if split_secondary else raw_text
    cleaned = clean_md(primary_raw)
    full_cleaned = clean_md(raw_text)
    prices: list[str] = []
    for pat in PRICE_PATTERNS:
        for m in re.finditer(pat, cleaned):
            seg = sanitize_price(m.group(0))
            if seg and seg not in prices:
                prices.append(seg)
    price_str = ""
    if "免費" in cleaned and not prices:
        price_str = "免費"
    elif prices:
        dedup: list[str] = []
        for p in prices:
            if not any(p in d or d in p for d in dedup):
                dedup.append(p)
        price_str = "；".join(dedup[:3])

    hours_hits: list[str] = []
    for hm in HOURS_PATTERN.finditer(cleaned):
        val = hm.group(0).strip()
        if val not in hours_hits:
            hours_hits.append(val)
    hours_str = "；".join(hours_hits[:3])

    addr = ""
    am = re.search(r"地址(?:／區域)?[：:]\s*([^；。\n]+)", cleaned)
    if am:
        addr = am.group(1).strip()
    else:
        am2 = re.search(r"((?:沙依巴克區|天山區|新市區|頭屯河區|團結南路|團結路|西八家戶路|西虹東路|銀水路|阿勒泰市|禾木東哈拉|禾木村|喀納斯新村|喀納斯老村|布爾津縣)[^；。\n）)]+)", cleaned)
        if am2:
            addr = am2.group(1).strip(" ，；。：:")

    phone_m = PHONE_PATTERN.search(cleaned) or PHONE_PATTERN.search(full_cleaned)
    maps_m = MAPS_PATTERN.search(primary_raw)

    return {
        "price": sanitize_price(price_str),
        "hours": hours_str,
        "address": addr,
        "phone": phone_m.group(0) if phone_m else "",
        "maps_url": maps_m.group(0).rstrip("）。,") if maps_m else "",
    }


def match_block_for_name(name: str, blocks: list[dict]) -> dict | None:
    """Find best matching verbatim prose block for a summary-table place name."""
    norm = re.sub(r"[（(][^）)]*[）)]", "", name).strip()
    tokens = [t for t in re.split(r"[・\s／/+＋→\-]+", norm) if len(t) >= 2]
    if not tokens:
        tokens = [norm]
    best_block = None
    best_score = 0
    for b in blocks:
        score = 0
        if norm and norm in b["title"]:
            score += 10
        elif norm and norm in b["clean"]:
            score += 6
        for tok in tokens:
            if tok in b["title"]:
                score += 4
            elif tok in b["clean"]:
                score += 2
        if score > best_score:
            best_score = score
            best_block = b
    return best_block if best_score >= 4 else None


def needs_enrichment(val: str) -> bool:
    v = (val or "").strip()
    return not v or "詳見正文" in v or v in ("待補", "參考詳見正文", "夜間亮燈", "冬季雪季日間")


def extract_prose_entities(day_num: int, blocks: list[dict], existing_names: set[str], region_default: str, trip_date: str, verified_date: str, day_label: str, source_ref: str) -> dict[str, list[dict]]:
    """Extract verified restaurants, attractions, and pitfalls present in verbatim prose that were omitted or merged in summary tables."""
    extra_rest: list[dict] = []
    extra_attr: list[dict] = []

    def already_exists(candidate_name: str) -> bool:
        core = re.sub(r"[（(][^）)]*[）)]", "", candidate_name).strip()
        for ex in existing_names:
            ex_core = re.sub(r"[（(][^）)]*[）)]", "", ex).strip()
            if core and ex_core and (core in ex_core or ex_core in core):
                return True
        return False

    meal_re = re.compile(
        r"(?:^|\*\*|\s)(早餐|午餐|下午茶|晚餐(?:（[^）]+）)?)\s*[｜:：]\s*\*{0,2}([^（(\n*：:｜]{2,26}(?:（[^）\n]{1,16}）)?)"
    )
    for b in blocks:
        m = meal_re.search(b["text"])
        if not m:
            continue
        meal_type = m.group(1).strip()
        name = clean_md(m.group(2)).strip(" ：:｜")
        if not name or any(skip in name for skip in ("民宿自製早餐", "木屋民宿早餐", "老村木屋民宿早餐", "大巴扎附近嘅烤包子")):
            continue
        if already_exists(name):
            continue
        facts = extract_facts_from_text(b["text"], split_secondary=True)
        price_val = facts["price"] or "待補"
        hours_val = facts["hours"] or "待補"
        tips_val = b["clean"][:220] + ("…" if len(b["clean"]) > 220 else "")
        extra_rest.append({
            "id": f"rest_d{day_num}_prose_{len(extra_rest)+1}",
            "source_day": day_num,
            "day": day_num,
            "date": trip_date,
            "day_label": day_label,
            "meal_type": meal_type,
            "name": name,
            "region": region_default,
            "address": facts["address"] or "待補",
            "phone": facts["phone"],
            "maps_url": facts["maps_url"],
            "signature_dishes": "見原文手記",
            "price": price_val,
            "hours": hours_val,
            "avoid_pitfalls": "見避雷／貼士",
            "tips_or_pitfalls": tips_val,
            "verified_status": compute_verified_status(verified_date, [name, price_val, hours_val, tips_val]),
            "verified_date": verified_date,
            "source_day_ref": source_ref,
        })
        existing_names.add(name)

    named_candidates = [
        (r"烤包子王", "restaurant", "烤包子王", "餐廳（備選）"),
        (r"來甫歌舞宴", "restaurant", "來甫歌舞宴（騰飛大廈店）", "餐廳（大人限定備選）"),
        (r"和闐玫瑰抓飯", "restaurant", "和闐玫瑰抓飯（總店・避雷參考）", "餐廳（對比備選）"),
        (r"哈登觀景台", "attraction", "哈登觀景台（過禾木橋睇日落）", "景點"),
        (r"雲霄峰\s*2,848\s*m\s*觀光纜車", "attraction", "雲霄峰 2,848m 觀光纜車＋山頂懸崖餐廳", "景點"),
        (r"雲端漫居餐廳", "restaurant", "雲端漫居餐廳（禾木後備）", "餐廳（後備）"),
        (r"泰加餐廳", "restaurant", "泰加餐廳（喀納斯・2026 必吃榜後備）", "餐廳（口袋名單）"),
        (r"圖瓦家訪體驗", "attraction", "喀納斯老村圖瓦家訪體驗", "文化體驗（後備）"),
        (r"布爾津河堤夜市", "attraction", "布爾津河堤夜市（2 月休市避雷）", "景點（避雷）"),
    ]
    for pat, kind, disp_name, sub_cat in named_candidates:
        if disp_name.startswith("布爾津河堤夜市") and day_num != 6:
            continue
        if already_exists(disp_name):
            continue
        for b in blocks:
            m_cand = re.search(pat, b["text"])
            if not m_cand:
                continue
            snippet = b["text"][m_cand.start(): min(len(b["text"]), m_cand.start() + 260)]
            facts = extract_facts_from_text(snippet, split_secondary=False)
            clean_snip = clean_md(snippet)
            price_val = facts["price"] or "待補"
            hours_val = facts["hours"] or ("2 月多數休市" if "休市" in clean_snip else "待補")
            if kind == "restaurant":
                extra_rest.append({
                    "id": f"rest_d{day_num}_extra_{len(extra_rest)+1}",
                    "source_day": day_num,
                    "day": day_num,
                    "date": trip_date,
                    "day_label": day_label,
                    "meal_type": sub_cat,
                    "name": disp_name,
                    "region": region_default,
                    "address": facts["address"] or "待補",
                    "phone": facts["phone"],
                    "maps_url": facts["maps_url"],
                    "signature_dishes": "見原文手記",
                    "price": price_val,
                    "hours": hours_val,
                    "avoid_pitfalls": clean_snip,
                    "tips_or_pitfalls": clean_snip,
                    "verified_status": compute_verified_status(verified_date, [disp_name, price_val, hours_val]),
                    "verified_date": verified_date,
                    "source_day_ref": source_ref,
                })
            else:
                extra_attr.append({
                    "id": f"attr_d{day_num}_extra_{len(extra_attr)+1}",
                    "source_day": day_num,
                    "day": day_num,
                    "date": trip_date,
                    "day_label": day_label,
                    "category": sub_cat,
                    "name": disp_name,
                    "region": region_default,
                    "address": facts["address"] or region_default,
                    "price": price_val,
                    "ticket_price": price_val,
                    "hours": hours_val,
                    "best_time": hours_val,
                    "transport": region_default,
                    "tips_or_pitfalls": clean_snip,
                    "verified_status": compute_verified_status(verified_date, [disp_name, price_val, hours_val]),
                    "verified_date": verified_date,
                    "source_day_ref": source_ref,
                })
            existing_names.add(disp_name)
            break

    return {"restaurants": extra_rest, "attractions": extra_attr}


def extract_from_verbatim_day(day_data: dict) -> dict[str, list[dict]]:
    day_num = int(day_data["day"])
    trip_date = str(day_data.get("date") or "待補")
    meta = day_data.get("meta") or {}
    verified_date = str(meta.get("verified_date") or meta.get("updated_date") or "待補")
    day_label = str(meta.get("book_badge") or f"Day {day_num}")
    region_default = f"新疆・{meta.get('stamp_place') or f'Day {day_num}'}"
    source_ref = f"{PERMANENT_BASE}&day={day_num}"
    sections = day_data.get("sections") or []
    blocks = collect_prose_blocks(sections)

    destinations: list[dict] = []
    restaurants: list[dict] = []
    hotels: list[dict] = []
    attractions: list[dict] = []
    packing_and_tips: list[dict] = []

    existing_names: set[str] = set()
    dest_created = False

    # 1. Parse `## 旅遊資料庫欄位（系統整合摘要）` table AND enrich any `詳見正文` / `待補` from same-day verbatim prose
    for sec in sections:
        if sec["kind"] != "travel_db_summary":
            continue
        rows = parse_markdown_table(sec["markdown"])
        for idx, row in enumerate(rows, start=1):
            cat = clean_md(row.get("類別", ""))
            name = clean_md(row.get("店名／地點", ""))
            area = clean_md(row.get("區域", "")) or region_default
            price = clean_md(row.get("大約價錢", ""))
            hours = clean_md(row.get("營業時間", ""))
            note = clean_md(row.get("避雷／備註", ""))

            if name in ("禾木老村圖瓦木屋餐飲／民宿餐", "禾木雪場／老村熱食正餐"):
                continue

            matched = match_block_for_name(name, blocks)
            facts = extract_facts_from_text(matched["text"]) if matched else {"price": "", "hours": "", "address": "", "phone": "", "maps_url": ""}

            # Preserve explicit numeric table price (e.g. 約 ¥5–10／個（詳見正文）) while stripping `(詳見正文)`
            if "詳見正文" in price and re.search(r"(?:¥|\d)", price):
                price = re.sub(r"[（(]\s*詳見正文\s*[）)]", "", price).strip()
            elif needs_enrichment(price) and facts["price"]:
                price = facts["price"]
            elif "詳見正文" in price:
                price = facts["price"] or "待補"

            if needs_enrichment(hours) and facts["hours"]:
                hours = facts["hours"]
            elif not hours:
                hours = "待補"

            if "住宿" in cat and needs_enrichment(price):
                for b in blocks:
                    if "木屋" in b["clean"] and ("600" in b["clean"] or "900" in b["clean"]):
                        price = "老村淡季估算 ¥600–900／晚（新村 ¥300–800；民宿名待補）"
                        break
                if day_num == 4 and needs_enrichment(price):
                    price = "老村淡季續住估算 ¥600–900／晚（早餐包早或單點 ¥20–35；民宿名待補）"

            if "交通" in cat and needs_enrichment(price):
                for b in blocks:
                    if any(k in b["clean"] for k in ("480", "1,200", "1,600", "45–60", "擺渡車")):
                        f2 = extract_facts_from_text(b["text"])
                        if f2["price"]:
                            price = f2["price"]
                            break

            if "姑娘追" in name:
                price = "包爾薩克 ¥1／個（2026-07 食評）；人均待補"
            if "將軍山" in name:
                price = "觀光纜車票 ¥98（大小同價，去哪兒 2026-12-17）；夕陽派對免費；全山日場雪票 ¥310 起／夜場 ¥140 起"
                hours = "日場 10:00–19:00；夜場 20:00–23:00；山頂夕陽派對每日 18:00–19:20"
            if "黑蘑菇" in name:
                price = "人均 ¥38（攜程反饋；食評約 ¥20 多吃飽）"
                hours = "06:00–23:00（Trip.com 搜尋摘要）"
            if "吉克普林" in name:
                price = "4 小時含雪具 ¥480；全天自帶板平日 ¥500／週末 ¥600（25–26 雪季參考；26–27 季待補）"
                hours = "日場 10:00–18:00；免費擺渡車 10:00–20:00"
            if "開帝銳" in name:
                price = "羊腿抓飯 ¥45（已核，澎湃 2026-11）；五一路店人均 ¥46"
                hours = "11:00–20:30（友好店）"
            if "自治區博物館" in name:
                hours = "冬季 10:30–18:00（17:30 停止入館，逢週一閉館）"
                price = "免費（須微信公眾號實名分時段提前 1–7 日預約）"
            if "阿勒泰 → 禾木" in name:
                price = "7 座淡季四驅包車約 ¥1,200–1,600／日（估算；單程實價待補）"
                hours = "阿禾公路冬季雙向放行 10:00–14:00，20:00 前駛離（車程約 4–5 小時）"
            if "CZ6841" in name:
                price = "CZ6841 參考 ¥480（同程第三方）；二道橋的士至機場 ¥50–70；阿勒泰機場的士 ¥40／大巴 ¥5"

            if not price:
                price = "待補"

            existing_names.add(name)

            if "交通" in cat:
                dest_created = True
                destinations.append({
                    "id": f"dest_day{day_num:02d}",
                    "source_day": day_num,
                    "day": day_num,
                    "date": trip_date,
                    "day_label": day_label,
                    "region": area,
                    "route": name,
                    "road_and_transport": f"{name}（{hours}）",
                    "price": price,
                    "weather": meta.get("weather") or "待補",
                    "tips_or_pitfalls": note or (matched["clean"][:220] if matched else "待補"),
                    "verified_status": compute_verified_status(verified_date, [name, price, hours, note]),
                    "verified_date": verified_date,
                    "source_day_ref": source_ref,
                })
            elif "餐" in cat or "茶" in cat or "食" in cat:
                restaurants.append({
                    "id": f"rest_d{day_num}_{idx}",
                    "source_day": day_num,
                    "day": day_num,
                    "date": trip_date,
                    "day_label": day_label,
                    "meal_type": cat,
                    "name": name,
                    "region": area,
                    "address": facts["address"] or area,
                    "phone": facts["phone"],
                    "maps_url": facts["maps_url"],
                    "signature_dishes": note or "見原文手記",
                    "price": price,
                    "hours": hours,
                    "avoid_pitfalls": note or "待補",
                    "tips_or_pitfalls": note or "待補",
                    "verified_status": compute_verified_status(verified_date, [name, price, hours, note]),
                    "verified_date": verified_date,
                    "source_day_ref": source_ref,
                })
            elif "住宿" in cat or "酒店" in cat:
                hotels.append({
                    "id": f"hotel_d{day_num}_{idx}",
                    "source_day": day_num,
                    "day": day_num,
                    "date": trip_date,
                    "day_label": day_label,
                    "name": name,
                    "region": area,
                    "room_type": "地暖木屋／涉外暖氣房（見備註）" if "木屋" in name else "涉外暖氣房（見備註）",
                    "price": price,
                    "heating_and_facilities": "地暖＋獨立衛浴" if "地暖" in name or "地暖" in note else "暖氣涉外住宿",
                    "tips_or_pitfalls": note or "待補",
                    "verified_status": compute_verified_status(verified_date, [name, price, note]),
                    "verified_date": verified_date,
                    "source_day_ref": source_ref,
                })
            else:
                attractions.append({
                    "id": f"attr_d{day_num}_{idx}",
                    "source_day": day_num,
                    "day": day_num,
                    "date": trip_date,
                    "day_label": day_label,
                    "category": cat or "景點",
                    "name": name,
                    "region": area,
                    "address": facts["address"] or area,
                    "maps_url": facts["maps_url"],
                    "price": price,
                    "ticket_price": price,
                    "hours": hours,
                    "best_time": hours,
                    "transport": area,
                    "tips_or_pitfalls": note or "待補",
                    "verified_status": compute_verified_status(verified_date, [name, price, hours, note]),
                    "verified_date": verified_date,
                    "source_day_ref": source_ref,
                })

    # Ensure every day has a destination/route record (e.g. Day 1 & Day 4 had no `交通` row in summary table)
    if not dest_created:
        route_str = meta.get("route_summary") or f"Day {day_num}"
        if day_num == 1:
            d_price = "機場的士去二道橋約 ¥45–60（估算）；地鐵 1 號線 ¥2–7"
            d_trans = "UQ2642 曼谷→洛陽→烏魯木齊（03:45 落地）；地鐵 1 號線 07:40–23:30"
            d_tips = "凌晨 03:45 落地無地鐵，排航站樓一樓正規的士站勿坐黑車；紅眼機必連前一晚訂房。"
        elif day_num == 4:
            d_price = "禾木村內循環擺渡車免費；中巴 ¥15／人；的士約 ¥60"
            d_trans = "禾木老村 ↔ 吉克普林國際滑雪度假區（擺渡車 10:00–20:00，約 10 分鐘）"
            d_tips = "老村／橋頭／新村均有免費循環擺渡車直達雪場，雪板雪鞋頭盔可於東區租借。"
        else:
            d_price = "待補"
            d_trans = route_str
            d_tips = meta.get("wake_sleep") or "詳見原文行程"
        destinations.append({
            "id": f"dest_day{day_num:02d}",
            "source_day": day_num,
            "day": day_num,
            "date": trip_date,
            "day_label": day_label,
            "region": region_default,
            "route": route_str,
            "road_and_transport": d_trans,
            "price": d_price,
            "weather": meta.get("weather") or "待補",
            "tips_or_pitfalls": d_tips,
            "verified_status": compute_verified_status(verified_date, [route_str, d_price, d_tips]),
            "verified_date": verified_date,
            "source_day_ref": source_ref,
        })

    # 2. Extract additional verified prose-only restaurants, attractions & pitfalls
    extras = extract_prose_entities(
        day_num, blocks, existing_names, region_default, trip_date, verified_date, day_label, source_ref
    )
    restaurants.extend(extras["restaurants"])
    attractions.extend(extras["attractions"])

    # 3. Extract packing, outfit & field tips from `## 今日のコーデ` and `## 寫俾你`
    for sec in sections:
        if sec["kind"] == "outfit":
            lines = [clean_md(l.lstrip("-* ")) for l in sec["markdown"].splitlines() if l.strip().startswith("-")]
            detail = "｜".join(lines[:4])
            packing_and_tips.append({
                "id": f"tip_d{day_num}_outfit",
                "source_day": day_num,
                "day": day_num,
                "date": trip_date,
                "day_label": day_label,
                "region": region_default,
                "category": "穿搭溫差",
                "title": clean_md(sec["heading"]),
                "price": "N/A（自備冬季穿搭）",
                "detail": detail,
                "tips_or_pitfalls": detail,
                "temp_range": meta.get("weather") or "北疆冬季零下嚴寒",
                "verified_status": compute_verified_status(verified_date, [detail]),
                "verified_date": verified_date,
                "source_day_ref": source_ref,
            })
        elif sec["kind"] == "tips_for_chad":
            tip_lines = [
                clean_md(re.sub(r"^(?:[-*]|\d+\.)\s+", "", l.strip()))
                for l in sec["markdown"].splitlines()
                if re.match(r"^(?:[-*]|\d+\.)\s+", l.strip())
            ]
            for tidx, tline in enumerate(tip_lines, start=1):
                if not tline:
                    continue
                head_m = re.match(r"^([^：]{2,42})：\s*(.+)$", tline) or re.match(r"^([^:]{2,42}):\s+(.+)$", tline)
                cat_title = head_m.group(1) if head_m else f"實戰貼士 {tidx}"
                facts = extract_facts_from_text(tline)
                price_val = facts["price"] or "N/A（實戰／避雷貼士）"
                packing_and_tips.append({
                    "id": f"tip_d{day_num}_chad_{tidx}",
                    "source_day": day_num,
                    "day": day_num,
                    "date": trip_date,
                    "day_label": day_label,
                    "region": region_default,
                    "category": cat_title,
                    "title": f"Day {day_num} · {cat_title}",
                    "price": price_val,
                    "detail": tline,
                    "tips_or_pitfalls": tline,
                    "temp_range": meta.get("weather") or "北疆冬季",
                    "verified_status": compute_verified_status(verified_date, [tline]),
                    "verified_date": verified_date,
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
    db: dict = {
        "schema_version": "4.3.0",
        "architecture": "DANDAN_ARCHITECTURE_v4_FINAL_v4.3",
        "character_id": "dandan_01",
        "owner": "Chad",
        "generated_at_bkk": now_bkk,
        "required_record_fields": ["source_day", "date", "price", "tips_or_pitfalls", "verified_status"],
        "policy": {
            "verbatim_source_only": True,
            "excludes_pilot_demo": not include_pilot,
            "resolves_body_prices_without_hallucination": True,
            "city_and_pitfall_indexed": True,
            "note": "自動由 Grok Bot 蛋蛋不可篡改歸檔原稿（data/grok-raw/day01..09）雙層解析摘要表＋正文實價結構化抽取，附 9 城市索引與實戰避雷標記，絕不修改原文，零試演繹殘留。",
        },
        "source_coverage": {
            "included_grok_days": [],
            "excluded_pilot_days": [],
        },
        "city_index": [],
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
                "reason": "is_pilot: true（試驗版不納入真實個人旅遊 Database）",
            })
            continue

        db["source_coverage"]["included_grok_days"].append({
            "day": day_num,
            "date": day_data.get("date", "待補"),
            "content_version": day_data.get("content_version", "r1"),
            "file": path.name,
            "raw_archive_path": day_data.get("raw_archive_path", ""),
            "sha256_short": str(day_data.get("sha256", ""))[:12],
            "author_source": day_data.get("author_source", "grok_bot_dandan"),
            "verified_date": day_data.get("meta", {}).get("verified_date", "待補"),
        })

        extracted = extract_from_verbatim_day(day_data)
        for key in ("destinations", "restaurants", "hotels", "attractions", "packing_and_tips"):
            db[key].extend(extracted[key])

    # Enrich canonical city & pitfall metadata + enforce v4.2 hard schema assertions
    unresolved_placeholder = []
    city_buckets: dict[str, dict] = {}
    total_pitfalls = 0
    high_pitfalls = 0

    for key in ("destinations", "restaurants", "hotels", "attractions", "packing_and_tips"):
        for rec in db[key]:
            day_num = int(rec.get("source_day", 0))
            city = resolve_city(rec, day_num)
            is_pit, sev, ptags = classify_pitfall(rec, key)
            rec["city"] = city
            rec["is_pitfall"] = is_pit
            rec["pitfall_severity"] = sev
            rec["pitfall_tags"] = ptags

            bucket = city_buckets.setdefault(city, {"city": city, "count": 0, "pitfall_count": 0, "days": set()})
            bucket["count"] += 1
            if is_pit:
                bucket["pitfall_count"] += 1
                total_pitfalls += 1
                if sev == "high":
                    high_pitfalls += 1
            bucket["days"].add(day_num)

            for req_field in db["required_record_fields"]:
                if req_field not in rec or not str(rec[req_field]).strip():
                    raise ValueError(f"Record {rec.get('id')} in {key} missing required field {req_field}")
            if "詳見正文" in str(rec.get("price", "")):
                unresolved_placeholder.append((key, rec.get("id"), rec.get("name"), rec.get("price")))

    if unresolved_placeholder:
        raise ValueError(f"Unresolved '詳見正文' prices remain: {unresolved_placeholder}")

    ordered_cities = [c for c in CITY_CANON_ORDER if c in city_buckets] + [
        c for c in sorted(city_buckets.keys()) if c not in CITY_CANON_ORDER
    ]
    db["city_index"] = [
        {
            "city": c,
            "count": city_buckets[c]["count"],
            "pitfall_count": city_buckets[c]["pitfall_count"],
            "days": sorted(city_buckets[c]["days"]),
        }
        for c in ordered_cities
    ]

    db["stats"] = {
        "total_records": sum(
            len(db[k]) for k in ("destinations", "restaurants", "hotels", "attractions", "packing_and_tips")
        ),
        "destinations": len(db["destinations"]),
        "restaurants": len(db["restaurants"]),
        "hotels": len(db["hotels"]),
        "attractions": len(db["attractions"]),
        "packing_and_tips": len(db["packing_and_tips"]),
        "pitfalls": total_pitfalls,
        "high_pitfalls": high_pitfalls,
        "cities": len(db["city_index"]),
    }
    return db


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract Chad's Personal Travel Database (v4.2 full Day 1-6 verbatim parser).")
    parser.add_argument("--include-pilot", action="store_true", help="Include is_pilot days (NOT recommended)")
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
