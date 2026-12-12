// レベル1の問題：作り方（gen）・出し方（render）・解説（explain）
// どの問題も {ty, as（正解）, opts（選択肢）, o:{f}（f>1 なら大きくなる魔法）} を返す。2段の問題は two・step・a1（1段目の正解）を持つ
// e＝いまの敵（大王の必殺技のときは HARD で上書き）、S.last＝直前の問題（同じ問題を続けない）
const foeQ=()=>S.hx||EN[S.ei];
const stg=()=>STAGES[S.stage];

// ==== 位を動かす・半分と倍（ステージ1・2・5、ステージ4の一部） ====
function genBasic(){
  const e=foeQ();
  for(let n=0;n<80;n++){
    const o=e.oo?pick(e.oo):stg().ops[pick(e.ops)],b=pick((o.kind?BS2[o.kind]:stg().bases).filter(v=>!e.bd||v%1)),a=b*o.f,as=fmt(a);
    if(dec(as)>4||a>=1e5||b+o.h===S.last)continue;
    S.last=b+o.h;
    const opts=[as];
    const pool=o.kind?[...K2[o.kind].dx(b).map(fmt),fmt(a*10),fmt(a/10)]:[...(o.div?[fmt(b/10**o.k)]:[]),fmt(b),...shuffle([a*10,a/10,o.k>0?a*100:a/100]).map(fmt),fmt(a*1000),fmt(a/1000)];
    for(const c of pool)if(opts.length<4&&!opts.includes(c)&&dec(c)<=4&&+c<1e6)opts.push(c);
    return {ty:o.kind?'half':'shift',b,o,as,opts:shuffle(opts),sp:o.kind?K2[o.kind].sp:o.f>1?'おおきくなれ！':'ちぢめ！'};
  }
}
function renderBasic(){const q=S.q;view({ask:'こたえは？',big:`${fmt(q.b)} ${q.o.h} = ${SL()}`})}
// 位の名前（位の表の見出し）
const PN={4:'一万',3:'千',2:'百',1:'十',0:'一','-1':'1/10','-2':'1/100','-3':'1/1000','-4':'1/10000'};
// 数字を位ごとに分ける：{位: {d:数字, sig:左の0でないか}}
function digits(s){
  const [i,f='']=s.split('.');const all=i+f,first=all.search(/[1-9]/),r={};
  [...i].forEach((d,j)=>{r[i.length-1-j]={d,sig:j>=first}});
  [...f].forEach((d,j)=>{r[-(j+1)]={d,sig:i.length+j>=first}});
  return r;
}
// 解説：位の表。数字が左右に動き、小数点（赤い線）は動かない
function explainShift(ok,v,t,crit){
  const q=S.q,k=q.o.k,bs=fmt(q.b),B=digits(bs),A=digits(q.as);
  const ps=[...Object.keys(B),...Object.keys(A)].map(Number),hi=Math.max(0,...ps),lo=Math.min(-1,...ps),cols=[];
  for(let p=hi;p>=lo;p--)cols.push(p);
  const dp=p=>p===-1?' dp':'';
  const row1=cols.map(p=>`<div class="n${dp(p)}">${B[p]?`<span class="${B[p].sig?'':'dim'}">${B[p].d}</span>`:''}</div>`).join('');
  const row2=cols.map(p=>{const c=A[p];if(!c)return `<div class="n r${dp(p)}"></div>`;
    const mv=c.sig&&B[p-k]&&B[p-k].sig;return `<div class="n r${dp(p)}"><span class="${mv?'mv':'fd'}" style="--k:${k}">${c.d}</span></div>`}).join('');
  const seq=(bs.replace('.','').replace(/^0+/,'').replace(/0+$/,''))||'0';
  const n=Math.abs(k),tag=k>0?`<span class="tag up">位が${n}つ上がる　数字が左へ${n}マス</span>`:`<span class="tag dn">位が${n}つ下がる　数字が右へ${n}マス</span>`;
  exShow({q:`${bs} ${q.o.h} = <span class="ans">${q.as}</span>`,head:exHead(ok,v,t,crit),tag,ok,crit,body:
    `<div class="pv" style="grid-template-columns:auto repeat(${cols.length},minmax(0,1fr))">
      <div class="lb h">位</div>${cols.map(p=>`<div class="h${dp(p)}">${PN[p]}</div>`).join('')}
      <div class="lb">もとの数</div>${row1}<div class="lb">こたえ</div>${row2}</div>
    <p class="say">${q.o.w?q.o.w(bs,q.as):''}${q.o.say}。数字の並び「${seq}」は変わらない。赤い線（小数点）は動かず、数字のほうが動く。</p>`});
}
// 解説：テープ図。半分・倍の大きさを帯の長さで見せる
function explainHalf(ok,v,t,crit){
  const q=S.q,o=q.o,b=q.b,a=+q.as,bs=fmt(b),as=q.as;
  let rows,step,mx;
  if(o.kind==='half'){mx=b;rows=[['もとの数',b,2],['こたえ',a,1,1]];step=`${bs} の半分 → ${as}`}
  else if(o.kind==='qtr'){mx=b;rows=[['もとの数',b,4],['半分',b/2,2],['こたえ',a,1,1]];step=`${bs} → 半分で ${fmt(b/2)} → また半分で ${as}`}
  else if(o.kind==='dbl'){mx=a;rows=[['もとの数',b,1],['こたえ',a,2,1]];step=`${bs} が2つ → ${as}`}
  else if(o.kind==='five'){mx=b*10;rows=[['もとの数',b,1],['×10',b*10,10],['こたえ',a,5,1]];step=`${bs}×10 = ${fmt(b*10)} → その半分で ${as}`}
  else{mx=a;rows=[['もとの数',b,2],['こたえ',a,3,1]];step=`${bs} ＋ ${bs}の半分 ${fmt(b/2)} → ${as}`}
  exShow({q:`${bs} ${o.h} = <span class="ans">${as}</span>`,head:exHead(ok,v,t,crit),tag:`<span class="tag ${o.f>1?'up':'dn'}">${K2[o.kind].tag}</span>`,ok,crit,body:
    `<div class="bm">${rows.map(([l,val,n,hl])=>`<div class="bl">${l}</div><div class="bt"><div class="bw"><div class="bb${hl?' hl':''}" style="width:${val/mx*100}%">${'<i></i>'.repeat(n)}</div></div><b>${fmt(val)}</b></div>`).join('')}</div>
    <p class="say">${o.say}。<b>${step}</b></p>`});
}
GEN.basic=genBasic;
QT.shift={render:renderBasic,explain:explainShift};
QT.half={render:renderBasic,explain:explainHalf};

