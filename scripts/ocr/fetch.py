#!/usr/bin/env python3
"""Fetches the two PP-OCRv6 "tiny" models and the two halves of SlimSAM-77, and packs them, with the engine from node_modules, into public/ocr/. Checked by sha256.

Models: PaddlePaddle PP-OCRv6 tiny (Apache-2.0), converted to ONNX by RapidOCR (Apache-2.0). SlimSAM-77 (Apache-2.0), converted to ONNX and
8 bits by Xenova. Engine: onnxruntime-web (MIT).
Run again after changing the onnxruntime-web version. Needs the `onnx` or `onnxruntime` package for the list of letters.
"""
import gzip
import hashlib
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
OUT = ROOT / "public" / "ocr"
BASE = "https://www.modelscope.cn/models/RapidAI/RapidOCR/resolve/v3.10.0/onnx/PP-OCRv6/"
SAM = "https://huggingface.co/Xenova/slimsam-77-uniform/resolve/main/onnx/"
MODELS = {
    "see": (SAM + "vision_encoder_quantized.onnx", "cce23c7b2e5d4f330932738fb67ba518e04b0d99ccdd1cccd22a7da4e01f2971"),
    "cut": (SAM + "prompt_encoder_mask_decoder_quantized.onnx", "cb90b279f549d2cab7fd6e20c38522438c65d84bdcca3d2a764cff7d857fdce2"),
    "find": (BASE + "det/PP-OCRv6_det_tiny.onnx", "f42c0fbd294d95eac1a550e131b277dac97462c8025fa4b6c3cec1b7894bd3d5"),
    "read": (BASE + "rec/PP-OCRv6_rec_tiny.onnx", "e16e242de5937ad92609223f19bc2aff3727ee40b095f996907c24749bad251b"),
}


def pack(name, data):
    (OUT / name).write_bytes(gzip.compress(data, 9, mtime=0))
    print(name, len(data), "->", (OUT / name).stat().st_size)


OUT.mkdir(parents=True, exist_ok=True)
for name, (url, want) in MODELS.items():
    data = urllib.request.urlopen(url, timeout=120).read()
    if hashlib.sha256(data).hexdigest() != want:
        raise SystemExit(f"{name}: not the file the results were measured on")
    pack(f"{name}.onnx.gz", data)
    if name == "read":
        import onnxruntime

        letters = onnxruntime.InferenceSession(data).get_modelmeta().custom_metadata_map["character"]
        pack("letters.txt.gz", letters.encode())
pack("engine.wasm.gz", (ROOT / "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm").read_bytes())
