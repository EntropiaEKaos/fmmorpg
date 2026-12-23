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
 // Time-driven decorative NPCs have already-computed world coordinates.
 // Reuse the same orientation/stride rule without changing their path.
 local(){
  const tracks=new Map()
  return {reset(){tracks.clear()},get(id,x,y,t,initialAngle=Math.PI/2){
   let s=tracks.get(id)
   if(!s||t-s.t>600||Math.hypot(x-s.x,y-s.y)>45){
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
