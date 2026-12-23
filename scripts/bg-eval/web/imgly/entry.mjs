// @imgly/background-removal with every asset served from this machine (publicPath), never the CDN.
import { removeBackground, preload } from '@imgly/background-removal';

const q = new URLSearchParams(location.search);
const candidate = q.get('candidate'), model = q.get('model'), device = q.get('device');
const log = (m) => fetch('/log', { method: 'POST', body: String(m) });
window.addEventListener('unhandledrejection', (e) => log('REJECT ' + (e.reason?.stack ?? e.reason)));
const config = { publicPath: `${location.origin}/web/models/imgly/package/dist/`, model, device,
  output: { format: 'image/png', quality: 1 } };
const names = await (await fetch('/inputs/index.json')).json();
const result = { candidate, model, backend: device, userAgent: navigator.userAgent, crossOriginIsolated,
  hasWebGPU: !!navigator.gpu, times_ms: {} };
try {
  const get = async (n) => (await fetch(`/inputs/${n}.png`)).blob();
  let t0 = performance.now();
  await preload(config);
  const first = await get(names[0]);
  await removeBackground(first, config);
  result.cold_ms = Math.round(performance.now() - t0);
  for (const name of names) {
    const blob = await get(name);
    t0 = performance.now();
    const out = await removeBackground(blob, config);
    result.times_ms[name] = Math.round(performance.now() - t0);
    await fetch(`/save?candidate=${candidate}&name=${name}`, { method: 'POST', body: out });
  }
} catch (e) { result.error = String(e?.stack ?? e).slice(0, 600); }
await fetch('/done', { method: 'POST', body: JSON.stringify(result) });
