/* 크론석 최대 구매 조합 계산. 브라우저(window.Kron)와 node(module.exports) 양쪽에서 사용 */
(function (root) {
  "use strict";
  var UNIT = 1000; // 현금 계산 단위(원)
  var REGULAR = [[1000, 16], [10000, 165], [30000, 505], [50000, 860], [100000, 1760], [200000, 3625]]; // 상시 펄 상자
  var CRON = /^크론석(?: 상자| 꾸러미)?(?: - )?\s*([\d,]*)개?$/;
  var RATES = [30, 20, 10];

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
          cron: cron, pearls: pearlsOf(all), coupon: coupon, need: p.need || null, noCoupon: !!p.noCoupon,
          items: p.items, bonus: p.bonus, options: p.options, pick: p.pick
        });
      });
    });
    return out;
  }

  function cut(price, rate) { return Math.floor(price * (100 - rate) / 100 + 1e-9); }

  function solver(list, opt) {
    opt = opt || {};
    var owned = opt.coupons || {}, own = opt.pearls || 0;
    var cash = list.filter(function (o) { return o.cur === "Acoin" && o.left > 0; });
    var pearl = list.filter(function (o) { return o.cur === "펄" && o.left > 0 && o.cron > 0; });
    var special = cash.filter(function (o) { return o.cron > 0 || o.need || Object.keys(o.coupon).length; });
    var plain = cash.filter(function (o) { return special.indexOf(o) < 0 && o.pearls > 0; });
    var givers = pearl.filter(function (o) { return Object.keys(o.coupon).length && o.left === 1; });
    var needed = {};
    special.forEach(function (o) {
      if (!o.need) return;
      var t = list.filter(function (x) { return x.cur === "펄" && x.name.indexOf(o.need) === 0; })[0];
      needed[o.name] = !t ? null : t.left > 0 ? t : "done"; // 이미 샀으면 조건 충족
    });
    var forced = [];
    special.forEach(function (o) { var t = needed[o.name]; if (t && t !== "done" && forced.indexOf(t) < 0) forced.push(t); });

    // 무제한급 낱개보다 못한 상품은 제외 (같은 펄로 낱개를 사는 쪽이 항상 이득)
    var base = pearl.filter(function (o) { return o.left >= 1000; }).sort(function (a, b) { return b.cron / b.price - a.cron / a.price; })[0];
    function beaten(o, price) { return base && o !== base && o.cron <= Math.floor(price / base.price) * base.cron; }

    var maxC = RATES.map(function (r) {
      var n = owned[r] || 0;
      special.concat(givers).forEach(function (o) { n += o.coupon[r] || 0; });
      return Math.min(n, 6);
    });
    var W = [1, maxC[0] + 1, (maxC[0] + 1) * (maxC[1] + 1)];
    var S = W[2] * (maxC[2] + 1);
    function digits(s) { return [s % W[1], Math.floor(s / W[1]) % (maxC[1] + 1), Math.floor(s / W[2])]; }

    var body = pearl.filter(function (o) { return givers.indexOf(o) < 0 && forced.indexOf(o) < 0; });
    var layers = [];
    body.forEach(function (o) {
      var plainOk = !beaten(o, o.price), canCut = !o.noCoupon && S > 1 && !beaten(o, cut(o.price, 30));
      if (!plainOk && !canCut) return;
      var left = o.left, couponCopies = canCut && o.price >= 300 ? Math.min(left, maxC[0] + maxC[1] + maxC[2]) : 0;
      for (var i = 0; i < couponCopies; i++) {
        var acts = [];
        if (plainOk) acts.push({ o: o, n: 1, cost: o.price, d: 0, rate: 0 });
        RATES.forEach(function (r, k) { if (maxC[k]) acts.push({ o: o, n: 1, cost: cut(o.price, r), d: W[k], k: k, rate: r }); });
        layers.push(acts);
      }
      left -= couponCopies;
      if (!plainOk) return;
      if (o === base) { layers.unlimited = o; return; }
      for (var b = 1; left > 0; b *= 2) { var n = Math.min(b, left); layers.push([{ o: o, n: n, cost: o.price * n, d: 0, rate: 0 }]); left -= n; }
    });
    var dig = []; for (var s0 = 0; s0 < S; s0++) dig.push(digits(s0));

    var f = null, choice = null, cap = -1;
    function table(P) {
      if (P <= cap) return;
      cap = P;
      f = []; choice = [];
      var s, p;
      for (s = 0; s < S; s++) {
        f.push(new Float64Array(P + 1));
        if (layers.unlimited) for (p = 0; p <= P; p++) f[s][p] = Math.floor(p / base.price) * base.cron;
      }
      layers.forEach(function (acts) {
        var g = [], pick = [], s, p, a;
        for (s = 0; s < S; s++) { g.push(Float64Array.from(f[s])); pick.push(new Uint8Array(P + 1)); }
        for (a = 0; a < acts.length; a++) {
          var act = acts[a], gain = act.o.cron * act.n, c = act.cost;
          for (s = 0; s < S; s++) {
            if (act.rate && !dig[s][act.k]) continue;
            var from = f[s - act.d], to = g[s], pk = pick[s];
            for (p = c; p <= P; p++) { var v = from[p - c] + gain; if (v > to[p] + 1e-7) { to[p] = v; pk[p] = a + 1; } }
          }
        }
        f = g; choice.push(pick);
      });
    }
    function trace(s, P) {
      var got = [];
      for (var i = layers.length - 1; i >= 0; i--) {
        var a = choice[i][s][P];
        if (a) { var act = layers[i][a - 1]; got.push({ o: act.o, n: act.n, rate: act.rate, cost: act.cost }); P -= act.cost; s -= act.d; }
      }
      if (layers.unlimited) { var n = Math.floor(P / base.price); if (n) { got.push({ o: base, n: n, rate: 0, cost: n * base.price }); P -= n * base.price; } }
      return { items: got, rest: P };
    }

    // 현금 → 펄 (쿠폰·크론석이 붙지 않은 펄 상자)
    // 한정 상자를 먼저 두어, 펄이 같으면 증정품이 붙은 한정 상자를 고른다
    var boxes = plain.concat(REGULAR.map(function (r) { return { name: "펄 상자 " + r[0].toLocaleString("ko-KR") + "원", price: r[0], pearls: r[1], left: Infinity, regular: true, limitText: "" }; }));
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

    function solve(won) {
      var B = Math.floor(won / UNIT), best = null;
      cashTable(B);
      var plans = [];
      specialSets.forEach(function (set) {
        var c = 0, P = own, K = 0, cp = RATES.map(function (r) { return owned[r] || 0; }), req = [], ok = true;
        set.forEach(function (o) {
          c += o.price / UNIT; P += o.pearls; K += o.cron;
          RATES.forEach(function (r, k) { cp[k] += o.coupon[r] || 0; });
          if (o.need) { if (!needed[o.name]) ok = false; else if (needed[o.name] !== "done") req.push(needed[o.name]); }
        });
        if (!ok || c > B) return;
        P += g[B - c];
        // Step2 상자의 펄은 Step1을 산 뒤에 들어오므로 그 전에 Step1을 살 펄이 있어야 함
        var early = P - set.reduce(function (s, o) { return s + (o.need && needed[o.name] !== "done" ? o.pearls : 0); }, 0);
        plans.push({ set: set, b: B - c, P: P, K: K, cp: cp, req: req, early: early });
      });
      table(plans.reduce(function (m, x) { return Math.max(m, x.P); }, 0));
      plans.forEach(function (x) {
        giverSets.forEach(function (gs) {
          if (x.req.some(function (r) { return gs.indexOf(r) < 0; })) return;
          var cost = 0, K = x.K, cp = x.cp.slice();
          gs.forEach(function (o) { cost += o.price; K += o.cron; RATES.forEach(function (r, k) { cp[k] += o.coupon[r] || 0; }); });
          if (cost > x.P) return;
          if (x.req.length && x.req.reduce(function (s, r) { return s + r.price; }, 0) > x.early) return;
          var s = 0; cp.forEach(function (n, k) { s += Math.min(n, maxC[k]) * W[k]; });
          var total = K + f[s][x.P - cost];
          if (!best || total > best.total + 1e-7) best = { total: total, x: x, gs: gs, s: s, P: x.P - cost };
        });
      });
      var t = trace(best.s, best.P), c = cashTrace(best.x.b);
      var merged = [];
      t.items.forEach(function (i) {
        var same = merged.filter(function (m) { return m.o === i.o && m.rate === i.rate; })[0];
        if (same) { same.n += i.n; same.cost += i.cost; } else merged.push(i);
      });
      return {
        total: best.total, pearls: best.x.P, rest: t.rest, cashRest: won - (B - c.rest) * UNIT,
        cash: best.x.set.map(function (o) { return { o: o, n: 1 }; }).concat(c.items).sort(function (a, b) { return (a.o.need ? 1 : 0) - (b.o.need ? 1 : 0) || b.o.price - a.o.price; }),
        first: best.gs.map(function (o) { return { o: o, n: 1, rate: 0, cost: o.price }; }),
        items: merged.sort(function (a, b) { return b.rate - a.rate || b.o.cron / b.o.price - a.o.cron / a.o.price; })
      };
    }
    /* 비교용: 상시 펄 상자만 사서 낱개로 살 때 */
    function naive(won) {
      if (!base) return 0;
      var b = won, P = 0;
      REGULAR.slice().reverse().forEach(function (r) { var n = Math.floor(b / r[0]); P += n * r[1]; b -= n * r[0]; });
      return Math.floor((P + own) / base.price) * base.cron;
    }
    /* 조금 더 보태면 1만 원당 크론석이 오르는 금액. 가장 적게 보태는 금액 하나, 30,000원 안에서 가장 좋은 금액 하나 */
    function boost(won, max) {
      var now = Math.floor(won / UNIT) * UNIT, out = [];
      if (now < UNIT || now + UNIT > max) return out;
      var last = Math.min(max, now + 30000), rate = solve(won).total / won, best = null;
      solve(last); // 표를 한 번만 만들도록 가장 큰 금액부터
      for (var w = now + UNIT; w <= last; w += UNIT) {
        var t = solve(w).total;
        if (t / w > (best ? best.rate : rate) * 1.002) best = { won: w, total: t, rate: t / w };
        if (best && !out.length) out.push(best);
      }
      if (best && out[0] !== best) out.push(best);
      if (out.length && out[0].won <= now + 5000) return out;
      // 1,000원짜리 여러 개 대신 한정 상자를 살 수 있게 되는 금액 (펄은 늘지만 크론석은 그대로일 수도 있음)
      var here = solve(won), has = function (x, o) { return x.cash.some(function (i) { return i.o === o; }); }, swap = null;
      for (w = now + UNIT; w <= Math.min(last, now + 5000); w += UNIT) {
        var x = solve(w), fresh = x.cash.some(function (i) { return !i.o.regular && !has(here, i.o); });
        if (!swap && fresh && (x.pearls - here.pearls) / (w - now) > 0.0176) swap = { won: w, total: x.total, rate: x.total / w };
        else if (swap && swap.total <= here.total + 1e-7 && x.total > here.total + 1e-7) { out.unshift({ won: w, total: x.total, rate: x.total / w }); break; }
      }
      if (swap) out.unshift(swap);
      return out.slice(0, 2);
    }
    return { solve: solve, naive: naive, boost: boost, base: base };
  }

  var api = { offers: offers, solver: solver, cronOf: cronOf, cut: cut, REGULAR: REGULAR };
  if (typeof module !== "undefined") module.exports = api; else root.Kron = api;
})(this);
