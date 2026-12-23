#!/usr/bin/env python3
"""shop.json 구성품 중 values.json에 없는 이름을 찾아 알려줌 (새 상자가 나왔는지 확인용)

  python3 kron/tools/check.py          모르는 이름 출력, 있으면 종료 코드 1
  python3 kron/tools/check.py --zero   출력한 이름을 모두 '크론석 0'으로 등록
"""
import json
import pathlib
import re
import sys

DATA = pathlib.Path(__file__).resolve().parents[1] / "data"
CRON = re.compile(r"^크론석(?: 상자| 꾸러미)?(?: - )?\s*[\d,]*개?$")
SKIP = re.compile(r"^펄 상자 - |^마일리지$|쿠폰$")


def main():
    shop = json.loads((DATA / "shop.json").read_text("utf-8"))
    values = json.loads((DATA / "values.json").read_text("utf-8"))
    known = set(values["unit"]) | set(values["zero"])
    new = {}
    for v in shop["notices"].values():
        for p in v["items"]:
            for key in ("items", "bonus", "options"):
                for name, _ in p.get(key, []):
                    if p["limit"] and name not in known and not CRON.match(name) and not SKIP.search(name):
                        new.setdefault(name, f"{v['date']} {p['name']}")
    for name, where in sorted(new.items()):
        print(f"{name}\t({where})")
    if new and "--zero" in sys.argv:
        values["zero"] = sorted(set(values["zero"]) | set(new))
        (DATA / "values.json").write_text(json.dumps(values, ensure_ascii=False, indent=1) + "\n", "utf-8")
        return 0
    return 1 if new else 0


if __name__ == "__main__":
    sys.exit(main())
