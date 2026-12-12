// プロローグ：初めて遊ぶとき（rec.pro が無いとき）だけ自動で出る。会話集の「プロローグを見る」で見直せる
// 流れ：先生と3人の会話 → 黒マントの影が先生を閉じこめる → 3問たたかう（こうげきは効かない）
//      → 黒マントの必殺技で全員ダウン → 先生が助け、ひとりで塔へ → 最初の画面へ
// 会話の中身は story.js の PRO。たたかいの問題はステージ1の1体目と同じ（ops）
const PRO=STORY.PRO;
const PRO_FOE={id:'cloak',name:'黒マントの影',short:'黒マント',hp:9,boss:1,sc:1,ops:[0,1,0]};
const PRO_N=3;   // たたかう問題の数
let P=null;      // 進行中のプロローグ。tok は「とばす」で古い流れを止めるための番号
let proTok=0;

// 先生の絵（3人の前、x=400）。閉じこめられると紫の玉に入って浮かぶ
const teacher=()=>`<g id="hs" transform="translate(400,232)"><g class="tm"><ellipse rx="28" ry="5" fill="rgba(0,0,0,.2)"/><circle class="seal" cy="-66" r="80"/><g class="tf"><g class="hb"><image href="${ipath('sensei')}" x="-70" y="-128" width="140" height="130" preserveAspectRatio="xMidYMax meet"/></g></g></g></g>`;
const face=left=>{const h=$('#hs');if(h)h.classList.toggle('left',left)};   // 先生の向き（left＝3人のほう）
// 絵を先に読みこむ。senseia（技のポーズ）・senseifx（魔法陣）は、届くまで無くても動く（IOK で読めたかを見る）
const IOK={};['sensei','senseia','senseifx','senseis','cloak','cloakc'].forEach(k=>{const i=new Image();i.onload=()=>IOK[k]=1;i.src=ipath(k)});

// 先生の絵を差しかえる（枠の大きさも）。T0＝ふだん、TS＝玉の中でひざをつくポーズ（どちらも元の絵の1px＝0.342）
const T0={href:ipath('sensei'),x:-70,y:-128,width:140,height:130},TS={href:ipath('senseis'),x:-55,y:-129,width:110,height:131};
const tImg=o=>{const im=$('#hs .tf image');if(im)Object.entries(o).forEach(([k,v])=>im.setAttribute(k,v))};

// 問題のところを「お話の間」の表示にする
function proIdle(t){
  $('#stp').hidden=true;$('#pre').hidden=true;$('#steps').innerHTML='';$('#ch').innerHTML='';$('#ct').textContent='';$('#tag').innerHTML='';
  $('#q').textContent=t;$('#ask').className='ask done';$('#ask').textContent='プロローグ（場面をタップすると早く進む）';$('#ask').hidden=false;
  $('#ch').innerHTML='<button class="btn sub proSkip2" id="proSkip2">プロローグをとばす ▶▶</button>';
}

// 入口：タップしてから始める（ブラウザは、さわるまで音を出さないため）
function proOpen(){
  $('#ovStart').classList.remove('on');$('#ovLog').classList.remove('on');$('#ovPro').classList.add('on');$('#proGo').focus();
}
function proStart(){
  const tok=++proTok;ac();
  $('#ovPro').classList.remove('on');
  S={stage:0,run:true,busy:true,mode:'none',ei:0,hp:5,st:{n:0,ok:0,crit:0,times:[]},t0:performance.now(),last:'',pro:{n:0}};
  EN=[PRO_FOE];
  $('#stn').textContent='プロローグ';$('#stn2').textContent='塔の前で';$('#pz').hidden=true;$('#proSkip').hidden=false;
  $('#gw').style.display='none';$('.road').classList.add('hide');$('.hr').classList.add('hide');$('#quiz').classList.remove('exon');
  $('#foe').innerHTML='';$('#fx').innerHTML='';$('#hitbg').innerHTML='';hush();
  $('#party').classList.remove('walk','ouch','ko');drawParty();$('#party').insertAdjacentHTML('beforeend',teacher());
  hearts();proIdle('…');bgm('title');face(true);
  P={tok};proRun(tok).catch(()=>{});
}
const proOk=tok=>{if(tok!==proTok||!P)throw 0};
const proWait=(ms,tok)=>new Promise(r=>setTimeout(r,ms)).then(()=>proOk(tok));
const proSay=(L,tok)=>new Promise(r=>talk(L,r)).then(()=>proOk(tok));
const tm=()=>$('#hs .tm');

