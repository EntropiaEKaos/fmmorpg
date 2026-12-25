import assert from 'node:assert/strict'
import {southernFront} from './south.mjs'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
const data={guilds:[{name:'Sol'},{name:'Lua'}],wars:[],castles:['Sol','']}
const front=southernFront(data,[])
const a={id:'a',x:451,y:660,room:0,guild:'Sol',hp:100},b={...a,id:'b',guild:'Lua'}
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
assert.equal(tick(60000,a).scores[0].points,1)
tick(61000,b)
assert.equal(tick(77000,b).owner,'Sol')
data.wars.push(['Lua','Sol'])
tick(78000,b)
assert.equal(tick(93000,b).owner,'Lua')
assert.equal(tick(1800000).last,'Sol')
assert.equal(data.south.owner,'')
const solar={id:'solar',x:431,y:494,room:0,guild:'Sol',hp:100}
const lunar={...solar,id:'lunar',guild:'Lua'}
const outsider={...solar,id:'outsider',guild:''}
const supporter={...solar,id:'supporter',x:495,y:825}
const beforeGold=solar.gold=180
tick(1800001,solar,lunar,outsider,supporter)
assert.match(front.action(solar,'north',1800001),/rival/)
assert.match(front.action(outsider,'north',1800001),/guilda/)
lunar.x=480;lunar.y=655
tick(1800051,solar,lunar,supporter)
assert.match(front.action(solar,'north',1800051),/retirada/)
assert.match(front.action(supporter,'south',1800051),/retirada/)
assert.match(front.action(solar,'south',1800051),/Aproxime/)
assert.equal(front.view(1800051,solar).load.id,'north')
assert.equal(front.view(1800051,lunar).load,null)
assert.match(front.action(solar,'deliver',1800051),/círculo/)
solar.x=447;solar.y=650
tick(1800101,solar,lunar,supporter)
assert.match(front.action(solar,'deliver',1800101),/rival/)
lunar.x=330;lunar.y=545
tick(1800201,solar,lunar,supporter)
assert.match(front.action(solar,'deliver',1800201),/\+2 pontos/)
assert.match(front.action(solar,'deliver',1800201),/não tem/)
assert.equal(front.view(1800201,solar).scores[0].points,2)
assert.equal(front.view(1800201,solar).owner,'')
assert.equal(solar.gold,beforeGold)
assert.equal(front.view(1800201,solar).routes[0].readyAt,1890201)
supporter.down=true
tick(1800251,solar,lunar,supporter)
assert.equal(front.view(1800251,supporter).load,null)
assert.equal(front.view(1800251,supporter).routes[1].occupied,false)
supporter.down=false
tick(1800301,supporter)
assert.match(front.action(supporter,'south',1800301),/retirada/)
supporter.x=308
tick(1800351,supporter)
assert.equal(front.view(1800351,supporter).load,null)
supporter.x=495
tick(1800401,supporter)
assert.match(front.action(supporter,'south',1800401),/retirada/)
tick(1875402,supporter)
assert.equal(front.view(1875402,supporter).load,null)
assert.equal(front.view(1875402).scores.find(a=>a.guild==='Sol').points,2)
assert.match(front.action(supporter,'south',1875402),/retirada/)
supporter.x=449;supporter.y=654
tick(1875502,supporter)
assert.match(front.action(supporter,'deliver',1875502),/\+2 pontos/)
assert.equal(front.view(1875502,supporter).scores[0].points,4)
assert.ok(front.view(1875502,supporter).routes[1].readyAt>front.view(1875502,supporter).routes[0].readyAt)
assert.equal(tick(3600000).last,'Sol')
assert.equal(tick(5400000).last,'Sol','rodada sem vencedor preserva o estandarte anterior')
assert.equal(data.guilds[0].vigiliaWins,2,'distintivo fica salvo na guilda, sem repetir em rodada vazia')
assert.equal(data.guilds[1].vigiliaWins,undefined)
for(let job=0;job<13;job++){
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
console.log('Vigília: torre, duas rotas, bloqueio rival, perda de carga, pontuação e estandarte. Talentos das doze classes OK')
