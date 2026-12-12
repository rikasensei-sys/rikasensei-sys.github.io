// パッと元素クエスト ver3　拠点（屋根裏）と、拠点から開く画面
// 拠点は1画面に収める：次の行き先のカード、「塔へ向かう」、5つのボタン（図鑑・レシピ帳・修行・旅の日誌・遊び方）
(() => {
const D = DATA, { $, $$ } = PG.U, { has, img } = PG.A, { sfx, bgm } = PG.snd, UI = PG.UI, S = PG.S, { sub, need, fmt, show } = PG.C;
const Hub = PG.Hub = {};
const MODES = [['none', 'なし', 'まちがえたときだけ'], ['slow', 'ゆっくり', '15秒ごと'], ['fast', 'ふつう', '8秒ごと'], ['rapid', '速い', '5秒ごと']];
const modeName = () => MODES.find(m => m[0] === S.set.mode)[1];
const NA = () => S.trackAreas(S.set.trk);
// 図鑑に出す区域（下の階は、上の階が開いたら上の階にまとめる。無限の塔は出さない）
const zAreas = () => NA().filter(S.isOpen).filter(a => !D.AR[a].inf).filter(a => !(D.AR[a].only && S.isOpen(a + 1)));
const allItems = () => [...new Map(zAreas().flatMap(a => D.AR[a].items).map(e => [e.s, e])).values()];
const UPS = [
  { k: 'hp', nm: '体力の修行', d: '最大HP +1', cost: [2, 6, 12, 20, 30] },
  { k: 'tm', nm: '素早さの修行', d: '敵の行動まで +1秒', cost: [2, 6, 12, 20, 30] },
  { k: 'pa', nm: '受け流しの修行', d: 'こうげきを受け流す確率 +5%', cost: [3, 8, 15, 24] },
  { k: 'sh', nm: '盾の修行', d: '各階の盾 +1', cost: [3, 10, 20] },
  { k: 'hl', nm: '休息の心得', d: '階をのぼるたび HP+1', cost: [4, 14] },
  { k: 'rr', nm: '見直しの心得', d: '加護をえらび直せる回数 +1', cost: [3, 10] }
];
const canUp = () => UPS.some(u => { const l = S.rec.up[u.k]; return l < u.cost.length && S.rec.kak >= u.cost[l]; });
Hub.journalOpen = () => D.JOURNAL.filter(j => (j.tr || 'i') === S.set.trk).filter(j => j.ar ? (S.rec.ar[j.ar[0]] || 0) >= j.ar[1] : j.ca ? (S.rec.ac[j.ca] || 0) > 0 : S.rec.ret >= j.ret && (!j.clear || S.rec.clears >= j.clear));
const memN = () => S.rec.jin + S.rec.fire + S.rec.chap.length;

// ---------- 拠点 ----------
Hub.draw = () => {
  const rec = S.rec; const a = rec.area; const A = D.AR[a];
  $('#h-hero').innerHTML = img('h1');
  const it = allItems(); const ga = it.filter(e => S.zlv(e.s) === 3).length;
  $('#h-stats').innerHTML = `<div><small>かけら</small><b>${rec.kak}</b></div><div><small>図鑑の金</small><b>${ga}<i>/${it.length}</i></b></div><div><small>番人をたおした</small><b>${rec.clears}<i>回</i></b></div>`;
  const st = A.inf ? `最高 ${rec.infBest || 0}階` : rec.ac[a] ? `クリア ${rec.ac[a]}回` : 'まだクリアしていない';
  $('#h-dest').innerHTML = `<small class="trk-l">${S.set.trk === 'o' ? '有機の旅' : '無機の旅'}</small><b>${S.areaName(a)}　${A.nm}</b><span>${A.short}</span><span class="st">${st}</span>`;
  $('#h-speed').textContent = `敵の速さ：${modeName()}`;
  const jn = Hub.journalOpen().length;
  const marks = { zk: `${ga}/${it.length}`, rc: `${D.RCP.filter(r => rec.made[r.id]).length}/${D.RCP.length}`, up: canUp() ? '<b class="new">強くなれる</b>' : '', jr: (jn > rec.jSeen || memN() > rec.mSeen) ? '<b class="new">新</b>' : '', help: '',
    sv: S.set.dirty ? '<b class="new">まだ</b>' : S.set.exp ? (d => `${d.getMonth() + 1}/${d.getDate()}`)(new Date(S.set.exp)) : '' };
  $$('#h-menu [data-v]').forEach(b => { b.querySelector('small').innerHTML = marks[b.dataset.v]; });
  $('#h-snd').textContent = (S.set.snd ? '音 ON' : '音 OFF');
};

// ---------- 塔の地図（行き先をえらぶ） ----------
Hub.map = () => {
  const trk = S.set.trk;
  const row = a => {
    const A = D.AR[a]; const o = S.isOpen(a); const st = A.inf ? (o ? `最高 ${S.rec.infBest || 0}階` : '区域1の番人をたおすと開く') : o ? (S.rec.ac[a] ? `クリア ${S.rec.ac[a]}回` : 'まだクリアしていない') : '前の番人をたおすと開く';
    return `<button class="mp${a === S.rec.area ? ' on' : ''}${o ? '' : ' lk'}" data-a="${a}" ${o ? '' : 'disabled'}><b>${S.areaName(a)}</b><span>${A.nm}<small>${A.short}</small></span><i>${st}</i></button>`;
  };
  UI.open(`<h2>塔の地図</h2><div class="tabs" role="tablist"><button data-t="i" aria-pressed="${trk === 'i'}">無機の旅<small>元素・分子・イオン</small></button><button data-t="o" aria-pressed="${trk === 'o'}">有機の旅<small>有機化合物</small></button></div>
    <p class="note">${trk === 'o' ? '有機の旅は、無機の旅とは記録・かけら・修行が別。最初から挑める。' : '番人をはじめてたおすと、次の区域が開く。'}</p>
    <div class="mps">${NA().map(row).join('')}</div><div class="row"><button class="btn" data-close>とじる</button></div>`, 'wide');
  UI.card.onclick = e => {
    const t = e.target.closest('[data-t]'); if (t) { if (t.dataset.t !== S.set.trk) { sfx('page'); S.setTrack(t.dataset.t); Hub.draw(); Hub.map(); } return; }
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    S.rec.area = +b.dataset.a; S.save(); sfx('tap'); UI.close(); Hub.draw();
  };
};

// ---------- 設定 ----------
Hub.settings = () => {
  UI.open(`<h2>設定</h2><p class="lab">敵の行動の速さ</p><div class="tabs four">${MODES.map(([k, n, d]) => `<button data-m="${k}" aria-pressed="${S.set.mode === k}">${n}<small>${d}</small></button>`).join('')}</div>
    <p class="note">敵は、答えているあいだもゲージがたまり、満タンで行動する。「なし」は、まちがえたときだけ行動する。</p>
    <p class="lab">音</p><div class="tabs"><button data-s="snd" aria-pressed="${S.set.snd}">効果音 ${S.set.snd ? 'ON' : 'OFF'}</button><button data-s="bgm" aria-pressed="${S.set.bgm}">BGM ${S.set.bgm ? 'ON' : 'OFF'}</button></div>
    <p class="lab">記録</p>${S.persist ? '' : '<p class="warn">この画面では、記録が端末に残らない。閉じる前に「セーブコードを出す」で記録を残そう。</p>'}
    <div class="row left"><button class="btn sub small" id="o-exp">セーブコードを出す</button><button class="btn sub small" id="o-imp">セーブコードで続きから</button></div>
    <p class="note">${S.set.exp ? `最後にセーブコードを出した日：${new Date(S.set.exp).toLocaleDateString('ja-JP')}` : 'セーブコードを出しておくと、別の端末やブラウザでも続きから遊べる。'}</p>
    <button class="btn ghost small" id="o-reset">記録をすべて消す</button>
    <div class="row"><button class="btn" data-close>とじる</button></div>`);
  UI.card.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { S.set.mode = b.dataset.m; S.save(); sfx('tap'); Hub.settings(); Hub.draw(); }
    else if (b.dataset.s) { S.set[b.dataset.s] = !S.set[b.dataset.s]; S.save(); PG.snd.ac(); bgm(); sfx('tap'); Hub.settings(); Hub.draw(); }
    else if (b.id === 'o-reset') Hub.reset();
    else if (b.id === 'o-exp') Hub.saveCode(Hub.settings);
    else if (b.id === 'o-imp') Hub.loadCode(Hub.settings, Hub.settings);
  };
};
// セーブコードを出す。back：とじたあとに戻る画面（なければ閉じるだけ）
Hub.saveCode = async back => {
  const fin = () => { if (back) back(); else { UI.close(); Hub.draw(); } };
  UI.open('<h2>セーブコード</h2><p class="note">つくっています……</p>', 'codec');
  let code; try { code = await S.exportCode(); } catch (e) { code = null; }
  if (!code) { UI.open('<h2>セーブコード</h2><p class="warn">コードをつくれなかった。</p><div class="row"><button class="btn" id="o-cx">とじる</button></div>', 'codec'); $('#o-cx').onclick = fin; return; }
  S.set.exp = Date.now(); S.set.dirty = false; S.save();
  UI.open(`<h2>セーブコード</h2><p class="note">この文字が、今の記録（無機の旅・有機の旅・設定）。<b>全部コピーして</b>、Classroom やメモに貼っておこう。別の端末やブラウザでは、タイトル画面の「セーブコードで続きから」に貼ると、続きから遊べる。</p>
    <textarea class="code" id="o-code" readonly rows="5" spellcheck="false"></textarea><p class="note">${code.length}文字　PGQ3- から最後まで全部</p>
    <div class="row"><button class="btn sub" id="o-copy">コピー</button><button class="btn" id="o-cx" data-f>とじる</button></div>`, 'codec');
  const ta = $('#o-code'); ta.value = code; ta.onfocus = () => ta.select();
  $('#o-cx').onclick = fin;
  $('#o-copy').onclick = async () => {
    let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (e2) {} }
    sfx('tap'); UI.toast(ok ? 'コピーした。メモや Classroom に貼っておこう' : 'コピーできなかった。文字を長押し（または Ctrl+A）で全部えらんで、コピーしよう', 3000);
  };
};
// 拠点の「セーブ」ボタン
Hub.savePanel = () => {
  UI.open(`<h2>セーブ</h2><p class="note">記録は、この端末に自動で残る。でも、ブラウザの記録を消したり、別の端末で遊んだりすると、はじめからになる。<b>旅が終わったら、セーブコードを出して Classroom やメモに貼っておこう。</b></p>
    ${S.persist ? '' : '<p class="warn">この画面では、記録が端末に残らない。閉じる前にセーブコードを出そう。</p>'}
    <p class="note">${S.set.exp ? `最後にセーブコードを出した日：${new Date(S.set.exp).toLocaleDateString('ja-JP')}${S.set.dirty ? '（そのあとも旅をした）' : ''}` : 'まだセーブコードを出していない。'}</p>
    <div class="cards two"><button class="bc" id="o-exp"><b>セーブコードを出す</b><span class="eff">今の記録を文字にして、コピーする</span></button><button class="bc" id="o-imp"><b>セーブコードで続きから</b><span class="eff">前に出したコードを貼って、記録を戻す</span></button></div>
    <div class="row"><button class="btn" data-close>とじる</button></div>`);
  $('#o-exp').onclick = () => Hub.saveCode(Hub.savePanel);
  $('#o-imp').onclick = () => Hub.loadCode(null, Hub.savePanel);
};
// セーブコードで続きから。done：読みこんだあと、back：やめたとき
Hub.loadCode = (done, back) => {
  UI.open(`<h2>セーブコードで続きから</h2><p class="note">前に出したセーブコードを貼りつけて「読みこむ」。この端末の今の記録は、コードの記録に入れかわる。</p>
    <textarea class="code" id="o-code" rows="5" spellcheck="false" placeholder="PGQ3- ではじまる文字を、ここに貼りつける"></textarea><p class="warn" id="o-err"></p>
    <div class="row"><button class="btn ghost" id="o-cx">やめる</button><button class="btn" id="o-load" data-f>読みこむ</button></div>`, 'codec');
  $('#o-cx').onclick = () => { if (back) back(); else UI.close(); };
  $('#o-load').onclick = async () => {
    try {
      const d = await S.importCode($('#o-code').value); const i = d.i || {};
      UI.close(); sfx('open'); Hub.draw();
      UI.toast(`記録を読みこんだ<br><small>かけら ${+i.kak || 0}　番人をたおした ${+i.clears || 0}回</small>`, 3000);
      if (done) done();
    } catch (e) { $('#o-err').textContent = 'コードが読めなかった。PGQ3- から最後まで、全部はれているか確かめよう。'; }
  };
};
Hub.reset = () => {
  UI.open(`<div class="first"><h2>記録をすべて消す？</h2><p>無機の旅と有機の旅の両方で、図鑑・かけら・修行・物語の進み具合・旅の日誌が、すべて消えて、はじめからになる。</p><p class="note">消した記録は、もとに戻せない。</p></div>
    <div class="row"><button class="btn ghost" data-close>やめる</button><button class="btn danger" id="o-rst">消して、はじめから</button></div>`);
  $('#o-rst').onclick = () => { const keep = { snd: S.set.snd, bgm: S.set.bgm }; S.resetAll(); Object.assign(S.set, keep); S.save(); UI.close(); sfx('tap'); Hub.draw(); setTimeout(Hub.first, 300); };
};

