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
const game=campaign({players:new Map([['a',p],['b',q]]),world,mobs,messages:[],earn:(p,n)=>p.xp+=n,stop:()=>{},same:(p,q)=>p.room===q.room,act:(p,k,s)=>hits.push(s)})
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
