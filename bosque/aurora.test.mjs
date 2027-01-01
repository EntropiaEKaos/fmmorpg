import assert from 'node:assert/strict'
import './rules.js';import './awakening.js';import './rites.js';import './attributes.js';import './lands.js';import './isles.js';import './jade.js';import './terra.js';import './umbra.js';import './mountains.js';import './deep.js';import './sky.js';import './abyss.js'
import {livingLibrary,placements,auroraGuide,auroraPlacements,auroraRoute,auroraWeek,postcardPlacements} from './library-world.mjs'
const create=()=>livingLibrary({data:{},earn:(p,x)=>p.xp+=x,save(){}})
let l=create(),t=Date.UTC(2027,0,1)
const p={id:'p',room:0,x:0,y:0,hp:100,gold:0,xp:0,aurora:'existing cosmetic',last:t}
const q={...p,id:'q'}
const go=(p,o)=>Object.assign(p,{room:o.room,x:o.x,y:o.y,last:t})
const touch=(p,id,op='libraryOpen')=>l.action(p,{id,op},t)
assert.equal(new Set(auroraPlacements.map(o=>o.id)).size,5)
for(const o of auroraPlacements)assert(!rules.peakAt(o.x,o.y),o.id)
assert.equal(auroraWeek(Date.UTC(2027,0,3,23,59))+1,auroraWeek(Date.UTC(2027,0,4)))
assert.notDeepEqual(auroraRoute(t),auroraRoute(t+604800000))
go(p,auroraRoute(t)[0]);assert.match(touch(p,auroraRoute(t)[0].id).note,/primeiro/)
assert.match(touch(p,auroraGuide.id).note,/Aproxime/)
for(let week=0;week<3;week++){
 go(p,auroraGuide);assert.match(touch(p,auroraGuide.id).note,/iniciada/)
 const route=auroraRoute(t)
 go(p,route[1]);assert.match(touch(p,route[1].id).note,/pista/)
 for(const [i,o] of route.entries()){
  go(p,o);if(!p.library?.read?.includes(o.bookId))assert.match(touch(p,o.id).note,/Leia/)
  go(p,placements.find(b=>b.id===o.bookId));assert(touch(p,o.bookId).book)
  go(p,o);assert.match(touch(p,o.id,'libraryRecall').note,/Toque/)
  assert.match(touch(p,o.id).note,i===2?/concluída/:/Chama/)
  assert.equal(l.view(p).aurora.n,i+1)
 }
 assert.equal(p.gold,120*(week+1));assert.equal(p.xp,250*(week+1))
 assert.match(touch(p,route[2].id).note,/já completou/)
 assert.equal(p.aurora,'existing cosmetic')
 l=create();assert(l.view(JSON.parse(JSON.stringify(p))).aurora.claimed)
 if(week<2){t+=604800000;p.last=t;assert(!l.view(p).aurora.started)}
}
assert(p.auroraTitle);assert.equal(l.view(p).aurora.complete,3)
assert(!l.view(q).aurora.started);assert.equal(q.gold,0)
p.down=true;assert.match(touch(p,auroraGuide.id).note,/Não é possível/)
console.log('Aurora: rotação UTC, três chamas em ordem, leitura física, recompensa semanal, persistência e isolamento OK')

const collector={id:'collector',hp:100,gold:0,xp:0,last:t,room:0,x:0,y:0}
assert.match(touch(collector,postcardPlacements[0].id).note,/Aproxime/)
for(const o of postcardPlacements){
 assert(rules.capital(o.room).open(o.x,o.y),o.id)
 go(collector,o);assert.match(touch(collector,o.id,'libraryRecall').note,/Visite/)
 assert(touch(collector,o.id).postcard.title);touch(collector,o.id)
}
assert.equal(l.view(collector).postcards.items.length,6)
assert(collector.postcardTitle);assert.equal(collector.gold,0);assert.equal(collector.xp,0)
assert.equal(create().view(JSON.parse(JSON.stringify(collector))).postcards.items.length,6)
assert.equal(l.view(q).postcards.items.length,0)
console.log('Postais: seis capitais, validação física, releitura, persistência, sem duplicar ou gerar bônus')
