import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { randomUUID } from 'node:crypto'
import { createChatHandler } from '../server/chat-service.js'
const require=createRequire(import.meta.url)
const {chromium}=require('C:/Users/SUSHANT/.codex/skill-tools/mengto-capture/node_modules/playwright')
process.loadEnvFile('.env.activity.local')
const env={...process.env,ACTIVITY_WRITE_KEY:'test-admin'},prefix=`portfolio:chat-browser-test:${randomUUID()}`,keys=new Set()
const request=async(url,options)=>{const c=JSON.parse(options.body);if(c[0]==='EVAL'){c.slice(3,3+Number(c[2])).forEach(k=>keys.add(k));if(Number(c[2])===2)keys.add(c[4]+':version')}else if(c[0]==='MGET')c.slice(1).forEach(k=>keys.add(k));else if(c[1]?.startsWith(prefix))keys.add(c[1]);return fetch(url,options)}
const visitor=createChatHandler({env,prefix,request}),admin=createChatHandler({admin:true,env,prefix,request})
async function call(handler,method,body,headers,query={}){const response={code:200,setHeader(){},status(c){this.code=c;return this},json(value){this.value=value;return this}};await handler({method,body,headers,query},response);return response}
const browser=await chromium.launch()
const evidence='C:/Users/SUSHANT/.codex/visualizations/2026/12/06/01a24ae3-85bb-78f0-923f-8c0f524e1a90'
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 await page.route('**/api/chat*',async route=>{const req=route.request(),url=new URL(req.url());const result=await call(visitor,req.method(),req.postDataJSON(),req.headers(),Object.fromEntries(url.searchParams));await route.fulfill({status:result.code,json:result.value})})
 await page.route('**/api/activity',route=>route.fulfill({json:{status:'working',app:'Codex',updatedAt:new Date().toISOString(),song:{playing:true,title:'The Winner Takes It All',artist:'ABBA',cover:'https://i.scdn.co/image/ab67616d000011eb4d08fc99eff4ed52dfce91fa',updatedAt:new Date().toISOString()}}}))
 let release;const gate=new Promise(r=>release=r)
 await page.route('**/fonts/sushant-hero.ttf',async route=>{await gate;await route.continue()})
 await page.goto(process.env.LOCAL_SITE||'http://127.0.0.1:5174',{waitUntil:'domcontentloaded'})
 await page.locator('.portrait-hero[data-font-ready=false]').waitFor()
 assert.equal(await page.locator('.portrait-hero__name').evaluate(e=>getComputedStyle(e).visibility),'hidden')
 assert.equal(await page.locator('.portrait-hero__letter').first().evaluate(e=>getComputedStyle(e).animationName),'none')
 release();await page.locator('.portrait-hero[data-font-ready=true]').waitFor();await page.locator('.portrait-hero[data-portrait-settled=true]').waitFor()
 assert(await page.evaluate(()=>document.fonts.check('850 100px "Sushant Hero"','SUSHANT')))
 const height=await page.locator('.hero-presence').evaluate(e=>e.getBoundingClientRect().height)
 await page.locator('.hero-spotify').hover();await page.waitForTimeout(450)
 assert.equal(await page.locator('.hero-presence').evaluate(e=>e.getBoundingClientRect().height),height)
 assert.equal(await page.locator('body').evaluate(e=>getComputedStyle(e).scrollbarWidth),'none')
 assert(!(await page.locator('body').evaluate(e=>getComputedStyle(e).cursor)).includes('/cursors/'))
 await page.getByRole('button',{name:'Message Sushant directly'}).click()
 await page.getByPlaceholder('What should I call you?').fill('Browser test visitor')
 await page.getByLabel('Your message',{exact:true}).fill('<b>This stays plain text</b>')
 await page.getByRole('button',{name:'Send message',exact:true}).click()
 await page.locator('.direct-chat__message p').filter({hasText:'<b>This stays plain text</b>'}).waitFor()
 assert.equal(await page.locator('.direct-chat__message b').count(),0)
 const session=await page.evaluate(()=>JSON.parse(localStorage.getItem('sushant-direct-chat-v1')))
 const reply=await call(admin,'POST',{action:'reply',id:session.id,text:'This reply comes from Sushant’s inbox.',clientId:randomUUID()},{authorization:'Bearer test-admin'})
 assert.equal(reply.code,200)
 await page.locator('.direct-chat__message[data-author=sushant]').waitFor()
 await page.screenshot({path:`${evidence}/direct-chat-desktop.png`})
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(350)
 const box=await page.locator('.direct-chat__panel').boundingBox();assert(box.x>=0&&box.x+box.width<=390&&box.y>=0&&box.y+box.height<=844)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 await page.screenshot({path:`${evidence}/direct-chat-mobile.png`})
 await page.getByRole('button',{name:'Close chat',exact:true}).click()
 await page.getByRole('button',{name:'Message Sushant directly'}).click()
 assert.equal(await page.locator('.direct-chat__message').count(),2)
 console.log('Browser checks passed: delayed font gate, unchanged hover height, hidden scrollbar, native cursor, literal-text visitor message, actual isolated Redis reply, chat reopening and responsive layout.')
}finally{
 await browser.close()
 if(keys.size)await fetch(env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:`Bearer ${env.KV_REST_API_TOKEN||env.UPSTASH_REDIS_REST_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify(['DEL',...keys])})
}
