import {start,B,KEY,st,txt} from './lib.mjs'; let bad=0; const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m); if(!v)bad++};
const {b,c,errs}=await start(); const S={onboarded:true,routineSince:'2026-12-01',photo:'sample',extras:[],intake:{}};
const open=async(ctx,at)=>{const p=await ctx.newPage(); await p.clock.install({time:new Date(at)}); await p.goto(B+'/onboarding'); await p.evaluate(([k,v])=>localStorage.getItem(k)||localStorage.setItem(k,JSON.stringify(v)),[KEY,S]); await p.goto(B+'/'); await p.waitForTimeout(500); return p};
const boxes=p=>p.locator('main [role=checkbox], main input[type=checkbox]');
// 23:58 -> next day, page left open
const p=await open(c,'2026-12-31T23:58:00-05:00'); ok(/31/.test(await txt(p)),'shows 31 before midnight');
await p.clock.fastForward(5*60000); await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(400); const t=await txt(p); ok(/一月/.test(t)&&!/\n31\n/.test(t),'page left open over midnight moves to 1 January: '+t.slice(0,40).replace(/\n/g,' '));
const n=await boxes(p).count(); console.log('boxes',n); await boxes(p).first().click(); await p.waitForTimeout(300); const s=await st(p); ok(Object.keys(s.intake).filter(k=>Object.keys(s.intake[k]).length).join()==='2027-01-01','recorded on the new day: '+Object.keys(s.intake));
// second tab sees it, and undoes it
const q=await open(c,'2027-01-01T09:00:00-05:00'); ok((await boxes(q).first().getAttribute('aria-checked'))==='true'||await boxes(q).first().isChecked(),'second tab shows the record'); await boxes(q).first().click(); await q.waitForTimeout(400); ok(!((await boxes(p).first().getAttribute('aria-checked'))==='true'),'first tab follows the undo');
// quick double tap
await boxes(q).nth(1).dblclick().catch(()=>{}); await q.waitForTimeout(300); console.log('after double tap',JSON.stringify((await st(q)).intake['2027-01-01']));
// travel: same record read in Shanghai
await boxes(q).first().click(); await q.waitForTimeout(200); const kept=await st(q);
const c2=await b.newContext({viewport:{width:390,height:664},isMobile:true,hasTouch:true,locale:'zh-CN',timezoneId:'Asia/Shanghai'}); const z=await c2.newPage(); await z.clock.install({time:new Date('2027-01-01T09:30:00-05:00')}); await z.goto(B+'/onboarding'); await z.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[KEY,kept]); await z.goto(B+'/'); await z.waitForTimeout(500);
ok(JSON.stringify((await st(z)).intake)===JSON.stringify(kept.intake),'travel keeps every record on its day');
// offline after opening
await c.setOffline(true); await boxes(q).nth(1).click(); await q.waitForTimeout(300); ok(Object.keys((await st(q)).intake['2027-01-01']||{}).length>=1,'recording works with no network'); await c.setOffline(false);
ok(errs.length===0,'no errors '+errs.slice(0,2)); console.log(bad?bad+' FAIL':'ALL PASS'); await b.close();
