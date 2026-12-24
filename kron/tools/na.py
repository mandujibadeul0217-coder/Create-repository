#!/usr/bin/env python3
"""북미·유럽(영어) 페이지 kron/na/index.html 만들기 (index.html을 고친 뒤 실행)

  python3 kron/tools/na.py [한 파일 미리보기.html]

화면과 계산은 한국판 그대로 쓰고 글자와 돈 단위만 바꾼다. 문구를 못 찾으면 멈추므로 index.html과 어긋나지 않는다.
데이터는 data/shop_na.json. 북미 홈페이지는 자동 접속을 막아 PC 브라우저로 공지를 읽고 손으로 옮긴다.
현금은 1달러 = 1,000으로 적는다(10달러 = 10,000). 크론석이 나오는 아이템은 한국 이름으로 적어 values.json 값을 같이 쓰고,
names에 영어 이름을 둔다.
"""
import base64
import json
import pathlib
import re
import sys

KRON = pathlib.Path(__file__).resolve().parents[1]

SWAPS = [
    ('<html lang="ko">', '<html lang="en">'),
    ("만두집아들의 크론석 최대효율 계산기</title>", "Cron Stone Max Efficiency Calculator (NA/EU)</title>"),
    ('<h1><span><em>만두집아들</em>의</span> 크론석 최대효율 계산기</h1>', '<h1>Cron Stone Max Efficiency Calculator <em>NA/EU</em></h1>'),
    ("학사모를 쓴 만두와 고양이, 흑정령", "A dumpling, a cat and a Black Spirit in graduation caps"),
    ("word-break:keep-all;", ""),
    ('Create-repository/kron/na/" target="_blank" rel="noopener">북미·유럽</a>', 'Create-repository/kron/">KR Server</a>'),
    (re.compile(r'<a href="[^"]*"[^>]*>스펙업 가이드</a>'), ""),
    ("</style>", "td:nth-child(7){white-space:nowrap}\n</style>"),
    ("만두집아들 유튜브", "Mandujibadeul YouTube"),
    ("<h2>현질할 금액</h2>", "<h2>How much do you want to spend?</h2>"),
    ('<input id="won" inputmode="numeric" aria-label="현질할 금액(원)"><span>원</span>', '<span>$</span><input id="won" inputmode="numeric" aria-label="Amount to spend (USD)">'),
    ("가진 펄</span>", "Pearls you have</span>"),
    ("가진 의상 쿠폰 50%", "50% outfit coupons"),
    ("매일 접속 가능 <span class=\"dim\">(크론석의 축복)</span>", "I can log in every day"),
    ("신규·복귀 모험가", "New / returning adventurer"),
    ("이미 산 상품은 구매 목록에서 체크하면 빼고 다시 계산합니다. 목록에 없는 상품은 아래 표에 산 횟수를 적으면 됩니다.", "Already bought something? Check it in the list and it will be left out and recalculated. For products not in the list, enter how many you bought in the table below."),
    ("<h2>금액을 줄이면</h2>", "<h2>If you spend less</h2>"),
    ("<h2>금액별 최대 크론석</h2>", "<h2>Max Cron Stones by budget</h2>"),
    ("지금 파는 상품 효율</button>", "On sale now</button>"),
    ("펄상점 판매 기록</button>", "Past month</button>"),
    ("<h2>계산 기준</h2>", "<h2>How it is calculated</h2>"),
    # 스크립트: 단위와 이름
    ('KEY="kron_calc",MAX=5000000', 'KEY="kron_calc_na",MAX=2000000'),
    ('AMOUNTS=[10000,30000,50000,100000,200000,300000,500000,1000000]', 'AMOUNTS=[10000,30000,60000,100000,200000,300000,500000,1000000]'),
    ('toLocaleString("ko-KR")', 'toLocaleString("en-US")'),
    ('return s.replace("[2026 베스트 컬렉션]","").replace(/^\\s+/,"")', 'return en(s).replace("[Best Collection 2026]","").replace(/^\\s+/,"")'),
    ('var short=', 'var en=function(s){var m=/^펄 상자(?: - ([\\d+]+)개| ([\\d,]+)원)$/.exec(s);return m?"Pearl Box "+(m[1]?m[1].split("+").map(fmt).join("+"):usd(+m[2].replace(/,/g,""))):SHOP.names[s]||s};\nvar usd=function(w){return"$"+fmt(w/1000)};\nvar short='),
    ('return w>=10000&&w%10000===0?fmt(w/10000)+"만 원":fmt(w)+"원"', "return usd(w)"),
    ('var e=c*VAL.silver/1e8;return(e>=100?fmt(e):e.toFixed(1))+"억"', 'var e=c*VAL.silver/1e9;return(e>=100?fmt(e):e.toFixed(1))+"B"'),
    ('+(+d.slice(8,10)):"상시"', '+(+d.slice(8,10)):"-"'),
    ("Date.now()+9*36e5", "Date.now()"),
    ("sol=Kron.solver(list,{", "sol=Kron.solver(list,{regular:SHOP.regular,"),
    ("esc(o.name)+' 이미 구매\">'+name", "esc(o.name)+' already bought\">'+name"),
    ("'<span class=\"tag\">크론석 '+fmt(i.o.cron)+'</span>'", "'<span class=\"tag\">'+fmt(i.o.cron)+' Cron</span>'"),
    ('"+"+fmt(i.o.pearls*i.n)+"펄"', '"+"+fmt(i.o.pearls*i.n)+" Pearls"'),
    ("fmt(up.won-st.won)+'원 보태면 더 좋음</span>'", "usd(up.won-st.won)+' more gets a better deal</span>'"),
    ("(i.outfit?'의상 ':'')+i.rate+'% 쿠폰 사용</span>'", "'Use '+i.rate+'% '+(i.outfit?'outfit ':'')+'coupon</span>'"),
    ('fmt(i.cost)+"펄","크론석 "+fmt(i.o.cron*i.n)', 'fmt(i.cost)+" Pearls",fmt(i.o.cron*i.n)+" Cron"'),
    ("esc(o.name)+' 이미 구매\"><s>'", "esc(o.name)+' already bought\"><s>'"),
    ("esc(o.name)+' 산 횟수\"> / '+o.limit+'회'", "esc(o.name)+' times bought\"> / '+o.limit"),
    ("<small class=\"dim\"> 안 쓴 '+rate+'% 쿠폰은 가진 쿠폰에 입력</small>", "<small class=\"dim\"> If the '+rate+'% coupon is unused, add it to your coupons</small>"),
    ('<span class="num">이미 구매</span>', '<span class="num">Bought</span>'),
    ("fmt(o.left)+'회 더 가능':'계산에서 제외'", "fmt(o.left)+' more available':'Left out'"),
    ("'<span class=\"tag\">'+r+'% 쿠폰</span>'", "'<span class=\"tag\">'+r+'% coupon</span>'"),
    ("return i.o.regular?i.o.name:short(i.o.name)", "return short(i.o.name)"),
    ("근처 추천 금액</span>", "Best amount nearby</span>"),
    ("fmt(up.won-st.won)+'원 더 보태면 '+esc(names(up.add))+'까지 구매'", "'Add '+usd(up.won-st.won)+' to also get '+esc(names(up.add))"),
    ("<small>크론석 +'+fmt(up.plan.total-r.total)+'개, 1만 원당 '+fmt(r.rate*1e4)+' → '+fmt(up.plan.rate*1e4)+'개</small>", "<small>+'+fmt(up.plan.total-r.total)+' Cron Stones, per $10: '+fmt(r.rate*1e4)+' → '+fmt(up.plan.rate*1e4)+'</small>"),
    ("'+fmt(up.won)+'원으로 보기", "See '+usd(up.won)+'"),
    ("fmt(m.won-st.won)+'원만 보태서 '+esc(names(m.add))+' 하나 더'", "'Add just '+usd(m.won-st.won)+' to also get '+esc(names(m.add))"),
    ("<small>전체 펄 '+", "<small>Total Pearls '+"),
    ("', 크론석 '+(g>=.5?'+'+fmt(g)+'개':'은 그대로, 남는 펄은 다음 구매에 사용')", "', '+(g>=.5?'+'+fmt(g)+' Cron Stones':'same Cron Stones, extra Pearls carry over')"),
    ("'+fmt(m.won)+'원으로 보기", "See '+usd(m.won)+'"),
    ("<b>근처 추천 금액 '+fmt(near.won)+'원</b>", "<b>Best amount nearby: '+usd(near.won)+'</b>"),
    ("'크론석은 그대로, '+fmt(st.won-near.won)+'원 절약. 1만 원당 ':'1만 원당 '+fmt(r.rate*1e4)+' → '", "'Same Cron Stones, save '+usd(st.won-near.won)+'. Per $10: ':'Per $10: '+fmt(r.rate*1e4)+' → '"),
    ("fmt(near.plan.rate*1e4)+'개, 크론석 '+fmt(near.plan.total)+'개. '+fmt(near.lo)+'~'+fmt(near.hi)+'원 중 가장 효율적</small>", "fmt(near.plan.rate*1e4)+', total '+fmt(near.plan.total)+' Cron Stones. Best value between '+usd(near.lo)+' and '+usd(near.hi)+'</small>"),
    ("'+fmt(near.won)+'원으로 보기", "See '+usd(near.won)+'"),
    ("<th>금액</th><th class=\"num\">크론석</th><th class=\"num\">1만 원당</th>", "<th>Budget</th><th class=\"num\">Cron Stones</th><th class=\"num\">Per $10</th>"),
    ("'<span class=\"tag\">추천</span>'", "'<span class=\"tag\">Best</span>'"),
    ("<li class=\"total\"><span>합계</span>", "<li class=\"total\"><span>Total</span>"),
    ("1,000원 이상 입력하면 구매 목록이 나옵니다.", "Enter $1 or more to see what to buy."),
    ("<span>크론석 기대값</span><b>'+fmt(r.total)+'개</b>", "<span>Expected Cron Stones</span><b>'+fmt(r.total)+'</b>"),
    ("<span>은화로</span>", "<span>In silver</span>"),
    ("<span>1만 원당</span><b>'+(r.spent?fmt(r.rate*1e4)+'개':'-')", "<span>Per $10</span><b>'+(r.spent?fmt(r.rate*1e4):'-')"),
    ("<span>전체 펄'+(st.own?' (가진 펄 포함)':'')+'</span><b>'+fmt(r.pearls)+'펄</b>", "<span>Total Pearls'+(st.own?' (incl. yours)':'')+'</span><b>'+fmt(r.pearls)+'</b>"),
    ('no("펄 충전"),"이미 샀으면 체크"', 'no("Get Pearls"),"Check if bought"'),
    ('"+"+fmt(sum(r.cash,false,"pearls"))+"펄"', '"+"+fmt(sum(r.cash,false,"pearls"))+" Pearls"'),
    ('no("먼저 구매"),"쿠폰·조건 상품"', 'no("Buy first"),"Gives a coupon"'),
    ('no("추가 충전"),"Step1을 산 뒤 열림"', 'no("Get more Pearls"),"Unlocked by Step1"'),
    ('no("크론석 구매"),"이미 샀으면 체크"', 'no("Buy Cron Stones"),"Check if bought"'),
    ('fmt(cost(r.items))+"펄","크론석 "+fmt(r.items.reduce(function(t,i){return t+i.o.cron*i.n},0))', 'fmt(cost(r.items))+" Pearls",fmt(r.items.reduce(function(t,i){return t+i.o.cron*i.n},0))+" Cron"'),
    ("이 금액으로는 크론석이 나오는 상품을 살 수 없습니다.", "No product with Cron Stones fits this budget."),
    ('left.push("남는 펄 "+fmt(r.rest))', 'left.push(fmt(r.rest)+" Pearls left")'),
    ('left.push("남는 돈 "+fmt(r.cashRest)+"원")', 'left.push(usd(r.cashRest)+" left")'),
    ('"쓴 펄 "+fmt(cost(r.first)+cost(r.items))+" / 전체 펄 "+fmt(r.pearls)+". "', '"Pearls used "+fmt(cost(r.first)+cost(r.items))+" / "+fmt(r.pearls)+". "'),
    ("확률 상자는 평균값이라 실제 결과는 다를 수 있습니다.", "Random boxes use averages, so your results may differ."),
    ('<th>금액</th><th class="num">최대 크론석</th><th class="num">은화로</th><th class="num">1만 원당</th><th class="num">상시 펄 상자 + 낱개로 사면</th>', '<th>Budget</th><th class="num">Max Cron Stones</th><th class="num">In silver</th><th class="num">Per $10</th>'),
    ("""+'</td><td class="num dim">'+fmt(sol.naive(w))+'</td></tr>'""", "+'</td></tr>'"),
    ("""esc(x[0])+(x[1]>1?" "+fmt(x[1])+"개":"")""", """esc(en(x[0]))+(x[1]>1?" x"+fmt(x[1]):"")"""),
    ('+p.pick+"종 선택: "+', '+"choose "+p.pick+": "+'),
    ('" / 증정: "', '" / Bonus: "'),
    ('<td class="num dim">제한 없음</td>', '<td class="num dim">No limit</td>'),
    ("esc(o.name)+' 산 횟수\"> / '+o.limit+'</td>'", "esc(o.name)+' times bought\"> / '+o.limit+'</td>'"),
    ('<th>상품</th><th class="num opt2">정가</th><th class="num">할인</th><th class="num">판매가</th><th class="num">크론석</th><th class="num">1,000펄당</th><th>판매 종료</th><th class="num">산 횟수</th></tr></thead><tbody>\'\n', '<th>Product</th><th class="num opt2">List price</th><th class="num">Off</th><th class="num">Price</th><th class="num">Cron Stones</th><th class="num">Per 1,000 Pearls</th><th>Until</th><th class="num">Bought</th></tr></thead><tbody>\'\n'),
    ("fmt(o.price)+'펄</td>", "fmt(o.price)+'</td>"),
    ('<th>펄 상자</th><th class="num opt2"></th><th class="num"></th><th class="num">판매가</th><th class="num">크론석</th><th class="num">1만 원당 펄</th><th>판매 종료</th><th class="num">산 횟수</th>', '<th>Pearl Boxes</th><th class="num opt2"></th><th class="num"></th><th class="num">Price</th><th class="num">Cron Stones</th><th class="num">Pearls per $10</th><th>Until</th><th class="num">Bought</th>'),
    ("<span>상품 '+v.items.length+'개</span>", "<span>'+v.items.length+' products</span>"),
    ('<th>상품</th><th class="num">정가</th><th class="num">할인</th><th class="num">판매가</th><th>판매 기간</th><th>구매 제한</th>', '<th>Product</th><th class="num">List price</th><th class="num">Off</th><th class="num">Price</th><th>Sale period</th><th>Limit</th>'),
    ('var u=p.cur==="펄"?"펄":"원",c=contents(p)', 'var c=contents(p)'),
    ('(p.price?fmt(p.price)+u:"-")', '(p.cur==="펄"?fmt(p.price):usd(p.price))'),
    ('esc(p.limit||"-")', 'p.limit.replace(/\\D/g,"")+(/주간/.test(p.limit)?" / week":"")'),
    ("https://www.kr.playblackdesert.com/ko-KR/News/Detail?groupContentNo='+no+'&countryType=ko-KR\">공식 공지 보기", "https://www.naeu.playblackdesert.com/en-US/News/Detail?groupContentNo='+no+'&countryType=en-US\">Official notice"),
    ("SHOP=shop;VAL=val;", "SHOP=shop;VAL=val;for(var u in shop.unit)VAL.unit[u]=shop.unit[u];"),
    (re.compile(r'function basis\(\)\{.*?\n\}\n'), None),
    ('" 펄 상점 기준"', '" Pearl Shop (NA/EU)"'),
    ("'+fmt(w/1e4)+'만</button>'", "'+usd(w)+'</button>'"),
    ('var w=+this.value.replace(/\\D/g,"");this.value=w?fmt(w):"";setWon(w,true)', 'var w=+this.value.replace(/\\D/g,"");this.value=w?fmt(w):"";setWon(w*1000,true)'),
    ('$("won").value=st.won?fmt(st.won):""', '$("won").value=st.won?fmt(st.won/1000):""'),
    ('$("won").value=fmt(st.won);eff();log();', '$("won").value=fmt(st.won/1000);eff();log();'),
    ('get("../live.json', 'get("../../live.json'),
    ('get("data/shop.json"),get("data/values.json")', 'get("../data/shop_na.json"),get("../data/values.json")'),
    ("펄 상점 데이터를 불러오지 못했습니다. 새로고침해 주세요.", "Could not load the Pearl Shop data. Please refresh."),
    ('src="mandu.webp"', 'src="../mandu.webp"'),
    ('src="solve.js"', 'src="../solve.js"'),
]
BASIS = [
    "Items other than Cron Stones count as 0",
    "1 Cron Stone = 3 million silver",
    "Random boxes use the average from the official probability tables (Transcended 4,470, Ultimate 2,055, Gilded Treasure Chest 851)",
    "Choose Your Premium Outfit Box = 993 Cron Stones (extraction)",
    "Awakened Gannicus's Mark = 100 Cron Stones",
    "Venecil/Karki: Steadyhand Bundle = 1,319 Cron Stones (official probability table)",
    "Daily Special Pass = 3,693 Cron Stones, assuming the same rewards as the Korean server",
    "Pearl Box prices: $10 = 1,000, $30 = 3,200, $60 = 6,600, $100 = 11,500, $200 = 23,400 Pearls, with no purchase limit",
    "Discount coupons apply to the sale price, one per purchase. The 50% outfit coupon works on outfit products only",
    "Weekly-limited products count this week's limit only",
    "NA and EU share the same Pearl Shop. Random boxes are not sold in Belgium and the Netherlands",
]


