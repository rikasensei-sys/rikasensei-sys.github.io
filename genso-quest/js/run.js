// パッと元素クエスト ver3　旅の流れ（階・加護・進化・黒マント・道えらび・焚き火・旅の終わり）
(() => {
const D = DATA, { $, rnd, wpick, pick } = PG.U, { has, img } = PG.A, { sfx, bgm } = PG.snd, UI = PG.UI, S = PG.S, B = PG.B, { sub, need, show } = PG.C;
const Run = PG.Run = {};
const R = () => PG.R;
const AR = () => D.AR[R().sub || R().area];
const IA = () => D.AR[R().area];
const RC = () => IA().rcp.map(id => D.RBY[id]);

// ---------- 旅のはじめ ----------
Run.start = () => {
  UI.close(); PG.snd.ac();
  const rec = S.rec; const a = rec.area; const A = D.AR[a];
  PG.R = {
    inf: !!A.inf, sub: null, area: a, floor: 0, route: [], fireUsed: false, cloak: false, used: [], kills: 0,
    boons: {}, comps: {}, kak: 0, streak: 0, rr: rec.up.rr, nullUsed: 0, made: [], over: false, monoUsed: [], ev: {},
    recent: [], seen: [], wave: 0, rev: [], revOk: [], miss: [], qn: 0,
    log: { kills: [], boons: [], mem: [] },
    gold0: new Set(PG.Q.ITEMS(a).filter(e => S.zlv(e.s) === 3).map(e => e.s))
  };
  const r = R(); r.hp = B.stats().maxHp; rec.runs++; rec.ar[a] = (rec.ar[a] || 0) + 1; S.save();
  $('#hub').classList.remove('on'); $('#run').classList.add('on');
  B.pose(''); $('#r-foe').innerHTML = ''; $('#r-plate').hidden = true; B.clearQuiz(); B.towerBg(); B.hud();
  if (D.ENTER[a] && !rec.ent.includes(a)) {
    rec.ent.push(a); S.save();
    const en = 'en' + (has('en' + AR().k) ? AR().k : 4);
    UI.talk({ title: `${S.areaName(a)}　${A.nm}`, lines: D.ENTER[a].map(t => ['', t]), kind: 'enter', pic: en, button: '塔に入る', done: nextFloor });
    return;
  }
  nextFloor();
};
function nextFloor() {
  const r = R(); r.floor++; const st = B.stats();
  r.route[r.floor] = B.isBoss(r.floor) ? 'b' : (r.nextKind || 'n'); r.nextKind = null;
  if (r.floor > 1) { sfx('stairs'); if (st.heal && r.hp < st.maxHp) { r.hp = Math.min(st.maxHp, r.hp + st.heal); setTimeout(() => B.pop(`HP +${st.heal}`, 'heal'), 500); } }
  r.shield = st.shield;
  if (r.inf) r.sub = pick(D.INF_AREAS);
  if (r.floor === 1) B.banner();
  if (r.route[r.floor] === 'b' && !r.inf) { r.wave = B.WAVE; setTimeout(() => UI.toast('番人の部屋。この塔の敵が、つづけておそってくる', 2600), 300); }
  if (r.route[r.floor] === 'f') { campfire(); return; }
  B.spawn(mono() ? 900 : 0);
}
// 敵と敵のあいだの独り言。出したら true
function mono() {
  const r = R(); const M = D.MONO; let t = null; const ev = r.ev || {}; r.ev = {};
  const pickL = l => { if (!l) return null; const c = l.filter(x => !r.monoUsed.includes(x) && !S.rec.mono.includes(x)); const d = c.length ? c : l.filter(x => !r.monoUsed.includes(x)); return d.length ? pick(d) : null; };
  if (r.floor === 1) t = M.enter[r.area];
  else if (B.isBoss(r.floor)) t = pickL(M.boss);
  else {
    const st = B.stats(); const ctx = [];
    if (r.hp <= Math.max(1, Math.floor(st.maxHp / 3))) ctx.push('low');
    if (ev.elite) ctx.push('elite'); if (ev.evolve) ctx.push('evolve'); if (ev.chest) ctx.push('chest');
    if (ctx.length && Math.random() < .8) t = pickL(M[pick(ctx)]);
    else if (Math.random() < .45) t = pickL(M.area[AR().k]);
  }
  if (!t) return false;
  r.monoUsed.push(t); S.rec.mono.push(t); if (S.rec.mono.length > 8) S.rec.mono.shift();
  B.mono(t); return true;
}

// ---------- 敵をたおした ----------
Run.defeat = () => {
  const r = R(); if (!r || r.over) return;
  r.lock = true; r.gOff = true; $('#r-hero').classList.remove('dash');
  const f = r.foe; $('#r-foe').classList.add('dead'); sfx('win'); r.kills++;
  if (r.inf && r.kills % 5 === 0 && B.infSpd() > .5 - 1e-9) setTimeout(() => UI.toast(`敵がスピードアップした（${r.kills}体）`), 1500);
  r.log.kills.push((f.elite ? '強敵 ' : '') + f.f.nm);
  const g = f.boss && r.inf ? 8 + 2 * Math.floor((r.floor - 1) / 10) : f.boss ? 8 + 2 * (B.dk() - 1) : f.elite ? 4 + rnd(3) : (Math.random() < .2 ? 1 + rnd(2) : 0);
  r.kak += g; r.ev = { elite: f.elite, chest: g && !f.boss && !f.elite };
  if (r.ev.chest) sfx('chest');
  B.pop(`${f.f.nm}をたおした${g ? `<small>${f.boss || f.elite ? '' : (has('ic_chest') ? '<img class="pchest" src="img/ic_chest.webp" alt="">' : '') + '宝箱　'}かけら +${g}</small>` : ''}`);
  // 番人の部屋の手下：加護はえらばず、すぐ次へ。最後の手下のあとに番人
  if (f.wave) { r.wave--; setTimeout(() => { if (r.over) return; if (!r.wave) UI.toast('番人が、姿をあらわした', 2000); B.spawn(0); }, 1300); return; }
  if (!f.boss) { setTimeout(boonPick, 1300); return; }
  if (r.inf) { setTimeout(() => B.say(pick(IA().end), 3000), 900); r.fireUsed = false; setTimeout(boonPick, 2600); return; }
  r.over = true; const a = r.area; const ch = D.CHAPTER[a] && !S.rec.chap.includes(a);
  // 章の締めがあるときは、番人のひと言を出さずに章の締めへ
  if (ch) {
    setTimeout(() => {
      S.rec.chap.push(a); r.log.mem.push(D.CHAPTER[a].t); S.save(); sfx('cloak');
      const fin = a === 6; if (fin) { r.endBgm = true; bgm('end'); }
      UI.talk({ title: D.CHAPTER[a].t, lines: D.CHAPTER[a].lines, kind: 'chap' + (fin ? ' fin' : ''), pic: fin ? 'ed1' : 'ch' + a, picLast: fin, button: 'つづける', done: () => Run.end(true) });
    }, 1600);
    return;
  }
  const L = IA().end; const seen = S.rec.bossL[a] || (S.rec.bossL[a] = []);
  const un = L.map((_, i) => i).filter(i => !seen.includes(i)); const i = un.length ? un[0] : rnd(L.length); if (!seen.includes(i)) seen.push(i); S.save();
  setTimeout(() => B.say('「' + L[i] + '」', 3400), 900);
  setTimeout(() => Run.end(true), 3600);
};

// ---------- 加護 ----------
// カードに「この加護で近づく物質」を出す。作ったことのない物質は ？？？
function nearHint(k) {
  const r = R(); const out = [];
  for (const rc of RC()) {
    if (!rc.need[k] || (r.boons[k] || 0) >= rc.need[k]) continue;
    const lack = Object.entries(rc.need).reduce((s, [x, v]) => s + Math.max(0, v - (r.boons[x] || 0)), 0) - 1;
    out.push({ rc, lack });
  }
  out.sort((a, b) => a.lack - b.lack);
  return out.slice(0, 2).map(({ rc, lack }) => {
    const nm = S.rec.made[rc.id] ? sub(rc.f) : `？？？<small>（${need(rc.need)}）</small>`;
    return lack === 0 ? `<b>${nm} がつくれる</b>` : `${nm} まで あと${lack}`;
  });
}
const cardHTML = k => {
  const l = (R().boons[k] || 0) + 1; const h = nearHint(k);
  return `<button class="bc" data-k="${k}"><b class="sy">${k}</b><span class="lv">${l > 1 ? `Lv${l - 1} → Lv${l}` : 'NEW'}</span><span class="eff">${D.BOON[k].txt(l)}</span>${h.length ? `<span class="use">${h.join('<br>')}</span>` : ''}</button>`;
};
const mine = () => `<div class="mine"><span>今の加護</span>${B.boonsHTML() || 'なし'}</div>`;
function boonPick() {
  const r = R(); $('#r-hero').classList.remove('dash');
  const keys = IA().boons; const offer = [];
  while (offer.length < 3) offer.push(wpick(keys.filter(x => !offer.includes(x)), x => D.BOON[x].w));
  const st = B.stats();
  UI.open(`<h2>${r.floor}階をこえた</h2><p class="note">加護をひとつえらぶ。カードは記号だけ。名前は手に入れたときに分かる。同じ記号でレベルが上がる。</p>
    <div class="cards">${offer.map(cardHTML).join('')}<button class="bc rest" data-k="rest"><b>休む</b><span class="eff">HP +2</span><span class="lv">今 ${r.hp} / ${st.maxHp}</span></button></div>
    <div class="row">${r.rr > 0 ? `<button class="btn sub" id="o-rr">えらび直す（のこり${r.rr}）</button>` : ''}<button class="btn sub" id="o-rcp">レシピ帳</button></div>${mine()}`, 'boon');
  UI.card.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'o-rr') { r.rr--; sfx('tap'); boonPick(); return; }
    if (b.id === 'o-rcp') { PG.Hub.recipes(true); return; }
    const k = b.dataset.k; if (!k) return; UI.card.onclick = null;
    if (k === 'rest') { r.hp = Math.min(B.stats().maxHp, r.hp + 2); sfx('cast_up'); B.hud(); UI.close(); afterBoon(); return; }
    const lv = (r.boons[k] || 0) + 1; const before = B.stats().maxHp; r.boons[k] = lv; r.log.boons.push(k);
    const gain = B.stats().maxHp - before; if (gain > 0) r.hp += gain;
    sfx(lv > 1 ? 'levelup' : 'boon'); B.hud(); UI.close();
    UI.toast(`<b class="sy">${k}</b> ＝ ${D.NAME[k]}　の加護${lv > 1 ? ` Lv${lv}` : ''}<br><small>${D.BOON[k].txt(lv)}</small>`, 2600);
    setTimeout(() => evolveCheck(afterBoon), 500);
  };
}
Run.boonPick = boonPick;
const canMake = rc => Object.entries(rc.need).every(([k, v]) => (R().boons[k] || 0) >= v);
Run.canMake = canMake;
function evolveCheck(cont) {
  const can = RC().filter(canMake);
  if (!can.length) { if (UI.isOpen()) UI.close(); cont(); return; }
  UI.open(`<h2>加護が反応している…</h2><p class="note">まぜると材料の加護は消えて、物質の加護になる。もとには戻らない。まぜる前に、できる物質の名前を当てる。</p>
    <div class="evs">${can.map(rc => { const k = S.rec.made[rc.id]; return `<button class="ev" data-id="${rc.id}"><b>${k ? img('rc_' + rc.id, 'rcmini') + `${rc.nm}　${sub(rc.f)}` : '？？？'}</b><span class="mt">材料　${need(rc.need)}</span><span class="eff">${k ? rc.txt : 'できてからのお楽しみ'}</span></button>`; }).join('')}</div>
    <div class="row"><button class="btn sub" id="o-no">まだまぜない</button></div>${mine()}`, 'evo');
  UI.card.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'o-no') { UI.close(); cont(); return; }
    if (b.dataset.id) evolveQ(D.RBY[b.dataset.id], cont);
  };
}
function evolveQ(rc, cont) {
  const r = R(); const opts = PG.U.shuf([rc.nm, ...rc.ng]);
  UI.open(`<h2>できる物質の名前は？</h2><div class="fq">${sub(rc.f)}</div><div class="ch fopts">${opts.map(o => `<button class="op" data-v="${o}">${o}</button>`).join('')}</div>`, 'evo');
  UI.card.onclick = e => {
    const b = e.target.closest('.op'); if (!b) return; UI.card.onclick = null;
    const ok = b.dataset.v === rc.nm;
    UI.card.querySelectorAll('.op').forEach(x => { x.disabled = true; if (x.dataset.v === rc.nm) x.classList.add('ok'); }); if (!ok) b.classList.add('ng');
    if (!ok) {
      sfx('ng');
      setTimeout(() => {
        UI.card.insertAdjacentHTML('beforeend', `<p class="note ngm">ちがった。${sub(rc.f)} は「${rc.nm}」。加護はそのまま残る。次の階でまた試せる。</p><div class="row"><button class="btn" id="o-go">すすむ</button></div>`);
        $('#o-go').onclick = () => { UI.close(); cont(); }; $('#o-go').focus();
      }, 500);
      return;
    }
    for (const [k, v] of Object.entries(rc.need)) { r.boons[k] -= v; if (r.boons[k] <= 0) delete r.boons[k]; }
    r.comps[rc.id] = (r.comps[rc.id] || 0) + 1; r.ev = { ...(r.ev || {}), evolve: 1 };
    const first = !S.rec.made[rc.id]; S.rec.made[rc.id] = (S.rec.made[rc.id] || 0) + 1; r.made.push(rc.id); S.save();
    sfx('evolve'); B.hud();
    setTimeout(() => {
      UI.open(`<div class="evd"><div class="burst"></div><p class="kk">加護が進化した${first ? '　<b class="new">はじめて</b>' : ''}</p>${img('rc_' + rc.id, 'rcimg')}<div class="fq">${sub(rc.f)}</div><h2>${rc.nm}${rc.aka ? `<small>（${rc.aka}）</small>` : ''}</h2><p class="eff">${rc.txt}</p></div><div class="row"><button class="btn" id="o-go">すすむ</button></div>${mine()}`, 'evo');
      $('#o-go').onclick = () => evolveCheck(cont);
    }, 700);
  };
}

