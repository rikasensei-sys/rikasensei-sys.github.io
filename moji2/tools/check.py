#!/usr/bin/env python3
"""もじで つくろう 正式版の 手もとでの 点検（ヘッドレス Chrome を つかう）

つかいかた（リポジトリの いちばん上で）:
  python3 moji2/tools/check.py data            全部の 選び方で、文の空欄と 絵の抜けを しらべる
  python3 moji2/tools/check.py print M '{"もの":"もも","なかま":"キリン"}' 名前
                                               印刷見本（ページを よみじゅんに ならべた絵）を out/名前.jpg に
  python3 moji2/tools/check.py shot 名前 'JS' 1180,820
                                               JS を うごかした あとの 画面を out/名前_1180x820.png に
JS の 中では W(ミリ秒) で まてる。$ は querySelector。お話は story / pick / resolvePages() / openCover() / makeBook() など。
試しの HTML と 結果は moji2/tools/out/（git に 入れない）に できる。サーバーは じぶんで 立てて とめる。
"""
import sys, re, json, base64, subprocess, threading, functools, http.server, pathlib
HERE = pathlib.Path(__file__).resolve().parent
APP = HERE.parent
OUT = HERE / "out"; OUT.mkdir(exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PORT = 8766

def page(js, name):
    s = (APP / "index.html").read_text()
    s = s.replace(r"const SITE = /github\.io$/.test(location.hostname);", "const SITE = true;", 1)
    inj = ("\n;setTimeout(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));const R=[];"
           "try{" + js + "}catch(e){R.push('ERR '+e.stack)}"
           "const p=document.createElement('pre');p.id='__R';p.textContent=R.join('\\n');document.body.append(p);},800);\n")
    i = s.rfind("}\n</script>")  # 本体は { } の ブロックの 中なので、その 中に 入れる
    s = s[:i] + inj + s[i:]
    (APP / f"t_{name}.html").write_text(s)
    return f"http://127.0.0.1:{PORT}/t_{name}.html"

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=str(APP))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

def dump(url, budget=60000):
    d = subprocess.run([CHROME, "--headless=new", "--disable-gpu", f"--virtual-time-budget={budget}", "--dump-dom", url],
                       capture_output=True, text=True, timeout=600).stdout
    m = re.search(r'<pre id="__R">(.*?)</pre>', d, re.S)
    return m.group(1) if m else "（結果なし）"

DATA_JS = r"""
for (const st of STORIES){ story=st;
  const kinds=[...new Set(st.lines.flatMap(l=>typeof l==="string"?[l]:Object.values(l.alt)).flatMap(slotsIn))];
  const lists=kinds.map(k=>wordsFor(k)); R.push(`## ${st.id} ${st.title}`);
  let combos=[{}]; kinds.forEach((k,i)=>{combos=combos.flatMap(c=>lists[i].map(w=>({...c,[k]:w})))});
  for(const c of combos){ pick=c; resolvePages(); const pr=[];
    pages.forEach((p,i)=>{ if(/【|undefined/.test(p.replace(/【(.+?)】/g,(m,k)=>pick[k]))) pr.push(`p${i+1}文`);
      const id=pageImgId(i); if(!id||!IMG[id]) pr.push(`p${i+1}絵:${id}`); });
    R.push(`${Object.values(c).join("・")} 題:${titleText()} ${pages.length}p ${pr.join(" ")||"OK"}`); } }"""

def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "data"
    srv = serve()
    try:
        if cmd == "data":
            print(dump(page(DATA_JS, "data")))
        elif cmd == "print":
            sid, picks, name = sys.argv[2], sys.argv[3], sys.argv[4]
            js = (f'S.dir="tate";story=STORIES.find(x=>x.id==="{sid}");pick={picks};resolvePages();await makeBook();'
                  'R.push($("#preview").src);')
            r = dump(page(js, "print"))
            m = re.match(r"data:image/jpeg;base64,(\S+)", r)
            if not m: print(r); return
            (OUT / f"{name}.jpg").write_bytes(base64.b64decode(m.group(1))); print(OUT / f"{name}.jpg")
        elif cmd == "shot":
            name, js, size = sys.argv[2], sys.argv[3], sys.argv[4]
            url = page("const c=s=>$(s).click();" + js + ";await W(300);document.getAnimations().forEach(a=>a.finish());", name)
            png = OUT / f"{name}_{size.replace(',', 'x')}.png"
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=15000",
                            f"--window-size={size}", f"--screenshot={png}", url], capture_output=True, timeout=300)
            print(png)
    finally:
        srv.shutdown()
        for f in APP.glob("t_*.html"): f.unlink()

main()
