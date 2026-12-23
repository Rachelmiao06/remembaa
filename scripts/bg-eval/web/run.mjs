// Launches headless Chrome once per candidate, samples its memory, collects timings.
// node scripts/bg-eval/web/run.mjs [candidate ...]     (no args = all)
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { start } from './server.mjs';

const WEB = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(WEB);
const PORT = 3391;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const ort = (model, backend, threads = 4, ver = '') => ({
  candidate: `web-${model}-${backend}${backend === 'wasm' ? threads : ''}${ver ? '-ort' + ver : ''}`,
  url: `/web/page.html?model=${model}&backend=${backend}&threads=${threads}&ort=${ver}` });
const imgly = (model, device) => ({ candidate: `web-imgly-${model}-${device}`,
  url: `/web/imgly/page.html?model=${model}&device=${device}` });
const tfjs = (repo, dtype, device) => ({ candidate: `web-tfjs-${repo.split('/')[1].toLowerCase().replace(/[^a-z0-9]+/g, '')}-${dtype}-${device}`,
  url: `/web/tfjs.html?repo=${repo}&dtype=${dtype}&device=${device}` });

const ALL = [
  ort('u2netp', 'wasm', 4), ort('u2netp', 'wasm', 1), ort('u2netp', 'webgpu'),
  ort('u2netp', 'webgpu', 4, '1.21'), ort('isnet', 'webgpu', 4, '1.21'),
  ort('u2net', 'wasm', 4),
  ort('modnet', 'wasm', 4), ort('modnet', 'webgpu'), ort('modnet-q8', 'wasm', 4),
  ort('isnet', 'wasm', 4), ort('isnet', 'wasm', 1), ort('isnet', 'webgpu'),
  ort('rmbg14-q8', 'wasm', 4), ort('rmbg14-fp16', 'webgpu'), ort('rmbg14-fp16', 'wasm', 4),
  ort('birefnet-lite', 'wasm', 4), ort('birefnet-lite-fp16', 'webgpu'), ort('birefnet-lite', 'webgpu'),
  ort('birefnet-lite-512', 'wasm', 4), ort('birefnet-lite-512-fp16', 'webgpu'), ort('rmbg14-q8', 'wasm', 1),
  imgly('isnet_fp16', 'cpu'), imgly('isnet_fp16', 'gpu'), imgly('isnet_quint8', 'cpu'), imgly('isnet', 'cpu'),
  tfjs('briaai/RMBG-1.4', 'q8', 'wasm'), tfjs('briaai/RMBG-1.4', 'fp16', 'webgpu'),
];

function chromeRss(profile) {
  try {
    const out = execSync('ps -axo rss=,command=', { encoding: 'utf8', maxBuffer: 1 << 26 });
    let total = 0, renderer = 0, gpu = 0;
    for (const line of out.split('\n')) {
      if (!line.includes(profile)) continue;
      const kb = parseInt(line, 10);
      total += kb;
      if (line.includes('--type=renderer')) renderer = Math.max(renderer, kb);
      if (line.includes('--type=gpu-process')) gpu = Math.max(gpu, kb);
    }
    return { total, renderer, gpu };
  } catch { return { total: 0, renderer: 0, gpu: 0 }; }
}

let resolveDone;
const server = await start(PORT, (r) => resolveDone?.(r));
const wanted = process.argv.slice(2);
for (const c of ALL.filter((c) => !wanted.length || wanted.includes(c.candidate))) {
  fs.mkdirSync(path.join(ROOT, '.tmp'), { recursive: true });
  const profile = fs.mkdtempSync(path.join(ROOT, '.tmp', 'chrome-'));
  const done = new Promise((res) => { resolveDone = res; });
  const chrome = spawn(CHROME, ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions',
    '--enable-unsafe-webgpu', '--enable-features=WebGPU', '--window-size=800,600',
    `http://localhost:${PORT}${c.url}&candidate=${c.candidate}`], { stdio: 'ignore' });
  const peak = { total: 0, renderer: 0, gpu: 0 };
  const timer = setInterval(() => { const m = chromeRss(profile); for (const k in peak) peak[k] = Math.max(peak[k], m[k]); }, 200);
  const timeout = new Promise((res) => setTimeout(() => res({ candidate: c.candidate, error: 'timeout after 10 min' }), 600000));
  const result = await Promise.race([done, timeout]);
  clearInterval(timer);
  chrome.kill('SIGKILL');
  result.candidate = c.candidate;
  result.runtime = 'headless Chrome';
  result.peak_mb = { chrome_total: Math.round(peak.total / 1024), renderer: Math.round(peak.renderer / 1024), gpu_process: Math.round(peak.gpu / 1024) };
  fs.writeFileSync(path.join(ROOT, 'results', `${c.candidate}.json`), JSON.stringify(result, null, 1));
  const t = Object.values(result.times_ms ?? {}).sort((a, b) => a - b);
  console.log(c.candidate, result.error ? 'ERROR ' + result.error : `load ${result.load_ms} first ${result.first_inference_ms} median ${t[t.length >> 1]} ms`,
    JSON.stringify(result.peak_mb));
  await new Promise((r) => setTimeout(r, 800));
  fs.rmSync(profile, { recursive: true, force: true });
}
server.close();
process.exit(0);