// ---------- 黒マント（兄弟子ジン） ----------
// 塔の2〜5階で、加護をえらんだあとに35%（1回の旅で1回）。まだ一度も会っていなければ3階以降で必ず
function afterBoon() {
  const r = R();
  const can = !r.cloak && !IA().tr && !r.inf && r.floor >= 2 && r.floor <= 5;
  if (can && (Math.random() < (window.TEST_CLOAK || .35) || (S.rec.jin === 0 && r.floor >= 3))) {
    r.cloak = true; sfx('cloak');
    const ep = D.JIN[S.rec.jin]; const isNew = ep && ep.a <= r.area;
    let now; if (isNew) now = ep.now; else { const seen = S.rec.cloak; const un = D.CLOAK.map((_, i) => i).filter(i => !seen.includes(i)); const i = un.length ? un[0] : rnd(D.CLOAK.length); if (!seen.includes(i)) seen.push(i); now = D.CLOAK[i]; }
    const kk = S.rec.chap.includes(6) && has('k2') ? 'k2' : 'k1';
    UI.open(`<div class="clk">${img(kk, 'kimg') || '<div class="ksil"></div>'}<div><p class="who">${kk === 'k2' ? 'ジン' : '黒マントの人'}</p><p class="line">「${now}」</p></div></div>
      <div class="row"><button class="btn sub" id="o-k">${isNew ? '……その声は' : '……'}</button></div>`, 'cloak');
    $('#o-k').onclick = () => {
      if (!isNew) { UI.close(); pathPick(); return; }
      S.rec.jin++; r.log.mem.push('兄弟子の記憶「' + ep.t + '」'); S.save();
      sfx('memory'); bgm('past');
      UI.talk({ title: `思い出す　兄弟子の記憶「${ep.t}」`, lines: ep.past.concat(ep.after ? [['', ep.after]] : []), kind: 'past', pic: 'bg_past', done: () => { bgm(B.towerBgm()); pathPick(); } });
    };
    return;
  }
  pathPick();
}

