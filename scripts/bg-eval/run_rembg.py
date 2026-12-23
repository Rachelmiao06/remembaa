"""Run one rembg model over inputs/*.png. One process per model, so peak memory is per model.

Usage (from the repo root):
  U2NET_HOME=scripts/bg-eval/models scripts/bg-eval/.venv/bin/python -I scripts/bg-eval/run_rembg.py <model>

The cutout is ALWAYS source RGB + the model's mask as alpha (no repainting, no alpha matting).
Writes results/full/py-<model>/<image>.png and results/py-<model>.json.
"""
import json
import os
import resource
import sys
import time
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
os.environ.setdefault("U2NET_HOME", str(HERE / "models"))

from rembg import new_session  # noqa: E402

model = sys.argv[1]
inputs = sorted((HERE / "inputs").glob("*.png"))
out_dir = HERE / "results" / "full" / f"py-{model}"
out_dir.mkdir(parents=True, exist_ok=True)

t0 = time.perf_counter()
session = new_session(model, providers=["CPUExecutionProvider"])
load_ms = (time.perf_counter() - t0) * 1000

first = Image.open(inputs[0]).convert("RGB")
t0 = time.perf_counter()
session.predict(first)
first_ms = (time.perf_counter() - t0) * 1000

times = {}
for path in inputs:
    img = Image.open(path).convert("RGB")
    t0 = time.perf_counter()
    mask = session.predict(img)[0].convert("L")
    times[path.stem] = round((time.perf_counter() - t0) * 1000, 1)
    if mask.size != img.size:
        mask = mask.resize(img.size, Image.Resampling.LANCZOS)
    out = img.copy()
    out.putalpha(mask)
    out.save(out_dir / f"{path.stem}.png")

weights = [p for p in (HERE / "models").glob("*.onnx")]
result = {
    "candidate": f"py-{model}",
    "runtime": "rembg + onnxruntime CPU",
    "load_ms": round(load_ms, 1),
    "first_inference_ms": round(first_ms, 1),
    "cold_ms": round(load_ms + first_ms, 1),
    "times_ms": times,
    "peak_rss_mb": round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e6, 1),
}
(HERE / "results" / f"py-{model}.json").write_text(json.dumps(result, indent=1))
print(json.dumps({k: v for k, v in result.items() if k != "times_ms"}), "median",
      sorted(times.values())[len(times) // 2])
