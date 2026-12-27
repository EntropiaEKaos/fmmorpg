import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wardrobe'])await import('./'+f+'.js')
const {expeditions}=await import('./expeditions.mjs')
const F=rules.fortaleza,S=rules.deep,g=F.gate,DAY=86400000
let t=30000*DAY+1000
const hero=(id,o={})=>({id,name:id,room:70,x:g.x,y:g.y+44,level:12,job:0,race:0,hp:900,mp:99,last:t,squad:'team',gold:500,xp:0,bag:Array(22).fill(0),pack:[],worn:[],book:{},talents:[0,0,0],practice:Array(9).fill(0),discipline:[],...o})
function setup(team){
 const mobs=[],saved=new Map(),players=new Map(team.map(p=>[p.id,p])),hits=[]
 const exp=expeditions({players,mobs,stop:p=>{p.gx=p.x;p.gy=p.y},save:p=>saved.set(p.id,JSON.parse(JSON.stringify(p))),earn:(p,n)=>p.xp+=n,damage:(p,n)=>hits.push([p.id,n]),messages:[],leader:p=>team[0].id,random:()=>.4})
 const tick=(ms,active=team)=>{for(let end=t+ms;t<end;){t+=50;for(const p of active)p.last=t;exp.tick(t)}}
 const start=()=>exp.start(team[0],'fortaleza',t)
 const put=(p,q)=>Object.assign(p,{x:q.x,y:q.y})
 const enter=()=>{assert.match(start(),/Fortaleza/);return exp.runs.get(team[0].room)}
 function branch(r,i){
  const choice=F.routes[i]
  assert.equal(r.hall,4);assert(!exp.open(team[0],50,0));assert(exp.open(team[0],50,80));assert(exp.open(team[0],50,-80))
  team.forEach((p,j)=>put(p,F.routes[j%2]));tick(2000);assert.equal(r.stage,0)
  team.forEach(p=>put(p,choice));tick(1200);assert.equal(r.stage,1);assert.equal(r.path.id,choice.id);assert.equal(r.hall,choice.hall)
  return choice
 }
 function mechanism(r){
  team.forEach(p=>put(p,F.winch));tick(2500);assert(!r.disabled);assert(r.hazards.length||hits.length)
  put(team[0],F.lever);tick(1000);assert(!r.disabled);assert.equal(r.hazards.length,0)
  put(team[0],{x:-100,y:0});tick(100);assert.equal(r.hold,0)
  put(team[0],F.lever);tick(1900);assert(r.disabled);assert(r.boss.cooperative);assert.equal(r.boss.label,r.path.bossName)
  assert.equal(r.boss.xp,0);assert.equal(r.boss.gold,0);r.boss.h=0;tick(100);assert.equal(r.stage,2);assert.equal(r.hall,7);assert.equal(r.boss.label,'Regente Acorrentado')
 }
 function victory(r,active=team){
  for(const p of active){put(p,{x:95,y:20});exp.mythicHit(p,r.boss,1)}
  r.boss.h=0;tick(100);assert(r.won)
 }
 return {exp,mobs,saved,players,hits,tick,start,enter,put,branch,mechanism,victory}
}
// Wire format: slot is a sibling of event, not event.slot. An active rescue
// event must never crash the realm minimap, floor, gate interaction or touch UI.
{
 const source=readFileSync(new URL('./isles-draw.js',import.meta.url),'utf8').split('\n').find(line=>line.startsWith('const seaLights='))
 const lights=new Function('state','seaRealm',source+';return seaLights()')
 const wire={isle:{event:{kind:'soterrados',done:false},slot:0,lights:[0]}}
 assert.equal(lights(wire,()=>S).length,7)
 delete wire.isle.slot;assert.deepEqual(lights(wire,()=>S),[])
 wire.isle.slot=0;wire.isle.event.done=true;assert.deepEqual(lights(wire,()=>S),[])
}
assert(S.open(g.x,g.y)&&S.open(g.x,g.y+44));assert(Math.hypot(g.x-S.haven.x,g.y+44-S.haven.y)<S.haven.radius);assert(S.halls.length===8)
for(const route of F.routes)assert(S.halls[4].open(route.x,route.y))
for(const n of [5,6]){for(let x=-157;x<=172;x++)assert(S.halls[n].open(x,0));assert(S.halls[n].open(105,0))}
{
 const a=hero('a'),q=setup([a]);assert.match(q.start(),/heróis reais/)
 const b=hero('b'),w=setup([a,b]);b.level=11;assert.match(w.start(),/nível 12/);b.level=12;b.queue=1;assert.match(w.start(),/fila/);b.queue=0;assert.match(w.exp.start(b,'fortaleza',t),/líder/)
}
{
 const team=[hero('a'),hero('b')],w=setup(team),r=w.enter()
 assert.equal(r.allies.length,0);assert(w.saved.get('a').fortressReturn)
 const c=hero('intruso',{squad:'other'});w.players.set(c.id,c);assert(!w.exp.view(c,t))
 const route=w.branch(r,0);w.mechanism(r)
 w.tick(5300);assert(r.hazards.length||w.hits.length)
 w.victory(r);for(const p of team){
  assert.equal(p.gold,730);assert.equal(p.xp,660);assert.equal(p.pack.length,1);assert.equal(p.sea.fortaleza,1);assert(F.record(p,route.id));assert.equal(p.seaPrize.tint,route.tint);assert(w.saved.get(p.id).sea.fortalezaRoutes.includes(route.id))
  const i=rules.wardrobe.tints.findIndex(q=>q.name===route.tint);assert(rules.wardrobe.open(p,i));w.exp.leave(p)
 }
 assert.match(w.start(),/intervalo/);assert(!w.mobs.length||w.mobs.every(m=>!m.h))
 t+=F.cooldown;for(const p of team)p.last=t
 const twice=setup(team),r2=twice.enter();twice.branch(r2,1);twice.mechanism(r2);twice.victory(r2)
 for(const p of team){assert.equal(p.gold,730);assert.equal(p.xp,660);assert.equal(p.pack.length,1);assert.equal(p.sea.fortaleza,2);assert(F.record(p,'veu'));assert.equal(p.seaPrize.tint,F.routes[1].tint);twice.exp.leave(p)}
}
{
 const team=[hero('a'),hero('b'),hero('c')],q=setup(team),r=q.enter();q.branch(r,0);q.mechanism(r);q.victory(r,team.slice(0,2))
 assert.equal(team[2].gold,500);assert(!F.record(team[2],'ferro'));assert.equal(team[0].gold,730)
}
{
 const team=[hero('a'),hero('b')],q=setup(team);q.enter();team[1].last=t-7000;assert(!q.exp.canStrike(team[0],t));q.tick(16000,[team[0]]);assert(!q.exp.runs.size);assert.equal(team[0].room,70);assert.equal(team[0].x,g.x);assert(!q.mobs.length);assert(!team[0].fortressReturn)
 const restored={...q.saved.get('a'),room:rules.realmTools.runRoom(30,4),fortressReturn:true};q.exp.recover(restored);assert.equal(restored.room,70);assert.equal(restored.x,g.x);assert(!restored.fortressReturn)
}
{
 const team=[hero('a'),hero('b')],q=setup(team),r=q.enter();r.end=t+300;q.tick(400);assert.equal(q.exp.runs.size,0);assert.equal(team[0].gold,500)
}
console.log('Fortaleza: rotas físicas, alavanca + guincho, armadilhas, 3 chefes, 2 tintas, prêmio diário, entrada, isolamento e limpeza OK.')
