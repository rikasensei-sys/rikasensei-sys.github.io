// パッと元素クエスト ver3　問題を作る
// どの問題の形も、出す元素・式は choose() で選ぶ。choose() は
//  ・直前の4問に出たものを避ける
//  ・まちがえたもの（リベンジ）が2〜4問あとに来ていれば、それを出す
//  ・図鑑でまだ金になっていないもの、よくまちがえるものを出やすくする
(() => {
const D = DATA, { rnd, shuf, pick, wpick } = PG.U, { fmt, tok, chg } = PG.C;
const R = () => PG.R;
const AR = () => D.AR[R().sub || R().area];      // 今いる区域（無限の塔では、その階の区域）
const ITEMS = a => D.AR[a].inf ? [...new Map(D.INF_AREAS.flatMap(x => D.AR[x].items).map(e => [e.s, e])).values()] : D.AR[a].items;

// ---------- 選ぶ ----------
const weight = e => { const z = S().rec.z[e.s] || { w: 0, r: 0, ng: 0 }; return 1 + Math.min(z.ng, 4) * .5 + (z.w < 3 ? 1 : 0) + (z.r < 3 ? 1 : 0); };
const S = () => PG.S;
function remember(e) { const r = R(); r.recent.push(e.s); if (r.recent.length > 4) r.recent.shift(); }
// list：まず選ぶ候補、wide：使い切ったときと、リベンジを探す広い候補
function choose(list, wide) {
  const r = R(); wide = wide && wide.length ? wide : list;
  const due = r.rev.find(v => v.due <= r.qn && (wide.some(e => e.s === v.s)));
  if (due) { const e = wide.find(x => x.s === due.s); r.revPick = e.s; remember(e); return e; }
  // 番人の部屋の手下：この旅で答えたものを、もう一度出す（復習）
  if (r.foe && r.foe.wave && r.seen.length > 2 && Math.random() < .7) {
    const sv = wide.filter(e => r.seen.includes(e.s) && !r.recent.includes(e.s));
    if (sv.length) { const e = wpick(sv, weight); remember(e); return e; }
  }
  let c = list.filter(e => !r.recent.includes(e.s));
  if (!c.length) c = wide.filter(e => !r.recent.includes(e.s));
  if (!c.length) c = list;
  const e = wpick(c, weight); remember(e); return e;
}
// 敵の得意な元素（pool）を65%で、あとは区域全体から
function pickEl(pool, two) {
  const A = AR(); const MX = A.mixEl || D.EL; const base = (A.mix && Math.random() < A.mix) ? MX : A.items;
  const inA = new Set(A.items.map(e => e.s));
  const pl = pool && pool.filter(k => inA.has(k) || A.mix);
  let list = (pl && pl.length && Math.random() < .65) ? pl.map(k => (A.im && A.im[k]) || D.ITEM[k]).filter(Boolean) : base;
  if (!list.length) list = base;
  let wide = A.mix ? [...A.items, ...MX] : A.items;
  if (two) { list = list.filter(e => e.s.length === 2); wide = wide.filter(e => e.s.length === 2); if (!list.length) list = wide; }
  return choose(list, wide);
}
// 有機の旅の問題（organic.js）から呼ばれる
window.__pick = (list, pool) => choose((pool && pool.length && Math.random() < .65) ? list.filter(e => pool.includes(e.s)) : list, list);
window.__R = () => R();
window.__AR = () => AR();
// 区域8：族とイオン。プールから（なければ元素1〜20から）条件に合う元素を1つ
function pk(pool, ok) {
  let L = (pool || []).map(k => D.ITEM[k]).filter(e => e && e.g && ok(e));
  if (!L.length || Math.random() > .65) L = D.EL.filter(ok);
  return choose(L, D.EL.filter(ok));
}

// ---------- まちがいの選択肢 ----------
function symOpts(t, n) {
  n = n || 4; const tr = D.TRAP[t] || [];
  const near = D.POOL.filter(s => s !== t && (tr.includes(s) || s[0] === t[0] || (t[1] && s[1] === t[1])));
  const out = [t, ...shuf(near).slice(0, n > 4 ? 3 : 2)];
  const rest = shuf(AR().items.map(e => e.s).concat(D.EL.map(e => e.s)).filter(s => !out.includes(s)));
  while (out.length < n) { const x = rest.pop(); if (!out.includes(x)) out.push(x); }
  return shuf(out);
}
// にせ記号：大文字小文字のまちがいなど、実在しない記号
function fakes(real, k) {
  const out = new Set(); const L = 'abcdefghiklmnoprstuy'; let g = 0;
  const src = AR().items[0].fm ? D.EL : AR().items;
  while (out.size < k && g++ < 300) {
    const b = pick(src).s; const m = rnd(4); let f;
    if (m === 0) f = b.length > 1 ? b.toUpperCase() : b.toLowerCase();
    else if (m === 1) f = b.toLowerCase();
    else if (m === 2 && b.length > 1) f = b[0].toLowerCase() + b[1].toUpperCase();
    else f = b[0] + L[rnd(L.length)];
    if (f !== real && !D.ALL.includes(f)) out.add(f);
  }
  return [...out];
}
// 記号の組み立てのパーツ（大文字・小文字・まぎらわしい2文字目）
function tiles(t, n) {
  n = n || 6; const set = [...t];
  if (t.length === 2) set.push(t[0].toLowerCase(), t[1].toUpperCase()); else set.push(t.toLowerCase());
  for (const c of shuf(D.ALL.filter(s => s.length === 2 && s[0] === t[0] && s !== t).map(s => s[1]))) if (set.length < n && !set.includes(c)) set.push(c);
  const F = 'aeiounrs'; let g = 0;
  while (set.length < n && g++ < 50) { const c = F[rnd(F.length)]; if (!set.includes(c)) set.push(c); }
  return shuf(set);
}
// 化学式・イオンの式のまちがい（数字や電荷を1つだけ変えた式）
function fVariants(e) {
  if (e.cmp || e.otr) return shuf(e.tr.slice());
  const out = new Set(e.tr || []); const [b, c] = e.s.split('^');
  if (e.ion) {
    for (const x of shuf(['+', '2+', '3+', '-', '2-', '3-'].filter(x => x !== c)).slice(0, 3)) out.add(b + '^' + x);
    out.add(b);
  } else {
    const t = b.match(/[A-Z][a-z]?|\d+/g);
    t.forEach((x, i) => {
      if (/\d/.test(x)) { out.add(t.filter((_, j) => j !== i).join('')); out.add(t.map((y, j) => j === i ? String(x === '2' ? 3 : 2) : y).join('')); }
      else if (!/\d/.test(t[i + 1] || '')) out.add(t.slice(0, i + 1).join('') + '2' + t.slice(i + 1).join(''));
    });
  }
  out.delete(e.s); return [...out];
}
const els = s => s.split('^')[0].match(/[A-Z][a-z]?/g) || [];
function fOpts(e, w) {
  const v = shuf(fVariants(e));
  const real = shuf(AR().items.filter(x => x.s !== e.s && els(x.s).some(y => els(e.s).includes(y))).map(x => x.s));
  const out = [e.s]; const bare = x => !e.ion && /^[A-Z][a-z]?$/.test(x);
  for (const x of [...v.slice(0, 2), ...real, ...v.slice(2)].filter(x => !bare(x))) if (out.length < w && !out.includes(x)) out.push(x);
  for (const x of shuf(AR().items.map(i => i.s)).filter(x => !bare(x))) if (out.length < w && !out.includes(x)) out.push(x);
  return shuf(out);
}
function nOpts(e, w) {
  const es = els(e.s);
  const near = AR().items.filter(x => x !== e && (els(x.s).some(y => es.includes(y)) || (e.ion && x.s.split('^')[1] === e.s.split('^')[1])));
  const out = [e.nm, ...shuf(near).map(x => x.nm)].filter((x, i, a) => a.indexOf(x) === i).slice(0, w);
  for (const x of shuf(AR().items.map(i => i.nm))) if (out.length < w && !out.includes(x)) out.push(x);
  return shuf(out);
}
function fTiles(e, n) {
  const ans = tok(e.s); const set = [...ans];
  const dg = ['2', '3', '4'].filter(d => !ans.includes(d)); set.push(pick(dg));
  if (e.ion) { const c = ans[ans.length - 1]; set.push(...shuf(['+', '2+', '3+', '−', '2−', '3−'].filter(x => x !== c)).slice(0, 2)); }
  const es = ans.filter(x => /^[A-Z]/.test(x));
  for (const x of shuf(es.flatMap(y => D.TRAP[y] || []).concat(['C', 'O', 'N', 'H', 'S', 'Cl', 'Na']))) if (set.length < n && !set.includes(x)) set.push(x);
  return shuf(set);
}
const ionExp = e => {
  const c = D.IONEL[e.s]; const n = c.length > 1 ? c[0] : '1';
  return `<b class="sy">${e.s}</b> は ${e.g}族 → 電子を${n}個${c.endsWith('+') ? '手放して' : '受け取って'} <b class="sy">${fmt(e.s + '^' + c)}</b>`;
};
const symBig = e => `<span class="sy">${e.s}</span><small class="bn">${e.nm}</small>`;

// ---------- 問題の形 ----------
// 返すもの：ty 形、e 元素・式、tag 見出し、ask 問いの文、big 大きく出すもの、opts 選択肢、ans 正解
//   sym 選択肢が記号、fm 選択肢が式、chg 選択肢が電荷、exp 答えたあとの説明、tiles 組み立てのパーツ
//   read：これに正解すると図鑑の「読める」が進む（ほかは「書ける」）
const ASK = { 3: ['の化学式は？', 'の物質名は？'], 4: ['のイオンの式は？', 'のイオンの名前は？'], 5: ['の組成式は？', 'の物質名は？'] };
const askOf = () => AR().ask || ASK[AR().k] || ASK[3];
const GEN = {
  n2s(pool, w) { const e = pickEl(pool); return { ty: 'n2s', e, tag: '名前 → 記号', ask: 'の元素記号は？', big: e.nm, opts: symOpts(e.s, w), ans: e.s, sym: 1 }; },
  s2n(pool, w) { const e = pickEl(pool); return { ty: 's2n', e, tag: '記号 → 名前', ask: 'の元素名は？', big: `<span class="sy">${e.s}</span>`, opts: symOpts(e.s, w).map(s => D.NAME[s]), ans: e.nm, read: 1 }; },
  num(pool, w) {
    w = w || 4; const e = pickEl(pool);
    const near = [e.n - 2, e.n - 1, e.n + 1, e.n + 2].filter(n => n >= 1 && n <= 20).map(n => D.EL[n - 1].s);
    const o = [e.s, ...shuf(near).slice(0, w > 4 ? 4 : 2)]; const rest = shuf(D.EL.map(x => x.s).filter(s => !o.includes(s)));
    while (o.length < w) o.push(rest.pop());
    return { ty: 'num', e, tag: '原子番号 → 記号', ask: 'の元素記号は？', big: `原子番号 ${e.n}`, opts: shuf(o), ans: e.s, sym: 1 };
  },
  fake(pool, w) { const e = pickEl(pool); return { ty: 'fake', e, tag: 'にせ記号', ask: 'ほんものの元素記号はどれ？', big: '', opts: shuf([e.s, ...fakes(e.s, (w || 4) - 1)]), ans: e.s, sym: 1, nz: 1 }; },
  build(pool, w) { const e = pickEl(pool, 1); return { ty: 'build', e, tag: '記号を組み立て', ask: 'を記号で組み立てよう', big: e.nm, tiles: tiles(e.s, w > 4 ? 8 : 6), ans: e.s, max: 3, cur: [] }; },
  n2f(pool, w) { const e = pickEl(pool); return { ty: 'n2f', e, tag: '名前 → 式', ask: askOf()[0], big: e.nm, opts: fOpts(e, w), ans: e.s, sym: 1, fm: 1 }; },
  f2n(pool, w) { const e = pickEl(pool); return { ty: 'f2n', e, tag: '式 → 名前', ask: askOf()[1], big: `<span class="sy">${fmt(e.s)}</span>`, opts: nOpts(e, w), ans: e.nm, read: 1 }; },
  fbuild(pool, w) {
    let e = pickEl(pool); for (let g = 0; e.nb && g < 8; g++) e = pickEl(pool);
    if (e.nb) return GEN.n2f(pool, w);
    const t = fTiles(e, Math.max(tok(e.s).length + 3, w > 4 ? 9 : 7));
    return { ty: 'build', e, tag: '式を組み立て', ask: AR().k === 4 ? 'のイオンの式を組み立てよう' : 'の化学式を組み立てよう', big: e.nm, tiles: t, ans: tok(e.s).join(''), max: tok(e.s).length + 2, cur: [], fm: 1 };
  },
  cnt(pool, w) {
    const e = pickEl(pool); const n = e.s.match(/[A-Z][a-z]?\d*/g).reduce((s, x) => s + (+(x.match(/\d+/) || [1])[0]), 0);
    const o = new Set([n]); for (const d of shuf([-2, -1, 1, 2, 3]).concat([4, 5])) if (o.size < (w || 4) && n + d > 0) o.add(n + d);
    return { ty: 'cnt', e, tag: '原子の数', ask: 'の分子1個にふくまれる原子は、ぜんぶで何個？', big: `<span class="sy">${fmt(e.s)}</span>`, opts: shuf([...o].map(String)), ans: String(n), read: 1 };
  },
  chg(pool, w) {
    const e = pickEl(pool); const c = chg(e.s.split('^')[1]); const all = ['+', '2+', '3+', '−', '2−', '3−'];
    return { ty: 'chg', e, tag: 'イオンの電荷', ask: 'の電荷（右肩の字）は？', big: e.nm, opts: shuf([c, ...shuf(all.filter(x => x !== c)).slice(0, (w || 4) - 1)]), ans: c, chg: 1 };
  },
  pair(pool, w) { const e = pickEl(pool); return { ty: 'pair', e, tag: 'イオン → 組成式', ask: 'からできる物質の組成式は？', big: `<span class="sy">${fmt(e.c)}</span> と <span class="sy">${fmt(e.a)}</span>`, opts: fOpts(e, w), ans: e.s, sym: 1, fm: 1 }; },
  // 区域8：族とイオン（D.FAM D.IONEL は area8.js）
  grp(pool, w) {
    w = w || 4; const e = pk(pool, x => x.s !== 'H');
    const mates = D.EL.filter(x => x.g === e.g && x.s !== e.s && x.s !== 'H'); const a = pick(mates);
    const near = shuf(D.EL.filter(x => x.g !== e.g && (x.p === e.p || x.p === a.p))).slice(0, w - 1);
    const fam = D.FAM[e.g] ? `（${D.FAM[e.g]}）` : '';
    return { ty: 'grp', e, tag: '同じ族の仲間', ask: 'と同じ族の元素は？', big: symBig(e), opts: shuf([a.s, ...near.map(x => x.s)]), ans: a.s, sym: 1, read: 1, exp: `<b class="sy">${e.s}</b> と <b class="sy">${a.s}</b> は ${e.g}族${fam}。縦の列が同じ仲間` };
  },
  fam(pool, w) {
    w = w || 4; const g = +pick(Object.keys(D.FAM));
    const e = pk((pool || []).filter(k => (D.ITEM[k] || {}).g === g), x => x.g === g && x.s !== 'H');
    const near = shuf(D.EL.filter(x => x.g !== g && Math.abs(x.p - e.p) <= 1)).slice(0, w - 1);
    const ms = D.EL.filter(x => x.g === g && x.s !== 'H').map(x => x.s).join('・');
    return { ty: 'fam', e, tag: '族の名前', ask: 'はどれ？', big: D.FAM[g], opts: shuf([e.s, ...near.map(x => x.s)]), ans: e.s, sym: 1, exp: `${D.FAM[g]}は ${g}族（${ms}）${g === 1 ? '。H は1族だがアルカリ金属に入れない' : ''}` };
  },
  gno(pool, w) {
    w = w || 4; const e = pk(pool, () => true); const G = [1, 2, 13, 14, 15, 16, 17, 18]; const i = G.indexOf(e.g);
    const o = new Set([e.g]); for (const g of shuf(G.filter(g => g !== e.g)).sort((a, b) => Math.abs(G.indexOf(a) - i) - Math.abs(G.indexOf(b) - i))) if (o.size < w) o.add(g);
    return { ty: 'gno', e, tag: '何族？', ask: 'は何族？', big: symBig(e), opts: shuf([...o].map(g => g + '族')), ans: e.g + '族', read: 1, exp: `<b class="sy">${e.s}</b> は ${e.p}周期・${e.g}族${D.FAM[e.g] && e.s !== 'H' ? `（${D.FAM[e.g]}）` : ''}` };
  },
  ion(pool, w) {
    w = w || 4; const e = pk(pool, x => D.IONEL[x.s]); const c = D.IONEL[e.s]; const ans = e.s + '^' + c;
    const same = x => x[x.length - 1] === c[c.length - 1] ? 0 : 1;
    const o = [ans, ...shuf(['+', '2+', '3+', '-', '2-', '3-'].filter(x => x !== c).sort((a, b) => same(a) - same(b)).slice(0, 5)).slice(0, w - 1).map(x => e.s + '^' + x)];
    return { ty: 'ion', e, tag: '元素 → イオン', ask: 'がなりやすいイオンは？', big: symBig(e), opts: shuf(o), ans, sym: 1, fm: 1, exp: ionExp(e) };
  },
  ionr(pool, w) {
    w = w || 4;
    if (Math.random() < .3) {
      const e = pk(pool, x => x.g === 18); const o = shuf(Object.keys(D.IONEL)).slice(0, w - 1);
      return { ty: 'ionr', e, tag: 'イオンになりにくい', ask: 'イオンになりにくいのはどれ？', big: '', opts: shuf([e.s, ...o]), ans: e.s, sym: 1, exp: `<b class="sy">${e.s}</b> は貴ガス（18族）。電子の並びが安定していて、イオンになりにくい` };
    }
    const e = pk(pool, x => D.IONEL[x.s]); const c = D.IONEL[e.s];
    const o = shuf(Object.keys(D.IONEL).filter(k => D.IONEL[k] !== c)).slice(0, w - 1); const n = c.length > 1 ? c[0] : '1';
    return { ty: 'ionr', e, tag: '価数 → 元素', ask: `${n}価の${c.endsWith('+') ? '陽' : '陰'}イオンになりやすいのは？`, big: '', opts: shuf([e.s, ...o]), ans: e.s, sym: 1, exp: ionExp(e) };
  }
};
Object.assign(GEN, D.GEN_O || {});
// 有機の旅の「読める」になる形
const READ_O = ['kind', 'gcls', 'cls', 'rx'];

// 敵と区域から、次の問題を1つ作る。wide は選択肢の数（まどわし中は6）
function make(foe, wide) {
  const r = R(); const A = AR(); const qt = A.qt || foe.qt;
  const ty = A.only || wpick(Object.keys(qt), k => qt[k]);
  r.revPick = null;
  const q = GEN[ty](foe.pool, wide);
  if (READ_O.includes(q.ty)) q.read = 1;
  q.rev = !!r.revPick && r.revPick === q.e.s;
  q.wide = wide > 4;
  if (q.e && !r.seen.includes(q.e.s)) r.seen.push(q.e.s);
  r.qn++;
  return q;
}
// 答えたあと：まちがえたらリベンジの列に入れる。リベンジに正解したら列から外す
function after(q, ok) {
  const r = R(); const i = r.rev.findIndex(v => v.s === q.e.s);
  if (ok) {
    if (i >= 0) { r.rev.splice(i, 1); if (q.rev && !r.revOk.some(e => e.s === q.e.s)) r.revOk.push(q.e); return q.rev; }
    return false;
  }
  if (!r.miss.some(m => m.e.s === q.e.s)) r.miss.push({ e: q.e, ty: q.ty });
  const due = r.qn + 2 + rnd(3);
  if (i >= 0) { r.rev[i].due = due; r.rev[i].n++; if (r.rev[i].n > 3) r.rev.splice(i, 1); }
  else r.rev.push({ s: q.e.s, due, n: 1 });
  return false;
}
PG.Q = { GEN, make, after, ITEMS, AR };
})();
