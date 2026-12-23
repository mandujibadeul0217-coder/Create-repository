#!/usr/bin/env python3
"""index.html·solve.js·데이터를 한 파일로 합친 미리보기 만들기

  python3 kron/tools/preview.py 저장할파일.html
"""
import base64
import json
import pathlib
import sys

KRON = pathlib.Path(__file__).resolve().parents[1]
TAG = '<script src="solve.js"></script>'

page = (KRON / "index.html").read_text("utf-8")
if TAG not in page:
    raise SystemExit("index.html 구조가 바뀌어 합치지 못함")
data = {k: json.loads((KRON / "data" / f"{k}.json").read_text("utf-8")) for k in ("shop", "values")}
data = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")
IMG = 'src="mandu.webp"'
if IMG not in page:
    raise SystemExit("캐릭터 그림을 찾지 못함")
page = page.replace(IMG, 'src="data:image/webp;base64,' + base64.b64encode((KRON / "mandu.webp").read_bytes()).decode() + '"')
solve = (KRON / "solve.js").read_text("utf-8")
pathlib.Path(sys.argv[1]).write_text(page.replace(TAG, f"<script>{solve}</script><script>window.KRON_DATA={data}</script>"), "utf-8")