// ---------- 道えらび ----------
function pathPick() {
  const r = R(); const n = r.floor + 1; if (B.isBoss(n)) { climb(); return; }
  const st = B.stats();
  const fire = !r.fireUsed && (r.inf ? n % 10 >= 3 && n % 10 <= 5 : n >= 3 && n <= 5);
  const pic = k => has('ic_' + k) ? `<img class="pic" src="img/ic_${k}.webp" alt="">` : '';
  UI.open(`<h2>${n}階への道</h2><div class="rmap">${B.routeHTML()}</div><p class="note">HP ${r.hp} / ${st.maxHp}　${fire ? '焚き火は1回の旅で1回。' : ''}</p>
    <div class="cards"><button class="bc path" data-p="n">${pic('normal')}<b>ふつうの道</b><span class="eff">敵が1体</span><span class="use">ときどき宝箱（かけら1〜2）</span></button>
    <button class="bc path el" data-p="e">${pic('elite')}<b>強敵の道</b><span class="eff">体力1.7倍・行動が速い</span><span class="use">たおすと かけら4〜6</span></button>
    ${fire ? `<button class="bc path fi" data-p="f">${pic('fire')}<b>焚き火</b><span class="eff">敵はいない　HP +2</span><span class="use">加護1つが Lv+1<br>昔のことを思い出す</span></button>` : ''}</div>${mine()}`, 'boon');
  UI.card.onclick = e => {
    const b = e.target.closest('[data-p]'); if (!b) return; UI.card.onclick = null;
    const k = b.dataset.p; sfx('mark'); r.nextKind = k; r.nextElite = k === 'e'; if (k === 'f') r.fireUsed = true; UI.close(); climb();
  };
}
function climb() {
  const s = $('#r-scene'); s.classList.add('climb'); setTimeout(() => s.classList.remove('climb'), 700);
  B.clearQuiz(); $('#r-plate').hidden = true; $('#r-foe').innerHTML = '';
  if (B.isBoss(R().floor + 1)) setTimeout(() => UI.toast('この上は、番人の部屋だ'), 300);
  setTimeout(nextFloor, 350);
}

