import {start,B,OUT,KEY,wide} from './lib.mjs';
setTimeout(()=>{console.log('timeout');process.exit(1)},55000);
const base={onboarded:true,routineSince:'2026-12-20',photo:'sample',who:'self'};
const ok=(n,v)=>console.log(v?'PASS':'FAIL',n);
const mk=async(w,extra={})=>{const {b,c,errs}=await start({viewport:{width:w,height:760}});await c.addInitScript(([k,s])=>{try{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s))}catch{}},[KEY,{...base,...extra}]);const p=await c.newPage();await p.goto(B+'/journal?v=review');await p.waitForTimeout(900);return {b,p,errs}};
const shot=async(p,n)=>{const s=await p.addStyleTag({content:'nav{position:static!important}'});await p.screenshot({path:OUT+n+'.png',fullPage:true});await s.evaluate(e=>e.remove())};
await Promise.all([
(async()=>{const {b,p,errs}=await mk(390);await shot(p,'c2-main');ok('no overflow',await wide(p)<=0);
 console.log((await p.locator('main').last().innerText()).replace(/\n+/g,'\n'));
 await p.getByRole('button',{name:/^核对复合维生素/}).first().click();await p.waitForTimeout(1200);ok('opens the multivitamin',p.url().includes('s=multivitamin')&&p.url().includes('check=1'));
 ok('says what to look up',await p.getByText(/成分表（Supplement Facts）中的镁含量/).first().isVisible());await p.screenshot({path:OUT+'c2-check.png'});
 await p.goBack();await p.waitForTimeout(800);ok('back returns',await p.getByRole('heading',{name:'我的补剂搭配'}).isVisible());
 await p.getByRole('button',{name:/^填写用药情况/}).click();await p.waitForTimeout(1000);await p.screenshot({path:OUT+'c2-meds.png'});ok('medicine question in view',await p.evaluate(()=>{const d=[...document.querySelectorAll('#health-medicines')].find(d=>d.getClientRects().length);return !!d&&d.getBoundingClientRect().top>=-5&&d.getBoundingClientRect().top<250}));await p.goBack();await p.waitForTimeout(800);await p.getByRole('button',{name:'补充近况'}).click();await p.waitForTimeout(1000);ok('circumstances in view',await p.evaluate(()=>{const d=[...document.querySelectorAll('#health-context')].find(d=>d.getClientRects().length);return !!d&&d.getBoundingClientRect().top>=-5&&d.getBoundingClientRect().top<innerHeight-150}));ok('no errors',errs.length===0);await b.close()})(),
...[320,375,430].map(async w=>{const {b,p}=await mk(w);await p.getByText('核对补剂信息').click();await p.getByText('查看详细分析').click();await p.waitForTimeout(200);ok('no overflow '+w,await wide(p)<=0);await shot(p,'c2-'+w);if(w===375){await p.getByRole('button',{name:'核对鱼油'}).click();await p.waitForTimeout(900);ok('row opens its own bottle',p.url().includes('s=omega'))}await b.close()})]);process.exit(0);
