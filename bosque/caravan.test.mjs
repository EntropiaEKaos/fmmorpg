import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './grimoire.js'
import {grimoireAction,grimoireView,prepareGrimoire} from './grimoire.mjs'
import {caravans} from './caravan.mjs'

const origin=250000
function setup(){
 const make=(id,level=3)=>({id,room:3,x:-124,y:73,hp:100,level,bag:Array(22).fill(0),gold:0,xp:0,last:origin})
 const leader=make('a'),friend=make('b'),passenger=make('c'),novice=make('d',2)
 const people=[leader,friend,passenger,novice],players=new Map(people.map(p=>[p.id,p]))
 const saved=[],notices=[]
 const event=caravans({players,earn:(p,n)=>p.xp+=n,saveHero:p=>saved.push(JSON.parse(JSON.stringify(p))),announce:line=>notices.push(line)},origin)
 let t=origin
 function advance(duration=50,follow=false){
  for(let i=0;i<duration;i+=50){
   t+=50
   for(const p of people)p.last=t
   if(follow)for(const p of people){
    const w=event.view(p,t).wagon
    if(w&&p.room===0){p.x=w.x;p.y=w.y}
   }
   event.tick(t)
  }
 }
 function run(op,p){return event.action(p,{op},t)}
 function start(first=true){
  assert.equal(event.view(leader,t).phase,'staging')
  assert.match(run('joinCaravan',novice),/nível 3/)
  leader.x=160
  assert.match(run('joinCaravan',leader),/Aproxime/)
  leader.x=-124
  assert.match(run('joinCaravan',leader),/aceita/)
  assert.match(run('joinCaravan',leader),/já está/)
  if(first)assert.match(run('joinCaravan',passenger),/aceita/)
  advance(19950)
  assert.equal(event.view(leader,t).phase,'staging')
  advance()
  assert.equal(event.view(leader,t).phase,'travel')
  // Travel into the overworld through the Cedro gate.
  for(const p of people){p.room=0;p.x=-113;p.y=5}
  if(first)assert.match(run('joinCaravan',friend),/aceita/)
 }
 function until(phase,cap){
  for(let i=0;i<cap&&event.view(leader,t).phase!==phase;i+=50)advance(50,true)
  assert.equal(event.view(leader,t).phase,phase)
 }
 return {leader,friend,passenger,novice,event,people,run,start,advance,until,saved,notices,get now(){return t}}
}
{
 const s=setup(),{leader,friend,passenger,novice,event,people,advance,run,until,saved}=s
 s.start()
 until('ambush',30000)
 assert.equal(event.enemies(novice,s.now).length,0)
 assert.equal(event.sheltered(novice,s.now),false)
 assert.equal(event.sheltered(leader,s.now),true)
 leader.aloft={k:'pano',room:0};assert.equal(event.sheltered(leader,s.now),false);assert.equal(event.view(leader,s.now).near,false);delete leader.aloft
 leader.x+=60
 assert.equal(event.sheltered(leader,s.now),false)
 leader.x-=60
 assert.equal(event.visible(novice).length,4)
 assert.equal(event.enemies(leader,s.now).length,4)
 const foes=event.enemies(leader,s.now)
 advance(1900,true);assert.equal(event.view(leader,s.now).integrity,108)
 event.hit(leader,foes[0],s.now,40);event.hit(friend,foes[3],s.now,30)
 for(const m of foes)m.h=0
 until('repair',40000)
 assert.match(run('repairCaravan',novice),/nível 3/)
 assert.match(run('repairCaravan',leader),/Consertando/)
 assert.match(run('repairCaravan',friend),/Já tem/)
 leader.x+=12;advance()
 assert.equal(event.view(friend,s.now).canRepair,true)
 assert.match(run('repairCaravan',friend),/Consertando/)
 advance(2600,true)
 assert.equal(event.view(friend,s.now).integrity,120)
 until('success',30000)
 assert.deepEqual(people.map(p=>[p.gold,p.xp,p.bag[20]]),[[65,95,3],[65,95,3],[0,0,0],[0,0,0]])
 assert.deepEqual(saved.map(p=>p.id),['a','b'])
 assert.equal(event.view(leader,s.now).rewarded,true)
 assert.match(run('joinCaravan',leader),/ainda não saiu/)
 advance(180000)
 assert.equal(event.view(leader,s.now).phase,'staging')
 assert.equal(event.view(leader,s.now).rewarded,false)
 assert.equal(leader.bag[20],3)
 leader.room=3
 assert.match(run('amberBanner',leader),/Crie/)
 leader.bag[21]=1
 assert.match(run('amberBanner',leader),/equipado/)
 assert.equal(leader.bag[21],0)
 assert.equal(leader.amberBanner,true)
 assert.match(run('amberBanner',leader),/devolvido/)
 assert.equal(leader.bag[21],1)
 assert.ok(event.view(leader,s.now).recipes)
 assert.match(run('cedarRecipe',leader),/desconhecida/)
 leader.bag[1]=2
 assert.match(event.action(leader,{op:'cedarRecipe',id:'provisions'},s.now),/4 Poção/)
 assert.equal(leader.bag[6],4)
 assert.equal(leader.bag[20],2)
 assert.match(event.action(leader,{op:'cedarRecipe',id:'provisions'},s.now),/materiais/)
 leader.room=4
 assert.equal(event.view(leader,s.now).recipes,null)
 assert.match(event.action(leader,{op:'cedarRecipe',id:'ward'},s.now),/Vila do Cedro/)
 leader.room=3
 advance(180000)
 assert.equal(event.view(leader,s.now).recipes,null)
 assert.match(event.action(leader,{op:'cedarRecipe',id:'ward'},s.now),/enquanto houver/)
 const recipe=rules.recipes.find(r=>r[0]===21)
 assert.deepEqual(recipe,[21,1,{20:3,4:1},1])
}
{
 const s=setup();s.start(false)
 s.until('ambush',30000)
 s.advance(40000,true)
 assert.equal(s.event.view(s.leader,s.now).phase,'rescue')
 assert.match(s.notices[0],/acampamento/)
 assert.equal(s.leader.bag[20],0)
 s.leader.x-=200
 assert.match(s.run('joinCaravan',s.leader),/Aproxime/)
 s.advance(50,true)
 assert.match(s.run('joinCaravan',s.leader),/Resgate aceito/)
 assert.match(s.run('joinCaravan',s.friend),/Resgate aceito/)
 assert.match(s.run('joinCaravan',s.passenger),/Resgate aceito/)
 assert.match(s.run('recoverCaravan',s.leader),/Derrote/)
 const foes=s.event.enemies(s.leader,s.now)
 assert.equal(foes.length,3)
 s.event.heal(s.passenger,s.passenger,s.now,20)
 s.event.heal(s.friend,s.leader,s.now,8)
 for(const m of foes){s.event.hit(s.leader,m,s.now,12);m.h=0}
 assert.equal(s.event.view(s.leader,s.now).canRecover,true)
 assert.match(s.run('recoverCaravan',s.leader),/Recuperando/)
 s.leader.x+=13;s.advance();s.advance(50,true)
 assert.equal(s.event.view(s.leader,s.now).canRecover,true)
 assert.match(s.run('recoverCaravan',s.leader),/Recuperando/)
 s.advance(2200,true)
 assert.equal(s.event.view(s.leader,s.now).phase,'rescued')
 assert.equal(s.leader.bag[20],2)
 assert.equal(s.friend.bag[20],2)
 assert.equal(s.passenger.bag[20],0)
 assert.match(s.run('recoverCaravan',s.leader),/Entre no resgate/)
 assert.equal(s.leader.bag[20],2)

}
{
 const p={job:0,room:3,down:0,out:false,gold:150,bag:Array(22).fill(40),storyEldor:{completedAt:1}}
 prepareGrimoire(p)
 const [a,b]=grimoireView(p,origin).recipes
 assert.equal(a.amber[20],2)
 assert.equal(b.amber,null)
 p.bag[20]=0
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id,variant:'amber'},origin),/Faltam/)
 p.bag[20]=2
 assert.match(grimoireAction(p,{op:'craftTome',id:a.id,variant:'amber'},origin),/aprendido/)
 assert.equal(p.bag[20],0)
 assert.equal(p.bag[0],40-a.materials[0]+2)
 assert.equal(p.gold,115)
}
console.log('Caravanas: escolta em grupo, emboscada, reparo, entrega, falha e receitas verificadas.')
