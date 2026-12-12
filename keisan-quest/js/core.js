// パッと計算クエスト ver4：共通の道具・記録・画面の大きさ
// ファイルの分け方（読みこむ順）
//   story.js   会話の中身（データだけ）
//   core.js    共通の道具・記録・画面の大きさ（このファイル）
//   audio.js   効果音とBGM
//   data.js    ステージ・敵・宝物
//   q-lv1.js   レベル1の問題（作り方・出し方・解説）
//   q-lv2.js   レベル2の問題
//   battle.js  戦いの場面（キャラ・敵・技の演出・道のり）
//   talk.js    旅の会話と会話集
//   quiz.js    問題の出し方と解説の共通部分
//   game.js    ゲームの流れ（出題・答え・勝ち負け・中断と保存）
//   screens.js 最初の画面・クリア画面・ボタンの受けつけ・起動

// ---- 小さな道具 ----
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const fmt=x=>String(+(+x).toFixed(8));          // 0.30000000004 のような誤差を消した文字
const dec=s=>(s.split('.')[1]||'').length;       // 小数点より右の桁数
const pick=a=>a[Math.random()*a.length|0];
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const rI=(a,b)=>a+(Math.random()*(b-a+1)|0);    // a以上b以下の整数
const replay=(el,c)=>{el.classList.remove(c);void el.getBoundingClientRect();el.classList.add(c)};  // アニメーションをもう一度

// ---- 記録（この端末のこのブラウザだけ） ----
const KEY={rec:'patto-quest-v4',story:'patto-quest-v4-story',save:'patto-quest-v4-save'};
const load=k=>{try{const r=JSON.parse(localStorage.getItem(k));return r&&typeof r==='object'?r:null}catch(e){return null}};
const store=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
// rec の中身：snd・bgm（音のON/OFF）、exk（正解の解説を出すか）、seen（一度でも冒険したか）
//   sm[時間こうげき][ステージ]＝星の数、bs[ステージ]＝自己ベスト秒、tt[ステージ]＝最近の正解タイム（クリティカルの基準）
let rec=load(KEY.rec)||{};
const save=()=>store(KEY.rec,rec);

// ---- 画面の大きさ（CSS は html[data-size] を見る。判定はここだけ） ----
//   phone：スマホ（幅600以下）
//   lap  ：生徒のノートPC（ExpertBook 1366×768）くらいの、横長で高さが低い画面
//   wide ：横長の大きい画面（iPad 横・PC）
//   tab  ：それ以外（iPad 縦など）
const SIZES=[['phone','(max-width:600px)'],['lap','(min-width:900px) and (max-height:760px) and (orientation:landscape)'],['wide','(min-width:900px) and (orientation:landscape)']];
const sizeNow=()=>(SIZES.find(([,m])=>matchMedia(m).matches)||['tab'])[0];
const setSize=()=>{document.documentElement.dataset.size=sizeNow()};
setSize();addEventListener('resize',setSize);
const isLap=()=>document.documentElement.dataset.size==='lap';

// ---- 問題の型の登録先（q-lv1.js・q-lv2.js が足していく） ----
// GEN[ステージの kind]＝問題を作る関数、QT[問題の ty]＝{render：出す、explain：解説}
const GEN={},QT={};
