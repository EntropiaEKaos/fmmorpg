import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {casting,tickCast} from './casting.mjs'
process.env.DB=':memory:'
delete process.env.PGHOST
delete process.env.DATABASE_URL
const {campaign,inside}=await import('./campaign.mjs')
const t=Date.now(),mobs=[],world={data:{}},hits=[]
const hero=id=>({id,name:id,job:6,hits:0,race:0,talents:[0,0,0],level:1,last:t,bag:Array(30).fill(0),pack:[],kills:1,x:0,y:0,room:0,gold:0,xp:0,mp:14})
const p=hero('A'),q=hero('B')
const game=campaign({players:new Map([['a',p],['b',q]]),world,mobs,messages:[],earn:(p,n)=>p.xp+=n,stop:()=>{},same:rules.sameSpace,act:(p,k,s)=>hits.push(s)})
game.init(p);game.init(q)
const act=(op,id,text,who=p)=>game.action(who,{op,id,text},t)
act('squad');act('invite','B');act('accept',null,null,q)
assert.equal(game.view(p,t).party.length,2)
const save=(kind,record,id,rank='admin')=>game.manage({op:'save',kind,record,id},'agent',rank)
const job=world.data.catalog.balance[6]
assert.throws(()=>save('balance',job,job.id,'gm'))
save('balance',{...job,atk:35},job.id)
assert.equal(rules.classes[6][4],35)
save('event',{name:'Lua',start:t,duration:1,repeat:1,xp:200,gold:100,beast:''})
game.tick(t)
for(let n=0;n<2;n++)game.distribute(p,{tier:1,xp:100,gold:20})
assert.equal(p.xp,230);assert.equal(q.gold,20);assert.equal(q.bag[2],1);assert.equal(p.bag[2],1)
game.fire(p,{id:'bolt',x:400,y:0},t)
assert.equal(p.mp,14);assert.equal(casting(p).end,t+350)
tickCast(p,t+349);assert.equal(p.mp,14)
tickCast(p,t+350);assert.equal(p.mp,0)
game.tick(t+689);assert.equal(hits.length,0)
game.tick(t+690);assert.equal(hits.length,1)
assert(inside(hits[0],{x:100,y:10}));assert(!inside(hits[0],{x:260,y:0}))
assert(!inside({shape:1,u:10,v:10,radius:5},{x:10,y:16}))
const m=world.data.catalog.mystery[0]
assert(!('answer' in game.view(p,t).lore[0]))
p.room=3;act('mystery',m.id,m.word)
act('mystery',m.id,m.answer);assert.equal(p.lore.bell,1)
p.room=0;p.x=m.x;p.y=m.y
act('mystery',m.id,m.answer);act('mystery',m.id,m.answer)
assert.equal(p.pack.length,1);assert.equal(p.lore.bell,2)
act('launch','r10');assert.equal(q.room,15)
const b=mobs[0];b.h=b.max*.7;game.tick(t+1200)
assert(b.shield);assert.equal(mobs.length,3)
mobs.slice(1).forEach(a=>a.h=0);b.h=b.max*.3;game.tick(t+1800)
assert.equal(b.phase,3);assert(!b.shield)
act('report','B','Ajuda')
game.manage({op:'reply',id:world.data.desk.tickets[0].id,text:'Recebido'},'gm','gm')
assert.equal(game.view(p,t).inbox[0].reply,'Recebido')
assert.throws(()=>game.manage({op:'ban',id:'B',text:'Prova',hours:1},'gm','gm',()=>false),/restrito/)
game.tick(t+61000);assert.equal(game.view(p,t).events.length,0)
console.log('Grupo, distribuição, agenda, mira, mistério, raid, classes e moderação OK')
p.worn=[];p.bag[7]=1;p.bag[2]=6;p.bag[8]=2;p.crafts=0
act('seal','frost');assert.equal(p.seal,undefined)
act('seal','ember');act('seal','ember')
assert.equal(p.bag[7],0);assert.equal(p.bag[2],4);assert.equal(p.crafts,1)
assert.equal(game.view(p,t).spells[0].power,213)
p.worn=[null,null,null,null,null,p.pack[0].id];p.pack[0].set=1
assert.equal(game.view(p,t).spells[0].power,222)
p.book={'Lobo glacial':3};act('seal','frost')
p.mp=30;game.fire(p,{id:'meteor',x:0,y:0},t+64000)
tickCast(p,t+64650);game.tick(t+65650);assert.equal(hits.at(-1).radius,79)
act('seal',null);assert.equal(game.view(p,t).spells[1].radius,61)
act('seal','veil');assert.equal(p.seal,null)
p.bag[10]=1;p.bag[2]=2;act('seal','veil')
assert.equal(game.view(p,t).spells[1].cost,20)
console.log('Forja, requisitos, sinergia, raio e mana OK')

