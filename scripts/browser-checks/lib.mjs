import { createRequire } from 'module';
// Not a dependency of the app: set PLAYWRIGHT to a folder with playwright-core, and CHROMIUM to its headless shell.
const r=createRequire((process.env.PLAYWRIGHT||process.env.HOME+'/.npm/_npx/2334a3ea0ef73d73/node_modules/playwright-core')+'/');
export const {chromium,devices}=r('playwright-core');
export const B=process.env.BASE||'http://127.0.0.1:3221'; export const OUT=new URL('./out/',import.meta.url).pathname;
export async function start(opt={}){const b=await chromium.launch({executablePath:process.env.CHROMIUM||process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});const c=await b.newContext({viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN',timezoneId:'America/New_York',...opt});c.setDefaultTimeout(6000);const errs=[];c.on('weberror',e=>errs.push(String(e.error())));c.on('console',m=>{if(m.type()==='error')errs.push(m.text())});return{b,c,errs}}
export const KEY='pill-reminder-prototype-v1';
export const st=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),KEY);
export const txt=p=>p.evaluate(()=>document.querySelector('main')?.innerText||document.body.innerText);
export const wide=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