// ---------- 図鑑 ----------
Hub.zukan = a => {
  const zs = zAreas(); a = a || S.rec.area; if (!zs.includes(a)) a = zs.find(x => x > a) || zs[zs.length - 1] || NA()[0];
  const tabs = `<div class="tabs sm">${zs.map(x => `<button data-za="${x}" aria-pressed="${x === a}">${S.areaName(x)}</button>`).join('')}</div>`;
  const A = D.AR[a]; const fm = A.k > 2; const it = A.items; const gold = it.filter(e => S.zlv(e.s) === 3).length;
  const cell = (e, style) => { const l = S.zlv(e.s); const z = S.rec.z[e.s] || { w: 0, r: 0 }; return `<div class="zc l${l}"${style || ''}>${e.n ? `<small>${e.n}</small>` : ''}<b class="sy">${l ? show(e) : '?'}</b><span>${l ? e.nm : ''}</span><i>書${Math.min(3, z.w)}・読${Math.min(3, z.r)}</i></div>`; };
  const body = a === 1 ? `<div class="zk">${D.EL.map(e => cell(e, ` style="grid-row:${e.p};grid-column:${e.g <= 2 ? e.g : e.g - 10}"`)).join('')}</div>` : `<div class="zg">${it.map(e => cell(e)).join('')}</div>`;
  UI.open(`<h2>図鑑<small>${S.areaName(a)}　${A.nm}</small></h2>${tabs}
    <p class="note">名前→${fm ? '式' : '記号'}（書ける）と、${fm ? '式' : '記号'}→名前（読める）を、それぞれ3回正解すると金。片方だけなら銀。　金 ${gold} / ${it.length}</p>
    <div class="zw">${body}</div><div class="row"><button class="btn" data-close>もどる</button></div>`, 'wide');
  UI.card.onclick = e => { const b = e.target.closest('[data-za]'); if (b) { sfx('page'); Hub.zukan(+b.dataset.za); } };
};

