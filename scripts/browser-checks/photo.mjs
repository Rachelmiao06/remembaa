import {start,B,OUT,KEY,txt,st,wide} from './lib.mjs'; import fs from 'fs';
const {b,c,errs}=await start({viewport:{width:390,height:760},acceptDownloads:true}); let bad=0; const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m); if(!v)bad++};
const out=[],sent=[]; c.on('request',r=>{if(!r.url().startsWith(B)&&!/^(data|blob):/.test(r.url()))out.push(r.url()); if(r.method()!=='GET')sent.push(r.url())});
const p=await c.newPage(); await p.goto(B+'/'); await p.getByRole('button',{name:'手动添加'}).waitFor(); await p.waitForTimeout(400); await p.screenshot({path:OUT+'n-welcome.png'});
await p.getByRole('button',{name:'手动添加'}).click(); await p.waitForTimeout(400); await p.screenshot({path:OUT+'n-add.png',fullPage:true});
await p.locator('input[type=file]').first().setInputFiles(new URL('../../docs/reference/mom-supplements.webp',import.meta.url).pathname); await p.waitForTimeout(700);
const im=p.locator('img[alt="你拍的瓶子"]'); const bx=await im.boundingBox(); for(const x of [.12,.31,.5,.69,.88]) await im.click({position:{x:bx.width*x,y:bx.height*.55}}); await p.waitForTimeout(200); await p.screenshot({path:OUT+'n-point.png'});
await p.getByRole('button',{name:/读取这 5 瓶/}).click(); await p.waitForTimeout(400); ok(/MB/.test(await txt(p)),'asks before the download'); await p.screenshot({path:OUT+'n-ask.png'}); await p.getByRole('button',{name:'下载并读取'}).click(); const t0=Date.now();
await p.getByText(/^共 5 瓶/).waitFor({timeout:40000}); console.log('read in',Date.now()-t0,'ms'); await p.waitForTimeout(500); console.log((await txt(p)).slice(0,1500)); await p.screenshot({path:OUT+'n-seen.png',fullPage:true});
ok(Object.values((await st(p)).items).filter(x=>x.custom).length===0,'nothing added by itself');
// add the 1st by typed name with own picture
const li=p.locator('main li').filter({hasText:'第 1 瓶'}).first(); const mine=li.getByText('都不是？输入名称'); if(await mine.count())await mine.click(); await li.getByRole('textbox').fill('我的鱼油'); await p.waitForTimeout(700); await li.getByRole('button',{name:'以「我的鱼油」添加'}).click(); await p.waitForTimeout(900);
const other=p.getByText('是另一瓶，继续添加'); if(await other.count()){await other.first().click();await p.waitForTimeout(900)}
await p.waitForTimeout(700);let s=await st(p); let it=Object.values(s.items).find(x=>x.name==='我的鱼油'); ok(!!it?.photoId&&it.verified===false,'added with own picture, unverified');
ok(out.length===0&&sent.length===0,'nothing left the page '+out.slice(0,2)+sent.slice(0,2)); ok(await wide(p)<=0,'no sideways scroll');
// picture on journal and today; backup and new phone
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.onboarded=true;s.routineSince='2026-12-20';const id=Object.keys(s.items).find(i=>s.items[i].name==='我的鱼油');s.items[id].moment='morning';localStorage.setItem(k,JSON.stringify(s))},KEY);
await p.goto(B+'/journal'); await p.waitForTimeout(800); ok(await p.locator('[data-picture=own-photo]').count()>0,'own picture in the Journal'); await p.goto(B+'/'); await p.waitForTimeout(800); ok(await p.locator('[data-picture=own-photo]').count()>0,'own picture on Today'); await p.screenshot({path:OUT+'n-today.png'});
await p.goto(B+'/journal?v=backup'); const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'保存备份文件'}).click()]); await dl.saveAs(OUT+'ph.json'); ok(/data:image\/jpeg/.test(fs.readFileSync(OUT+'ph.json','utf8')),'picture is in the backup');
const c2=await b.newContext({viewport:{width:390,height:760},isMobile:true,hasTouch:true,locale:'zh-CN'}); const q=await c2.newPage(); await q.goto(B+'/onboarding?restore=1'); await q.setInputFiles('input[type=file]',OUT+'ph.json'); await q.getByRole('button',{name:'恢复这份备份'}).click(); await q.waitForURL(B+'/'); await q.waitForTimeout(900); ok(await q.locator('[data-picture=own-photo]').count()>0,'new phone shows the picture');
ok(errs.length===0,'no errors '+errs.slice(0,2)); console.log(bad?bad+' FAIL':'ALL PASS'); await b.close();
