import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import {setTimeout as wait} from 'node:timers/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {beginCast,tickCast,casting,castNote} from './casting.mjs'
const build=(job,attributes)=>({job,attributes,race:0,level:32,hits:0,room:0,x:0,y:0,talents:[0,0,0],bag:Array(20).fill(0)})
const base=build(1,undefined), mage=build(1,[0,20,20,20]), guard=build(0,[18,0,20,20])
assert.deepEqual(rules.attributeRanks(base),[0,0,0,0,0,0,0,0,0,0])
assert.equal(rules.attributePoints(base),62)
assert.equal(rules.attributePoints(mage),2)
assert.match(rules.investAttribute(mage,1),/limite/)
assert.match(rules.investAttribute(mage,'0'),/inválido/)
assert.match(rules.investAttribute(mage,0),/Força/)
assert.match(rules.investAttribute(mage,0),/Força/)
assert.match(rules.investAttribute(mage,0),/Sem pontos/)
const arc=build(1,[0,5,0,0,10,10,10])
assert.equal(rules.rites(arc)[0].cost,18)
assert.equal(rules.rites(arc)[0].radius,138)
assert.equal(rules.stats(arc).hp,rules.stats(base).hp+40)
assert.equal(rules.skill(arc,3,0).guardMs,3600)
assert.equal(rules.rites(arc,true)[0].scaling.find(r=>r.label==="Sintonia arcana").value,rules.rites(arc)[0].damage)
assert.equal(rules.aimedSkill(arc,{radius:60,power:100,cost:20,cd:500}).radius,66)
const neutral=rules.skill(base,2,0)
const boosted=rules.skill(mage,2,0,true)
assert.equal(boosted.damage,Math.round(neutral.damage*1.32))
assert.equal(boosted.cd,Math.round(neutral.cd*.85))
assert.equal(boosted.cast,375)
assert.deepEqual(boosted.scaling.find(row=>row.label==='Dano'),
 {label:'Dano',from:neutral.damage,value:boosted.damage,unit:'',source:'Intelecto 20 × 1,6%'})
assert.equal(rules.skill(guard,3,0).guardMs,6050)
assert.equal(rules.skill(guard,4,0).cd,rules.skill(base,4,0).cd)
const root=rules.skill(build(2,[12,0,8,20]),1,0)
assert.equal(root.rootMs,2500);assert.equal(root.rootPvpMs,2200)
assert.equal(rules.skill(build(6,[0,12,8,20]),1,0).leechPct,40)
assert.equal(rules.rites(build(4,[0,20,0,0]))[1].heal,Math.round(rules.rites(build(4))[1].heal*1.28))

let completes=0
beginCast(base,neutral,100,()=>{completes++})
tickCast(base,599);assert(casting(base))
base.room=1;tickCast(base,600);assert.equal(casting(base),null)
assert.match(castNote(base),/interrompida/)
assert.equal(completes,0)
beginCast(base,neutral,1000,()=>{completes++})
base.root=1600;tickCast(base,1450);assert.equal(casting(base),null)
assert.equal(completes,0)
base.root=0;beginCast(base,neutral,2000,()=>{completes++})
tickCast(base,2500);tickCast(base,2510);assert.equal(completes,1)

const dir=await mkdtemp(join(tmpdir(),'valdora-attributes-'))
const dbFile=join(dir,'heroes.sqlite'),origin='http://127.0.0.1:3413'
let server
async function boot(){
 const env={...process.env,DB:dbFile,PORT:'3413',ADMIN_FILE:join(dir,'admin-key'),ACCOUNTS_ONLY:'0'}
 delete env.PGHOST;delete env.DATABASE_URL
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let i=0;i<90;i++){try{if((await fetch(origin)).ok)return}catch{}await wait(30)}
 throw Error('Servidor indisponível')
}
async function stop(){if(server?.pid&&server.exitCode==null){const end=once(server,'exit');server.kill();await end}}
const sync=async body=>{
 const res=await fetch(origin+'/sync',{method:'POST',body:JSON.stringify(body)})
 assert.equal(res.status,200)
 return res.json()
}
const me=data=>data.players.find(a=>a.id===data.id)
try{
 await boot()
 const {token}=await sync({create:{name:'Maga antiga',job:1,race:0,skin:0,hair:0,color:0}})
 const update=fields=>sync({token,...fields})
 const spend=i=>update({action:{op:'attribute',i}})
 assert.match((await spend(2)).note,/Sem pontos/)
 await stop()
 const db=new DatabaseSync(dbFile)
 // Save from a version that had no combat attributes; technique and path already chosen.
 db.prepare("UPDATE heroes SET data=json_set(data,'$.level',9,'$.x',38,'$.y',36,'$.path',0,'$.tech',0,'$.depth',1) WHERE token=?").run(token)
 db.close()
 await boot()
 assert.equal(rules.attributePoints(me(await update({}))),16)
 assert.match((await spend(99)).note,/inválido/)
 for(const [j,i] of [1,1,1,1,1,1,2,2,2,2,3,3,3,3,3,3].entries()){if(j===12)await wait(1050);assert.match((await spend(i)).note,/\+1/)}
 assert.match((await spend(1)).note,/Sem pontos/)

 let gesture=await update({k:2})
 assert.equal(gesture.casting.name,'Supernova')
 const preview=rules.skill(me(gesture),2,gesture.now)
 assert.equal(gesture.casting.end-gesture.casting.start,preview.cast)
 assert.equal(me(gesture).cd[2],0)
 assert.equal(gesture.mobs.find(m=>m.id==='m0').h,75)
 const heldMana=me(gesture).mp
 let stopped=await update({x:45,y:36})
 assert.equal(stopped.casting,null)
 assert.match(stopped.note,/interrompida/)
 await wait(preview.cast+120)
 stopped=await update({})
 assert.equal(stopped.mobs.find(m=>m.id==='m0').h,75)
 assert.equal(me(stopped).cd[2],0)
 assert(me(stopped).mp>=heldMana)

 gesture=await update({k:2,attributes:[20,20,20,20]})
 assert(gesture.casting)
 let done
 for(let i=0;i<40;i++){
  await wait(30);done=await update({})
  if(!done.casting)break
 }
 assert.equal(done.casting,null)
 assert.equal(me(done).strikes[0][2],preview.damage)
 assert.equal(me(done).cd[2]-me(done).at,preview.cd)
 assert.equal(Math.max(0,done.mobs.find(m=>m.id==='m0').h),Math.max(0,75-preview.damage))
 assert.deepEqual(me(done).attributes,[0,6,4,6,0,0,0,0,0,0])
 assert.equal(me(done).path,0);assert.equal(me(done).tech,0);assert.equal(me(done).depth,1)
 await stop();await boot()
 assert.deepEqual(me(await update({})).attributes,[0,6,4,6,0,0,0,0,0,0])
 console.log('Atributos: escala, tooltip, interrupção sem gasto, dano e recarga reais e save legado OK')
}finally{await stop();await rm(dir,{recursive:true,force:true})}
