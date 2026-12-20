import assert from 'node:assert/strict'
import './rules.js'
import './journal.js'
const hero={gold:0,kills:20,gathers:5,crafts:0,xp:0}
const start=86400000
const earn=(p,n)=>p.xp+=n
rules.resetDaily(hero,start)
assert.equal(rules.claim(hero,0,start,earn),'Objetivo em andamento.')
for(let i=1;i<=12;i++){
 rules.creditKill(hero,{tier:1},start+i*1000)
 hero.kills++
}
assert.equal(hero.chain,10)
assert.equal(hero.book['Limo verde'],12)
const before=hero.gold
rules.claim(hero,0,start+13000,earn)
rules.claim(hero,0,start+15000,earn)
assert.equal(hero.gold,before+70)
assert.equal(hero.xp,70)
rules.creditKill(hero,{room:8,elite:true},start+29000)
assert.equal(hero.book['Lobo glacial'],1)
assert.equal(hero.chain,1)
assert.equal(hero.gold,before+85)
rules.resetDaily(hero,start*2)
assert.equal(hero.day.claimed.length,0)
assert.equal(rules.claim(hero,0,start*2,earn),'Objetivo em andamento.')
console.log('Diário, recompensa única, reinício UTC, elite, sequência e bestiário OK')