// ==== 九九＋小数点（ステージ3）、一発で（ステージ4） ====
const XS=[2,3,4,5,6,7,8,9,12,13,14,15,16,21,22,23,24,25,32,35,42,45];
function gen3(){
  const e=foeQ();
  for(let n=0;n<80;n++){
    const X=pick(XS),Y=X>=10?2+(Math.random()*3|0):2+(Math.random()*8|0),[da,db]=pick(e.dd),d=da+db;
    let A=X/10**da,B=Y/10**db;const p=X*Y,key=A+'x'+B;
    if(key===S.last)continue;S.last=key;
    const sw=Math.random()<.3;   // かける順を入れかえる
    const a1=String(p),as=fmt(p/10**d);
    const ints=String(p).padStart(d+1,'0'),raw=d?ints.slice(0,ints.length-d)+'.'+ints.slice(-d):ints;
    const base={ty:'st3',X:sw?Y:X,Y:sw?X:Y,A:sw?B:A,B:sw?A:B,da:sw?db:da,db:sw?da:db,d,p,a1,as,raw,o:{f:2}};
    if(stg().one){
      const ps=shuffle([fmt(p/10**(d-1)),fmt(p/10**(d+1))]),bad=shuffle([p+10,p-10,X*(Y+1),X*(Y-1)].filter(c=>c>0)).map(c=>fmt(c/10**d));
      const o4=[as];for(const c of [ps[0],ps[1],...bad])if(o4.length<4&&!o4.includes(c)&&dec(c)<=4)o4.push(c);
      return {...base,one:true,opts:shuffle(o4),sp:'一発ブレイク！'};
    }
    const o1=[a1];for(const c of shuffle([p+10,p-10,X*(Y+1),X*(Y-1),p+1,p-1]))if(o1.length<4&&c>0&&!o1.includes(String(c)))o1.push(String(c));
    return {...base,two:1,step:1,o1:shuffle(o1),o2:(d<=2?[0,1,2,3]:[d-2,d-1,d,d+1]).map(k=>fmt(p/10**k)),sp:'九九ブレイク！'};
  }
}
function render3(){
  const q=S.q,A=fmt(q.A),B=fmt(q.B),st=['まずこれ','もとの計算'];
  if(q.one)return view({ask:'こたえは？　<small>一発で</small>',big:`${A} × ${B} = ${SL()}`});
  if(q.step===1){q.opts=q.o1;return view({steps:st,cur:0,pre:`<b>${A} × ${B}</b> を解く前に、まずこれ`,big:`${q.X} × ${q.Y} = ${SL()}`})}
  q.opts=q.o2;view({steps:st,cur:1,pre:`さっきの計算　<span class="done">✓ ${q.X} × ${q.Y} = ${q.p}</span>`,big:`${A} × ${B} = ${SL()}`});
}
function est3(q){
  const A=fmt(q.A),B=fmt(q.B);
  if(q.A>=1&&q.B>=1){const ra=Math.round(q.A),rb=Math.round(q.B);return `${A} はだいたい ${ra}、${B} はだいたい ${rb}。${ra} × ${rb} = ${ra*rb} くらいになるはず`}
  if(q.A<1&&q.B<1)return `どちらも1より小さいので、こたえは ${A} よりも ${B} よりも小さくなる`;
  const sm=q.A<1?A:B,bg=q.A<1?B:A;return `${sm} は1より小さいので、こたえは ${bg} より小さくなる`;
}
function explain3(ok,v,t,crit){
  const q=S.q,A=fmt(q.A),B=fmt(q.B);
  const tiles=[...q.raw].map((c,i,arr)=>{if(c==='.')return '<span class="tl pt">.</span>';const r=arr.length-i;const after=q.d&&i>arr.indexOf('.');return `<span class="tl">${c}${after?`<small style="transition-delay:${.3+.35*(r-1)}s">${r}</small>`:''}</span>`}).join('');
  exShow({q:`${A} × ${B} = <span class="ans">${q.as}</span>`,head:exHead(ok,v,t,crit,q.step===1&&!q.one?`ざんねん。${q.X} × ${q.Y} は ${v} ではなく ${q.p}`:null),tag:`<span class="tag up">小数点の右の数字 ${q.d}こ</span>`,ok,crit,body:
    `<div class="s3">
      <p><span class="no">1</span>小数点をとる：${A} × ${B} → <b>${q.X} × ${q.Y} = ${q.p}</b></p>
      <p><span class="no">2</span>小数点の右にある数字を数える：${A} に ${q.da}こ、${B} に ${q.db}こ、あわせて <b>${q.d}こ</b>。${q.p} の右から ${q.d}こ目に小数点</p>
      <div class="tiles">${tiles}${q.raw!==q.as?`<span class="eq">→ ${q.as}（最後の0は消す）</span>`:''}</div>
      <p><span class="no">3</span>見積もり：${est3(q)}。${q.as} で合っている</p>
    </div>`});
}
// ステージ4は、九九＋小数点と、位を動かす・半分と倍をまぜる（大王は ops も持つ）
GEN.t3=()=>{const e=foeQ();return (!e.ops&&!e.oo||Math.random()<.5)?gen3():genBasic()};
QT.st3={render:render3,explain:explain3};

