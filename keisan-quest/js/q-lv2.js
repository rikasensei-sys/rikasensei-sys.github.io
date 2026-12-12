// レベル2の問題：有効数字（ステージ1〜4）、アボガドロ定数・22.4 L（ステージ5〜7）
// 数は「数字の並び D」と「いちばん右の数字の位 p」で表す（3.45 → D='345', p=-2）

// ---- 数の書き方 ----
const supS=n=>`×10<sup>${n<0?'−'+(-n):n}</sup>`;
const plainS=(D,p)=>{const s=String(D);if(p>=0)return s+'0'.repeat(p);const k=s.length+p;return k>0?s.slice(0,k)+'.'+s.slice(k):'0.'+'0'.repeat(-k)+s};
const mantS=D=>{D=String(D);return D.length>1?D[0]+'.'+D.slice(1):D};
const sciS=(D,p)=>mantS(D)+supS(p+String(D).length-1);
// ふつうの書き方で書く数か（0.01〜99 くらい）。それ以外は □.□×10ⁿ
const isPlain=(D,p)=>{D=String(D);const E=p+D.length-1;return E>=-2&&E<=1&&(p<0||(p===0&&D.slice(-1)!=='0'))};
const fmS=(D,p)=>isPlain(D,p)?plainS(D,p):sciS(D,p);
// k桁に四捨五入／切り捨て
function rndS(D,p,k){D=String(D);if(D.length<=k)return [D.padEnd(k,'0'),p-(k-D.length)];let hs=String(+D.slice(0,k)+(+D[k]>=5?1:0)),q=p+D.length-k;if(hs.length>k){hs=hs.slice(0,k);q++}return [hs,q]}
const cutS=(D,p,k)=>[D.slice(0,k),p+D.length-k];
// 最後の0を消してしまう、よくあるまちがい
const dropZ=(hs,q,sci)=>{if(hs.slice(-1)!=='0')return null;if(!sci&&isPlain(hs,q)){const a=plainS(hs,q);return a.includes('.')?a.replace(/0+$/,'').replace(/\.$/,''):null}return sciS(hs[0],q+1)};
// 解説の数字タイル：左の0は薄く、有効数字に番号。mx 桁目を赤、それより右を薄く
function sigTiles(str,mx){let c=0,st=false;return [...str].map(ch=>{if(ch==='.')return '<span class="tl pt">.</span>';if(!st&&ch==='0')return '<span class="tl z">0</span>';st=true;c++;const cl=mx&&c>mx?' d':mx&&c===mx?' c':' k';return `<span class="tl${cl}">${ch}<small style="transition-delay:${.2+.3*(c-1)}s">${c}</small></span>`}).join('')}

// ==== 有効数字（ステージ1〜4） ====
const MM=[['H₂O',18],['CO₂',44],['NaCl',58.5],['NaOH',40],['O₂',32],['CH₄',16],['NH₃',17],['グルコース C₆H₁₂O₆',180],['CaCO₃',100],['H₂SO₄',98],['N₂',28],['HCl',36.5]];
const GAS=[['O₂'],['CO₂'],['N₂'],['CH₄'],['NH₃'],['H₂']];
const v2=ex=>{let k=rI(11,99);if(k%10===0)k++;return +(k/10*10**pick(ex)).toPrecision(2)};
const Ms=M=>M<10?M.toFixed(1):String(M);
const QN={m2n:'物質量',n2N:'粒子の数',n2V:'気体の体積',V2n:'物質量',n2m:'質量',c:'モル濃度'};
// ステージ4：化学基礎の計算。raw＝計算した値（これを2桁に丸める）
const TP={
  m2n:()=>{const [f,M]=pick(MM),m=v2([0,1]);return {txt:`${m} g の ${f}（モル質量 ${Ms(M)} g/mol）は何 mol？`,raw:m/M,u:'mol'}},
  n2N:()=>{const [f]=pick(MM),n=v2([-2,-1,0]);return {txt:`${n} mol の ${f} にふくまれる分子の数は？`,raw:n*6e23,u:'個'}},
  n2V:()=>{const [f]=pick(GAS),n=v2([-1,0]);return {txt:`標準状態で ${n} mol の ${f} の体積は？`,raw:n*22.4,u:'L'}},
  V2n:()=>{const [f]=pick(GAS),V=v2([0,1]);return {txt:`標準状態で ${V} L の ${f} は何 mol？`,raw:V/22.4,u:'mol'}},
  n2m:()=>{const [f,M]=pick(MM),n=v2([-2,-1,0]);return {txt:`${n} mol の ${f}（モル質量 ${Ms(M)} g/mol）の質量は？`,raw:n*M,u:'g'}},
  c:()=>{const [f,M]=pick(MM.filter(x=>['NaCl','NaOH','グルコース C₆H₁₂O₆','HCl'].includes(x[0]))),m=v2([0,1]),V=pick([100,200,250,500]);return {txt:`${f} ${m} g を水にとかして ${V} mL にした。モル濃度は？`,raw:m/M/(V/1000),u:'mol/L'}}};
