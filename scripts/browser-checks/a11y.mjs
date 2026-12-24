import {start,B,OUT,KEY,wide} from './lib.mjs'; import fs from 'fs';
const axe=fs.readFileSync(new URL('../../node_modules/axe-core/axe.min.js',import.meta.url),'utf8');
const {b,c,errs}=await start({reducedMotion:'reduce'}); const seen={}; let n=0;
const d=n=>new Date(Date.now()+n*864e5).toLocaleDateString('sv',{timeZone:'America/New_York'});
const S={onboarded:true,routineSince:d(-6),photo:'sample',who:'other',callName:'妈咪',extras:[],intake:{[d(-1)]:{'morning:omega':{mark:'skipped',at:d(-1)+'T12:40:00Z'}}}};
const look=async(p,name)=>{await p.waitForTimeout(500);await p.evaluate(axe);
 const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,3).map(x=>x.html.slice(0,170)+' | '+(x.any[0]?.message||x.all[0]?.message||'').slice(0,140)),n:v.nodes.length}))));
 for(const v of r){n++;const k=v.impact+' '+v.id;(seen[k]??={pages:[],nodes:new Set()}).pages.push(name+'×'+v.n);v.nodes.forEach(x=>seen[k].nodes.size<4&&seen[k].nodes.add(x))}
 const small=await p.evaluate(()=>[...document.querySelectorAll('button,a,input,[role=switch],label')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(e).position==='absolute')return false;if(e.tagName==='INPUT'&&e.closest('label'))return false;return r.height<32}).map(e=>e.tagName+' '+Math.round(e.getBoundingClientRect().height)+' '+(e.innerText||e.getAttribute('aria-label')||'').slice(0,24)));
 if(small.length)console.log('small',name,small.slice(0,6).join(' ; '));
 const anim=await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length); if(anim)console.log('moving',name,anim); if(await wide(p)>0)console.log('WIDE',name)};
const p=await c.newPage(); await p.goto(B+'/'); await look(p,'welcome'); await p.getByRole('button',{name:'手动添加'}).click(); await look(p,'add');
await p.getByRole('button',{name:'鱼油'}).first().click(); await p.getByRole('button',{name:'确认并继续'}).click(); await look(p,'day'); await p.getByRole('radio',{name:/^是的/}).check(); await look(p,'draft'); await p.getByRole('button',{name:'确认安排'}).click(); await look(p,'ready');
await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[KEY,S]);
for(const [u,k] of [['/','today'],['/journal','journal'],['/journal?s=omega','omega'],['/journal?s=omega&t=learn','learn'],['/journal?s=multivitamin&check=1','check'],...['calendar','plans','about','health','reminders','family','backup','review','add'].map(v=>['/journal?v='+v,v])]){await p.goto(B+u);await look(p,k)}
await p.goto(B+'/'); await p.waitForTimeout(500); const row=p.locator('main button').filter({hasText:'鱼油'}).first(); if(await row.count()){await row.click();await look(p,'sheet')} else console.log('no row button');
for(const [k,v] of Object.entries(seen)) console.log('\n## '+k+'\n'+v.pages.join(', ')+'\n  '+[...v.nodes].join('\n  '));
console.log('\nviolations',n,'errors',errs.slice(0,3)); await b.close();
