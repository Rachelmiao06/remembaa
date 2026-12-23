# bg-eval: on-device background removal, test harness

An investigation, not app code. Nothing here is imported by `src/`. Findings: `docs/BACKGROUND-REMOVAL.md`.
Gallery: open `docs/design/bg-removal.html` in a browser (no server needed).

Everything runs on this machine. No test photo is uploaded anywhere. The only network use is
downloading the public test photos, the packages and the model weights listed below.
Heavy files (`.venv/`, `models/`, `web/node_modules/`, `web/models/`, `inputs/*.png`, `results/full/`) are git-ignored.

## 1. Set up (about 2.5 GB of downloads)

```sh
cd scripts/bg-eval
python3 -m venv .venv && .venv/bin/pip install "rembg[cpu]" pillow numpy     # rembg 2.0.97, onnxruntime 1.32
(cd web && npm install)                                  # onnxruntime-web 1.31, @huggingface/transformers 4.3
(cd web/imgly && npm install)                            # @imgly/background-removal 1.7.0 + onnxruntime-web 1.21 + esbuild
```

Browser weights, self-hosted under `web/models/` (same layout as the source):

```sh
cd web/models
hf() { mkdir -p "$1/$(dirname "$2")" && curl -L -o "$1/$2" "https://huggingface.co/$1/resolve/main/$2"; }
for f in config.json preprocessor_config.json onnx/model_fp16.onnx onnx/model_quantized.onnx; do hf briaai/RMBG-1.4 $f; done
for f in onnx/model.onnx onnx/model_fp16.onnx; do hf onnx-community/BiRefNet_lite-ONNX $f; done
for f in onnx/model.onnx onnx/model_quantized.onnx; do hf Xenova/modnet $f; done
mkdir -p imgly && curl -L https://staticimgly.com/@imgly/background-removal-data/1.7.0/package.tgz | tar -xz -C imgly
```

rembg downloads its own weights on first use into `models/` (from the rembg GitHub release).
The browser tests reuse `models/models/{u2netp,u2net,isnet-general-use}/*.onnx`, so run step 3 before step 4.
Never use rembg's `atlascloud` or `withoutbg` sessions: check whether they call a remote service first.

## 2. Test images

```sh
.venv/bin/python -I prepare_inputs.py
```

Fetches the 13 openly licensed photos in `inputs/sources.json` (URL, author, licence for each) into
`inputs/raw/`, crops four cases from `docs/reference/mom-supplements.webp` (private, local only), and
writes every case as `inputs/<id>.png`, longest side 1600 px. Downloads are untrusted: opened only as
images, and all Python here runs with `-I`.

## 3. Python reference (rembg, CPU)

```sh
for m in u2netp u2net silueta isnet-general-use bria-rmbg birefnet-general-lite birefnet-general; do
  U2NET_HOME=$PWD/models .venv/bin/python -I run_rembg.py $m
done
```

One process per model. Writes `results/full/py-<model>/` and `results/py-<model>.json` (load time,
per-image time, peak memory of the process). The first run of a model includes its download in `load_ms`;
run it twice for a clean cold-start figure. `bria-rmbg` in this rembg version is RMBG-2.0.

## 4. Browser (headless Chrome, WASM and WebGPU)

```sh
(cd web/imgly && npx esbuild entry.mjs --bundle --format=esm --outfile=bundle.mjs)
(cd web && imgly/node_modules/.bin/esbuild tfjs.mjs --bundle --format=esm --platform=browser --outfile=tfjs.bundle.mjs)
node web/run.mjs                      # every candidate, one Chrome launch each; or name candidates
node web/run.mjs web-isnet-wasm4 web-imgly-isnet_fp16-gpu
```

`web/run.mjs` starts a local server on port 3391 (cross-origin isolated, so WASM threads work), opens
`web/page.html` (onnxruntime-web directly), `web/imgly/page.html` or `web/tfjs.html` in headless Chrome,
samples Chrome's memory with `ps`, and stops both when the page reports back. Results:
`results/full/web-<candidate>/` and `results/web-<candidate>.json`. To look at a page by hand:
`node web/serve.mjs`. Do not run this while step 3 is running: the timings share the CPU.

## 5. Check and publish the gallery

```sh
.venv/bin/python -I analyze.py          # pixel-identity check, IoU against the reference, review sheets
.venv/bin/python -I build_gallery.py    # docs/design/bg-removal.html + public/assets/bg-eval/*.webp
```

`analyze.py` proves the "no repainting" rule: for every cutout, RGB inside the mask is compared with the
source. `notes.json` holds the hand-written parts of the gallery (which candidates to show, the summary
table, one verdict per image); the times and checks are read from `results/`.
