import assert from 'node:assert/strict'
import './walk-motion.js'
const at=(x,y,extra={})=>({id:'hero',room:0,x,y,hp:100,facing:0,...extra})
const m=walkMotion.create()
const send=(t,x,y,extra)=>m.ingest([at(x,y,extra)],t,10000+t)
send(0,0,0)
send(60,4,0)
let prev=0,phases=new Set()
for(let t=70;t<=460;t+=10){
 if(t%60===0&&t<=360)send(t,t/15,0)
 const r=m.get('hero',t)
 assert(r.x>=prev-.0001,'the interpolation cursor must never go backwards')
 assert(r.x<=Math.min(360,Math.floor(t/60)*60)/15,'cannot predict outside server positions')
 prev=r.x;phases.add(r.phase)
}
assert(phases.size>8,'movement advances the stride using traveled distance')
send(480,24,0);send(540,24,0);send(600,24,0)
for(let t=610;t<=850;t+=10)m.get('hero',t)
assert.equal(m.get('hero',850).energy,0,'stationary hero must stop animating')
const idle=walkMotion.gait(.5,0)
assert.deepEqual(idle,{legs:[{swing:0,lift:0},{swing:0,lift:0}],bob:0})
assert.equal(walkMotion.gait(.25).legs[0].lift,2)
assert.equal(walkMotion.gait(.25).legs[1].lift,0)
send(870,24,0,{root:12000})
assert.equal(m.get('hero',871).energy,0)
send(930,300,300)
assert.equal(m.get('hero',931).x,300,'teleport snaps')
send(990,1,2,{room:3})
assert.equal(m.get('hero',991).x,1,'room change snaps')
assert.equal(m.get('hero',1600).x,1,'stale network holds the last authoritative point')
assert.equal(m.get('hero',1600).energy,0,'stale network freezes the gait')
const d=walkMotion.create()
let t=0,x=0,y=0
const screen=(u,v)=>at((.65*u+.54*v)/.7728,(-.42*u+.84*v)/.7728)
d.ingest([screen(0,0)],t)
let sides=[]
function segment(dx,dy,count){
 for(let i=0;i<count;i++){x+=dx;y+=dy;t+=60;d.ingest([screen(x,y)],t);for(let j=0;j<60;j+=10)sides.push(d.get('hero',t+j).side)}
}
for(let i=0;i<12;i++)segment(i%2?-1:1,5,1)
assert(sides.every(v=>v===1),'vertical path cannot flip the character each snapshot')
sides=[];segment(-5,0,8)
assert.equal(sides.at(-1),-1);assert(sides.filter((v,i)=>i&&v!==sides[i-1]).length<=1)
console.log('Caminhada: passos por distância, parada, latência, curvas estáveis, teleporte e imobilização OK')