async function proRun(tok){
  await proWait(400,tok);
  await proSay(PRO.intro,tok);
  // 黒マントの影があらわれる。先生はふり向く
  bgm('boss');spawn();$('.hr').classList.remove('hide');proIdle('！？');face(false);
  await proWait(1000,tok);hush();
  await proSay(PRO.appear,tok);
  // 先生を紫の玉に閉じこめる
  SFX.charge();$('#hs').classList.add('sealed');if(IOK.senseis)tImg(TS);
  tm().animate([{transform:'translate(0,0) scale(1)'},{transform:'translate(40px,-112px) scale(.72)'}],{duration:900,easing:'ease-in-out',fill:'forwards'});
  replay($('#scene'),'boom');
  await proWait(900,tok);
  await proSay(PRO.sealed.slice(0,1),tok);
  // ノノ「わたしの後ろに！」：ノノが一歩前へ、レオとミオは後ろへさがる
  proStep(3,24);proSay(PRO.sealed.slice(1),tok).catch(()=>{});
  await proWait(450,tok);proStep(1,-40);proStep(2,-44);SFX.step();
  await proWait(1500,tok);hush();$('#talk').innerHTML='';
  // 3問たたかう
  pop('3人でたちむかえ！');SFX.appear();
  await proWait(900,tok);
  newQ();
}

// 仲間を横に動かして、そのまま止める（n：1 レオ・2 ミオ・3 ノノ、dx：右が＋）
const PX={1:178,2:100,3:256};
function proStep(n,dx){const h=$('#h'+n);if(h)h.animate([{transform:`translate(${PX[n]}px,232px)`},{transform:`translate(${PX[n]+dx}px,232px)`}],{duration:420,easing:'ease-out',fill:'forwards'})}

// game.js の answer() から呼ばれる（たたかいの3問のあいだ）
function proAnswered(ok){
  const tok=proTok;S.pro.n++;
  if(ok)setTimeout(()=>{if(tok!==proTok||!P)return;pop(pick(PRO.noDmg),true);shout('atk')},950);
  setTimeout(()=>{if(tok!==proTok||!P)return;if(S.pro.n<PRO_N)newQ();else proDown(tok).catch(()=>{})},ok?2200:2000);
}

// 黒マントの必殺技で全員ダウン → 先生が助ける → 先生は塔へ
async function proDown(tok){
  S.busy=true;proIdle('……');
  charge(true);
  await proWait(1500,tok);
  charge(false);hush();S.hp=0;hearts();SFX.boom();shout('big');
  pop('黒マントの影の必殺技！\n全員ダウン…',true);replay($('#app'),'shake');replay($('#scene'),'boom');
  $('#fx').innerHTML=hitFx('claw',true);const p=$('#party');p.classList.add('ko');replay(p,'ouch');
  await proWait(1400,tok);hush();
  await proSay(PRO.down,tok);
  // 先生が玉をやぶる
  $('#hs').classList.remove('sealed');tImg(T0);SFX.crit();SFX.guard();
  $('#hitbg').innerHTML=`<polygon class="bst" points="${star(440,90,130,60,12)}" fill="#e6d2ff" opacity=".9"/>`;
  tm().animate([{transform:'translate(40px,-112px) scale(.72)'},{transform:'translate(0,0) scale(1)'}],{duration:600,easing:'ease-in',fill:'forwards'});
  await proWait(600,tok);
  await proSay(PRO.rescue,tok);
  await proCast(tok);
  await proSay(PRO.flee,tok);
  // 黒マントが消える
  const eb=$('#eb');if(eb)eb.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(120px)'}],{duration:900,fill:'forwards'});
  $('.hr').classList.add('hide');bgm('title');
  await proWait(700,tok);$('#foe').innerHTML='';
  p.classList.remove('ko');S.hp=5;hearts();SFX.ok();face(true);
  await proSay(PRO.after,tok);
  // 先生はひとりで塔へ（右へ歩いていく）
  face(false);SFX.walk();tm().animate([{transform:'translate(0,0)'},{transform:'translate(520px,0)'}],{duration:2200,easing:'ease-in',fill:'forwards'});
  await proWait(1400,tok);
  await proSay(PRO.last,tok);
  await proWait(300,tok);
  proEnd();
}