const SFSP={cnt:'ケタ読み！',r2:'四捨五入ボム！',sci:'しすう波！',chem:'モル・ブレイク！'};
function genSF(){
  const g=stg(),e=foeQ();
  for(let t=0;t<120;t++){
    let q;
    if(g.sf==='cnt'){   // 何桁？
      const n=e.n4?rI(2,4):rI(1,e.df?4:3);let D=String(rI(1,9));for(let i=1;i<n;i++)D+=Math.random()<(e.n4?.5:.35)?'0':rI(1,9);
      const f=pick(e.df?['dec','dec','int','sci']:['dec','dec','int']);let str,sci=false;
      if(f==='int'&&n>1&&D.slice(-1)!=='0')str=D;
      else if(f==='sci'){sci=true;str=sciS(D,pick([-5,-4,-3,-2,2,3,4,5,23])-n+1)}
      else str=plainS(D,-rI(1,n+2));
      q={str,D,n,sci,unit:pick(['g','mL','cm','mol','L','s','℃']),as:`${n}桁`,opts:['1桁','2桁','3桁','4桁'],key:str};
    }else if(g.sf==='chem'){   // 計算の結果を2桁に
      const tk=pick(e.tp),T=TP[tk](),[mt,ex]=T.raw.toExponential(9).split('e'),D0=mt.replace('.','').replace(/0+$/,'')||'0',E0=+ex,p0=E0-D0.length+1;
      let [D4,p4]=rndS(D0,p0,Math.min(4,Math.max(D0.length,rI(3,4))));while(D4.length>1&&D4.slice(-1)==='0'){D4=D4.slice(0,-1);p4++}
      const D=D4,p=p4,E=p+D.length-1;T.qn=QN[tk];
      const cd=E>=-4&&E<=3?plainS(D,p):mantS(D)+supS(E);
      const [hs,q2]=rndS(D,p,2),ans=fmS(hs,q2);if(cd===ans)continue;
      const F=isPlain(hs,q2)?plainS:sciS,pool=[cd,dropZ(hs,q2),F(...cutS(D,p,2)),F(...rndS(D,p,3)),F(hs,q2+1),F(hs,q2-1)];
      q={...T,D,p,E,cd,hs,q2,ans,pool,src:E>=-4&&E<=3?cd:null,key:cd+T.u};
    }else{   // r2：2桁に丸める、sci：□.□×10ⁿ に
      const n=rI(3,5);let D=String(rI(1,9));while(D.length<n)D+=rI(0,9);
      const tr=e.df===2?.75:e.df===1?.4:g.sf==='sci'?.3:0;   // くり上がりや0が残る、まちがえやすい数をまぜる割合
      if(Math.random()<tr)D=Math.random()<.5?D[0]+'0'+rI(0,4)+D.slice(3):pick(['9','1','4','2'])+'9'+rI(5,9)+D.slice(3);
      const E=g.sf==='r2'?rI(-2,1):pick(e.ex),p=E-n+1,[hs,q2]=rndS(D,p,2);
      let ans,pool;
      if(g.sf==='r2'){if(!isPlain(hs,q2))continue;ans=plainS(hs,q2);pool=[dropZ(hs,q2),plainS(...cutS(D,p,2)),plainS(...rndS(D,p,3)),plainS(hs,q2-1),plainS(hs,q2+1),plainS(...rndS(D,p,1))]}
      else{ans=sciS(hs,q2);const E2=q2+1;pool=[dropZ(hs,q2,1),sciS(...cutS(D,p,2)),E2?mantS(hs)+supS(-E2):null,sciS(hs,q2+1),sciS(hs,q2-1),sciS(...rndS(D,p,3))]}
      const src=g.sf==='r2'||Math.abs(E)<=6?plainS(D,p):null;
      q={D,p,E,hs,q2,ans,pool,src,key:D+'e'+p};
    }
    if(q.key===S.last)continue;S.last=q.key;
    if(q.pool){const o=[q.ans];for(const c of q.pool)if(c&&o.length<4&&!o.includes(c))o.push(c);if(o.length<4)continue;
      const u=q.u?' '+q.u:'';q.as=q.ans+u;q.opts=shuffle(o.map(c=>c+u))}
    return {...q,ty:'sf',sf:g.sf,o:{f:2},sp:SFSP[g.sf]};
  }
}
function renderSF(){
  const q=S.q;
  if(q.sf==='cnt')return view({ask:'有効数字は<b>何桁</b>？',big:`${q.str} <span class="u">${q.unit}</span> → ${SL()}`,ctx:'0でない数字から数える'});
  if(q.sf==='chem')return view({tag:q.qn,ask:'有効数字<b>2桁</b>にすると？',big:`${q.cd} <span class="u">${q.u}</span> ≒ ${SL()}`,ctx:`${q.qn}の計算結果`});
  view({ask:q.sf==='r2'?'有効数字<b>2桁</b>にすると？':'<b>2桁</b>で <b>□.□×10ⁿ</b> にすると？',big:`${q.src||mantS(q.D)+supS(q.E)} ≒ ${SL()}`,ctx:'3桁目で四捨五入'});
}
function explainSF(ok,v,t,crit){
  const q=S.q;let qh,tag,tiles,ls=[];
  if(q.sf==='cnt'){
    qh=`${q.str} ${q.unit} → <span class="ans">${q.as}</span>`;
    tag=`<span class="tag up">有効数字 ${q.n}桁</span>`;
    tiles=q.sci?sigTiles(mantS(q.D))+`<span class="eq">${supS(+q.str.match(/<sup>(.*)<\/sup>/)[1].replace('−','-'))}</span>`:sigTiles(q.str);
    if(!q.sci&&q.str.length>1&&q.str[0]==='0')ls.push('左にある0は、位を表すだけなので数えない');
    if(/[1-9]0+[1-9]/.test(q.D))ls.push('0でない数字にはさまれた0は数える');
    if(q.D.slice(-1)==='0')ls.push('小数点より右の、最後の0は数える（はかった値の一部）');
    if(q.sci)ls.push('×10ⁿ の部分は数えない。前の数字だけを見る');
    ls.push(`0でない数字から数えて <b>${q.n}桁</b>`);
  }else{
    const d3=q.D[2]||'0',carry=+q.D.slice(0,2)+(+d3>=5?1:0)===100;
    qh=`${q.sf==='chem'?q.cd+' '+q.u:q.src||mantS(q.D)+supS(q.E)} ≒ <span class="ans">${q.as}</span>`;
    tag=`<span class="tag ${+d3>=5?'up':'dn'}">3桁目の ${d3} で${+d3>=5?'切り上げ':'切り捨て'}</span>`;
    tiles=q.src?sigTiles(q.src,3):sigTiles(mantS(q.D),3)+`<span class="eq">${supS(q.E)}</span>`;
    ls.push(`${q.src&&/^0/.test(q.src)?'左にある0は数えない。':''}0でない数字から 1桁目・2桁目と数えて、<b>3桁目の ${d3}</b> を四捨五入`);
    if(carry)ls.push(`${q.D.slice(0,2)} を切り上げると 100。位が1つ上がって <b>${q.ans}</b>`);
    if(q.hs.slice(-1)==='0')ls.push(`最後の0も有効数字。消すと1桁になってしまうので <b>${q.ans}</b> と書く`);
    if(!isPlain(q.hs,q.q2)||q.sf==='sci'){const E2=q.q2+1;ls.push(`□.□ の形にして ×10<sup>${E2<0?'−'+(-E2):E2}</sup>。${E2>0?`小数点を左へ ${E2}つ動かしたので指数はプラス`:`小数点を右へ ${-E2}つ動かしたので指数はマイナス`}${q.sf==='chem'?'（0.01より小さいときや100以上のときはこの形で書く）':''}`)}
    ls.push(`こたえ <b>${q.as}</b>`);
  }
  exShow({q:qh,head:exHead(ok,v,t,crit),tag,ok,crit,body:`<div class="s3"><div class="tiles">${tiles}</div>${ls.map((l,i)=>`<p><span class="no">${i+1}</span>${l}</p>`).join('')}</div>`});
}
GEN.sf=genSF;
QT.sf={render:renderSF,explain:explainSF};

