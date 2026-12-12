// ゲームの流れ：始める → 出題 → 答える → 敵をたおす → 会話 → 次の敵 … → 宝箱（クリア）／HP 0（やりなおし）
// S：いまの冒険。stage、mode（時間こうげき）、ei（何体目の敵）、ehp（敵のHP）、hp、st（正解の記録）、q（いまの問題）、busy（答えを受けつけない間）
let S={run:false,busy:true};
let EN=STAGES[0].en;   // いまのステージの敵3体
function setStage(i){S.stage=i;EN=STAGES[i].en;const g=STAGES[i];$('#stn').textContent=`レベル${g.lv}・${g.no}`;$('#stn2').textContent=g.title}

// クリティカルの基準：最初の3問はステージの cd[0] 秒。そのあとは最近の正解タイムの平均の8割（cd[1] 秒より短くはしない）
const tarr=()=>{if(!rec.tt)rec.tt={};return rec.tt[S.stage]||(rec.tt[S.stage]=[])};
const critTh=()=>{const cd=stg().cd||[4,1.5],t=tarr().slice(-10);return t.length>=3?Math.max(cd[1],t.reduce((a,b)=>a+b,0)/t.length*0.8):cd[0]};

function start(v){   // v：保存した冒険（つづきから）
  if(!v)clearSave();
  const sg=v?v.stage|0:+$('#stage').value;
  S={stage:sg,run:true,busy:true,mode:v?v.mode:$('#mode').value,ei:v?v.ei:0,hp:v?v.hp:5,st:v?v.st:{n:0,ok:0,crit:0,times:[]},t0:performance.now()-(v?v.el:0),last:''};
  if(!rec.seen){rec.seen=1;save()}
  setStage(sg);$('#pz').hidden=false;
  $('#gw').style.display=LIM[S.mode]?'':'none';
  $('#ovStart').classList.remove('on');$('#ovEnd').classList.remove('on');$('#quiz').classList.remove('exon');
  $('#party').classList.remove('walk');hearts();road();
  requestAnimationFrame(()=>{spawn(v&&v.ehp);newQ()});
}
// 問題を出す。大王のHPが残り1になったら、次の問題は必殺技（少しむずかしい問題。まちがえると3ダメージ）
function newQ(){
  const sp=S.charge&&!S.spd;S.hx=sp?HARD[S.stage]:null;
  const q=S.q=GEN[stg().kind]();S.hx=null;if(sp){q.boss=1;S.spd=1;S.charge=0}
  QT[q.ty].render();
  $('#ct').textContent=`${critTh().toFixed(1)}秒以内でクリティカル`;charge(!!q.boss);
  S.q0=S.g0=performance.now();S.busy=false;saveGame();
}
// まちがえたあと、解説が出るまで少し待つ（ノノがパリィでふせいだときは、その演出のぶん長く）
const exWrong=(v,t)=>setTimeout(()=>S.grd?setTimeout(()=>explain(false,v,t),700):explain(false,v,t),1500);
function answer(i,btn){
  if(S.busy||!S.run)return;S.busy=true;
  const t=(performance.now()-S.q0)/1000,q=S.q,v=q.opts[i];
  const showOk=()=>[...$('#ch').children].forEach((b,j)=>{if(q.opts[j]===(q.two&&q.step===1?q.a1:q.as))b.classList.add('ok')});
  if(q.two&&q.step===1){   // 2段の問題の1段目
    if(v===q.a1){btn.classList.add('ok');SFX.step();setTimeout(()=>{if(!S.run)return;q.step=2;QT[q.ty].render();S.busy=false},450);return}
    S.st.n++;btn.classList.add('ng');showOk();mark(false,v,t);SFX.ng();setTimeout(hurt,280);exWrong(v,t);return;
  }
  S.st.n++;
  if(v===q.as){
    const crit=t<=critTh(),boss=EN[S.ei].boss;S.st.ok++;if(crit)S.st.crit++;S.st.times.push(t);
    if(!S.pro){const T=tarr();T.push(+t.toFixed(2));rec.tt[S.stage]=T.slice(-20);save()}
    btn.classList.add('ok');SFX.ok();
    // 大王は、必殺技をやぶるまでHP1で残る
    spell(q.o.f>1,crit,()=>{if(S.pro)return;S.ehp=Math.max(boss&&!S.spd?1:0,S.ehp-(crit?2:1));ebar();if(boss&&S.ehp===1&&!S.spd)S.charge=1});
    mark(true,v,t);
    if(S.pro)return proAnswered(true);   // プロローグ（prologue.js）
    // 正解のときは解説を出さずに次へ（「正解の解説 ON」のときだけ出す。生徒のノートPCの大きさではいつも出さない）
    if(isLap()||!rec.exk)S.auto=setTimeout(()=>{if(!S.run)return;if(S.ehp<=0)return defeat();newQ()},crit?1700:1400);
    else setTimeout(()=>explain(true,v,t,crit),1200);
  }else{
    btn.classList.add('ng');showOk();mark(false,v,t);SFX.ng();setTimeout(hurt,280);if(S.pro)return proAnswered(false);exWrong(v,t);
  }
}
// 解説の「つぎへ」
function next(){
  clearTimeout(S.auto);if(!S.run||!$('#quiz').classList.contains('exon'))return;
  $('#quiz').classList.remove('exon');
  if(S.hp<=0)return lose();
  if(S.ehp<=0)return defeat();
  newQ();
}
// 敵をたおした：歩きながら会話。大王なら宝箱へ
function defeat(){
  S.busy=true;const eb=$('#eb');if(eb)eb.classList.add('dead');
  pop(EN[S.ei].name+'をたおした！');SFX.down();shout('down');
  S.ei++;road();moveMk(S.ei);
  $('#stp').hidden=true;$('#q').textContent='すすむ…';$('#ask').className='ask done';$('#ask').textContent='つぎの敵へ';$('#ask').hidden=false;$('#pre').hidden=true;$('#steps').innerHTML='';$('#ch').innerHTML='';$('#ct').textContent='';
  $('#party').classList.add('walk');SFX.walk();
  const boss=S.ei>=EN.length,L=boss?TEASE[S.stage]:pickTalk(lvOf(S.stage),S.stage),t0=performance.now();
  if(boss){hear('t-'+S.stage);setTimeout(()=>moveMk(4),1500)}
  setTimeout(()=>{hush();talk(L,()=>setTimeout(()=>{
    if(boss)return win();
    $('#party').classList.remove('walk');spawn();newQ();
  },Math.max(0,(boss?2900:1500)-(performance.now()-t0))))},boss?900:700);
}
function win(){
  S.run=false;bgm('title');clearSave();$('#pz').hidden=true;$('#party').classList.remove('walk');
  const tt=(performance.now()-S.t0)/1000;
  if(!rec.bs)rec.bs={};const bb=rec.bs[S.stage],best=bb==null||tt<bb;if(best)rec.bs[S.stage]=+tt.toFixed(1);
  if(!rec.sm)rec.sm={};if(!rec.sm[S.mode])rec.sm[S.mode]={};
  const tg=tgtOf(S.stage),nodmg=S.hp>=5,fast=tt<=tg,ns=1+nodmg+fast,prev=starsOf(S.stage,S.mode);if(ns>prev)rec.sm[S.mode][S.stage]=ns;
  save();
  showEnd({tt,best,tg,nodmg,fast,ns,prev});
}
function lose(){
  S.run=false;bgm(null);SFX.lose();clearSave();$('#pz').hidden=true;
  showLose();
}

