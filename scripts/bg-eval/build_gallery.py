"""Build docs/design/bg-removal.html and the small WebP thumbnails it shows.

  scripts/bg-eval/.venv/bin/python -I scripts/bg-eval/build_gallery.py

Thumbnails are transparent WebP in public/assets/bg-eval/; the page puts each one on white and on
butter yellow with CSS, so one file serves both. No external requests. Total must stay under 6 MB.
"""
import html
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
FULL = HERE / "results" / "full"
ASSETS = REPO / "public" / "assets" / "bg-eval"
PAGE = REPO / "docs" / "design" / "bg-removal.html"
THUMB = 232
PICK_WITH = "web-isnet-wasm4"

notes = json.loads((HERE / "notes.json").read_text())
SHOWN = notes["shown"]            # [candidate, label] in gallery order
SUMMARY = notes["summary"]        # rows of the table at the top
VERDICTS = notes["verdicts"]      # image id -> one line on what happened
names = json.loads((HERE / "inputs" / "index.json").read_text())
sources = {s["id"]: s for s in json.loads((HERE / "inputs" / "sources.json").read_text())}
verify = json.loads((HERE / "results" / "verify.json").read_text())


def timing(cand: str) -> dict:
    path = HERE / "results" / f"{cand}.json"
    return json.loads(path.read_text()) if path.exists() else {}


