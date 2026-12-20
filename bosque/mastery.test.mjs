import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'
import {tmpdir} from 'node:os'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {elementalHit,masteryEchoTarget,clearMark} from './elements.mjs'

const make=(job=7,path=0,level=6,rank=0)=>({job,path,level,specializationMastery:rank,room:9,id:'hero'+job,race:0,depth:0,bag:Array(20).fill(0),talents:[0,0,0],pack:[],worn:[],practice:[]})
const signature=rules.signature(7)
const lightning=make(7,0,6,5), breeze=make(7,1,6,2)
const aim=(hero,raw=signature)=>rules.aimedSkill(hero,raw,true)
const arc=aim(lightning)
assert.equal(arc.classMastery.markedPct,10)
assert.equal(arc.classMastery.markedDamage,Math.round(arc.damage*1.1))
assert.equal(aim(breeze).classMastery.echoRange,56)
assert.equal(aim(make(7,1,6,10)).classMastery.echoRange,88)
assert.equal(aim(make(7,1)).classMastery.echoRange,0)
assert.equal(aim(make(1,0,6,8),rules.signature(1)).classMastery,undefined)
assert.equal(aim(lightning,{...signature,signature:false}).classMastery,undefined)
assert.match(rules.investSpecializationMastery(make(7,-1)),/subclasse/)
assert.match(rules.investSpecializationMastery(make(7,0,2,2)),/Sem pontos/)
assert.match(rules.investSpecializationMastery(make(7,0,6,10)),/limite/)

const dummy={tier:1,room:9}
const roll=()=>.99
assert.equal(elementalHit(lightning,dummy,13,arc,arc.damage,1000,roll).damage,arc.damage)
assert.equal(elementalHit(lightning,dummy,13,arc,arc.damage,1020,roll).damage,arc.classMastery.markedDamage)
assert.equal(elementalHit(lightning,dummy,13,arc,arc.damage,5020,roll).damage,arc.damage)
clearMark(dummy)
const otherSpace={...lightning,room:8}
elementalHit(otherSpace,dummy,9,{},1,5100,roll)
assert.equal(elementalHit(lightning,dummy,13,arc,arc.damage,5200,roll).damage,arc.damage)
clearMark(dummy)
const ally={...make(7),id:'ally'}
elementalHit(ally,dummy,9,{},1,5201,roll)
assert.equal(elementalHit(lightning,dummy,13,arc,arc.damage,5210,roll).damage,arc.classMastery.markedDamage)
const openPvP={...lightning,room:10}, hostileCaster={...ally,room:10}
const frontierMob={tier:1,room:10}
elementalHit(hostileCaster,frontierMob,9,{},1,5220,roll)
assert.equal(elementalHit(openPvP,frontierMob,13,arc,arc.damage,5230,roll).mastery,undefined)
const rival={...make(2),id:'rival'}
elementalHit(lightning,rival,9,{},1,5200,roll)
assert.equal(elementalHit(lightning,rival,13,arc,arc.damage,5300,roll).mastery,undefined)
const p0={tier:1,id:'p0',h:100,x:0,y:0}, inLine={...p0,id:'line',x:20}
const p1={...p0,id:'p1',y:55},p2={...p0,id:'p2',y:57},shield={...p0,id:'shield',shield:true,y:25}
assert.equal(masteryEchoTarget(aim(breeze).classMastery,p0,[p0,inLine],[p0,inLine,p2,p1,shield]),p1)
assert.equal(masteryEchoTarget(aim(make(7,1,6,1)).classMastery,p0,[p0],[p1,p2]),null)
const striking=elementalHit(breeze,p1,13,{...aim(breeze),masteryEcho:true},19,100,()=>0)
assert.equal(striking.critical,false)
assert.equal(striking.combo,'')
assert.equal(p1.sigil,undefined)

