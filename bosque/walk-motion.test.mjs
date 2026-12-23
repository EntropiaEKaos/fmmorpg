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

// Regression: at 140 ms between snapshots the old 65 ms turn debounce
// rendered five backwards frames on a 180° reversal. Check every moving
// frame, including the very first one, across all eight screen headings.
for(const interval of [55,95,140,230]){
 const track=walkMotion.create()
 let u=0,v=0,ms=0,last=null,frames=0
 track.ingest([screen(u,v)],ms)
 const sectors=[0,4,2,6,1,5,3,7,0,6,2,4]
 for(const sector of sectors){
  const a=sector*Math.PI/4
  for(let n=0;n<5;n++){
   u+=Math.cos(a)*6;v+=Math.sin(a)*6;ms+=interval
   track.ingest([screen(u,v)],ms)
   for(let step=0;step<interval;step+=10){
    const pose=track.get('hero',ms+step)
    if(last){
     const dx=.84*(pose.x-last.x)-.54*(pose.y-last.y),dy=.42*(pose.x-last.x)+.65*(pose.y-last.y),len=Math.hypot(dx,dy)
     if(len>.025){
      const dot=(Math.cos(pose.facing)*dx+Math.sin(pose.facing)*dy)/len
      assert(dot>=Math.cos(Math.PI*30/180)-1e-6,`wrong heading at ${interval} ms: ${dot}`)
      if(Math.abs(dx)>Math.abs(dy)*1.2)assert.equal(pose.side,Math.sign(dx),'profile cannot point opposite horizontal travel')
      if(dy< -Math.abs(dx)*1.2)assert(pose.back,'upward travel must show the back')
      if(dy> Math.abs(dx)*1.2)assert(!pose.back,'downward travel must show the face')
      frames++
     }
    }
    last=pose
   }
  }
 }
 assert(frames>100)
}
assert.equal(walkMotion.direction(0).view,'profile')
assert.equal(walkMotion.direction(Math.PI/4).view,'front-quarter')
assert.equal(walkMotion.direction(Math.PI/2).view,'front')
assert.equal(walkMotion.direction(-Math.PI/4).view,'back-quarter')
assert.equal(walkMotion.direction(-Math.PI/2).view,'back')
assert.equal(walkMotion.direction(Math.PI).side,-1)
assert.equal(walkMotion.direction(25*Math.PI/180,0).sector,0,'small boundary changes do not flicker')
assert.equal(walkMotion.direction(Math.PI,0).sector,4,'an intentional reverse is immediate')
console.log('Direção: oito sentidos, inversão imediata, 55/95/140/230 ms entre amostras, nenhum quadro andando de ré')

// Shared NPC routes and decorative regional inhabitants use the same heading
// rule, with shorter steps appropriate for their slower pace.
const locals=walkMotion.local()
let prior=null
for(let i=0;i<80;i++){
 const u=i<40?i*.5:20-(i-40)*.5,v=0,a=screen(u,v),s=locals.get('merchant',a.x,a.y,i*60)
 if(prior){const dx=.84*(s.x-prior.x)-.54*(s.y-prior.y);if(Math.abs(dx)>.01)assert.equal(s.side,Math.sign(dx),'decorative NPC reversal must be immediate')}
 prior=s
}
for(let i=80;i<100;i++){const a=screen(.5,0);locals.get('merchant',a.x,a.y,i*60)}
assert.equal(locals.get('merchant',screen(.5,0).x,screen(.5,0).y,6000).moving,false)
const {walkerView}=await import('./wanderers.mjs')
let movingFrames=0,seenWalkers=new Set()
for(const room of [0,3,4]){
 const visual=walkMotion.create({strideLength:18,fullSpeed:.023}),last=new Map()
 for(let t=1;t<160000;t+=140){
  const actors=walkerView({room,x:0,y:0},t).npcs
  visual.ingest(actors,t,t)
  for(let j=0;j<140;j+=14)for(const actor of actors){
   const q=visual.get(actor.id,t+j),old=last.get(actor.id)
   if(old){
    const dx=.84*(q.x-old.x)-.54*(q.y-old.y),dy=.42*(q.x-old.x)+.65*(q.y-old.y),len=Math.hypot(dx,dy)
    if(len>.025&&len<4){const dot=(Math.cos(q.facing)*dx+Math.sin(q.facing)*dy)/len;assert(dot>=Math.cos(Math.PI/6)-1e-5,actor.id+' caminhar ao contrário');movingFrames++;seenWalkers.add(actor.id)}
   }
   last.set(actor.id,q)
  }
  const active=new Set(actors.map(a=>a.id));for(const id of last.keys())if(!active.has(id))last.delete(id)
 }
}
assert(movingFrames>1000);assert.equal(seenWalkers.size,5)
console.log('NPCs: Cael, Bento, Nara, Ina e Rui; rotas reais e viradas sem ré; moradores regionais por distância')

// Packet cadence must no longer dictate animated regional positions.
for(const cadence of [55,95,140,230]){
 const clock=walkMotion.clock();let stamp=0,last=0,steps=0,holds=0
 clock.ingest(100000,0);last=clock.get(0)
 for(let t=16;t<=16000;t+=16){
  if(t-stamp>=cadence){stamp=t;clock.ingest(100000+t,t)}
  const now=clock.get(t),d=now-last
  assert(d>=0&&d<=16*1.15+1e-6,'visual time cannot rewind or jump between packets')
  if(d>0)steps++;else holds++
  last=now
 }
 assert(steps>800,'visual movement must update most display frames')
 assert(116000-last<400,'visual clock cannot drift far from the server')
 const freeze=clock.get(17000);assert.equal(clock.get(18000),freeze)
}
await import('./rules.js');await import('./lands.js')
let streets=0,blockedOld=0,frames=0
for(const cap of rules.capitals){
 const originals=cap.style?cap.lanes.flatMap(([x,y,u,v],i)=>(i%2||Math.hypot(u-x,v-y)<90)?[]:[[x+(u-x)*.08,y+(v-y)*.08,x+(u-x)*.92,y+(v-y)*.92]]):cap.sites.map(([x,y])=>{const lo=cap.room===17&&x!==0?.52:.24;return [x*lo,y*lo,x*.72,y*.72]})
 let count=0
 for(const [x,y,u,v] of originals){
  if(Array.from({length:101},(_,i)=>i/100).some(f=>!cap.open(x+(u-x)*f,y+(v-y)*f)))blockedOld++
  const street=walkMotion.street(cap.open,x,y,u,v)
  if(!street)continue
  count++;streets++
  let last=null,pauses=0
  for(let t=0;t<90000;t+=50){
   const a=walkMotion.stroll(street,t,cap.room*79+count*211,18)
   assert(cap.open(a.x,a.y),cap.name+' pedestrian crossed solid ground')
   if(last){const d=Math.hypot(a.x-last.x,a.y-last.y);assert(d<=.900001,'stroll exceeds speed');if(d<.001)pauses++}
   last=a;frames++
  }
  assert(pauses>0,'resident should actually rest')
 }
 assert(count>=3,cap.name+' should retain populated streets')
}
assert(blockedOld>0&&streets>20)
console.log('Moradores: relógio contínuo, '+streets+' trajetos seguros em seis capitais; '+blockedOld+' antigos trajetos cruzavam bloqueios; '+frames+' posições verificadas.')
