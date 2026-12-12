// 記録のひきつぎコード。ver4 は ver3 のコード（PQ3）も読める（記録の形が同じため）
const XPRE='PQ4',XOK=['PQ4','PQ3'],XAFTER=()=>{rec.pro=1};   // 読みこんだらプロローグは見たことにする
// 記録（星・タイム・宝物＝rec）と会話集（sy）を1行の文字にする。ブラウザの履歴を消したあとや別の端末で読みこむと元にもどる
// 形：「PQ3Z-…」＝ver3、「PQ4Z-…」＝ver4。Z は中身を縮めたもの、J は縮められないブラウザで作ったもの
const XKEEP=['snd','bgm','exk'];   // 効果音・BGM・正解の解説は、読みこんでもその端末の設定のまま
const b64=b=>{let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const zpipe=async(b,T)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
async function xPack(){
  const r={...rec};XKEEP.forEach(k=>delete r[k]);
  let b=new TextEncoder().encode(JSON.stringify({t:Date.now(),r,s:sy})),z='J';
  if(window.CompressionStream){try{b=await zpipe(b,CompressionStream);z='Z'}catch(e){}}
  return XPRE+z+'-'+b64(b);
}
async function xUnpack(code){
  const m=String(code).replace(/\s+/g,'').match(/^(PQ\d)([ZJ])-([A-Za-z0-9_-]+)$/);
  if(!m)throw 'コードの形がちがいます。全部コピーできているか確かめてね';
  if(!XOK.includes(m[1]))throw 'ほかのバージョンのコードです（'+m[1]+'）';
  let b=unb64(m[3]);
  if(m[2]==='Z'){if(!window.DecompressionStream)throw 'このブラウザでは読みこめません';b=await zpipe(b,DecompressionStream)}
  const o=JSON.parse(new TextDecoder().decode(b));
  if(!o||typeof o.r!=='object'||!o.s||typeof o.s.c!=='object')throw 'コードがこわれています';
  return o;
}
const xStars=r=>{let n=0;for(const m in r.sm||{})for(const i in r.sm[m])n+=r.sm[m][i]|0;return n};
let xMode='',xData=null,xArm=0;
function xShow(mode){
  xMode=mode;xData=null;xArm=0;const t=$('#xTxt'),g=$('#xGo');$('#xBox').hidden=false;$('#xMsg').textContent='';g.classList.remove('arm');
  if(mode==='out'){t.readOnly=true;t.value='作っています…';g.textContent='コピー';
    xPack().then(c=>{t.value=c;t.select();$('#xMsg').textContent='このコードを、メモアプリなどに貼って残しておこう（'+c.length+'文字）'}).catch(()=>{t.value='';$('#xMsg').textContent='コードを作れませんでした'})}
  else{t.readOnly=false;t.value='';t.placeholder='ここにコードを貼りつける';g.textContent='読みこむ';t.focus()}
}
async function xGo(){
  const t=$('#xTxt'),g=$('#xGo'),msg=$('#xMsg');
  if(xMode==='out'){
    t.select();let ok=false;
    try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(e2){}}
    msg.textContent=ok?'コピーした！ メモアプリなどに貼っておこう':'コピーできなかったので、文字を全部選んでコピーしてね';return;
  }
  if(!xArm){
    try{xData=await xUnpack(t.value)}catch(e){msg.textContent=typeof e==='string'?e:'コードを読みこめませんでした。最後まで全部コピーできているか確かめてね';return}
    const d=new Date(xData.t||0);xArm=1;g.classList.add('arm');g.textContent='もう一度押すと読みこみます';
    msg.textContent=`${d.getMonth()+1}月${d.getDate()}日に作ったコード（星 ${xStars(xData.r)}個）。いまの記録はこのコードの記録に置きかわります`;return;
  }
  const keep={};XKEEP.forEach(k=>{if(k in rec)keep[k]=rec[k]});
  rec={...xData.r,...keep};XAFTER();save();sy={c:xData.s.c||{},last:xData.s.last||{}};sySave();
  xArm=0;g.classList.remove('arm');g.textContent='読みこむ';t.value='';
  msg.textContent=`読みこんだ！ 星 ${xStars(rec)}個の記録にもどったよ`;SFX.win&&SFX.win();logView();
}
$('#xMake').addEventListener('click',()=>{SFX.tap();xShow('out')});
$('#xIn').addEventListener('click',()=>{SFX.tap();xShow('in')});
$('#xGo').addEventListener('click',xGo);
$('#xTxt').addEventListener('input',()=>{if(xArm){xArm=0;$('#xGo').classList.remove('arm');$('#xGo').textContent='読みこむ'}});
// プロローグの入口から：コードがある人は、プロローグをとばして読みこみの画面へ
$('#proCode').addEventListener('click',()=>{$('#ovPro').classList.remove('on');proEnd();$('#lgOpen').click();xShow('in');$('#xBox').scrollIntoView({block:'center'})});
// 最初の画面の「セーブ」：会話集を開いて、記録のひきつぎのところへ
$('#xOpen').addEventListener('click',()=>{$('#lgOpen').click();const x=$('.xfer');requestAnimationFrame(()=>{x.scrollIntoView({block:'start',behavior:'smooth'});x.classList.remove('flash');void x.offsetWidth;x.classList.add('flash')})});
