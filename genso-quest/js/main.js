// パッと元素クエスト ver3　はじまり（タイトル → 拠点）と、テスト用の窓口
(() => {
const { $ } = PG.U, { sfx, bgm, ac } = PG.snd, S = PG.S;
S.load();
$('#t-start').onclick = () => {
  ac(); sfx('tap'); $('#title').classList.remove('on'); $('#hub').classList.add('on'); bgm('hub'); PG.Hub.draw();
  if (S.set.first) { S.set.first = false; S.save(); setTimeout(PG.Hub.first, 300); }
};
// 別の端末から：セーブコードを読みこんでから拠点へ
$('#t-load').onclick = () => { ac(); sfx('tap'); PG.Hub.loadCode(() => { S.set.first = false; S.save(); $('#t-start').onclick(); }); };
// 先生用の隠しボタン：タイトルの「ver3」を3秒以内に5回押すと、全区域が開く（もう一度で元に戻る）
let vt = []; const ver = document.querySelector('#title .ver');
if (ver) ver.addEventListener('click', () => {
  const now = Date.now(); vt = vt.filter(t => now - t < 3000); vt.push(now);
  if (vt.length < 5) return; vt = [];
  S.set.all = !S.set.all; S.save(); sfx('open');
  PG.UI.toast(S.set.all ? 'すべての区域を開いた（先生用）<br><small>もう一度5回押すと、もとに戻る</small>' : 'すべて開く を切った。もとの進み具合に戻した', 3000);
});
$('#r-quit').onclick = () => PG.Run.pause();
['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => { ac(); bgm(); }, { once: true }));
document.addEventListener('visibilitychange', () => bgm());
bgm('title');
// テストのときだけ（index.html?t=1）
if (/[?&]t=1/.test(location.search)) window.G = { PG, D: DATA, get R() { return PG.R; }, get rec() { return S.rec; } };
})();
