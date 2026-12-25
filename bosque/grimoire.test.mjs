import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './grimoire.js'
import {prepareGrimoire,grimoireAction,grimoireView,findTome,tomeAid,wardDamage,usableTome} from './grimoire.mjs'
const matchRecipe=(p,s)=>p.grimoire.known.includes(s.id)
const hero=job=>({id:'hero-'+job,job,room:3,x:0,y:0,race:0,level:1,hits:0,bag:Array(20).fill(40),gold:150,hp:50,talents:[0,0,0]})
assert.equal(new Set(rules.grimoire.flat().map(s=>s.id)).size,45)
for(let job=0;job<15;job++){
 const p=hero(job)
 prepareGrimoire(p)
 const [a,b,echo]=rules.grimoire[job]
 assert.equal(grimoireView(p,Date.now()).recipes.length,3)
 assert.match(grimoireAction(p,{op:'equipTome',id:a.id}),/Aprenda/)
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id}),/Capítulo I/)
 assert.match(grimoireAction(p,{op:'craftTome',id:rules.grimoire[(job+1)%15][0].id}),/não pertence/)
 assert.equal(p.gold,150)
 p.storyEldor={completedAt:1}
 p.room=0
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id}),/cidade/)
 p.room=3;p.queue=1
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id}),/fila/)
 p.queue=0;p.gold=0
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id}),/Faltam/)
 p.gold=150
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id}),/aprendido/)
 assert.equal(p.gold,115)
 for(const [i,n] of Object.entries(a.materials))assert.equal(p.bag[i],40-n)
 assert.equal(findTome(p,a.id),a)
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id}),/já aprendido/)
 assert.equal(p.gold,115)
 assert.equal(findTome(p,b.id),undefined)
 assert.match(grimoireAction(p,{op:'craftTome',id:b.id}),/Capítulo II/)
 p.surveyEldor={completedAt:1}
 assert.match(grimoireAction(p,{op:'craftTome',id:b.id}),/aprendido/)
 assert.equal(p.gold,60)
 assert.equal(findTome(p,a.id),a)
 assert.match(grimoireAction(p,{op:'equipTome',id:b.id}),/Equipado/)
 assert.equal(findTome(p,a.id),undefined)
 const persisted=JSON.parse(JSON.stringify(p))
 prepareGrimoire(persisted)
 assert.equal(findTome(persisted,b.id),b)
 assert.equal(rules.tomeProfile(p,a).cd,a.cd)
 assert.match(grimoireAction(p,{op:'craftTome',id:echo.id}),/Farol Veterano/)
 p.farolRecord={veteranBest:{0:20_000}}
 assert.equal(grimoireView(p,Date.now()).recipes[2].chapterDone,true)
 const normal=rules.tomeProfile(p,a),side=rules.tomeProfile(p,echo)
 assert(side.radius>normal.radius&&side.cost>normal.cost&&side.cd>normal.cd)
 assert((side.damage||side.heal||side.ward)<(normal.damage||normal.heal||normal.ward))
 p.gold=65
 assert.match(grimoireAction(p,{op:'craftTome',id:echo.id,variant:'amber'}),/indisponível/)
 assert.match(grimoireAction(p,{op:'craftTome',id:echo.id}),/aprendido/)
 assert.equal(p.gold,0)
 assert(matchRecipe(p,echo))
 assert.match(grimoireAction(p,{op:'equipTome',id:echo.id}),/Equipado/)
 prepareGrimoire(p)
 assert.equal(findTome(p,echo.id),echo)
}
const p=hero(4),ally=hero(0),stranger=hero(2)
stranger.room=4
const aim={u:0,v:0,radius:70}
assert.equal(tomeAid(p,{...aim,effect:'heal',heal:20},[p,ally,stranger],10),true)
assert.equal(p.hp,70);assert.equal(ally.hp,70);assert.equal(stranger.hp,50)
tomeAid(p,{...aim,effect:'ward',ward:20},[p,ally,stranger],10)
assert.equal(p.grimWard,undefined);assert.equal(wardDamage(ally,50,11),30);assert.equal(wardDamage(ally,50,12),50)
tomeAid(p,{...aim,effect:'ward',ward:20},[p,ally],10)
assert.equal(wardDamage(ally,50,4010),50)
assert.equal(usableTome({...p,room:10}),false)
assert.equal(usableTome({...p,room:14,match:'arena'}),false)
const bruiser=rules.grimoire[0][1],a=hero(0)
const untrained=rules.tomeProfile(a,bruiser,true)
a.attributes=[10,0,8,5,5,3,0,0,0,0]
const trained=rules.tomeProfile(a,bruiser,true)
assert.ok(trained.damage>untrained.damage&&trained.cost<untrained.cost&&trained.cd<untrained.cd&&trained.rootMs>untrained.rootMs)
assert.equal(rules.tomeProfile(hero(7),rules.grimoire[7][0]).classMastery,undefined)
console.log('Grimório: 39 receitas, Eco horizontal, espaço único, capítulos, custos, troca, legado, escala e restrições OK')