// ---------- レシピ帳 ----------
Hub.recipes = inRun => {
  const r = PG.R; const list = inRun && r ? D.AR[r.area].rcp.map(id => D.RBY[id]) : [...new Set(NA().filter(S.isOpen).flatMap(a => D.AR[a].rcp))].map(id => D.RBY[id]);
  const rows = list.map(rc => { const k = S.rec.made[rc.id]; const can = inRun && r && PG.Run.canMake(rc);
    return `<div class="rc${k ? ' on' : ''}${can ? ' can' : ''}"><b>${k ? img('rc_' + rc.id, 'rcmini') + `${rc.nm}　${sub(rc.f)}` : '？？？'}</b><span class="mt">${need(rc.need)}</span><span class="eff">${k ? rc.txt + `<small>（${k}回つくった）</small>` : 'まだつくっていない'}</span></div>`; }).join('');
  UI.open(`<h2>レシピ帳<small>${D.RCP.filter(rc => S.rec.made[rc.id]).length} / ${D.RCP.length}</small></h2>
    <p class="note">材料の加護がそろうと、まぜて物質の加護にできる。数字は必要なレベル（O<sub>3</sub> は O の Lv3）。${inRun ? 'この区域で作れるものだけを出している。' : ''}</p><div class="rcs">${rows}</div>
    <div class="row"><button class="btn" id="o-back">もどる</button></div>`, 'wide');
  $('#o-back').onclick = () => { if (inRun) PG.Run.boonPick(); else UI.close(); };
};

