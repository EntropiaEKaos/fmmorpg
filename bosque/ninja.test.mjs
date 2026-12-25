import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './evolution.js'
import {castNinja,rememberNinjaKill,tickNinja,heldNinjaMob,releaseNinja} from './ninja.mjs'
const hero=()=>({id:'n',job:12,level:12,race:0,x:0,y:0,room:0,mp:200,hp:200,bag:Array(22).fill(0),hits:0,talents:[0,0,0],cool:Array(6).fill(0),target:'m',path:0,depth:0,pack:[],worn:[],practice:Array(9).fill(0)})
const m={id:'m',room:0,x:100,y:0,h:20,max:100,tier:1}
const context={mobs:[m],open:()=>true,stop(){}}
const cast=(p,i,t,c=context)=>castNinja(p,i,rules.rites(p)[i],t,c)
assert.equal(rules.classes.length,15)
for(const race of [0,1,2,3]){const p={...hero(),race};for(let i=0;i<6;i++){assert(rules.allowed(p,i));const s=rules.rites(p,true)[i];assert(Number.isFinite(s.cost));assert(Number.isFinite(s.cd))}assert.equal(rules.signature(p.job).id,'class-12')}
let p=hero()
assert.match(cast(p,2,1000,{...context,open:(_,x)=>x<30}),/bloqueado/);assert.equal(p.x,0);assert.equal(p.mp,200)
assert.equal(cast(p,2,1000),undefined);assert.equal(p.x,64)
assert.equal(cast(p,3,2000),undefined);assert.equal(p.x,0)
assert.match(cast(p,3,3000),/selo/)
assert.match(cast(p,4,3000),/Abata/)
rememberNinjaKill(p,{...m,h:0},3000)
assert.equal(cast(p,4,3100),undefined);assert.equal(p.summon.ninja,'echo');assert.equal(p.summon.until,15100)
assert.match(cast(p,5,4000),/aliado ativo/)
tickNinja(p,15101);assert.equal(p.summon,null)
m.h=41;assert.match(cast(p,5,16000),/40%/);m.h=20
m.elite=true;assert.match(cast(p,5,16000),/40%/);delete m.elite
assert.equal(cast(p,5,16000),undefined);assert(heldNinjaMob(m,16001));assert.equal(m.h,20)
const rival=hero();assert.match(cast(rival,5,17000),/40%/)
p.room=10;tickNinja(p,18000);assert.equal(p.summon,null);assert(!heldNinjaMob(m,18000));assert.match(cast(p,2,18000),/PvE/)
p=hero();assert.equal(cast(p,5,20000),undefined);releaseNinja(p,21000);assert.equal(p.summon,null);assert(!heldNinjaMob(m,21000))
console.log('Ninja: treze classes, quatro povos, selos, obstáculos, duração, exclusividade, limite de PV, elite imune e saída de PvE OK.')
