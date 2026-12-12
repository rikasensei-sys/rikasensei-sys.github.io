// 戦いの場面：キャラ・敵・HP・技の演出・道のり。絵は img/*.webp
// 場面の SVG は横800×縦260。地面は y=232。仲間は x=100（ミオ）・178（レオ）・256（ノノ）、敵は x=610
const ipath=k=>'img/'+k+'.webp';
// 先に読みこんでおく絵：仲間（ふだん・こうげき・ダメージ）と敵（大王はためる絵も）
const HEROES=['hero1','hero2','hero3','hero1a','hero2a','hero1d','hero2d','hero3d'];
[...HEROES,...STAGES.flatMap(g=>g.en.flatMap(e=>e.boss?[e.id,e.id+'c']:[e.id]))].forEach(k=>{const i=new Image();i.src=ipath(k)});

const heart=on=>`<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z" fill="${on?'#ff5a4e':'#9aa0b5'}" stroke="#1b1f3b" stroke-width="2"/></svg>`;
const hearts=()=>{$('#hearts').innerHTML=Array.from({length:5},(_,i)=>heart(i<S.hp)).join('')};
const ebar=()=>{$('#eh').style.width=(S.ehp/EN[S.ei].hp*100)+'%'};

// 仲間：n＝1 レオ（剣）、2 ミオ（魔法）、3 ノノ（盾）。顔の大きさがそろうように1人ずつ高さを変える
// こうげきの絵（a）はレオとミオだけ。ダメージの絵（d）は3人とも
function hero(n,x,delay){
  const k='hero'+n,H={1:113,2:120,3:108}[n];
  const im=(s,c)=>`<image class="${c}" href="${ipath(s)}" x="-75" y="${2-H}" width="150" height="${H}" preserveAspectRatio="xMidYMax meet"/>`;
  const atk=n<3;
  return `<g transform="translate(${x},232)" id="h${n}"><g class="hm"><ellipse rx="26" ry="5" fill="rgba(0,0,0,.2)"/><g class="hb" style="animation-delay:${delay}s">${im(k,'hn'+(atk?' an':''))}${im(k+'d','hd')}${atk?im(k+'a','ha'):''}</g></g></g>`;
}
const drawParty=()=>{$('#party').innerHTML=hero(2,100,.6)+hero(1,178,.3)+hero(3,256,0)};

// 敵：大王は必殺技をためるとき絵が変わる（fc）。ふつうの敵は赤いオーラ
function foe(e){
  const im=(s,c)=>`<image class="${c}" href="${ipath(s)}" x="-80" y="-158" width="160" height="160" preserveAspectRatio="xMidYMax meet"/>`;
  return `<g transform="translate(610,232) scale(${e.sc})"><g class="eb in" id="eb">
    <ellipse rx="60" ry="8" fill="rgba(0,0,0,.2)"/><g class="aura">${e.boss?'':'<ellipse cx="0" cy="-70" rx="86" ry="84" fill="#ff3b6b"/>'}${[-60,-30,0,30,60,-45,45].map((x,i)=>`<circle class="spk" cx="${x}" cy="${-10-(i%3)*25}" r="${4+i%3}" fill="#ffd1e0" style="animation-delay:${(i*.16).toFixed(2)}s"/>`).join('')}</g>
    ${e.boss?im(e.id,'fn')+im(e.id+'c','fc'):im(e.id,'')}</g></g>`;
}

// 道のり：スタート・敵3体・宝箱。マーカーがいまの場所
function road(){
  $('#track').innerHTML=['スタート',...EN.map(e=>e.short),'宝箱'].map((n,i)=>`<div class="node${i===4?' chest':''}${i>0&&i<=S.ei?' done':''}" style="left:${i*25}%"><i></i><span>${n}</span></div>`).join('')+
  `<svg id="mk" viewBox="-20 -20 40 40" style="left:0%"><circle r="16" fill="#ffd8b5" stroke="#1b1f3b" stroke-width="3"/><path d="M-15 -4 A16 16 0 0 1 17 -4 Z" fill="#c9d3e0" stroke="#1b1f3b" stroke-width="3"/><circle cx="7" cy="2" r="2.5" fill="#1b1f3b"/></svg>`;
}
const moveMk=i=>{const m=$('#mk');if(m)m.style.left=(i*25)+'%'};