// ==== アボガドロ定数・22.4 L（ステージ5〜7。有効数字2桁、1回の計算だけ） ====
const NAh='6.0×10<sup>23</sup>';
// x を2桁の [仮数, 指数] に（4.56e23 → ['4.6',23]）
const ex2=x=>{let E=Math.floor(Math.log10(x)+1e-12),k=Math.round(x/10**(E-1)*(1+1e-12));if(k>=100){k=10;E++}return [(k/10).toFixed(1),E]};
const ni=w=>/^[A-Za-z]/.test(w)?' '+w:w;
// 2桁で書く（sci なら必ず □.□×10ⁿ）
const F2=(x,sci)=>{const [m,E]=ex2(x);if(sci||E>1||E<-3)return m+supS(E);return (+(m+'e'+E)).toFixed(Math.max(0,1-E))};
const num=x=>String(+x.toPrecision(6));
const gv=(x,k)=>String(+x.toPrecision(k||3));
const SUBS=[['鉄','Fe',56,'鉄原子'],['アルミニウム','Al',27,'Al 原子'],['ダイヤモンド','C',12,'炭素原子'],['水','H₂O',18,'水分子'],['二酸化炭素','CO₂',44,'CO₂ 分子'],['酸素','O₂',32,'酸素分子'],['アンモニア','NH₃',17,'NH₃ 分子'],['メタン','CH₄',16,'CH₄ 分子'],['窒素','N₂',28,'窒素分子']];
const GASES=[['二酸化炭素','CO₂',44],['酸素','O₂',32],['アンモニア','NH₃',17],['メタン','CH₄',16],['窒素','N₂',28],['水素','H₂',2.0],['ヘリウム','He',4.0]];
const NM=[1.2,1.5,1.8,2.4,3.0,3.6,4.8,9.0];
// 計算1回分：expr（式）、val（答えの値）、u（単位）、wr（まちがいの候補の値）、how（解説の文）
function stAV(expr,val,u,wr,how,sci){
  const as=F2(val,sci),o=[as];for(const w of wr)if(w>0&&isFinite(w)){const c=F2(w,sci);if(o.length<4&&!o.includes(c))o.push(c)}
  if(Math.abs(+as.replace(/×10<sup>(.*)<\/sup>/,(a,b)=>'e'+b.replace('−','-'))-val)>1e-9*val)how=how.concat(`3桁目で四捨五入して <b>${as}</b>`);
  return {expr,val,u,as,opts:o.length===4?shuffle(o):null,how};
}
function normHow(p,E0){const [,E]=ex2(p);
  if(p>=1&&p<10)return `→ <b>${F2(p*10**E0,1)}</b>`;
  return `→ ${num(p)}×10<sup>${E0}</sup>。□.□ の形にすると小数点を${E>0?'左':'右'}へ${Math.abs(E)}つ動かすので、指数は ${E>0?'+':'−'}${Math.abs(E)} して <b>${F2(p*10**E0,1)}</b>`}
