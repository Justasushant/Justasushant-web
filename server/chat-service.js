import { createHash, timingSafeEqual } from 'node:crypto'

const TTL = 7 * 86400
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const digest = value => createHash('sha256').update(value).digest('hex')
const safeEqual = (a, b) => { const x=Buffer.from(a||''), y=Buffer.from(b||''); return x.length===y.length && timingSafeEqual(x,y) }
const text = value => typeof value === 'string' ? value.trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'') : ''

// A single Redis script authorizes and updates a thread atomically. No cross-visitor reads.
export const UPDATE_THREAD = `
local raw=redis.call('GET',KEYS[1])
local payload=cjson.decode(ARGV[1])
local thread
if raw then
 thread=cjson.decode(raw)
 if payload.role=='visitor' and thread.tokenHash~=payload.tokenHash then return 'unauthorized' end
else
 if payload.action~='start' then return 'missing' end
 thread={id=payload.id,name=payload.name,tokenHash=payload.tokenHash,messages={},lastVisitorSeq=0,lastReadSeq=0}
end
if payload.action=='read' then
 thread.lastReadSeq=math.max(thread.lastReadSeq,math.min(payload.seq,thread.lastVisitorSeq))
else
 for _,message in ipairs(thread.messages) do if message.id==payload.clientId then return cjson.encode(thread) end end
 if #thread.messages>=100 then return 'full' end
 local seq=#thread.messages+1
 table.insert(thread.messages,{id=payload.clientId,seq=seq,role=payload.role,text=payload.text,createdAt=payload.now})
 if payload.role=='visitor' then thread.lastVisitorSeq=seq end
 thread.updatedAt=payload.now
 thread.lastText=payload.text
 redis.call('ZREMRANGEBYSCORE',KEYS[2],'-inf',payload.now-tonumber(ARGV[2])*1000)
 redis.call('ZADD',KEYS[2],payload.now,payload.id)
end
local remaining=redis.call('TTL',KEYS[1])
local ttl=tonumber(ARGV[2])
if payload.action=='read' and remaining>0 then ttl=remaining end
redis.call('SET',KEYS[1],cjson.encode(thread),'EX',ttl)
redis.call('EXPIRE',KEYS[2],tonumber(ARGV[2]))
redis.call('INCR',KEYS[2]..':version')
redis.call('EXPIRE',KEYS[2]..':version',tonumber(ARGV[2]))
return cjson.encode(thread)
`
const publicThread = t => ({ id:t.id,name:t.name,messages:t.messages || [],lastVisitorSeq:t.lastVisitorSeq || 0,lastReadSeq:t.lastReadSeq || 0,updatedAt:t.updatedAt })

export function createChatHandler({ admin=false, env=process.env, request=fetch, now=()=>Date.now(), prefix='portfolio:chat' }={}) {
  const index=`${prefix}:inbox`
  async function redis(command) {
    const url=env.UPSTASH_REDIS_REST_URL||env.KV_REST_API_URL, token=env.UPSTASH_REDIS_REST_TOKEN||env.KV_REST_API_TOKEN
    if(!url||!token) throw new Error('Unavailable')
    const response=await request(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(6000)})
    if(!response.ok) throw new Error('Unavailable')
    const data=await response.json(); if(data.error) throw new Error('Unavailable'); return data.result
  }
  async function rate(req,bucket,limit,seconds) {
    const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim()
    const key=`${prefix}:limit:${bucket}:${digest((env.ACTIVITY_WRITE_KEY||'')+ip)}`
    return await redis(['EVAL',"local n=redis.call('INCR',KEYS[1]);if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end;return n",'1',key,String(seconds)])<=limit
  }
  return async (req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')
    const bearer=typeof req.headers.authorization==='string'?req.headers.authorization.replace(/^Bearer /,''):''
    if(admin && (!env.ACTIVITY_WRITE_KEY||!safeEqual(bearer,env.ACTIVITY_WRITE_KEY))) return res.status(401).json({error:'Unauthorized'})
    if(!admin && !/^[A-Za-z0-9_-]{43}$/.test(bearer)) return res.status(401).json({error:'Conversation key required'})
    if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'})}
    try {
      const id=req.query?.id
      if(req.method==='GET') {
        if(admin && !id) {
          const version=String(await redis(['GET',`${index}:version`])||'0')
          if(req.query?.since===version)return res.status(200).json({unchanged:true,version})
          const ids=await redis(['ZREVRANGEBYSCORE',index,'+inf',String(now()-TTL*1000),'LIMIT','0','100'])
          const records=ids.length?await redis(['MGET',...ids.map(id=>`${prefix}:thread:${id}`)]):[]
          return res.status(200).json({version,threads:records.filter(Boolean).map(value=>{const t=JSON.parse(value);return {id:t.id,name:t.name,lastText:t.lastText,updatedAt:t.updatedAt,lastVisitorSeq:t.lastVisitorSeq,lastReadSeq:t.lastReadSeq}})})
        }
        if(!uuid.test(id||'')) return res.status(400).json({error:'Invalid conversation'})
        const value=await redis(['GET',`${prefix}:thread:${id}`])
        if(!value) return res.status(404).json({error:'Conversation expired. Start a new chat.'})
        const thread=JSON.parse(value)
        if(!admin&&!safeEqual(thread.tokenHash,digest(bearer))) return res.status(401).json({error:'Unauthorized'})
        return res.status(200).json(publicThread(thread))
      }
      if(Number(req.headers['content-length']||0)>10000) return res.status(413).json({error:'Message too large'})
      let body=req.body
      try{if(typeof body==='string')body=JSON.parse(body)}catch{return res.status(400).json({error:'Invalid JSON'})}
      if(!body||!uuid.test(body.id||'')) return res.status(400).json({error:'Invalid conversation'})
      const action=body.action
      if(!(admin?['reply','read']:['start','send']).includes(action)) return res.status(400).json({error:'Invalid action'})
      const content=text(body.text)
      if(action!=='read'&&(!content||content.length>2000||!uuid.test(body.clientId||'')))return res.status(400).json({error:'Write a message of 1–2000 characters.'})
      if(action==='read'&&(!Number.isInteger(body.seq)||body.seq<0))return res.status(400).json({error:'Invalid read position'})
      if(!admin && !(await rate(req,'messages',10,60)))return res.status(429).json({error:'Please wait a minute before sending more messages.'})
      if(action==='start' && !(await rate(req,'new',10,86400)))return res.status(429).json({error:'Too many new chats today. Please use email instead.'})
      const payload={id:body.id,action,role:admin?'sushant':'visitor',tokenHash:digest(bearer),name:text(body.name).slice(0,60)||'Visitor',text:content,clientId:body.clientId,seq:body.seq,now:now()}
      const value=await redis(['EVAL',UPDATE_THREAD,'2',`${prefix}:thread:${body.id}`,index,JSON.stringify(payload),String(TTL)])
      if(value==='unauthorized')return res.status(401).json({error:'Unauthorized'})
      if(value==='missing')return res.status(404).json({error:'Conversation expired. Start a new chat.'})
      if(value==='full')return res.status(429).json({error:'This conversation is full. Please email Sushant to continue.'})
      return res.status(200).json(publicThread(JSON.parse(value)))
    }catch{return res.status(503).json({error:'Chat is unavailable right now. Your message has not been confirmed; please retry.'})}
  }
}
