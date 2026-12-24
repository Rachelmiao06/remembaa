import {start,B,OUT,KEY,txt,st,wide} from './lib.mjs'; import fs from 'fs';
const {b,c,errs}=await start({viewport:{width:390,height:760},acceptDownloads:true}); let bad=0; const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m); if(!v)bad++};
const out=[],sent=[]; c.on('request',r=>{if(!r.url().startsWith(B)&&!/^(data|blob):/.test(r.url()))out.push(r.url()); if(!/^(GET|HEAD)$/.test(r.method()))sent.push(r.url())});
const p=await c.newPage(); await p.goto(B+'/'); await p.getByRole('button',{name:'手动添加'}).waitFor(); await p.waitForTimeout(400); await p.screenshot({path:OUT+'n-welcome.png'});
await p.getByRole('button',{name:'手动添加'}).click(); await p.waitForTimeout(400); await p.screenshot({path:OUT+'n-add.png',fullPage:true});
await p.locator('input[type=file]').first().setInputFiles(new URL('../../docs/reference/mom-supplements.webp',import.meta.url).pathname); const t0=Date.now();
await p.locator('h1',{hasText:'找到 5 瓶'}).waitFor({timeout:40000}); console.log('read in',Date.now()-t0,'ms'); await p.waitForTimeout(500); await p.screenshot({path:OUT+'n-seen.png',fullPage:true});
let s=await st(p); ok(Object.values(s.items).filter(x=>x.custom&&(x.verified||x.label)).length===0,'nothing is confirmed by itself');
await p.getByRole('button',{name:'给鱼油改名'}).click(); const fd=p.locator('li input').first(); await fd.fill('我的鱼油'); await fd.press('Enter'); await p.waitForTimeout(700);
s=await st(p); const it=Object.values(s.items).find(x=>x.name==='我的鱼油'); ok(!!it?.photoId&&it.verified===false,'renamed in place, with own picture, unverified');
ok(out.length===0&&sent.length===0,'nothing left the page '+out.slice(0,2)+sent.slice(0,2)); ok(await wide(p)<=0,'no sideways scroll');
// picture on journal and today; backup and new phone
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.onboarded=true;s.routineSince='2026-12-20';const id=Object.keys(s.items).find(i=>s.items[i].name==='我的鱼油');s.items[id].moment='morning';localStorage.setItem(k,JSON.stringify(s))},KEY);
await p.goto(B+'/journal'); await p.waitForTimeout(800); ok(await p.locator('[data-picture=own-photo]').count()>0,'own picture in the Journal'); await p.goto(B+'/'); await p.waitForTimeout(800); ok(await p.locator('[data-picture=own-photo]').count()>0,'own picture on Today'); await p.screenshot({path:OUT+'n-today.png'});
await p.goto(B+'/journal?v=backup'); const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'保存备份文件'}).click()]); await dl.saveAs(OUT+'ph.json'); ok(/data:image\/jpeg/.test(fs.readFileSync(OUT+'ph.json','utf8')),'picture is in the backup');
const c2=await b.newContext({viewport:{width:390,height:760},isMobile:true,hasTouch:true,locale:'zh-CN'}); const q=await c2.newPage(); await q.goto(B+'/onboarding?restore=1'); await q.setInputFiles('input[type=file]',OUT+'ph.json'); await q.getByRole('button',{name:'恢复这份备份'}).click(); await q.waitForURL(B+'/'); await q.waitForTimeout(900); ok(await q.locator('[data-picture=own-photo]').count()>0,'new phone shows the picture');
ok(errs.length===0,'no errors '+errs.slice(0,2)); console.log(bad?bad+' FAIL':'ALL PASS'); await b.close();
