// 画面：最初の画面（ステージ選択）・クリア画面・やられた画面・会話集。ボタンの受けつけと起動
let curLv=1;   // 最初の画面で見ているレベル
const mode=()=>$('#mode').value;
// ステージの一覧
function stl(){
  [1,2].forEach(l=>{const b=$('#lt'+l);b.classList.toggle('on',curLv===l);b.setAttribute('aria-selected',curLv===l)});
  const m=mode(),ms=Object.keys(MD);
  $$('.mtabs button').forEach(b=>{const on=b.dataset.m===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('#stl').innerHTML=STAGES.map((g,i)=>{if(g.lv!==curLv)return '';const n=starsOf(i,m);
    return `<button class="stc" data-st="${i}"><svg viewBox="0 0 64 64" class="${n?'':'no'}" aria-hidden="true">${trSvg(i,n===3,m)}</svg><span class="tx"><b>${g.no}</b><i aria-label="星${n}">${STR(n)}</i><span>${g.title}</span><span class="md">${ms.map(k=>`<u class="${starsOf(i,k)?'on':''}" style="--mc:${MD[k].c}" title="${MD[k].n}">${MD[k].s}</u>`).join('')}</span></span></button>`}).join('');
  const all=ms.reduce((a,k)=>a+STAGES.filter((g,i)=>starsOf(i,k)).length,0);
  $('#got').textContent=`${MD[m].n}の宝物 ${STAGES.filter((g,i)=>starsOf(i,m)).length}/${STAGES.length}　ぜんぶで ${all}/${STAGES.length*ms.length}`;
}
function showStart(){
  const v=loadSave();$('#svb').hidden=!v;
  if(v){const d=new Date(v.at),g=STAGES[v.stage|0];$('#svInfo').textContent=`保存した冒険：レベル${g.lv}・${g.no}、${g.en[v.ei].name}とたたかい中、HP ${v.hp}/5、正解 ${v.st.ok}問（${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}）`;$('#mode').value=v.mode;curLv=g.lv}
  else if(S.stage!=null)curLv=lvOf(S.stage);
  $('.stB').hidden=!!(rec.seen||rec.sm||rec.tt);  // 遊び方は、まだ一度も冒険していないときだけ出す
  stl();const [ln,la]=lgCount();$('#lgN').textContent=`${ln}/${la}`;
  $('#ovEnd').classList.remove('on');$('#ovStart').classList.add('on');bgm('title');
}
const homeBtn=`<button class="btn sub" id="home">ステージ選択へ</button>`;
// クリア画面：左に宝箱・星・宝物、右に記録とボタン（横長の画面では2列）
function showEnd({tt,best,tg,nodmg,fast,ns,prev}){
  const ts=S.st.times,quick=ts.length?Math.min(...ts):0,av=ts.length?ts.reduce((a,b)=>a+b,0)/ts.length:0;
  const [c1,c2,c3,c4]=CHP[ns],T=TR[S.stage],g=stg(),nx=STAGES[S.stage+1],hasNext=nx&&nx.lv===g.lv;
  $('#endCard').innerHTML=`<div class="endL"><svg class="chest" viewBox="0 0 200 150" aria-hidden="true">
    <g class="rays">${Array.from({length:9},(_,i)=>`<path d="M100 70 L${100+130*Math.cos(Math.PI*(1+i/8))} ${70+130*Math.sin(Math.PI*(1+i/8))} L${100+130*Math.cos(Math.PI*(1+(i+.45)/8))} ${70+130*Math.sin(Math.PI*(1+(i+.45)/8))} Z" fill="#ffc83d" opacity="${ns===3?.7:.4}"/>`).join('')}</g>
    <rect x="40" y="70" width="120" height="66" rx="8" fill="${c1}" stroke="#1b1f3b" stroke-width="4"/><rect x="40" y="70" width="120" height="14" fill="${c2}"/>
    <rect x="92" y="78" width="16" height="22" rx="3" fill="${c4}" stroke="#1b1f3b" stroke-width="3"/>
    <g class="lid"><path d="M40 72 V52 a60 22 0 0 1 120 0 V72 Z" fill="${c3}" stroke="#1b1f3b" stroke-width="4"/><path d="M95 30 v42 M105 30 v42" stroke="${c4}" stroke-width="5"/></g>
    <g class="loot"><g transform="translate(68,-2)">${trSvg(S.stage,ns===3,S.mode)}</g></g></svg>
    <div class="bigst">${'★'.repeat(ns)}<s>${'★'.repeat(3-ns)}</s></div>
    <p class="mdb" style="--mc:${MD[S.mode].c}">${MD[S.mode].n}の宝物</p><h2 class="gotx">${T.n} をゲット！${prev?'':' NEW'}<small>${T.d}</small></h2></div>
    <div class="endR"><ul class="cond"><li><b>★</b>クリア</li><li class="${nodmg?'':'x'}"><b>★</b>HPを減らさずにクリア（のこりHP ${S.hp}）</li><li class="${fast?'':'x'}"><b>★</b>目標タイム ${tg}秒以内（いまは ${tt.toFixed(0)}秒）</li></ul>
    ${ns>prev&&prev?`<p class="note up">記録更新！ ${STR(prev)} → ${STR(ns)}</p>`:''}
    <div class="stats"><div><b>${S.st.ok}/${S.st.n}</b><span>正解/答えた数</span></div><div><b>${S.st.crit}</b><span>クリティカル</span></div>
    <div><b>${av.toFixed(1)}秒</b><span>1問の平均</span></div><div><b>${quick.toFixed(1)}秒</b><span>いちばん速い</span></div>
    <div><b>${tt.toFixed(0)}秒</b><span>クリアまで${best?'（自己ベスト）':''}</span></div><div><b>${S.hp}</b><span>のこりHP</span></div></div>
    ${hasNext?'':`<p class="note">レベル${g.lv}の全ステージクリア！</p>`}
    <div class="row">${hasNext?`<button class="btn" id="nextst">${nx.no}へ</button>`:''}<button class="btn sub" id="again">もう一度あそぶ</button>${homeBtn}</div></div>`;
  $('#endCard').className='card endc';
  SFX.chest(.25);for(let i=0;i<ns;i++)SFX.star(1.1+i*.28);SFX.win(1.3+ns*.28);$('#ovEnd').classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>$('#endCard .chest').classList.add('open')));
}
function showLose(){
  $('#endCard').className='card';
  $('#endCard').innerHTML=`<h2>やられてしまった…</h2><p>${EN[Math.min(S.ei,2)].name}に負けた。ここまでの正解は ${S.st.ok}問。まちがえた問題は、解説の図を思い出してもう一度やってみよう。</p>
    <div class="row"><button class="btn" id="again">スタートからやりなおす</button>${homeBtn}</div>`;
  $('#ovEnd').classList.add('on');
}
// 効果音・BGM・正解の解説 の切りかえボタン（最初の画面と、戦いの上の帯）
const SW={snd:['効果音',()=>snd],bgm:['BGM',()=>bgmOn],exk:['正解の解説',()=>!!rec.exk]};
const sset=()=>$$('.sw').forEach(b=>{const [n,on]=SW[b.dataset.t];b.textContent=n+(on()?' ON':' OFF');b.setAttribute('aria-pressed',on())});

