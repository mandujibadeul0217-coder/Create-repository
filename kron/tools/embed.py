#!/usr/bin/env python3
"""블로그 HTML 모드에 붙여 넣을 한 덩어리 코드 만들기

  python3 kron/tools/embed.py 저장할파일.txt

섀도 DOM 안에 그려서 블로그 스킨과 서로 영향을 주지 않는다. 판매 목록은 만든 시점 그대로 들어간다.
"""
import json
import pathlib
import re
import sys

KRON = pathlib.Path(__file__).resolve().parents[1]
WEEKS = 4  # 용량을 줄이려고 최근 공지만 넣음


def swap(text, old, new):
    if old not in text:
        raise SystemExit(f"index.html 구조가 바뀌어 변환 실패: {old}")
    return text.replace(old, new)


def main():
    page = (KRON / "index.html").read_text("utf-8")
    css = re.search(r"<style>(.*?)</style>", page, re.S)[1]
    body = re.search(r"<body>(.*?)<script", page, re.S)[1]
    app = re.findall(r"<script>(.*?)</script>", page, re.S)[-1]
    solve = re.sub(r"(?m)(^|\s)// (.*)$", r"\1/* \2 */", (KRON / "solve.js").read_text("utf-8"))

    css = swap(css, ":root{", ":host{all:initial;display:block;container:kron / inline-size;")
    css = swap(css, "\nbody{margin:0;", "\n.page{")
    css = swap(css, "@media (max-width:860px)", "@container kron (max-width:860px)")
    app = swap(app, "document.getElementById(i)", "root.getElementById(i)")
    app = swap(app, "document.querySelectorAll(", "root.querySelectorAll(")
    app = swap(app, "window.KRON_DATA", "DATA")

    shop = json.loads((KRON / "data" / "shop.json").read_text("utf-8"))
    keep = sorted(shop["notices"], key=int, reverse=True)[:WEEKS]
    shop["notices"] = {k: shop["notices"][k] for k in keep}
    values = json.loads((KRON / "data" / "values.json").read_text("utf-8"))
    values["zero"] = []
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")

    code = "\n".join([
        '<div id="kron-calc"></div>',
        "<script>",
        "(function(){",
        'var host=document.getElementById("kron-calc");if(!host||host.shadowRoot)return;',
        'var root=host.attachShadow({mode:"open"});',
        "root.innerHTML=" + dump("<style>" + css + '</style><div class="page">' + body + "</div>") + ";",
        "var DATA=" + dump({"shop": shop, "values": values}) + ";",
        solve, app, "})();", "</script>",
    ])
    code = re.sub(r"\n\s*\n+", "\n", code) + "\n"
    pathlib.Path(sys.argv[1]).write_text(code, "utf-8")
    print(f"{sys.argv[1]} {len(code.encode()) / 1024:.0f}KB")


if __name__ == "__main__":
    main()