def save_thumb(img: Image.Image, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    img = img.copy()
    img.thumbnail((THUMB, THUMB), Image.Resampling.LANCZOS)
    img.save(out, "WEBP", quality=72, method=6)


if ASSETS.exists():
    shutil.rmtree(ASSETS)
for name in names:
    save_thumb(Image.open(HERE / "inputs" / f"{name}.png").convert("RGB"), ASSETS / "src" / f"{name}.webp")
    for cand, _ in SHOWN:
        cut = FULL / cand / f"{name}.png"
        if cut.exists():
            save_thumb(Image.open(cut).convert("RGBA"), ASSETS / cand / f"{name}.webp")

# "Pick one object": split the mask into connected pieces, as a tap-to-choose step would.
picks = {}
for name in notes["pick_images"]:
    cut = Image.open(FULL / PICK_WITH / f"{name}.png").convert("RGBA")
    alpha = np.asarray(cut)[..., 3]
    solid = ndimage.binary_opening(alpha >= 128, iterations=3)
    labels, count = ndimage.label(solid)
    sizes = ndimage.sum(solid, labels, range(1, count + 1))
    keep = [i + 1 for i in np.argsort(sizes)[::-1] if sizes[i] >= 0.01 * alpha.size][:6]
    picks[name] = []
    for n, label in enumerate(keep):
        grown = ndimage.binary_dilation(labels == label, iterations=4)
        piece = np.asarray(cut).copy()
        piece[..., 3] = np.where(grown, alpha, 0)
        ys, xs = np.nonzero(grown)
        part = Image.fromarray(piece).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        save_thumb(part, ASSETS / "pick" / f"{name}-{n}.webp")
        picks[name].append(f"{name}-{n}")

total = sum(p.stat().st_size for p in ASSETS.rglob("*.webp"))
assert total < 6_000_000, total


def esc(text) -> str:
    return html.escape(str(text))


def ms(value) -> str:
    if value is None:
        return "n/a"
    return f"{value / 1000:.1f} s" if value >= 1000 else f"{round(value)} ms"


rows = []
for r in SUMMARY:
    cells = "".join(f"<td>{esc(r[k])}</td>" for k in
                    ("licence", "size", "time_here", "iphone", "quality", "offline", "ran"))
    rows.append(f"<tr><th>{esc(r['candidate'])}<small>{esc(r['where'])}</small></th>{cells}</tr>")

sections = []
for name in names:
    src = sources.get(name)
    credit = (f'{esc(src["case"])}. Photo: <a href="{esc(src["page"])}">{esc(src["author"])}</a>, {esc(src["licence"])}.'
              if src else "Crop of the owner's reference photo. Stays on this machine.")
    figs = [f'<figure class="src"><div class="pair"><img src="../../public/assets/bg-eval/src/{name}.webp" alt="original"></div>'
            f"<figcaption><b>Original</b></figcaption></figure>"]
    for cand, label in SHOWN:
        if not (ASSETS / cand / f"{name}.webp").exists():
            continue
        t = timing(cand).get("times_ms", {}).get(name)
        v = verify.get(cand, {}).get(name, {})
        same = "label pixels identical" if v.get("opaque_max_diff") == 0 else f"label pixels differ by up to {v.get('opaque_max_diff')}"
        img = f'<img src="../../public/assets/bg-eval/{cand}/{name}.webp" alt="{esc(label)} cutout" loading="lazy">'
        figs.append(f'<figure><div class="pair"><div class="w">{img}</div><div class="y">{img}</div></div>'
                    f"<figcaption><b>{esc(label)}</b> {ms(t)}<small>{same}</small></figcaption></figure>")
    pick = ""
    if name in picks:
        items = "".join(f'<div class="y"><img src="../../public/assets/bg-eval/pick/{p}.webp" alt="one piece of the mask"></div>'
                        for p in picks[name])
        pick = (f'<p class="note"><b>Pick one object</b> ({esc(dict(SHOWN).get(PICK_WITH, PICK_WITH))} mask split into '
                f'connected pieces, largest first; {len(picks[name])} found):</p><div class="picks">{items}</div>')
    sections.append(f'<section><h2>{esc(name)}</h2><p class="note">{credit}</p>'
                    f'<p class="verdict">{esc(VERDICTS.get(name, ""))}</p><div class="strip">{"".join(figs)}</div>{pick}</section>')

PAGE.write_text(f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Background removal on the device: test results</title>
<style>
  :root {{ --ink: #141414; --soft: #55534e; --line: #d8d5cd; --paper: #f6f4ef; --white: #fff; --yellow: #F6DC6A; }}
  * {{ box-sizing: border-box; margin: 0; }}
  body {{ background: var(--paper); color: var(--ink); font: 16px/1.5 -apple-system, "PingFang SC", "Helvetica Neue", sans-serif; padding: 40px 24px 80px; }}
  main {{ max-width: 1280px; margin: 0 auto; }}
  h1 {{ font-size: 40px; line-height: 1.1; }}
  .lede {{ max-width: 820px; margin-top: 12px; color: var(--soft); }}
  h2 {{ font-size: 22px; margin: 44px 0 6px; padding-top: 14px; border-top: 1.5px solid var(--ink); }}
  table {{ width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; background: var(--white); }}
  th, td {{ text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--line); }}
  thead th {{ font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--soft); border-bottom: 1.5px solid var(--ink); }}
  small {{ display: block; color: var(--soft); font-weight: 400; font-size: 12px; }}
  .note {{ font-size: 14px; color: var(--soft); max-width: 900px; }}
  .verdict {{ font-size: 15px; max-width: 900px; margin-top: 4px; }}
  .strip {{ display: flex; gap: 10px; overflow-x: auto; padding: 12px 0; }}
  figure {{ flex: 0 0 132px; }}
  figure.src {{ flex-basis: 150px; }}
  .pair > div, .picks > div {{ height: 132px; display: flex; align-items: center; justify-content: center; }}
  .pair img, .picks img {{ max-width: 100%; max-height: 132px; display: block; }}
  .src .pair img {{ max-height: 264px; }}
  .w {{ background: var(--white); }} .y {{ background: var(--yellow); }}
  figcaption {{ font-size: 12px; padding-top: 6px; }}
  .picks {{ display: flex; gap: 10px; margin-top: 8px; }} .picks > div {{ width: 132px; }}
  a {{ color: inherit; }}
  @media (max-width: 760px) {{ table {{ display: block; overflow-x: auto; }} }}
</style>
</head>
<body>
<main>
  <h1>Background removal on the device: test results</h1>
  <p class="lede">{esc(notes["lede"])}</p>
  <table>
    <thead><tr><th>Candidate</th><th>Licence</th><th>Download</th><th>Time here</th><th>iPhone 14 (estimate)</th><th>Quality</th><th>Self-hosted, offline</th><th>Ran?</th></tr></thead>
    <tbody>{"".join(rows)}</tbody>
  </table>
  <p class="note" style="margin-top:14px">{esc(notes["method"])}</p>
  {"".join(sections)}
</main>
</body>
</html>
""")
print(f"{len(names)} images, {len(SHOWN)} candidates, assets {total / 1e6:.2f} MB -> {PAGE}")
