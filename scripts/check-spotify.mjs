import assert from 'node:assert/strict'
import { normalizeSong, publicSong } from '../server/spotify-record.js'
import { createSpotifyHandler } from '../api/spotify.js'
import { createHandler } from '../api/activity.js'
const now = Date.now()
const sample = { playing:true, title:'A song', artist:'An artist', cover:'https://i.scdn.co/image/abc123', url:'https://open.spotify.com/track/1234567890123456789012' }
const song = normalizeSong(sample,now)
assert.equal(song.title,'A song')
assert.equal(normalizeSong({playing:false}),null)
assert.equal(normalizeSong({...sample,artist:''}),null)
assert.equal(normalizeSong({...sample,cover:'https://untrusted.example/image',url:'javascript:alert(1)'}).cover,null)
assert.equal(normalizeSong({...sample,url:'javascript:alert(1)'}).url,null)
assert.equal(publicSong({...song,updatedAt:new Date(now-61000).toISOString()},now),null)
const store=new Map();const env={SPOTIFY_BRIDGE_KEY:'song-key',ACTIVITY_WRITE_KEY:'activity-key',KV_REST_API_URL:'https://storage.example',KV_REST_API_TOKEN:'secret'}
const request=async(url,options)=>{const [command,key,value,...rest]=JSON.parse(options.body);if(command==='SET'){store.set(key,value);assert.deepEqual(rest,['EX',key.includes('spotify')?'60':'90'])}if(command==='DEL')store.delete(key);return {ok:true,json:async()=>({result:command==='MGET'?[store.get(key)||null,store.get(value)||null]:'OK'})}}
const spotify=createSpotifyHandler({env,request}),activity=createHandler({env,request})
async function call(handler,method,body,auth){const res={code:200,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await handler({method,headers:{authorization:auth},body},res);return res}
assert.equal((await call(spotify,'POST',sample,'Bearer activity-key')).code,401)
assert.equal((await call(spotify,'GET')).code,405)
assert.equal((await call(spotify,'POST',sample,'Bearer song-key')).code,200)
await call(activity,'POST',{status:'working',app:'Codex'},'Bearer activity-key')
let result=await call(activity,'GET');assert.equal(result.body.song.title,'A song');assert.equal(result.body.app,'Codex');assert(!JSON.stringify(result.body).includes('song-key'))
await call(activity,'POST',{status:'offline'},'Bearer activity-key')
assert.equal((await call(activity,'GET')).body.song,null)
await call(spotify,'POST',{playing:false},'Bearer song-key')
assert.equal(store.has('portfolio:spotify:v1'),false)
console.log('Spotify checks passed: scoped authentication, URL validation, playback TTL, public song merge, offline privacy and pause clearing.')