// ==== 割る数を整数に（ステージ6） ====
// di：0.1 が何こ？（3.6÷4）、dd：両方を10倍（3.6÷0.4）、h：÷0.5 は ×2
function o6(Q){const o=[String(Q)];for(const c of shuffle([Q+1,Q-1,Q*10,Q+10,Q-10,Q+2]))if(o.length<4&&c>0&&!o.includes(String(c)))o.push(String(c));return shuffle(o)}
function gen6(){
  const e=foeQ();
  for(let n=0;n<80;n++){
    const kind=pick(e.k6);let q;
    if(kind==='di'){
      const Y=2+(Math.random()*8|0),Qs=[2,3,4,5,6,7,8,9,11,12,13,14,21,22,23,24].filter(v=>v*Y<=99),Q=pick(Qs),N=Q*Y,m=Math.random()<.7?1:2;
      const A=fmt(N/10**m),as=fmt(Q/10**m),o=[as];
      for(const c of [fmt(Q/10**(m-1)),fmt(Q/10**(m+1)),fmt(N*Y/10**m),fmt((Q+1)/10**m)])if(o.length<4&&!o.includes(c)&&dec(c)<=4)o.push(c);
      q={kind,two:1,step:1,A,Bs:String(Y),Y,Q,N,m,as,a1:String(Q),o1:o6(Q),o2:shuffle(o)};
    }else if(kind==='dd'){
      const Y=2+(Math.random()*8|0),m=e.m2?2:Math.random()<.75?1:2,Q=Math.random()<.3?pick([10,20,30,40,50]):2+(Math.random()*8|0),N=Q*Y;
      const A=fmt(N/10**m),Bs=fmt(Y/10**m),as=String(Q),o2=[as];
      for(const c of [fmt(Q/10**m),fmt(Q*10**m),fmt(Q/10),fmt(Q*10),fmt(Q/100),fmt(Q*100)])if(o2.length<4&&!o2.includes(c)&&dec(c)<=4)o2.push(c);
      q={kind,two:1,step:1,A,Bs,Y,Q,N,m,as,a1:as,o1:o6(Q),o2:shuffle(o2)};
    }else{
      const qt=Math.random()<.65,Bs=qt?'0.5':'0.25',r=qt?2:4,b=pick(qt?[3,4,6,7,8,9,12,15,1.5,2.5,0.4,0.8,1.2,4.5]:[2,3,4,5,6,8,10,1.5,0.5,2.5]);
      const A=fmt(b),as=fmt(b*r),o=[as];
      for(const c of qt?[fmt(b/2),fmt(b*5),fmt(b*20),fmt(b+2)]:[fmt(b/4),fmt(b*2),fmt(b*25),fmt(b*40)])if(o.length<4&&!o.includes(c)&&dec(c)<=4)o.push(c);
      q={kind,A,Bs,r,as,opts:shuffle(o)};
    }
    const key=q.A+'/'+q.Bs;if(key===S.last)continue;S.last=key;
    return {...q,ty:'st6',o:{f:2},sp:K6[kind].sp};
  }
}
function render6(){
  const q=S.q,st=['まずこれ','もとの計算'];
  if(!q.two)return view({ask:'こたえは？',big:`${q.A} ÷ ${q.Bs} = ${SL()}`});
  if(q.step===1){q.opts=q.o1;return view({steps:st,cur:0,pre:`<b>${q.A} ÷ ${q.Bs}</b> を解く前に、まずこれ`,big:`${q.N} ÷ ${q.Y} = ${SL()}`})}
  q.opts=q.o2;view({steps:st,cur:1,pre:`さっきの計算　<span class="done">✓ ${q.N} ÷ ${q.Y} = ${q.Q}</span>`,big:`${q.A} ÷ ${q.Bs} = ${SL()}`});
}
function explain6(ok,v,t,crit){
  const q=S.q,u=fmt(10**-(q.m||1)),f=10**(q.m||1);
  let tag,body;
  if(q.kind==='di'){tag=`<span class="tag dn">${u} が何こ？で考える</span>`;
    body=`<div class="sx"><span class="lb">割られる数</span><span>${q.A}</span><span class="ar">→</span><span class="nw">${u} が ${q.N}こ</span>
      <span class="lb">÷ ${q.Y}</span><span></span><span class="ar">→</span><span class="nw">${u} が ${q.Q}こ</span>
      <span class="lb">こたえ</span><span class="an nw">${q.as}</span></div>
      <p><span class="no">1</span>${q.A} は ${u} が <b>${q.N}こ</b>。小数点をとった ${q.N} で考える</p>
      <p><span class="no">2</span>${q.N}こ ÷ ${q.Y} = <b>${q.Q}こ</b>（九九でパッと）</p>
      <p><span class="no">3</span>${u} が ${q.Q}こ で <b>${q.as}</b>。${q.A} を ${q.Y}つに分けるので、${q.A} より小さくなる</p>`}
  else if(q.kind==='dd'){tag=`<span class="tag up">両方 ×${f}</span>`;
    body=`<div class="sx"><span class="lb">割られる数</span><span>${q.A}</span><span class="ar">×${f} →</span><span class="nw">${q.N}</span>
      <span class="lb">割る数</span><span>${q.Bs}</span><span class="ar">×${f} →</span><span class="nw">${q.Y}</span>
      <span class="lb">こたえ</span><span class="an nw">${q.as}（変わらない）</span></div>
      <p><span class="no">1</span>割る数 ${q.Bs} を整数にするには <b>×${f}</b></p>
      <p><span class="no">2</span>割られる数にも同じ ×${f}：<b>${q.A} ÷ ${q.Bs} → ${q.N} ÷ ${q.Y}</b>。両方を同じだけ大きくしても、こたえは変わらない</p>
      <p><span class="no">3</span>${q.N} ÷ ${q.Y} = <b>${q.Q}</b>。小数点はもどさない。${q.Bs} は1より小さいので、こたえは ${q.A} より大きくなる</p>`}
  else{tag=`<span class="tag up">÷${q.Bs} は ×${q.r}</span>`;
    body=`<p><span class="no">1</span>1 の中に ${q.Bs} は <b>${q.r}こ</b> 入る</p>
      <p><span class="no">2</span>だから ${q.A} の中には ${q.A} × ${q.r} = <b>${q.as}こ</b> 入る</p>
      <p><span class="no">3</span>÷${q.Bs} は ×${q.r} と同じ。割ったのに大きくなる。÷${q.r}（${q.r===2?'半分':'4分の1'}）とまちがえない</p>`}
  exShow({q:`${q.A} ÷ ${q.Bs} = <span class="ans">${q.as}</span>`,head:exHead(ok,v,t,crit,q.two&&q.step===1?`ざんねん。${q.N} ÷ ${q.Y} は ${v} ではなく ${q.Q}`:null),tag,ok,crit,body:`<div class="s3">${body}</div>`});
}
GEN.st6=gen6;
QT.st6={render:render6,explain:explain6};

