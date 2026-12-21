import assert from 'node:assert/strict'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { setTimeout as wait } from 'node:timers/promises'
import { walkerView, walkerAction } from './wanderers.mjs'
const hero={room:3,x:-190,y:73,gold:0,xp:0,kills:17,gathers:20,crafts:11}
const wanderer=(p,t)=>walkerView(p,t).npcs.find(a=>a.id==='cael')
const award=(p,n)=>{p.xp+=n}
const doQuest=(p,op,t=1000)=>walkerAction(p,op,'cael',t,award)
assert.deepEqual(walkerView(hero,1000).npcs.map(a=>a.id),['bento','nara','cael'])
assert.deepEqual(walkerView({...hero,room:4},1000).npcs.map(a=>a.id),['ina','rui'])
assert(!walkerView({...hero,room:5},1000).npcs.length)
assert(!walkerView({...hero,match:'arena'},1000).npcs.length)
assert.notEqual(walkerView(hero,4000).npcs[0].y,walkerView(hero,1000).npcs[0].y)
const rooms=new Set()
for(let t=0;t<160000;t+=100){
 for(const room of [0,3,4]){
  const pos=wanderer({...hero,room},t)
  if(!pos)continue
  rooms.add(room)
  assert.equal(walkerView({room},t).hint,pos.hint)
  assert(room===0?pos.x>=-113&&pos.x<=152:Math.abs(pos.x)<225&&Math.abs(pos.y)<127)
 }
 assert([0,3,4].filter(room=>wanderer({room},t)).length===1,'Cael must never spawn twice')
}
assert.deepEqual([...rooms],[3,0,4])
for(const invalid of [{down:1},{match:'arena'},{room:5},{x:90},{out:true}]){
 assert(!doQuest({...hero,...invalid},'acceptWanderer').changed)
}
for(const [key,increment] of [['kills',3],['gathers',3],['crafts',2]]){
 assert(!doQuest(hero,'claimWanderer').changed)
 assert(doQuest(hero,'acceptWanderer').changed)
 assert(!doQuest(hero,'acceptWanderer').changed)
 assert.equal(walkerView(hero,1000).quest.count,0)
 hero[key]+=increment
 assert(walkerView(hero,1000).quest.ready)
 assert(doQuest(hero,'claimWanderer').changed)
}
assert(walkerView(hero,1000).quest.complete)
assert.equal(hero.gold,135);assert.equal(hero.xp,165)

const dir=await mkdtemp(join(tmpdir(),'valdora-walkers-'))
const file=join(dir,'heroes.db'), origin='http://127.0.0.1:3417'
const clock=join(dir,'clock.mjs')
await writeFile(clock,'const now=Date.now.bind(Date), start=now();Date.now=()=>1000+now()-start')
const env={...process.env,PORT:'3417',DB:file,ADMIN_FILE:join(dir,'admin-key'),ACCOUNTS_ONLY:'0'}
delete env.DATABASE_URL;delete env.PGHOST
let server
async function start(){
 server=spawn(process.execPath,['--import',clock,'server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let i=0;i<80;i++){try{if((await fetch(origin)).ok)return}catch{}await wait(25)}
 throw Error('O servidor local não respondeu')
}
async function stop(){
 if(server?.exitCode===null){const exit=once(server,'exit');server.kill();await exit}
}
const send=async(body)=>(await fetch(origin+'/sync',{method:'POST',body:JSON.stringify(body)})).json()
function seed(token,fields){
 const db=new DatabaseSync(file)
 const p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(token).data)
 Object.assign(p,fields)
 db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),token);db.close()
}
try{
 await start()
 assert((await (await fetch(origin)).text()).includes('wanderers.js'))
 assert.equal((await fetch(origin+'/wanderers.js')).status,200)
 const create={name:'Trilha Valdora',job:0,race:0,skin:0,hair:0,color:0}
 const {token}=await send({create})
 const action=op=>send({token,action:{op,id:'cael',gold:9999}})
 assert.match((await action('acceptWanderer')).note,/Aproxime/)
 await stop();seed(token,{room:3,x:-190,y:73})
 await start()
 assert.equal((await action('acceptWanderer')).walkers.quest.active,true)
 await stop();seed(token,{kills:3})
 await start()
 assert.equal((await send({token})).walkers.quest.ready,true)
 const done=await action('claimWanderer')
 assert.deepEqual(done.walkers.quest.completed,['rastro'])
 assert.equal(done.players.find(a=>a.id===done.id).gold,35)
 await stop();await start()
 assert.deepEqual((await send({token})).walkers.quest.completed,['rastro'])
 assert.equal((await action('claimWanderer')).players.find(a=>a.name===create.name).gold,35)
}finally{await stop();await rm(dir,{recursive:true,force:true})}
console.log('NPCs: movimento compartilhado, três missões e persistência real pelo /sync ok')
