"""Check sheets: every cutout on white, butter yellow, cornflower and pink.

Run:  python3 -I scripts/packshots/contact_sheet.py <out dir> [zoom]
"""
import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parent.parent.parent / "public" / "assets" / "products"
IDS = ["multivitamin", "omega", "biosil", "magnesium", "theanine"]
BGS = {"white": "#FFFFFF", "yellow": "#F6DC6A", "cornflower": "#7C9CEB", "pink": "#F7A8CE"}

dest = Path(sys.argv[1])
zoom = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5

for name, colour in BGS.items():
    tiles = [Image.open(OUT / f"{i}.png") for i in IDS]
    w, h = tiles[0].size
    sheet = Image.new("RGBA", (w * len(tiles), h), colour)
    for n, t in enumerate(tiles):
        sheet.alpha_composite(t, (n * w, 0))
    sheet = sheet.resize((round(sheet.width * zoom), round(sheet.height * zoom)), Image.LANCZOS)
    sheet.convert("RGB").save(dest / f"sheet_{name}.png")
    print(dest / f"sheet_{name}.png")
