// What a supplement does, what it did in people and the study behind it, against scripts/reading-example.mjs. usage: BASE=http://localhost:3251 node reading.mjs
import {start,B,OUT,KEY,st,wide} from './lib.mjs';
setTimeout(()=>{console.log('FAIL timeout');process.exit(1)},110000);
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,v?'':String(x).slice(0,500))};
const run=async(n,f,o)=>{const x=await start(o);x.c.setDefaultTimeout(8000);const p=await x.c.newPage();try{await p.goto(B+'/');await p.waitForTimeout(900);await f(p)}catch(e){bad++;console.log('FAIL',n,e.message.slice(0,400))}finally{const e=x.errs.filter(y=>!/404|SecurityError/.test(y));if(e.length){bad++;console.log('FAIL',n,'errors',e.slice(0,2))}await x.b.close()}};
const D=p=>p.locator('dialog[open]');const open=async(p,n)=>{await p.locator(`h3 button[aria-label*="${n}"]`).first().click();await p.waitForTimeout(350)};
const back=async p=>{await D(p).getByRole('button',{name:/^回到/}).click();await p.waitForTimeout(200)};
const shut=async p=>{await D(p).getByRole('button',{name:'关闭'}).click();await p.waitForTimeout(250)};
/* Where an answer ends, in screens from the top. */
const depth=(p,q)=>p.evaluate(q=>{const d=document.querySelector('dialog[open]'),b=d.querySelector(`[data-q="${q}"]`);return (b.previousElementSibling.getBoundingClientRect().bottom+d.scrollTop)/innerHeight},q);
const one=async(p,n)=>{await open(p,n);const t=await D(p).innerText(),qs=await D(p).locator('[data-q]').evaluateAll(x=>x.map(e=>e.dataset.q));
 ok(`${n}: 1 to 3 answers`,qs.length>=1&&qs.length<=3,qs);ok(`${n}: 主要作用, every answer and what to watch for stand open`,/主要作用\n+[^\n]{8,}。/.test(t)&&(t.match(/？\n+[^\n]{12,}。\n+查看研究详情/g)||[]).length===qs.length&&/需要留意/.test(t),t);
 ok(`${n}: the first benefit is on the first screen`,await depth(p,qs[0])<=1,await depth(p,qs[0]));ok(`${n}: no study words before a press, sources closed`,!/研究怎么做的|查看研究原文/.test(t)&&!await D(p).getByRole('link').first().isVisible().catch(()=>false));
 for(const q of qs){await D(p).locator(`[data-q="${q}"]`).click();await p.waitForTimeout(120);const s=await D(p).innerText();ok(`${n}/${q}: who, size, limits, original`,/研究怎么做的/.test(s)&&/差别有多大/.test(s)&&/这项研究的局限/.test(s)&&/查看研究原文/.test(s),s);
  const bars=await D(p).locator('[data-bar]').evaluateAll(x=>x.map(e=>[+e.dataset.bar,e.getBoundingClientRect().width]));if(bars.length)ok(`${n}/${q}: bars to scale`,bars.every(b=>Math.abs(b[0]/bars[0][0]-b[1]/bars[0][1])<.03),bars);
  ok(`${n}/${q}: starts at the top, no sideways scroll`,await D(p).evaluate(d=>d.scrollTop===0&&d.scrollWidth<=d.clientWidth));await back(p);ok(`${n}/${q}: back to the answer it came from`,await p.evaluate(()=>document.activeElement?.dataset.q)===q)}await shut(p)};
const plain=n=>run(n,async p=>{await open(p,n);const t=await D(p).innerText();ok(`${n}: what it is, what it does and what to watch for stand open`,/这是什么\n+[^\n]{20,}/.test(t)&&/有什么用\n/.test(t)&&/需要留意/.test(t),t);ok(`${n}: no study, no number, nothing to press`,!/研究|试验|安慰剂|\d+ ?(人|位|%)/.test(t.split('这是什么')[1])&&!await D(p).locator('[data-q]').count(),t);
 ok(`${n}: the first use is on the first screen`,await p.evaluate(()=>document.querySelector('dialog[open] h4').nextElementSibling.getBoundingClientRect().bottom<=innerHeight));ok(`${n}: sources closed`,!await D(p).getByRole('link').first().isVisible().catch(()=>false));await p.screenshot({path:OUT+`plain-${n}.png`});await shut(p)});