// ---------- 焚き火 ----------
function campfire() {
  const r = R(); r.gOff = true; r.foe = null; r.q = null; r.intent = null;
  $('#r-plate').hidden = true; $('#r-foe').className = 'foe'; $('#r-foe').innerHTML = '<div class="cfire"><i></i><i></i><i></i></div>'; B.clearQuiz();
  const s = $('#r-scene'); s.classList.add('night'); if (has('bg_camp')) { B.sceneBg('camp'); s.classList.add('camp'); }
  if (has('h1s')) $('#r-hero').innerHTML = B.heroImg('s'); bgm('camp');
  $('#r-ask').textContent = '焚き火で、ひと休み';
  const st = B.stats(); const h = Math.min(2, st.maxHp - r.hp); r.hp += h;
  // 焚き火のおまけ：持っている加護を1つ Lv+1（なければ HP をもう1）
  const bk = Object.keys(r.boons); let gift = '';
  if (bk.length) { const k = pick(bk); const before = B.stats().maxHp; r.boons[k]++; const g = B.stats().maxHp - before; if (g > 0) r.hp += g; gift = `${k} の加護 Lv${r.boons[k]}`; }
  else if (r.hp < B.stats().maxHp) { r.hp++; gift = 'HP +1'; }
  B.hud(); sfx('fire'); clearInterval(r.fireT); r.fireT = setInterval(() => sfx('fire'), 3500);
  if (h) setTimeout(() => B.pop(`HP +${h}`, 'heal'), 300);
  if (gift) setTimeout(() => B.pop(`火のぬくもり<small>${gift}</small>`, 'heal'), 1300);
  const idx = D.FIRE.findIndex((x, i) => i >= S.rec.fire && x.a <= r.area);
  const ep = idx === S.rec.fire && !IA().tr && !r.inf ? D.FIRE[idx] : null;
  const fin = () => { clearInterval(r.fireT); s.classList.remove('night', 'camp'); B.pose(''); bgm(B.towerBgm()); B.towerBg(); pathPick(); };
  setTimeout(() => {
    if (!ep) { UI.talk({ title: '焚き火', lines: [['', '火を見ていると、少し落ちついた。'], ['', '……もう少し、のぼろう。']], kind: 'fire', pic: 'bg_camp', button: '立ち上がる', done: fin }); return; }
    sfx('memory'); S.rec.fire++; const lab = `${D.WHO[ep.w]}の思い出「${ep.t}」`; r.log.mem.push(lab); S.save();
    UI.talk({ title: `焚き火で思い出す　${lab}`, lines: [['', '火の音を聞いていたら、声が聞こえた気がした。'], ...ep.lines], kind: 'fire', pic: has('mem_' + ep.w) ? 'mem_' + ep.w : 'bg_camp', button: '立ち上がる', done: fin });
  }, 1600);
}

