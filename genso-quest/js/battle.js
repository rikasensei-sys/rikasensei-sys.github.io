// パッと元素クエスト ver3　戦闘（敵・ゲージ・答える・こうげき）
// 敵の行動は答えても止まらないゲージで決まる。次の行動は敵の名札に予告する
(() => {
const D = DATA, { $, $$, rnd, wpick } = PG.U, { has, img } = PG.A, { sfx, bgm } = PG.snd, UI = PG.UI, S = PG.S, { fmt, sub, show, tokHTML } = PG.C;
const B = PG.B = {};
const R = () => PG.R;
const AR = () => D.AR[R().sub || R().area];
const IA = () => D.AR[R().area];
B.MODE = { none: 0, slow: 15, fast: 8, rapid: 5 };
B.FLOORS = 7;
B.WAVE = 3;   // 番人の部屋で、番人の前に出る手下の数
B.isBoss = f => R().inf ? f > 0 && f % 10 === 0 : f === B.FLOORS;
B.dk = () => AR().dk || R().area;
B.towerBgm = () => { const A = AR(); return A.mus || 'tower' + (A.k > 1 ? A.k : ''); };
B.bossBgm = () => AR().only || B.dk() < 4 ? 'boss' : 'boss2';
B.sceneBg = k => { const s = $('#r-scene'); let x = k; while (!has('bg_' + x) && /\d$/.test(x)) x = x.replace(/\d+$/, m => +m > 2 ? String(+m - 1) : ''); s.style.backgroundImage = has('bg_' + x) ? `url(img/bg_${x}.webp)` : ''; };
B.towerBg = () => { const k = AR().k; B.sceneBg('tower' + (k > 1 ? k : '')); };

// ---------- 力（修行・加護・物質から） ----------
B.stats = () => {
  const u = S.rec.up;
  const s = { maxHp: 5 + u.hp, heal: u.hl, crit: 0, time: u.tm, parry: 5 + 5 * u.pa, combo: 0, spTime: 0, shield: 1 + u.sh, first: 0, critDmg: 0, bossDmg: 0, nullSp: 0, saveP: 0 };
  const r = R(); if (!r) return s;
  for (const [k, l] of Object.entries(r.boons)) D.BOON[k].fx(s, l);
  for (const [k, c] of Object.entries(r.comps)) for (let i = 0; i < c; i++) D.RBY[k].fx(s);
  return s;
};

// ---------- 上の帯 ----------
const RT = B.RT = { n: ['ふつう', '', 'normal'], e: ['強敵', '!', 'elite'], f: ['焚き火', '火', 'fire'], b: ['番人', '★', 'boss'] };
B.icon = t => has('ic_' + RT[t][2]) ? `<img src="img/ic_${RT[t][2]}.webp" alt="">` : RT[t][1];
B.routeHTML = () => {
  const r = R(); const o = r.inf ? Math.floor(Math.max(0, r.floor - 1) / 10) * 10 : 0;
  return Array.from({ length: r.inf ? 10 : B.FLOORS }, (_, i) => {
    const f = o + i + 1; const t = B.isBoss(f) ? 'b' : r.route[f]; const st = f < r.floor ? 'd' : f === r.floor ? 'c' : '';
    return `<i class="${st} t-${t || 'x'}" title="${f}階${t ? ' ' + RT[t][0] : ''}">${t ? B.icon(t) : ''}</i>`;
  }).join('');
};
B.boonsHTML = () => {
  const r = R();
  const c = Object.entries(r.comps).map(([k, n]) => `<span class="bn cp">${sub(D.RBY[k].f)}${n > 1 ? `×${n}` : ''}</span>`);
  const b = Object.entries(r.boons).map(([k, l]) => `<span class="bn">${k}${l > 1 ? `<sub>Lv${l}</sub>` : ''}</span>`);
  return c.concat(b).join('');
};
B.hud = () => {
  const r = R(); const st = B.stats(); r.hp = Math.min(r.hp, st.maxHp);
  $('#r-fl').textContent = (r.inf ? '' : S.areaName(r.area) + '　') + (r.inf ? r.floor + '階' : r.floor === B.FLOORS ? '最上階' : r.floor + '階');
  $('#r-route').innerHTML = B.routeHTML();
  $('#r-hearts').innerHTML = Array.from({ length: st.maxHp }, (_, i) => `<i class="ht${i < r.hp ? '' : ' e'}">♥</i>`).join('');
  $('#r-shields').innerHTML = r.shield > 0 ? `<i class="sd">盾 ${r.shield}</i>` : '';
  $('#r-boons').innerHTML = B.boonsHTML() || '<span class="none">加護なし（敵をたおすと1つえらべる）</span>';
};

// ---------- 場面の小物 ----------
B.pop = (t, cls) => { const p = $('#r-pop'); p.className = 'pop'; p.innerHTML = t; void p.offsetWidth; p.className = 'pop on ' + (cls || ''); };
// 敵の台詞は、名札の説明の行に少しのあいだ出す
B.say = (t, ms) => {
  const d = $('#r-fdesc'); if (!R() || !R().foe) return;
  d.innerHTML = `<q>${t}</q>`; d.classList.add('say');
  clearTimeout(B.say.t); B.say.t = setTimeout(() => { if (R() && R().foe) { d.classList.remove('say'); d.textContent = R().foe.f.d; } }, ms || 2800);
};
// 独り言は、場面の下のふちに1行
B.mono = t => { const m = $('#r-mono'); m.textContent = t; m.classList.add('on'); clearTimeout(B.mono.t); B.mono.t = setTimeout(() => m.classList.remove('on'), 3200); };
B.banner = () => { const b = $('#r-banner'); b.innerHTML = `<small>${S.areaName(R().area)}</small>${IA().nm}`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); };
const heroImg = p => { const k = 'h1' + (p || ''); return has(k) ? img(k) : img('h1'); };
B.heroImg = heroImg;
B.pose = (p, ms) => {
  const h = $('#r-hero'); h.className = 'hero' + (p ? ' p' + p : ''); h.innerHTML = heroImg(has('h1' + p) ? p : '');
  clearTimeout(B.pose.t); if (p && ms) B.pose.t = setTimeout(() => B.pose(''), ms);
};
const foeImg = (f, charge) => { const id = has(f.id) ? f.id : (f.img || f.id); const k = charge && has(id + 'c') ? id + 'c' : id; return has(k) ? img(k) : `<div class="ph" style="--c:${f.c}"></div>`; };
const anim = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

// ---------- 敵の体つき（見た目で決める。番人はなし） ----------
const BODY = { heavy: 'e01 e08 e11 e12 e14 e34 e38 e3d e57 e58 e64 o12 o22 o46', swift: 'o11 o25 o33 o36 o42 e02 e04 e05 e0a e0b e18 e1d e22 e24 e25 e27 e28 e3a e53 e55 e61 e62 e65', hard: 'o26 o43 o44 e06 e16 e17 e1a e26 e2a e33 e35 e51 e54 e56 e66' };
const BD = B.BD = {
  heavy: { nm: '力', d: 'こうげきが2ダメージ（盾は2枚いる）。そのかわり動きがゆっくり', tm: 1.5, dmg: 2 },
  swift: { nm: 'すばやい', d: '動きが速い。そのかわり体力が少なめ', tm: .75, dmg: 1, hp: -1 },
  hard: { nm: 'かたい', d: '体力が多い', tm: 1, dmg: 1, hpx: 1.4 }
};
const bodyOf = f => { if (!f || f.boss) return null; for (const k in BODY) if (BODY[k].split(' ').includes(f.id)) return k; return null; };
const bd = () => R() && R().foe ? BD[R().foe.body] || { tm: 1, dmg: 1 } : { tm: 1, dmg: 1 };
const TIP = { el: '強敵：体力1.7倍で、行動も速い。たおすと かけら4〜6', wv: '番人の部屋：番人の前に、この塔の敵がつづけて出る。この旅で答えた問題が、もう一度出る（復習）' };
Object.entries(BD).forEach(([k, v]) => { TIP[k] = `${v.nm}：${v.d}`; });

// ---------- 敵が出る ----------
const infSpd = () => Math.max(.5, 1 - .06 * Math.floor(R().kills / 5));
B.infSpd = infSpd;
B.spawn = delay => {
  const r = R(); const wave = !r.inf && B.isBoss(r.floor) && r.wave > 0; const boss = B.isBoss(r.floor) && !wave; const A = AR(); let f;
  if (boss && r.inf) f = { ...D.FOE.e99, qt: D.FOE[A.boss].qt };
  else if (boss) f = D.FOE[A.boss];
  else if (wave) { const L = A.foes.filter(x => x !== r.lastWave); const met = L.filter(x => r.used.includes(x)); const c = met.length >= 2 ? met : L; const id = c[rnd(c.length)]; r.lastWave = id; f = D.FOE[id]; }
  else { const c = A.foes.filter(x => !r.used.includes(x)); const id = c.length ? c[rnd(c.length)] : A.foes[rnd(A.foes.length)]; f = D.FOE[id]; r.used.push(id); }
  const elite = !boss && r.nextElite; r.nextElite = false;
  const blk = r.inf ? Math.floor((r.floor - 1) / 10) : 0;
  const base = r.inf ? 4 + Math.ceil(((r.floor - 1) % 10 + 1) / 2) + blk : 3 + Math.ceil(r.floor / 2) + (B.dk() > 2 ? 1 : 0);
  const mx = boss && r.inf ? 14 + 3 * blk : boss ? 12 + 2 * ((A.dk || A.k) - 1) + (A.only ? 0 : 1) : elite ? Math.round(base * 1.7) : wave ? Math.round(base * .6) : base;
  const body = bodyOf(f), b = BD[body] || {};
  const hp = Math.max(2, Math.round(mx * (b.hpx || 1)) + (b.hp || 0));
  r.foe = { f, hp, max: hp, boss, elite, body, wave };
  Object.assign(r, { spAgain: false, spNext: false, acts: 0, bigN: 0, q: null, gOff: true, confuse: 0, fastNext: false, forceAtk: false, intent: null });
  B.sceneBg((boss || wave ? 'boss' : 'tower') + (A.k > 1 ? A.k : '')); bgm(boss || wave ? B.bossBgm() : B.towerBgm()); B.hud();
  $('#r-tags').innerHTML = (wave ? `<button class="tag wv" data-tip="wv">番人の部屋 ${B.WAVE - r.wave + 1}/${B.WAVE}</button>` : '') + (elite ? `<button class="tag el" data-tip="el">強敵</button>` : '') + (body ? `<button class="tag bd-${body}" data-tip="${body}">${BD[body].nm}</button>` : '');
  $('#r-fname').textContent = f.nm; $('#r-fdesc').textContent = f.d; $('#r-fdesc').classList.remove('say');
  $('#r-plate').hidden = false; B.foeBar();
  const fe = $('#r-foe'); fe.className = 'foe in' + (boss ? ' boss' : '') + (elite ? ' elite' : ''); fe.innerHTML = foeImg(f);
  clearQuiz();
  sfx('appear'); setTimeout(() => B.say(f.say), 500 + delay);
  const st = B.stats();
  if (st.first) setTimeout(() => { if (r.over) return; r.foe.hp = Math.max(1, r.foe.hp - st.first); B.foeBar(); anim($('#r-foe'), 'hit'); B.pop(`先制 −${st.first}`); }, 1000 + delay);
  setIntent();
  setTimeout(() => { if (!r.over) { r.gOff = false; nextQ(); } }, (st.first ? 1700 : 1300) + delay);
};
function clearQuiz() { ['#r-ch', '#r-ask', '#r-big', '#r-ex', '#r-qtag', '#r-qinfo'].forEach(k => { $(k).innerHTML = ''; }); $('#r-ex').className = 'ex'; $('#r-qc').classList.remove('sp'); }
B.clearQuiz = clearQuiz;
B.foeBar = () => { const r = R(); $('#r-fhp i').style.width = Math.max(0, r.foe.hp / r.foe.max * 100) + '%'; $('#r-fhp').dataset.n = Math.max(0, r.foe.hp) + ' / ' + r.foe.max; };

// ---------- 敵の行動ゲージ ----------
const ACT = B.ACT = {
  atk: { nm: 'こうげき', d: '1ダメージ' }, brk: { nm: '盾くだき', d: '盾を2枚こわす（盾がなければ1ダメージ）' },
  mad: { nm: 'まどわし', d: '次の3問は選択肢が6つ' }, fast: { nm: '早口', d: '次のこうげきが速い' },
  pre: { nm: '振り上げ', d: '次に必殺がくる' }, sp: { nm: '必殺', d: '2ダメージ' }
};
function cycle(k) {
  const r = R(); const st = B.stats(); let L = (B.MODE[S.set.mode] || 10) + st.time;
  if (k === 'sp') L += st.spTime; if (r.foe.elite) L *= .8; L *= bd().tm; if (r.inf) L *= infSpd();
  if (r.fastNext) { L *= .5; r.fastNext = false; }
  return Math.max(3, L);
}
function setIntent() {
  const r = R(); const f = r.foe.f; let k;
  if (r.spAgain || r.spNext) { k = 'sp'; r.spAgain = r.spNext = false; }
  else if (r.forceAtk) { k = 'atk'; r.forceAtk = false; }
  else if (f.boss && r.acts % 3 === 1) k = 'pre';
  else {
    const w = { atk: 2.2, brk: 1, mad: 1, fast: 1 }; if (f.fav) w[f.fav] *= 2;
    if (r.intent && w[r.intent] !== undefined && r.intent !== 'atk') w[r.intent] = 0;
    if (r.shield <= 0) w.brk *= .6;
    k = wpick(Object.keys(w), x => w[x]);
  }
  r.intent = k; r.gt = 0; r.gL = cycle(k);
  if (k === 'sp') { r.spLeft = 3; const fe = $('#r-foe'); fe.classList.add('chg'); fe.innerHTML = foeImg(f, 1); sfx('charge'); }
  drawIntent();
}
function drawIntent() {
  const r = R(); const a = ACT[r.intent]; const it = $('#r-intent'); it.className = 'intent i-' + r.intent;
  const d = r.intent === 'sp' ? `2ダメージ　あと${r.spLeft}問正解で止める` : r.intent === 'atk' ? bd().dmg + 'ダメージ' + (bd().dmg > 1 ? '（盾2枚で受ける）' : '') : a.d;
  it.innerHTML = `<small>次の行動</small><b>${a.nm}</b><span>${d}</span>`;
  $('#r-gauge').hidden = !B.MODE[S.set.mode]; drawG();
  if (r.q) $('#r-qtag').textContent = r.intent === 'sp' ? `必殺をためている　あと${r.spLeft}問正解で止める` : r.q.tag;
  $('#r-qc').classList.toggle('sp', r.intent === 'sp');
}
function drawG() { const r = R(); const x = Math.min(1, r.gt / r.gL); $('#r-gauge i').style.width = x * 100 + '%'; $('#r-gauge').classList.toggle('low', x > .7); }
let gLast = performance.now();
(function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(.1, (now - gLast) / 1000); gLast = now;
  const r = R();
  if (!r || r.over || r.gOff || r.paused || !r.intent || !B.MODE[S.set.mode] || UI.isOpen()) return;
  r.gt += dt; drawG(); if (r.gt >= r.gL) foeAct();
})(performance.now());
function foeAct() {
  const r = R(); if (!r || r.over || r.gOff) return;
  const k = r.intent; r.acts++; const fe = $('#r-foe');
  if (k === 'pre') { r.spNext = true; sfx('charge'); B.pop(`${r.foe.f.pre || '番人が力をためはじめた！'}<small>次は必殺</small>`, 'warn'); }
  if (!['mad', 'fast', 'pre'].includes(k)) anim(fe, 'lunge');
  if (k === 'atk') foeAttack();
  else if (k === 'brk') setTimeout(() => {
    if (!r || r.over) return;
    if (r.shield > 0) { const n = Math.min(2, r.shield); r.shield -= n; sfx('boom'); B.pop(n > 1 ? '盾を2枚くだかれた！' : '盾をくだかれた！', 'dmg'); B.hud(); }
    else hurt(1);
  }, 260);
  else if (k === 'mad') { r.confuse = 3; sfx('cloak'); B.pop('まどわされた！<small>次の3問は選択肢が6つ</small>', 'warn'); }
  else if (k === 'fast') { r.fastNext = true; r.forceAtk = true; sfx('charge'); B.pop('早口！<small>次のこうげきが速い</small>', 'warn'); }
  else if (k === 'sp') { special(); r.spAgain = true; }
  if (!r.over) setIntent();
}
B.foeAct = foeAct;
function foeAttack() {
  const r = R(); const st = B.stats();
  setTimeout(() => {
    if (!r || r.over) return; const dmg = bd().dmg;
    if (r.shield >= dmg) { r.shield -= dmg; B.pose('g', 800); sfx('block'); B.pop(dmg > 1 ? '盾2枚で受けた！' : '盾で受けた！', 'blk'); B.hud(); return; }
    if (r.shield > 0) { const n = r.shield; r.shield = 0; B.hud(); sfx('block'); B.pop('盾をつらぬかれた！', 'dmg'); setTimeout(() => { if (!r.over) hurt(dmg - n); }, 250); return; }
    if (Math.random() * 100 < st.parry) { B.pose('g', 800); sfx('block'); B.pop('受け流した！', 'blk'); return; }
    if (Math.random() * 100 < st.saveP) { B.pose('g', 800); sfx('block'); B.pop('重曹の泡がふせいだ', 'blk'); return; }
    hurt(dmg);
  }, 260);
}
function special() {
  const r = R(); const st = B.stats(); r.bigN++; sfx('boom');
  setTimeout(() => {
    if (!r || r.over) return;
    if (r.bigN >= 2 && Math.random() * 100 < st.parry) { B.pose('g', 800); sfx('block'); B.pop('見切った！', 'blk'); return; }
    if (st.nullSp > r.nullUsed) { r.nullUsed++; B.pose('g', 800); sfx('block'); B.pop('石灰石の殻が<br>必殺をふせいだ', 'blk'); return; }
    hurt(2);
    if (r.hp > 0) setTimeout(() => { if (!r.over) B.pop('番人は、まだ力をためている', 'warn'); }, 700);
  }, 300);
}
function hurt(n) {
  const r = R(); r.hp -= n; sfx('hurt'); B.pose('d', 700); anim($('#r-hero'), 'ouch'); anim($('#r-scene'), 'shake');
  B.pop(`−${n}`, 'dmg'); B.hud();
  if (r.hp <= 0) { r.over = true; setTimeout(() => PG.Run.end(false), 1000); }
}

