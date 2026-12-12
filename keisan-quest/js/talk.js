// 旅の会話（中身は story.js）：敵をたおすと3人が話す。見つけた会話は会話集で読み返せる
// 会話の種類とキー：本筋 LORE[レベル][i]→'レベル-i'、ステージの会話 SIDE[ステージ][i]→'s-ステージ-i'
//   時間こうげき「ふつう」「はやい」だけの会話 FAST[ステージ]→'f-ステージ'、大王をたおしたあと TEASE[ステージ]→'t-ステージ'
const {WHO,LORE,TEASE,FAST,SIDE}=STORY;
let sy={c:{},last:{}};   // c[キー]＝聞いた回数、last[レベル]＝直前に聞いた会話
{const r=load(KEY.story);if(r&&r.c)sy={c:r.c,last:r.last||{}}}
const sySave=()=>store(KEY.story,sy);
const heard=k=>sy.c[k]||0;
const hear=k=>{sy.c[k]=heard(k)+1;sySave()};

// 次に聞く会話をえらぶ：特別な会話 → まだ聞いていない本筋（前から順に）とステージの会話 → いちばん聞いていない会話
function pickTalk(lv,st){
  const P=LORE[lv]||[],Q=SIDE[st]||[];
  const um=P.map((_,i)=>lv+'-'+i).filter(k=>!heard(k)),us=Q.map((_,i)=>'s-'+st+'-'+i).filter(k=>!heard(k));
  let k;
  if((S.mode==='fast'||S.mode==='quick')&&FAST[st]&&!heard('f-'+st))k='f-'+st;
  else if(um.length&&(!us.length||Math.random()<.5))k=pick(um.slice(0,um[0]===lv+'-0'?1:3));
  else if(us.length)k=pick(us);
  else{const all=[...P.map((_,i)=>lv+'-'+i),...Q.map((_,i)=>'s-'+st+'-'+i)].filter(x=>x!==sy.last[lv]),mn=Math.min(...all.map(heard));k=pick(all.filter(x=>heard(x)===mn))}
  hear(k);sy.last[lv]=k;sySave();
  const [a,b,d]=k.split('-');return a==='f'?FAST[st]:a==='s'?Q[+d]:P[+b];
}
// 場面の上に出る、話している人の吹き出し
function bubble(w,t){
  const h=WHO[w],tw=[...t].length*19+34,cx=Math.min(Math.max(h.x,tw/2+8),792-tw/2),x0=cx-tw/2,x1=cx+tw/2,y0=52,hh=42,tx=Math.min(Math.max(h.x,x0+24),x1-24);
  return `<g><path d="M${x0+12} ${y0} H${x1-12} Q${x1} ${y0} ${x1} ${y0+12} V${y0+hh-12} Q${x1} ${y0+hh} ${x1-12} ${y0+hh} H${tx+9} L${tx} ${y0+hh+16} L${tx-9} ${y0+hh} H${x0+12} Q${x0} ${y0+hh} ${x0} ${y0+hh-12} V${y0+12} Q${x0} ${y0} ${x0+12} ${y0}Z" fill="#fff" stroke="${h.c}" stroke-width="3.5" stroke-linejoin="round"/><rect x="${x0+8}" y="${y0-15}" width="${h.n.length*15+16}" height="22" rx="11" fill="${h.c}"/><text x="${x0+16}" y="${y0+1}" font-family="'M PLUS Rounded 1c',sans-serif" font-weight="800" font-size="14" fill="#fff">${h.n}</text><text x="${cx}" y="${y0+29}" text-anchor="middle" font-family="'M PLUS Rounded 1c',sans-serif" font-weight="800" font-size="19" fill="#1b1f3b">${t}</text></g>`;
}
// 会話を1行ずつ流す。場面をタップすると次の行へ（S.tkf）
function talk(L,done){
  const g=$('#talk');let k=0;L=(L||[]).filter(l=>l[1]);
  const step=()=>{clearTimeout(S.tk);if(k>=L.length){g.innerHTML='';S.tkf=null;if(done)done();return}
    const [w,t]=L[k++];g.innerHTML=bubble(w,t);S.tk=setTimeout(step,Math.max(1500,600+[...t].length*90))};
  S.tkf=step;step();
}

// ---- 会話集 ----
const lgLines=L=>L.map(([w,t])=>`<p><b style="background:${WHO[w].c}">${WHO[w].n}</b>${t}</p>`).join('');
function lgCount(){
  const ks=[];for(const lv in LORE)LORE[lv].forEach((_,i)=>ks.push(lv+'-'+i));
  TEASE.forEach((_,i)=>ks.push('t-'+i));SIDE.forEach((Q,st)=>Q.forEach((_,i)=>ks.push('s-'+st+'-'+i)));FAST.forEach((_,i)=>ks.push('f-'+i));
  return [ks.filter(heard).length,ks.length];
}
let lgLv=1;
function logView(){
  $$('[data-lg]').forEach(b=>{const on=+b.dataset.lg===lgLv;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  const P=LORE[lgLv],got=P.filter((_,i)=>heard(lgLv+'-'+i)).length;
  const no=t=>`<div class="lgi no">${t}</div>`;
  let h=`<h3>旅の本筋（${got}/${P.length}）</h3>`+P.map((L,i)=>heard(lgLv+'-'+i)?`<div class="lgi"><span class="n">${i+1}</span>${lgLines(L)}</div>`:no(`${i+1}　？？？（まだ聞いていない）`)).join('');
  h+=`<h3>ステージの会話（ステージで敵をたおすと見つかる）</h3>`+STAGES.map((g,st)=>{if(g.lv!==lgLv)return '';const Q=SIDE[st]||[],n=Q.filter((_,i)=>heard('s-'+st+'-'+i)).length;
    return `<p class="lgs">${g.no}<small>${g.title}</small><i>${n}/${Q.length}</i></p>`+Q.map((L,i)=>heard('s-'+st+'-'+i)?`<div class="lgi">${lgLines(L)}</div>`:'').join('')+(n<Q.length?no(`？？？　あと${Q.length-n}つ（${g.no}で敵をたおすと見つかる）`):'')+(heard('f-'+st)?`<div class="lgi fs"><span class="n">ふつう</span>${lgLines(FAST[st])}</div>`:`<div class="lgi no fs">？？？　時間こうげき「ふつう」で見つかる特別な会話</div>`)}).join('');
  h+=`<h3>大王をたおしたあと</h3>`+STAGES.map((g,i)=>{if(g.lv!==lgLv)return '';return heard('t-'+i)?`<div class="lgi"><span class="n">${g.no}</span>${lgLines(TEASE[i])}</div>`:no(`${g.no}　？？？（大王をたおすと見られる）`)}).join('');
  $('#lgList').innerHTML=h;
}
