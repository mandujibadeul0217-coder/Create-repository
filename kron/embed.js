/* kron/tools/embed.py로 만든 파일. 직접 고치지 말 것 */
(function(){
var host=document.getElementById("kron-calc");if(!host||host.shadowRoot)return;
var root=host.attachShadow({mode:"open"});
root.innerHTML="\u003cstyle>\n:host{all:initial;display:block;container:kron / inline-size;--bg:#f2f0eb;--panel:#fff;--line:#e4e0d7;--line2:#cfc9bc;--ink:#1c1b19;--sub:#4f4c46;--mut:#767268;--gold:#b08a3e;--goldink:#7d5f22;--goldbg:#f6efdc}\n*{box-sizing:border-box;border-radius:0}\n.page{background:var(--bg);color:var(--ink);font:15px/1.6 \"Noto Sans KR\",\"Malgun Gothic\",system-ui,sans-serif;font-variant-numeric:tabular-nums;word-break:keep-all;overflow-wrap:anywhere}\na{color:#1f5fa8}\nheader{background:var(--panel);border-bottom:3px double var(--gold)}\n.wrap{max-width:1240px;margin:0 auto;padding-left:24px;padding-right:24px}\nheader .wrap{display:flex;align-items:flex-end;gap:20px;padding-top:14px}\nheader img{display:block;width:auto;height:118px;flex:none}\nheader .tit{flex:1;min-width:0;align-self:center;padding:8px 0}\nh1{font-size:26px;line-height:1.3;margin:0;font-weight:700;letter-spacing:-.02em}\nh1 em{font-style:normal;color:var(--goldink)}\nheader .when{color:var(--mut);font-size:14px}\nheader nav{align-self:center;display:flex;gap:8px;font-size:14px}\nheader nav a{display:flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;border:1px solid var(--ink);background:var(--panel);color:var(--ink);font-weight:600;text-decoration:none;white-space:nowrap}\nheader nav a:hover{background:var(--goldbg);border-color:var(--gold)}\nheader nav svg{width:20px;height:14px;flex:none}\n#live{background:#c4161c;color:#fff;font-size:12px;font-weight:700;line-height:1;padding:4px 6px;letter-spacing:.04em}\n#live[hidden]{display:none}\n#yt.on{border-color:#c4161c;outline:1px solid #c4161c}\nmain.wrap{padding-top:26px;padding-bottom:60px}\n.top{display:grid;grid-template-columns:340px minmax(0,1fr);grid-template-rows:auto 1fr;gap:26px;align-items:start}\n#result{grid-column:2;grid-row:1/3}\n#cmp[hidden]{display:none}\n.panel{background:var(--panel);border:1px solid var(--line2);outline:1px solid var(--line);outline-offset:3px;padding:20px 22px;min-width:0}\nh2{font-size:17px;margin:0 0 12px;font-weight:700}\nlabel.money{display:flex;align-items:baseline;border-bottom:2px solid var(--ink);gap:8px}\nlabel.money input{flex:1;min-width:0;border:0;background:none;font-family:inherit;font-size:32px;font-weight:700;line-height:1.3;text-align:right;color:var(--ink);padding:4px 0}\nlabel.money input:focus{outline:none}\nlabel.money:focus-within{border-bottom-color:var(--gold)}\n.quick{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:14px 0 18px}\nbutton{font:inherit;cursor:pointer;background:var(--panel);border:1px solid var(--line2);color:var(--ink);padding:7px 4px;min-height:38px}\nbutton:hover{border-color:var(--ink)}\nbutton[aria-pressed=true],button[aria-selected=true]{background:var(--ink);color:#fff;border-color:var(--ink)}\n:focus-visible{outline:2px solid var(--gold);outline-offset:2px}\n.opt{border-top:1px solid var(--line);padding-top:14px;display:grid;gap:10px;font-size:14px}\n.opt .row{display:flex;justify-content:space-between;align-items:center;gap:12px}\n.opt input[type=number],.opt select,td input{font:inherit;border:1px solid var(--line2);background:#fff;padding:5px 8px;width:104px;text-align:right;color:var(--ink)}\n.opt input[type=checkbox]{width:18px;height:18px;accent-color:var(--ink)}\n.opt label.row{cursor:pointer}\n.sum{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;border-bottom:1px solid var(--line2);padding-bottom:16px;margin-bottom:18px;gap:18px;align-items:end}\n.sum b{display:block;white-space:nowrap;font-size:24px;line-height:1.25;font-weight:700}\n.sum div:first-child b{font-size:42px;color:var(--goldink)}\n.sum span{font-size:14px;color:var(--sub)}\n.step{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;padding:12px 0;border-top:1px solid var(--line)}\n.sum+.step,.more+.step{border-top:0;padding-top:0}\n.step h3{margin:2px 0 0;font-size:15px}\n.step h3 small{display:block;font-weight:400;color:var(--mut);font-size:13px}\nul.buy{list-style:none;margin:0;padding:0}\nul.buy li{display:grid;grid-template-columns:minmax(0,1fr) 96px 112px;gap:12px;padding:5px 0;align-items:baseline}\nul.buy li+li{border-top:1px dotted var(--line2)}\n.num{text-align:right;white-space:nowrap}\n.cnt{font-weight:700;margin-left:6px;white-space:nowrap}\n.tag{display:inline-block;background:var(--goldbg);color:var(--goldink);font-size:13px;padding:0 7px;margin-left:6px;white-space:nowrap}\n.more{background:var(--goldbg);border:1px solid var(--gold);padding:12px 14px;margin-bottom:18px}\n.more p{margin:0;display:flex;justify-content:space-between;align-items:center;gap:12px}\n.more p+p{border-top:1px dotted var(--gold);margin-top:10px;padding-top:10px}\n.more small{display:block;color:var(--sub);font-size:13px}\n.more button{flex:none;padding:6px 12px}\nul.buy label{cursor:pointer}\nul.buy input[type=checkbox]{width:18px;height:18px;margin:0 8px 0 0;vertical-align:-3px;accent-color:var(--ink)}\nul.buy .nock{display:inline-block;width:26px}\nul.buy input[type=number]{font:inherit;width:52px;padding:1px 6px;margin-left:8px;border:1px solid var(--line2);text-align:right;color:var(--ink)}\nul.buy li.had{color:var(--mut)}\nul.buy li.had s{text-decoration-color:var(--line2)}\nul.buy li.total{border-top:1px solid var(--ink);font-weight:700}\n.dim{color:var(--mut);font-size:13px}\n.note{color:var(--sub);font-size:14px;margin:14px 0 0}\nsection{margin-top:34px}\n.scroll{overflow-x:auto}\ntable{border-collapse:collapse;width:100%;font-size:14px}\nth{text-align:left;font-weight:600;color:var(--sub);border-bottom:2px solid var(--ink);padding:8px 10px;white-space:nowrap}\ntd{padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}\nth.num,td.num{text-align:right}\ntr.on td{background:var(--goldbg)}\ntd.name{min-width:240px}\ntd .items{color:var(--mut);font-size:13px}\n#quick tbody tr,#less tbody tr{cursor:pointer}\n.tabs{display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap}\n.tabs button{padding:7px 16px}\ndetails{border-top:1px solid var(--line)}\ndetails:last-child{border-bottom:1px solid var(--line)}\nsummary{cursor:pointer;padding:11px 4px;font-weight:600}\nsummary span{font-weight:400;color:var(--mut);margin-left:10px;font-size:14px}\n.basis{margin:0;padding-left:20px;font-size:14px;color:var(--sub)}\n.basis li{margin:4px 0}\ntd input{width:62px;padding:3px 6px}\n.err{padding:30px;text-align:center}\n@container kron (max-width:1000px){\n/* 블로그 본문처럼 좁은 폭(약 560~1000px) */\n.wrap{padding-left:12px;padding-right:12px}main.wrap{padding-top:16px;padding-bottom:24px}\nheader .wrap{gap:14px}header img{height:104px}h1{font-size:21px}h1 span{display:block}\nheader nav{flex-direction:column;gap:6px}header nav a{min-height:36px;padding:0 12px;justify-content:center}\n.top{grid-template-columns:minmax(0,1fr);grid-template-rows:none;gap:18px}#result{grid-column:auto;grid-row:auto}\n.panel{padding:16px 18px}section{margin-top:18px}\n#form{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);grid-template-rows:auto auto auto 1fr;column-gap:28px}\n#form>*{grid-column:1}#form .quick{margin-bottom:0}#form .note{margin-top:12px;font-size:13px}\n#form .opt{grid-column:2;grid-row:1/5;align-content:start;border-top:0;border-left:1px solid var(--line);padding:2px 0 0 26px}\n.sum{grid-template-columns:1.5fr 1fr 1fr 1fr;gap:12px;padding-bottom:12px;margin-bottom:14px}.sum b{font-size:20px}.sum div:first-child b{font-size:34px}\n.step{grid-template-columns:104px minmax(0,1fr);gap:10px}\nul.buy li{grid-template-columns:minmax(0,1fr) 80px 106px;gap:6px}\nth,td{padding-left:7px;padding-right:7px}td.name{min-width:200px}\n#eff .opt2{display:none}\n}\n@container kron (max-width:560px){\n.panel{padding:16px 14px}\nheader .wrap{flex-wrap:wrap;gap:0 12px;padding-top:12px}header img{height:78px;order:1}header .tit{order:2;padding:0}h1{font-size:19px}\nheader nav{order:0;width:100%;flex-direction:row;margin-bottom:10px}header nav a{flex:1;padding:0 6px}\n#form{display:block}#form .quick{margin-bottom:18px}#form .opt{border-left:0;border-top:1px solid var(--line);padding:14px 0 0}\n.sum{grid-template-columns:1fr 1fr}.sum b{font-size:24px}.sum div:first-child{grid-column:1/-1}.sum div:first-child b{font-size:42px}\n.step{grid-template-columns:minmax(0,1fr);gap:6px}.step h3 small{display:inline;margin-left:8px}\nul.buy li{grid-template-columns:minmax(0,1fr) auto;gap:2px 10px}ul.buy li>.gain{grid-column:1/-1;text-align:left}\nul.buy li:not(.total):has(input,.nock)>.gain{padding-left:26px}\n.more p{flex-direction:column;align-items:stretch}\n}\n\u003c/style>\u003cdiv class=\"page\">\n\u003cheader>\u003cdiv class=\"wrap\">\n\u003cimg src=\"https://mandujibadeul0217-coder.github.io/Create-repository/kron/mandu.webp\" width=\"433\" height=\"360\" alt=\"학사모를 쓴 만두와 고양이, 흑정령\">\n\u003cdiv class=\"tit\">\u003ch1>\u003cspan>\u003cem>만두집아들\u003c/em>의\u003c/span> 크론석 최대효율 계산기\u003c/h1>\u003cspan class=\"when\" id=\"when\">\u003c/span>\u003c/div>\n\u003cnav>\u003ca href=\"https://mandujibadeul0217-coder.github.io/Create-repository/kron/na/\" target=\"_blank\" rel=\"noopener\">북미·유럽\u003c/a>\u003ca href=\"https://mandujibadeul0217-coder.github.io/Create-repository/\" target=\"_blank\" rel=\"noopener\">스펙업 가이드\u003c/a>\u003ca id=\"yt\" href=\"https://www.youtube.com/@BDODictionary\" target=\"_blank\" rel=\"noopener\">\u003csvg viewBox=\"0 0 20 14\" aria-hidden=\"true\">\u003cpath fill=\"#c4161c\" d=\"M0 0h20v14H0z\"/>\u003cpath fill=\"#fff\" d=\"M8 3.5v7L14 7z\"/>\u003c/svg>\u003cspan>만두집아들 유튜브\u003c/span>\u003cspan id=\"live\" hidden>LIVE\u003c/span>\u003c/a>\u003c/nav>\n\u003c/div>\u003c/header>\n\u003cmain class=\"wrap\" id=\"app\">\n\u003cdiv class=\"top\">\n\u003cform class=\"panel\" id=\"form\" autocomplete=\"off\">\n\u003ch2>현질할 금액\u003c/h2>\n\u003clabel class=\"money\">\u003cinput id=\"won\" inputmode=\"numeric\" aria-label=\"현질할 금액(원)\">\u003cspan>원\u003c/span>\u003c/label>\n\u003cdiv class=\"quick\" id=\"q\">\u003c/div>\n\u003cdiv class=\"opt\">\n\u003clabel class=\"row\">\u003cspan>가진 펄\u003c/span>\u003cinput type=\"number\" id=\"own\" min=\"0\" max=\"50000\" step=\"1\" placeholder=\"0\">\u003c/label>\n\u003clabel class=\"row\">\u003cspan>가진 의상 쿠폰 50%\u003c/span>\u003cselect id=\"c50\">\u003coption>0\u003c/option>\u003coption>1\u003c/option>\u003c/select>\u003c/label>\n\u003clabel class=\"row\">\u003cspan>가진 할인 쿠폰 40%\u003c/span>\u003cselect id=\"c40\">\u003coption>0\u003c/option>\u003coption>1\u003c/option>\u003c/select>\u003c/label>\n\u003clabel class=\"row\">\u003cspan>가진 할인 쿠폰 30%\u003c/span>\u003cselect id=\"c30\">\u003coption>0\u003c/option>\u003coption>1\u003c/option>\u003coption>2\u003c/option>\u003c/select>\u003c/label>\n\u003clabel class=\"row\">\u003cspan>가진 할인 쿠폰 20%\u003c/span>\u003cselect id=\"c20\">\u003coption>0\u003c/option>\u003coption>1\u003c/option>\u003coption>2\u003c/option>\u003c/select>\u003c/label>\n\u003clabel class=\"row\">\u003cspan>가진 할인 쿠폰 10%\u003c/span>\u003cselect id=\"c10\">\u003coption>0\u003c/option>\u003coption>1\u003c/option>\u003coption>2\u003c/option>\u003c/select>\u003c/label>\n\u003clabel class=\"row\">\u003cspan>매일 접속 가능 \u003cspan class=\"dim\">(크론석의 축복)\u003c/span>\u003c/span>\u003cinput type=\"checkbox\" id=\"daily\" checked>\u003c/label>\n\u003clabel class=\"row\">\u003cspan>신규·복귀 모험가\u003c/span>\u003cinput type=\"checkbox\" id=\"newbie\">\u003c/label>\n\u003c/div>\n\u003cp class=\"note\">이미 산 상품은 구매 목록에서 체크하면 빼고 다시 계산합니다. 목록에 없는 상품은 아래 표에 산 횟수를 적으면 됩니다.\u003c/p>\n\u003c/form>\n\u003cdiv class=\"panel\" id=\"result\" aria-live=\"polite\">\u003c/div>\n\u003cdiv class=\"panel\" id=\"cmp\">\u003ch2>금액을 줄이면\u003c/h2>\u003ctable id=\"less\">\u003c/table>\u003c/div>\n\u003c/div>\n\u003csection class=\"panel\">\u003ch2>금액별 최대 크론석\u003c/h2>\u003cdiv class=\"scroll\">\u003ctable id=\"quick\">\u003c/table>\u003c/div>\u003c/section>\n\u003csection class=\"panel\">\n\u003cdiv class=\"tabs\" role=\"tablist\">\u003cbutton type=\"button\" role=\"tab\" id=\"t1\" aria-selected=\"true\" aria-controls=\"now\">지금 파는 상품 효율\u003c/button>\u003cbutton type=\"button\" role=\"tab\" id=\"t2\" aria-selected=\"false\" aria-controls=\"log\">펄상점 판매 기록\u003c/button>\u003c/div>\n\u003cdiv id=\"now\" role=\"tabpanel\" aria-labelledby=\"t1\">\u003cdiv class=\"scroll\">\u003ctable id=\"eff\">\u003c/table>\u003c/div>\u003c/div>\n\u003cdiv id=\"log\" role=\"tabpanel\" aria-labelledby=\"t2\" hidden>\u003c/div>\n\u003c/section>\n\u003csection class=\"panel\">\u003ch2>계산 기준\u003c/h2>\u003cul class=\"basis\" id=\"basis\">\u003c/ul>\u003c/section>\n\u003c/main>\n\u003c/div>";
var BASE=((document.currentScript||{}).src||"https://mandujibadeul0217-coder.github.io/Create-repository/kron/").replace(/[^\/]*$/,"");
/* 크론석 최대 구매 조합 계산. 브라우저(window.Kron)와 node(module.exports) 양쪽에서 사용 */
(function (root) {
  "use strict";
  var UNIT = 1000; /* 현금 계산 단위(원) */
  /* 1,000원 낱개 상자(16펄)는 추천하지 않는다: 만 원 상자를 사는 쪽이 낫다 [만두] */
  var REGULAR = [[10000, 165], [30000, 505], [50000, 860], [100000, 1760], [200000, 3625]]; /* 상시 펄 상자 */
  var CRON = /^크론석(?: 상자| 꾸러미)?(?: - )?\s*([\d,]*)개?$/;
  var RATES = [40, 30, 20, 10];
  var OUTFIT = 50; /* 의상 할인 쿠폰(마일리지)의 할인율 */
  /* 의상 쿠폰을 쓸 수 있는 상품: 기본상품·선택지가 모두 의상인 상품 [만두, 12/23 게임 화면으로 확인] */
  function isOutfit(p) {
    var all = p.items.concat(p.options || []);
    return all.length > 0 && all.every(function (x) { return /의상.*(상자|세트)$/.test(x[0]); });
  }
  function pearlsOf(list) {
    return list.reduce(function (s, x) {
      var m = /^펄 상자 - ([\d+]+)개$/.exec(x[0]);
      return m ? s + x[1] * m[1].split("+").reduce(function (a, b) { return a + +b; }, 0) : s;
    }, 0);
  }
  function cronOf(list, values, daily) {
    return list.reduce(function (s, x) {
      if (!daily && /^크론석의 축복/.test(x[0])) return s;
      if (values.unit[x[0]]) return s + values.unit[x[0]][0] * x[1];
      var m = CRON.exec(x[0]);
      return m ? s + (m[1] ? +m[1].replace(/,/g, "") : 1) * x[1] : s;
    }, 0);
  }
  function limitOf(text) {
    var m = /([\d,]+)회/.exec(text);
    return m ? +m[1].replace(/,/g, "") : 1;
  }
  /* 오늘 살 수 있는 상품만, 같은 이름은 최신 공지 기준 */
  function offers(shop, values, today, opt) {
    opt = opt || {};
    var seen = {}, out = [], nos = Object.keys(shop.notices).sort(function (a, b) { return b - a; });
    nos.forEach(function (no, idx) {
      shop.notices[no].items.forEach(function (p) {
        if (!p.limit || !p.price || p.date > today || seen[p.name]) return;
        seen[p.name] = 1;
        if (p.end ? p.end <= today : idx > 0) return;
        if (p.newbie && !opt.newbie) return;
        var all = p.items.concat(p.bonus);
        var cron = cronOf(all, values, opt.daily !== false);
        if (p.options && p.pick) {
          var c = p.options.map(function (o) { return cronOf([o], values, opt.daily !== false); }).sort(function (a, b) { return b - a; });
          for (var k = 0; k < p.pick; k++) cron += (p.dup ? c[0] : c[k]) || 0;
        }
        var coupon = {};
        all.forEach(function (x) {
          var m = /^(?:전체 )?(?:할인 (\d+)% 쿠폰|(\d+)% 할인 쿠폰)$/.exec(x[0]);
          if (m) coupon[m[1] || m[2]] = (coupon[m[1] || m[2]] || 0) + x[1];
        });
        var limit = limitOf(p.limit);
        out.push({
          name: p.name, price: p.price, list: p.list, disc: p.disc, cur: p.cur, end: p.end, no: p.no, date: p.date,
          limit: limit, limitText: p.limit, left: Math.max(0, limit - ((opt.bought || {})[p.name + "|" + p.date] || 0)),
          cond: all.map(function (x) { return (values.unit[x[0]] || [])[2] || ""; }).filter(Boolean)[0] || "",
          cron: cron, pearls: pearlsOf(all), coupon: coupon, need: p.need || null, noCoupon: !!p.noCoupon, outfit: p.outfit || isOutfit(p),
          items: p.items, bonus: p.bonus, options: p.options, pick: p.pick
        });
      });
    });
    return out;
  }
  function cut(price, rate) { return Math.floor(price * (100 - rate) / 100 + 1e-9); }
  function solver(list, opt) {
    opt = opt || {};
    var owned = opt.coupons || {}, own = opt.pearls || 0, regular = opt.regular || REGULAR;
    var cash = list.filter(function (o) { return o.cur === "Acoin" && o.left > 0; });
    var pearl = list.filter(function (o) { return o.cur === "펄" && o.left > 0 && o.cron > 0; });
    var special = cash.filter(function (o) { return o.cron > 0 || o.need || Object.keys(o.coupon).length; });
    var plain = cash.filter(function (o) { return special.indexOf(o) < 0 && o.pearls > 0; });
    var givers = pearl.filter(function (o) { return Object.keys(o.coupon).length && o.left === 1; });
    var needed = {};
    special.forEach(function (o) {
      if (!o.need) return;
      var t = list.filter(function (x) { return x.cur === "펄" && x.name.indexOf(o.need) === 0; })[0];
      needed[o.name] = !t ? null : t.left > 0 ? t : "done"; /* 이미 샀으면 조건 충족 */
    });
    var forced = [];
    special.forEach(function (o) { var t = needed[o.name]; if (t && t !== "done" && forced.indexOf(t) < 0) forced.push(t); });
    /* 무제한급 낱개보다 못한 상품은 제외 (같은 펄로 낱개를 사는 쪽이 항상 이득) */
    var base = pearl.filter(function (o) { return o.left >= 1000; }).sort(function (a, b) { return b.cron / b.price - a.cron / a.price; })[0];
    function beaten(o, price) { return base && o !== base && o.cron <= Math.floor(price / base.price) * base.cron; }
    /* 쿠폰 상태 = [40%, 30%, 20%, 10%, 의상 50%] 남은 장수.
       비싼 상품에 할인율 높은 쿠폰을 쓰는 것이 항상 이득이므로, 싼 상품부터 쌓고 가장 비싼 상품이 가장 좋은 쿠폰을 쓴다 */
    var CAP = 6, F = RATES.length;
    function clip(c) { return c.map(function (n) { return Math.min(n, CAP); }); }
    function pop(c) { /* 가장 좋은 전체 할인 쿠폰 한 장 사용 */
      for (var k = 0; k < F; k++) if (c[k]) { var d = c.slice(); d[k]--; return { k: k, c: d }; }
      return null;
    }
    /* 시작 상태들에서 쿠폰을 쓰며 갈 수 있는 상태 목록 (쿠폰 많은 순) */
    function statesOf(starts) {
      var at = {}, list = [];
      (function add(cs) {
        cs.forEach(function (c) {
          var id = c.join();
          if (at[id]) return;
          var t = pop(c), st = at[id] = { id: id, c: c, sum: c.reduce(function (x, y) { return x + y; }, 0), rate: t ? RATES[t.k] : 0, next: null, bare: null };
          list.push(st);
          if (t) { add([t.c]); st.next = at[t.c.join()]; }
          if (c[F]) { var d = c.slice(); d[F]--; add([d]); st.bare = at[d.join()]; }
        });
      })(starts);
      return list.sort(function (x, y) { return y.sum - x.sum; });
    }
    var body = pearl.filter(function (o) { return givers.indexOf(o) < 0 && forced.indexOf(o) < 0; });
    var most = RATES.concat(OUTFIT).map(function (r, k) {
      var n = (k < F ? owned[r] : owned.outfit) || 0;
      if (k < F) special.concat(givers).forEach(function (o) { n += o.coupon[r] || 0; });
      return Math.min(n, CAP);
    });
    var general = most.slice(0, F).reduce(function (x, y) { return x + y; }, 0), topRate = RATES.filter(function (r, k) { return most[k]; })[0] || 0;
    var bulk = [], single = [], unlimited = false; /* bulk: 쿠폰 없이 여러 개, single: 쿠폰을 쓸 수 있는 한 개 */
    body.forEach(function (o) {
      var plainOk = !beaten(o, o.price), can = !o.noCoupon && o.price >= 300;
      var g = can && general && !beaten(o, cut(o.price, topRate)), w = can && o.outfit && most[F] && !beaten(o, cut(o.price, OUTFIT));
      if (!plainOk && !g && !w) return;
      var left = o.left, copies = g || w ? Math.min(left, (g ? general : 0) + (w ? most[F] : 0)) : 0;
      for (var i = 0; i < copies; i++) single.push({ o: o, n: 1, plain: plainOk, general: g, outfit: w });
      left -= copies;
      if (!plainOk) return;
      if (o === base) { unlimited = true; return; }
      for (var b = 1; left > 0; b *= 2) { var n = Math.min(b, left); bulk.push({ o: o, n: n, plain: true }); left -= n; }
    });
    single.sort(function (x, y) { return x.o.price - y.o.price; });
    /* 쿠폰 없는 부분은 모든 상태가 같이 쓴다 */
    var ground = null, groundPick = null, cap = -1;
    function groundTable(P) {
      if (P <= cap) return;
      cap = P; tables = {}; groundPick = [];
      ground = new Float64Array(P + 1);
      if (unlimited) for (var p = 0; p <= P; p++) ground[p] = Math.floor(p / base.price) * base.cron;
      bulk.forEach(function (a) {
        var pick = new Uint8Array(P + 1), c = a.o.price * a.n, gain = a.o.cron * a.n;
        for (var p = P; p >= c; p--) { var v = ground[p - c] + gain; if (v > ground[p] + 1e-7) { ground[p] = v; pick[p] = 1; } }
        groundPick.push(pick);
      });
    }
    /* keep=true면 되짚기용 선택도 저장 (한 시작 상태만 계산할 때 사용) */
    function couponTable(starts, keep) {
      var states = statesOf(starts), f = {}, picks = [];
      states.forEach(function (st) { f[st.id] = Float64Array.from(ground); });
      single.forEach(function (a) {
        var pick = {}, o = a.o, gain = o.cron;
        states.forEach(function (st) {
          var to = f[st.id], pk = keep ? pick[st.id] = new Uint8Array(cap + 1) : null;
          var own = st.next && a.general ? f[st.next.id] : a.plain ? to : null, c = st.next && a.general ? cut(o.price, st.rate) : o.price;
          var half = st.bare && a.outfit ? f[st.bare.id] : null, h = cut(o.price, OUTFIT);
          for (var p = cap; p >= 0; p--) {
            var v = to[p], k = 0, x;
            if (own && p >= c && (x = own[p - c] + gain) > v + 1e-7) { v = x; k = 1; }
            if (half && p >= h && (x = half[p - h] + gain) > v + 1e-7) { v = x; k = 2; }
            if (k) { to[p] = v; if (pk) pk[p] = k; }
          }
        });
        picks.push(pick);
      });
      return { f: f, picks: picks, states: states };
    }
    var tables = {};
    function trace(start, P) {
      var id = start.join(), t = tables[id] || (tables[id] = couponTable([start], true)), got = [];
      var at = {}; t.states.forEach(function (st) { at[st.id] = st; });
      var st = at[id], i, k;
      for (i = single.length - 1; i >= 0; i--) {
        k = t.picks[i][st.id][P];
        if (!k) continue;
        var a = single[i], rate = k === 2 ? OUTFIT : a.general && st.next ? st.rate : 0, c = cut(a.o.price, rate);
        got.push({ o: a.o, n: 1, rate: rate, outfit: k === 2, cost: c }); P -= c;
        if (k === 2) st = st.bare; else if (rate) st = st.next;
      }
      for (i = bulk.length - 1; i >= 0; i--) if (groundPick[i][P]) { var b = bulk[i]; got.push({ o: b.o, n: b.n, rate: 0, cost: b.o.price * b.n }); P -= b.o.price * b.n; }
      if (unlimited) { var n = Math.floor(P / base.price); if (n) { got.push({ o: base, n: n, rate: 0, cost: n * base.price }); P -= n * base.price; } }
      return { items: got, rest: P };
    }
    /* 현금 → 펄 (쿠폰·크론석이 붙지 않은 펄 상자) */
    /* 한정 상자를 먼저 두어, 펄이 같으면 증정품이 붙은 한정 상자를 고른다 */
    var boxes = plain.concat(regular.map(function (r) { return { name: "펄 상자 " + r[0].toLocaleString("ko-KR") + "원", price: r[0], pearls: r[1], left: Infinity, regular: true, limitText: "" }; }));
    var g = null, gp = null, gcap = -1;
    function cashTable(B) {
      if (B <= gcap) return;
      gcap = B; g = new Int32Array(B + 1); gp = [];
      boxes.forEach(function (o) {
        var c = o.price / UNIT, cnt = new Int32Array(B + 1), b;
        if (o.left === Infinity) {
          for (b = c; b <= B; b++) if (g[b - c] + o.pearls > g[b]) { g[b] = g[b - c] + o.pearls; cnt[b] = cnt[b - c] + 1; }
        } else {
          var h = g.slice();
          for (b = c; b <= B; b++) for (var n = 1; n <= o.left && n * c <= b; n++) if (g[b - n * c] + n * o.pearls > h[b]) { h[b] = g[b - n * c] + n * o.pearls; cnt[b] = n; }
          g = h;
        }
        gp.push(cnt);
      });
    }
    function cashTrace(b) {
      var got = [];
      for (var i = boxes.length - 1; i >= 0; i--) { var n = gp[i][b]; if (n) { got.push({ o: boxes[i], n: n }); b -= n * boxes[i].price / UNIT; } }
      return { items: got, rest: b };
    }
    function subsets(a) { var r = [[]]; a.forEach(function (x) { r = r.concat(r.map(function (y) { return y.concat(x); })); }); return r; }
    var specialSets = subsets(special.reduce(function (a, o) { return a.concat(o); }, []));
    var giverSets = subsets(givers.concat(forced));
    function couponsOf(set, gs) {
      return clip(RATES.map(function (r) { return set.concat(gs).reduce(function (n, o) { return n + (o.coupon[r] || 0); }, owned[r] || 0); }).concat(owned.outfit || 0));
    }
    var starts = [];
    specialSets.forEach(function (set) { giverSets.forEach(function (gs) { starts.push(couponsOf(set, gs)); }); });
    var f = null, fcap = -1;
    function table(P) {
      groundTable(P);
      if (fcap < cap) { fcap = cap; f = couponTable(starts, false).f; }
    }
    function solve(won) {
      var B = Math.floor(won / UNIT), best = null;
      cashTable(B);
      var plans = [];
      specialSets.forEach(function (set) {
        var c = 0, P = own, K = 0, req = [], ok = true;
        set.forEach(function (o) {
          c += o.price / UNIT; P += o.pearls; K += o.cron;
          if (o.need) { if (!needed[o.name]) ok = false; else if (needed[o.name] !== "done") req.push(needed[o.name]); }
        });
        if (!ok || c > B) return;
        P += g[B - c];
        /* Step2 상자의 펄은 Step1을 산 뒤에 들어오므로 그 전에 Step1을 살 펄이 있어야 함 */
        var early = P - set.reduce(function (s, o) { return s + (o.need && needed[o.name] !== "done" ? o.pearls : 0); }, 0);
        plans.push({ set: set, b: B - c, P: P, K: K, req: req, early: early });
      });
      table(plans.reduce(function (m, x) { return Math.max(m, x.P); }, 0));
      plans.forEach(function (x) {
        giverSets.forEach(function (gs) {
          if (x.req.some(function (r) { return gs.indexOf(r) < 0; })) return;
          var cost = 0, K = x.K;
          gs.forEach(function (o) { cost += o.price; K += o.cron; });
          if (cost > x.P) return;
          if (x.req.length && x.req.reduce(function (s, r) { return s + r.price; }, 0) > x.early) return;
          var s = couponsOf(x.set, gs), total = K + f[s.join()][x.P - cost];
          if (!best || total > best.total + 1e-7) best = { total: total, x: x, gs: gs, s: s, P: x.P - cost };
        });
      });
      var t = trace(best.s, best.P), c = cashTrace(best.x.b);
      var merged = [];
      t.items.forEach(function (i) {
        var same = merged.filter(function (m) { return m.o === i.o && m.rate === i.rate && !m.outfit === !i.outfit; })[0];
        if (same) { same.n += i.n; same.cost += i.cost; } else merged.push(i);
      });
      return {
        total: best.total, pearls: best.x.P, rest: t.rest, cashRest: won - (B - c.rest) * UNIT, spent: (B - c.rest) * UNIT,
        rate: B > c.rest ? best.total / ((B - c.rest) * UNIT) : 0,
        cash: best.x.set.map(function (o) { return { o: o, n: 1 }; }).concat(c.items).sort(function (a, b) { return (a.o.need ? 1 : 0) - (b.o.need ? 1 : 0) || b.o.price - a.o.price; }),
        first: best.gs.map(function (o) { return { o: o, n: 1, rate: 0, cost: o.price }; }),
        items: merged.sort(function (a, b) { return b.rate - a.rate || b.o.cron / b.o.price - a.o.cron / a.o.price; })
      };
    }
    /* 비교용: 상시 펄 상자만 사서 낱개로 살 때 */
    function naive(won) {
      if (!base) return 0;
      var b = won, P = 0;
      regular.slice().reverse().forEach(function (r) { var n = Math.floor(b / r[0]); P += n * r[1]; b -= n * r[0]; });
      return Math.floor((P + own) / base.price) * base.cron;
    }
    /* 10,000원 안에서 조금 보태면 상자를 하나 더 살 수 있는 가장 적은 금액 */
    function more(won, max) {
      var here = solve(won), now = Math.floor(won / UNIT) * UNIT;
      for (var w = now + UNIT; w <= Math.min(max, now + 10000); w += UNIT) {
        var x = solve(w), add = x.cash.filter(function (i) { return !here.cash.some(function (h) { return h.o === i.o && h.n >= i.n; }); });
        if (!add.length || x.cashRest || x.pearls <= here.pearls) continue;
        if (w - now < 10000 || add.some(function (i) { return !i.o.regular; })) return { won: w, add: add, plan: x };
      }
      return null;
    }
    /* 근처(±10%, 최소 1만·최대 5만 원)에서 1만 원당 크론석이 가장 높은 금액 */
    function near(won, max) {
      var gap = Math.ceil(Math.min(50000, Math.max(10000, won * 0.1)) / UNIT) * UNIT, now = Math.floor(won / UNIT) * UNIT;
      var lo = Math.max(UNIT, now - gap, Math.ceil(now * 0.7 / UNIT) * UNIT), hi = Math.min(max, now + gap), best = null;
      solve(hi); /* 표를 한 번만 만들도록 가장 큰 금액부터 */
      for (var w = hi; w >= lo; w -= UNIT) {
        var x = solve(w);
        if (!x.cashRest && (!best || x.rate > best.plan.rate + 1e-9)) best = { won: w, plan: x };
      }
      return best && { won: best.won, plan: best.plan, lo: lo, hi: hi };
    }
    /* 남는 펄로 낱개를 사게 될 때, 조금(10%, 최소 3만·최대 5만 원) 보태면 낱개보다 효율 좋은 상품을 하나 더 살 수 있는 가장 적은 금액.
       지금 추천한 상품은 모두 그대로 살 수 있어야 한다 [만두] */
    function insteadOfSingles(won, max) {
      var here = solve(won), now = Math.floor(won / UNIT) * UNIT;
      if (!here.items.some(function (i) { return i.o === base; })) return null;
      var count = function (r, o) { return r.first.concat(r.items).reduce(function (n, i) { return n + (i.o === o ? i.n : 0); }, 0); };
      var hi = Math.min(max, now + Math.ceil(Math.min(50000, Math.max(30000, won * 0.1)) / UNIT) * UNIT);
      solve(hi); /* 표를 한 번만 만들도록 가장 큰 금액부터 */
      for (var w = now + UNIT; w <= hi; w += UNIT) {
        var x = solve(w);
        if (x.cashRest || here.first.concat(here.items).some(function (i) { return i.o !== base && count(x, i.o) < count(here, i.o); })) continue;
        var add = x.items.filter(function (i) { return i.o !== base && count(x, i.o) > count(here, i.o) && i.o.cron * i.n / i.cost > base.cron / base.price * 1.2; });
        if (add.length) return { won: w, add: add, plan: x };
      }
      return null;
    }
    return { solve: solve, naive: naive, more: more, near: near, insteadOfSingles: insteadOfSingles, base: base };
  }
  var api = { offers: offers, solver: solver, cronOf: cronOf, cut: cut, REGULAR: REGULAR };
  if (typeof module !== "undefined") module.exports = api; else root.Kron = api;
})(this);
(function(){
"use strict";
var $=function(i){return root.getElementById(i)},KEY="kron_calc",MAX=5000000,AMOUNTS=[10000,30000,50000,100000,200000,300000,500000,1000000];
var fmt=function(n){return Math.round(n).toLocaleString("ko-KR")};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})};
var short=function(s){return s.replace("[2026 베스트 컬렉션]","").replace(/^\s+/,"")};
var man=function(w){return w>=10000&&w%10000===0?fmt(w/10000)+"만 원":fmt(w)+"원"};
var silver=function(c){var e=c*VAL.silver/1e8;return(e>=100?fmt(e):e.toFixed(1))+"억"};
var md=function(d){return d?(+d.slice(5,7))+"/"+(+d.slice(8,10)):"상시"};
var today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
var SHOP,VAL,st={won:100000,own:0,c50:0,c40:0,c30:0,c20:0,c10:0,daily:true,newbie:false,bought:{}};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
var list,sol;
function rebuild(){
 list=Kron.offers(SHOP,VAL,today,{daily:st.daily,newbie:st.newbie,bought:st.bought});
 sol=Kron.solver(list,{pearls:st.own,coupons:{40:st.c40,30:st.c30,20:st.c20,10:st.c10,outfit:st.c50}});
}
function key(o){return o.name+"|"+o.date}
/* 구매 목록 한 줄. 구매 횟수가 정해진 상품은 '이미 구매' 체크칸을 붙인다 */
function row(i,extra,cost,gain){
 var o=i.o,name=esc(short(o.name))+(i.n>1?'<span class="cnt">× '+fmt(i.n)+'</span>':'');
 return'<li><span>'+(o.regular||o.limit>99?'<span class="nock"></span>'+name:'<label><input type="checkbox" data-buy="'+esc(key(o))+'" data-n="'+i.n+'" aria-label="'+esc(o.name)+' 이미 구매">'+name+'</label>')+extra+'</span><span class="num">'+cost+'</span><span class="num gain dim">'+gain+'</span></li>';
}
function boxRow(i){return row(i,couponText(i.o)+(i.o.cron?'<span class="tag">크론석 '+fmt(i.o.cron)+'</span>':''),man(i.o.price*i.n),"+"+fmt(i.o.pearls*i.n)+"펄")}
function itemRow(i,up){return row(i,(up&&i.o===sol.base?'<span class="tag">'+fmt(up.won-st.won)+'원 보태면 더 좋음</span>':"")+(i.rate?'<span class="tag">'+(i.outfit?'의상 ':'')+i.rate+'% 쿠폰 사용</span>':"")+couponText(i.o),fmt(i.cost)+"펄","크론석 "+fmt(i.o.cron*i.n))}
function hadRows(pearl){
 return list.filter(function(o){return(o.cur==="펄")===pearl&&o.left<o.limit}).map(function(o){
  var n=o.limit-o.left,k=esc(key(o)),rate=Object.keys(o.coupon||{})[0];
  return'<li class="had"><span><label><input type="checkbox" checked data-buy="'+k+'" aria-label="'+esc(o.name)+' 이미 구매"><s>'+esc(short(o.name))+'</s></label>'
   +(o.limit>1?'<input type="number" min="0" max="'+o.limit+'" value="'+n+'" data-k="'+k+'" aria-label="'+esc(o.name)+' 산 횟수"> / '+o.limit+'회':'')
   +(rate?'<small class="dim"> 안 쓴 '+rate+'% 쿠폰은 가진 쿠폰에 입력</small>':'')+'</span><span class="num">이미 구매</span><span class="num gain dim">'+(o.left?fmt(o.left)+'회 더 가능':'계산에서 제외')+'</span></li>'}).join("");
}
function step(t,s,rows){return rows?'<div class="step"><h3>'+t+'<small>'+s+'</small></h3><ul class="buy">'+rows+'</ul></div>':""}
function couponText(o){return Object.keys(o.coupon||{}).map(function(r){return'<span class="tag">'+r+'% 쿠폰</span>'}).join("")+(o.cond?'<span class="tag">'+esc(o.cond)+'</span>':"")}
function names(add){return add.map(function(i){return i.o.regular?i.o.name:short(i.o.name)}).join(", ")}
function advice(r,near,up){
 var m=sol.more(st.won,MAX),h="",tag=function(w){return near&&near.won===w?'<span class="tag">근처 추천 금액</span>':''};
 if(up)h+='<p><span><b>'+fmt(up.won-st.won)+'원 더 보태면 '+esc(names(up.add))+'까지 구매'+tag(up.won)+'</b><small>크론석 +'+fmt(up.plan.total-r.total)+'개, 1만 원당 '+fmt(r.rate*1e4)+' → '+fmt(up.plan.rate*1e4)+'개</small></span><button type="button" data-more="'+up.won+'">'+fmt(up.won)+'원으로 보기</button></p>';
 if(m&&!(up&&up.won===m.won)){var g=m.plan.total-r.total;
  h+='<p><span><b>'+fmt(m.won-st.won)+'원만 보태서 '+esc(names(m.add))+' 하나 더'+tag(m.won)+'</b><small>전체 펄 '+fmt(r.pearls)+' → '+fmt(m.plan.pearls)+', 크론석 '+(g>=.5?'+'+fmt(g)+'개':'은 그대로, 남는 펄은 다음 구매에 사용')+'</small></span><button type="button" data-more="'+m.won+'">'+fmt(m.won)+'원으로 보기</button></p>'}
 if(near&&near.won!==st.won&&(!m||m.won!==near.won)&&(!up||up.won!==near.won)&&(near.won===r.spent||near.plan.rate>r.rate*1.002)){
  h+='<p><span><b>근처 추천 금액 '+fmt(near.won)+'원</b><small>'+(near.won===r.spent?'크론석은 그대로, '+fmt(st.won-near.won)+'원 절약. 1만 원당 ':'1만 원당 '+fmt(r.rate*1e4)+' → ')+fmt(near.plan.rate*1e4)+'개, 크론석 '+fmt(near.plan.total)+'개. '+fmt(near.lo)+'~'+fmt(near.hi)+'원 중 가장 효율적</small></span><button type="button" data-more="'+near.won+'">'+fmt(near.won)+'원으로 보기</button></p>'}
 return h?'<div class="more">'+h+'</div>':"";
}
function compare(near){
 var ws=[1,.75,.5,.25].map(function(f){return f===1?st.won:Math.floor(st.won*f/1e4)*1e4}).filter(function(w){return w>=1e4});
 if(near)ws.push(near.won);
 ws=ws.filter(function(w,i){return ws.indexOf(w)===i}).sort(function(a,b){return b-a});
 $("cmp").hidden=ws.length<2;
 $("less").innerHTML='<thead><tr><th>금액</th><th class="num">크론석</th><th class="num">1만 원당</th></tr></thead><tbody>'+ws.map(function(w){var x=sol.solve(w);
  return'<tr data-w="'+w+'"'+(w===st.won?' class="on"':"")+'><td>'+man(w)+(near&&w===near.won?'<span class="tag">추천</span>':"")+'</td><td class="num">'+fmt(x.total)+'</td><td class="num"><b>'+fmt(x.rate*1e4)+'</b></td></tr>'}).join("")+"</tbody>";
}
function totalRow(cost,gain){return'<li class="total"><span>합계</span><span class="num">'+cost+'</span><span class="num gain">'+gain+'</span></li>'}
function result(){
 if(st.won<1000)$("cmp").hidden=true;
 if(st.won<1000&&!st.own){$("result").innerHTML='<p class="note">1,000원 이상 입력하면 구매 목록이 나옵니다.</p>';return}
 var near=st.won>=1000?sol.near(st.won,MAX):null,r=sol.solve(st.won),up=st.won>=1000?sol.insteadOfSingles(st.won,MAX):null;
 if(st.won>=1000)compare(near);
 var h='<div class="sum"><div><span>크론석 기대값</span><b>'+fmt(r.total)+'개</b></div><div><span>은화로</span><b>'+silver(r.total)+'</b></div><div><span>1만 원당</span><b>'+(r.spent?fmt(r.rate*1e4)+'개':'-')+'</b></div><div><span>전체 펄'+(st.own?' (가진 펄 포함)':'')+'</span><b>'+fmt(r.pearls)+'펄</b></div></div>'+(st.won>=1000?advice(r,near,up):'');
 var cost=function(a){return a.reduce(function(t,i){return t+i.cost},0)};
 var boxes=function(need){return r.cash.filter(function(i){return!!i.o.need===need}).map(boxRow).join("")};
 var buy=function(a){return a.map(function(i){return itemRow(i,up)}).join("")};
 var s1=boxes(false),had=hadRows(false),hadItems=hadRows(true),s2=buy(r.first),s3=boxes(true),s4=buy(r.items),sum=function(a,need,f){return a.reduce(function(t,i){return t+(!!i.o.need===need?i.o[f]*i.n:0)},0)},k=0,no=function(t){k++;return k+". "+t};
 h+=(s1||had?step(no("펄 충전"),"이미 샀으면 체크",(s1?s1+totalRow(man(sum(r.cash,false,"price")),"+"+fmt(sum(r.cash,false,"pearls"))+"펄"):"")+had):"")
  +(s2?step(no("먼저 구매"),"쿠폰·조건 상품",s2):"")
  +(s3?step(no("추가 충전"),"Step1을 산 뒤 열림",s3):"")
  +(s4||hadItems?step(no("크론석 구매"),"이미 샀으면 체크",(s4?s4+totalRow(fmt(cost(r.items))+"펄","크론석 "+fmt(r.items.reduce(function(t,i){return t+i.o.cron*i.n},0))):"")+hadItems):"");
 if(!k||(!s1&&!s2&&!s3&&!s4))h+='<p class="note">이 금액으로는 크론석이 나오는 상품을 살 수 없습니다.</p>';
 var left=[];if(r.rest)left.push("남는 펄 "+fmt(r.rest));if(r.cashRest)left.push("남는 돈 "+fmt(r.cashRest)+"원");
 h+='<p class="note">'+"쓴 펄 "+fmt(cost(r.first)+cost(r.items))+" / 전체 펄 "+fmt(r.pearls)+". "+(left.length?left.join(", ")+". ":"")+"확률 상자는 평균값이라 실제 결과는 다를 수 있습니다.</p>";
 $("result").innerHTML=h;
}
function quick(){
 $("quick").innerHTML='<thead><tr><th>금액</th><th class="num">최대 크론석</th><th class="num">은화로</th><th class="num">1만 원당</th><th class="num">상시 펄 상자 + 낱개로 사면</th></tr></thead><tbody>'+AMOUNTS.map(function(w){
  var r=sol.solve(w);return'<tr data-w="'+w+'"'+(w===st.won?' class="on"':"")+'><td>'+man(w)+'</td><td class="num"><b>'+fmt(r.total)+'</b></td><td class="num">'+silver(r.total)+'</td><td class="num">'+fmt(r.rate*1e4)+'</td><td class="num dim">'+fmt(sol.naive(w))+'</td></tr>'}).join("")+"</tbody>";
}
function contents(p){
 var j=function(a){return a.map(function(x){return esc(x[0])+(x[1]>1?" "+fmt(x[1])+"개":"")}).join(", ")},s=j(p.items||[]);
 if(p.options)s+=(s?" / ":"")+p.pick+"종 선택: "+j(p.options);
 if(p.bonus&&p.bonus.length)s+=" / 증정: "+j(p.bonus);
 return s;
}
function eff(){
 var full=Kron.offers(SHOP,VAL,today,{daily:st.daily,newbie:st.newbie});
 var a=full.filter(function(o){return o.cur==="펄"&&o.cron>0}).sort(function(x,y){return y.cron/y.price-x.cron/x.price});
 var c=full.filter(function(o){return o.cur!=="펄"&&o.pearls>0}).sort(function(x,y){return y.pearls/y.price-x.pearls/x.price});
 var cell=function(o){var k=key(o);return o.limit>99?'<td class="num dim">제한 없음</td>':'<td class="num"><input type="number" min="0" max="'+o.limit+'" data-k="'+esc(k)+'" value="'+(st.bought[k]||0)+'" aria-label="'+esc(o.name)+' 산 횟수"> / '+o.limit+'</td>'};
 $("eff").innerHTML='<thead><tr><th>상품</th><th class="num opt2">정가</th><th class="num">할인</th><th class="num">판매가</th><th class="num">크론석</th><th class="num">1,000펄당</th><th>판매 종료</th><th class="num">산 횟수</th></tr></thead><tbody>'
 +a.map(function(o){return'<tr><td class="name">'+esc(short(o.name))+couponText(o)+'<div class="items">'+contents(o)+'</div></td><td class="num opt2">'+(o.list?fmt(o.list):"-")+'</td><td class="num">'+(o.disc?o.disc+"%":"-")+'</td><td class="num">'+fmt(o.price)+'펄</td><td class="num">'+fmt(o.cron)+'</td><td class="num"><b>'+fmt(o.cron/o.price*1000)+'</b></td><td>'+md(o.end)+'</td>'+cell(o)+'</tr>'}).join("")
 +'<tr><th>펄 상자</th><th class="num opt2"></th><th class="num"></th><th class="num">판매가</th><th class="num">크론석</th><th class="num">1만 원당 펄</th><th>판매 종료</th><th class="num">산 횟수</th></tr>'
 +c.map(function(o){return'<tr><td class="name">'+esc(o.name)+couponText(o)+'<div class="items">'+contents(o)+'</div></td><td class="num opt2">-</td><td class="num">-</td><td class="num">'+man(o.price)+'</td><td class="num">'+(o.cron?fmt(o.cron):"-")+'</td><td class="num"><b>'+fmt(o.pearls/o.price*1e4)+'</b></td><td>'+md(o.end)+'</td>'+cell(o)+'</tr>'}).join("")+"</tbody>";
}
function log(){
 var nos=Object.keys(SHOP.notices).sort(function(a,b){return b-a});
 $("log").innerHTML=nos.map(function(no,i){var v=SHOP.notices[no];
  return'<details'+(i?"":" open")+'><summary>'+v.date.replace(/-/g,".")+'<span>상품 '+v.items.length+'개</span></summary><div class="scroll"><table><thead><tr><th>상품</th><th class="num">정가</th><th class="num">할인</th><th class="num">판매가</th><th>판매 기간</th><th>구매 제한</th></tr></thead><tbody>'
  +v.items.map(function(p){var u=p.cur==="펄"?"펄":"원",c=contents(p);return'<tr><td class="name">'+esc(p.name)+(c&&c!==esc(p.name)?'<div class="items">'+c+'</div>':"")+'</td><td class="num">'+(p.list?fmt(p.list):"-")+'</td><td class="num">'+(p.disc?p.disc+"%":"-")+'</td><td class="num">'+(p.price?fmt(p.price)+u:"-")+'</td><td style="white-space:nowrap">'+md(p.date)+" ~ "+md(p.end)+'</td><td>'+esc(p.limit||"-")+'</td></tr>'}).join("")
  +'</tbody></table></div><p class="note"><a href="https://www.kr.playblackdesert.com/ko-KR/News/Detail?groupContentNo='+no+'&countryType=ko-KR">공식 공지 보기</a></p></details>'}).join("");
}
function basis(){
 var pass=VAL.unit["데일리 스페셜 패스"];
 $("basis").innerHTML=["크론석이 아닌 아이템은 0으로 계산","크론석 1개 = 은화 "+fmt(VAL.silver/1e4)+"만","확률 상자는 공식 확률표로 구한 평균 크론석 (낱개 기준 대장장이의 공방 상자 "+fmt(VAL.unit["대장장이의 공방 상자"][0])+"개, 황금빛 보화 상자 "+fmt(VAL.unit["황금빛 보화 상자"][0])+"개)","프리미엄 의상 선택 상자 1개 = 크론석 993개","크론석의 축복 = 하루 300개, 기간 내내 매일 접속했을 때","데일리 스페셜 패스 = "+fmt(pass[0])+"개 ("+pass[1]+")","1만 원당 크론석은 실제로 쓰는 돈 기준. 1,000원 낱개 상자는 추천하지 않음","상시 펄 상자는 1만 원 165펄, 5만 원 860펄, 10만 원 1,760펄로 계산하고 구매 횟수 제한은 없다고 봄","할인 쿠폰은 판매가에 한 번 더 적용, 상품 1회 구매에 1장. 유효기간이 짧아 받은 날 쓰는 것으로 계산","의상 50% 쿠폰은 프리미엄 의상 선택 상자 묶음 같은 의상 상품에만 적용","주간 제한 상품은 이번 주 횟수까지만 계산","펄 상점 공지는 매주 수요일 오전 9시, 오후 1시쯤 확인해 갱신"].map(function(x){return"<li>"+x+"</li>"}).join("");
}
function setBought(k,n){
 var o=list.filter(function(x){return key(x)===k})[0];
 n=Math.min(o?o.limit:99,Math.max(0,Math.floor(n)||0));
 if(n)st.bought[k]=n;else delete st.bought[k];
 draw(true);return n;
}
function marks(){Array.prototype.forEach.call(root.querySelectorAll("#q button"),function(b){b.setAttribute("aria-pressed",String(+b.dataset.w===st.won))})}
function draw(all){if(all){rebuild();quick();}else Array.prototype.forEach.call(root.querySelectorAll("#quick tbody tr"),function(t){t.className=+t.dataset.w===st.won?"on":""});result();marks();save()}
function setWon(w,typed){st.won=Math.min(MAX,Math.max(0,w||0));if(!typed||st.won!==w)$("won").value=st.won?fmt(st.won):"";draw(false)}
function start(shop,val){
 SHOP=shop;VAL=val;
 var last=Object.keys(shop.notices).sort(function(a,b){return b-a})[0];
 $("when").textContent=shop.notices[last].date.replace(/-/g,".")+" 펄 상점 기준";
 $("q").innerHTML=AMOUNTS.map(function(w){return'<button type="button" data-w="'+w+'">'+fmt(w/1e4)+'만</button>'}).join("");
 $("q").addEventListener("click",function(e){if(e.target.dataset.w)setWon(+e.target.dataset.w)});
 $("won").addEventListener("input",function(){var w=+this.value.replace(/\D/g,"");this.value=w?fmt(w):"";setWon(w,true)});
 $("form").addEventListener("submit",function(e){e.preventDefault()});
 $("own").value=st.own||"";["c50","c40","c30","c20","c10"].forEach(function(k){$(k).value=st[k]});$("daily").checked=st.daily;$("newbie").checked=st.newbie;
 $("own").addEventListener("input",function(){st.own=Math.min(50000,Math.max(0,Math.floor(+this.value)||0));draw(true)});
 ["c50","c40","c30","c20","c10"].forEach(function(k){$(k).addEventListener("change",function(){st[k]=+this.value;draw(true)})});
 ["daily","newbie"].forEach(function(k){$(k).addEventListener("change",function(){st[k]=this.checked;eff();draw(true)})});
 $("result").addEventListener("click",function(e){var w=e.target.dataset.more;if(w)setWon(+w)});
 ["quick","less"].forEach(function(id){$(id).addEventListener("click",function(e){var t=e.target.closest("tr[data-w]");if(t){setWon(+t.dataset.w);$("result").scrollIntoView({block:"nearest"})}})});
 $("result").addEventListener("change",function(e){var t=e.target,k=t.dataset.buy,n;
  if(k)n=t.checked?(st.bought[k]||0)+ +t.dataset.n:0;else if(t.dataset.k){k=t.dataset.k;n=+t.value}else return;
  setBought(k,n);eff();
  var f=Array.prototype.filter.call($("result").querySelectorAll("input"),function(x){return(t.dataset.buy?x.dataset.buy:x.dataset.k)===k})[0];if(f)f.focus({preventScroll:true})});
 $("eff").addEventListener("change",function(e){var k=e.target.dataset.k;if(k)e.target.value=setBought(k,+e.target.value)});
 [["t1","now"],["t2","log"]].forEach(function(x){$(x[0]).addEventListener("click",function(){[["t1","now"],["t2","log"]].forEach(function(y){var on=y[0]===x[0];$(y[0]).setAttribute("aria-selected",String(on));$(y[1]).hidden=!on})})});
 $("won").value=fmt(st.won);eff();log();basis();draw(true);
}
var get=function(u){return fetch(BASE+u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(u);return r.json()})};
/* 생방송 여부: 저장소의 live 작업이 10분마다 확인해 live.json에 남긴다. 열어 둔 화면은 5분마다 다시 읽는다 */
function live(){
 get("../live.json?t="+Math.floor(Date.now()/3e5)).then(function(d){
  var on=d.live===true;$("live").hidden=!on;$("yt").className=on?"on":"";
  $("yt").href=on&&/^https:\/\/www\.youtube\.com\//.test(d.url)?d.url:"https://www.youtube.com/@BDODictionary"}).catch(function(){});
}
live();setInterval(live,3e5);
if(null)start(null.shop,null.values);
else Promise.all([get("data/shop.json"),get("data/values.json")]).then(function(a){start(a[0],a[1])}).catch(function(){$("app").innerHTML='<p class="err">펄 상점 데이터를 불러오지 못했습니다. 새로고침해 주세요.</p>'});
})();
})();
