#!/usr/bin/env python3
"""Fetches the pictures in manifest.json (checked by sha256), makes the derived ones, and reads the text on them with Apple Vision.

Everything lands in .cache/ (not in git): the pictures belong to their makers and photographers and are linked, not copied.
Needs Pillow, numpy, PyMuPDF and, for the text, macOS with clang. python3 prepare.py [--seed DIR ...] looks in DIR for a file with the right checksum first.
"""
import hashlib
import json
import pathlib
import random
import subprocess
import sys
import time
import urllib.request

import fitz
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
CACHE = HERE / ".cache"
AGENT = {"User-Agent": "recognition-benchmark/1.0 (offline evaluation script)"}
sha = lambda b: hashlib.sha256(b).hexdigest()


def fetch(manifest, seeds):
    (CACHE / "img").mkdir(parents=True, exist_ok=True)
    known = {}
    for d in seeds:
        for f in pathlib.Path(d).rglob("*"):
            if f.is_file() and f.suffix in (".jpg", ".png", ".pdf"):
                known[sha(f.read_bytes())] = f
    out = {}
    for key, im in manifest["images"].items():
        if "file" in im:
            path, data = ROOT / im["file"], (ROOT / im["file"]).read_bytes()
        else:
            path = CACHE / "img" / (key + pathlib.Path(im["url"]).suffix.lower())
            if not path.exists():
                if im["sha256"] in known:
                    path.write_bytes(known[im["sha256"]].read_bytes())
                else:
                    path.write_bytes(urllib.request.urlopen(urllib.request.Request(im["url"], headers=AGENT), timeout=90).read())
                    time.sleep(1.5)
            data = path.read_bytes()
        if sha(data) != im["sha256"]:
            sys.exit(f"{key}: the file is not the one the results were measured on")
        out[key] = path
    return out


def opened(path):
    if path.suffix == ".pdf":
        page = fitz.open(path)[0]
        zoom = 3000 / max(page.rect.width, page.rect.height)
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
        return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    im = ImageOps.exif_transpose(Image.open(path))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        base = Image.new("RGBA", im.size, (236, 232, 224, 255))
        base.alpha_composite(im)
        im = base
    return im.convert("RGB")


def angle(im, k=0.22):
    """The bottle turned away and tilted: a perspective squeeze plus nine degrees."""
    w, h = im.size
    src = [(0, 0), (w, 0), (w, h), (0, h)]
    dst = [(0, 0), (w * (1 - k), h * k * 0.6), (w * (1 - k), h * (1 - k * 0.6)), (0, h)]
    a = []
    for (x, y), (u, v) in zip(dst, src):
        a += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
    c = np.linalg.solve(np.array(a, float), np.array(src, float).reshape(8))
    return im.transform(im.size, Image.PERSPECTIVE, tuple(c), Image.BICUBIC, fillcolor=(120, 116, 110)).rotate(9, expand=True, fillcolor=(120, 116, 110))


def dark(im):
    n = np.random.default_rng(7).normal(0, 14, (*im.size[::-1], 3))
    return Image.fromarray(np.clip(np.asarray(im, float) * 0.22 + n, 0, 255).astype("uint8"))


def blur(im):
    return im.filter(ImageFilter.GaussianBlur(max(im.size) / 260))


def glare(im):
    w, h = im.size
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).ellipse([w * 0.42, h * 0.25, w * 0.72, h * 0.95], fill=235)
    return Image.composite(Image.new("RGB", im.size, (255, 255, 255)), im, m.filter(ImageFilter.GaussianBlur(w / 14)))


STEP = {"blur": blur, "glare": glare, "angle": angle, "dark": dark, "partial": lambda im: im.crop((int(im.width * 0.42), 0, im.width, im.height))}


def row(ims, hard):
    height = 700 if hard else 1100
    ims = [im.resize((round(im.width * height / im.height), height), Image.LANCZOS) for im in ims]
    out = Image.new("RGB", (sum(i.width for i in ims) + 40 * (len(ims) + 1), height + 160), (214, 205, 190))
    x = 40
    for n, im in enumerate(ims):
        if hard:
            im = im.rotate(random.Random(n).uniform(-8, 8), fillcolor=(214, 205, 190))
        out.paste(im, (x, 80))
        x += im.width + 40
    return ImageEnhance.Brightness(out.filter(ImageFilter.GaussianBlur(1.6))).enhance(0.45) if hard else out


def bars(digits):
    """An EAN-13 drawn from its digits."""
    L = "0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011".split()
    G = [c.translate(str.maketrans("01", "10"))[::-1] for c in L]
    P = "LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL".split()[int(digits[0])]
    left = "".join((L if p == "L" else G)[int(d)] for p, d in zip(P, digits[1:7]))
    right = "".join(L[int(d)].translate(str.maketrans("01", "10")) for d in digits[7:])
    code = "101" + left + "01010" + right + "101"
    im = Image.new("RGB", (len(code) * 6 + 160, 420), "white")
    d = ImageDraw.Draw(im)
    for i, b in enumerate(code):
        if b == "1":
            d.rectangle([80 + i * 6, 40, 85 + i * 6, 360], fill="black")
    return im


def main():
    manifest = json.loads((HERE / "manifest.json").read_text())
    seeds = sys.argv[sys.argv.index("--seed") + 1:] if "--seed" in sys.argv else []
    files = fetch(manifest, seeds)
    out = CACHE / "case"
    out.mkdir(exist_ok=True)
    made = []
    for c in manifest["cases"]:
        if c["type"] == "text":
            continue
        how = c.get("transform", "")
        if "barcode" in c:
            im = bars(c["barcode"])
        elif "images" in c:
            im = row([opened(files[i]) for i in c["images"]], "hard" in how)
        else:
            im = opened(files[c["image"]])
            if how:
                im.thumbnail((2400, 2400))
            for step in filter(None, how.split("+")):
                im = STEP[step](im)
        # The sizes and tilts the app tries for a barcode (PASSES in decode.ts); text is read on the full picture.
        for edge, turn in ((1600, 0), (3000, 0), (1200, 0), (2200, 8), (2200, -8)) if c["type"] == "barcode" else ((4032, 0),):
            small = im.copy()
            small.thumbnail((edge, edge), Image.LANCZOS)
            if turn:
                small = small.rotate(-turn, expand=True, resample=Image.BICUBIC, fillcolor="black")
            small.save(out / (f"{c['id']}-{edge}" + (f"-{turn}" if turn else "") + ".png"))
        if c["type"] != "barcode":
            made.append(out / f"{c['id']}-4032.png")
    tool = CACHE / "ocr"
    if not tool.exists():
        subprocess.run(["clang", "-fobjc-arc", "-framework", "Foundation", "-framework", "Vision", "-framework", "AppKit", str(HERE / "ocr.m"), "-o", str(tool)], check=True)
    began = time.time()
    lines = subprocess.run([str(tool), *map(str, made)], check=True, capture_output=True, text=True).stdout.splitlines()
    read = {}
    for line in lines:
        r = json.loads(line)
        read[pathlib.Path(r["file"]).name.rsplit("-", 1)[0]] = "\n".join(x["t"] for x in r["lines"])
    (CACHE / "text.json").write_text(json.dumps(read, ensure_ascii=False, indent=1))
    print(f"{len(made)} pictures read in {time.time() - began:.0f} s")


main()