def main():
    page = (KRON / "index.html").read_text("utf-8")
    page = re.sub(r'<meta name="claude:search"[^>]*>\n', "", page)
    for r in (40, 30, 20, 10):
        page = page.replace(f"가진 할인 쿠폰 {r}%", f"{r}% coupons")
    for old, new in SWAPS:
        if isinstance(old, re.Pattern):
            old = re.compile(old.pattern, re.S)
            if new is None:
                new = 'function basis(){$("basis").innerHTML=' + json.dumps(BASIS) + '.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")}\n'
            page, n = old.subn(lambda m, new=new: new, page)
        else:
            n = page.count(old)
            page = page.replace(old, new)
        if not n:
            raise SystemExit(f"index.html 문구가 바뀌어 변환 실패: {old}")
    page = re.sub(r"/\*.*?\*/", "", page, flags=re.S)
    rest = [x for x in re.findall(r".{0,30}[가-힣].{0,30}", page) if "펄 상자(?: -" not in x and '=="펄"' not in x and '/주간/' not in x]
    if rest:
        raise SystemExit("번역 안 된 문구: " + "\n".join(rest))
    (KRON / "na").mkdir(exist_ok=True)
    (KRON / "na" / "index.html").write_text(page, "utf-8")
    if len(sys.argv) > 1:
        data = {"shop": json.loads((KRON / "data/shop_na.json").read_text("utf-8")), "values": json.loads((KRON / "data/values.json").read_text("utf-8"))}
        img = base64.b64encode((KRON / "mandu.webp").read_bytes()).decode()
        page = page.replace("../mandu.webp", "data:image/webp;base64," + img)
        page = page.replace('<script src="../solve.js"></script>', "<script>" + (KRON / "solve.js").read_text("utf-8") + "</script><script>window.KRON_DATA=" + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + "</script>")
        pathlib.Path(sys.argv[1]).write_text(page, "utf-8")


if __name__ == "__main__":
    main()
