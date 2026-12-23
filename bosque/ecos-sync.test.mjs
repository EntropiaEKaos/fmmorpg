import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const DB=mkdtempSync(tmpdir()+'/eco-')+'/hero.sqlite',PORT=3798
let server,token
async function boot(){
 server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB,PORT},stdio:'inherit'})
 for(let i=0;i<100;i++){assert.equal(server.exitCode,null);try{if((await fetch('http://127.0.0.1:'+PORT+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não ficou pronto')
}
async function stop(){
 const done=once(server,'exit')
 server.kill()
 await done
}
async function sync(extra={}){
 const res=await fetch('http://127.0.0.1:'+PORT+'/sync',{method:'POST',body:JSON.stringify({token,...extra})})
 assert.equal(res.status,200)
 return res.json()
}
try{
 await boot()
 const d=await sync({create:{name:'Luna',job:2,race:1,skin:0,hair:1,color:2},ecoView:true})
 token=d.token
 assert.ok(d.ecos.some(a=>a.tab==='Reinos'))
 await sync({action:{op:'ecos',key:'spec0'}})
 let wolf=d.mobs.find(a=>a.kind==='raro')
 for(let i=0;i<30&&!wolf;i++){await wait(100);wolf=(await sync()).mobs.find(a=>a.kind==='raro')}
 assert.ok(wolf,'Lobo Alfa nasce após o primeiro ciclo do mundo')
 await sync({x:wolf.x,y:wolf.y,auto:wolf.id})
 let hit=false
 for(let i=0;i<40;i++){
  await wait(250)
  const s=await sync()
  if(s.mobs.some(a=>a.id===wolf.id&&a.h<a.max)){hit=true;break}
  if(s.mobs.some(a=>a.kind==='raro'&&a.id!==wolf.id)){
   const next=s.mobs.find(a=>a.kind==='raro')
   Object.assign(wolf,next);await sync({x:wolf.x,y:wolf.y,auto:wolf.id})
  }
 }
 assert.ok(hit,'Ataque no Lobo Alfa')
 await stop()
 await boot()
 const saved=await sync()
 assert.equal(saved.players.find(a=>a.id===d.id).ecos.secondary,0)
 console.log('Ecos: /sync, ataque real e reinício SQLite OK')
}finally{if(server?.exitCode===null)server.kill()}
