import assert from 'node:assert/strict'
import './rules.js';import './lands.js';import './isles.js';import './jade.js';import './terra.js';import './umbra.js';import './mountains.js';import './deep.js';import './sky.js'
import {immortals,immortalPosition,immortalPaths} from './immortals.mjs'
const lore=immortalLore
assert.equal(lore.length,9)
const ground=(room,x,y)=>room===0?x> -1060&&x<175&&y> -405&&y<910&&(Math.abs(x-(243+37*Math.sin(y/72)))>42||Math.abs(y)<21||Math.abs(y-655)<24)&&!(x>-230&&x<-119&&y>-140&&y<-36)&&!rules.peakAt(x,y):rules.isCapital(room)?rules.capital(room).open(x,y):room===70?rules.deep.solid(x,y):room===80?rules.sky.solid(x,y):Math.abs(x)<225&&Math.abs(y)<127
for(const [id,legs] of Object.entries(immortalPaths))for(const a of legs)for(let i=0;i<a.path.length;i++){
 const [x,y]=a.path[i],[u,v]=a.path[(i+1)%a.path.length];for(let k=0;k<=100;k++)assert(ground(a.room,x+(u-x)*k/100,y+(v-y)*k/100),id)
}
for(let t=0;t<3*86400000;t+=317667)for(const a of lore){const pos=immortalPosition(a.id,t);assert(pos&&ground(pos.room,pos.x,pos.y));assert(Math.hypot(pos.vx,pos.vy)<=.0201)}
assert.notEqual(immortalPosition('nyx',1).room,immortalPosition('nyx',86400001).room)
let t=1000
const make=id=>({id,room:0,x:0,y:0,hp:100,level:20,last:t,gold:500,xp:0,bag:Array(22).fill(5),mount:-1})
let p=make('hero'),spy=make('spy'),saved
const players=new Map([[p.id,p],[spy.id,spy]])
const world=()=>immortals({players,earn:(h,n)=>h.xp+=n,save:h=>{if(h===p)saved=structuredClone(h)},damage:(h,n)=>h.hp-=n,open:(h,x,y)=>ground(h.room,x,y)})
let s=world()
const go=id=>{Object.assign(p,immortalPosition(id,t));p.last=t}
const q=id=>s.view(p,t).roster.find(a=>a.id===id)
const act=(op,id,answer)=>s.action(p,{op:'immortal'+op,id,answer},t)
const kill=()=>{const a=s.visible(p,t)[0];assert(a);assert(!s.visible(spy,t).length);assert(!s.hit(spy,a,t,99));a.h=0;assert(s.hit(p,a,t,99))}
go('vaelkor');assert(!q('vaelkor').available);assert.match(act('Start','vaelkor'),/capítulo/)
go('kael');assert.equal(q('kael').step,0);p.x+=200;assert.match(act('Start','kael'),/Aproxime/);go('kael')
p.level=1;assert(!q('kael').available);p.level=20
p.mount=0;p.room=0;assert.match(act('Start','kael'),/a pé/);p.mount=-1;go('kael')
assert.match(act('Claim','kael'),/Cumpra/)
act('Start','kael');act('Trial','kael');assert(s.visible(p,t).length);act('Leave','kael');assert(!s.visible(p,t).length)
act('Trial','kael');kill();assert.equal(q('kael').step,2);act('Claim','kael');assert.equal(q('kael').rep,5);let gold=p.gold;act('Claim','kael');assert.equal(p.gold,gold)
go('nyx');act('Start','nyx');s.gathered(p,{type:1,garden:true});assert.equal(q('nyx').count,0)
for(let i=0;i<3;i++)s.gathered(p,{type:1});act('Claim','nyx');assert.equal(q('nyx').step,3);gold=p.gold
act('Recipe','nyx');act('Recipe','nyx');assert.equal(p.gold,gold-30);const bag=p.bag.slice();act('Brew','nyx');assert.equal(p.bag[1],bag[1]-1);assert.equal(p.bag[2],bag[2]-1);assert.equal(p.bag[6],bag[6]+2)
go('aelwyn');act('Start','aelwyn');act('Answer','aelwyn','ouro');assert.equal(q('aelwyn').step,1);act('Answer','aelwyn','juramento');act('Claim','aelwyn')
go('tharok');act('Start','tharok');s.killed(p,{h:0,tier:1,scripted:true});assert.equal(q('tharok').count,0)
for(let i=0;i<3;i++)s.killed(p,{h:0,tier:1});act('Trial','tharok');const boss=s.visible(p,t)[0];assert(boss);t+=5000;p.last=t;boss.h-=30;s.hit(p,boss,t,30);assert.equal(boss.h,boss.max-52);kill();go('tharok');act('Claim','tharok')
assert.equal(s.view(p,t).chapter,2)
go('seraphine');act('Start','seraphine');act('Answer','seraphine','povo');act('Claim','seraphine')
go('durgan');act('Start','durgan');s.crafted(p);s.crafted(p);act('Claim','durgan');assert(p.immortalAura);act('Aura','durgan');assert(!p.immortalAura)
go('morrigan');act('Start','morrigan');act('Answer','morrigan','libertar');act('Claim','morrigan')
go('ilyon');act('Start','ilyon');act('Answer','ilyon','pacto');act('Claim','ilyon')
assert.equal(s.view(p,t).testimonies,8);assert.equal(s.view(p,t).chapter,3)
go('vaelkor');act('Start','vaelkor');act('Trial','vaelkor');assert(s.visible(p,t).length);p.last=t-7000;s.tick(t);assert(!s.visible(p,t).length);p.last=t;act('Trial','vaelkor');kill();act('Claim','vaelkor');assert(s.view(p,t).complete);assert.equal(s.view(p,t).title,'Guardião do Povo')
gold=p.gold;p=structuredClone(saved);players.set(p.id,p);s=world();assert(s.view(p,t).complete);act('Claim','vaelkor');assert.equal(p.gold,gold);assert.equal(s.view(spy,t).testimonies,0)
console.log('Imortais: 9 NPCs, trajetos sem colisão, 3 capítulos, 3 desafios privados, escolhas, fórmula, aura, reputação, isolamento, persistência e anti-replay OK')
