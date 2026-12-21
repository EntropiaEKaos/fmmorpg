import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './subclasses.js'
import {encounters} from './encounters.mjs'
import {clearSpecialty,guardSpecialty,footSpeed,receivedDamage,outgoingDamage,specialtyHit,finishSpecialtyAttack} from './subclasses.mjs'

let id=0
const hero=(job,path,extra={})=>({
 id:String(++id),job,path,level:2,depth:0,room:0,x:0,y:0,race:0,hits:0,hp:100,mp:100,
 bag:Array(20).fill(0),talents:[0,0,0],practice:Array(9).fill(0),cool:Array(6).fill(0),...extra
})
const t=1000,enemy={x:30,y:0},other={x:30,y:0}
assert.equal(rules.specialties.length,12)
assert(rules.specialties.every((pair,i)=>pair.length===rules.branches[i].length))

const bastion=hero(0,0,{x:10,guard:t+5500}),friend=hero(4,0)
guardSpecialty(bastion,t)
const alt=hero(0,0,{x:20,guard:t+5500});guardSpecialty(alt,t)
assert.equal(receivedDamage(friend,80,t,[alt,bastion,friend]),56)
assert.equal(bastion.hp,76);assert.equal(alt.hp,100)
assert.equal(receivedDamage(friend,80,t,[bastion,friend]),80)
guardSpecialty(bastion,t);bastion.hp=3
assert.equal(receivedDamage(friend,30,t,[bastion,friend]),28);assert.equal(bastion.hp,1)
bastion.hp=100;guardSpecialty(bastion,t)
friend.room=1
assert.equal(receivedDamage(friend,30,t,[bastion,friend]),30)
friend.room=bastion.room=14;friend.match=bastion.match='arena';friend.team=1;bastion.team=0
guardSpecialty(bastion,t)
assert.equal(receivedDamage(friend,30,t,[bastion,friend]),30)
friend.team=0
assert.equal(receivedDamage(friend,30,t,[bastion,friend]),18)

const gladiator=hero(0,1,{guard:t+5500})
assert.equal(outgoingDamage(gladiator,enemy,1,100,t),100)
receivedDamage(gladiator,9,t,[])
assert.equal(outgoingDamage(gladiator,enemy,0,100,t),100)
assert.equal(outgoingDamage(gladiator,enemy,1,100,t),130)
assert.equal(outgoingDamage(gladiator,enemy,1,100,t),100)
receivedDamage(gladiator,9,t,[])
assert.equal(outgoingDamage(gladiator,enemy,1,100,t+5000),100)

const oracle=hero(1,0)
finishSpecialtyAttack(oracle,11,1,t);assert.equal(oracle.mp,100)
finishSpecialtyAttack(oracle,2,2,t);assert.equal(oracle.mp,100)
finishSpecialtyAttack(oracle,11,2,t);assert.equal(oracle.mp,108)
oracle.mp=163;finishSpecialtyAttack(oracle,11,2,t);assert.equal(oracle.mp,165)
const pyro=hero(1,1)
finishSpecialtyAttack(pyro,11,0,t);assert.equal(outgoingDamage(pyro,enemy,1,100,t),100)
finishSpecialtyAttack(pyro,11,1,t);assert.equal(outgoingDamage(pyro,enemy,1,100,t),125)
assert.equal(outgoingDamage(pyro,enemy,1,100,t),100)
finishSpecialtyAttack(pyro,11,2,t);pyro.room=15
assert.equal(outgoingDamage(pyro,enemy,1,100,t),100)

const scout=hero(2,0)
specialtyHit(scout,enemy,1,0,t);assert.equal(footSpeed(scout,t),1)
specialtyHit(scout,enemy,1,20,t);assert.equal(footSpeed(scout,t),1.3)
assert.equal(footSpeed(scout,t+2500),1)
const sniper=hero(2,1)
assert.equal(outgoingDamage(sniper,{x:134,y:0},0,100,t),100)
assert.equal(outgoingDamage(sniper,{x:135,y:0},0,100,t),120)
assert.equal(outgoingDamage(sniper,{x:180,y:0},1,100,t),100)

