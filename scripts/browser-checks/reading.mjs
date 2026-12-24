// What a supplement is, what it does and what to watch for, against scripts/reading-example.mjs. usage: BASE=http://localhost:3251 node reading.mjs
import {start,B,OUT,KEY,st,wide} from './lib.mjs';
setTimeout(()=>{console.log('FAIL timeout');process.exit(1)},110000);
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,v?'':String(x).slice(0,500))};
const run=async(n,f,o)=>{const x=await start(o);x.c.setDefaultTimeout(8000);const p=await x.c.newPage();try{await p.goto(B+'/');await p.waitForTimeout(900);await f(p)}catch(e){bad++;console.log('FAIL',n,e.message.slice(0,400))}finally{const e=x.errs.filter(y=>!/404|SecurityError/.test(y));if(e.length){bad++;console.log('FAIL',n,'errors',e.slice(0,2))}await x.b.close()}};
const D=p=>p.locator('dialog[open]');const open=async(p,n)=>{await p.locator(`h3 button[aria-label*="${n}"]`).first().click();await p.waitForTimeout(350)};
const shut=async p=>{await D(p).getByRole('button',{name:'关闭'}).click();await p.waitForTimeout(250)};
const one=async(p,n)=>{await open(p,n);const t=await D(p).innerText();ok(`${n}: what it is, what it does and what to watch for stand open`,/这是什么？\n+[^\n]{12,}/.test(t)&&/有什么用？\n/.test(t)&&/需要留意/.test(t),t);
 ok(`${n}: no number`,!/试验|安慰剂|\d+ ?(人|位|%)/.test(t.split('这是什么')[1]),t);ok(`${n}: the definition is on the first screen of a small phone, the first effect on that of a usual one`,await p.evaluate(()=>{const l=document.querySelector('dialog[open] [data-learn]');return l.querySelector('p').getBoundingClientRect().bottom<=innerHeight&&l.querySelector('h4').getBoundingClientRect().bottom<=844}));
 ok(`${n}: sources closed`,!await D(p).getByRole('link').first().isVisible().catch(()=>false));await D(p).getByText('参考资料').first().click();await p.waitForTimeout(120);ok(`${n}: a press shows them`,await D(p).getByRole('link').first().isVisible());ok(`${n}: no sideways scroll`,await D(p).evaluate(d=>d.scrollWidth<=d.clientWidth));await shut(p)};
const many=(...ns)=>run(ns.join(),async p=>{for(const n of ns)await one(p,n)});
await Promise.all([many('甘氨酸镁','鱼油','维生素D3','维生素K2','复合维生素','茶氨酸'),many('BioSil','钙','维生素C','维生素B族','维生素B12','维生素E'),many('叶酸','铁','锌','益生菌','辅酶Q10','叶黄素'),many('氨糖','褪黑素','胶原蛋白','磷虾油','护肝片','奶蓟')]);
await Promise.all([
 run('record and undo',async p=>{const before=JSON.stringify(await st(p));await open(p,'甘氨酸镁');let t=await D(p).innerText();ok('unconfirmed amount: no number',/核对用量/.test(t)&&!/\d ?粒/.test(t.split('这是什么')[0]),t);
  await p.keyboard.press('Escape');await p.waitForTimeout(300);ok('Escape on the first screen closes it',!await D(p).count());ok('reading changes nothing stored',JSON.stringify(await st(p))===before);
  await p.getByRole('checkbox',{name:/甘氨酸镁/}).click();await p.waitForTimeout(500);await open(p,'甘氨酸镁');t=await D(p).innerText();ok('taken: time and undo',/\d\d:\d\d 已记录/.test(t)&&await D(p).locator('[data-part=record] [role=checkbox]').getAttribute('aria-checked')==='true',t);
  await D(p).locator('[data-part=record] [role=checkbox]').click();await p.waitForTimeout(500);const s=await st(p);ok('undo takes the record away',!Object.values(s.intake).some(d=>Object.keys(d).length));}),
 run('warnings about my medicines',async p=>{const top=async n=>{await open(p,n);const r=await D(p).evaluate(d=>{const m=d.querySelector('[data-mine]'),h=[...d.querySelectorAll('h3')].find(x=>x.textContent==='这是什么？');return {mine:m?.innerText??'',above:!!m&&m.getBoundingClientRect().top<h.getBoundingClientRect().top,rest:d.querySelector('[data-ask]').innerText}});await shut(p);return r};
  let r=await top('鱼油');ok('nothing said about medicines: the warning stands below, open',!r.mine&&/华法林/.test(r.rest),JSON.stringify(r));
  for(const v of ['yes','unsure']){await p.evaluate(([k,v])=>{const s=JSON.parse(localStorage.getItem(k));s.thinner=v;localStorage.setItem(k,JSON.stringify(s))},[KEY,v]);await p.reload();await p.waitForTimeout(900);
   for(const n of ['鱼油','维生素K2','氨糖','复合维生素']){r=await top(n);ok(`${v}: ${n} warns above the answer, once`,r.above&&/华法林/.test(r.mine)&&!r.rest.includes(r.mine.split('\n')[0]),JSON.stringify(r))}}}),
 run('check the bottle',async p=>{await open(p,'甘氨酸镁');await D(p).locator('[data-part=dose] button').first().click();await p.waitForTimeout(600);const t=await D(p).last().innerText();ok('核对用量 opens the amount sheet on top of the page',await D(p).count()===2&&/标签|瓶/.test(t)&&!/这是什么/.test(t),t)}),
]);
await Promise.all([
 run('large text, narrow phone',async p=>{await p.addStyleTag({content:'html{font-size:130%!important}'});for(const n of ['维生素D3','护肝片','复合维生素']){await open(p,n);ok(n+': first screen fits 320 wide',await D(p).evaluate(d=>d.scrollWidth<=d.clientWidth));await shut(p)}ok('page too',await wide(p)<=0)},{viewport:{width:320,height:640}}),
 ...['维生素K2','BioSil'].map(n=>run('Journal '+n,async p=>{await p.goto(B+'/journal');await p.waitForTimeout(900);await p.getByRole('button',{name:new RegExp(n)}).first().click();await p.waitForTimeout(600);
 const t=await p.locator('body').innerText();ok(n+': the same text stands on its page',/这是什么/.test(t)&&/有什么用/.test(t)&&/需要留意/.test(t),t);ok(n+': page no wider than the phone',await wide(p)<=0);})),
]);
console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0)
