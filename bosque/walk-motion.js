// Poses visuais interpoladas; nenhuma delas altera posições ou regras do servidor.
globalThis.walkMotion=Object.freeze({
 // Uma passada completa mede 36 unidades, independentemente do FPS ou latência.
 gait(phase,energy=1){
  const q=phase*2*Math.PI, e=Math.max(0,Math.min(1,energy))
  const leg=(angle)=>({swing:Math.round(Math.cos(angle)*3*e)||0,lift:Math.round(Math.max(0,Math.sin(angle))*2*e)})
  return {legs:[leg(q),leg(q+Math.PI)],bob:Math.round((1-Math.cos(q*2))*.45*e)}
 },
 // Eight screen-space headings; the chosen profile is never opposite the
 // visible motion. Hysteresis only covers the narrow border between sectors.
 direction(angle,previous=null){
  const tau=Math.PI*2, oct=Math.PI/4, norm=a=>((a+Math.PI)%tau+tau)%tau-Math.PI
  const i=previous!=null&&Math.abs(norm(angle-previous*oct))<=Math.PI*29/180
   ?previous:((Math.round(angle/oct)%8)+8)%8
  const theta=norm(i*oct),views=['profile','front-quarter','front','front-quarter','profile','back-quarter','back','back-quarter']
  return {sector:i,facing:theta,view:views[i],back:i>=5,side:i===2||i===6?null:(i>=3&&i<=5?-1:1)}
 },
 // A continuous visual clock for time-driven NPCs, independent of packet rate.
 // Keep a short buffer, correct timing gradually and freeze during an outage.
 clock(){
  let server=0,received=-Infinity,visual=0,frame=-Infinity
  return {ingest(t,ms){
   if(!Number.isFinite(t)||ms<=received)return
   if(ms-received>600){visual=t-65;frame=ms}
   server=t;received=ms
  },get(ms){
   if(!Number.isFinite(received))return 0
   if(ms<=frame)return visual
   const dt=ms-frame,target=server-65+Math.max(0,Math.min(180,ms-received))
   visual+=Math.max(0,Math.min(dt*1.15,target-visual))
   frame=ms
   return visual
  }}
 },
 // A deterministic stroll along the longest safe contiguous portion of a
 // street. Check ground clearance, not the painted road or roof silhouette.
 street(open,x,y,u,v){
  const length=Math.hypot(u-x,v-y),n=Math.max(1,Math.ceil(length/2))
  let best=null,start=-1
  const at=k=>[x+(u-x)*k/n,y+(v-y)*k/n]
  for(let i=0;i<=n+1;i++){
   const [a,b]=at(i),safe=i<=n&&[[0,0],[4,0],[-4,0],[0,4],[0,-4]].every(([dx,dy])=>open(a+dx,b+dy))
   if(safe&&start<0)start=i
   if(!safe&&start>=0){
    if(!best||i-1-start>best[1]-best[0])best=[start,i-1]
    start=-1
   }
  }
  if(!best||(best[1]-best[0])*length/n<30)return null
  return [...at(best[0]),...at(best[1])]
 },
 // Walking speed is bounded. Dwell at both ends, then ease into each leg.
 stroll(route,t,seed=0,speed=18){
  const [x,y,u,v]=route,len=Math.hypot(u-x,v-y)
  const ramp=320,travel=len*1000/speed+ramp,rest=1200+seed%1900,cycle=2*(travel+rest)
  let q=((t+seed*137)%cycle+cycle)%cycle,reverse=q>=travel+rest
  if(reverse)q-=travel+rest
  const m=Math.max(0,Math.min(travel,q-rest))
  const dist=m<ramp?m*m/(2*ramp):m>travel-ramp?travel-ramp-(travel-m)**2/(2*ramp):m-ramp/2
  const f=reverse?1-dist/(travel-ramp):dist/(travel-ramp)
  return {x:x+(u-x)*f,y:y+(v-y)*f}
 },
 // Time-driven decorative NPCs have already-computed world coordinates.
 // Reuse the same orientation/stride rule without changing their path.
 local(){
  const tracks=new Map()
  return {reset(){tracks.clear()},get(id,x,y,t,initialAngle=Math.PI/2){
   let s=tracks.get(id)
   if(!s||t<s.t||t-s.t>600||Math.hypot(x-s.x,y-s.y)>45){
    const o=walkMotion.direction(initialAngle)
    s={x,y,t,phase:0,energy:0,...o,side:o.side??1,moving:false}
    tracks.set(id,s)
   }else if(t>s.t){
    const dt=t-s.t,dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy)
    if(d>.005){const o=walkMotion.direction(Math.atan2(.42*dx+.65*dy,.84*dx-.54*dy),s.sector),side=o.side??s.side;Object.assign(s,o,{side});s.phase=(s.phase+d/18)%1}
    s.energy+=(Math.min(1,d/dt/.020)-s.energy)*(1-Math.exp(-dt/100))
    if(s.energy<.04)s.energy=0
    s.moving=s.energy>.12;s.x=x;s.y=y;s.t=t
   }
   if(tracks.size>160)for(const [key,v] of tracks)if(t-v.t>1200)tracks.delete(key)
   return {...s}
  }}
 },
 create({strideLength=36,fullSpeed=.065}={}){
  const tracks=new Map()
  let seen=-Infinity,cadence=65,jitter=0
  function reset(){tracks.clear();seen=-Infinity;cadence=65;jitter=0}
  const heading=a=>Number.isFinite(a.facing)?a.facing:Math.PI/2
  const mode=a=>[a.room,a.match,a.transitUntil,a.mount,a.pal?.ride,!!a.aloft,!!a.down,!!a.out,!!a.rowing].join('|')
  function ingest(entities,ms,serverTime=0){
   if(ms<=seen)return
   const gap=ms-seen
   if(gap>600)reset()
   else{
    const interval=Math.max(35,Math.min(250,gap))
    jitter+=(Math.abs(interval-cadence)-jitter)*.2
    cadence+=(interval-cadence)*.18
   }
   seen=ms
   const active=new Set()
   for(const a of entities){
    active.add(a.id)
    const old=tracks.get(a.id),last=old?.samples.at(-1),sample={x:a.x,y:a.y,ms,facing:heading(a)}
    const blocked=a.down||a.out||a.root>serverTime||a.hp===0||a.h===0
    const key=mode(a)
    // Teleporte, morte, viagem ou troca de forma não são uma caminhada.
    if(!last||old.mode!==key||blocked||Math.hypot(a.x-last.x,a.y-last.y)>40+Math.min(gap,600)*.12){
     const held=blocked&&old?.mode===key?old:null
     if(held)sample.facing=held.facing
     const orientation=walkMotion.direction(sample.facing,held?.sector)
     tracks.set(a.id,{samples:[sample],mode:key,x:a.x,y:a.y,at:ms,time:ms,phase:0,energy:0,...orientation,side:held?.side??orientation.side??1,frame:null})
    }else{
     old.samples.push(sample)
     while(old.samples.length>2&&old.samples[1].ms<ms-800)old.samples.shift()
    }
   }
   for(const id of tracks.keys())if(!active.has(id))tracks.delete(id)
  }
  function get(id,ms){
   const s=tracks.get(id)
   if(!s)return null
   if(ms<=s.time&&s.frame)return s.frame
   if(ms-seen>600){
    const last=s.samples.at(-1);s.x=last.x;s.y=last.y;s.energy=0;s.time=ms
    return s.frame={x:s.x,y:s.y,phase:s.phase,energy:0,speed:0,moving:false,side:s.side,back:s.back,view:s.view,sector:s.sector,facing:s.facing}
   }
   // Cursor monotônico: mudanças na latência nunca rebobinam a caminhada.
   const target=Math.max(s.at,ms-Math.max(90,Math.min(320,cadence*1.35+jitter*.8)))
   s.at=target
   const i=s.samples.findIndex(v=>v.ms>=target)
   const b=s.samples[i<0?s.samples.length-1:i],a=s.samples[Math.max(0,(i<0?s.samples.length-1:i)-1)]
   const k=b.ms===a.ms?1:Math.max(0,Math.min(1,(target-a.ms)/(b.ms-a.ms)))
   const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k
   const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy),dt=Math.max(1,Math.min(80,ms-s.time)),speed=d/dt
   const moving=d>.012
   // A energia desaparece ao parar ou ficar bloqueado, mesmo com destino pendente.
   const goal=moving?Math.min(1,speed/fullSpeed):0
   s.energy+=(goal-s.energy)*(1-Math.exp(-dt/(moving?45:75)))
   if(s.energy<.04)s.energy=0
   if(moving)s.phase=(s.phase+d/strideLength)%1
   const sx=.84*dx-.54*dy,sy=.42*dx+.65*dy
   // Turn on the very first moving frame. Using elapsed time to confirm a
   // reversal rendered the old profile for several frames after a 180° turn.
   if(d>.012){
    const orientation=walkMotion.direction(Math.atan2(sy,sx),s.sector)
    const side=orientation.side??s.side
    Object.assign(s,orientation,{side})
   }
   s.x=x;s.y=y;s.time=ms
   return s.frame={x,y,phase:s.phase,energy:s.energy,speed,moving:s.energy>.12,side:s.side,back:s.back,view:s.view,sector:s.sector,facing:s.facing}
  }
  return {reset,ingest,get}
 }
})
