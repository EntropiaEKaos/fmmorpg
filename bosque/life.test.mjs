import assert from 'node:assert/strict'
import './rules.js'
import {life,prepareLife,justice} from './life.mjs'
const p={room:3,bag:Array(20).fill(0),gold:500,level:1,job:0,race:0,talents:[0,0,0],hits:0,id:'a',kills:0}
prepareLife(p)
const run=(op,item,qty)=>life(p,{op,item,qty},()=>{},()=>{})
run('trade',0);assert.equal(rules.yield(p,3,1),2)
run('shop',0,5);run('vault',0,4);assert.equal(p.bag[0],1)
run('bank',0,100);assert.equal(p.gold,380)
run('house');run('visit',5);assert.equal(p.room,5)
run('rest');assert.equal(p.hp,195)
run('bank',0,-100);run('vault',0,-4);assert.equal(p.bag[0],5)
run('visit',4);run('animal',0);run('animal',2)
assert.equal(p.mount,0);assert.equal(p.pet,2)
run('quest',0);p.kills=5;run('quest',0);assert.equal(p.completed,1)
p.bag[11]=1;p.bag[12]=1;p.iceUntil=4000
assert.equal(rules.skill(p,1,1000).power,65)
assert.equal(rules.skill(p,1,4000).power,30)
p.bag[13]=1;assert.equal(rules.skill(p,2,1).cost,17)
const a={id:'b',gold:0,bounty:0}
justice(p,a,0,[]);assert.equal(p.bounty,50)
justice(a,p,1,[]);assert.equal(a.gold,50);assert.equal(p.bounty,0)
a.defense={a:30001};justice(a,p,25000,[]);assert.equal(a.bounty,0)
console.log('Profissão, cofre, banco, casa, companheiros, missão, sinergias e justiça OK')
