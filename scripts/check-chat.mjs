import assert from 'node:assert/strict'
import { randomUUID,randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { createChatHandler } from '../server/chat-service.js'

process.loadEnvFile('.env.activity.local')
const env={...process.env,ACTIVITY_WRITE_KEY:'test-admin'}
const prefix=`portfolio:chat-test:${randomUUID()}`,keys=new Set()
const redisUrl=env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL,redisToken=env.KV_REST_API_TOKEN||env.UPSTASH_REDIS_REST_TOKEN
const redis=async command=>{const response=await fetch(redisUrl,{method:'POST',headers:{Authorization:`Bearer ${redisToken}`,'Content-Type':'application/json'},body:JSON.stringify(command)});const result=await response.json();if(result.error)throw Error(result.error);return result.result}
const request=async(url,options)=>{const c=JSON.parse(options.body);if(c[0]==='EVAL'){c.slice(3,3+Number(c[2])).forEach(k=>keys.add(k));if(Number(c[2])===2)keys.add(c[4]+':version')}else if(c[0]==='MGET')c.slice(1).forEach(k=>keys.add(k));else if(c[1]?.startsWith(prefix))keys.add(c[1]);return fetch(url,options)}
const visitor=createChatHandler({env,request,prefix}),admin=createChatHandler({admin:true,env,request,prefix})
const tokenA=randomBytes(32).toString('base64url'),tokenB=randomBytes(32).toString('base64url'),id=randomUUID(),messageId=randomUUID()
async function call(handler,method,body,token,query={}){const res={code:200,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await handler({method,body,query,headers:{authorization:`Bearer ${token}`,'x-vercel-forwarded-for':'integration-test'}},res);return res}
let server
try{
 assert.equal((await call(admin,'GET',null,'wrong')).code,401)
 assert.equal((await call(visitor,'POST',{action:'start',id,clientId:messageId,name:'Test visitor',text:'<script>plain text</script>'},tokenA)).code,200)
 assert.equal((await call(visitor,'GET',null,tokenB,{id})).code,401)
 assert.equal((await call(visitor,'POST',{action:'send',id,clientId:randomUUID(),text:'Not allowed'},tokenB)).code,401)
 let response=await call(visitor,'GET',null,tokenA,{id});assert.equal(response.body.messages.length,1);assert(!('tokenHash'in response.body))
 await call(visitor,'POST',{action:'start',id,clientId:messageId,text:'Duplicate'},tokenA)
 assert.equal((await call(visitor,'GET',null,tokenA,{id})).body.messages.length,1)
 const replyId=randomUUID()
 response=await call(admin,'POST',{action:'reply',id,clientId:replyId,text:'Owner reply'},'test-admin');assert.equal(response.body.messages[1].role,'sushant')
 await call(admin,'POST',{action:'reply',id,clientId:replyId,text:'Owner reply'},'test-admin')
 assert.equal((await call(visitor,'GET',null,tokenA,{id})).body.messages.length,2)
 await call(admin,'POST',{action:'read',id,seq:1},'test-admin')
 await call(visitor,'POST',{action:'send',id,clientId:randomUUID(),text:'New visitor message'},tokenA)
 await call(admin,'POST',{action:'read',id,seq:1},'test-admin')
 response=await call(admin,'GET',null,'test-admin');assert.equal(response.body.threads[0].lastVisitorSeq,3);assert.equal(response.body.threads[0].lastReadSeq,1)
 assert.equal((await call(admin,'GET',null,'test-admin',{since:response.body.version})).body.unchanged,true)
 assert((await redis(['TTL',`${prefix}:thread:${id}`]))>604000)
 // Verify the actual Windows client's JSON/auth/reply transport against an isolated local API.
 server=createServer(async(req,res)=>{const url=new URL(req.url,'http://localhost');req.query=Object.fromEntries(url.searchParams);let body='';for await(const chunk of req)body+=chunk;req.body=body?JSON.parse(body):null;res.status=code=>{res.statusCode=code;return res};res.json=value=>res.end(JSON.stringify(value));await(url.pathname.includes('chat-admin')?admin:visitor)(req,res)})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const endpoint=`http://127.0.0.1:${server.address().port}/api/activity`
 const code=await new Promise((resolve,reject)=>{const p=spawn('desktop/activity-tracker/bin/SushantActivity.exe',['--chat-self-test',endpoint,id],{windowsHide:true});p.on('error',reject);p.on('exit',resolve)})
 assert.equal(code,0,'Native chat transport self-test')
 for(let i=0;i<12;i++)response=await call(visitor,'POST',{action:'send',id,clientId:randomUUID(),text:'Rate limit test'},tokenA)
 assert.equal(response.code,429)
 console.log('Chat integration passed: real atomic Redis scripts, private visitor access, idempotent delivery, owner replies, read races, retention, rate limiting and native Windows transport. Test records isolated and removed.')
}finally{if(server)await new Promise(resolve=>server.close(resolve));if(keys.size)await redis(['DEL',...keys])}
