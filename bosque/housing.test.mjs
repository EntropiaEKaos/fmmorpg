import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import './rules.js'
import './awakening.js'
import './rites.js'

const house={id:'owner',room:5,guild:'guild'}, guest={id:'visitor',room:5,visiting:house.id,guild:house.guild}
assert(rules.friend(house,house))
assert(!rules.friend(house,guest))
assert(!rules.friend(guest,{...guest,id:'other-visitor'}))
assert(rules.friend({...house,room:3},{...guest,room:3}))
assert(!rules.friend({id:'one',room:14,match:'arena1',team:0},{id:'two',room:14,match:'arena2',team:0}))

const dir=await mkdtemp(join(tmpdir(),'valdora-housing-')),dbFile=join(dir,'test.sqlite')
const origin='http://127.0.0.1:3417'
let server
async function boot(){
 const env={...process.env,DB:dbFile,PORT:'3417',ADMIN_FILE:join(dir,'key'),ACCOUNTS_ONLY:'0'}
 delete env.DATABASE_URL;delete env.PGHOST;delete env.SECURE_COOKIE
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let i=0;i<90;i++){
  if(server.exitCode!==null)throw Error('Servidor de teste terminou')
  try{if((await fetch(origin)).ok)return}catch{}
  await wait(25)
 }
 throw Error('Servidor de teste indisponível')
}
async function stop(){if(server?.pid&&server.exitCode==null){const end=once(server,'exit');server.kill();await end}}
const sync=async body=>{
 const res=await fetch(origin+'/sync',{method:'POST',body:JSON.stringify(body)})
 assert.equal(res.status,200);return res.json()
}
const make=(name,job)=>sync({create:{job,name,race:0,skin:0,color:0,hair:0}})
const update=(hero,body={})=>sync({token:hero.token,...body})
const visit=(hero,i)=>update(hero,{action:{op:'visit',item:i}})
const my=d=>d.players.find(a=>a.id===d.id)
try{
 await boot()
 const healer=await make('Aurora',4), resident=await make('Luan',2), viewer=await make('Maia Teste',6)
 await stop()
 const db=new DatabaseSync(dbFile)
 const seed=db.prepare("UPDATE heroes SET data=json_set(data,'$.room',5,'$.house',1,'$.hp',8,'$.x',0,'$.y',0,'$.publicHome',?) WHERE token=?")
 seed.run(1,healer.token);seed.run(0,resident.token)
 db.prepare("UPDATE heroes SET data=json_set(data,'$.room',3,'$.hp',12,'$.x',0,'$.y',0) WHERE token=?").run(viewer.token)
 db.close()
 await boot()
 await update(resident)
 await update(healer)
 const tour=await update(viewer,{action:{op:'tour',item:healer.id}})
 assert.equal(tour.estate.name,'Aurora')
 assert.equal(tour.players.length,1)
 assert.equal(my(tour).visiting,healer.id)
 const f=await update(healer,{rite:3})
 assert(f.players.length===1&&my(f).blessed>0&&my(f).hp>=60)
 assert(!my(await update(resident)).blessed,'A cura não deve atravessar casas distintas')
 assert(!my(await update(viewer)).blessed,'Nem alcançar outra cópia da mesma galeria')
 await wait(320)
 const targeted=await update(healer,{rite:1,ally:viewer.id})
 assert.match(targeted.note,/aliado vivo/)
 assert.equal(my(targeted).cool[1],0)

 const launched=await update(healer,{shot:{id:'meteor',x:80,y:0}})
 assert(launched.casting)
 let visible
 for(let i=0;i<40;i++){
  await wait(35)
  visible=await update(healer)
  if(visible.adventure.shots.length)break
 }
 assert.equal(visible.adventure.shots.length,1,'O próprio lançador deve ver seu efeito')
 assert.equal((await update(resident)).adventure.shots.length,0)
 assert.equal((await update(viewer)).adventure.shots.length,0)

 await visit(healer,3);await visit(viewer,3);await wait(250)
 const shared=await update(healer,{rite:1,ally:viewer.id})
 assert(shared.players.find(p=>p.id===viewer.id)?.blessed>0,'Cura cooperativa normal deve continuar disponível')
 assert(!my(await update(resident)).blessed)
 console.log('Casas e cópias de visitas isoladas; cura própria, cura cooperativa em cidade e efeitos locais preservados')
}finally{await stop();await rm(dir,{recursive:true,force:true})}
