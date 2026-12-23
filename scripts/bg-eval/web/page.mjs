// Runs one model on one backend over every input and posts cutouts + timings back.
// ?model=<key>&backend=wasm|webgpu&threads=N&route=ort|tfjs

const q = new URLSearchParams(location.search);
const key = q.get('model'), backend = q.get('backend') ?? 'wasm', threads = +(q.get('threads') ?? 4);
const candidate = q.get('candidate');
// ?ort=1.21 loads the older runtime (its WebGPU backend is the JS one, 'JSEP'); default is 1.31 (native WebGPU backend).
const ORT_DIR = q.get('ort') === '1.21' ? '/web/imgly/node_modules/onnxruntime-web/dist/' : '/web/node_modules/onnxruntime-web/dist/';
const ort = await import(ORT_DIR + (q.get('ort') === '1.21' ? 'ort.webgpu.bundle.min.mjs' : 'ort.all.bundle.min.mjs'));
const log = (m) => fetch('/log', { method: 'POST', body: String(m) });
window.addEventListener('error', (e) => log('ERROR ' + e.message));
window.addEventListener('unhandledrejection', (e) => log('REJECT ' + (e.reason?.stack ?? e.reason)));

const IMAGENET = { mean: [0.485, 0.456, 0.406], std: [0.229, 0.224, 0.225] };
const HALF = { mean: [0.5, 0.5, 0.5], std: [1, 1, 1] };
// post: 'minmax' stretches the raw map to 0..1 (u2net family, isnet, rmbg); 'sigmoid' for logits; 'raw' = already a matte.
const MODELS = {
  u2netp: { url: '/models/models/u2netp/u2netp.onnx', size: 320, ...IMAGENET, divMax: true, post: 'minmax', out: 0 },
  u2net: { url: '/models/models/u2net/u2net.onnx', size: 320, ...IMAGENET, divMax: true, post: 'minmax', out: 0 },
  isnet: { url: '/models/models/isnet-general-use/isnet-general-use.onnx', size: 1024, ...HALF, post: 'minmax', out: 0 },
  'rmbg14-q8': { url: '/web/models/briaai/RMBG-1.4/onnx/model_quantized.onnx', size: 1024, ...HALF, post: 'minmax', out: 0 },
  'rmbg14-fp16': { url: '/web/models/briaai/RMBG-1.4/onnx/model_fp16.onnx', size: 1024, ...HALF, post: 'minmax', out: 0 },
  'birefnet-lite-fp16': { url: '/web/models/onnx-community/BiRefNet_lite-ONNX/onnx/model_fp16.onnx', size: 1024, ...IMAGENET, post: 'sigmoid', out: -1 },
  'birefnet-lite': { url: '/web/models/onnx-community/BiRefNet_lite-ONNX/onnx/model.onnx', size: 1024, ...IMAGENET, post: 'sigmoid', out: -1 },
  'birefnet-lite-512-fp16': { url: '/web/models/onnx-community/BiRefNet_lite-ONNX/onnx/model_fp16.onnx', size: 512, ...IMAGENET, post: 'sigmoid', out: -1 },
  'birefnet-lite-512': { url: '/web/models/onnx-community/BiRefNet_lite-ONNX/onnx/model.onnx', size: 512, ...IMAGENET, post: 'sigmoid', out: -1 },
  modnet: { url: '/web/models/Xenova/modnet/onnx/model.onnx', size: 512, mean: [0.5, 0.5, 0.5], std: [0.5, 0.5, 0.5], post: 'raw', out: 0 },
  'modnet-q8': { url: '/web/models/Xenova/modnet/onnx/model_quantized.onnx', size: 512, mean: [0.5, 0.5, 0.5], std: [0.5, 0.5, 0.5], post: 'raw', out: 0 },
};

async function loadImage(name) {
  const blob = await (await fetch(`/inputs/${name}.png`)).blob();
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = new OffscreenCanvas(bmp.width, bmp.height);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0);
  return { bmp, w: bmp.width, h: bmp.height, data: ctx.getImageData(0, 0, bmp.width, bmp.height) };
}

