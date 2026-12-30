#!/usr/bin/env python3
"""공식 홈페이지 '펄 상점 패키지 및 신규 상품 소개' 공지 → kron/data/shop.json

사용법
  python3 kron/tools/collect.py            목록 첫 페이지의 최근 공지 6개를 다시 읽어 갱신 (수정 공지 반영)
  python3 kron/tools/collect.py 16764 ...  지정한 공지 번호만

표준 라이브러리만 사용. 상품이 하나도 안 읽히면 기존 기록을 지우지 않고 오류로 끝낸다.
"""
import datetime
import html
import json
import pathlib
import re
import sys
import urllib.request

BASE = "https://www.kr.playblackdesert.com/ko-KR/News/"
OUT = pathlib.Path(__file__).resolve().parents[1] / "data" / "shop.json"
KST = datetime.timezone(datetime.timedelta(hours=9))
RECENT = 6

LIMIT = re.compile(r"^\*\s*((?:가문당|캐릭터당|주간|계정당).*?구매 가능)\s*(.*)$")
PERIOD = re.compile(r"(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일")
NUM = r"(\d[\d,]*)"
P_DISC = re.compile(rf"^(?:(\d+)%\s*▼\s*)?{NUM}\s*(?:펄)?\s*→\s*{NUM}\s*펄$")
P_ONE = re.compile(rf"^{NUM}\s*펄$")
P_LINE = re.compile(rf"^(.+?)\s+{NUM}\s*펄$")
P_LINE2 = re.compile(rf"^{NUM}\s*펄\s+(.+)$")
P_CUT = re.compile(rf"^(\d+)%\s*▼\s*(?:각\s*)?{NUM}\s*펄$")
P_CAT = re.compile(r"^(.+?)\s*(\d+)%\s*▼$")
BADGE = re.compile(r"할인$|증정$|^\d+\+\d+$|^보너스$")
QTY = re.compile(r"^(.*?)\s*(\d[\d,]*(?:\+\d+)?)\s*개$")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "ko-KR"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8", "replace")


def to_int(s):
    return int(s.replace(",", ""))


def notices():
    """공지 목록 → [(번호, 제목)] 최신순"""
    page = fetch(BASE + "Notice?boardType=5")
    found = {}
    for no, body in re.findall(r'groupContentNo=(\d+)&(?:amp;)?countryType=ko-KR"(.*?)</a>', page, re.S):
        text = html.unescape(re.sub(r"<[^>]+>", " ", body.split(">", 1)[-1]))
        if "펄 상점 패키지" in text:
            found[int(no)] = re.sub(r"\s+", " ", text).strip()
    return sorted(found.items(), reverse=True)


def lines_of(page):
    start = page.find("contents_area")
    body = page[start if start > 0 else 0:]
    body = body[body.find(">") + 1:]
    body = re.sub(r"<(script|style)\b.*?</\1>", "", body, flags=re.S)
    body = re.sub(r"</t[dh]>|<(?:br|/p|/tr|/li|/h\d|/div)\b[^>]*>", "\n", body)
    body = html.unescape(re.sub(r"<[^>]+>", "", body))
    rows = [re.sub(r"\s+", " ", x).strip() for x in body.split("\n")]
    rows = [x for x in rows if x and x != "|"]
    for i, x in enumerate(rows):
        if x.startswith("신규 모험가란?"):  # 상시 판매하는 신규·복귀 상품 안내 이후는 읽지 않음
            return rows[:i]
    return rows


def items_of(rows):
    """'이름' 다음 줄 'N개' 또는 한 줄 '이름 N개' → [[이름, 수량]]"""
    out = []
    for x in rows:
        if "획득할 수 있는 아이템" in x:  # 럭키 박스 내용물 목록은 구성품이 아님
            break
        if x in ("OR", "➕") or re.search(r"\d+ / \d+$|보기›?$|확인해 보세요|^\d+$|니다\.$|주세요\.$|^TIP$|▾$|, 데일리 스페셜 패스$|^개봉 시|^◆", x):
            continue
        if re.match(r"^\d+% 할인$", x):
            continue
        only = re.match(r"^(\d[\d,]*)\s*개$", x)
        if only and out:
            out[-1][1] = to_int(only[1])
            continue
        mile = re.match(r"^(\d[\d,]*)\s*마일리지$", x)
        if mile:
            out.append(["마일리지", to_int(mile[1])])
            continue
        m = QTY.match(x)
        if m and m[1] and not re.search(r"[-:]$", m[1]):
            out.append([m[1].strip(), sum(to_int(n) for n in m[2].split("+"))])
        else:
            out.append([x, 1])
    return out


