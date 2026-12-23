import {start,B,OUT,KEY,st} from './lib.mjs';import {writeFileSync} from 'node:fs';
setTimeout(()=>{console.log('FAIL timeout');process.exit(1)},55000);
const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,v?'':x);
const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],CODE='768990016042';
const bits='101'+[...CODE.slice(0,6)].map(d=>L[d]).join('')+'01010'+[...CODE.slice(6)].map(d=>[...L[d]].map(b=>b==='1'?'0':'1').join('')).join('')+'101';
const {b,c,errs}=await start({viewport:{width:390,height:760}});const out=[];c.on('request',r=>{if(!r.url().startsWith(B)&&!/^(data|blob):/.test(r.url()))out.push(r.url())});
await c.addInitScript(([k,s])=>{try{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s))}catch{}},[KEY,{onboarded:true,routineSince:'2026-12-20'}]);
const p=await c.newPage();await p.goto(B+'/journal?v=add');await p.waitForTimeout(800);
const png=async(bars)=>{const u=await p.evaluate(([bars])=>{const c=document.createElement('canvas');c.width=1400;c.height=1000;const g=c.getContext('2d');g.fillStyle='#cfc8bd';g.fillRect(0,0,1400,1000);if(bars){g.translate(700,500);g.rotate(4*Math.PI/180);g.fillStyle='#fff';g.fillRect(-360,-200,720,400);g.fillStyle='#111';[...bars].forEach((x,i)=>{if(x==='1')g.fillRect(-285+i*6,-150,6,280)})}return c.toDataURL('image/jpeg',.85)},[bars]);return Buffer.from(u.split(',')[1],'base64')};
await p.getByText('扫条形码').click();await p.getByText('粘贴瓶身文字').click();const input=p.locator('details input[type=file]').first();
await input.setInputFiles({name:'blank.jpg',mimeType:'image/jpeg',buffer:await png('')});await p.getByText(/没有读出条形码/).waitFor({timeout:15000}).then(()=>ok('photo without bars says so',true),()=>ok('photo without bars says so',false));
await input.setInputFiles({name:'code.jpg',mimeType:'image/jpeg',buffer:await png(bits)});await p.getByText('条码 0'+CODE).waitFor({timeout:15000}).then(()=>ok('barcode photo is read on the device',true),()=>ok('barcode photo is read on the device',false));
await p.waitForTimeout(500);await p.screenshot({path:OUT+'s-scan.png'});ok('it lists a label to check',await p.getByText('待核对').count()>0);
await p.locator('textarea').fill(["NEW","CHAPTER","ONE DAILY","EVERY WOMAN'S","MULTIVITAMIN 40+","TABLET","NORDIC","NATURALS","ULTIMATE","omega®","1280 mg Omega-3s per 2 Soft Gels","60 SOFT GELS","NORDIC","NATURALS®","MAGNESIUM","glycinate","250 mg Magnesium per 3 Capsules","90 CAPSULES"].join('\n'));
await p.waitForTimeout(1200);const t=await p.locator('main').innerText();ok('pasted text: two bottles found, the third said missing',/New Chapter/.test(t)&&/Ultimate Omega/.test(t)&&/没有找到这一款/.test(t),t.slice(0,600));
await p.screenshot({path:OUT+'s-paste.png',fullPage:true});
const row=p.locator('button[aria-expanded]').filter({hasText:'New Chapter'}).first();await row.click();await p.waitForTimeout(300);for(let i=0;i<3&&!(await p.getByRole('button',{name:'一致，添加'}).count());i++){await p.locator('[data-confirm] .grid button, [data-confirm] .flex-wrap > button[class*=rounded-card]').first().click();await p.waitForTimeout(250)}
await p.getByRole('button',{name:'一致，添加'}).click();await p.waitForTimeout(400);if(await p.getByText('是另一瓶，继续添加').count())await p.getByText('是另一瓶，继续添加').click();await p.waitForTimeout(400);const i=Object.values((await st(p)).items).find(i=>i.custom&&i.included)||{};
ok('picked from text: label kept, unverified',i.identified?.by==='text'&&!!i.label?.labelId&&i.verified===false,JSON.stringify(i));ok('pasted text still there',(await p.locator('textarea').inputValue()).includes('MAGNESIUM'));ok('no photo stored',!/data:image|blob:/.test(JSON.stringify(await st(p))));ok('no outside requests',out.length===0,out.join());ok('no page errors',errs.length===0,errs.join());process.exit(0)
