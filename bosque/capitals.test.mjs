import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import {life,prepareLife} from './life.mjs'
import {cross} from './crossings.mjs'
const p={room:0,x:0,y:0,gold:100,xp:0,bag:Array(22).fill(0),id:'luna',level:1}
prepareLife(p)
const stop=a=>{a.gx=a.x;a.gy=a.y}
const run=(op,item,qty)=>life(p,{op,item,qty},(a,n)=>a.xp+=n,stop)
assert.match(run('visit',19),/indisponível/)
for(const cap of rules.capitals){
 run('visit',cap.room)
 assert.equal(p.room,cap.room)
 assert.equal(rules.zone(p),false)
 assert.ok(!rules.hostile(p,{...p,id:'other'}))
 assert.match(run('citySeal',1),/Aproxime/)
 assert.match(run('citySeal',7),/Visite/)
 const before=p.gold
 run('bank',0,5)
 assert.equal(p.gold,before-5)
 run('bank',0,-5)
 for(const [i,[x,y]] of cap.sites.entries()){
  Object.assign(p,{x,y})
  run('citySeal',i+1)
  assert.match(run('citySeal',i+1),/já registrado/)
 }
 assert.equal(p.gold,before+80)
 assert.equal(p.citySeals[cap.room].length,6)
 assert.equal(rules.routes.filter(r=>r.from===cap.room).length,3)
}
assert.equal(p.xp,200)
for(const r of rules.routes.filter(r=>rules.isCapital(r.to)||rules.isCapital(r.from))){
 const a={room:r.from,x:r.x,y:r.y}
 cross(a,r.id,[{room:a.room,h:10}],5000,stop)
 assert.equal(a.room,r.to)
 assert.equal(a.x,r.u);assert.equal(a.y,r.v)
}
console.log('Capitais: 12 distritos, banco, paz, rotas bidirecionais e recompensa única OK')
