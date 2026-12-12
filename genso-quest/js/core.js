// パッと元素クエスト ver3　土台（道具・保存・音・絵・重ねる画面・会話）
// ファイルどうしは window.PG の下で受けわたす。名前の重なりを避けるため、画面の部品の id は
// 拠点 h-、塔 r-、重ねる画面 o- で始める。
const PG = window.PG = {};
(() => {
const D = DATA;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const wpick = (arr, wf) => {
  let t = 0; const ws = arr.map(x => { const w = Math.max(0, wf(x)); t += w; return w; });
  let r = Math.random() * t;
  for (let i = 0; i < arr.length; i++) { r -= ws[i]; if (r < 0) return arr[i]; }
  return arr[arr.length - 1];
};
const wait = ms => new Promise(r => setTimeout(r, ms));
PG.U = { $, $$, rnd, shuf, pick, wpick, wait };

// ---------- 絵と音の一覧（assets.js は tools/manifest.py が img・sfx・bgm のフォルダから作る） ----------
const AS = window.ASSETS || { img: [], sfx: [], bgm: [] };
const IMG = new Set(AS.img), SFX = new Set(AS.sfx), BGM = new Set(AS.bgm);
const has = k => IMG.has(k);
const img = (k, cls) => has(k) ? `<img src="img/${k}.webp" alt="" class="${cls || ''}" draggable="false">` : '';
PG.A = { has, img, IMG, SFX, BGM };

// ---------- 保存 ----------
// 記録は旅（i＝無機、o＝有機）ごとに別。速さと音の設定は共通
const KEY = 'patto-genso-v3';
const def = () => ({
  kak: 0, up: { hp: 0, sh: 0, rr: 0, tm: 0, pa: 0, hl: 0 }, z: {}, made: {}, ret: 0, clears: 0, runs: 0,
  ac: {}, ar: {}, area: 0, infBest: 0, avg: 0, nA: 0, mono: [], cloak: [], bossL: {},
  jin: 0, fire: 0, chap: [], ent: [], log: [], jSeen: 0, mSeen: 0, rev: 0
});
const defSet = () => ({ mode: 'fast', snd: true, bgm: true, trk: 'i', first: true });
const S = PG.S = { rec: null, set: null };
// localStorage が使えない画面でも、開いているあいだは MEM に残す
const MEM = {};
const read = k => { let v = null; try { v = localStorage.getItem(k); } catch (e) {} if (v == null) v = MEM[k] ?? null; try { return JSON.parse(v || 'null'); } catch (e) { return null; } };
const write = (k, v) => { const j = JSON.stringify(v); MEM[k] = j; try { localStorage.setItem(k, j); } catch (e) {} };
// この端末に記録が残るか（残らないときは設定で知らせて、セーブコードをすすめる）
S.persist = (() => { try { localStorage.setItem(KEY + '-chk', '1'); const ok = localStorage.getItem(KEY + '-chk') === '1'; localStorage.removeItem(KEY + '-chk'); return ok; } catch (e) { return false; } })();
S.trackAreas = t => Object.keys(D.AR).map(Number).filter(a => (D.AR[a].tr || 'i') === t);
S.load = () => {
  S.set = Object.assign(defSet(), read(KEY + '-set') || {});
  const r = read(KEY + '-' + S.set.trk) || {};
  S.rec = Object.assign(def(), r); S.rec.up = Object.assign(def().up, r.up || {});
  const NA = S.trackAreas(S.set.trk);
  if (!NA.includes(S.rec.area) || !S.isOpen(S.rec.area)) S.rec.area = NA[0];
};
S.save = () => { write(KEY + '-set', S.set); write(KEY + '-' + S.set.trk, S.rec); };
S.setTrack = t => { if (t === S.set.trk) return; S.save(); S.set.trk = t; S.load(); S.save(); };
S.resetAll = () => { ['i', 'o', 'set'].forEach(k => { delete MEM[KEY + '-' + k]; try { localStorage.removeItem(KEY + '-' + k); } catch (e) {} }); S.load(); };

// ---------- セーブコード ----------
// 記録（無機・有機・設定）を1本の文字にする。生徒は Classroom やメモに貼っておき、
// 別の端末・ブラウザで貼ると続きから遊べる（アカウントへの保存は、リンクから開いた生徒には使えないため）
const PFX = 'PGQ3-';
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = t => { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return Uint8Array.from(atob(t), c => c.charCodeAt(0)); };
const pipe = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
S.exportCode = async () => {
  S.save();
  const st = read(KEY + '-set'); if (st) { delete st.all; st.dirty = false; }   // 先生用の「全部開く」はコードに入れない
  const data = { v: 3, t: Date.now(), set: st, i: read(KEY + '-i'), o: read(KEY + '-o') };
  let u8 = new TextEncoder().encode(JSON.stringify(data)); let z = 'J';
  if (window.CompressionStream) { try { u8 = await pipe(u8, new CompressionStream('deflate-raw')); z = 'Z'; } catch (e) {} }
  return PFX + z + b64(u8);
};
S.importCode = async code => {
  code = (code || '').replace(/\s+/g, '');
  if (!code.startsWith(PFX) || code.length < PFX.length + 8) throw new Error('fmt');
  const z = code[PFX.length]; let u8 = unb64(code.slice(PFX.length + 1));
  if (z === 'Z') u8 = await pipe(u8, new DecompressionStream('deflate-raw')); else if (z !== 'J') throw new Error('fmt');
  const txt = new TextDecoder().decode(u8);
  if (txt.includes('<')) throw new Error('bad');
  const d = JSON.parse(txt);
  const obj = x => x == null || (typeof x === 'object' && !Array.isArray(x));
  if (!d || d.v !== 3 || ![d.set, d.i, d.o].every(obj)) throw new Error('bad');
  ['set', 'i', 'o'].forEach(k => { if (d[k]) write(KEY + '-' + k, d[k]); else { delete MEM[KEY + '-' + k]; try { localStorage.removeItem(KEY + '-' + k); } catch (e) {} } });
  S.load(); return d;
};
// 区域が開いているか：無限の塔は区域1のクリアで、ほかは一つ前の区域のクリアで開く
S.isOpen = a => {
  const A = D.AR[a]; if (!A) return false; const rec = S.rec;
  if (S.set && S.set.all) return true;   // 先生用：タイトルの ver3 を5回押すと全部開く
  if (A.inf) return (rec.ac[1] || 0) > 0;
  const NA = S.trackAreas(A.tr || 'i').filter(x => !D.AR[x].inf);
  const i = NA.indexOf(a); return i <= 0 || (rec.ac[NA[i - 1]] || 0) > 0;
};
S.areaName = a => D.AR[a] && D.AR[a].lb || '区域' + a;
// 図鑑：書ける（名前→記号・式）と読める（記号・式→名前）をそれぞれ3回で金
S.zrec = s => S.rec.z[s] || (S.rec.z[s] = { w: 0, r: 0, ng: 0 });
S.zlv = s => { const z = S.rec.z[s]; if (!z) return 0; const a = z.w >= 3, b = z.r >= 3; return a && b ? 3 : (a || b) ? 2 : 1; };

// ---------- 音 ----------
// 届いていない効果音は近い音で鳴らす
const ALIAS = { clear: 'chest', open: 'cast_up', gold: 'star', boon: 'star', levelup: 'cast_up', evolve: 'chest', block: 'guard', tile: 'tap', stairs: 'walk', return: 'cast_down', cloak: 'down', revenge: 'gold' };
const GAIN = { crit: 1.1, hurt: 1.1, guard: 1.1, win: 1.1, lose: .7, chest: 1.1, boom: 1.1, step: .8, walk: 1.1, star: .8, tap: 1.1, cast_up: .9, cast_down: .9, down: .9, boon: .9, levelup: .85, evolve: 1.2, block: 1.1, tile: 1.3, stairs: 1.2, return: .85, cloak: .8, fire: .9, memory: 1.1, page: .85, mark: .8, pair: 1.3, gold: .95, open: 1.3 };
let AC = null; const SB = {}; let loaded = false;
const ac = () => {
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); setTimeout(loadSfx); }
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { AC = null; }
  return AC;
};
function loadSfx() {
  if (loaded || !AC) return; loaded = true;
  SFX.forEach(k => fetch('sfx/' + k + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject())
    .then(b => AC.decodeAudioData(b)).then(d => { SB[k] = d; }).catch(() => {}));
}
const sfx = k => {
  if (!S.set.snd) return; const a = ac(); if (!a) return;
  let key = SB[k] ? k : ALIAS[k]; if (key && !SB[key] && ALIAS[key]) key = ALIAS[key];
  const b = SB[key]; if (!b) return;
  const s = a.createBufferSource(); s.buffer = b; const g = a.createGain(); g.gain.value = .55 * (GAIN[key] || 1);
  s.connect(g).connect(a.destination); s.start();
};
// BGM：区域ごとの曲が無ければ、番号を1つずつ下げた曲（tower5 → tower4 …）
const BA = {}; let bgK = null, bgCur = null, bgHold = false;
const bgm = k => {
  if (k !== undefined) bgK = k;
  let f = bgK; while (f && !BGM.has(f) && /\d$/.test(f)) f = f.replace(/\d+$/, m => +m > 2 ? String(+m - 1) : '');
  if (f && !BGM.has(f)) f = null;
  const go = S.set.bgm && f && !bgHold && !document.hidden;
  Object.entries(BA).forEach(([n, a]) => { if (!go || n !== f) a.pause(); });
  if (!go) return;
  let a = BA[f]; if (!a) { a = BA[f] = new Audio('bgm/' + f + '.mp4'); a.loop = true; a.preload = 'auto'; a.volume = .3; }
  if (bgCur !== f) { a.currentTime = 0; bgCur = f; }
  if (a.paused) a.play().catch(() => {});
};
bgm.hold = v => { bgHold = v; bgm(); };
PG.snd = { ac, sfx, bgm };