// ==== パッと？筆算？（ステージ7） ====
// パッとできる問題は2段（見分ける→答える）。筆算の問題は見分けるだけ
const SORT=['パッと','筆算'];
function gen7(){
  const e=foeQ(),dg=()=>pick([2,3,4,6,7,8,9]);
  const mul=(A,B)=>Math.random()<.5?`${A} × ${B}`:`${B} × ${A}`;
  const est=(A,B)=>{const ra=Math.max(1,Math.round(A)),rb=Math.max(1,Math.round(B));return `見積もり：だいたい ${ra} × ${rb} = ${ra*rb} くらい`};
  for(let n=0;n<80;n++){
    const kind=pick(e.k7);let q;
    if(kind==='kuku'){
      let X,Y;if(Math.random()<.7){X=rI(2,9);Y=rI(2,9)}else{X=pick([12,13,21,22,23,31,32,41,42,43]);Y=X<30?pick([2,3]):2}
      const [da,db]=pick([[1,0],[0,1],[1,1],[2,0],[1,1],[2,1]]),d=da+db,p=X*Y,as=fmt(p/10**d);
      q={P:1,tg:'九九',expr:mul(fmt(X/10**da),fmt(Y/10**db)),as,
        pool:[fmt(p/10**(d-1)),fmt(p/10**(d+1)),fmt((p+X)/10**d),fmt((p-X)/10**d)],
        why:[`小数点をとると <b>${X} × ${Y} = ${p}</b>（${X<10?'九九':'くり上がりなし'}）`,`小数点の右の数字は あわせて ${d}こ → <b>${as}</b>`]};
    }else if(kind==='nice'){
      const [X,Y]=pick([[25,4],[125,8],[25,8],[125,4],[75,4],[5,8],[5,6]]),da=rI(1,String(X).length),db=da<3?pick([0,1]):0,d=da+db,p=X*Y,as=fmt(p/10**d);
      q={P:1,tg:'ちょうどの数',expr:mul(fmt(X/10**da),fmt(Y/10**db)),as,pool:[fmt(p/10**(d-1)),fmt(p/10**(d+1)),fmt(p/10**(d+2)),fmt(p/10**(d-2))],
        why:[`小数点をとると <b>${X} × ${Y} = ${p}</b>（ちょうどの数になる）`,`25×4=100、125×8=1000 のような組み合わせは、見た目がむずかしそうでもパッと出る`,`小数点の右の数字は あわせて ${d}こ → <b>${as}</b>`]};
    }else if(kind==='shift'){
      const o=pick([...OPS1,...OPS5]),b=pick(BASES),as=fmt(b*o.f);
      q={P:1,tg:'位を動かす',expr:`${fmt(b)} ${o.h}`,as,pool:[fmt(b*o.f*10),fmt(b*o.f/10),fmt(b),fmt(b/o.f)],
        why:[o.say,`数字の並びは変わらない → <b>${as}</b>`]};
    }else if(kind==='half'){
      const o=OPS2[pick([0,3,7,8])],b=pick(BS2[o.kind]),as=fmt(b*o.f);
      q={P:1,tg:'半分・倍',expr:`${fmt(b)} ${o.h}`,as,pool:[...K2[o.kind].dx(b).map(fmt),fmt(b*o.f*10)],
        why:[o.say,`${fmt(b)} → <b>${as}</b>`]};
    }else if(kind==='div'){
      const Y=rI(2,9),Q=rI(2,9),N=Q*Y;
      if(Math.random()<.5){const A=fmt(N/10),B=fmt(Y/10);q={P:1,tg:'割る数を整数に',expr:`${A} ÷ ${B}`,as:String(Q),pool:[fmt(Q/10),fmt(Q*10),fmt(Q/100)],
        why:[`割る数 ${B} を整数にするため、両方を ×10 → <b>${N} ÷ ${Y}</b>`,`九九で <b>${Q}</b>`]}}
      else{const A=fmt(N/10),as=fmt(Q/10);q={P:1,tg:'0.1 が何こ',expr:`${A} ÷ ${Y}`,as,pool:[String(Q),fmt(Q/100),fmt(N*Y/10)],
        why:[`${A} は 0.1 が ${N}こ。<b>${N} ÷ ${Y} = ${Q}</b>（九九）`,`0.1 が ${Q}こ → <b>${as}</b>`]}}
    }else if(kind==='m22'){
      const X=rI(2,9)*10+dg(),Y=rI(2,9)*10+dg(),db=pick([1,1,0]),d=1+db,A=X/10,B=Y/10**db;
      q={tg:'2けた×2けた',expr:mul(fmt(A),fmt(B)),as:fmt(X*Y/10**d),
        why:[`小数点をとると <b>${X} × ${Y}</b>`,`2けた×2けたは九九では出ない。くり上がりも何回もある → 筆算`,est(A,B)]};
    }else if(kind==='m31'){
      const X=rI(1,9)*100+rI(2,9)*10+dg(),Y=pick([3,4,6,7,8,9]),da=pick([1,2]),A=X/10**da;
      q={tg:'3けた×1けた',expr:mul(fmt(A),Y),as:fmt(X*Y/10**da),
        why:[`小数点をとると <b>${X} × ${Y}</b>`,`3けたの数にかけると、くり上がりが何回も出る → 筆算`,est(A,Y)]};
    }else{
      const Y=rI(1,4)*10+dg(),Q=rI(2,4)*10+pick([3,4,6,7,8,9]),N=Y*Q,da=pick([1,2]),A=fmt(N/10**da),B=fmt(Y/10);
      q={tg:'2けたで割る',expr:`${A} ÷ ${B}`,as:fmt(Q/10**(da-1)),
        why:[`割る数を整数にすると <b>${fmt(N/10**(da-1))} ÷ ${Y}</b>`,`2けたの数で割るのは九九では出ない → 筆算`]};
    }
    if(q.expr===S.last)continue;S.last=q.expr;
    if(q.P){const o2=[q.as];for(const c of shuffle(q.pool))if(o2.length<4&&!o2.includes(c)&&dec(c)<=4&&+c>0&&+c<1e5)o2.push(c);
      if(o2.length<4)continue;q.two=1;q.step=1;q.a1=SORT[0];q.o1=SORT;q.o2=shuffle(o2)}
    else{q.opts=SORT;q.num=q.as;q.as=SORT[1]}
    return {...q,ty:'st7',kind,o:{f:2},sp:q.P?'パッと・フラッシュ！':'見ぬきの光！'};
  }
}
function render7(){
  const q=S.q,st=['見分ける','パッとなら答える'];
  if(!q.two||q.step===1){if(q.two)q.opts=q.o1;return view({steps:st,cur:0,ask:'<b>パッと</b>？　<b>筆算</b>？',big:q.expr,sub:['暗算でいける','紙に書いて計算'],ctx:'小数点をとった数字の計算を思いうかべよう'})}
  q.opts=q.o2;view({steps:st,cur:1,ask:'こたえは？',big:`${q.expr} = ${SL()}`,ctx:'<span class="done">✓ パッとできる</span>'});
}
function explain7(ok,v,t,crit){
  const q=S.q,ls=q.P?q.why:[...q.why,`参考：筆算すると <b>${q.num}</b>`];
  const wrong=!q.P?'ざんねん。これは筆算がいる':q.step===1?'ざんねん。これはパッとできる':null;
  exShow({q:q.P?`${q.expr} = <span class="ans">${q.as}</span>`:`${q.expr} → <span class="ans">筆算</span>`,head:exHead(ok,v,t,crit,wrong),tag:`<span class="tag ${q.P?'up':'dn'}">${q.P?'パッと':'筆算'}：${q.tg}</span>`,ok,crit,body:
    `<div class="s3">${ls.map((l,i)=>`<p><span class="no">${i+1}</span>${l}</p>`).join('')}</div>
    <p class="say">見分け方：小数点をとった数字の計算が、九九・位を動かす・半分や倍・ちょうどの数で済めばパッと。2けた×2けたや2けたで割るのは筆算。</p>`});
}
GEN.st7=gen7;
QT.st7={render:render7,explain:explain7};