// ---- 中断と保存（「保存してやめる」と、ページを閉じたとき。次に「つづきから」） ----
const loadSave=()=>{const v=load(KEY.save),g=v&&STAGES[v.stage|0];return g&&g.en[v.ei]&&v.hp>0?v:null};
const clearSave=()=>store(KEY.save,null);
function saveGame(){
  if(!S.run||S.hp<=0||S.pro)return;
  let ei=S.ei,ehp=S.ehp;
  if(ehp<=0){if(ei+1<EN.length){ei++;ehp=EN[ei].hp}else ehp=1}
  store(KEY.save,{stage:S.stage,ei,ehp,hp:S.hp,st:S.st,mode:S.mode,el:(S.pauseAt||performance.now())-S.t0,at:Date.now()});
}
function pause(){
  if(!S.run||S.pro||$('#ovPause').classList.contains('on'))return;
  const ex=$('#quiz').classList.contains('exon');
  if(S.busy&&!ex)return;
  S.pauseAt=performance.now();S.pq=!ex;S.busy=true;clearTimeout(S.auto);
  const nx=$('#nx');if(nx)nx.classList.remove('auto');
  $('#pzInfo').textContent=`いま：${EN[S.ei].name}とたたかい中。HP ${S.hp}/5、正解 ${S.st.ok}問。`;
  $('#ovPause').classList.add('on');$('#resume').focus();bgHold=true;bgm();
}
function resume(){
  const d=performance.now()-S.pauseAt;S.t0+=d;S.q0+=d;S.pauseAt=0;
  if(S.pq)S.busy=false;
  $('#ovPause').classList.remove('on');bgHold=false;bgm();
}
function quit(keep){
  if(keep)saveGame();else clearSave();
  S.run=false;S.pauseAt=0;bgHold=false;$('#pz').hidden=true;$('#ovPause').classList.remove('on');$('#quiz').classList.remove('exon');
  showStart();
}

// 時間こうげき：時間内に答えないと敵がこうげきしてくる
function loop(){
  const L=LIM[S.mode]*((STAGES[S.stage]&&STAGES[S.stage].tl)||1);
  if(S.run&&L){
    if(S.busy)S.g0=performance.now();
    const f=(performance.now()-S.g0)/1000/L;$('#gb').style.width=Math.min(100,f*100)+'%';
    if(f>=1&&!S.busy){S.g0=performance.now();hurt();if(S.hp<=0){S.busy=true;setTimeout(lose,500)}}
  }
  requestAnimationFrame(loop);
}
