// ステージ・敵・宝物のデータ
// ステージ：lv（レベル）、no（「ステージ1」）、title（中身）、tag（問題の上の小さな札）、kind（問題の作り方。GEN を見る）
//   tl：時間こうげきの長さの倍率、cd：[最初の3問のクリティカル秒, いちばん短いときの秒]
//   en：敵3体（3体目が大王）。hp、出す問題の種類（ops・dd・k6・k7・df・ex・tp）、sc（絵の大きさ）
const LIM={none:0,slow:15,fast:8,quick:5};   // 時間こうげきの秒数
const MD={none:{n:'時間なし',s:'なし',c:'#5fbf8f'},slow:{n:'ゆっくり',s:'ゆっくり',c:'#4f9fe8'},fast:{n:'ふつう',s:'ふつう',c:'#ff6f4e'},quick:{n:'はやい',s:'はやい',c:'#a35cf0'}};
const LVN={1:'小数の暗算',2:'有効数字（化学基礎）'};

// ---- レベル1で使う計算 ----
// 位を動かす：k＝位がいくつ上がるか
const OPS1=[
  {h:'× 10',k:1,say:'×10 は、位が1つ上がる'},
  {h:'× 100',k:2,say:'×100 は、位が2つ上がる'},
  {h:'× 0.1',k:-1,say:'×0.1 は ÷10 と同じ。位が1つ下がる'},
  {h:'÷ 10',k:-1,say:'÷10 は、位が1つ下がる'},
  {h:'× <span class="fr"><i>1</i><i>10</i></span>',k:-1,say:'×10分の1 は ÷10 と同じ。位が1つ下がる'},
  {h:'× 0.01',k:-2,say:'×0.01 は ÷100 と同じ。位が2つ下がる'},
  {h:'÷ 100',k:-2,say:'÷100 は、位が2つ下がる'}].map(o=>({...o,f:10**o.k}));
// 半分・倍：kind ごとに、もとの数（BS2）・解説の札と技の名前・まちがいの候補（K2）
const BS2={half:[2,4,6,8,10,12,14,16,18,20,24,30,40,50,60,100,3,5,7,1,0.8,1.2,2.4,0.6],
  dbl:[3,4,6,7,8,12,15,25,35,45,0.3,0.4,1.5,2.5,0.25],
  qtr:[4,8,12,16,20,24,40,60,80,100,2,1,6,10],
  five:[2,3,4,6,8,12,14,16,22,24,0.2,0.4,1.2,0.6,3.2],
  one5:[2,4,6,8,10,12,20,30,40,0.4,1.2]};
const K2={
  half:{tag:'半分',sp:'はんぶんこ・ウェーブ！',dx:b=>[b*2,b*5,b*0.05,b]},
  dbl:{tag:'2つ分',sp:'ぶんしん！',dx:b=>[b/2,b*20,b*0.2,b+2]},
  qtr:{tag:'半分の半分',sp:'4つに分けろ！',dx:b=>[b/2,b*25,b*4,b/8]},
  five:{tag:'×10して半分',sp:'10倍して半分！',dx:b=>[b*50,b/2,b*10,b/5]},
  one5:{tag:'1つ分＋半分',sp:'1.5倍アタック！',dx:b=>[b*15,b*0.5,b+0.5,b*2]}};
const OPS2=[
  {h:'× 0.5',f:.5,kind:'half',say:'×0.5 は、半分にすること'},
  {h:'× <span class="fr"><i>1</i><i>2</i></span>',f:.5,kind:'half',say:'×2分の1 は、半分にすること'},
  {h:'÷ 2',f:.5,kind:'half',say:'÷2 は、半分'},
  {h:'× 2',f:2,kind:'dbl',say:'×2 は、同じものが2つ分'},
  {h:'× 0.25',f:.25,kind:'qtr',say:'×0.25 は 4分の1。半分の、さらに半分'},
  {h:'× <span class="fr"><i>1</i><i>4</i></span>',f:.25,kind:'qtr',say:'×4分の1 は、半分の、さらに半分'},
  {h:'÷ 4',f:.25,kind:'qtr',say:'÷4 は、半分の、さらに半分'},
  {h:'× 5',f:5,kind:'five',say:'×5 は、×10 してから半分にすると早い'},
  {h:'× 1.5',f:1.5,kind:'one5',say:'×1.5 は、1つ分と、その半分をたす'}];
