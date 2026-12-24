// How many each time: from the label to Today, by the person's own hand, and from a photo of the back. The back labels here are typeset for this
// check and photographed by nobody: they show that the reading works, not how it does on a curved, shiny bottle.
import {start,B,OUT,st,txt,KEY,wide} from './lib.mjs';
setTimeout(()=>{console.log('FAIL timeout');process.exit(1)},85000);
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,v?'':x)};
const D='2026-12-23',AT=new Date(D+'T08:40:00-05:00');
const it=(name,more={})=>({name,included:true,sure:true,backPhoto:false,verified:false,amount:0,food:'any',since:'',custom:true,moment:'morning',amountText:'',photoId:null,...more});
const seen=(named,more={})=>({brand:null,ids:[],own:[],inside:[],named,...more});
const mk=async(items,more={})=>{const x=await start();x.c.setDefaultTimeout(8000);
 const p=await x.c.newPage();await p.clock.setFixedTime(AT);await p.goto(B+'/onboarding');
 /* The five sample bottles are taken off the list. */
 await p.evaluate(([k,v])=>{const s=JSON.parse(localStorage.getItem(k)||'{}');const off=Object.fromEntries(['multivitamin','omega','biosil','theanine','magnesium'].map(i=>[i,{name:i,sure:true,backPhoto:false,verified:false,amount:1,food:'any',since:'',...(s.items?.[i]??{}),included:false}]));localStorage.setItem(k,JSON.stringify({...s,...v,profile:{...s.profile,...v.profile},items:{...s.items,...off,...v.items}}))},[KEY,{onboarded:true,routineSince:'2026-12-20',photo:'none',who:'other',callName:'妈妈',meds:'no',profile:{remindersOn:true,reminderPrivacy:false,plans:Object.fromEntries(Object.keys(items).map(i=>[i,{schedule:[{from:'2026-12-20',rule:{kind:'daily'},source:'me'}]}])),...more},items,extras:Object.values(items).map(i=>i.name)}]);
 return {...x,p}};
