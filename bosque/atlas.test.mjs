import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './grimoire.js'
import './subclasses.js'
import './journal.js'
import {atlas,populate} from './atlas.mjs'
import {createEcos} from './ecos.mjs'

const mobs=[],nodes=[]
populate(mobs,nodes)
assert.equal(new Set([...mobs,...nodes].map(o=>o.id)).size,972)
for(const z of rules.provinces){
 const hunt=mobs.filter(a=>a.atlas===z.i)
 assert.equal(hunt.length,21)
 assert.equal(hunt.filter(a=>a.elite).length,1)
 const gathering=nodes.filter(a=>a.atlas===z.i)
 assert.equal(gathering.length,6)
 assert.deepEqual(gathering.map(n=>n.type),rules.atlasGathering(z))
 assert.ok(gathering.some(n=>n.type===0)&&gathering.some(n=>n.type===1))
 assert.equal(gathering.some(n=>n.type===2),[3,5,8,11].includes(z.biome))
 assert.equal(gathering.some(n=>n.type===3),[0,2,3,4,8,9,10].includes(z.biome))
 for(const a of [...hunt,...gathering])assert.equal(rules.province(a.x,a.y),z)
}
const create=job=>({job,id:String(job),name:'Hero'+job,x:0,y:0,level:10,room:0,practice:Array(9).fill(0),depth:0,
 pack:[],worn:Array(6).fill(null),talents:[0,0,0],bag:Array(22).fill(0),hits:0,hp:120,mp:100,race:0})
for(let j=8;j<12;j++){
 for(const path of [0,1]){
  const p=create(j)
  p.path=path
  rules.investSpecializationMastery(p)
  const sig=rules.aimedSkill(p,rules.signature(j),true)
  assert.equal(sig.classMastery.rank,1)
  assert.ok(sig.damage>0&&sig.reach>0&&sig.cd>0)
  for(let k=0;k<4;k++){
   const s=rules.skill(p,k,0,true)
   assert.ok(s.name&&s.cd>0&&(s.damage>0||s.heal>0))
  }
  assert.ok(rules.rites(p)[0].name)
  assert.equal(rules.allowed(p,3),j===8||j===11)
  assert.equal(rules.grimoire[j].length,3)
  assert.ok(rules.node(p,path).name&&rules.specialties[j][path])
 }
}
const p=create(8),q=create(10),r=create(11)
const players=new Map([[1,p],[2,q],[3,r]])
const data={guilds:[]},events=createEcos(data,players),lands=atlas(data,players,()=>{})
let t=700000000
events.tick(t)
lands.travel(p,-2,t);assert.equal(p.x,0)
for(const z of rules.provinces){
 lands.travel(p,z.i,t);assert.equal(rules.province(p.x,p.y),z)
}
for(const a of players.values()){
 events.menu(a,t,a===q?'flag1':'flag0')
 lands.travel(a,-2,t)
 assert.ok(rules.inWar(a))
}
assert.ok(rules.hostile(p,q)&&!rules.friend(p,q))
assert.ok(!rules.hostile(p,r)&&rules.friend(p,r))
const w=data.ecos.war
w.supply[0]=10
const launch=()=>{t+=31000;events.menu(p,t,'siege01');lands.tick(t)}
launch()
assert.equal(w.armies.length,1)
assert.equal(lands.visible(p).length,0)
q.x=p.x;q.y=p.y
assert.equal(lands.visible(q).length,1)
lands.tick(t+100)
lands.tick(t+1600)
assert.ok(q.hp<120)
w.armies[0].h=0
lands.tick(t+30000)
assert.equal(w.points[0].h,12)
launch();lands.tick(t+30000)
assert.equal(w.points[0].h,5)
launch();lands.tick(t+30000)
assert.equal(w.points[0].owner,0)
assert.equal(w.scores[0],1)
assert.equal(lands.passable(q,...rules.keeps[0],t+31000),true)
assert.equal(lands.passable(q,...rules.keeps[0],t+50000),false)
assert.equal(lands.passable(p,...rules.keeps[0],t+50000),true)
lands.tick(t+604800000)
assert.equal(p.x,0)
console.log('Atlas: 36 províncias, 4 classes, PvP por facção, escolta, interceptação, brecha e fim da campanha OK')
assert.equal(new Set(rules.provinces.flatMap(z=>z.species)).size,144)
for(let i=0;i<60;i++)for(let j=0;j<60;j++){
 const u=(i+.5)/10,v=(j+.5)/10
 const [x,y]=rules.worldPoint(u,v),[a,b]=rules.worldCell(x,y)
 assert.ok(Math.abs(a-u)<1e-7&&Math.abs(b-v)<1e-7)
 assert.ok(rules.province(x,y))
}
const temp=[]
const patrol=populate(temp,[])
for(const t of [0,3000,6000,9000]){
 patrol(t)
 for(const m of temp)assert.equal(rules.province(m.x,m.y)?.i,m.atlas)
}
const traveler=create(8),explorer=atlas({},new Map([[8,traveler]]),()=>{})
for(const z of rules.provinces){
 explorer.travel(traveler,z.i,t)
 explorer.tick(t+=500)
}
assert.equal(traveler.explored.length,36)
traveler.gold=0
const initialGold=traveler.gold
for(const z of rules.provinces){
 const {x,y}=z.monument
 assert.equal(rules.province(x,y),z)
 Object.assign(traveler,{x,y})
 explorer.tick(t+=200)
 explorer.tick(t+=200)
}
assert.equal(traveler.monuments.length,36)
assert.equal(traveler.gold-initialGold,rules.provinces.reduce((s,z)=>s+10*z.tier,0))
for(const z of rules.provinces){
 for(let step=0;step<=35;step++){
  const x=z.x+(z.monument.x-z.x)*step/35,y=z.y+(z.monument.y-z.y)*step/35
  for(const a of mobs)assert.ok(Math.hypot(a.x-x,a.y-y)>117+(a.variant===1?21:0),z.name+' · '+a.label)
 }
}
