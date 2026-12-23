"""Local product cutouts: studio image on white -> transparent PNG/WebP on a shared canvas.

Run:  python3 -I scripts/packshots/cutout.py            (from the repo root)
Needs PIL, numpy, scipy. No network, no generative model: pixels are only removed, never painted.
Source images are untrusted data: they are only ever opened as images.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = Path(__file__).resolve().parent
SRC = HERE / "source"
OUT = HERE.parent.parent / "public" / "assets" / "products"
WORK = Path(sys.argv[1]) if len(sys.argv) > 1 else None  # optional folder for debug masks

# Shared canvas: every product sits on the same baseline, centred, at a plausible relative height.
CANVAS_W, CANVAS_H = 760, 1000
BASELINE = 960          # y of the bottle's base on the canvas
TALLEST_PX = 900        # canvas height of a product whose `height_mm` equals TALLEST_MM
TALLEST_MM = 125

# height_mm is an estimate of the real bottle height, used only for relative scale (not a measured spec).
PRODUCTS = {
    "multivitamin": dict(file="multivitamin.jpg", height_mm=125, tol=5, shadow=dict(below=0.9, tol=130)),
    "omega": dict(file="omega.jpg", height_mm=112, tol=5, crop=(0, 0, 480, 1000), seed=(260, 500),
                  shadow=dict(below=0.78, tol=28, barrier=58, under_tol=80, rim_from=0.84), clip_to_body=True),
    "magnesium": dict(file="magnesium.jpg", height_mm=118, tol=5, crop=(0, 0, 520, 1000), seed=(250, 600), closed="L",
                      shadow=dict(below=0.9, tol=22), clip_to_body=True),
    "biosil": dict(file="biosil.jpg", height_mm=118, tol=5, crop=(530, 130, 1182, 1557), seed=(330, 900),
                   teal_bg=True, mirror_rows=(0.88, 0.94),
                   shadow=dict(below=0.85, tol=25), clip_to_body=True),
    "theanine": dict(file="theanine.jpg", height_mm=92, tol=5, seed=(500, 900), closed="L",
                     shadow=dict(below=0.85, tol=20)),
}


def flood_background(candidate: np.ndarray, closed: str = "") -> np.ndarray:
    """Background = candidate pixels connected to the image border (never a global colour key).

    `closed` names borders the bottle itself touches (L, R, B): the flood may not enter from those.
    """
    padded = np.pad(candidate, 1, constant_values=True)
    if "L" in closed:
        padded[1:, 0] = False
    if "R" in closed:
        padded[1:, -1] = False
    if "B" in closed:
        padded[-1, :] = False
    labels, _ = ndi.label(padded)
    return (labels == labels[0, 1])[1:-1, 1:-1]


def make_mask(rgb: np.ndarray, cfg: dict) -> np.ndarray:
    a = rgb.astype(np.int16)
    whiteness_gap = 255 - a.min(axis=2)          # 0 for pure white
    candidate = whiteness_gap <= cfg["tol"]
    if cfg.get("teal_bg"):
        # The bottle stands in front of its teal carton: treat clearly teal pixels as background too.
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        candidate |= ((g - r) >= cfg.get("teal_min", 14)) & ((b - r) >= cfg.get("teal_min", 14))
    if "shadow" in cfg:
        # Soft floor shadow: in the bottom band only, light neutral grey touching the background is background.
        # The threshold must stay lighter than the bottle's own base; it runs on a smoothed copy so the
        # contour follows the shadow gradient instead of JPEG noise.
        sh = cfg["shadow"]
        y0 = int(sh["below"] * a.shape[0])
        chroma = a.max(axis=2) - a.min(axis=2)
        smooth_gap = ndi.gaussian_filter(whiteness_gap.astype(np.float32), 2.0)
        band = np.zeros_like(candidate)
        band[y0:] = True
        shadow = band & (smooth_gap <= sh["tol"]) & (chroma <= sh.get("chroma", 12))
        if "barrier" in sh:
            # A dark contact line runs under the base: darker shadow is removed only outside that line
            # (left of a row's first dark pixel, right of its last, or below a column's lowest).
            dark = whiteness_gap > sh["barrier"]
            h, w = dark.shape
            rows, cols = np.indices(dark.shape)
            first = np.where(dark.any(1), dark.argmax(1), -1)[:, None]
            last = np.where(dark.any(1), w - 1 - dark[:, ::-1].argmax(1), w)[:, None]
            lowest = np.where(dark.any(0), h - 1 - dark[::-1].argmax(0), h)[None, :]
            rim_from = int(sh["rim_from"] * h)   # the contact line lies below this row; the label above it
            outside = ((rows >= rim_from) & ((cols < first) | (cols > last))) | ((rows > lowest) & (lowest >= rim_from))
            shadow |= band & outside & (smooth_gap <= sh["under_tol"]) & (chroma <= sh.get("chroma", 12))
        candidate |= shadow
    fg = ~flood_background(candidate, cfg.get("closed", ""))
    if cfg.get("clip_to_body"):
        # Shadow remnants stick out sideways at the base: nothing in the band may be wider than the
        # straight body just above it.
        h = fg.shape[0]
        y0 = int(cfg["shadow"]["below"] * h)
        ref = fg[y0 - int(0.06 * h): y0]
        cols = np.arange(fg.shape[1])
        lo = int(np.median([cols[r].min() for r in ref if r.any()]))
        hi = int(np.median([cols[r].max() for r in ref if r.any()]))
        fg[y0:, :lo] = False
        fg[y0:, hi + 1:] = False
    if "mirror_rows" in cfg:
        # One side stands against its carton: limit it to the mirror image of the clean side.
        h = fg.shape[0]
        r0, r1 = (int(f * h) for f in cfg["mirror_rows"])
        cols = np.arange(fg.shape[1])
        left = np.array([cols[row].min() if row.any() else -1 for row in fg])
        right = np.array([cols[row].max() if row.any() else -1 for row in fg])
        axis = np.median((left[r0:r1] + right[r0:r1]) / 2)
        for y in range(h):
            if right[y] >= 0:
                fg[y, : max(0, int(round(2 * axis - right[y])))] = False
    fg = ndi.binary_opening(fg, iterations=2)
    labels, n = ndi.label(fg)
    if n == 0:
        raise SystemExit("empty mask")
    sx, sy = cfg.get("seed", (fg.shape[1] // 2, fg.shape[0] // 2))
    keep = labels[sy, sx] or (np.bincount(labels.ravel())[1:].argmax() + 1)
    fg = labels == keep
    return ndi.binary_fill_holes(fg)


def cut(rgb: np.ndarray, mask: np.ndarray) -> Image.Image:
    """Defringe: pull the edge in 1 px, feather it, and repaint edge colours from the nearest interior pixel."""
    core = ndi.binary_erosion(mask, iterations=1)
    alpha = np.clip(ndi.gaussian_filter(core.astype(np.float32), 0.9), 0, 1)
    interior = ndi.binary_erosion(mask, iterations=3)
    _, (iy, ix) = ndi.distance_transform_edt(~interior, return_indices=True)
    clean = rgb[iy, ix]
    out = np.where(interior[..., None], rgb, clean)
    rgba = np.dstack([out, (alpha * 255).round().astype(np.uint8)])
    return Image.fromarray(rgba, "RGBA")


def place(cutout: Image.Image, height_mm: float) -> Image.Image:
    box = cutout.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    cutout = cutout.crop(box)
    target_h = round(TALLEST_PX * height_mm / TALLEST_MM)
    scale = target_h / cutout.height
    size = (round(cutout.width * scale), target_h)
    # Resize premultiplied so transparent pixels cannot bleed colour into the edge.
    pre = np.asarray(cutout).astype(np.float32)
    pre[..., :3] *= pre[..., 3:4] / 255
    small = np.dstack([
        np.asarray(Image.fromarray(pre[..., i].astype(np.float32), "F").resize(size, Image.LANCZOS))
        for i in range(4)
    ])
    al = np.clip(small[..., 3:4], 0, 255)
    small[..., :3] = np.where(al > 0, small[..., :3] * 255 / np.maximum(al, 1e-3), 0)
    img = Image.fromarray(np.clip(small, 0, 255).round().astype(np.uint8), "RGBA")
    canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    canvas.alpha_composite(img, ((CANVAS_W - img.width) // 2, BASELINE - img.height))
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    report = {}
    for pid, cfg in PRODUCTS.items():
        im = Image.open(SRC / cfg["file"]).convert("RGB")
        if "crop" in cfg:
            im = im.crop(cfg["crop"])
        rgb = np.asarray(im)
        mask = make_mask(rgb, cfg)
        if WORK:
            Image.fromarray((mask * 255).astype(np.uint8)).save(WORK / f"{pid}_mask.png")
        canvas = place(cut(rgb, mask), cfg["height_mm"])
        canvas.save(OUT / f"{pid}.png", optimize=True)
        canvas.save(OUT / f"{pid}.webp", quality=90, method=6, exact=False)
        bbox = canvas.getchannel("A").getbbox()
        report[pid] = dict(width=canvas.width, height=canvas.height, bbox=bbox)
    print(json.dumps(report, indent=1))


if __name__ == "__main__":
    main()
