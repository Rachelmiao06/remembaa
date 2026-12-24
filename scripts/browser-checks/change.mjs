// Schedule changed after recording; double taps; reopening.
import {start,B,OUT,KEY,txt,st} from './lib.mjs';
const {b,c,errs}=await start({viewport:{width:375,height:667}}); let bad=0; const ok=(v,m,x='')=>{console.log((v?'ok   ':'FAIL ')+m,v?'':x); if(!v)bad++};
const day=n=>{const d=new Date(Date.now()+n*864e5);return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(d)};
const it=(name,moment)=>({name,included:true,sure:true,backPhoto:false,verified:true,amount:0,food:'any',since:'',custom:true,moment,amountText:'1 粒',photoId:null});
const p=await c.newPage(); await p.goto(B+'/onboarding'); await p.waitForTimeout(500);
await p.evaluate(([k,v])=>{const s=JSON.parse(localStorage.getItem(k)||'{}');localStorage.setItem(k,JSON.stringify({...s,...v}))},[KEY,{onboarded:true,routineSince:day(-5),photo:'none',who:'other',callName:'妈妈',meds:'no',extras:['护肝片'],items:{'extra-1':it('护肝片','morning')},intake:{[day(-1)]:{'morning:extra-1':{mark:'taken',at:new Date(Date.now()-864e5).toISOString()}}}}]);
await p.goto(B+'/'); await p.waitForTimeout(900);
const box=p.getByRole('button',{name:/^护肝片，(还没记|吃了|已|记)/}).or(p.getByRole('checkbox',{name:/护肝片/})).first(); await box.click(); await p.waitForTimeout(500); let s=await st(p); const key=()=>Object.keys(s.intake[day(0)]||{}).join(); ok(/extra-1/.test(key()),'recorded',JSON.stringify(s.intake)); const at=JSON.stringify(s.intake[day(0)]);
await box.dblclick(); await p.waitForTimeout(500); s=await st(p); ok(JSON.stringify(Object.keys(s.intake[day(0)]))===JSON.stringify(Object.keys(JSON.parse(at))),'a double tap ends where it began',JSON.stringify(s.intake[day(0)]));
await p.goto(B+'/journal?s=extra-1'); await p.waitForTimeout(800); await p.locator('#manage > summary').click(); await p.getByRole('radio',{name:'晚上'}).check({force:true}); await p.waitForTimeout(400); s=await st(p);
ok(s.items['extra-1'].moment==='evening','moved to the evening',s.items['extra-1'].moment); ok(Object.keys(s.intake[day(0)]).length===1&&/taken/.test(JSON.stringify(s.intake[day(0)])),"today's record stays, once",JSON.stringify(s.intake[day(0)])); ok(/taken/.test(JSON.stringify(s.intake[day(-1)])),"yesterday's record stays");
await p.goto(B+'/'); await p.waitForTimeout(800); let t=await txt(p); ok(/已记录 1 /.test(t),'Today still shows it as recorded',t.slice(0,300));
await p.getByRole('button',{name:'前一天'}).click(); await p.waitForTimeout(500); t=await txt(p); ok(/护肝片/.test(t)&&/早饭后/.test(t.slice(0,t.indexOf('护肝片')))&&!/晚饭后/.test(t.slice(0,t.indexOf('护肝片'))),'yesterday keeps its old time and record',t.slice(0,300)); await p.screenshot({path:OUT+'c-y.png'});
await p.close(); const q=await c.newPage(); await q.goto(B+'/'); await q.waitForTimeout(800); ok(/已记录 1 /.test(await txt(q)),'the same after closing and reopening');
ok(errs.length===0,'no errors',errs); console.log(bad?bad+' FAIL':'ALL PASS'); await b.close();