const phantom=hero(3,0,{root:t+1000})
guardSpecialty(phantom,t);assert.equal(phantom.root,0);assert.equal(footSpeed(phantom,t),1.2)
clearSpecialty(phantom);assert.equal(footSpeed(phantom,t),1)
const duelist=hero(3,1)
specialtyHit(duelist,enemy,0,20,t)
assert.equal(outgoingDamage(duelist,other,1,100,t),100)
assert.equal(outgoingDamage(duelist,enemy,1,100,t),125)
assert.equal(outgoingDamage(duelist,enemy,1,100,t),100)
specialtyHit(duelist,enemy,0,20,t)
assert.equal(outgoingDamage(duelist,enemy,1,100,t+4000),100)

const hosp=hero(4,0), patient=hero(2,0,{hp:10}), inq=hero(4,1)
const medium=hero(5,0), reaper=hero(5,1,{hp:40})
const souls=hero(6,0), lord=hero(6,1), fallen=hero(2,-1,{hp:0,down:t+5000})
let servantHits=0
const party=new Map([hosp,patient,inq,medium,reaper,souls,lord,fallen].map(p=>[p.id,p]))
const encounter=encounters({players:party,mobs:[],stop:()=>{},messages:[],act:(_,k)=>{assert.equal(k,12);servantHits++}})
encounter.cast(hosp,1,patient.id,t)
assert(patient.hp>10)
assert.equal(receivedDamage(patient,60,t,[]),36)
assert.equal(receivedDamage(patient,60,t,[]),60)
inq.cool[1]=t+1800;specialtyHit(inq,enemy,1,50,t);assert.equal(inq.cool[1],t+800)
specialtyHit(inq,enemy,1,50,t);assert.equal(inq.cool[1],t)

patient.hp=10
encounter.cast(medium,2,patient.id,t)
const pulse=rules.rites(medium)[2].heal
assert.equal(patient.hp,10+pulse);assert.equal(patient.hot.left,5)
for(let i=1;i<=5;i++)encounter.tickHero(patient,t+1000*i)
assert.equal(patient.hp,10+6*pulse);assert.equal(patient.hot,null)
specialtyHit(reaper,enemy,1,100,t);assert.equal(reaper.hp,56)
specialtyHit(reaper,enemy,1,5,t);assert.equal(reaper.hp,57)

encounter.cast(souls,4,fallen.id,t)
assert.equal(fallen.hp,Math.ceil(rules.stats(fallen).hp*.85))
assert.equal(fallen.guard,t+4500)
encounter.cast(lord,5,null,t)
encounter.tickHero(lord,t+500);assert.equal(servantHits,1)
encounter.tickHero(lord,t+1699);assert.equal(servantHits,1)
encounter.tickHero(lord,t+1700);assert.equal(servantHits,2)
assert.equal(rules.rites(souls)[5].interval,1500)
const arenaNecro=hero(6,1,{room:14,match:'arena',team:0,mp:100})
assert.match(encounter.cast(arenaNecro,5,null,t),/fora da arena/)
assert.match(encounter.cast(arenaNecro,4,null,t),/indisponível na arena/)
assert.equal(arenaNecro.mp,100)
const newHero=hero(0,-1,{guard:t+5000})
receivedDamage(newHero,9,t,[]);assert.equal(outgoingDamage(newHero,enemy,1,100,t),100)
console.log('Especialidades originais: gatilhos, consumo, duração, proteção de aliados, arena e limites OK')
await import('./attributes.js')
const storm=hero(7,0),bolt={name:'Teste',shape:0,reach:120,power:100,radius:20,cost:10,cd:1000}
assert.equal(rules.aimedSkill(storm,bolt).cast,280)
assert.equal(rules.aimedSkill(storm,bolt).damage,Math.round(rules.stats(storm).atk*1.2))
storm.path=1
assert.equal(rules.aimedSkill(storm,{...bolt,shape:1}).radius,25)
assert.equal(rules.damageType(storm,11),3)
assert(!rules.allowed(storm,4))
console.log('Tempestário e duas especialidades OK')