const mulNA=(n,ds)=>{ds=ds||F2(n);const v=n*6e23,p=n*6;return stAV(`${ds} mol × ${NAh} /mol`,v,'個',[v*10,v/10,n*1e23,v*100,v/100],[`前の数どうし：${ds} × 6.0 = ${num(p)}`,`×10<sup>23</sup> はそのままつける ${normHow(p,23)}`],1)};
const divNA=(a,e)=>{const N=a*10**e,v=N/6e23,c=a/6,de=e-23;return stAV(`${F2(N,1)} ÷ (${NAh} /mol)`,v,'mol',[v*10,v/10,6e23/N,v*100,v/100],[`前の数どうし：${a.toFixed(1)} ÷ 6.0 = ${num(c)}`,`指数どうし：10<sup>${e}</sup> ÷ 10<sup>23</sup> = 10<sup>${de<0?'−'+(-de):de}</sup>（指数はひき算）`,de?`${num(c)}×10<sup>${de<0?'−'+(-de):de}</sup> は小数点を${de<0?'左':'右'}へ${Math.abs(de)}つ動かして <b>${F2(v)}</b>`:`10<sup>0</sup> = 1 なので <b>${F2(v)}</b>`])};
const mulL=n=>{const v=n*22.4;return stAV(`${F2(n)} mol × 22.4 L/mol`,v,'L',[v*10,v/10,n/22.4,v*100],[`${F2(n)} × 22.4 = ${num(v)}`])};
const divL=V=>{const v=V/22.4;return stAV(`${gv(V)} L ÷ (22.4 L/mol)`,v,'mol',[v*10,v/10,22.4/V,V*22.4],[`${gv(V)} ÷ 22.4 = ${num(v)}`,`22.4 の何倍か（何分の1か）を見ると早い`])};
const EZ=[1,2,3,4,5,10,0.5,0.25,0.1,0.2];
// nE・NE：やさしい数（ステージ5）、nN・Nn：アボガドロ定数で計算（ステージ6）、nL・Ln：22.4 L（ステージ7）
const AVG={
  nE:()=>{const [,f,,w]=pick(SUBS),n=pick(EZ);return {ctx:`${f} ${n} mol にふくまれる${ni(w)}の数は？`,st:[mulNA(n,String(n))]}},
  NE:()=>{const [,,,w]=pick(SUBS),[m,e]=ex2(pick(EZ)*6e23);return {ctx:`${w} ${m}${supS(e)} 個は何 mol？`,st:[divNA(+m,e)]}},
  nN:()=>{const [,f,,w]=pick(SUBS),n=pick([0.10,0.20,0.25,0.30,0.40,0.50,0.60,0.80,1.5,2.0,2.5,3.0,0.050,0.020,0.15]);return {ctx:`${f} ${F2(n)} mol にふくまれる${ni(w)}の数は？`,st:[mulNA(n)]}},
  Nn:()=>{const [,,,w]=pick(SUBS),a=pick(NM),e=pick([22,23,23,24]);return {ctx:`${w} ${F2(a*10**e,1)} 個は何 mol？`,st:[divNA(a,e)]}},
  nL:()=>{const [,f]=pick(GASES),n=pick([0.10,0.20,0.25,0.30,0.40,0.50,1.5,2.0,3.0,0.15,0.050]);return {ctx:`標準状態で ${f} ${F2(n)} mol の体積は？`,st:[mulL(n)]}},
  Ln:()=>{const [,f]=pick(GASES),n=pick([0.050,0.10,0.15,0.20,0.25,0.40,0.50,1.5,2.0,3.0,0.0050]),V=n*22.4;return {ctx:`標準状態で ${f} ${gv(V)} L は何 mol？`,st:[divL(V)]}}
};
function genAV(){
  const e=foeQ();
  for(let t=0;t<120;t++){
    const tk=pick(e.tp),q=AVG[tk]();if(!q||q.st.some(x=>!x.opts))continue;
    if(q.ctx===S.last)continue;S.last=q.ctx;
    const s=q.st[0];
    return {...q,ty:'av',tk,s,as:s.as,opts:s.opts,o:{f:2},sp:stg().sp};
  }
}
// 式の中の単位を省いて短く見せる
const shU=x=>x.replace(/ (L|g)?\/mol/g,'').replace(/ (mol|g|L)(?= [×÷])/g,'').replace(/\(([0-9.]+)\)/g,'$1');
function renderAV(){
  const q=S.q,s=q.s;
  view({ask:'<b>有効数字2桁</b>で答えると？',big:`<span style="font-size:.78em">${shU(s.expr)} = ${SL()} <span class="u">${s.u}</span></span>`,ctx:q.ctx});fitQ();
}
function explainAV(ok,v,t,crit){
  const q=S.q,s=q.s;
  const tg=/N|E/.test(q.tk)?'1 mol = 6.0×10<sup>23</sup> 個':'1 mol = 22.4 L（標準状態）';
  exShow({q:`<span style="font-size:.72em">${shU(s.expr)} = <span class="ans">${s.as}</span> <span class="u">${s.u}</span></span>`,fit:1,
    head:exHead(ok,v,t,crit,`ざんねん。${v} ではなく、こたえは ${s.as} ${s.u}`),tag:`<span class="tag up">${tg}</span>`,ok,crit,body:
    `<div class="s3"><p><span style="color:var(--mute)">${q.ctx}</span></p><p><span class="no">=</span><b>${s.expr} = ${s.as} ${s.u}</b><br><span class="hw">${s.how.join('。')}</span></p></div>`});
}
GEN.av=genAV;
QT.av={render:renderAV,explain:explainAV};
