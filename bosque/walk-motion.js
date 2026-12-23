// Poses visuais interpoladas; nenhuma delas altera posições ou regras do servidor.
globalThis.walkMotion=Object.freeze({
 // Uma passada completa mede 36 unidades, independentemente do FPS ou latência.
 gait(phase,energy=1){
  const q=phase*2*Math.PI, e=Math.max(0,Math.min(1,energy))
  const leg=(angle)=>({swing:Math.round(Math.cos(angle)*3*e)||0,lift:Math.round(Math.max(0,Math.sin(angle))*2*e)})
  return {legs:[leg(q),leg(q+Math.PI)],bob:Math.round((1-Math.cos(q*2))*.45*e)}
 },
 create(){
  const tracks=new Map()
  let seen=-Infinity,cadence=65,jitter=0
  function reset(){tracks.clear();seen=-Infinity;cadence=65;jitter=0}
  const heading=a=>Number.isFinite(a.facing)?a.facing:0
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
     const view=held?.view??(Math.sin(sample.facing)<-.5?'back':'front')
     tracks.set(a.id,{samples:[sample],mode:key,x:a.x,y:a.y,at:ms,time:ms,phase:0,energy:0,facing:sample.facing,side:held?.side??(Math.cos(sample.facing)<0?-1:1),back:view==='back',view,turn:null,frame:null})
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
    const last=s.samples.at(-1);s.x=last.x;s.y=last.y;s.energy=0;s.time=ms;s.turn=null
    return s.frame={x:s.x,y:s.y,phase:s.phase,energy:0,speed:0,moving:false,side:s.side,back:s.back,view:s.view,facing:s.frame?.facing??s.facing}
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
   const goal=moving?Math.min(1,speed/.065):0
   s.energy+=(goal-s.energy)*(1-Math.exp(-dt/(moving?45:75)))
   if(s.energy<.04)s.energy=0
   if(moving)s.phase=(s.phase+d/36)%1
   const sx=.84*dx-.54*dy,sy=.42*dx+.65*dy
   if(d>.025){
    const side=Math.abs(sx)>Math.max(d*.20,Math.abs(sy)*.32)?Math.sign(sx):s.side
    const view=Math.abs(sy)<Math.abs(sx)*.46?'profile':sy<0?'back':'front'
    const back=view==='back',next=side+':'+view
    if(side!==s.side||view!==s.view){
     if(s.turn?.key!==next)s.turn={key:next,at:ms,d:0}
     s.turn.d+=d
     if(ms-s.turn.at>=65&&s.turn.d>=2){s.side=side;s.back=back;s.view=view;s.turn=null}
    }else s.turn=null
    // Preserva o lado durante deslocamento quase vertical.
    s.facing=Math.atan2(sy,s.side*Math.max(.001,Math.abs(sx)))
   }else{s.turn=null}
   const facing=s.view==='profile'?(s.side===1?0:Math.PI):Math.atan2(s.back?-Math.max(.5,Math.abs(Math.sin(s.facing))):Math.max(.5,Math.sin(s.facing)),s.side*Math.max(.001,Math.abs(Math.cos(s.facing))))
   s.x=x;s.y=y;s.time=ms
   return s.frame={x,y,phase:s.phase,energy:s.energy,speed,moving:s.energy>.12,side:s.side,back:s.back,view:s.view,facing}
  }
  return {reset,ingest,get}
 }
})
