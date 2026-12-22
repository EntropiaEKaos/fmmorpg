import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {lighthouseGuardian,lighthousePulse,strikeGuardian} from './lighthouse.mjs'

const hero={room:0,x:-925,y:8,lighthouse:{stage:2}}
const guardian=lighthouseGuardian(hero)
assert.equal(lighthousePulse(hero,1000),0)
assert.equal(lighthousePulse(hero,2500),0)
assert.equal(guardian.blast.at,3950)
hero.aloft={k:'pano',room:0}
assert.equal(lighthousePulse(hero,3950),0,'O pulso não alcança o herói em voo')
assert(!guardian.blast);delete hero.aloft
assert.equal(lighthousePulse(hero,5000),0);assert.equal(guardian.blast.at,6450)
hero.y+=60
assert.equal(lighthousePulse(hero,6450),0,'O círculo acerta a posição marcada, não segue o herói')
assert.equal(strikeGuardian(guardian,13,{type:3,damage:50},4000),29)
assert.equal(strikeGuardian(guardian,6,{type:2,damage:50},10600),29,'Marca antiga não ativa a reação')
const reflex={type:3,damage:50}
assert.equal(strikeGuardian(guardian,13,reflex,10700),65)
assert.match(reflex.combo,/Tempestade/)
assert.equal(guardian.barrier,false)
assert.equal(strikeGuardian(guardian,0,{type:0,damage:50},10800),50)

const dir=await mkdtemp(join(tmpdir(),'valdora-lighthouse-')),dbPath=join(dir,'test.sqlite'),url='http://127.0.0.1:3425'
let server
async function boot(){
 const env={...process.env,PORT:'3425',DB:dbPath,ADMIN_FILE:join(dir,'key'),ACCOUNTS_ONLY:'0'}
 delete env.DATABASE_URL;delete env.PGHOST
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let i=0;i<150;i++){try{if((await fetch(url)).ok)return}catch{}await wait(20)}
 throw Error('Servidor indisponível')
}
async function stop(){if(server?.pid&&server.exitCode==null){const exit=once(server,'exit');server.kill();await exit}}
async function send(token,body={}){
 const r=await fetch(url+'/sync',{method:'POST',body:JSON.stringify({token,...body})})
 assert.equal(r.status,200);return r.json()
}
const own=r=>r.players.find(p=>p.id===r.id)
const mob=r=>r.mobs.find(a=>a.id==='lighthouse-guardian')
async function until(token,predicate,max=90){
 for(let i=0;i<max;i++){const r=await send(token);if(predicate(r))return r;await wait(95)}
 throw Error('Tempo esgotado ao aguardar etapa da expedição')
}
const action=(token,op,fields={})=>send(token,{action:{op,...fields}})
try{
 await boot()
 const c=await send(null,{create:{name:'Alyra',job:7,color:1,skin:0,hair:0,race:0}})
 const spectator=await send(null,{create:{name:'Nival',job:0,color:1,skin:0,hair:0,race:0}})
 assert(!c.lighthouse.unlocked)
 assert.match((await action(c.token,'startLighthouse')).note,/nível 3/)
 await stop()
 const db=new DatabaseSync(dbPath)
 const set=db.prepare("UPDATE heroes SET data=json_set(data,'$.level',3,'$.room',?,'$.x',?,'$.y',?) WHERE token=?")
 set.run(3,170,0,c.token)
 set.run(0,-940,10,spectator.token)
 db.prepare("UPDATE heroes SET data=json_set(data,'$.gold',50) WHERE token=?").run(spectator.token)
 db.close();await boot()
 assert.match((await action(c.token,'startLighthouse')).note,/Aproxime-se/)
 await send(c.token,{x:22,y:84})
 await until(c.token,r=>r.lighthouse.near)
 let state=await action(c.token,'startLighthouse')
 assert.equal(state.lighthouse.step,1)
 const partner=await send(spectator.token,{community:{}})
 assert.match((await action(c.token,'squad')).note,/Grupo criado/)
 assert.match((await action(c.token,'invite',{id:partner.id})).note,/Convite enviado/)
 assert.match((await action(spectator.token,'accept')).note,/entrou no grupo/)
 assert.match((await action(spectator.token,'leaveGroup')).note,/saiu do grupo/)
 assert.match((await action(c.token,'branch',{i:0})).note,/Fulminante/)
 assert.match((await action(c.token,'mastery')).note,/Maestria/)
 assert.match((await send(c.token,{community:{action:{op:'request',id:partner.id}}})).note,/Pedido enviado/)
 assert.match((await send(spectator.token,{community:{action:{op:'accept',id:state.id}}})).note,/confirmada/)
 await send(c.token,{msg:{channel:'private',target:partner.id,text:'Nos vemos no Farol.'}})
 assert((await send(spectator.token,{community:{}})).community.chat.some(m=>m.text==='Nos vemos no Farol.'))
 const listing=await action(c.token,'sell',{item:0,qty:1,price:8})
 assert.equal(listing.lighthouse.step,1)
 const order=listing.realm.orders.find(o=>o.seller===state.id)
 assert.equal((await action(spectator.token,'buy',{id:order.id})).note,'Compra concluída.')
 assert.equal(own(await send(c.token)).gold,8)
 assert.match((await action(c.token,'finishLighthouse')).note,/Conclua/)
 await action(c.token,'visit',{item:0})
 await action(c.token,'animal',{item:0})
 await send(c.token,{x:-730,y:0})
 state=await until(c.token,r=>r.lighthouse.step===2,150)
 assert.equal(own(state).mount,0)
 assert(!mob(await send(spectator.token)))
 await send(c.token,{x:-915,y:8})
 await until(c.token,r=>own(r).x<-905)
 assert(mob(await send(c.token)))
 assert(!mob(await send(spectator.token)))
 await until(c.token,r=>{const p=own(r);return Math.hypot(p.x-p.gx,p.y-p.gy)<1})
 await send(c.token,{shot:{id:'bolt',x:-955,y:8}})
 await until(c.token,r=>mob(r)?.sigil?.type===3)
 await send(c.token,{k:6,focus:'lighthouse-guardian'})
 await until(c.token,r=>mob(r)?.barrier===false||r.lighthouse.step===3)
 for(let i=0;i<55;i++){
  state=await send(c.token,{k:0,focus:'lighthouse-guardian'})
  if(state.lighthouse.step===3)break
  await wait(170)
 }
 assert.equal(state.lighthouse.step,3)
 assert.equal(mob(state),undefined)
 assert.match((await action(c.token,'finishLighthouse')).note,/Aproxime-se/)
 await action(c.token,'visit',{item:3})
 await send(c.token,{x:22,y:84})
 const before=own(await until(c.token,r=>r.lighthouse.near))
 state=await action(c.token,'finishLighthouse')
 const after=own(state)
 assert.equal(state.lighthouse.step,4)
 assert.equal(after.gold,before.gold+140);assert.equal(after.xp,before.xp+160)
 assert.equal(own(await action(c.token,'finishLighthouse')).gold,after.gold)
 await stop();await boot()
 state=await send(c.token,{community:{}})
 assert.equal(state.lighthouse.step,4);assert.equal(own(state).gold,after.gold)
 assert.equal(own(state).specializationMastery,1)
 assert.equal(state.community.friends[0].id,partner.id)
 assert(!state.realm.orders.some(o=>o.id===order.id))
 console.log('Farol: pré-requisito, Lia, deslocamento montado, guardião privado, reação elemental, entrega única, Maestria, amizade, sussurro, compra e reinício OK')
}finally{await stop();await rm(dir,{recursive:true,force:true})}
