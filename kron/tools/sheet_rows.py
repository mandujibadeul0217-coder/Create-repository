#!/usr/bin/env python3
"""공지 1개를 분석 시트에 붙일 행(JSON)으로 출력

  python3 kron/tools/sheet_rows.py 16764

  log  '2026 펄상점 기록' A:M (의상·마구 부위별 단품은 시트 '수집 기준'대로 생략)
  week '주차별 요약' A:G
  eff  '상품별 크론석 효율' A:M ({r} = 행 번호로 바꿔 넣기)
"""
import json
import pathlib
import re
import sys

DATA = pathlib.Path(__file__).resolve().parents[1] / "data"
URL = "https://www.kr.playblackdesert.com/ko-KR/News/Detail?groupContentNo={}&countryType=ko-KR"
T = "'가챠 상자별 계산표'!$F$"
REF = {
    "대장장이의 공방 상자": 54, "황금빛 보화 상자": 165, "검은 진주 장식 꾸러미": 207, "진귀한 크론석 꾸러미": 246, "아우레온 꾸러미": 338,
    "신기한 모험 상자": 276, "눈부신 모험 상자": 295, "비밀스러운 보물 상자": 233, "찬란한 문양의 보물 상자": 143,
    "눈부신 별빛 꾸러미": 182, "영롱한 달빛 꾸러미": 314, "모험 지원 럭키 박스": 370, "빛나는 여정의 꾸러미": 396,
    "찬란한 보화의 함": 482, "초월의 프리미엄 강화 상자": 643, "궁극의 프리미엄 강화 상자": 658,
    "달콤한 프리미엄 강화 상자": 673, "찬란한 프리미엄 강화 상자": 686, "장인의 프리미엄 강화 상자": 713,
    "[이벤트] 프리미엄 의상 선택 상자": 3, "[이벤트] 무기, 의상 프리미엄 상자": 3, "슈다드 글로리에 무기, 의상 프리미엄 상자": 3,
}
KIND = [
    ("편의성·성장 재료", r"조련 선택|강화 단계 교환권|야영지"),
    ("카테고리 할인", r"카테고리|제외"),
    ("의상·외형", r"의상 (?:세트|선택 패키지|선택 상자$)|^트리플 .*의상|^프리미엄 .*신의 의상|기능성 의상|스포트라이트|클래식 세트|프리미엄 세트|각성 세트"),
    ("프리미엄 상자·강화", r"프리미엄 (?:강화|의상 (?:선택 상자|패키지)|패키지)|530|프레스티지|달콤한|초월|궁극|장인|명장|도인"),
    ("반려동물·메이드·요정", r"반려동물|고스피|요정|메이드"),
    ("확률형 상자·꾸러미", r"꾸러미|(?:공방|보화|문양|보물|모험|럭키).*(?:상자|박스)"),
    ("기간제 버프·패스", r"축복 패키지|밸류|패스|비전서"),
    ("편의성·성장 재료", r"가방|무게|확장|생성권|비급서|물약|기억|은총"),
    ("여정·모험 지원 패키지", r"여정|모험|시작|올인원|익스프레스|감사"),
]


def kind(p):
    if p["cur"] == "Acoin":
        return "펄 상자(현금)"
    if "100펄" in p["name"] or "53펄" in p["name"]:
        return "100펄·53펄 상점"
    for k, r in KIND:
        if re.search(r, p["name"]) or (k == "카테고리 할인" and not p["price"]):
            return k
    return "편의성·성장 재료"


def text(items, head=""):
    return ", ".join(f"{head}{n}x{q}" for n, q in items)


def worth(items, unit):
    """크론석 가치가 있는 구성품만 → (이름 나열, 수식)"""
    names, terms = [], []
    for n, q in items:
        cron = re.match(r"^크론석(?: 상자| 꾸러미)?(?: - )?\s*([\d,]+)개?$", n)
        if n == "베네실/카르키 : 신의 꾸러미":  # 의상 꾸러미 표 + 따스한 여정 150 × 40%
            terms.append(f"{q}*({T}338+60)")
        elif n in REF:
            terms.append(f"{q}*{T}{REF[n]}")
        elif n in unit:
            terms.append(f"{q}*{unit[n][0]:g}")
        elif cron:
            terms.append(f"{q}*{cron[1].replace(',', '')}")
        else:
            continue
        names.append(f"{n} {q}개")
    return ", ".join(names), "=" + "+".join(terms) if terms else 0


def main():
    no = sys.argv[1]
    v = json.loads((DATA / "shop.json").read_text("utf-8"))["notices"][no]
    unit = json.loads((DATA / "values.json").read_text("utf-8"))["unit"]
    url, log, eff = URL.format(no), [], []
    for p in v["items"]:
        if not p["limit"] and p["price"] and "세트" not in p["name"]:
            continue
        same = re.search(r"\[(\d+)\+(\d+)\]", p["name"])
        disc = p["disc"] / 100 if p["disc"] else None
        if p["list"]:
            disc = round(1 - p["price"] / p["list"], 3)
        mark = f"'{p['disc']}%" if p["disc"] else None
        if same:
            mark = f"'{same[1]}+{same[2]}"
            if same[1] == same[2]:
                disc = 0.5
        parts = [text(p["items"])] if p["items"] and p["limit"] else []
        if p.get("options"):
            parts.append(f"{p['pick']}종 선택: " + " / ".join(n for n, _ in p["options"]))
        if p["bonus"]:
            parts.append(text(p["bonus"], "증정: "))
        end = p["end"].replace("-", ".") if p["end"] else "상시"
        log.append(["'" + v["date"], kind(p), p["name"], p["list"], p["price"], p["cur"], disc if p["price"] else None, mark, end,
                    p["limit"] or None, p["section"], ", ".join(parts) or None, url])
        if p["cur"] == "펄" and p["price"] and p["limit"]:
            a, fa = worth(p["items"], unit)
            b, fb = worth(p["bonus"], unit)
            if fa or fb:
                eff.append(["'" + v["date"], p["name"], p["limit"], p["price"], a or None, fa, b or None, fb, "=F{r}+H{r}", "=I{r}/D{r}",
                            '=IF(J{r}=0,"",1000/J{r})', "=RANK(J{r},$J$2:$J$END)", url])
    best = max((r for r in log if r[6] and r[5] == "펄"), key=lambda r: r[6])
    week = ["'" + v["date"], len(log), sum(r[5] == "펄" for r in log), best[6], best[2], sum(r[5] == "Acoin" for r in log), url]
    print(json.dumps({"log": log, "week": week, "eff": eff}, ensure_ascii=False))


if __name__ == "__main__":
    main()