// 小数でわる：÷0.1 は ×10
const OPS5=[
  {h:'÷ 0.1',k:1,div:1,say:'÷0.1 は ×10 と同じ。位が1つ上がる',w:(b,a)=>`${b} の中に 0.1 は ${a}こ入る。`},
  {h:'÷ 0.01',k:2,div:1,say:'÷0.01 は ×100 と同じ。位が2つ上がる',w:(b,a)=>`${b} の中に 0.01 は ${a}こ入る。`},
  {h:'÷ <span class="fr"><i>1</i><i>10</i></span>',k:1,div:1,say:'÷10分の1 は ×10 と同じ。位が1つ上がる',w:(b,a)=>`${b} の中に 10分の1 は ${a}こ入る。`}].map(o=>({...o,f:10**o.k}));
const BASES=[2,3,4,5,6,7,8,9,12,15,24,35,48,60,125,0.2,0.3,0.5,1.2,2.4,3.5,4.8,7.5,0.06];
const K6={di:{sp:'ワケワケ・ボルト！'},dd:{sp:'ずらしてブレイク！'},h:{sp:'ぎゃくてん倍返し！'}};

// ---- ステージ ----
const STAGES=[
 {lv:1,no:'ステージ1',title:'位を動かす（×10・×0.1）',tag:'位を動かす',kind:'basic',ops:OPS1,bases:BASES,en:[
  {name:'ケタのび',hp:4,ops:[0,1,0],sc:1},
  {name:'ケタちぢみ',hp:4,ops:[2,3,4,2,5,6],sc:1},
  {name:'ケタくずし大王',hp:6,ops:[0,1,2,3,4,5,6],sc:1.25}]},
 {lv:1,no:'ステージ2',title:'半分・倍（×0.5・×2・×5）',tag:'半分・倍',kind:'basic',ops:OPS2,en:[
  {name:'ハンブンこ',hp:4,ops:[0,1,2,3,0,2],sc:1},
  {name:'ハンハン',hp:4,ops:[4,5,6,7,4,7],sc:1},
  {name:'バイバイ大王',hp:6,ops:[0,1,2,3,4,5,6,7,8,8],sc:1.25}]},
 {lv:1,no:'ステージ3',title:'九九＋小数点（2.4×2）',tag:'九九＋小数点',kind:'t3',tl:1.6,cd:[7,2.5],ops:[],en:[
  {name:'クックマル',hp:4,dd:[[1,0]],sc:1},
  {name:'テンテン',hp:4,dd:[[1,1],[2,0],[1,1]],sc:1},
  {name:'ショウスウ大王',hp:6,dd:[[1,0],[0,1],[1,1],[2,0],[2,1],[1,2]],sc:1.25}]},
 {lv:1,no:'ステージ4',title:'一発で（2.4×2）',tag:'一発で',kind:'t3',one:true,tl:1.2,cd:[6,2],ops:[...OPS1,...OPS2],bases:BASES,en:[
  {name:'イッパツ',hp:4,dd:[[1,0]],sc:1},
  {name:'ニテンテン',hp:4,dd:[[1,1],[2,0],[1,1]],sc:1},
  {name:'パッと大王',hp:7,dd:[[1,0],[0,1],[1,1],[2,0],[2,1],[1,2]],ops:[...Array(16).keys()],sc:1.3}]},
 {lv:1,no:'ステージ5',title:'わり算（÷0.1・÷10）',tag:'わり算',kind:'basic',ops:[...OPS1,...OPS5],bases:BASES,en:[
  {name:'ワリモドシ',hp:4,ops:[7,8,9,7],sc:1},
  {name:'ギャクテン',hp:4,ops:[3,7,6,8,3,7],sc:1},
  {name:'ワリザン大王',hp:6,ops:[...Array(10).keys()],sc:1.25}]},
 {lv:1,no:'ステージ6',title:'割る数を整数に（6÷0.2）',tag:'割る数を整数に',kind:'st6',tl:1.6,cd:[7,2.5],ops:[],en:[
  {name:'ワケワケ',hp:4,k6:['di'],sc:1},
  {name:'ズラシン',hp:5,k6:['dd','dd','h'],sc:1},
  {name:'ワリキリ大王',hp:7,k6:['di','dd','h','dd'],sc:1.3}]},
 {lv:1,no:'ステージ7',title:'パッと？筆算？（仕分け）',tag:'パッと？筆算？',kind:'st7',tl:1.5,cd:[6,2],ops:[],en:[
  {name:'ミキリ',hp:5,k7:['kuku','kuku','shift','half','m22','m22','m31'],sc:1},
  {name:'ダマシ',hp:5,k7:['nice','nice','div','m22','d32','m31'],sc:1},
  {name:'シワケ大王',hp:7,k7:['kuku','shift','half','nice','div','m22','m31','d32','m22'],sc:1.3}]},
 {lv:2,no:'ステージ1',title:'有効数字は何桁？',tag:'有効数字の桁数',kind:'sf',sf:'cnt',tl:2,cd:[7,2.5],ops:[],en:[
  {name:'ゼロカクレ',hp:4,df:0,sc:1},
  {name:'ケタカゾエ',hp:4,df:1,sc:1},
  {name:'ユウコウ大王',hp:6,df:1,sc:1.25}]},
 {lv:2,no:'ステージ2',title:'2桁に丸める（3.456→3.5）',tag:'2桁に丸める',kind:'sf',sf:'r2',tl:2,cd:[7,2.5],ops:[],en:[
  {name:'マルメ',hp:4,df:0,sc:1},
  {name:'ゼロノコシ',hp:4,df:2,sc:1},
  {name:'シシャゴニュウ大王',hp:6,df:1,sc:1.25}]},
 {lv:2,no:'ステージ3',title:'□.□×10ⁿ の形に',tag:'□.□×10ⁿ',kind:'sf',sf:'sci',tl:2,cd:[8,3],ops:[],en:[
  {name:'オオキナ',hp:4,ex:[2,3,4,5,6],sc:1},
  {name:'チイサナ',hp:4,ex:[-3,-4,-5,-6],sc:1},
  {name:'シスウ大王',hp:6,ex:[2,3,4,5,-3,-4,-5,22,23,24,-22,-23],sc:1.25}]},
 {lv:2,no:'ステージ4',title:'化学基礎の計算を2桁に',tag:'化学の計算',kind:'sf',sf:'chem',tl:2.2,cd:[9,3],ops:[],en:[
  {name:'モルモル',hp:4,tp:['m2n','V2n','n2m'],sc:1},
  {name:'アボガドロン',hp:4,tp:['n2N','n2V','m2n'],sc:1},
  {name:'カガクキソ大王',hp:7,tp:['m2n','n2N','n2V','V2n','n2m','c','c'],sc:1.3}]},
 {lv:2,no:'ステージ5',title:'アボガドロ定数（基本）',tag:'アボガドロ定数',kind:'av',sp:'アボガドロ・ブレイク！',tl:2.2,cd:[8,3],ops:[],en:[
  {name:'ツブコロ',hp:4,tp:['nE','nE','NE'],sc:1},
  {name:'カゾエリス',hp:4,tp:['NE','NE','nE'],sc:1},
  {name:'ヒトフクロ大王',hp:6,tp:['nE','NE'],sc:1.25}]},
 {lv:2,no:'ステージ6',title:'アボガドロ定数で計算',tag:'アボガドロ定数',kind:'av',sp:'アボガドロ・ブレイク！',tl:2.5,cd:[10,3.5],ops:[],en:[
  {name:'ツブカゾエ',hp:4,tp:['nN','nN','Nn'],sc:1},
  {name:'モルブクロ',hp:4,tp:['Nn','Nn','nN'],sc:1},
  {name:'アボガドロ大王',hp:7,tp:['nN','Nn'],sc:1.3}]},
 {lv:2,no:'ステージ7',title:'22.4 L で計算',tag:'22.4 L',kind:'av',sp:'タイセキ・ブレイク！',tl:2.5,cd:[10,3.5],ops:[],en:[
  {name:'フワリン',hp:4,tp:['nL','nL','Ln'],sc:1},
  {name:'ヒョウジュン',hp:4,tp:['Ln','Ln','nL'],sc:1},
  {name:'タイセキ大王',hp:7,tp:['nL','Ln'],sc:1.3}]}];
