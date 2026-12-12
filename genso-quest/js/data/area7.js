// パッと元素クエスト ver3　区域7「結晶の塔」（陽イオンと陰イオン → 組成式）
// 組成式は ION の式から計算する。s は 'Ca(OH)2' のような書き方（かっこあり）
(()=>{
const D=DATA;
const ION=Object.fromEntries(Object.values(D.ITEM).filter(x=>x.ion).map(x=>[x.s,x]));
const gcd=(a,b)=>b?gcd(b,a%b):a;
const body=k=>k.split('^')[0];
const charge=k=>{const c=k.split('^')[1];return +(c.match(/\d/)||[1])[0]};
const poly=b=>(b.match(/[A-Z]/g)||[]).length>1||/\d/.test(b);
const part=(b,n)=>n===1?b:poly(b)?`(${b})${n}`:b+n;
// 陰イオンの名前の頭（塩化物イオン → 塩化）
const STEM={'Cl^-':'塩化','F^-':'フッ化','OH^-':'水酸化','O^2-':'酸化','S^2-':'硫化','NO3^-':'硝酸','SO4^2-':'硫酸','CO3^2-':'炭酸','HCO3^-':'炭酸水素','PO4^3-':'リン酸'};
const catName=k=>ION[k].nm.replace(/イオン$/,'');
// 化学基礎の問題集によく出る組み合わせ（できない・まず出ないものは入れない）
const PAIRS=[
 ['Na^+',['Cl^-','OH^-','NO3^-','O^2-','S^2-','SO4^2-','CO3^2-','HCO3^-','PO4^3-','F^-']],
 ['K^+',['Cl^-','OH^-','NO3^-','SO4^2-','CO3^2-']],
 ['NH4^+',['Cl^-','SO4^2-','NO3^-']],
 ['Ag^+',['Cl^-','NO3^-','O^2-']],
 ['Mg^2+',['Cl^-','O^2-','OH^-','SO4^2-']],
 ['Ca^2+',['Cl^-','O^2-','OH^-','CO3^2-','SO4^2-','PO4^3-','F^-']],
 ['Ba^2+',['Cl^-','SO4^2-','OH^-']],
 ['Cu^2+',['Cl^-','O^2-','SO4^2-','OH^-','S^2-']],
 ['Zn^2+',['Cl^-','O^2-','SO4^2-','S^2-']],
 ['Fe^2+',['Cl^-','S^2-','SO4^2-']],
 ['Fe^3+',['Cl^-','O^2-','OH^-']],
 ['Al^3+',['Cl^-','O^2-','OH^-','SO4^2-']]
];
const CMP=[];
for(const [c,as] of PAIRS)for(const a of as){
  const cc=charge(c),ca=charge(a),g=gcd(cc,ca),x=ca/g,y=cc/g,bc=body(c),ba=body(a);
  const s=part(bc,x)+part(ba,y);
  // まちがいの選択肢：かっこ忘れ、数の入れかえ、1:1、数のずれ
  const tr=[];
  if(poly(ba)&&y>1)tr.push(part(bc,x)+ba+y);
  if(poly(bc)&&x>1)tr.push(bc+x+part(ba,y));
  if(x!==y)tr.push(part(bc,y)+part(ba,x));
  if(x>1||y>1)tr.push(bc+ba);
  tr.push(part(bc,x)+part(ba,y+1),part(bc,x+1)+part(ba,y));
  if(x===1&&y===1)tr.push(bc+part(ba,2),part(bc,2)+ba);
  CMP.push({s,nm:STEM[a]+catName(c),fm:1,cmp:1,c,a,x,y,tr:[...new Set(tr)].filter(t=>t!==s)});
}
CMP.forEach(e=>{if(!D.ITEM[e.s])D.ITEM[e.s]=e});
const has=(...ks)=>CMP.filter(e=>ks.some(k=>e.c===k||e.a===k)).map(e=>e.s);

// 敵（絵が届くまでは仮の図形。番人は e39 の絵を借りる）
const F7=[
 {id:'e51',fav:'brk',nm:'シオヤドカリ',d:'岩塩の殻をもつヤドカリ',say:'＋ひとつ、−ひとつ。それで立方体になる',c:'#e8d0d0',pool:has('Cl^-').slice(0,8),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e52',fav:'mad',nm:'セッコウメン',d:'石こうの仮面の精',say:'……硫酸の、カルシウム。かたまると、動けない',c:'#e8e8e0',pool:has('SO4^2-'),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e53',fav:'fast',nm:'サビオオカミ',d:'さびた鉄の狼',say:'鉄は、二価か三価か。まちがえたら、かみつく',c:'#a0502a',pool:has('Fe^2+','Fe^3+','Cu^2+'),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e54',fav:'brk',nm:'ホネリン',d:'リン酸カルシウムの骨の騎士',say:'骨は、リン酸とカルシウムでできている',c:'#e0dcc8',pool:has('PO4^3-','Ca^2+'),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e55',fav:'fast',nm:'ジュウソウパン',d:'ふくらむパンの魔物',say:'炭酸水素ナトリウムで、ふっくら！',c:'#d8a860',pool:has('HCO3^-','CO3^2-','Na^+'),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e56',fav:'mad',nm:'ミョウバンナイト',d:'正八面体の結晶の騎士',say:'かっこの外の数は、かっこの中ぜんぶにかかる',c:'#b8a8d8',pool:has('OH^-','SO4^2-','NH4^+').filter(s=>s.includes('(')),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e57',fav:'mad',nm:'ウミノシオヘビ',d:'海水の大蛇',say:'海の塩は、NaCl だけではない。MgCl₂ も',c:'#4a9ab0',pool:has('Mg^2+','Na^+').slice(0,10),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e58',fav:'brk',nm:'ハクボクリュウ',d:'チョークの竜',say:'貝がらも、チョークも、CaCO₃',c:'#e0dcd0',pool:has('Ca^2+','CO3^2-'),qt:{pair:4,n2f:2,f2n:2}},
 {id:'e59',img:'e39',nm:'組成の番人',d:'区域7の番人　結晶の天びん',say:'＋と−を、つりあわせてみろ。',pre:'番人が両腕を高く掲げた！',c:'#d8d8e8',boss:1,qt:{pair:4,n2f:3,f2n:3}}
];
F7.forEach(f=>{D.FOES.push(f);D.FOE[f.id]=f});

D.AR[7]={k:5,nm:'結晶の塔',short:'イオン→組成式',items:CMP,foes:F7.filter(f=>!f.boss).map(f=>f.id),boss:'e59',
  boons:['Na','Mg','Al','Ca','Cl','O','S','C','N','H'],rcp:D.AR[6].rcp,
  clear:'結晶の天びんが、最後まで水平のまま、静かに光った。',
  end:['＋と−。数をそろえれば、つりあう。','かっこの外の数を、わすれるな。','……教える者になるなら、なおさらだ。']};

// 物語
D.ENTER[7]=['山をおりて、ひと月がたった。','塔のまわりに、白い結晶の道ができていた。','師匠が言った。「＋と−を組み合わせられたら、本当に一人前だ」'];
D.CHAPTER[7]={t:'後日譚　つりあう',lines:[['jin','来たか'],['sou','ジン、ここにいたの'],['jin','町で、子どもたちに記号を教えている。今日は休みだ'],['sou','ぼくも、タクに帳簿を教えてる'],['jin','＋と−は、数をそろえればつりあう。教えるのも、同じだ'],['jin','相手の足りないぶんだけ、渡せばいい'],['','二人で、結晶の天びんを見上げた。']]};
D.FIRE.push(
 {a:7,w:'mio',t:'返事',lines:[['mio','ソウへ。お手紙、記号まじりで読みにくかった'],['mio','でも、CaCl₂ の 2 の意味、ちゃんと説明できてた'],['mio','春に帰ったら、わたしにも教えてね']]},
 {a:7,w:'shi',t:'パンの塩',lines:[['shi','パンに入れる塩は、NaCl だ'],['sou','ナトリウムイオンと、塩化物イオン'],['shi','そう。一つずつで、ちょうどつりあう'],['shi','おまえの教え方も、そのくらいがちょうどいい']]}
);
D.MONO.enter[7]='結晶の塔。白い光が、足もとで割れて光る。';
D.MONO.area[5]=['＋の数と−の数。そろえれば、ゼロになる','塩の結晶は、どれも同じ立方体だ','かっこの外の数字は、かっこの中ぜんぶにかかる','足もとで、結晶がしゃりっと鳴った','天びんの音が、上のほうから聞こえる'];
D.JOURNAL.push(
 {ar:[7,1],t:'かっこの意味',b:'Ca(OH)₂ のかっこは、OH をひとかたまりにするため。CaOH₂ と書いたら、別のものになってしまう。'},
 {ca:7,t:'つりあう',b:'組成の番人の天びんは、最後まで水平だった。＋と−、足してゼロ。教えるときも、きっと同じだ。'}
);
})();