// Selo, atributos e conjuração devem coincidir com a prévia da HUD.
act('seal','ember')
p.attributes=[0,10,8,5];p.mp=100
const start=t+70000
const preview=rules.aimedSkill(p,game.view(p,start).spells[0],true)
game.fire(p,{id:'bolt',x:100,y:0},start)
assert.equal(casting(p).end,start+preview.cast)
assert.match(act('seal','veil'),/conjuração/)
assert.equal(p.seal,'ember')
tickCast(p,start+preview.cast)
assert.equal(p.shotCD.bolt,start+preview.cast+preview.cd)
game.tick(start+preview.cast+preview.delay)
assert.equal(hits.at(-1).damage,preview.damage)
assert.equal(preview.damage,Math.round(Math.round(rules.stats(p).atk*2.22)*1.16))
console.log('Selo com Intelecto, Agilidade, Domínio e conjuração OK')

// Existing seven-class catalogs retain their tuned values on upgrade.
const legacy={data:{catalog:{...world.data.catalog,balance:world.data.catalog.balance.slice(0,7)}}}
campaign({players:new Map(),mobs,world:legacy,messages:[]})
assert.equal(legacy.data.catalog.balance.length,15)
assert.equal(legacy.data.catalog.balance[6].atk,35)
assert.equal(legacy.data.catalog.balance[7].name,'Tempestário')
console.log('Migração do catálogo para quinze classes OK')
const {cross}=await import('./crossings.mjs')
for(const route of rules.routes){
 const a={room:route.from,x:route.x+40,y:route.y}
 const go=()=>cross(a,route.id,[],t,()=>{})
 go();assert.equal(a.room,route.from)
 a.x=route.x;go();assert.equal(a.room,route.to)
 assert(rules.routes.some(r=>r.from===a.room&&r.x===a.x&&r.y===a.y&&r.to===route.from))
}
const miner={room:11,x:201,y:-94}
assert.match(cross(miner,'quartzo',[{room:11,h:1}],t,()=>{}),/Derrote/)
assert.equal(miner.room,11)
for(let job=0;job<15;job++){
 const caster={...hero('arco'+job),job,mp:100}
 const registry=new Map([[caster.id,caster]])
 const impacts=[]
 const local=campaign({players:registry,mobs:[],world:{data:{}},messages:[],stop:()=>{},same:rules.sameSpace,act:(_,k,s)=>impacts.push(s)})
 local.init(caster)
 const spell=local.view(caster,t).signature
 local.fire(caster,{id:'class-'+((job+1)%15),x:12,y:7},t)
 assert(!casting(caster))
 local.fire(caster,{id:spell.id,x:12,y:7},t)
 assert(casting(caster))
 tickCast(caster,t+1000);local.tick(t+3000)
 assert.equal(impacts.length,1)
 assert.equal(impacts[0].id,spell.id)
 assert.equal(caster.mp,100-spell.cost)
}
console.log('Rotas bidirecionais, bloqueios e doze disparos exclusivos OK')

// Dois grupos fazem a mesma raid ao mesmo tempo, cada um na própria sala.
{
 const heroes=['C','D','E','F'].map(hero),players=new Map(heroes.map(a=>[a.id,a])),herd=[]
 const two=campaign({players,world:{data:{}},mobs:herd,messages:[],earn(){},stop(){},same:rules.sameSpace,act(){}})
 for(const a of heroes)two.init(a)
 const go=(who,op,id)=>two.action(who,{op,id},Date.now())
 for(const [a,b] of [[heroes[0],heroes[1]],[heroes[2],heroes[3]]]){go(a,'squad');go(a,'invite',b.id);go(b,'accept');assert.equal(go(a,'launch','r10'),'Raid iniciada!');assert.equal(a.room,b.room)}
 assert.equal(heroes[0].room,15);assert.equal(heroes[2].room,100);assert.equal(herd.length,2)
 herd[1].h=herd[1].max*.7;two.tick(Date.now())
 assert(herd[1].shield&&!herd[0].shield);assert(herd.slice(2).every(a=>a.room===100))
 assert.equal(rules.affinity({name:'x',room:100}),rules.affinity({name:'x',room:15}));assert.equal(rules.affinity({name:'x',room:101}),rules.affinity({name:'x',room:16}))
 console.log('Raids simultâneas em salas separadas OK')
}