// 敵の絵：e01〜e42（ステージ順に3体ずつ）。大王は必殺技をためる絵（e03c など）もある
STAGES.forEach((g,s)=>g.en.forEach((e,i)=>{e.id='e'+String(s*3+i+1).padStart(2,'0');e.boss=i===2;e.short=e.boss?'大王':e.name}));
const lvOf=i=>STAGES[i].lv;

// ---- 大王の必殺技で出す、少しむずかしい問題（ステージごと。敵の出題の設定を上書きする） ----
const OPSH=[{h:'× 1000',k:3,say:'×1000 は、位が3つ上がる'},{h:'× 0.001',k:-3,say:'×0.001 は ÷1000 と同じ。位が3つ下がる'},{h:'÷ 1000',k:-3,say:'÷1000 は、位が3つ下がる'}].map(o=>({...o,f:10**o.k}));
const HARD=[{oo:OPSH,bd:1},{oo:[OPS2[0],OPS2[2],OPS2[7],OPS2[8],OPS2[8]],bd:1},{dd:[[2,1],[1,2],[2,2]]},{dd:[[2,1],[1,2],[2,2]]},
  {oo:[{h:'÷ 0.001',k:3,div:1,f:1000,say:'÷0.001 は ×1000 と同じ。位が3つ上がる',w:(b,a)=>`${b} の中に 0.001 は ${a}こ入る。`},OPS5[1]],bd:1},
  {k6:['dd'],m2:1},{k7:['nice','nice','d32','m22']},{df:1,n4:1},{df:2},{ex:[22,23,24,-22,-23,5,6,-6],df:2},{tp:['n2N','c','V2n','m2n']},{tp:['nE','NE']},{tp:['nN','Nn']},{tp:['nL','Ln']}];