// ---------- 旅の終わり ----------
function pushLog(clear, quit) {
  const r = R(); const rec = S.rec;
  rec.log.unshift({ n: rec.runs, a: r.area, fl: r.floor, clear, quit: !!quit, kak: r.kak, route: r.route.slice(1).join(''), ...r.log, made: r.made.slice(), miss: r.miss.map(m => m.e.s).slice(0, 12), rev: r.revOk.length });
  if (rec.log.length > 40) rec.log.length = 40;
}
// ふりかえり：今回まちがえたもの（正解つき）と、リベンジできたもの
const review = r => {
  if (!r.miss.length) return `<div class="rvw ok"><b>まちがいなし</b>　この旅では、一度もまちがえなかった。</div>`;
  const okSet = new Set(r.revOk.map(e => e.s));
  return `<div class="rvw"><p class="rh">今回まちがえたもの<small>✓ はリベンジできた</small></p><ul>${r.miss.slice(0, 12).map(m => `<li class="${okSet.has(m.e.s) ? 'done' : ''}"><b class="sy">${show(m.e)}</b><span>${m.e.nm || ''}</span>${okSet.has(m.e.s) ? '<i>✓</i>' : ''}</li>`).join('')}</ul></div>`;
};
Run.end = clear => {
  const r = R(); r.over = true; const rec = S.rec;
  rec.kak += r.kak; let opened = 0; const newBest = r.inf && r.floor > (rec.infBest || 0); if (r.inf) rec.infBest = Math.max(rec.infBest || 0, r.floor);
  if (clear) {
    rec.clears++; const a = r.area;
    const NA = S.trackAreas(D.AR[a].tr || 'i').filter(x => !D.AR[x].inf); const nx = NA[NA.indexOf(a) + 1] || 0;
    if (!rec.ac[a] && nx) opened = nx; rec.ac[a] = (rec.ac[a] || 0) + 1; if (nx) rec.area = nx;
  }
  const infOpen = clear && r.area === 1 && rec.ac[1] === 1 && D.AR[9];
  pushLog(clear); S.set.dirty = true; S.save();
  const ng = PG.Q.ITEMS(r.area).filter(e => S.zlv(e.s) === 3 && !r.gold0.has(e.s));
  const A = IA(); const bossF = D.FOE[A.boss];
  if (!r.endBgm) bgm(null); sfx(clear ? 'clear' : 'lose'); if (opened) setTimeout(() => sfx('open'), 1600);
  UI.open(`<div class="endh">${clear ? img('h1v', 'vpose') : ''}<div><h2>${clear ? bossF.nm + 'をたおした！' : '力つきた……'}</h2>
    <p class="note">${clear ? A.clear : r.inf ? `${r.floor}階で力つきた。気がつくと、屋根裏の床に寝ていた。` : '気がつくと、屋根裏の床に寝ていた。'}</p></div></div>
    ${opened ? `<p class="opn">${S.areaName(opened)}「${D.AR[opened].nm}」への扉が開いた</p>` : ''}${infOpen ? '<p class="opn">「無限の塔」に入れるようになった</p>' : ''}${newBest ? `<p class="opn">最高記録　${r.floor}階</p>` : ''}
    <ul class="sum"><li><span>たどりついた階</span><b>${r.inf ? r.floor + '階' : (clear ? '最上階' : r.floor + '階') + ' / ' + B.FLOORS}</b></li><li><span>たおした敵</span><b>${r.kills}</b></li><li><span>かけら</span><b>+${r.kak}</b></li>
    <li><span>図鑑が金になった</span><b>${ng.length ? ng.map(e => `<span class="sy">${show(e)}</span>`).join(' ') : 'なし'}</b></li>
    <li><span>つくった物質</span><b>${r.made.length ? r.made.map(id => sub(D.RBY[id].f)).join('、') : 'なし'}</b></li></ul>
    ${review(r)}
    <div class="row"><button class="btn sub" id="o-save">セーブコードを出す</button><button class="btn" id="o-home">屋根裏に戻る</button></div>`, 'endc');
  $('#o-home').onclick = () => Run.home(true);
  $('#o-save').onclick = () => PG.Hub.saveCode(() => Run.home(true));
};
Run.home = ret => {
  const j0 = PG.Hub.journalOpen().length;
  UI.close(); if (ret) { S.rec.ret++; sfx('return'); }
  const r = R(); if (r) clearInterval(r.fireT);
  S.save(); PG.R = null;
  $('#r-scene').classList.remove('night', 'camp');
  $('#run').classList.remove('on'); $('#hub').classList.add('on'); PG.Hub.draw(); bgm('hub');
  if (ret && PG.Hub.journalOpen().length > j0) setTimeout(() => UI.toast('旅の日誌が1ページふえた'), 600);
};
// ひと休み（やめる）
Run.pause = () => {
  const r = R(); if (!r || r.over) return; r.paused = true; r.pAt = performance.now(); bgm.hold(true);
  UI.open(`<h2>ひと休み</h2><p class="note">${r.floor}階。拠点に戻ると、この旅は終わる（集めたかけら ${r.kak} は持ち帰れる）。</p>
    <div class="row"><button class="btn sub" id="o-quit">拠点に戻る</button><button class="btn" id="o-resume">つづける</button></div>`);
  $('#o-resume').onclick = () => { UI.close(); r.paused = false; r.t0 += performance.now() - r.pAt; bgm.hold(false); };
  $('#o-quit').onclick = () => { r.paused = false; bgm.hold(false); r.over = true; S.rec.kak += r.kak; if (r.inf) S.rec.infBest = Math.max(S.rec.infBest || 0, r.floor); pushLog(false, true); S.save(); Run.home(true); };
};
})();
