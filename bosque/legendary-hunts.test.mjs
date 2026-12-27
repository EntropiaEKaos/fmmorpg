import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './evolution.js'
import './lands.js'
import './mountains.js'
import './legendary-hunts.js'
import './wardrobe.js'
import {legendaryHunts,isLegendHunt} from './legendary-hunts.mjs'
const L=rules.legendHunts,D=86400000
let saves=0,damage=0,notices=[]
const players=new Map(),h=legendaryHunts({players,earn:(p,n)=>p.xp+=n,save:()=>saves++,damage:(p,n)=>{p.hp-=n;damage+=n},notice:(p,n)=>notices.push(n)})
const maker=(id,over={})=>({id,name:id,job:2,race:0,level:30,room:0,x:L.npc.x,y:L.npc.y,hp:500,mp:500,xp:0,gold:0,last:D*3+1000,...over})
const p=maker('hero'),spy=maker('spy'),put=(p,pos)=>Object.assign(p,pos)
players.set('p',p);players.set('s',spy)
let t=D*3+1000
assert.equal(L.offer(t).id,'cervobruma');assert.equal(L.offer(t+D).id,'grifoazul');assert.equal(L.offer(t+2*D).id,'escorpiaoambar');assert.equal(L.offer(t+3*D).id,'cervobruma')
for(const q of L.hunts)for(const a of [...q.traces,q.lair]){assert(rules.challenge.open({room:0,...a}));assert(!rules.peakAt(a.x,a.y));for(const [x,y] of [[-280,180],[-155,90],[-310,110],[-100,95],[-380,-150]])assert(Math.hypot(a.x-x,a.y-y)>=200)}
assert(isLegendHunt('rareHuntAccept'));assert(!isLegendHunt('rareHuntReward'))
let low=maker('low',{level:11});assert.match(h.action(low,{op:'rareHuntAccept'},t),/nível 12/)
const q=L.offer(t),trace=()=>({op:'rareHuntTrace',id:q.id})
assert.match(h.action(p,trace(),t),/Maera/)
assert.match(h.action(p,{op:'rareHuntAccept'},t),/Pista 1/)
assert.match(h.action(p,{op:'rareHuntAccept'},t),/já segue/)
assert.match(h.action(p,trace(),t),/Aproxime/)
put(p,q.traces[1]);assert.match(h.action(p,trace(),t),/Aproxime/)
put(p,q.traces[0]);assert.match(h.action(p,{...trace(),id:'forjado'},t),/desconhecido/)
assert.match(h.action(p,trace(),t),/Pista 2/)
put(p,q.traces[1]);p.aloft={room:0};assert.match(h.action(p,trace(),t),/terra firme/);delete p.aloft
assert.match(h.action(p,trace(),t),/despertou/)
const m=h.visible(p,t)[0];assert(m&&m.h===q.hp);assert.equal(h.visible(spy,t).length,0)
assert(!h.hit(spy,m,t,500));assert.equal(spy.gold,0)
assert.match(h.action(p,trace(),t),/andamento/)
// Telegraphed pressure only to the owner; actual evasion and rage.
p.last=t+=1500;h.tick(t);assert(m.blast);put(p,{x:m.blast.x+90,y:m.blast.y});p.last=t+=1300;h.tick(t);assert.equal(damage,0)
p.last=t+=3200;put(p,{x:m.x,y:m.y});p.hp=500;h.tick(t);assert(m.blast);p.last=t+=1300;h.tick(t);assert(damage>0);assert.equal(spy.hp,500)
const s=p.rareHunt;s.trophies=['grifoazul','escorpiaoambar'];m.h=0
assert(h.hit(p,m,t,q.hp));assert(s.done);assert.equal(p.gold,q.reward[0]);assert.equal(p.xp,q.reward[1]);assert.equal(L.found(p).length,3)
assert(!h.hit(p,m,t,2000));assert.match(h.action(p,trace(),t),/concluída/);assert.equal(h.visible(p,t).length,0)
const tint=rules.wardrobe.tints.findIndex(q=>q.need==='rastros');assert(rules.wardrobe.open(p,tint));assert(!rules.wardrobe.open(spy,tint))
assert(notices.some(x=>x.includes('Tinta')))
t+=D;p.last=t;put(p,L.npc);assert.equal(h.view(p,t).step,0);assert.equal(h.view(p,t).trophies.length,3)
let q2=L.offer(t),a={op:'rareHuntTrace',id:q2.id};h.action(p,{op:'rareHuntAccept'},t);put(p,q2.traces[0]);h.action(p,a,t);put(p,q2.traces[1]);h.action(p,a,t);assert(h.visible(p,t).length)
p.room=3;p.last=t+=1200;h.tick(t);assert(!h.visible(p,t).length);p.room=0;assert.match(h.action(p,a,t),/frio/)
p.last=t+=L.retry;h.tick(t);assert.match(h.action(p,a,t),/despertou/)
const copy=JSON.parse(JSON.stringify(p)),h2=legendaryHunts({players:new Map([['p',copy]]),earn:()=>{},save:()=>{},damage:()=>{}})
assert.equal(h2.visible(copy,t).length,0);assert.equal(h2.view(copy,t).step,3);assert.match(h2.action(copy,a,t),/frio/)
assert(saves>8)
console.log('Caçadas lendárias: rotação, nível, proximidade/ordem, aérea/PvP, encontro privado, esquiva, recompensa/tinta, reinício/retry, anti-replay OK')