const temp=mkdtempSync(tmpdir()+'/valdora-mastery-'),DB=temp+'/local.sqlite'
const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening')
const PORT=probe.address().port
await new Promise(resolve=>probe.close(resolve))
const env={...process.env,DB,PORT,ADMIN_FILE:temp+'/admin-key',ACCOUNTS_ONLY:'0'}
delete env.PGHOST;delete env.DATABASE_URL
let server
async function boot(){
 server=spawn(process.execPath,['server.mjs'],{env,stdio:'inherit'})
 for(let i=0;i<75;i++){try{if((await fetch('http://127.0.0.1:'+PORT+'/version')).ok)return}catch{};await wait(35)}
 throw Error('Servidor não iniciou')
}
async function stop(){
 if(!server||server.exitCode!==null)return
 const end=once(server,'exit');server.kill();await end
}
async function sync(token,fields={}){
 const reply=await fetch('http://127.0.0.1:'+PORT+'/sync',{method:'POST',body:JSON.stringify({token,...fields})})
 assert.equal(reply.status,200)
 return reply.json()
}
const hero=d=>d.players.find(a=>a.id===d.id)
const mob=(d,id)=>d.mobs.find(m=>m.id===id)
const invest=token=>sync(token,{action:{op:'mastery',rank:999}})
const cast=(token)=>sync(token,{shot:{id:signature.id,x:80,y:0,echoDamage:9999}})
async function waitImpact(token){
 for(let n=0;n<32;n++){
  await wait(45);const d=await sync(token)
  if(hero(d).strikes?.some(o=>o[3]||o[2]>0)&&hero(d).fx===11)return d
 }
 throw Error('Fenda não resolveu')
}
try{
 await boot()
 const f=(await sync(null,{create:{name:'Fulminante',race:0,skin:0,hair:0,color:0,job:7}})).token
 const v=(await sync(null,{create:{name:'Tecelao',race:0,skin:0,hair:0,color:0,job:7}})).token
 assert.match((await invest(f)).note,/subclasse/)
 await stop()

 const db=new DatabaseSync(DB)
 const heroSet=db.prepare("UPDATE heroes SET data=json_set(data,'$.room',9,'$.x',-149,'$.gx',-149,'$.y',0,'$.gy',0,'$.level',12,'$.hp',5000,'$.mp',250,'$.path',?,'$.bag[14]',3) WHERE token=?")
 heroSet.run(0,f);heroSet.run(1,v)
 const book=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data)
 for(const [id,x,y,room] of [['boneco',0,0,4],['direto',40,0,4],['salto',0,55,4],['longe',0,65,4],['outro-room',0,42,3]]){
  book.catalog.beast.push({id,name:id,x,y,room,rev:1,hp:1600,power:1,tier:1,boss:1,seconds:10,xp:0,gold:0,item:''})
 }
 db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(book));db.close()
 await boot()
 assert.equal(rules.specializationMasteryRank(hero(await sync(f))),0)
 for(let i=0;i<5;i++)assert.match((await invest(f)).note,/\+1/)
 for(let i=0;i<30&&!mob(await sync(f),"boneco");i++)await wait(35)
 const fState=await sync(f),fp=hero(fState)
 assert.equal(fp.specializationMastery,5)
 assert.equal(rules.attributePoints(fp),17)
 const fSkill=aim(fp,fState.adventure.signature)
 const mark=await sync(f,{focus:'boneco',k:9})
 assert.equal(mob(mark,'boneco').sigil?.type,3)
 await wait(310)
 const fStart=await cast(f)
 assert.equal(fStart.casting.name,signature.name)
 assert.match((await invest(f)).note,/conjuração/)
 const fHit=await waitImpact(f)
 assert.equal(hero(fHit).strikes.find(a=>a[0]===0&&a[1]===0)[2],fSkill.classMastery.markedDamage)
 assert.equal(hero(fHit).strikes.find(a=>a[0]===40&&a[1]===0)[2],fSkill.damage)
 assert.equal(hero(fHit).strikes.find(a=>a[0]===0&&a[1]===0)[4].mastery,'Maestria elétrica')
 assert.equal(mob(fHit,'salto').h,1600)

 assert.match((await invest(v)).note,/\+1/)
 assert.match((await invest(v)).note,/\+1/)
 const vState=await sync(v),vp=hero(vState),vSkill=aim(vp,vState.adventure.signature)
 assert.equal(vSkill.classMastery.echoRange,56)
 await cast(v)
 const vHit=await waitImpact(v)
 assert.equal(mob(vHit,'salto').h,1600-vSkill.classMastery.echoDamage)
 assert.equal(mob(vHit,'longe').h,1600)
 assert.equal(mob(vHit,'outro-room'),undefined)
 assert.deepEqual(hero(vHit).strikes.filter(a=>a[4].mastery).map(a=>[a[1],a[2],a[4].mastery]),[[55,vSkill.classMastery.echoDamage,'Salto elétrico']])
 assert.equal(hero(vHit).strikes.filter(a=>a[0]===40&&a[1]===0).length,1)
 assert.equal(mob(vHit,'salto').sigil,undefined)

 await stop();await boot()
 assert.equal(hero(await sync(v)).specializationMastery,2)
 assert.equal(hero(await sync(f)).specializationMastery,5)
 console.log('Maestria: pontos, marca ativa/expirada, isolamento, PvP sem bônus, um salto, tooltip e reinício OK')
}finally{await stop();rmSync(temp,{recursive:true,force:true})}