const run=async(n,items,f,more)=>{let x;try{x=await mk(items,more);await f(x.p,x)}catch(e){bad++;console.log('FAIL',n,e.message.slice(0,400))}finally{const e=(x?.errs??[]).filter(y=>!/SecurityError/.test(y));if(e.length){bad++;console.log('FAIL',n,'errors',e.slice(0,2))}await x?.b.close()}};
const go=async(p,u='/')=>{await p.goto(B+u);await p.waitForTimeout(900)};
const dlg=p=>p.locator('dialog[open]');const btn=(q,name)=>q.getByRole('button',{name});
const item=async(p,id)=>(await st(p)).items[id];
const label=async(c,rows,file)=>{const q=await c.newPage();await q.setViewportSize({width:700,height:900});await q.setContent(`<body style="margin:40px;font:30px/1.45 Helvetica,'PingFang SC';background:#f4f1ea;color:#222">${rows.map(r=>`<p style="margin:0 0 22px">${r}</p>`).join('')}</body>`);await q.screenshot({path:OUT+file});await q.close();return OUT+file};
const FACTS=['<b>Supplement Facts</b><br>Serving Size 3 Capsules<br>Servings Per Container 30','Magnesium 250 mg'];
await Promise.all([
run('today',{ 'extra-1':it('鱼油',{seen:seen('鱼油',{like:'omega',brand:'Nordic Naturals',ids:[321716]})}),'extra-2':it('护肝片')},async p=>{
 await go(p);let t=await txt(p);ok('no number before it is confirmed',!/\d\s*粒/.test(t),t);ok('one way to the amount, with a label or without',(t.match(/核对用量/g)||[]).length>=2,t);
 ok('no paragraph that repeats the list',!/来看看|过 10 分钟|过 30 分钟/.test(t),t);
 await btn(p,/这 2 样都吃了/).click();await p.waitForTimeout(400);let s=await st(p);ok('the group is recorded without any amount',Object.values(s.intake[D]).filter(x=>x.mark==='taken').length===2);ok('and that confirms no amount',!s.items['extra-1'].verified&&!s.items['extra-2'].verified&&!s.items['extra-1'].amountText);
 await p.reload();await p.waitForTimeout(700);ok('it is there after a reload',Object.keys((await st(p)).intake[D]).length===2);
 const open=btn(p,/展开早饭后/);if(await open.count())await open.first().click();await p.waitForTimeout(400);await p.getByRole('checkbox',{name:/鱼油/}).first().click();await p.waitForTimeout(500);ok('one of them can be taken back',Object.keys((await st(p)).intake[D]).length===1);
 ok('the button counts what is left',await btn(p,'这 1 样吃了').count()===1,await txt(p));
 await btn(p,/核对用量/).first().click();await p.waitForTimeout(500);const d=await dlg(p).innerText();ok('the sheet: product, label, amount',/Ultimate Omega/.test(d)&&/标签建议/.test(d)&&/每次 2 粒，每天 1 次，随餐吃/.test(d),d);
 await btn(dlg(p),'和我的瓶子一致').click();await p.waitForTimeout(500);const o=await item(p,'extra-1');ok('confirmed with one tap, and where it came from',o.verified&&o.amountText==='2 粒'&&o.food==='with'&&o.fromLabel.same&&o.fromLabel.source.labelId===321716);ok('Today says it at once',/每次 2 粒[^·]*· 随餐吃/.test((await txt(p)).replace(/\s+/g,' ')),await txt(p));
 ok('no sideways scroll',await wide(p)<=0);await p.screenshot({path:OUT+'dose-today.png'});}),
run('snooze',{ 'extra-1':it('护肝片')},async p=>{await go(p);await btn(p,'稍后提醒').click();await p.waitForTimeout(400);ok('稍后提醒 opens the times',await dlg(p).isVisible());const pick=dlg(p).getByText(/分钟/).first();await pick.click();await p.waitForTimeout(500);ok('and it is put off, nothing recorded',!Object.keys((await st(p)).intake?.[D]??{}).length&&/再提醒|提醒/.test(await txt(p)));}),
run('days not confirmed',{ 'extra-1':it('护肝片') },async p=>{await go(p);ok('no 稍后提醒 where nothing rings, and it can still be recorded',await btn(p,'稍后提醒').count()===0&&await btn(p,'这 1 样吃了').count()===1);},{plans:{}}),
run('own way',{ 'extra-1':it('鱼油',{seen:seen('鱼油',{like:'omega',brand:'Nordic Naturals',ids:[321716]})})},async p=>{
 await go(p);await btn(p,/核对用量/).click();await btn(dlg(p),'修改').click();await p.waitForTimeout(300);ok('the label stays in sight',/标签写/.test(await dlg(p).innerText()));
 await dlg(p).locator('input[type=text]').fill('1');ok('another number is said, not refused',/和标签写的不一样/.test(await dlg(p).innerText()));await btn(dlg(p),'就这样记').click();await p.waitForTimeout(500);
 const o=await item(p,'extra-1');ok('her own number, the label kept apart',o.amountText==='1 粒'&&o.verified&&o.fromLabel.same===false&&o.fromLabel.way.day[0]===2);await p.reload();await p.waitForTimeout(700);ok('Today shows hers after a reload',/每次 1 粒/.test(await txt(p)));}),
run('which bottle',{ 'extra-1':it('茶氨酸',{seen:seen('茶氨酸')}),'extra-2':it('甘氨酸镁',{seen:seen('甘氨酸镁',{like:'magnesium',brand:'Nordic Naturals'})})},async p=>{
 await go(p);await p.locator('div.grid',{hasText:'茶氨酸'}).last().getByText('核对用量').click();await p.waitForTimeout(400);let d=await dlg(p).innerText();ok('no maker read: first the bottle, no number yet',/是这一瓶吗/.test(d)&&!/每次/.test(d),d);
 await btn(dlg(p),'不是').click();await p.waitForTimeout(400);d=await dlg(p).innerText();ok('not that one: no suggestion, three ways on',/没有查到/.test(d)&&/拍一下瓶身背面/.test(d)&&/手动填写/.test(d)&&/以后再说/.test(d),d);
 await btn(dlg(p),'以后再说').first().click();await p.waitForTimeout(400);ok('and it can wait',!(await item(p,'extra-1')).verified);
 await btn(p,/核对用量.*甘氨酸镁/).first().click();await p.waitForTimeout(400);ok('the maker\'s own page stands behind the magnesium',/每次 3 粒/.test(await dlg(p).innerText()));await btn(dlg(p),'不是这个产品').click();await p.waitForTimeout(400);ok('不是这个产品 takes it away',/没有查到/.test(await dlg(p).innerText())&&!(await item(p,'extra-2')).seen.like);}),
run('formulas',{ 'extra-1':it('鱼油',{seen:seen('鱼油',{brand:'Nordic Naturals',ids:process.env.IDS?JSON.parse(process.env.IDS):[321716,303022]})})},async p=>{
 await go(p);await btn(p,/核对用量/).click();await dlg(p).getByText('先确认是哪一款').waitFor();await p.waitForTimeout(1500);const d=await dlg(p).innerText();ok('labels that disagree: the product is asked, no number',/都不是，或看不出来/.test(d)&&!/每次 \d/.test(d),d);
 await dlg(p).locator('li button').first().click();await p.waitForTimeout(600);ok('then the one she chose',/标签建议/.test(await dlg(p).innerText())&&!(await item(p,'extra-1')).verified);}),
run('back photo',{ 'extra-1':it('护肝片'),'extra-2':it('某某片')},async(p,{c})=>{
 const en=await label(c,[...FACTS,'<b>Suggested Use:</b> Take two capsules twice daily with food.','WARNING: Consult your physician if pregnant.'],'back-en.png'),none=await label(c,[...FACTS,'Store in a cool, dry place.'],'back-none.png'),cn=await label(c,['<b>成分</b>：鱼油 1000 毫克','<b>食用方法</b>：每日1次，每次2粒，随餐食用','<b>注意事项</b>：孕妇不宜'],'back-cn.png');
 await go(p);await btn(p,/核对用量/).first().click();const file=()=>dlg(p).locator('input[type=file]').first();const settled=()=>p.waitForFunction(()=>!/正在/.test(document.querySelector('dialog[open]')?.innerText||'正在'),null,{timeout:40000});
 await file().setInputFiles(none);await p.waitForTimeout(300);await settled();let d=await dlg(p).innerText();ok('no directions on it: says so, no number',/没读清服用方法/.test(d)&&!/每次 \d/.test(d),d);
 await file().setInputFiles(en);await p.waitForTimeout(300);await settled();d=await dlg(p).innerText();ok('English back label is read, with its words to compare',/照片上读到/.test(d)&&/每次 2 粒，每天 2 次，随餐吃/.test(d)&&/two capsules/i.test(d)&&!/WARNING/.test(d),d);ok('nothing is saved by reading',!(await item(p,'extra-1')).verified);await p.screenshot({path:OUT+'dose-back.png'});
 await file().setInputFiles(cn);await p.waitForTimeout(300);await settled();d=await dlg(p).innerText();ok('Chinese back label',/每次 2 粒，每天 1 次，随餐吃/.test(d),d);await btn(dlg(p),'和我的瓶子一致').click();await p.waitForTimeout(500);const o=await item(p,'extra-1');ok('kept as read from a photo',o.verified&&o.amountText==='2 粒'&&o.fromLabel.source.kind==='photo');
 const kept=await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('pill-reminder-photos');q.onsuccess=()=>{const db=q.result,n=[...db.objectStoreNames];if(!n.length)return r(0);const c=db.transaction(n[0]).objectStore(n[0]).count();c.onsuccess=()=>r(c.result)};q.onerror=()=>r(0)}));ok('the photo is not kept',kept===0,kept);}),
]);console.log(bad?bad+' FAILED':'ALL PASS');process.exit(0)
