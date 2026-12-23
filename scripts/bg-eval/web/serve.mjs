// Plain local server for debugging a page by hand: node scripts/bg-eval/web/serve.mjs  (port 3391)
import { start } from './server.mjs';
await start(3391, (r) => console.log(JSON.stringify(r).slice(0, 1500)));
console.log('http://localhost:3391/web/page.html?model=u2netp&backend=wasm&threads=4&candidate=debug');