// 敵のせりふ（k：in・bin・atk・big・brk・down・chg）。stay なら消えずに残る（必殺技をためている間）
function shout(k,stay){
  const g=$('#say');if(!g)return;const e=EN[S.ei],bs=e&&e.boss&&STORY.BSAY[e.name],t=bs&&bs[k]||pick(STORY.SAY[k]),w=t.length*19+34,x1=528,x0=x1-w,y0=60,h=42,bc=stay?'#a3134f':'#fff',tc=stay?'#fff':'#1b1f3b';
  g.innerHTML=`<g class="${stay?'stay':''}"><path d="M${x0+12} ${y0} H${x1-12} Q${x1} ${y0} ${x1} ${y0+12} V${y0+h-12} Q${x1} ${y0+h} ${x1-12} ${y0+h} H${x1-14} L${x1+12} ${y0+h+18} L${x1-34} ${y0+h} H${x0+12} Q${x0} ${y0+h} ${x0} ${y0+h-12} V${y0+12} Q${x0} ${y0} ${x0+12} ${y0}Z" fill="${bc}" stroke="#1b1f3b" stroke-width="3" stroke-linejoin="round"/><text x="${(x0+x1)/2}" y="${y0+29}" text-anchor="middle" font-family="'M PLUS Rounded 1c',sans-serif" font-weight="800" font-size="20" fill="${tc}">${t}</text></g>`;
}
const hush=()=>{const g=$('#say');if(g)g.innerHTML=''};
// 場面のまん中に出る大きな文字（技の名前など）。画面の幅に入りきらないときだけ小さくする
function pop(txt,crit){const p=$('#pop'),c=crit?' crit':'';p.textContent=txt;p.style.fontSize='';p.className='pop'+c;
  const W=p.parentNode.clientWidth*.94,w=p.scrollWidth;if(w>W)p.style.fontSize=(parseFloat(getComputedStyle(p).fontSize)*W/w).toFixed(1)+'px';
  void p.offsetWidth;p.className='pop on'+c}

// 大王が必殺技をためている
function charge(on){
  $('#scene').classList.toggle('charging',on);$('.qc').classList.toggle('charging',on);$('#foe').classList.toggle('chg',on);
  if(on){SFX.charge();shout('chg',1)}
  else if($('#say .stay'))hush();
}
// 敵が出てくる（hp：保存から再開したときの敵のHP）
function spawn(hp){
  const e=EN[S.ei];S.ehp=hp>0?Math.min(hp,e.hp):e.hp;$('#en').textContent=e.name;ebar();
  S.spd=0;S.bigN=0;S.charge=e.boss&&S.ehp===1;charge(false);
  $('#foe').innerHTML=foe(e);moveMk(S.ei+1);bgm(e.boss?'boss':'battle');
  if(S.run){SFX.appear();setTimeout(()=>{if(S.run&&!$('#say .stay'))shout(e.boss?'bin':'in')},350)}
}

