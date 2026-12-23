// Transformers.js (AutoModel + AutoProcessor, the route the RMBG-1.4 model card documents), weights served
// from this machine: no Hugging Face request. The v4 'background-removal' pipeline rejects this model's config.
import { AutoModel, AutoProcessor, env, RawImage } from '@huggingface/transformers';

const q = new URLSearchParams(location.search);
const candidate = q.get('candidate'), repo = q.get('repo'), dtype = q.get('dtype'), device = q.get('device');
const log = (m) => fetch('/log', { method: 'POST', body: String(m) });
window.addEventListener('unhandledrejection', (e) => log('REJECT ' + (e.reason?.stack ?? e.reason)));
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = '/web/models/';
env.useBrowserCache = false;
env.backends.onnx.wasm.wasmPaths = '/web/node_modules/@huggingface/transformers/node_modules/onnxruntime-web/dist/';
env.backends.onnx.wasm.numThreads = 4;

const names = await (await fetch('/inputs/index.json')).json();
const result = { candidate, model: repo, dtype, backend: device, userAgent: navigator.userAgent, crossOriginIsolated,
  hasWebGPU: !!navigator.gpu, times_ms: {} };
try {
  let t0 = performance.now();
  const model = await AutoModel.from_pretrained(repo, { config: { model_type: 'custom' }, device, dtype });
  const processor = await AutoProcessor.from_pretrained(repo, { config: { do_normalize: true, do_pad: false, do_rescale: true,
    do_resize: true, image_mean: [0.5, 0.5, 0.5], image_std: [1, 1, 1], feature_extractor_type: 'ImageFeatureExtractor',
    resample: 2, rescale_factor: 1 / 255, size: { width: 1024, height: 1024 } } });
  const remover = async (image) => {
    const { pixel_values } = await processor(image);
    const { output } = await model({ input: pixel_values });
    const mask = await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(image.width, image.height);
    return image.clone().putAlpha(mask);
  };
  result.load_ms = Math.round(performance.now() - t0);
  const get = async (n) => RawImage.fromBlob(await (await fetch(`/inputs/${n}.png`)).blob());
  t0 = performance.now();
  await remover(await get(names[0]));
  result.first_inference_ms = Math.round(performance.now() - t0);
  result.cold_ms = result.load_ms + result.first_inference_ms;
  for (const name of names) {
    const img = await get(name);
    t0 = performance.now();
    const out = await remover(img);
    const blob = await (Array.isArray(out) ? out[0] : out).toBlob('image/png');
    result.times_ms[name] = Math.round(performance.now() - t0);
    await fetch(`/save?candidate=${candidate}&name=${name}`, { method: 'POST', body: blob });
  }
} catch (e) { result.error = String(e?.stack ?? e).slice(0, 600); }
await fetch('/done', { method: 'POST', body: JSON.stringify(result) });
