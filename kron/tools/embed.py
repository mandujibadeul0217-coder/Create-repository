#!/usr/bin/env python3
"""블로그용 kron/embed.js 만들기 (index.html, solve.js를 고친 뒤 실행)

  python3 kron/tools/embed.py [블로그에 붙일 코드를 저장할 파일.txt]

블로그에는 SNIPPET 두 줄만 붙인다. embed.js가 섀도 DOM 안에 그려서 블로그 스킨과 서로 영향을 주지 않고,
판매 목록은 열 때마다 공개 주소의 data/*.json을 읽으므로 블로그 글은 고칠 필요가 없다.
"""
import json
import pathlib
import re
import sys

KRON = pathlib.Path(__file__).resolve().parents[1]
URL = "https://mandujibadeul0217-coder.github.io/Create-repository/kron/"
SNIPPET = f'''<div id="kron-calc"></div>
<script src="{URL}embed.js" charset="utf-8"></script>
'''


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
    css = swap(css, "@media (max-width:", "@container kron (max-width:")
    body = swap(body, 'src="mandu.webp"', f'src="{URL}mandu.webp"')
    app = swap(app, "document.getElementById(i)", "root.getElementById(i)")
    app = swap(app, "document.querySelectorAll(", "root.querySelectorAll(")
    app = swap(app, "window.KRON_DATA", "null")
    app = swap(app, "fetch(u,", "fetch(BASE+u,")

    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")

    code = "\n".join([
        "/* kron/tools/embed.py로 만든 파일. 직접 고치지 말 것 */",
        "(function(){",
        'var host=document.getElementById("kron-calc");if(!host||host.shadowRoot)return;',
        'var root=host.attachShadow({mode:"open"});',
        "root.innerHTML=" + dump("<style>" + css + '</style><div class="page">' + body + "</div>") + ";",
        'var BASE=((document.currentScript||{}).src||' + dump(URL) + ').replace(/[^\\/]*$/,"");',
        solve, app, "})();",
    ])
    code = re.sub(r"\n\s*\n+", "\n", code) + "\n"
    (KRON / "embed.js").write_text(code, "utf-8")
    print(f"embed.js {len(code.encode()) / 1024:.0f}KB")
    if len(sys.argv) > 1:
        pathlib.Path(sys.argv[1]).write_text(SNIPPET, "utf-8")


if __name__ == "__main__":
    main()
