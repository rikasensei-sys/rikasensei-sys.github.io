// 問題の出し方と解説の共通部分（問題の型ごとの中身は q-lv1.js・q-lv2.js）
// 答えを入れる枠
const SL=t=>`<span class="qm">${t||'?'}</span>`;
// 問題を出す。o：tag（札）、steps と cur（2段の問題の進み）、ask（吹き出し）、pre（式の上の小さな文）、big（式）、ctx（式の下の文）、sub（選択肢の下の説明）
function view(o){
  const q=S.q;$('#tag').textContent=o.tag||stg().tag;
  $('#steps').innerHTML=o.steps?o.steps.map((x,i)=>`<span class="${i<o.cur?'dn':i===o.cur?'now':''}">${i<o.cur?'✓':i+1} ${x}</span>`).join(''):'';
  const a=$('#ask');a.className='ask'+(q.boss?' sp':'');void a.offsetWidth;a.innerHTML=(q.boss?'<span class="spx">必殺技が来る！ まちがえると3ダメージ</span>':'')+(o.ask||'');a.hidden=!o.ask&&!q.boss;
  const pr=$('#pre');pr.innerHTML=o.pre||'';pr.hidden=!o.pre;
  $('#q').innerHTML=o.big;$('#q').scrollLeft=0;
  const c=$('#stp');c.hidden=false;c.innerHTML=o.ctx||'';
  const ch=$('#ch');ch.className='ch'+(q.opts.length===2?' two':'');
  ch.innerHTML=q.opts.map((v,i)=>`<button data-i="${i}"><span class="k">${i+1}</span>${v}${o.sub?`<em>${o.sub[i]}</em>`:''}</button>`).join('');
}
// 式が長くて枠からはみ出すときに、文字を小さくする（レベル2の計算の式）
function fitQ(){const el=$('#q'),sp=el.firstElementChild;if(!sp)return;let f=parseFloat(sp.style.fontSize)||1;while(el.scrollWidth>el.clientWidth+1&&f>.4){f-=.05;sp.style.fontSize=f+'em'}}

// 答えたすぐあと：？の枠に選んだ答えを入れ（正解は緑、まちがいは赤の取り消し線）、吹き出しで結果を見せる
function mark(ok,v,t){
  const qm=$('#q .qm');if(qm){qm.className='ans'+(ok?'':' bad');qm.textContent=v}
  const a=$('#ask');a.hidden=false;a.className='ask '+(ok?'good':'bad');a.textContent=ok?`正解！ ${t.toFixed(1)}秒`:'ざんねん…';
}
// 解説の見出し。wrong：まちがえたときの文（ないときは「○○ ではなく、こたえは △△」）
const exHead=(ok,v,t,crit,wrong)=>ok?`<b class="g">正解！ ${t.toFixed(1)}秒${crit?'　クリティカル':''}</b>`:`<b class="r">${wrong||`ざんねん。${v} ではなく、こたえは ${S.q.as}`}</b>`;
// 解説を出す（下からせり上がる）。q：答えを入れた式、head・tag：見出し、body：中身、fit：式を枠に合わせて小さくする
function exShow({q,head,tag,body,ok,crit,fit}){
  $('#q').innerHTML=q;$('#ct').textContent='';
  $('#ex').innerHTML=`<div class="exh"><div class="exm">${head}${tag||''}</div></div>${body}<div class="exf"><button class="btn" id="nx">つぎへ</button></div>`;
  $('#quiz').classList.add('exon');if(fit)fitQ();
  $('#pre').hidden=true;$('#steps').innerHTML='';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#stp').hidden=true;const g=$('#ex .pv,#ex .bm,#ex .s3');if(g)g.classList.add('go')}));  // 図を動かしはじめる
  const nx=$('#nx');nx.focus({preventScroll:true});
  // 正解のときの解説（「正解の解説 ON」のときだけ）は、数秒で自動で次へ。ボタンが少しずつ色づく
  if(ok){const d=crit?4000:5000;nx.style.setProperty('--d',d+'ms');nx.classList.add('auto');S.auto=setTimeout(next,d)}
}
const explain=(ok,v,t,crit)=>QT[S.q.ty].explain(ok,v,t,crit);