function toTensor(img, m) {
  const s = m.size, c = new OffscreenCanvas(s, s), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img.bmp, 0, 0, s, s);
  const px = ctx.getImageData(0, 0, s, s).data, f = new Float32Array(3 * s * s);
  let max = 255;
  if (m.divMax) { max = 1; for (let i = 0; i < px.length; i += 4) max = Math.max(max, px[i], px[i + 1], px[i + 2]); }
  for (let i = 0, p = 0; i < s * s; i++, p += 4)
    for (let ch = 0; ch < 3; ch++) f[ch * s * s + i] = (px[p + ch] / max - m.mean[ch]) / m.std[ch];
  return new ort.Tensor('float32', f, [1, 3, s, s]);
}

async function composite(img, t, m) {
  const [h, w] = t.dims.slice(-2), d = t.data, n = h * w;
  let lo = Infinity, hi = -Infinity;
  if (m.post === 'minmax') for (let i = 0; i < n; i++) { const v = Number(d[i]); if (v < lo) lo = v; if (v > hi) hi = v; }
  const small = new ImageData(w, h);
  for (let i = 0; i < n; i++) {
    let v = Number(d[i]);
    if (m.post === 'minmax') v = (v - lo) / (hi - lo || 1);
    else if (m.post === 'sigmoid') v = 1 / (1 + Math.exp(-v));
    const a = Math.max(0, Math.min(255, Math.round(v * 255)));
    small.data[i * 4] = small.data[i * 4 + 1] = small.data[i * 4 + 2] = a; small.data[i * 4 + 3] = 255;
  }
  const sc = new OffscreenCanvas(w, h); sc.getContext('2d').putImageData(small, 0, 0);
  const big = new OffscreenCanvas(img.w, img.h), bctx = big.getContext('2d', { willReadFrequently: true });
  bctx.imageSmoothingQuality = 'high'; bctx.drawImage(sc, 0, 0, img.w, img.h);
  const mask = bctx.getImageData(0, 0, img.w, img.h).data;
  const out = new ImageData(new Uint8ClampedArray(img.data.data), img.w, img.h);
  for (let i = 0; i < img.w * img.h; i++) out.data[i * 4 + 3] = mask[i * 4];
  const oc = new OffscreenCanvas(img.w, img.h); oc.getContext('2d').putImageData(out, 0, 0);
  return oc.convertToBlob({ type: 'image/png' });
}

const names = await (await fetch('/inputs/index.json')).json();
const result = { candidate, model: key, backend, threads, userAgent: navigator.userAgent,
  crossOriginIsolated, hasWebGPU: !!navigator.gpu, times_ms: {} };
try {
  const m = MODELS[key];
  ort.env.wasm.numThreads = threads;
  ort.env.wasm.wasmPaths = ORT_DIR;
  const head = await fetch(m.url, { method: 'HEAD' });
  result.model_mb = +(Number(head.headers.get('content-length')) / 1e6).toFixed(1);
  let t0 = performance.now();
  const session = await ort.InferenceSession.create(m.url, { executionProviders: [backend], graphOptimizationLevel: 'all' });
  result.load_ms = Math.round(performance.now() - t0);
  const run = async (img) => {
    const outs = await session.run({ [session.inputNames[0]]: toTensor(img, m) });
    const name = m.out < 0 ? session.outputNames.at(m.out) : session.outputNames[m.out];
    return outs[name];
  };
  const first = await loadImage(names[0]);
  t0 = performance.now(); await run(first);
  result.first_inference_ms = Math.round(performance.now() - t0);
  result.cold_ms = result.load_ms + result.first_inference_ms;
  for (const name of names) {
    const img = await loadImage(name);
    t0 = performance.now();
    const blob = await composite(img, await run(img), m);
    result.times_ms[name] = Math.round(performance.now() - t0);
    await fetch(`/save?candidate=${candidate}&name=${name}`, { method: 'POST', body: blob });
  }
} catch (e) {
  result.error = String(e?.message ?? e).slice(0, 500);
}
await fetch('/done', { method: 'POST', body: JSON.stringify(result) });
