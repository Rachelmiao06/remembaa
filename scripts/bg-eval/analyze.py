"""Check every cutout against its source and build the review sheets.

  scripts/bg-eval/.venv/bin/python -I scripts/bg-eval/analyze.py

1. Pixel identity: inside the mask the cutout's RGB must equal the source RGB (no repainting).
   Reported separately for fully opaque pixels (alpha 255) and soft edge pixels (0 < alpha < 255).
2. Agreement: IoU of each mask (alpha >= 128) with the reference candidate, as a rough quality proxy.
3. Contact sheets on butter yellow and white in results/sheets/ for a person to look at.
Writes results/verify.json.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
FULL = HERE / "results" / "full"
SHEETS = HERE / "results" / "sheets"
SHEETS.mkdir(parents=True, exist_ok=True)
REFERENCE = "py-birefnet-general"
YELLOW, WHITE = (0xF6, 0xDC, 0x6A), (255, 255, 255)
names = json.loads((HERE / "inputs" / "index.json").read_text())
candidates = sorted(p.name for p in FULL.iterdir() if p.is_dir())
sheet_candidates = sys.argv[1:] or candidates

verify = {}
masks = {}
for cand in candidates:
    rows = {}
    for name in names:
        out_path = FULL / cand / f"{name}.png"
        if not out_path.exists():
            continue
        src = np.asarray(Image.open(HERE / "inputs" / f"{name}.png").convert("RGB")).astype(np.int16)
        out_img = Image.open(out_path).convert("RGBA")
        row = {"same_size": out_img.size == (src.shape[1], src.shape[0])}
        if not row["same_size"]:
            row["out_size"] = out_img.size
            out_img = out_img.resize((src.shape[1], src.shape[0]), Image.Resampling.LANCZOS)
        out = np.asarray(out_img).astype(np.int16)
        alpha = out[..., 3]
        diff = np.abs(out[..., :3] - src).max(axis=2)
        opaque, soft = alpha == 255, (alpha > 0) & (alpha < 255)
        near = (alpha >= 240) & (alpha < 255)
        row.update(
            opaque_pct=round(float(opaque.mean()) * 100, 2),
            soft_pct=round(float(soft.mean()) * 100, 2),
            opaque_max_diff=int(diff[opaque].max()) if opaque.any() else 0,
            opaque_changed_px=int((diff[opaque] > 0).sum()) if opaque.any() else 0,
            near_opaque_max_diff=int(diff[near].max()) if near.any() else 0,
            soft_max_diff=int(diff[soft].max()) if soft.any() else 0,
            soft_changed_pct=round(float((diff[soft] > 0).mean()) * 100, 1) if soft.any() else 0.0,
        )
        masks[(cand, name)] = alpha >= 128
        rows[name] = row
    verify[cand] = rows

for cand in candidates:
    for name, row in verify[cand].items():
        ref = masks.get((REFERENCE, name))
        if ref is None:
            continue
        m = masks[(cand, name)]
        union = (m | ref).sum()
        row["iou_vs_reference"] = round(float((m & ref).sum() / union), 3) if union else 1.0

(HERE / "results" / "verify.json").write_text(json.dumps(verify, indent=1))
print(f"{'candidate':34} opaque-identical  soft-edge max diff  mean IoU vs {REFERENCE}")
for cand in candidates:
    rows = verify[cand].values()
    if not rows:
        continue
    ident = all(r["opaque_max_diff"] == 0 for r in rows)
    print(f"{cand:34} {str(ident):16}  a>=240: {max(r['near_opaque_max_diff'] for r in rows):3}  {max(r['soft_max_diff'] for r in rows):8}  "
          f"{np.mean([r.get('iou_vs_reference', 0) for r in rows]):.3f}  size ok: {all(r['same_size'] for r in rows)}")

CELL = 250
for name in names:
    cols = [c for c in sheet_candidates if (FULL / c / f"{name}.png").exists()]
    sheet = Image.new("RGB", ((len(cols) + 1) * CELL, 2 * CELL + 16), (40, 40, 40))
    draw = ImageDraw.Draw(sheet)
    src = Image.open(HERE / "inputs" / f"{name}.png").convert("RGB")
    thumb = src.copy(); thumb.thumbnail((CELL - 4, CELL - 4)); sheet.paste(thumb, (2, 2))
    draw.text((4, 2 * CELL + 2), name, fill="white")
    for i, cand in enumerate(cols, start=1):
        cut = Image.open(FULL / cand / f"{name}.png").convert("RGBA")
        cut.thumbnail((CELL - 4, CELL - 4), Image.Resampling.LANCZOS)
        for row, colour in enumerate((YELLOW, WHITE)):
            cell = Image.new("RGB", (CELL - 4, CELL - 4), colour)
            cell.paste(cut, ((CELL - 4 - cut.width) // 2, (CELL - 4 - cut.height) // 2), cut)
            sheet.paste(cell, (i * CELL + 2, row * CELL + 2))
        draw.text((i * CELL + 4, 2 * CELL + 2), cand, fill="white")
    sheet.save(SHEETS / f"{name}.jpg", quality=85)