// ---- 技の演出 ----
const star=(cx,cy,r1,r2,n)=>Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n-Math.PI/2,r=i%2?r2:r1*(.85+.3*((i*7)%5)/4);return `${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)}`}).join(' ');
// kind：slash（レオ）、fire・ice（ミオの魔法）、gold（必殺技をやぶった）、claw（敵のこうげき）
function hitFx(kind,big){
  const C={slash:['#fff3a0','#ffffff'],fire:['#ffb03b','#ff5a2e'],ice:['#9fe8ff','#4fb0ea'],gold:['#ffe066','#ffb000'],claw:['#ff6b6b','#ff2e4d']}[kind];
  const onFoe=kind!=='claw',cx=onFoe?608:262,cy=onFoe?140:165,k=big?1.35:1;
  $('#hitbg').innerHTML=`<polygon class="bst" points="${star(cx,cy,130*k,62*k,12)}" fill="${C[0]}" opacity=".9"/><polygon class="bst" style="animation-delay:.04s" points="${star(cx,cy,80*k,40*k,9)}" fill="${C[1]}" opacity=".55"/>`;
  if(kind==='slash')return `<g class="slx fxo">${[0,22,44].map(d=>`<path d="M${548+d} ${72+d*.2} L${668+d*.4} ${196-d*.1}" stroke="#1b1f3b" stroke-width="15" stroke-linecap="round"/><path d="M${548+d} ${72+d*.2} L${668+d*.4} ${196-d*.1}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`).join('')}</g><text class="ono" x="${cx+70}" y="62" fill="#ffe066" text-anchor="middle">ビシッ！</text>`;
  if(kind==='claw')return `<g class="slx fxo" transform="translate(84 0)">${[0,20,40].map(d=>`<path d="M${130+d} ${95} Q${150+d} ${150} ${210+d} ${190}" fill="none" stroke="#1b1f3b" stroke-width="13" stroke-linecap="round"/><path d="M${130+d} ${95} Q${150+d} ${150} ${210+d} ${190}" fill="none" stroke="#ff3b4e" stroke-width="6" stroke-linecap="round"/>`).join('')}</g><text class="ono" x="${cx}" y="70" fill="#ff8a8a" text-anchor="middle">${big?'ドゴォン！':'ガッ！'}</text>`;
  return `<g class="fxo"><polygon class="bst" points="${star(cx,cy-6,70*k,30*k,10)}" fill="${C[1]}" stroke="#1b1f3b" stroke-width="3"/><polygon class="bst" points="${star(cx,cy-6,40*k,18*k,8)}" fill="#fff"/></g><text class="ono" x="${cx+70}" y="62" fill="${C[0]}" text-anchor="middle">ドカン！</text>`;
}
// クリティカル：レオが走って切りかかる
function melee(hit){
  const h=$('#h1'),m=h.querySelector('.hm');h.classList.add('atk');
  const a=m.animate([{transform:'translate(0,0)'},{transform:'translate(296px,-14px)',offset:.45},{transform:'translate(304px,0)',offset:.6},{transform:'translate(304px,0)',offset:.75},{transform:'translate(0,0)'}],{duration:760,easing:'ease-in-out'});
  setTimeout(hit,330);a.onfinish=()=>h.classList.remove('atk');
}
// 正解したときのこうげき。ふつうはミオが前に出て魔法、クリティカルはレオ。done は当たったとき
function spell(up,crit,done){
  const bl=$('#bolt'),q=S.q;bl.setAttribute('fill',crit?'#ffc83d':up?'#ff8a3d':'#5ec8ff');bl.setAttribute('r',crit?20:14);bl.style.display='none';
  if(!crit)SFX.shoot(up);const bb=q.boss;if(bb){q.boss=0;charge(false);SFX.guard();shout('brk')}
  pop(bb?'必殺技をやぶった！':crit?'クリティカル！\n'+pick(['いなずま斬り！','ひらめき斬り！','パッと一閃！']):q.sp||'こうげき！',crit);
  const fin=()=>{bl.style.display='none';SFX.hit();if(crit)SFX.crit();const eb=$('#eb');if(eb){eb.classList.remove('in','lunge');replay(eb,'hit')}
    $('#fx').innerHTML=hitFx(crit?'slash':bb?'gold':up?'fire':'ice',bb)+`<text class="dmg" x="640" y="110" text-anchor="middle">${S.pro?0:crit?2:1}</text>`;done()};
  if(crit){melee(fin);return}
  // ミオを前に描いて（ノノのうしろに隠れないように）、魔法のポーズで前に出る
  const h2=$('#h2'),pt=h2.parentNode,mg=h2.querySelector('.hm');pt.appendChild(h2);h2.classList.add('atk');clearTimeout(S.mt);S.mt=setTimeout(()=>{h2.classList.remove('atk');pt.insertBefore(h2,pt.firstChild)},1150);
  bl.setAttribute('cx',318);
  mg.animate([{transform:'translate(0,0)'},{transform:'translate(206px,-8px)',offset:.2},{transform:'translate(210px,0)',offset:.26},{transform:'translate(210px,0)',offset:.72},{transform:'translate(0,0)'}],{duration:1150,easing:'ease-in-out'});
  setTimeout(()=>{bl.style.display='';const an=bl.animate([{transform:'translate(0px,0px)'},{transform:'translate(282px,-6px)'}],{duration:300,easing:'ease-in'});an.onfinish=fin},260);
}
// 完璧パリィ：ノノが盾でふせぐ（20%）。big＝大王の必殺技を見切った（2回目以降の必殺技だけ。次の問題でまた必殺技が来る）
function guard(big){
  S.grd=1;SFX.guard();setTimeout(()=>SFX.crit(),120);
  if(big){S.q.boss=0;S.spd=0;S.charge=1;charge(false);pop('見切った！',true);shout('brk')}
  else{pop('完璧パリィ！',true);shout('atk')}
  const eb=$('#eb');if(eb){eb.classList.remove('in','hit');replay(eb,'lunge');setTimeout(()=>{eb.classList.remove('lunge');replay(eb,'hit')},300)}
  $('#h3 .hm').animate([{transform:'translate(0,0)'},{transform:'translate(34px,-10px)',offset:.25},{transform:'translate(38px,0)',offset:.35},{transform:'translate(30px,0)',offset:.75},{transform:'translate(0,0)'}],{duration:800,easing:'ease-out'});
  $('#hitbg').innerHTML=`<polygon class="bst" points="${star(318,160,120,58,12)}" fill="#bfeaff" opacity=".9"/><polygon class="bst" style="animation-delay:.04s" points="${star(318,160,74,36,9)}" fill="#ffffff" opacity=".6"/>`;
  $('#fx').innerHTML=`<g class="fxo"><g transform="translate(318 168)"><g class="shd"><path d="M-30 -40H30V-4Q30 28 0 44Q-30 28 -30 -4Z" fill="#ffc83d" stroke="#1b1f3b" stroke-width="5" stroke-linejoin="round"/><path d="M-19 -29H19V-5Q19 17 0 30Q-19 17 -19 -5Z" fill="#ffe58a"/><path d="M0 -29V30M-19 -8H19" stroke="#c98a10" stroke-width="5"/><path d="M-22 -32L-12 -32" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></g></g><text class="ono" x="330" y="70" fill="#ffe066" text-anchor="middle">ノーダメージ！</text>`;
}
// 敵のこうげき（まちがい・時間切れ）。大王の必殺技は3ダメージ
function hurt(){
  S.grd=0;
  const big=S.q&&S.q.boss;if(big)S.bigN=(S.bigN||0)+1;
  if((!big||S.bigN>=2)&&Math.random()<.2)return guard(big);
  S.hp=Math.max(0,S.hp-(big?3:1));hearts();
  if(big){S.q.boss=0;S.spd=0;S.charge=1;charge(false);SFX.boom();pop(`${EN[S.ei].name}の必殺技！\n3ダメージ`,true);shout('big');replay($('#app'),'shake');replay($('#scene'),'boom')}
  else{SFX.hurt();shout('atk')}
  const eb=$('#eb');if(eb){eb.classList.remove('in','hit');replay(eb,'lunge')}
  const p=$('#party');replay(p,'ouch');clearTimeout(S.ot);S.ot=setTimeout(()=>p.classList.remove('ouch'),650);$('#fx').innerHTML=hitFx('claw',big);
}