// ---------- 修行 ----------
Hub.upgrade = () => {
  UI.open(`<h2>修行<small>かけら ${S.rec.kak}</small></h2><p class="note">塔で集めたかけらで、旅のはじめから強くなれる。かけらは強敵・番人・宝箱から。</p>
    <div class="ups">${UPS.map(u => { const l = S.rec.up[u.k]; const mx = l >= u.cost.length; const c = u.cost[l];
      return `<div class="up"><b>${u.nm}</b><span>${u.d}</span><i>${'●'.repeat(l)}${'○'.repeat(u.cost.length - l)}</i><button class="btn sub" data-up="${u.k}" ${mx || S.rec.kak < c ? 'disabled' : ''}>${mx ? 'きわめた' : `かけら ${c}`}</button></div>`; }).join('')}</div>
    <div class="row"><button class="btn" data-close>もどる</button></div>`, 'wide');
  UI.card.onclick = e => {
    const b = e.target.closest('[data-up]'); if (!b || b.disabled) return;
    const u = UPS.find(x => x.k === b.dataset.up); const l = S.rec.up[u.k];
    if (l < u.cost.length && S.rec.kak >= u.cost[l]) { S.rec.kak -= u.cost[l]; S.rec.up[u.k]++; S.save(); sfx('levelup'); Hub.upgrade(); Hub.draw(); }
  };
};

