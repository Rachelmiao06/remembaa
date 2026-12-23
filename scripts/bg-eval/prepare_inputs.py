"""Fetch the openly licensed test photos and cut the private crops. Local only.

  scripts/bg-eval/.venv/bin/python -I scripts/bg-eval/prepare_inputs.py

Downloads listed in inputs/sources.json go to inputs/raw/ (untrusted: opened only as images),
then every test image is normalised to inputs/<id>.png, longest side 1600 px, EXIF rotation applied.
The "her real photo" cases are crops of docs/reference/mom-supplements.webp, which never leaves this machine.
"""
import json
import subprocess
import time
from pathlib import Path

from PIL import Image, ImageOps

HERE = Path(__file__).resolve().parent
INPUTS = HERE / "inputs"
RAW = INPUTS / "raw"
RAW.mkdir(parents=True, exist_ok=True)
MAX_SIDE = 1600

PRIVATE = HERE.parent.parent / "docs" / "reference" / "mom-supplements.webp"
CROPS = {  # left, top, right, bottom in the 2000 x 1087 photo; None = whole frame
    "20-hers-whole-frame": None,
    "21-hers-biosil-crop": (30, 120, 470, 1010),
    "22-hers-magnesium-crop": (350, 170, 820, 970),
    "23-hers-omega-crop": (1150, 220, 1610, 1000),
}


def normalise(img: Image.Image, out: Path) -> None:
    img = ImageOps.exif_transpose(img).convert("RGB")
    img.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)
    img.save(out)


names = []
for src in json.loads((INPUTS / "sources.json").read_text()):
    raw = RAW / f"{src['id']}.jpg"
    if not raw.exists() or raw.stat().st_size < 10000:
        subprocess.run(["curl", "-sS", "-L", "-m", "90", "--retry", "2", "-A",
                        "bg-eval/1.0 (local image test; no contact)", "-o", str(raw), src["file"]], check=False)
        time.sleep(2)
    try:
        normalise(Image.open(raw), INPUTS / f"{src['id']}.png")
        names.append(src["id"])
    except Exception as err:  # noqa: BLE001
        print("could not read", src["id"], err, raw.stat().st_size if raw.exists() else 0)

photo = Image.open(PRIVATE).convert("RGB")
for name, box in CROPS.items():
    normalise(photo.crop(box) if box else photo, INPUTS / f"{name}.png")
    names.append(name)

(INPUTS / "index.json").write_text(json.dumps(sorted(names)))
for n in sorted(names):
    print(n, Image.open(INPUTS / f"{n}.png").size)
