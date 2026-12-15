"""もじで つくろう 正式版：挿絵を アプリに 入れる

ドライブの「もじで つくろう 挿絵／正式版 画像」から ダウンロードした PNG（ファイル名 = ID）を、
長い辺 1600px の webp に して moji2/img/ に 入れ、index.html の IMG_IDS を 書きかえる。

つかいかた（リポジトリの いちばん上で）:
    python3 moji2/tools/img2webp.py ダウンロードした_フォルダ

ID は 「もじで つくろう 正式版 イラストプロンプト」の 表と 同じ（例：M01-takoyaki.png）。
表に ない 名前の ファイルは とばして、名前を 表示する。
"""
import json, re, sys
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent.parent  # moji2/
HTML = HERE / "index.html"
OUT = HERE / "img"
LONG = 1600

def known_ids(html):
    scene = json.loads(re.search(r"const SCENE = (\{.*?\});", html).group(1))
    return set(scene)

def main(src):
    html = HTML.read_text(encoding="utf-8")
    ids = known_ids(html)
    done, skipped = [], []
    for p in sorted(Path(src).iterdir()):
        if p.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
            continue
        if p.stem not in ids:
            skipped.append(p.name); continue
        im = Image.open(p).convert("RGB")
        im.thumbnail((LONG, LONG))
        im.save(OUT / f"{p.stem}.webp", "WEBP", quality=82, method=6)
        done.append(p.stem)
    have = sorted(x.stem for x in OUT.glob("*.webp") if x.stem in ids)
    html = re.sub(r"const IMG_IDS = \[.*?\];", "const IMG_IDS = " + json.dumps(have, ensure_ascii=False) + ";", html, count=1)
    HTML.write_text(html, encoding="utf-8")
    print("入れた:", ", ".join(done) or "なし")
    print("とばした（表に ない 名前）:", ", ".join(skipped) or "なし")
    print(f"いま 絵が ある ID: {len(have)} / {len(ids)}")
    print("まだ ない ID:", ", ".join(sorted(ids - set(have))) or "なし")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