// ---------- 旅の日誌 ----------
// 次の話が開く場所を出す（「続きは 区域2 で」）
const nextHint = (list, n, how) => {
  if (n >= list.length) return '<p class="note done">ぜんぶ思い出した。</p>';
  const a = list[n].a; const open = S.isOpen(a);
  return `<p class="note nxt">次の話：${how}${a > 1 ? `（${S.areaName(a)}${open ? '以降の塔で' : 'が開いたら'}）` : ''}</p>`;
};
Hub.journal = tab => {
  tab = tab || 'log'; const js = Hub.journalOpen(); S.rec.jSeen = js.length; S.rec.mSeen = memN(); S.save();
  const W = D.WHO; const lines = ls => ls.map(([w, t]) => w ? `<p><b class="w-${w}">${W[w]}</b>　${t}</p>` : `<p class="nar">${t}</p>`).join('');
  let body = '';
  if (tab === 'log') {
    body = S.rec.log.length ? S.rec.log.map(l => `<article class="lg"><h3>${l.n}回目　${S.areaName(l.a)}　${l.clear ? '<b class="ok">番人をたおした</b>' : `${l.fl}階まで${l.quit ? '（引き返した）' : ''}`}<small>かけら +${l.kak}</small></h3>
      <p class="rt">${[...(l.route || '')].map(t => `<i class="t-${t}">${PG.B.RT[t] ? PG.B.RT[t][1] || '・' : ''}</i>`).join('')}</p>
      ${l.kills.length ? `<p><span>たおした</span>${l.kills.join('、')}</p>` : ''}${l.boons.length ? `<p><span>加護</span>${l.boons.map(k => `<b class="sy">${k}</b>`).join(' ')}</p>` : ''}
      ${l.made.length ? `<p><span>進化</span>${l.made.map(id => sub(D.RBY[id].f)).join('、')}</p>` : ''}
      ${l.miss && l.miss.length ? `<p><span>まちがえた</span>${l.miss.map(s => `<b class="sy">${(D.ITEM[s] || {}).fm ? fmt(s) : s}</b>`).join(' ')}${l.rev ? `<small>（リベンジ ${l.rev}）</small>` : ''}</p>` : ''}
      ${l.mem.length ? `<p class="mm"><span>思い出した</span>${l.mem.join('、')}</p>` : ''}</article>`).join('') : '<p class="note">まだ旅に出ていない。</p>';
  } else if (tab === 'mem' && S.set.trk === 'o') {
    body = '<p class="note">有機の旅には、思い出の話はない。思い出は、無機の旅で読める。</p>';
  } else if (tab === 'mem') {
    const jin = D.JIN.slice(0, S.rec.jin).map(e => `<details><summary>兄弟子の記憶「${e.t}」</summary><p class="nar">黒マント「${e.now}」</p>${lines(e.past.concat(e.after ? [['', e.after]] : []))}</details>`).join('');
    const ch = NA().filter(a => S.rec.chap.includes(a) && D.CHAPTER[a]).map(a => { const k = a === 6 ? 'ed1' : 'ch' + a; return `<details><summary>${D.CHAPTER[a].t}</summary>${has(k) ? `<div class="jpic" style="background-image:url(img/${k}.webp)"></div>` : ''}${lines(D.CHAPTER[a].lines)}</details>`; }).join('');
    const fire = D.FIRE.slice(0, S.rec.fire).map(e => `<details><summary>${W[e.w]}の思い出「${e.t}」</summary>${lines(e.lines)}</details>`).join('');
    body = `<h3 class="mh">兄弟子　${S.rec.jin} / ${D.JIN.length}</h3>${nextHint(D.JIN, S.rec.jin, '塔の2〜5階で黒マントに会うと')}${jin}${ch}
      <h3 class="mh">焚き火の思い出　${S.rec.fire} / ${D.FIRE.length}</h3>${nextHint(D.FIRE, S.rec.fire, '3〜5階の焚き火の道で休むと')}${fire}`;
  } else {
    body = `<p class="note">屋根裏に戻るたびに、1ページずつ書きたす。</p><div class="jr">${D.JOURNAL.filter(j => (j.tr || 'i') === S.set.trk).map(j => js.includes(j) ? `<article><h3>${j.t}</h3><p>${j.b}</p></article>` : '<article class="lk"><h3>？？？</h3></article>').join('')}</div>`;
  }
  UI.open(`<h2>旅の日誌</h2><div class="tabs sm">${[['log', '旅の記録'], ['mem', '思い出'], ['jr', '日誌']].map(([k, n]) => `<button data-jt="${k}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div><div class="jw">${body}</div><div class="row"><button class="btn" data-close>もどる</button></div>`, 'wide');
  UI.card.onclick = e => { const b = e.target.closest('[data-jt]'); if (b) { sfx('page'); Hub.journal(b.dataset.jt); } };
  Hub.draw();
};

// ---------- 遊び方・はじめての案内 ----------
Hub.help = () => {
  UI.open(`<h2>遊び方</h2><div class="help">
    <h3>塔をのぼる</h3><p>塔は7階。最上階は番人の部屋で、まずこの塔の敵が3体つづけて出て（この旅で答えた問題の復習）、そのあと番人があらわれる。問題に正解すると、敵にこうげきできる。速く答えるとクリティカル（2ダメージ）。HPが0になると屋根裏に戻る。</p>
    <h3>敵の行動</h3><p>敵は、答えているあいだもゲージがたまり、満タンになると行動する。次の行動は敵の名札に出る。まちがえるとゲージが進む。</p>
    <ul><li><b>こうげき</b>　1ダメージ。盾1枚で受けられる</li><li><b>盾くだき</b>　盾を2枚こわす（盾がなければ1ダメージ）</li><li><b>まどわし</b>　次の3問は選択肢が6つ</li><li><b>早口</b>　次のこうげきが速い</li><li><b>必殺</b>（番人）　振り上げのあとにくる。ゲージが満タンになる前に3問正解すると止められる</li></ul>
    <p>名前の上の印（強敵・力・すばやい・かたい）は、押すと説明が出る。</p>
    <h3>リベンジ</h3><p>まちがえた元素や式は、2〜4問あとに「リベンジ」としてもう一度出る。正解すると盾が1枚ふえる。旅の終わりに、まちがえたものの一覧が出る。</p>
    <h3>加護と進化</h3><p>敵をたおすと、加護（元素の力）を1つえらぶ。カードは記号だけ。材料の加護がそろうと、まぜて物質（H<sub>2</sub>O など）の加護に進化できる。カードの下に、近づく物質が出る。</p>
    <h3>道と焚き火</h3><p>次の階への道をえらぶ。強敵の道は危ないが、かけらが多い。3〜5階では焚き火の道も（1回の旅で1回）。焚き火では昔のことを1つ思い出す。塔では、ときどき黒マントの人に会う。</p>
    <h3>拠点</h3><p>かけらで修行すると、旅のはじめから強くなれる。行き先は「塔の地図」で、敵の速さと音は「設定」で変えられる。</p></div>
    <div class="row"><button class="btn" data-close>とじる</button></div>`, 'wide');
};
Hub.first = () => {
  UI.open(`<div class="first"><h2>まずは、ここから旅に出よう</h2><p>「塔へ向かう」をおすと、区域1（原子番号1〜20）の塔に入る。</p><p class="note">有機化合物を練習したいときは「塔の地図」で「有機の旅」に。くわしい遊び方は「遊び方」でいつでも読める。</p></div><div class="row"><button class="btn" data-close>わかった</button></div>`);
};

// ---------- 拠点のボタン ----------
$('#h-go').onclick = () => { sfx('tap'); PG.Run.start(); };
$('#h-dest').onclick = () => { sfx('tap'); Hub.map(); };
$('#h-map').onclick = () => { sfx('tap'); Hub.map(); };
$('#h-set').onclick = () => { sfx('tap'); Hub.settings(); };
$('#h-snd').onclick = () => { const on = !(S.set.snd || S.set.bgm); S.set.snd = on; S.set.bgm = on; S.save(); PG.snd.ac(); bgm(); Hub.draw(); };
$('#h-menu').onclick = e => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  ({ zk: () => Hub.zukan(), rc: () => Hub.recipes(false), up: Hub.upgrade, jr: () => { sfx('page'); Hub.journal(); }, help: Hub.help, sv: () => { sfx('tap'); Hub.savePanel(); } })[b.dataset.v]();
};
document.addEventListener('click', e => { const b = e.target.closest('[data-close]'); if (b) { UI.close(); Hub.draw(); } });
})();
