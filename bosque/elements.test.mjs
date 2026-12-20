import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {elementalHit} from './elements.mjs'
const hero=job=>({job,id:'hero'+job,attributes:Array(10).fill(0),room:0,pack:[],worn:[]})
const mage=hero(1),archer=hero(2),knight=hero(0),dummy={tier:1}
const hit=(p,a,k,t=1,roll=.8)=>elementalHit(p,a,k,{},100,t,()=>roll)
assert.equal(hit(mage,{room:8,tier:2},11).damage,120)
assert.equal(hit(archer,{room:8,tier:2},11).damage,75)
assert.equal(hit(knight,{tier:4},1).damage,88)
knight.attributes[8]=20
assert.equal(hit(knight,{tier:4},1).damage,100)
mage.attributes[7]=20
assert.equal(hit(mage,dummy,11,1,.19).damage,150)
assert.equal(hit(mage,dummy,6).combo,'')
assert.equal(hit(mage,dummy,11).combo,'')
assert.equal(hit(archer,dummy,11,4001).combo,'')
assert.equal(hit(mage,dummy,11,4002).damage,130)
assert(!dummy.sigil)
const enemy=hero(3)
enemy.attributes[9]=20
assert.equal(hit(mage,enemy,11,1,.1).damage,100)
assert.equal(hit(archer,enemy,11,2).damage,92)
Object.assign(mage,{match:'arena',room:14,team:1})
Object.assign(archer,{match:'arena',room:14,team:0})
hit(mage,enemy,11)
assert(!hit(archer,enemy,11).combo)
archer.team=1
assert.equal(hit(mage,enemy,11).combo,'Choque térmico')
for(const [first,second,name] of [[6,9,'Tempestade'],[8,10,'Crepúsculo'],[9,1,'Aço condutor']]){
 knight.match='arena';knight.room=14;knight.team=1
 hit(mage,dummy,first)
 assert.equal(hit(knight,dummy,second).combo,name)
}
console.log('Elementos, resistências, crítico, armadura, quatro combos e equipes OK')
const geared=hero(2)
geared.pack=Array.from({length:6},(_,slot)=>({slot,id:'piece'+slot,rank:3,set:slot%3,kind:2,plus:0,roll:1,affix:0,sockets:[]}))
geared.worn=geared.pack.map(o=>o.id)
assert.deepEqual(rules.battleStats(geared),{crit:5,armor:11,ward:5,pen:5})
assert.equal(rules.resisted(100,rules.defenses(geared),0,6),95)
assert.equal(rules.resisted(100,rules.defenses(geared),1,6),95)
console.log('Equipamento e mitigação OK')
