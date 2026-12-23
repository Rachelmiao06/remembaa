import {start,B,OUT,KEY,st,txt,wide} from './lib.mjs'; import fs from 'fs';
const {b,c,errs}=await start({acceptDownloads:true}); let bad=0; const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m); if(!v)bad++};
const d=n=>{const x=new Date(Date.now()+n*864e5);const p=v=>String(v).padStart(2,'0');return x.toLocaleDateString('sv',{timeZone:'America/New_York'})};
const seed=()=>({onboarded:true,routineSince:d(-6),photo:'sample',who:'other',callName:'妈咪',extras:[],intake:{[d(-2)]:{'morning:omega':{mark:'taken',at:d(-2)+'T12:40:00Z'}},[d(-1)]:{'morning:omega':{mark:'skipped',at:d(-1)+'T12:40:00Z'}},[d(0)]:{'morning:omega':{mark:'taken',at:d(0)+'T12:40:00Z'}}}});
const p=await c.newPage(); await p.goto(B+'/onboarding'); await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[KEY,seed()]);
await p.goto(B+'/journal?v=family'); await p.waitForSelector('img[alt*="记得咩"]'); await p.waitForTimeout(400);
await p.screenshot({path:OUT+'share.png',fullPage:true});
const pic=async n=>{const u=await p.evaluate(async()=>{const r=await fetch(document.querySelector('img[alt*="记得咩"]').src);const b=await r.blob();return await new Promise(o=>{const f=new FileReader();f.onload=()=>o(f.result);f.readAsDataURL(b)})});fs.writeFileSync(OUT+n,Buffer.from(u.split(',')[1],'base64'))};
await pic('pic-today.png'); const alt=await p.getAttribute('img[alt*="记得咩"]','alt'); console.log(alt); ok(!/鱼油|妈咪/.test(alt),'no names by default');
await p.locator('label',{hasText:'近 7 天'}).click(); await p.waitForTimeout(900); await pic('pic-week.png');
await p.getByLabel('想说的话').fill('周末回家吃饭，给你带了柿子。'); await p.getByText('写上补剂名称').click(); await p.locator('label',{hasText:'鱼油'}).first().click(); await p.waitForTimeout(900); await pic('pic-names.png');
ok(/鱼油：/.test(await p.getAttribute('img[alt*="记得咩"]','alt')),'picked name is on it');
await p.reload(); await p.waitForSelector('img[alt*="记得咩"]'); ok(!/鱼油/.test(await p.getAttribute('img[alt*="记得咩"]','alt')),'the choice is not kept');
let [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'保存图片'}).click()]); ok(/^记得咩-.*png$/.test(dl.suggestedFilename()),'image saved '+dl.suggestedFilename());
await p.getByRole('button',{name:'复制文字'}).click(); ok(await p.getByText('文字已复制').waitFor({timeout:3000}).then(()=>1,()=>0),'text copied');
// backup
await p.goto(B+'/journal?v=backup'); await p.screenshot({path:OUT+'backup.png',fullPage:true});
[dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'保存备份文件'}).click()]); const plain=OUT+'b.json'; await dl.saveAs(plain); ok(/上次备份/.test(await txt(p)),'date of the backup kept');
await p.getByRole('switch',{name:'加密码'}).click(); await p.getByLabel(/^密码/).fill('mima123'); [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'保存备份文件'}).click()]); const lock=OUT+'l.json'; await dl.saveAs(lock); ok(!fs.readFileSync(lock,'utf8').includes('omega'),'locked file is unreadable');
// this phone moves on, then merge
await p.evaluate(([k,t])=>{const s=JSON.parse(localStorage.getItem(k));s.intake[t]={'morning:omega':{mark:'skipped',at:t+'T13:00:00Z'}};s.callName='妈妈';localStorage.setItem(k,JSON.stringify(s))},[KEY,d(0)]);
await p.reload(); await p.setInputFiles('input[type=file]',plain); await p.getByText('备份里有什么').waitFor(); await p.screenshot({path:OUT+'restore.png',fullPage:true});
ok(/1 条记录两边不同/.test(await txt(p)),'difference is told'); const before=JSON.stringify((await st(p)).intake); ok(before.includes('skipped'),'nothing changed before the button');
await p.getByRole('button',{name:'确认合并'}).click(); ok((await st(p)).intake[d(0)]['morning:omega'].mark==='skipped','merge keeps this phone');
await p.setInputFiles('input[type=file]',lock); await p.getByLabel('密码',{exact:true}).last().fill('nope'); await p.getByRole('button',{name:'打开'}).click(); await p.getByText('密码不对').waitFor(); await p.getByLabel('密码',{exact:true}).last().fill('mima123'); await p.getByRole('button',{name:'打开'}).click(); await p.getByText('备份里有什么').waitFor();
await p.locator('label',{hasText:'替换'}).click(); await p.getByRole('button',{name:'确认替换'}).click(); await p.getByText('已恢复').waitFor(); ok((await st(p)).intake[d(0)]['morning:omega'].mark==='taken','replace brings the file');
await p.getByRole('button',{name:'撤回上次恢复'}).click(); await p.getByRole('button',{name:'确认撤回'}).click(); await p.getByText('已撤回').waitFor(); ok((await st(p)).intake[d(0)]['morning:omega'].mark==='skipped','taken back');
fs.writeFileSync(OUT+'x.json','{"a":1}'); await p.setInputFiles('input[type=file]',OUT+'x.json'); ok(await p.getByText('不是记得咩的备份').waitFor({timeout:3000}).then(()=>1,()=>0),'other file refused');
// new phone
const c2=await b.newContext({viewport:{width:320,height:568},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN',timezoneId:'America/New_York'}); const q=await c2.newPage(); await q.goto(B+'/'); await q.getByRole('button',{name:'从备份恢复'}).waitFor(); await q.waitForTimeout(500); await q.screenshot({path:OUT+'welcome320.png'}); ok(await wide(q)<=0,'welcome fits 320'); await q.getByRole('button',{name:'从备份恢复'}).click(); await q.getByRole('button',{name:'选择备份文件'}).waitFor(); await q.setInputFiles('input[type=file]',plain); await q.waitForTimeout(800); await q.screenshot({path:OUT+'new.png'}); console.log(await txt(q)); await q.getByRole('button',{name:'恢复这份备份'}).click({timeout:4000}); await q.waitForURL(B+'/'); await q.getByText('妈咪').first().waitFor(); ok((await st(q)).onboarded,'new phone lands on Today with everything');
// text size
await q.goto(B+'/journal?v=about'); await q.locator('label',{hasText:'特大'}).click(); await q.waitForTimeout(200); for(const u of ['/journal?v=about','/','/journal','/journal?v=family','/journal?v=backup','/journal?s=omega','/journal?v=review','/journal?v=calendar']){await q.goto(B+u); await q.waitForTimeout(500); const w=await wide(q); ok(w<=0,'largest text at 320: '+u+(w>0?' +'+w:'')); await q.screenshot({path:OUT+'big'+u.replace(/\W+/g,'_')+'.png'})}
ok(errs.length===0,'no console errors '+errs.slice(0,3)); console.log(bad?bad+' FAIL':'ALL PASS'); await b.close(); process.exit(bad?1:0);
