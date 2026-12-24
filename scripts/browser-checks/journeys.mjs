import {start,B,OUT,st,txt,KEY,wide} from './lib.mjs';
setTimeout(()=>{console.log('FAIL timeout');process.exit(1)},55000);
const T='2026-12-23T09:10:00-05:00';const D='2026-12-23';let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,x)};
const go=async(p,ms=700)=>{await p.clock.runFor(ms);await p.waitForTimeout(150)};
const open=async(c,url='/',t=T)=>{const p=await c.newPage();await p.clock.install({time:new Date(t)});await p.goto(B+url);await go(p,1200);return p};
const seeded=async(s)=>{const x=await start();await x.c.addInitScript(([k,v])=>{try{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v))}catch{}},[KEY,s]);return x};
const base={onboarded:true,routineSince:'2026-12-20',photo:'sample',who:'self'};
const run=async(n,f)=>{let x;try{x=await f()}catch(e){bad++;console.log('FAIL',n,e.message.slice(0,600))}finally{await x?.close?.()}};
const btn=(p,n,exact=true)=>p.getByRole('button',{name:n,exact});
await Promise.all([
run('duplicate+interrupt',async()=>{const {b,c}=await start();const p=await open(c,'/onboarding');await btn(p,'手动添加').click();await go(p);
 const q=p.getByPlaceholder('搜索品牌、产品或成分');for(let i=0;i<2;i++){await q.fill('妈妈的钙片');await go(p);const a=p.getByRole('button',{name:/手动添加「/});if(await a.count()){await a.first().click();await go(p)}}
 ok('same name is added once',(await st(p)).extras.length===1,JSON.stringify((await st(p)).extras));
 await p.getByRole('button',{name:'确认并继续'}).click();await go(p);await btn(p,'改').click();await btn(p,'家人').click();await go(p);await p.close();const r=await open(c,'/');await r.waitForTimeout(400);ok('interrupted setup resumes past step one',/step=/.test(r.url()),r.url());ok('answers kept',(await st(r)).who==='other'&&(await st(r)).extras.length===1);return b}),
run('medicine',async()=>{const {b,c}=await seeded({...base,meds:'no',thinner:null,bp:null});const p=await open(c,'/journal?v=health');
 await p.getByRole('radiogroup',{name:/处方药/}).getByRole('radio',{name:'是',exact:true}).check();await go(p);const g=p.getByRole('radiogroup',{name:/抗凝/});await g.getByRole('radio',{name:'是',exact:true}).check();await go(p);const s=await st(p);ok('medicine change flags supplements to look at again',s.thinner==='yes'&&s.profile.needsReview.length>0,s.profile.needsReview);
 ok('medicine change moves nothing',JSON.stringify(s.overrides)==='{}'&&Object.keys(s.intake).length===0);return b}),
run('pause+history',async()=>{const {b,c}=await seeded({...base,intake:{'2026-12-22':{'morning:omega':{mark:'taken',at:'2026-12-22T13:40:00.000Z'}}}});const p=await open(c,'/journal?s=omega');await p.getByRole('radio',{name:'暂停',exact:true}).check();await go(p);
 ok('paused is off Today',!(await txt(await open(c,'/'))).includes('鱼油'));const h=await open(c,'/journal?v=calendar');await h.getByRole('button',{name:/12月22日/}).click();await go(h);ok('yesterday keeps the paused record',(await txt(h)).includes('鱼油'));
 await h.getByRole('button',{name:/鱼油/}).click();await go(h);await h.getByRole('radio',{name:'未服用',exact:true}).check();await go(h);const r=(await st(h)).intake['2026-12-22']['morning:omega'];ok('yesterday can be corrected and says so',r.mark==='skipped'&&r.edited===true);
 await btn(h,/清除记录/,false).first().click();await go(h);ok('and cleared',!((await st(h)).intake['2026-12-22']||{})['morning:omega']);return b}),
run('today-marks',async()=>{const {b,c}=await seeded(base);const p=await open(c,'/');await p.getByRole('button',{name:/^鱼油，看说明/}).click();await go(p);await p.getByRole('dialog').getByRole('button',{name:/不确定|记不清|吃没吃/}).first().click();await go(p);await p.screenshot({path:OUT+'j-unsure.png'});const t=await p.getByRole('dialog').last().innerText();ok('unsure sheet never says take it again',!/再吃一次|补吃/.test(t.replace(/(别|不要|不用|先别)[^。]*(再吃|补)/g,'')),t.replace(/\n+/g,' | ').slice(0,200));return b}),
run('family',async()=>{const {b,c}=await seeded({...base,meds:'yes',thinner:'yes'});const f=await open(c,'/journal?v=family-preview');const t=await txt(f);await f.screenshot({path:OUT+'j-family.png'});ok('old address opens sharing',t.includes('分享给家人'));ok('sharing page holds no medicine',!/抗凝|华法林|降压/.test(t));return b}),
run('photo',async()=>{const {b,c}=await start();const p=await open(c,'/onboarding');const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.getByText('拍下瓶身',{exact:true}).last().click()]);await fc.setFiles('/Users/mac/dev/pill-reminder/docs/reference/mom-supplements.webp');await go(p);await p.waitForTimeout(400);const t=await txt(p);ok('photo path is honest and leads on by itself',/正在看照片|对照一下瓶子/.test(t)&&/手动添加|自己添加/.test(t),p.url());ok('photo is not saved',!JSON.stringify(await st(p)).includes('blob:'));return b}),
run('offline-requests',async()=>{const {b,c}=await seeded(base);const out=[];c.on('request',r=>{const u=new URL(r.url());if(!r.url().startsWith('data:')&&!r.url().startsWith('blob:')&&u.origin!==new URL(B).origin)out.push(r.url())});for(const u of ['/','/journal','/journal?s=omega','/journal?v=family','/journal?v=family-preview'])await open(c,u);ok('nothing is sent to another server',out.length===0,out.slice(0,3));return b}),
]);console.log(bad?`${bad} FAILED`:'ALL PASS');process.exit(bad?1:0);
