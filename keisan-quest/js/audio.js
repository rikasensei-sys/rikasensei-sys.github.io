// 効果音（sfx/*.mp3。読みこめないときは合成音）とBGM（bgm/*.mp4）
let AC=null,snd=rec.snd!==false,bgmOn=rec.bgm!==false,bgK=null,bgHold=false;
const BGA={};
const ac=()=>{try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();setTimeout(sfxLoad)}if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC};
function tone(f,d,o={}){
  const c=snd&&ac();if(!c)return;const t=c.currentTime+(o.at||0),g=c.createGain(),v=o.v||.18;
  const os=c.createOscillator();os.type=o.w||'square';os.frequency.setValueAtTime(f,t);
  if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  os.connect(g).connect(c.destination);os.start(t);os.stop(t+d+.02);
}
function noise(d,o={}){
  const c=snd&&ac();if(!c)return;const t=c.currentTime+(o.at||0),n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=o.f||1200;g.gain.value=o.v||.35;
  s.connect(f).connect(g).connect(c.destination);s.start(t);
}
// 合成音（音のファイルがまだ読めていないときの代わり）
const SYN={
  tap:()=>tone(880,.05,{w:'triangle',v:.12}),
  shoot:up=>tone(up?300:900,.28,{w:'sawtooth',to:up?1200:250,v:.1}),
  hit:()=>{noise(.15,{f:900});tone(140,.15,{w:'square',to:60,v:.15})},
  ok:()=>{tone(1047,.1,{w:'triangle'});tone(1319,.18,{w:'triangle',at:.09})},
  crit:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.12,{w:'square',at:i*.06,v:.12})),
  ng:()=>{tone(330,.16,{w:'sawtooth',v:.12});tone(247,.26,{w:'sawtooth',at:.15,v:.12})},
  hurt:()=>{noise(.25,{f:500,v:.45});tone(110,.25,{w:'square',to:55,v:.12})},
  down:()=>{tone(700,.5,{w:'square',to:90,v:.1});[523,659,784].forEach((f,i)=>tone(f,.14,{w:'triangle',at:.5+i*.1}))},
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i===5?.5:.14,{w:'square',at:i*.13,v:.12})),
  charge:()=>{tone(170,1.1,{w:'sawtooth',to:760,v:.07});tone(230,1.1,{w:'square',to:980,v:.035,at:.06})},
  boom:()=>{noise(.7,{f:420,v:.6});tone(90,.7,{w:'square',to:40,v:.18});[660,440,330].forEach((f,i)=>tone(f,.18,{w:'sawtooth',at:.12+i*.12,v:.1}))},
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.3,{w:'triangle',at:i*.22,v:.16}))
};
// 音のファイルごとの音量（そろえるための倍率）
const SG={appear:0.99,boom:1.12,cast_down:0.86,cast_up:0.86,charge:0.97,chest:1.16,crit:1.2,down:0.87,guard:1.2,hit:1.07,hurt:1.2,lose:0.67,ng:1.02,ok:1.0,star:0.79,step:0.77,tap:1.2,walk:1.2,win:1.15},SB={};
let sfxLd=0;
function sfxLoad(){if(sfxLd||!AC)return;sfxLd=1;Object.keys(SG).forEach(k=>fetch('sfx/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(d=>{SB[k]=d}).catch(()=>{}))}
function sp(k,at,fb){const c=snd&&ac();if(!c)return;sfxLoad();const b=SB[k];if(!b){if(fb)fb();return}
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=.75*SG[k];s.connect(g).connect(c.destination);s.start(c.currentTime+(at||0))}
const SFX={shoot:up=>sp(up?'cast_up':'cast_down',0,()=>SYN.shoot(up)),step:()=>sp('step',0,SYN.ok),appear:()=>sp('appear'),walk:()=>sp('walk'),guard:()=>sp('guard'),
  chest:at=>sp('chest',at),star:at=>sp('star',at),win:at=>sp('win',at,SYN.win)};
['tap','hit','ok','crit','ng','hurt','down','charge','boom','lose'].forEach(k=>SFX[k]=()=>sp(k,0,SYN[k]));

// BGM：title（最初の画面・クリア）、battle、boss
function bgEl(k){
  let a=BGA[k];if(a)return a;
  a=BGA[k]=new Audio('bgm/'+k+'.mp4');a.loop=true;a.preload='auto';a.volume=.32;
  try{const c=ac();if(c){const g=c.createGain();g.gain.value=.32;c.createMediaElementSource(a).connect(g).connect(c.destination);a.volume=1}}catch(e){a.volume=.32}
  return a;
}
function bgm(k){
  if(k!==undefined&&k!==bgK){if(k&&BGA[k])BGA[k].currentTime=0;bgK=k}
  const go=bgmOn&&bgK&&!bgHold&&!document.hidden;
  for(const n in BGA)if(!go||n!==bgK)BGA[n].pause();
  if(!go)return;ac();const a=bgEl(bgK);const pr=a.play();if(pr)pr.catch(()=>{});
}
