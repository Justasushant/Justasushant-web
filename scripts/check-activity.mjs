import assert from 'node:assert/strict'
import { createHandler, normalizeActivity, publicActivity } from '../api/activity.js'
const now = Date.now()
assert.equal(normalizeActivity({status:'working',app:'Chrome'}), null)
assert.deepEqual(normalizeActivity({status:'online',app:'private title',secret:'ignored'},now), {status:'online',app:null,updatedAt:new Date(now).toISOString()})
assert.equal(publicActivity({status:'working',app:'Codex',updatedAt:new Date(now-91000).toISOString()},now).status,'offline')
assert.equal(publicActivity({status:'working',app:'unapproved',updatedAt:new Date(now).toISOString()},now).status,'offline')
let stored, commands=[]
const handler=createHandler({env:{ACTIVITY_WRITE_KEY:'test-secret',KV_REST_API_URL:'https://storage.example',KV_REST_API_TOKEN:'private'},request:async(url,options)=>{
 const command=JSON.parse(options.body);commands.push(command);if(command[0]==='SET')stored=command[2];return {ok:true,json:async()=>({result:command[0]==='MGET'?[stored,null]:'OK'})}
}})
async function call(method,body,auth){const response={headers:{},code:200,setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},json(body){this.body=body;return this}};await handler({method,body,headers:{authorization:auth}},response);return response}
assert.equal((await call('POST',{status:'online'})).code,401)
assert.equal(commands.length,0)
assert.equal((await call('POST',{status:'working',app:'browser'},'Bearer test-secret')).code,400)
assert.equal((await call('POST',{status:'working',app:'Codex',title:'private'},'Bearer test-secret')).code,200)
assert.equal(commands[0][3],'EX');assert.equal(commands[0][4],'90')
const read=await call('GET');assert.equal(read.body.app,'Codex');assert(!('title' in read.body));assert(!('secret' in read.body))
assert.equal((await call('DELETE')).code,405)
console.log('Activity checks passed: auth, app allowlist, privacy, expiry, Redis TTL and reads.')