// ---------- 問題を出す ----------
function nextQ() {
  const r = R(); if (!r || r.over) return;
  $('#r-hero').classList.remove('dash');
  const wide = r.confuse > 0 ? 6 : 4; if (r.confuse > 0) r.confuse--;
  const q = PG.Q.make(r.foe.f, wide); q.sp = r.intent === 'sp'; r.q = q; r.lock = false;
  $('#r-qc').classList.toggle('sp', q.sp);
  $('#r-qtag').textContent = q.sp ? `必殺をためている　あと${r.spLeft}問正解で止める` : q.tag;
  $('#r-qinfo').innerHTML = (q.rev ? '<b class="rv">リベンジ</b>' : '') + (q.wide ? '<span>まどわされている</span>' : '') + (r.streak >= 2 ? `<span>${r.streak}連続</span>` : '');
  $('#r-ask').textContent = q.ask; $('#r-big').innerHTML = q.big; $('#r-ex').innerHTML = ''; $('#r-ex').className = 'ex';
  const ch = $('#r-ch');
  if (q.ty === 'build') {
    ch.className = 'ch bd';
    ch.innerHTML = `<div class="brow"><button class="bk" id="r-clr">けす</button><div class="slot" id="r-slot"></div><button class="bk ok" id="r-ok">けってい</button></div>
      <div class="tiles">${q.tiles.map((c, i) => `<button class="tile${q.fm && /[0-9+−]/.test(c) ? ' tn' : ''}" data-i="${i}">${c}</button>`).join('')}</div>`;
    drawSlot();
  } else {
    ch.className = 'ch' + (q.sym ? ' syms' : '') + (q.wide ? ' six' : '');
    ch.innerHTML = q.opts.map((o, i) => `<button class="op" data-v="${o}"><small>${i + 1}</small>${q.fm ? fmt(o) : q.chg ? `<sup class="cg">${o}</sup>` : o}</button>`).join('');
  }
  r.t0 = performance.now();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
B.nextQ = nextQ;
function drawSlot() {
  const q = R().q; const s = $('#r-slot'); if (!s) return;
  s.innerHTML = q.cur.length ? `<span class="sy">${q.cur.map(i => q.fm ? tokHTML(q.tiles[i]) : q.tiles[i]).join('')}</span>` : '<span class="ph">ここにならべる</span>';
  $$('#r-ch .tile').forEach(b => { b.disabled = q.cur.includes(+b.dataset.i); }); $('#r-ok').disabled = !q.cur.length;
}

// ---------- 答える ----------
function zukan(q, ok) {
  const z = S.zrec(q.e.s);
  if (!ok) { z.ng++; return; }
  const l0 = S.zlv(q.e.s);
  if (q.read) z.r++; else if (!q.nz) z.w++;
  if (z.ng > 0) z.ng = Math.max(0, z.ng - .5);
  if (l0 < 3 && S.zlv(q.e.s) === 3) setTimeout(() => { sfx('gold'); B.pop(`図鑑が金になった<small>${show(q.e)}</small>`, 'heal'); }, 700);
  if (q.ty === 'pair') setTimeout(() => sfx('pair'), 150);
}
const isCrit = (dt, q, st) => { const rec = S.rec; const lim = rec.nA < 5 ? 3.5 : Math.max(1.5, Math.min(4, rec.avg * .85)); return dt < lim + st.crit + (q.ty === 'build' ? 2 : 0) + (q.e.fm ? 1 : 0); };
// まちがえたときに出す正解
const answerLine = q => {
  if (q.exp) return q.exp;
  const e = q.e;
  let t = `<b class="sy">${show(e)}</b> ＝ ${e.nm}`;
  if (e.n) t += `<small>（原子番号 ${e.n}）</small>`;
  if (e.cmp) t += `<small>（${fmt(e.c)} が${e.x}個、${fmt(e.a)} が${e.y}個で、電荷の合計が0）</small>`;
  if (q.ty === 'cnt' || q.ty === 'chg' || q.ty === 'cnum') t = `正解は <b>${q.ans}</b>　${t}`;
  return t;
};
B.resolve = (ok, btn) => {
  const r = R(); if (!r || r.lock || r.over) return; r.lock = true;
  const q = r.q; const dt = (performance.now() - r.t0) / 1000; const st = B.stats();
  zukan(q, ok); const revOk = PG.Q.after(q, ok);
  $$('#r-ch .op').forEach(b => { b.disabled = true; if (b.dataset.v === q.ans) b.classList.add('ok'); });
  if (btn && !ok) btn.classList.add('ng');
  $$('#r-ch .tile, #r-ch .bk').forEach(b => { b.disabled = true; });
  if (q.ty === 'build') { const s = $('#r-slot'); s.classList.add(ok ? 'ok' : 'ng'); }
  const ex = $('#r-ex');
  if (ok) {
    ex.innerHTML = answerLine(q); ex.className = 'ex ok';
    const crit = isCrit(dt, q, st);
    if (q.ty !== 'build') { S.rec.avg = S.rec.nA ? S.rec.avg * .85 + dt * .15 : dt; S.rec.nA++; }
    r.streak++; let d = crit ? 2 + st.critDmg : 1; let extra = '';
    if (st.combo && r.streak % 3 === 0) { d += st.combo; extra = `<small>${r.streak}連続 +${st.combo}</small>`; }
    if (r.foe.boss) d += st.bossDmg;
    if (revOk) { r.shield++; S.rec.rev++; extra += '<small>リベンジ成功　盾 +1</small>'; setTimeout(() => sfx('revenge'), 120); B.hud(); }
    let stop = false;
    if (r.intent === 'sp') {
      r.spLeft--;
      if (r.spLeft <= 0) { stop = true; r.bigN = 0; const fe = $('#r-foe'); fe.classList.remove('chg'); fe.innerHTML = foeImg(r.foe.f); r.acts++; setIntent(); }
      else drawIntent();
    }
    attack(crit, d, extra, stop);
  } else {
    // まちがえたら、正解を大きく出す。この元素・式は少しあとでリベンジとしてもう一度出る
    r.streak = 0; sfx('ng');
    ex.innerHTML = `<span class="lb">正解</span>${answerLine(q)}<small class="nx">少しあとで、もう一度出る</small>`; ex.className = 'ex ng';
    if (B.MODE[S.set.mode]) { r.gt = Math.min(r.gL, r.gt + r.gL * .35); drawG(); } else foeAct();
    S.save();
    setTimeout(nextQ, 2200);
  }
};
B.foeImg = foeImg;
// 会心の突進：敵の手前で止まる
function dashX() {
  const h = $('#r-hero'), fe = $('#r-foe'); const hi = h.querySelector('img') || h, fi = fe.querySelector('img,.ph') || fe;
  const hr = hi.getBoundingClientRect(), fr = fi.getBoundingClientRect();
  return Math.max(0, fr.left + fr.width * .08 - hr.right + hr.width * .12);
}
function attack(crit, d, extra, stop) {
  const r = R(); sfx(crit ? 'crit' : 'ok');
  if (crit) { const h = $('#r-hero'); h.style.setProperty('--dx', dashX() + 'px'); B.pose('a', 650); h.classList.add('dash'); }
  else { B.pose('m', 650); anim($('#r-bolt'), 'go'); }
  setTimeout(() => {
    if (!r || r.over) return;
    sfx('hit'); anim($('#r-foe'), 'hit'); r.foe.hp -= d; B.foeBar();
    B.pop((stop ? '必殺を止めた！<br>' : '') + (crit ? `クリティカル −${d}` : `−${d}`) + extra, crit ? 'crit' : '');
    S.save();
    if (r.foe.hp <= 0) setTimeout(() => PG.Run.defeat(), 500); else setTimeout(nextQ, stop ? 1100 : 800);
  }, crit ? 330 : 420);
}

// ---------- 入力 ----------
$('#r-ch').addEventListener('click', e => {
  const r = R(); if (!r || r.lock || !r.q) return; const q = r.q;
  const op = e.target.closest('.op'); if (op) { B.resolve(op.dataset.v === q.ans, op); return; }
  const tl = e.target.closest('.tile'); if (tl && q.cur.length < (q.max || 3)) { q.cur.push(+tl.dataset.i); sfx('tile'); drawSlot(); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'r-clr') { q.cur.pop(); drawSlot(); return; }
  if (b.id === 'r-ok' && q.cur.length) B.resolve(q.cur.map(i => q.tiles[i]).join('') === q.ans);
});
document.addEventListener('keydown', e => {
  const r = R(); if (UI.isOpen() || !r || r.lock || !r.q) return;
  if (r.q.ty !== 'build') { const n = +e.key; if (n >= 1 && n <= 6) { const b = $$('#r-ch .op')[n - 1]; if (b) b.click(); } }
  else if (e.key === 'Enter') { const b = $('#r-ok'); if (b && !b.disabled) b.click(); }
  else if (e.key === 'Backspace') { const b = $('#r-clr'); if (b) b.click(); }
});
// 印の説明（強敵・体つき）は、押すと出る
$('#r-tags').addEventListener('click', e => { const b = e.target.closest('[data-tip]'); if (b) UI.toast(TIP[b.dataset.tip], 3200); });
})();
