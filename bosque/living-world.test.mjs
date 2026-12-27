import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import {livingWorld} from './living-world.mjs'
import {legacyInvasionAt,vigilWindowOpen,LEGACY_CYCLE_MS,VIGIL_PHASE_MS} from './invasion-clock.mjs'
let t=Date.UTC(2026,11,27,10),data={},saved=0,announcements=[],damaged=0
const make=id=>({id,room:0,level:5,x:0,y:0,hp:100,last:t,gold:0,xp:0})
const a=make('a'),b=make('b'),c=make('c'),players=new Map([['a',a],['b',b],['c',c]])
const options={data,players,earn:(p,n)=>p.xp+=n,persist:()=>saved++,announce:s=>announcements.push(s),damage:()=>damaged++}
const w=livingWorld(options)
const dead={tier:1,h:0}
for(let i=0;i<20;i++)w.killed(a,dead,t)
assert.equal(w.view(a,t).points,8)
for(const m of [{...dead,pack:true},{...dead,colossus:true},{...dead,h:5},{...dead,livingWorld:true}])w.killed(b,m,t)
assert.equal(w.view(a,t).points,8)
w.escorted(b,t);assert.equal(w.view(a,t).points,12)
w.tick(t);assert.equal(w.view(a,t).phase,'defense')
assert.equal(w.visible(a).length,0);assert.match(w.join(a,t),/proximidade/)
for(const p of players.values())Object.assign(p,{room:3,x:-124,y:73,last:t})
assert.equal(w.visible(c).length,3);assert.equal(w.enemies(c,t).length,0)
assert.match(w.join(a,t),/aceita/);w.join(b,t)
for(const m of w.enemies(a,t)){w.hit(a,m,t,160);m.h=0}
t+=600;for(const p of players.values())p.last=t
w.tick(t);assert.equal(w.view(a,t).phase,'boss')
const boss=w.enemies(a,t)[0];w.hit(a,boss,t,540);boss.h=0
t+=600;for(const p of players.values())p.last=t
w.tick(t);assert.equal(w.view(a,t).result,'vitória');assert.equal(a.gold,90);assert.equal(a.xp,140);assert.equal(b.gold,0);assert.equal(c.gold,0)
const reloaded=livingWorld(options);reloaded.tick(t+1200);assert.equal(reloaded.view(a,t).result,'vitória');assert.equal(reloaded.visible(a).length,0);assert.equal(a.gold,90)
assert(announcements.some(x=>x.includes('Comandante')));assert(saved>0)
console.log('Vigília: cap por herói, exclusões, escolta, defesa, chefe, prêmio único e reinício OK')
{
 const later=t+86400000,d={},world=livingWorld({...options,data:d})
 Object.assign(a,{room:0,last:later});Object.assign(b,{room:0,last:later})
 for(let i=0;i<8;i++)world.killed(a,dead,later)
 world.escorted(b,later);world.tick(later)
 assert.equal(world.view(a,later).city,'Porto da Lua')
 world.tick(later+151000)
 assert.equal(world.view(a,later+151000).result,'derrota')
}

// O evento completo cabe antes da invasão legada mesmo se cada fase durar o limite.
{
 const cycle=Date.UTC(2026,11,29,10), late=cycle+479000,d={},world=livingWorld({...options,data:d})
 Object.assign(a,{room:0,last:late});Object.assign(b,{room:0,last:late});
 for(let i=0;i<8;i++)world.killed(a,dead,late)
 world.escorted(b,late);world.tick(late);assert.equal(world.view(a,late).phase,'gather')
 world.tick(cycle+510000);assert.equal(world.view(a,cycle+510000).phase,'gather')
 const next=cycle+LEGACY_CYCLE_MS;world.tick(next);assert.equal(world.view(a,next).phase,'defense')
 for(let i=0;i<LEGACY_CYCLE_MS;i+=1000)if(vigilWindowOpen(cycle+i)){assert(!legacyInvasionAt(cycle+i));assert(!legacyInvasionAt(cycle+i+2*VIGIL_PHASE_MS))}
 console.log('Vigília: janela comunitária separada da invasão legada OK')
}