// 先生の技「星降りの陣」：発動ポーズ＋足もとの魔法陣 → 星がふりそそぎ、黒マントの体力が一気に減る
async function proCast(tok){
  // 発動ポーズは腕を上げているぶん絵が大きい。人物の大きさが sensei とそろうように枠を変える（sensei は高さ380px→130）
  const A0=T0,set=tImg;
  if(IOK.senseia)set({href:ipath('senseia'),x:-59,y:-138,width:118,height:140});
  const mc=IOK.senseifx?`<image href="${ipath('senseifx')}" x="-125" y="-52" width="250" height="104" preserveAspectRatio="none"/>`
    :`<ellipse rx="110" ry="30" cy="-2" fill="rgba(255,224,102,.25)" stroke="#ffd34d" stroke-width="4"/><ellipse rx="78" ry="20" cy="-2" fill="none" stroke="#fff3b0" stroke-width="3" stroke-dasharray="10 7"/>`+[-80,-40,0,40,80].map((x,i)=>`<polygon points="${star(x,-2+(i%2?10:-10),9,4,5)}" fill="#fff3b0"/>`).join('');
  tm().insertAdjacentHTML('afterbegin',`<g class="mc">${mc}</g>`);
  SFX.charge();pop('先生の技！\n星降りの陣',true);replay($('#scene'),'boom');
  await proSay(PRO.cast,tok);
  // 星がふりそそぐ
  SFX.shoot(true);
  $('#fx').innerHTML=Array.from({length:9},(_,i)=>{const x=560+(i*37)%110,y=90+(i*53)%110;return `<g class="fall" style="animation-delay:${(i*.08).toFixed(2)}s"><polygon points="${star(x,y,22,9,5)}" fill="#ffe066" stroke="#1b1f3b" stroke-width="3"/></g>`}).join('');
  await proWait(900,tok);
  SFX.hit();SFX.crit();const eb=$('#eb');if(eb){eb.classList.remove('in');replay(eb,'hit')}
  replay($('#app'),'shake');S.ehp=1;ebar();
  $('#hitbg').innerHTML=`<polygon class="bst" points="${star(608,140,150,70,12)}" fill="#ffe066" opacity=".9"/>`;
  $('#fx').innerHTML=hitFx('gold',true)+`<text class="dmg" x="640" y="110" text-anchor="middle">8</text>`;
  await proWait(1300,tok);
  set(A0);const g=$('#hs .mc');if(g)g.remove();
}

// 終わり（「とばす」もここ）。記録に「見た」を残して最初の画面へ
function proEnd(){
  proTok++;P=null;clearTimeout(S.tk);S.tkf=null;$('#talk').innerHTML='';hush();
  S={run:false,busy:true,stage:0,hp:5,ei:0};
  if(!rec.pro){rec.pro=1;save()}
  $('#proSkip').hidden=true;$('.road').classList.remove('hide');$('.hr').classList.remove('hide');
  $('#party').classList.remove('ko','ouch','walk');$('#fx').innerHTML='';$('#hitbg').innerHTML='';charge(false);
  setStage(0);EN=STAGES[0].en;hearts();road();drawParty();$('#foe').innerHTML=foe(EN[0]);
  showStart();
}