// ---- ボタンの受けつけ ----
const tap=()=>{ac();SFX.tap()};
$('#scene').addEventListener('click',()=>{if(S.tkf)S.tkf()});   // 会話を早送り
$('#ch').addEventListener('click',e=>{const b=e.target.closest('button');if(b)answer(+b.dataset.i,b)});
$('#ex').addEventListener('click',e=>{if(e.target.id==='nx')next()});
$('#stl').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;$('#stage').value=b.dataset.st;tap();start()});
$('.mtabs').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){$('#mode').value=b.dataset.m;stl();SFX.tap()}});
$('#ovStart .tabs').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(b){curLv=+b.dataset.lv;stl();SFX.tap()}});
$('#cont').addEventListener('click',()=>{tap();start(loadSave())});
$('#pz').addEventListener('click',pause);
$('#lgOpen').addEventListener('click',()=>{tap();lgLv=curLv;logView();$('#ovStart').classList.remove('on');$('#ovLog').classList.add('on');$('#ovLog').scrollTop=0});
$('#ovLog .tabs').addEventListener('click',e=>{const b=e.target.closest('[data-lg]');if(b){lgLv=+b.dataset.lg;logView();SFX.tap()}});
$('#lgClose').addEventListener('click',()=>{SFX.tap();$('#ovLog').classList.remove('on');showStart()});
$('#resume').addEventListener('click',resume);
// プロローグ（prologue.js）と、記録のリセット（2回押すと消える）
$('#proGo').addEventListener('click',()=>{tap();proStart()});
$('#proNo').addEventListener('click',()=>{tap();$('#ovPro').classList.remove('on');proEnd()});
$('#proSkip').addEventListener('click',()=>{tap();proEnd()});
$('#ch').addEventListener('click',e=>{if(e.target.id==='proSkip2'){tap();proEnd()}});
$('#proAgain').addEventListener('click',()=>{tap();$('#ovLog').classList.remove('on');proOpen()});
let rstT=0;
$('#reset').addEventListener('click',()=>{
  const b=$('#reset');
  if(!b.classList.contains('arm')){SFX.tap();b.classList.add('arm');b.textContent='もう一度押すと消えます';clearTimeout(rstT);rstT=setTimeout(()=>{b.classList.remove('arm');b.textContent='記録をリセット'},4000);return}
  clearTimeout(rstT);b.classList.remove('arm');b.textContent='記録をリセット';
  rec={snd:rec.snd,bgm:rec.bgm};save();sy={c:{},last:{}};sySave();clearSave();sset();
  $('#ovLog').classList.remove('on');proOpen();   // まっさらにもどったので、プロローグから
});
$('#saveq').addEventListener('click',()=>quit(true));
$('#quit').addEventListener('click',()=>quit(false));
$('#endCard').addEventListener('click',e=>{
  const id=e.target.id;
  if(id==='again')start();
  else if(id==='nextst'){$('#stage').value=S.stage+1;start()}
  else if(id==='home')showStart();
});
document.addEventListener('click',e=>{const b=e.target.closest('.sw');if(!b)return;const t=b.dataset.t;
  if(t==='exk'){rec.exk=rec.exk?0:1;save();sset();SFX.tap()}
  else if(t==='bgm'){bgmOn=!bgmOn;rec.bgm=bgmOn;save();sset();bgm()}
  else{snd=!snd;rec.snd=snd;save();sset();if(snd)tap()}});
// キーボード：1〜4で答える、Enter・スペースで「つぎへ」、Esc でひと休み
document.addEventListener('keydown',e=>{if(!S.run)return;
  if($('#ovPause').classList.contains('on')){if(e.key==='Escape')resume();return}
  if(e.key==='Escape'){pause();return}
  if($('#quiz').classList.contains('exon')){if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}return}
  const n='1234'.indexOf(e.key);if(n>=0){const b=$('#ch').children[n];if(b)answer(n,b)}});
['pointerdown','keydown'].forEach(t=>document.addEventListener(t,()=>bgm(),{once:true}));   // ブラウザは、さわるまで音を出さない
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.run)saveGame();bgm()});

// ---- 起動 ----
sset();setStage(0);S.hp=5;S.ei=0;hearts();road();drawParty();$('#foe').innerHTML=foe(EN[0]);showStart();
if(!rec.pro)proOpen();   // 初めて開いたときはプロローグから
window.claude?.hot?.snapshot?.(()=>({mode:mode()}));
const boot=d=>{if(d&&LIM[d.mode]!=null)$('#mode').value=d.mode;stl()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
requestAnimationFrame(loop);
