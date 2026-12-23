import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'
import {once} from 'node:events'
const port=3398,base='http://127.0.0.1:'+port
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB:mkdtempSync(tmpdir()+'/valdora-keyboard-')+'/test.sqlite',PORT:String(port),ACCOUNTS_ONLY:'0'},stdio:'inherit'})
let token
const sync=async args=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token,...args})});assert.equal(r.status,200);const d=await r.json();token=d.token||token;return d.players.find(a=>a.id===d.id)}
try{
 for(let i=0;i<100;i++){try{await fetch(base+'/ready');break}catch{await wait(50)}}
 await sync({create:{name:'Passos',job:0,race:0,skin:0,hair:0,color:0}})
 const start=await sync({walk:[1,0]})
 const len=a=>Math.hypot(a.gx-a.x,a.gy-a.y)
 assert(Math.abs(len(start)-28)<.01,'keyboard sets a bounded server-relative goal')
 const delayed=await (async()=>{await wait(155);return sync({walk:[1,0]})})()
 assert(Math.hypot(delayed.x-start.x,delayed.y-start.y)>4)
 assert(Math.abs(len(delayed)-28)<.01,'new direction does not use stale client coordinates')
 const stopped=await sync({walk:[0,0]})
 assert.equal(len(stopped),0)
 await wait(180)
 const still=await sync({})
 assert.equal(still.x,stopped.x);assert.equal(still.y,stopped.y)
 const diagonal=await sync({walk:[1,1]})
 assert(Math.abs(len(diagonal)-28)<.01,'normalized diagonal prevents excess distance')
 await wait(520)
 const ended=await sync({})
 assert(Math.hypot(ended.x-diagonal.x,ended.y-diagonal.y)<=28.001,'lost input cannot walk forever')
 const invalid=await sync({walk:[999,0]});assert.equal(len(invalid),0)
 const click=await sync({x:invalid.x+20,y:invalid.y})
 assert(Math.abs(len(click)-20)<.01,'click-to-move unchanged')
 console.log('Teclado: direção validada, atraso, parada, diagonal, perda de comando e clique OK')
}finally{server.kill();await once(server,'exit')}
