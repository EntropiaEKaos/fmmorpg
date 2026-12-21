import assert from 'node:assert/strict'
import './rules.js'
import {life} from './life.mjs'
const p={room:17,level:1,job:0,race:0,talents:[0,0,0],bag:Array(22).fill(0),hits:0,gold:1e6,last:1}
const run=(item,op='supplyUse')=>life(p,{item,op})
const base=rules.stats(p)
assert.equal(new Set(rules.sundries.map(r=>r.text)).size,720)
assert.equal(new Set(rules.sundries.map(r=>r.name)).size,720)
for(const r of rules.sundries){
 const gold=p.gold
 p.hp=p.mp=1
 run(r.id,'supplyBuy')
 assert.equal(p.gold,gold-r.price)
 const before=p.bag.slice()
 run(r.id)
 if(r.atk){
  const s=rules.stats(p)
  for(const key of ['hp','mp','atk'])assert.equal(s[key],base[key]+r[key])
  run(r.id)
  assert.deepEqual(rules.stats(p),base)
 }else{
  assert.ok(!p.supplies[r.id])
  if(r.contents){
   for(const [id,n] of r.contents)before[id]+=n
   assert.deepEqual(p.bag,before)
  }else{
   assert.equal(p.hp,1+r.hp)
   assert.equal(p.mp,1+r.mp)
   rules.awardSupply(p,r.id)
   assert.match(run(r.id),/Aguarde/)
   p.last+=15000
  }
 }
}
p.room=0
assert.match(run(10,'supplyBuy'),/Feira/)
assert.match(run(-1),/Indisponível/)
assert.match(run(719),/ausente/)
console.log('720 itens verificados')
