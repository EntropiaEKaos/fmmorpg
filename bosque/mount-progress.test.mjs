import assert from 'node:assert/strict'
import './rules.js'
import {mountTravel,rideStep,mountContactDamage} from './mount-progress.mjs'

const player=(mount,room=0)=>({mount,room,x:0,gx:0,last:0})
const close=(a,b)=>assert(Math.abs(a-b)<1e-9,`${a} != ${b}`)
for(const id of rules.mounts){
 const h=player(id)
 const base=rules.stable[id][1]
 close(mountTravel(h,0),base)
 assert.equal(rules.mountProgress(h,id).rank,1,'existing saves start at rank 1')
 for(let i=1;i<=1000;i++) {
  h.last=i*50
  rideStep(h,h.last,6)
 }
 const copy=JSON.parse(JSON.stringify(h))
 assert.deepEqual(rules.mountProgress(copy,id),{distance:4800,rank:4,bonus:12,next:null})
 close(mountTravel(copy,h.last),base*1.12)
 copy.room=3;assert.equal(mountTravel(copy,h.last),null);assert.equal(rideStep(copy,h.last,6),false)
 copy.room=0;copy.x=311;close(mountTravel(copy,h.last),base);assert.equal(rideStep(copy,h.last,6),false)
 copy.x=304;copy.gx=321;close(mountTravel(copy,h.last),base)
 copy.x=0;copy.match='arena';close(mountTravel(copy,h.last),base);assert.equal(rideStep(copy,h.last,6),false)
}
for(const mount of [-1,2,3,9]){
 const h=player(mount)
 assert.equal(mountTravel(h,0),null);assert.equal(rideStep(h,0,7),false)
}
const horse=player(0)
for(let i=1;i<=20;i++){horse.last=i*50;rideStep(horse,horse.last,6)}
close(mountTravel(horse,1050),6*1.08)
Object.assign(horse,{x:304,y:0,gx:320,gy:60})
close(mountTravel(horse,1050),6*1.08)
horse.gy=0
close(mountTravel(horse,1050),6)
horse.gx=310
close(mountTravel(horse,1050),6*1.08)
horse.x=302
horse.gx=320
close(mountTravel(horse,1050),6*1.08)
horse.transitUntil=1100
close(mountTravel(horse,1050),6,'a portal breaks momentum')
horse.root=1600
assert.equal(rideStep(horse,1050,6),false,'no gain while rooted')
delete horse.root
assert.equal(rideStep(horse,1050,0),false,'wall or standing still')
assert.equal(rideStep(horse,3600,6),false,'no training offline')
horse.last=3800;horse.room=6;horse.mount=4;rideStep(horse,3800,6)
assert.equal(horse.mountDistance[0],120);assert.equal(horse.mountDistance[4],6,'separate progress')
const wolf=player(4,8)
close(mountTravel(wolf,0),6.5*1.12)
wolf.room=9;close(mountTravel(wolf,0),6.5)
const drake=player(5,7)
assert.equal(mountContactDamage(drake,40),30)
for(const room of [0,3,10,14]){drake.room=room;assert.equal(mountContactDamage(drake,40),40)}
drake.room=7;drake.match='arena';assert.equal(mountContactDamage(drake,40),40)
console.log('Montarias: evolução independente, limites, área PvE, terreno e efeitos individuais OK')
