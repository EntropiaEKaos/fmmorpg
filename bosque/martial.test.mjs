import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './evolution.js'
import './grimoire.js'
import './subclasses.js'
import {resetMartial,tickMartial,martialHit,martialCost,martialSpend,martialDamage,martialWard,martialRite} from './martial.mjs'
const hero=job=>({id:'h'+job,job,race:0,level:10,x:0,y:0,room:0,mp:60,hp:60,bag:Array(22).fill(0),hits:0,talents:[0,0,0],cool:Array(6).fill(0),target:'m',path:0,depth:0,worn:[],pack:[],practice:[]})
const mob={id:'m',room:0,tier:1,x:70,y:0,h:75,max:75}
const ctx={enemies:()=>[mob],stop(){},restore(p,n){p.hp=Math.min(rules.stats(p).hp,p.hp+n)}}
const rite=(p,i,t)=>martialRite(p,i,rules.rites(p)[i],t,ctx)
for(const job of [13,14]){
 const p=hero(job),s=rules.stats(p)
 for(const k of ['hp','mp','atk','range'])assert(Number.isFinite(s[k]))
 for(let k=0;k<11;k++){const a=rules.skill(p,k,Date.now(),true);assert(Number.isFinite(a.damage));assert(Number.isFinite(a.cd));assert(a.name)}
 for(let i=0;i<4;i++){const a=rules.rites(p,true)[i];assert(rules.allowed(p,i));assert(Number.isFinite(a.cd));assert(Number.isFinite(a.cost));assert(a.name)}
 assert(!rules.allowed(p,4)&&!rules.allowed(p,5))
 assert.equal(rules.grimoire[job].length,3)
 assert.equal(rules.specialties[job].length,2)
 assert.equal(rules.aimedSkill(p,rules.signature(job),true).classMastery.rank,0)
 assert.equal(rules.evolution.names[job].length,5)
}
const p=hero(13),q=rules.rites(p)[0],mp=p.mp
assert(!martialCost(p,q,1000))
assert.match(rite(p,2,1000),/Chi/);assert.equal(p.mp,mp)
martialHit(p,{...mob,dummy:true},0,10,1000)
martialHit(p,mob,1,10,1000);martialHit(p,mob,0,0,1000)
assert.equal(rules.chi(p),0)
for(let i=0;i<6;i++)martialHit(p,mob,0,10,1000+i)
assert.equal(rules.chi(p),5)
assert(martialSpend(p,q,1500));assert.equal(p.chi,3)
assert.equal(rite(p,3,1800),undefined);assert.equal(p.chi,0);assert(p.hp>60);assert.equal(p.mp,mp-rules.rites(p)[3].cost+15)
for(let i=0;i<2;i++)martialHit(p,mob,0,10,2000+i)
assert.equal(rite(p,2,2300),undefined);assert.equal(p.chi,0);assert.equal(p.guard,2300+rules.rites(p)[2].guardMs)
martialHit(p,mob,0,10,3000);tickMartial(p,23001);assert.equal(rules.chi(p),0)
martialHit(p,mob,0,10,25000);p.x=400;tickMartial(p,25100);assert.equal(rules.chi(p),0)
assert.match(rite(p,2,26000),/PvE/);assert(martialCost(p,q,26000))
const h=hero(14)
assert.equal(rite(h,2,1000),undefined);assert.equal(h.hunterMark.id,mob.id)
assert.equal(martialDamage(h,mob,100,2000),115)
assert.equal(martialDamage(h,{...mob,room:9},100,2000),125)
assert.equal(martialDamage(h,{...mob,id:'other'},100,2000),100)
assert.equal(martialDamage(h,mob,100,9001),100)
assert.equal(rite(h,3,2200),undefined);assert.equal(martialWard(h,100,4,3000),70)
assert.equal(martialWard(h,100,3,3000),100);assert.equal(martialWard(h,100,4,9000),100)
h.match='arena';assert.equal(martialDamage(h,mob,100,2500),100);assert.equal(martialWard(h,100,4,2500),100)
resetMartial(h);assert(!h.hunterMark&&!h.shadowWardUntil)
console.log('Monge e Caçador: classes, Chi, limite/expiração, custos, meditação, garça, marca, purificação e bloqueio PvP OK')