// ---------- 重ねる画面・小さな知らせ ----------
const ov = $('#ov'), ovc = $('#o-card');
const UI = PG.UI = {};
UI.isOpen = () => ov.classList.contains('on');
UI.open = (html, cls) => {
  ovc.className = 'card ' + (cls || ''); ovc.innerHTML = html; ovc.onclick = null;
  ov.classList.add('on'); ov.scrollTop = 0; ovc.scrollTop = 0;
  const f = ovc.querySelector('[data-f]') || ovc.querySelector('.row .btn:last-child') || ovc.querySelector('button');
  if (f) f.focus({ preventScroll: true });
};
UI.close = () => { ov.classList.remove('on'); ovc.innerHTML = ''; ovc.onclick = null; };
UI.card = ovc;
UI.toast = (t, ms) => {
  const e = $('#toast'); e.innerHTML = t; e.classList.add('on');
  clearTimeout(UI.toast.t); UI.toast.t = setTimeout(() => e.classList.remove('on'), ms || 2400);
};

// ---------- 会話（タップで1行ずつ） ----------
// talk({ title, lines:[[話す人, せりふ]], kind:'enter'|'past'|'fire'|'chap', pic:'絵の名前', picLast:真なら最後の行で絵を出す, button:'最後のボタンの字', done })
UI.talk = o => {
  let i = 0; const lines = o.lines; const W = D.WHO;
  // 今のジンと黒マントはフードの顔（p_k）。若いジンの顔（p_jin）は昔の会話だけ
  const faceKey = w => (w === 'k' || (w === 'jin' && o.kind !== 'past')) ? 'p_k' : 'p_' + w;
  const line = ([w, t]) => {
    if (!w) return `<p class="tl nar">${t}</p>`;
    const f = has(faceKey(w)) ? `<img class="fc" src="img/${faceKey(w)}.webp" alt="">` : '';
    return `<p class="tl who"><b class="w-${w}">${f}${W[w]}</b><span>${t}</span></p>`;
  };
  const draw = () => {
    const last = i >= lines.length - 1;
    const showPic = o.pic && has(o.pic) && (!o.picLast || last);
    UI.open(`${showPic ? `<div class="tpic${o.picLast ? ' tin' : ''}" style="background-image:url(img/${o.pic}.webp)"></div>` : ''}
      <div class="talk"><p class="ttl">${o.title}</p><div class="tls">${lines.slice(0, i + 1).map(line).join('')}</div></div>
      <div class="row"><button class="btn${last ? '' : ' sub'}" id="o-next">${last ? (o.button || 'すすむ') : '▼ つづき'}</button></div>`, 'talkc ' + (o.kind || ''));
    const box = ovc.querySelector('.tls'); box.scrollTop = box.scrollHeight;
    $('#o-next').onclick = () => { if (last) { UI.close(); o.done && o.done(); } else { i++; sfx('tap'); draw(); } };
  };
  draw();
};
})();
