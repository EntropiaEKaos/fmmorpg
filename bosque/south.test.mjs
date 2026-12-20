import assert from 'node:assert/strict'
import {southernFront} from './south.mjs'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
const data={guilds:[{name:'Sol'},{name:'Lua'}],wars:[],castles:['Sol','']}
const front=southernFront(data,[])
const a={x:451,y:660,room:0,guild:'Sol',hp:100},b={...a,guild:'Lua'}
function tick(t,...players){
 for(const p of players)p.last=t
 front.tick(players,t)
 return front.view(t)
}
tick(0,a)
assert.equal(tick(14000,a,b).contested,true)
tick(15000,a)
assert.equal(tick(29000,a).owner,'')
assert.equal(tick(30000,a).owner,'Sol')
assert.equal(tick(60000,a).scores[0].points,2)
tick(61000,b)
assert.equal(tick(77000,b).owner,'Sol')
data.wars.push(['Lua','Sol'])
tick(78000,b)
assert.equal(tick(93000,b).owner,'Lua')
assert.equal(tick(1800000).last,'Sol')
assert.equal(data.south.owner,'')
for(let job=0;job<8;job++){
 const p={job,level:2,talents:[0,0,0],bag:Array(30).fill(0),hits:0,pack:[],practice:[],race:0}
 const shot=()=>rules.aimedSkill(p,rules.signature(job),true)
 const base=shot()
 rules.learnPath(p,0)
 assert.equal(p.discipline.length,0)
 p.level=10
 for(const i of [0,0,1])rules.learnPath(p,i)
 assert.equal(p.discipline.length,2)
 rules.learnPath(p,0)
 assert(shot().damage>base.damage&&shot().radius>base.radius)
 p.discipline=[]
 for(let i=0;i<4;i++)rules.learnPath(p,1)
 assert.equal(p.discipline.length,3)
 assert(shot().cost<base.cost&&shot().cd<base.cd&&shot().cast<base.cast)
}
console.log('Vigília, disputa, pontuação, guerra, reinício de campanha e talentos das oito classes OK')
