// パッと元素クエスト ver3　化学式の表示と、組み立てのパーツ
// 化学式は「H2O」、イオンは「SO4^2-」の形の文字列（電荷の − は半角の - で書く）
(() => {
const sub = f => f.replace(/(\d+)/g, '<sub>$1</sub>');
const chg = c => c.replace('-', '−');
// 表示：数字は下つき、電荷は右肩
const fmt = k => { const [b, c] = k.split('^'); return sub(b) + (c ? `<sup>${chg(c)}</sup>` : ''); };
// 組み立てのパーツに分ける（Ca(OH)2 のかっこは組み立てに出さない）
const tok = k => { const [b, c] = k.split('^'); const t = b.match(/[A-Z][a-z]?|\d+/g) || []; if (c) t.push(chg(c)); return t; };
const tokHTML = t => /^\d+$/.test(t) ? `<sub>${t}</sub>` : /[+−]/.test(t) ? `<sup>${t}</sup>` : t;
// レシピの材料（O が Lv3 なら O₃）
const need = n => Object.entries(n).map(([k, v]) => k + (v > 1 ? `<sub>${v}</sub>` : '')).join(' + ');
// 問題の答え（元素・式）を表示用に
const show = e => e.fm ? fmt(e.s) : e.s;
PG.C = { sub, chg, fmt, tok, tokHTML, need, show };
})();