// ---- 宝物（ステージごとに1つ。時間こうげきごとに集める） ----
const ink='stroke="#1b1f3b" stroke-width="3" stroke-linejoin="round"';
const txt=(y,s,t)=>`<text x="32" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="#1b1f3b" font-family="'M PLUS Rounded 1c',sans-serif">${t}</text>`;
const gear=()=>{let d='';for(let i=0;i<16;i++){const a=Math.PI*2*i/16,r=i%2?17:24;d+=(i?'L':'M')+(32+r*Math.cos(a)).toFixed(1)+' '+(32+r*Math.sin(a)).toFixed(1)}return d+'Z'};
const star5=(cx,cy,R,r)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+Math.PI*i/5,k=i%2?r:R;d+=(i?'L':'M')+(cx+k*Math.cos(a)).toFixed(1)+' '+(cy+k*Math.sin(a)).toFixed(1)}return d+'Z'};
const TR=[
 {n:'位どりのコンパス',d:'小数点は動かない。動くのは数字',g:`<circle cx="32" cy="10" r="4" fill="#ffc83d" ${ink}/><circle cx="32" cy="35" r="23" fill="#ffc83d" ${ink}/><circle cx="32" cy="35" r="16" fill="#fff" ${ink}/><path d="M32 21 L37 35 L27 35Z" fill="#ff5a4e" ${ink}/><path d="M32 49 L37 35 L27 35Z" fill="#8fd0f5" ${ink}/>`},
 {n:'はんぶんこの天びん',d:'×0.5 は半分、×2 は2つ分',g:`<path d="M32 12V50M12 20H52M12 20L6 36M12 20L18 36M52 20L46 36M52 20L58 36" fill="none" ${ink}/><path d="M4 36Q12 46 20 36Z M44 36Q52 46 60 36Z" fill="#ffc83d" ${ink}/><rect x="20" y="50" width="24" height="7" rx="2" fill="#c7782f" ${ink}/><circle cx="32" cy="12" r="4" fill="#ffc83d" ${ink}/>`},
 {n:'九九の巻物',d:'小数点をとれば、九九で出る',g:`<rect x="15" y="14" width="34" height="36" fill="#fff3c4" ${ink}/><rect x="9" y="10" width="9" height="44" rx="4" fill="#c7782f" ${ink}/><rect x="46" y="10" width="9" height="44" rx="4" fill="#c7782f" ${ink}/>${txt(38,13,'九九')}`},
 {n:'一発の矢',d:'九九と小数点を一度に',g:`<path d="M12 52L50 14" fill="none" stroke="#1b1f3b" stroke-width="5" stroke-linecap="round"/><path d="M56 8L38 13L51 26Z" fill="#ff5a4e" ${ink}/><path d="M12 52L6 44L14 42Z M12 52L20 58L22 50Z" fill="#8fd0f5" ${ink}/>`},
 {n:'わり算の鍵',d:'÷0.1 は ×10。割ると大きくなる',g:`<circle cx="19" cy="32" r="12" fill="#ffc83d" ${ink}/><circle cx="19" cy="32" r="4" fill="#fff" ${ink}/><path d="M31 29H58V35H31Z M47 35V44H52V35 M54 35V41H58V35" fill="#ffc83d" ${ink}/>`},
 {n:'ずらしの歯車',d:'両方を同じだけ動かせば、こたえは同じ',g:`<path d="${gear()}" fill="#aeb8c4" ${ink}/><circle cx="32" cy="32" r="7" fill="#fff" ${ink}/>`},
 {n:'見きりのメガネ',d:'パッとか筆算か、見ればわかる',g:`<path d="M9 30L4 22M55 30L60 22M30 31Q32 27 34 31" fill="none" ${ink}/><circle cx="20" cy="34" r="11" fill="#cdeeff" ${ink}/><circle cx="44" cy="34" r="11" fill="#cdeeff" ${ink}/><path d="M15 30Q18 27 21 29M39 30Q42 27 45 29" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`},
 {n:'有効数字のものさし',d:'左の0は数えない',g:`<g transform="rotate(-20 32 32)"><rect x="4" y="24" width="56" height="17" rx="3" fill="#ffc83d" ${ink}/><path d="M12 24v7M20 24v5M28 24v7M36 24v5M44 24v7M52 24v5" stroke="#1b1f3b" stroke-width="2.5"/></g>`},
 {n:'まるめの指輪',d:'3桁目で四捨五入。最後の0も残す',g:`<circle cx="32" cy="40" r="15" fill="none" stroke="#1b1f3b" stroke-width="10"/><circle cx="32" cy="40" r="15" fill="none" stroke="#ffc83d" stroke-width="5"/><path d="M23 20L32 9L41 20L32 29Z" fill="#ff5a4e" ${ink}/>`},
 {n:'指数の星',d:'□.□×10ⁿ。小さい数は指数がマイナス',g:`<path d="${star5(32,32,27,12)}" fill="#ffc83d" ${ink}/>${txt(39,12,'10ⁿ')}`},
 {n:'モルの結晶',d:'計算の結果も、有効数字2桁で',g:`<path d="M32 5L49 23L41 59H23L15 23Z" fill="#c77dff" ${ink}/><path d="M15 23H49M32 5L27 23L23 59M32 5L37 23L41 59" fill="none" stroke="#1b1f3b" stroke-width="2"/><path d="M24 15L20 21" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`},
 {n:'アボガドロのコイン',d:'1 mol は 6.0×10²³ 個。2 mol なら2倍',g:`<circle cx="32" cy="32" r="24" fill="#ffc83d" ${ink}/><circle cx="32" cy="32" r="17" fill="none" stroke="#c98a10" stroke-width="3"/>${txt(37,13,'6.0')}`},
 {n:'アボガドロの宝袋',d:'1 mol は 6.0×10²³ 個。指数は足し引き',g:`<path d="M22 14H42L37 22Q56 34 52 48Q48 58 32 58Q16 58 12 48Q8 34 27 22Z" fill="#c9a66b" ${ink}/><path d="M24 22H40" stroke="#ff5a4e" stroke-width="4" stroke-linecap="round"/>${txt(46,12,'6.0')}`},
 {n:'22.4 L の風船',d:'気体 1 mol は 22.4 L（標準状態）',g:`<path d="M32 46Q40 52 34 60" fill="none" stroke="#1b1f3b" stroke-width="2.5"/><ellipse cx="32" cy="26" rx="19" ry="21" fill="#8fd0f5" ${ink}/><path d="M29 46H35L32 50Z" fill="#8fd0f5" ${ink}/><path d="M21 17Q24 11 29 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${txt(31,11,'22.4')}`}];
const trSvg=(i,glow,m)=>(m?`<circle cx="32" cy="32" r="31" fill="${MD[m].c}" opacity=".28"/>`:'')+(glow?'<circle cx="32" cy="32" r="27" fill="#ffc83d" opacity=".55"/>':'')+(TR[i]?TR[i].g:'');
// 宝箱の色（星の数ごと）：本体・影・ふた・金具
const CHP={1:['#c7782f','#a35f22','#d98a3a','#ffc83d'],2:['#aeb8c4','#7d8896','#d3dbe4','#ffffff'],3:['#f2b632','#c98a10','#ffd85a','#fff6c8']};
// 星：クリア、HPを減らさずにクリア、目標タイム以内
const STR=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const tgtOf=i=>{const g=STAGES[i],hp=g.en.reduce((a,e)=>a+e.hp,0),c=(g.cd||[4])[0];return Math.ceil((hp*(c+3.5)+5)/10)*10};
const starsOf=(i,m)=>(rec.sm&&rec.sm[m]&&rec.sm[m][i])||0;
