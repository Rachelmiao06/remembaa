import {start,B,OUT,st,txt,KEY,wide} from './lib.mjs';
setTimeout(()=>{console.log('FAIL timeout');process.exit(1)},65000);
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,v?'':x)};
const run=async(n,f)=>{let x;try{x=await start();x.c.setDefaultTimeout(9000);await f(x)}catch(e){bad++;console.log('FAIL',n,e.message.slice(0,500))}finally{const e=(x?.errs||[]).filter(y=>!/SecurityError/.test(y));if(e.length){bad++;console.log('FAIL',n,'errors',e.slice(0,3))}await x?.b.close()}};
const wait=p=>p.waitForTimeout(700);
const open=async(c,u='/')=>{const p=await c.newPage();await p.goto(B+u);await wait(p);return p};
const own=async p=>{const s=await st(p);return Object.values(s.items).filter(i=>i.included).map(i=>i.name).join()};
const path=p=>{const u=new URL(p.url());return u.pathname+u.search};
const btn=(p,n)=>p.getByRole('button',{name:n});
const add=async(p,name)=>{await btn(p,'手动添加').first().click();await wait(p);await p.getByPlaceholder('搜索品牌、产品或成分').fill(name);await p.waitForTimeout(300);await btn(p,/手动添加「/).click();await wait(p)};
const raw=p=>p.evaluate(k=>localStorage.getItem(k),KEY);
const seedOnce=(c,s)=>c.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v))},[KEY,s]);
await Promise.all([
run('first',async({c})=>{
 for(const u of ['/','/journal','/journal?v=calendar','/alarm-poc','/onboarding?step=routine','/onboarding']){const p=await c.newPage();const seen=[];await p.exposeFunction('saw',x=>seen.push(x));await p.addInitScript(()=>{new MutationObserver(()=>{const t=document.body?.innerText||'';if(/鱼油|示例体验|甘氨酸镁/.test(t))window.saw(t.slice(0,80))}).observe(document,{childList:true,subtree:true})});
  await p.goto(B+u);const t0=Date.now();await p.waitForURL(/onboarding$/,{timeout:3000}).catch(()=>{});console.log('  redirect ms',u,Date.now()-t0);await wait(p);ok('first visit '+u+' opens setup',path(p)==='/onboarding'&&await btn(p,'手动添加').count()>0,path(p));ok('  no sample day flashes by',seen.length===0,seen[0]);if(u==='/')await p.screenshot({path:OUT+'e-first.png'});await p.reload();await wait(p);ok('  same after refresh',path(p)==='/onboarding');ok('  nothing saved by looking',await raw(p)===null);await p.close()}
 const h=await(await c.request.get(B+'/')).text();ok('the page as sent holds no sample day',!/鱼油/.test(h.replace(/<script[\s\S]*?<\/script>/g,'')));
}),
run('interrupted',async({c})=>{
 let p=await open(c);await add(p,'妈妈的钙片');
 const again=async(step,what)=>{await p.reload();await wait(p);ok(step+': refresh stays',path(p)==='/onboarding?step='+step&&await what(p),path(p));await p.close();
  for(const u of ['/','/journal','/onboarding']){const q=await open(c,u);ok(step+': reopening '+u+' resumes',path(q)==='/onboarding?step='+step&&await what(q),path(q));await q.close()}p=await open(c)};
 await again('products',async q=>(await txt(q)).includes('妈妈的钙片')&&await own(q)==='妈妈的钙片');
 await btn(p,'确认并继续').click();await wait(p);await btn(p,'改').click();await btn(p,'家人').click();await again('routine',async q=>(await st(q)).who==='other'&&(await txt(q)).includes('妈妈的钙片'));
 await p.getByRole('radio',{name:/^是的/}).check();await btn(p,'确认安排').click();await wait(p);await again('ready',async q=>/准备好啦|到点提醒你/.test(await txt(q)));
 /* Back to the start by the chevron, then the last screen is the first one again. */
 await btn(p,/返回/).first().click();await wait(p);ok('back works after reopening',path(p)==='/onboarding?step=routine',path(p));
 await btn(p,/返回/).first().click();await wait(p);await btn(p,/返回/).first().click();await wait(p);ok('back to the first screen stays there',/^\/onboarding(\?step=add)?$/.test(path(p)),path(p));
 await btn(p,'手动添加').first().click();await wait(p);ok('and the list is still there',(await txt(p)).includes('妈妈的钙片'));await p.goBack();await wait(p);ok('system back goes one screen',path(p)==='/onboarding'||path(p)==='/onboarding?step=add',path(p));await p.goForward();await wait(p);
 await btn(p,'确认并继续').click();await wait(p);await p.getByRole('radio',{name:/^是的/}).check();await btn(p,'确认安排').click();await wait(p);await btn(p,/进入今天|暂时不用/).click();await wait(p);
 ok('finishing opens Today',path(p)==='/',path(p));const t=await txt(p);ok('Today is her own list',t.includes('妈妈的钙片')&&!t.includes('鱼油')&&!t.includes('示例'),t.slice(0,200));await p.screenshot({path:OUT+'e-own.png'});
 await p.goBack().catch(()=>{});await wait(p);ok('back from Today does not reopen setup',!path(p).startsWith('/onboarding'),path(p));await p.close();
 const r=await open(c);ok('reopened: straight to Today',path(r)==='/'&&(await txt(r)).includes('妈妈的钙片'));
}),
run('returning',async({c})=>{const y='2026-12-20';const s={onboarded:true,routineSince:y,photo:'sample',who:'self',extras:['辅酶Q10'],intake:{[y]:{'morning:omega':{mark:'taken',at:y+'T13:40:00.000Z'}}},profile:{familyNote:'早点睡',sharing:{on:true,withName:'小满',dailySummary:true,routineChanges:false}}};await seedOnce(c,s);
 for(const [u,to] of [['/','/'],['/journal','/journal'],['/journal?v=calendar','/journal?v=calendar'],['/onboarding','/'],['/onboarding?step=you','/'],['/onboarding?add=1','/onboarding?add=1'],['/?moment=morning','/?moment=morning']]){const p=await open(c,u);ok('returning '+u,path(p)===to,path(p));await p.reload();await wait(p);ok('  after refresh',path(p)===to,path(p));await p.close()}
 const p=await open(c);await p.getByRole('checkbox',{name:/鱼油/}).first().click();await wait(p);const z=await st(p);ok('old records, note and list kept',z.intake[y]['morning:omega'].mark==='taken'&&z.profile.familyNote==='早点睡'&&z.extras[0]==='辅酶Q10'&&z.onboarded);ok('no demo line',!(await txt(p)).includes('正在体验示例'));
}),
run('demo',async({c})=>{const p=await open(c);await add(p,'妈妈的钙片');await btn(p,/返回/).first().click();await wait(p);const before=await raw(p);
 await btn(p,/看示例演示/).click();await wait(p);const bar=p.getByRole('complementary',{name:'示例体验'});ok('demo opens Today, labelled',path(p)==='/'&&await bar.isVisible(),path(p));await p.screenshot({path:OUT+'e-demo.png'});ok('no sideways scroll',await wide(p)<=0);
 await p.getByRole('checkbox',{name:/鱼油/}).first().click();await wait(p);await p.reload();await wait(p);ok('demo survives a refresh with its tick',await bar.isVisible()&&!/还没记/.test(await p.getByRole('checkbox',{name:/鱼油/}).first().getAttribute('aria-label')));
 await p.getByRole('link',{name:'我的手记'}).click();await wait(p);ok('Journal is labelled too',path(p)==='/journal'&&await bar.last().isVisible());await p.goto(B+'/journal?v=family');await wait(p);await p.getByRole('textbox').first().fill('示例留言');await p.goto(B+'/alarm-poc');await wait(p);ok('reminder page labelled, daily calendar off',await bar.isVisible()&&await btn(p,'添加到日历').isDisabled());
 ok('real records untouched by the demo',await raw(p)===before);ok('one real key only',(await p.evaluate(()=>Object.keys(localStorage))).length===1);
 const q=await open(c);ok('reopened: no demo, setup goes on',path(q).startsWith('/onboarding'),path(q));await q.close();
 await btn(p,'开始我的设置').click();await wait(p);ok('leaving goes to setup',path(p).startsWith('/onboarding')&&!(await txt(p)).includes('正在体验示例'),path(p));
 await btn(p,'手动添加').first().click();await wait(p);let t=await txt(p);ok('own list is hers alone',t.includes('妈妈的钙片')&&await own(p)==='妈妈的钙片',await own(p));
 await btn(p,/返回/).first().click();await wait(p);await btn(p,/看示例演示/).click();await wait(p);await p.goBack();await wait(p);ok('system back leaves the demo',path(p).startsWith('/onboarding')&&(await p.evaluate(()=>sessionStorage.getItem('pill-reminder-demo-v1')))===null,path(p));
 await btn(p,'手动添加').first().click();await wait(p);await btn(p,'确认并继续').click();await wait(p);await p.getByRole('radio',{name:/^是的/}).check();await btn(p,'确认安排').click();await wait(p);await btn(p,/进入今天|暂时不用/).click();await wait(p);const z=await st(p);
 ok('after setup: no demo tick, note or sample',Object.keys(z.intake).length===0&&!z.profile.familyNote&&!z.items.omega.included&&z.extras.join()==='妈妈的钙片'&&z.photo==='none');
}),
run('two tabs in setup',async({c})=>{await c.addInitScript(()=>{const o=Storage.prototype.setItem;window.n=0;Storage.prototype.setItem=function(...a){window.n++;return o.apply(this,a)}});const A=await open(c),N=await open(c);await add(N,'妈妈的钙片');await wait(N);const n=async()=>await A.evaluate(()=>window.n)+await N.evaluate(()=>window.n);const x=await n();await N.waitForTimeout(1000);ok('two tabs in setup leave each other alone',await n()===x,[x,await n()]);
 await btn(N,'确认并继续').click();await wait(N);await N.getByRole('radio',{name:/^是的/}).check();await btn(N,'确认安排').click();await wait(N);await btn(N,/进入今天|暂时不用/).click();await wait(N);await wait(A);ok('both end on Today with the same list',path(N)==='/'&&path(A)==='/'&&(await txt(A)).includes('妈妈的钙片'),[path(N),path(A)])}),
run('older data',async({c})=>{await seedOnce(c,{onboarded:false,photo:'none',extras:['辅酶Q10'],who:'other',callName:'爸'});const p=await open(c);await p.waitForURL(/onboarding/,{timeout:5000}).catch(()=>{});ok('unfinished older data goes to setup',path(p).startsWith('/onboarding'),path(p));await btn(p,'手动添加').first().click();await wait(p);const t=await txt(p);ok('what was added is there, samples are not',t.includes('辅酶Q10')&&await own(p)==='辅酶Q10');ok('answers kept',(await st(p)).callName==='爸'&&(await st(p)).who==='other')}),
run('unreadable',async({c})=>{await c.addInitScript(k=>{if(!localStorage.getItem('x')){localStorage.setItem('x',1);localStorage.setItem(k,'{"items":{"omega":')}},KEY);const p=await open(c);await p.getByText('以前的记录没读出来').waitFor({timeout:4000}).catch(()=>{});const t=await txt(p);ok('unreadable data: setup, and it says why',path(p)==='/onboarding'&&t.includes('以前的记录没读出来'),t.slice(0,120));await p.screenshot({path:OUT+'e-unread.png'});ok('the old text is kept',(await p.evaluate(()=>Object.entries(localStorage))).some(([k,v])=>k.includes('unreadable')&&v==='{"items":{"omega":'));await btn(p,'知道了').click();await wait(p);ok('notice can be put away',!(await txt(p)).includes('以前的记录没读出来'))}),
run('family',async({c})=>{await seedOnce(c,{onboarded:true,routineSince:'2026-12-20',photo:'sample',who:'self',profile:{sharing:{on:true,withName:'小满',dailySummary:false,routineChanges:false}}});const p=await open(c,'/journal');await p.getByRole('button',{name:/分享给家人/}).click();await wait(p);const t=await txt(p);ok('sharing: no switch, nothing sent by itself',await p.getByRole('switch',{name:/共享|分享/}).count()===0&&t.includes('不会自动发送')&&!/已同意|已开启/.test(t),t.slice(0,200))}),
]);console.log(bad?`${bad} FAILED`:'ALL PASS');process.exit(bad?1:0);