def period_for(name, periods):
    """'가방 50/100칸 패키지 판매 기간 : …'처럼 상품별 기간이 따로 있으면 이름이 겹치는 쪽"""
    best, score = periods[-1] if periods else ("", None), 0
    for label, end in periods:
        words = [w for w in re.split(r"[\s,/]+", label) if len(w) > 1 and w not in ("패키지", "선택")]
        s = sum(w in name for w in words)
        if s > score:
            best, score = (label, end), s
    return best[1]


def split_parts(block):
    """'기본상품·선택상품·증정상품' 줄을 기준으로 구성품을 나눔 → (줄 모음, 선택 개수, 중복 가능)"""
    parts, key, pick, dup = {"기본": [], "증정": [], "선택": []}, "기본", 0, False
    for r in block:
        t = r.lstrip("◆").strip()
        if re.match(r"^(기본|증정|선택)상품", t):
            key = t[:2]
            n = re.search(r"(\d+)종 선택", t)
            pick = int(n[1]) if n else pick
            dup = dup or "중복" in t
        else:
            parts[key].append(r)
    return parts, pick, dup


def parse(page, no, title):
    rows = lines_of(page)
    y, mo, d = re.search(r"(\d{4})\.(\d{2})\.(\d{2})", title).groups()
    md = re.search(r"(\d{1,2})월\s*(\d{1,2})일", title)
    start = f"{y}-{int(md[1]):02d}-{int(md[2]):02d}" if md else f"{y}-{mo}-{d}"
    toc = [re.sub(r"^\d+\.\s*", "", x) for x in rows if re.match(r"^\d{1,2}\.\s*\S", x) and not x.endswith("%")]
    out, section, periods, prev_period = [], "", [], False
    no_coupon = [m for x in rows if "쿠폰 적용이 불가" in x for m in re.findall(r"'([^']+)'", x)]
    i = 0
    while i < len(rows):
        x = rows[i]
        if x in toc and not (i + 1 < len(rows) and LIMIT.match(rows[i + 1])):
            section, periods, prev_period = x, [], False
        if i and not prev_period and re.match(r"^(?:판매|할인) 기간|^상시 판매", x):  # 바로 윗줄이 소제목
            section = rows[i - 1]
        if "판매" in x and x.startswith("상시"):
            periods = [("", None)]
        if re.search(r"(?:판매|할인) ?기간|정기점검 전까지", x) and PERIOD.search(x) and not x.startswith("*"):
            if "수령" not in x and "교환" not in x:
                if not prev_period:
                    periods = []
                e = PERIOD.findall(x)[-1]
                periods.append((x.split(":")[0], f"{e[0]}-{int(e[1]):02d}-{int(e[2]):02d}"))
                prev_period = True
            i += 1
            continue
        prev_period = False
        m = LIMIT.match(x)
        if m and i:
            name = rows[i - 1]
            badge = rows[i - 2] if i > 1 and BADGE.search(rows[i - 2]) else ""
            j, block, price, more = i + 1, [], None, False
            while j < len(rows) and j < i + 90 and not LIMIT.match(rows[j]):
                r = rows[j]
                if r == "판매가(Acoin)" and re.match(rf"^{NUM}$", rows[j + 1]):
                    price = (None, to_int(rows[j + 1]), "Acoin", None)
                    j += 1
                    break
                a, b = P_DISC.match(r), P_ONE.match(r)
                if a:
                    price = (to_int(a[2]), to_int(a[3]), "펄", int(a[1]) if a[1] else None)
                    break
                if b:
                    price = (None, to_int(b[1]), "펄", None)
                    break
                more = more or bool(re.search(r"(?:주요 구성품|외형) 자세히 보기", r))  # 그 아래는 미리보기 설명
                if not more and not r.startswith("판매가("):
                    block.append(r)
                j += 1
            if price:
                parts, pick, dup = split_parts(block)
                item = {
                    "date": start, "no": no, "name": name, "section": section, "badge": badge,
                    "list": price[0], "price": price[1], "cur": price[2],
                    "disc": price[3] if price[3] else (round(100 * (1 - price[1] / price[0])) if price[0] else None),
                    "end": period_for(name, periods), "limit": m[1].replace(" 구매 가능", ""),
                    "items": items_of(parts["기본"]), "bonus": items_of(parts["증정"]),
                }
                if parts["선택"]:
                    item["pick"], item["options"] = pick, items_of(parts["선택"])
                    item["dup"] = dup
                need = re.search(r"(\[Step\d+\]).*구매 필요", m[2])
                if need:
                    item["need"] = need[1]
                if name in no_coupon:
                    item["noCoupon"] = True
                if "신규/복귀" in name or "신규 모험가" in name or "복귀 모험가" in name:
                    item["newbie"] = True
                out.append(item)
                i = j + 1
                continue
        # 구매 제한 줄이 없는 단품: '○○ 의상 세트 450 펄', '450 펄 ○○ 세트', 다음 줄 '20% ▼360 펄'
        a, b = P_LINE.match(x), P_LINE2.match(x)
        if section and (a or b) and "→" not in x and not re.match(r"^\d+%", x):
            name, price = (a[1], to_int(a[2])) if a else (b[2], to_int(b[1]))
            cut = P_CUT.match(rows[i + 1]) if i + 1 < len(rows) else None
            rec = {"date": start, "no": no, "name": name, "section": section, "badge": "",
                   "list": price if cut else None, "price": to_int(cut[2]) if cut else price, "cur": "펄",
                   "disc": int(cut[1]) if cut else None, "end": period_for(name, periods), "limit": "",
                   "items": [[name, 1]], "bonus": []}
            out.append(rec)
            # '방울 모자 상자 / 고글 상자 / 군밤 모자 상자 100 펄 → 각 80 펄' 묶음 표기
            k = i - 1
            while cut and "각" in rows[i + 1] and k and rows[k].endswith("상자") and not P_LINE.match(rows[k]):
                out.append({**rec, "name": rows[k], "items": [[rows[k], 1]]})
                k -= 1
        # '960 펄 → 720 펄 (가문당 1회 구매 가능) 25% ▼' 한 줄 표기
        one = re.match(rf"^{NUM} 펄 → {NUM} 펄 \((.+?) 구매 가능\) (\d+)% ▼$", x)
        if one and i:
            out.append({"date": start, "no": no, "name": rows[i - 1], "section": section, "badge": "",
                        "list": to_int(one[1]), "price": to_int(one[2]), "cur": "펄", "disc": int(one[4]),
                        "end": period_for(rows[i - 1], periods), "limit": one[3], "items": [[rows[i - 1], 1]], "bonus": []})
        # '510 펄 → 459 펄' 줄 바로 위에 이름만 있는 표기 ('#가문당 1회 #25% 할인' 줄이 끼어 있기도 함)
        cut = re.match(rf"^(?:\d+%\s*▼\s*)?{NUM} 펄 → {NUM} 펄$", x)
        if cut and i > 1 and section:
            tag = rows[i - 1] if rows[i - 1].startswith("#") else ""
            name, once = rows[i - 2] if tag else rows[i - 1], re.search(r"#((?:가문|캐릭터|계정)당 \d+회)", tag)
            old, now, block, j = to_int(cut[1]), to_int(cut[2]), [], i + 1
            while once and j + 1 < len(rows) and rows[j] != "전 클래스" and not rows[j + 1].startswith("#"):
                block.append(rows[j])
                j += 1
            parts, pick, dup = split_parts(block)
            item = {"date": start, "no": no, "name": name, "section": section, "badge": "", "list": old, "price": now,
                    "cur": "펄", "disc": round(100 * (1 - now / old)), "end": period_for(name, periods),
                    "limit": once[1] if once else "", "items": items_of(parts["기본"]) or [[name, 1]],
                    "bonus": items_of(parts["증정"])}
            if parts["선택"]:
                item["pick"], item["options"], item["dup"] = pick, items_of(parts["선택"]), dup
            out.append(item)
        c = P_CAT.match(x)
        if c and section and not re.match(r"^[\d,]+ 펄", x):
            label = c[1] if "제외" not in c[1] else f"{rows[i - 1]} ({c[1]})"
            out.append({"date": start, "no": no, "name": label, "section": section, "badge": "",
                        "list": None, "price": None, "cur": "펄", "disc": int(c[2]),
                        "end": period_for(label, periods), "limit": "", "items": [], "bonus": []})
        i += 1
    seen, uniq = set(), []
    for p in out:
        k = (p["name"], p["price"], p["limit"])
        if k not in seen:
            seen.add(k)
            uniq.append(p)
    return start, uniq


def main():
    data = json.loads(OUT.read_text("utf-8")) if OUT.exists() else {"notices": {}}
    listed = dict(notices())
    want = [int(a) for a in sys.argv[1:]] or list(listed)[:RECENT]
    before = json.dumps(data["notices"], ensure_ascii=False, sort_keys=True)
    failed = False
    for no in want:
        title = listed.get(no)
        if not title:
            print(f"{no}: 목록 첫 페이지에 없는 공지", file=sys.stderr)
            failed = True
            continue
        date, items = parse(fetch(f"{BASE}Detail?groupContentNo={no}&countryType=ko-KR"), no, title)
        if not items:
            print(f"{no}: 상품을 읽지 못함 → 기존 기록 유지", file=sys.stderr)
            failed = True
            continue
        data["notices"][str(no)] = {"title": title, "date": date, "items": items}
        print(f"{no} {date} 상품 {len(items)}개")
    data["notices"] = dict(sorted(data["notices"].items(), key=lambda kv: -int(kv[0])))
    if json.dumps(data["notices"], ensure_ascii=False, sort_keys=True) != before:
        data["updated"] = datetime.datetime.now(KST).strftime("%Y-%m-%d %H:%M")
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", "utf-8")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
