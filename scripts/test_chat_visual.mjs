// Component tests with a deterministic HTTP fixture; these do not validate real Neon sessions.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const captures='work/chat-captures';fs.mkdirSync(captures,{recursive:true});
let sequence=3,fail=false,posts=0,status='ai_active';
let messages=[{id:'one',sequence:1,author:'assistant',body:'Olá',created_at:'2026-10-29T12:00:00Z'},{id:'two',sequence:2,author:'client',body:'Preciso de uma atualização do meu projeto. '.repeat(12),created_at:'2026-10-30T13:00:00Z'},{id:'three',sequence:3,author:'owner',body:'Vou conferir os detalhes e responder por aqui.',created_at:'2026-10-30T13:01:00Z'}];
const page=await browser.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
await page.route('https://portal.test/**',async route=>{
 const url=new URL(route.request().url()),method=route.request().method();
 if(url.pathname==='/api/chat/inbox')return route.fulfill({json:{conversations:[{id:'thread-a',clientName:'Cliente de teste A',email:'test@example.test',status,lastMessage:messages.at(-1).body,lastMessageAt:messages.at(-1).created_at,unreadCount:2},{id:'thread-b',clientName:'Cliente de teste B',email:'other@example.test',status:'waiting_for_owner',lastMessage:'Outra conversa',lastMessageAt:'2026-10-30T13:01:00Z',unreadCount:1}]}});
 if(url.pathname==='/api/chat'){
  if(method==='POST'){posts++;if(fail)return route.fulfill({status:503,json:{error:'Falha simulada'}});const input=route.request().postDataJSON();messages.push({id:input.requestId,sequence:++sequence,author:'client',body:input.body,created_at:new Date().toISOString()});if(input.handoff)status='waiting_for_owner';return route.fulfill({json:{ok:true}});}
  if(method==='PATCH'){const {action}=route.request().postDataJSON();if(action!=='read')status=action==='resolve'?'resolved':action==='reactivate'?'ai_active':'owner_active';return route.fulfill({json:{ok:true}});}
  return route.fulfill({json:{thread:{status},messages,aiAvailable:true}});
 }
 if(url.pathname.endsWith('.js'))return route.fulfill({contentType:'text/javascript',body:fs.readFileSync('work/chat-harness.js')});
 if(url.pathname.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('work/chat-harness.css')});
 return route.fulfill({contentType:'text/html',body:'<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;margin:0}body{font-family:Arial;background:#f0e7d8;color:#14263d}</style><link rel="stylesheet" href="/fixture.css"></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>'});
});
try{
 for(const width of [375,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:900});await page.goto('https://portal.test/');await page.getByText('Vou conferir os detalhes e responder por aqui.',{exact:true}).waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Horizontal overflow ${width}`);
  const composer=await page.getByRole('textbox').boundingBox();assert(composer.y+composer.height<=900,`Composer outside viewport ${width}`);
  const short=await page.getByText('Olá',{exact:true}).boundingBox();assert(short.width<180,'Short bubble too wide');
  await page.waitForTimeout(350);await page.screenshot({path:`${captures}/client-${width}.png`,fullPage:true});
  await page.goto('https://portal.test/?admin');await page.getByRole('button',{name:/Cliente de teste A/}).click();await page.getByRole('button',{name:'Assumir atendimento'}).waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Admin overflow ${width}`);
  await page.waitForTimeout(350);await page.screenshot({path:`${captures}/admin-${width}.png`,fullPage:true});
 }
 await page.goto('https://portal.test/');const input=page.getByRole('textbox');await input.fill('Rascunho preservado');fail=true;await input.press('Enter');await page.getByRole('alert').waitFor();assert.equal(await input.inputValue(),'Rascunho preservado');fail=false;await input.press('Enter');await page.locator('article p').filter({hasText:'Rascunho preservado'}).waitFor();assert.equal(await input.inputValue(),'');assert.equal(messages.filter(m=>m.body==='Rascunho preservado').length,1);
 await input.fill('Linha um');await input.press('Shift+Enter');await input.press('x');assert.equal(await input.inputValue(),'Linha um\nx');
 await page.getByRole('button',{name:'Falar com Miguel'}).click();await page.getByText('Aguardando minha resposta',{exact:true}).waitFor();
 await page.goto('https://portal.test/?admin');await page.getByRole('button',{name:/Cliente de teste A/}).click();await page.getByRole('button',{name:'Assumir atendimento'}).click();await page.waitForFunction(()=>document.querySelector('button')!==null);await page.getByRole('status').filter({hasText:'Atendimento direto'}).waitFor();await page.getByRole('button',{name:'Marcar como resolvido'}).click();await page.getByRole('button',{name:'Reabrir'}).waitFor();await page.getByRole('button',{name:'Reabrir'}).click();await page.getByRole('button',{name:'Marcar como resolvido'}).waitFor();await page.getByRole('button',{name:'Reativar IA'}).click();await page.getByRole('button',{name:'Reativar IA',disabled:true}).waitFor();
 await page.getByRole('status').filter({hasText:'Assistente virtual'}).waitFor();assert.equal(errors.length,0,errors.join('\n'));console.log(`PASS: six responsive sizes (client/admin), short/long messages, dates, Enter/Shift+Enter, retry/draft, handoff and admin actions. ${posts} POST attempts. HTTP fixture only; live authentication, persistence and isolation still require preview tests.`);
}finally{await browser.close();}