const many=(...ns)=>run(ns.join(),async p=>{for(const n of ns)await one(p,n)});
await Promise.all([plain('甘氨酸镁'),plain('鱼油'),many('维生素D3','维生素K2','复合维生素','茶氨酸'),many('BioSil','钙','维生素C','维生素B族','维生素B12','维生素E'),many('叶酸','铁','锌','益生菌','辅酶Q10','叶黄素'),many('氨糖','褪黑素','胶原蛋白','磷虾油','护肝片','奶蓟')]);
await Promise.all([
 run('record and undo',async p=>{const before=JSON.stringify(await st(p));await open(p,'甘氨酸镁');let t=await D(p).innerText();ok('unconfirmed amount: no number',/核对瓶身/.test(t)&&!/\d ?粒/.test(t.split('这是什么')[0]),t);
  await p.keyboard.press('Escape');await p.waitForTimeout(300);ok('Escape on the first screen closes it',!await D(p).count());ok('reading changes nothing stored',JSON.stringify(await st(p))===before);
  await p.getByRole('checkbox',{name:/甘氨酸镁/}).click();await p.waitForTimeout(500);await open(p,'甘氨酸镁');t=await D(p).innerText();ok('taken: time and undo',/\d\d:\d\d 已记录/.test(t)&&/撤销/.test(t),t);
  await D(p).getByRole('button',{name:'撤销'}).click();await p.waitForTimeout(500);const s=await st(p);ok('undo takes the record away',!Object.values(s.intake).some(d=>Object.keys(d).length));}),
 run('warnings about my medicines',async p=>{const top=async n=>{await open(p,n);const r=await D(p).evaluate(d=>{const m=d.querySelector('[data-mine]'),h=[...d.querySelectorAll('h3')].find(x=>/主要作用|这是什么/.test(x.textContent));return {mine:m?.innerText??'',above:!!m&&m.getBoundingClientRect().top<h.getBoundingClientRect().top,rest:d.querySelector('[data-ask]').innerText}});await shut(p);return r};
  let r=await top('鱼油');ok('nothing said about medicines: the warning stands below, open',!r.mine&&/华法林/.test(r.rest),JSON.stringify(r));
  for(const v of ['yes','unsure']){await p.evaluate(([k,v])=>{const s=JSON.parse(localStorage.getItem(k));s.thinner=v;localStorage.setItem(k,JSON.stringify(s))},[KEY,v]);await p.reload();await p.waitForTimeout(900);
   for(const n of ['鱼油','维生素K2','氨糖','复合维生素']){r=await top(n);ok(`${v}: ${n} warns above the answer, once`,r.above&&/华法林/.test(r.mine)&&!r.rest.includes(r.mine.split('\n')[0]),JSON.stringify(r))}}}),
 run('escape in a study',async p=>{await open(p,'维生素E');await D(p).locator('[data-q=heart]').click();await p.waitForTimeout(200);await p.keyboard.press('Escape');await p.waitForTimeout(250);ok('Escape in a study goes to the first screen',await D(p).locator('[data-q]').count()===3);await shut(p);ok('× closes it',!await D(p).count());}),
 run('check the bottle',async p=>{await open(p,'甘氨酸镁');await D(p).getByRole('button',{name:'核对瓶身'}).click();await p.waitForTimeout(600);const t=await D(p).innerText();ok('核对瓶身 opens the amount sheet',await D(p).count()===1&&/标签|瓶/.test(t)&&!/这是什么/.test(t),t)}),
]);
await Promise.all([
 run('large text, narrow phone',async p=>{await p.addStyleTag({content:'html{font-size:130%!important}'});for(const n of ['维生素D3','护肝片','复合维生素']){await open(p,n);ok(n+': first screen fits 320 wide',await D(p).evaluate(d=>d.scrollWidth<=d.clientWidth));await D(p).locator('[data-q]').first().click();await p.waitForTimeout(150);ok(n+': study fits 320 wide',await D(p).evaluate(d=>d.scrollWidth<=d.clientWidth));await back(p);await shut(p)}ok('page too',await wide(p)<=0)},{viewport:{width:320,height:640}}),
 ...[['维生素K2','bone'],['BioSil','hair']].map(([n,q])=>run('Journal '+n,async p=>{await p.goto(B+'/journal');await p.waitForTimeout(900);await p.getByRole('button',{name:new RegExp(n)}).first().click();await p.waitForTimeout(600);
 const tab=p.getByRole('radio',{name:'补剂说明'});if(await tab.count()){await tab.first().click();await p.waitForTimeout(300)}
 const t=await p.locator('body').innerText();ok(n+': the answers stand on its page',/主要作用/.test(t)&&await p.locator(`[data-q=${q}]`).count()===1,t);ok(n+': so does what to watch for',/需要留意/.test(t));await p.screenshot({path:OUT+`reading-journal-${q}.png`,fullPage:true});
 await p.locator(`[data-q=${q}]`).click();await p.waitForTimeout(400);ok(n+': the study opens',/研究怎么做的/.test(await D(p).innerText()));await back(p);ok(n+': back closes it, on the answer it came from',!await D(p).count()&&await p.evaluate(()=>document.activeElement?.dataset.q)===q);ok(n+': page no wider than the phone',await wide(p)<=0);})),
]);
console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0)
