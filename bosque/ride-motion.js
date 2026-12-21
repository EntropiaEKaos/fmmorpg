// Camera and sprite share this visual pose. Simulation never reads it.
globalThis.mountMotion=Object.freeze({
 create(){
  const tracks=new Map()
  let seen=-Infinity,cadence=60
  const eligible=(a,serverTime)=>rules.riding(a)&&!a.down&&!a.out&&!(a.root>serverTime)
  const pose=(a,ms)=>({x:a.x,y:a.y,ms,facing:a.facing||0})
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  // The art has two side profiles. Treat facing as a settled side, not the sign
  // of each tiny movement, especially when riding toward the top/bottom.
  function settleFacing(s,dx,dy,d,ms){
   const sx=.84*dx-.54*dy,sy=.42*dx+.65*dy
   if(d<.025||Math.abs(sx)<Math.max(d*.22,Math.abs(sy)*.38)){
    if(ms-s.turnLast>50){s.turnStart=0;s.turnDistance=0}
    return
   }
   const side=Math.sign(sx)
   if(side===s.side){s.turnStart=0;s.turnDistance=0;s.facing=Math.atan2(sy,sx);return}
   if(!s.turnStart||ms-s.turnLast>50){s.turnStart=ms;s.turnDistance=0}
   s.turnLast=ms;s.turnDistance+=Math.abs(sx)
   if(ms-s.turnStart>=105&&s.turnDistance>=5.5){
    s.side=side;s.facing=Math.atan2(sy,sx);s.turnStart=0;s.turnDistance=0
   }
  }
  function reset(){
   tracks.clear();seen=-Infinity;cadence=60
  }
  function ingest(players,ms,serverTime){
   if(ms<=seen)return
   const gap=ms-seen
   if(gap>360){tracks.clear();cadence=60}
   else cadence+=(Math.max(40,Math.min(120,gap))-cadence)*.2
   seen=ms
   const active=new Set()
   for(const a of players){
    if(!eligible(a,serverTime))continue
    active.add(a.id)
    const sample=pose(a,ms),old=tracks.get(a.id),last=old?.samples.at(-1)
    if(!last||old.room!==a.room||old.mount!==a.mount||old.transit!==a.transitUntil||distance(last,sample)>44+gap*.08){
     tracks.set(a.id,{room:a.room,mount:a.mount,transit:a.transitUntil,samples:[sample],at:ms,phase:0,energy:0,x:a.x,y:a.y,facing:sample.facing,side:Math.cos(sample.facing)<0?-1:1,turnStart:0,turnLast:0,turnDistance:0,gait:0,time:ms,frame:null})
    }else{
     old.samples.push(sample)
     while(old.samples.length>2&&old.samples[1].ms<ms-310)old.samples.shift()
    }
   }
   for(const id of tracks.keys())if(!active.has(id))tracks.delete(id)
  }
  function get(a,ms){
   const s=tracks.get(a.id)
   if(!s)return null
   if(ms<=s.time&&s.frame)return s.frame
   // A returning background tab starts at the latest authoritative point.
   if(ms-seen>450){tracks.clear();return null}
   // At the trailing edge we hold, never project beyond the last server update.
   const target=Math.max(s.at,ms-Math.max(86,Math.min(170,cadence*1.53)))
   s.at=target
   const i=s.samples.findIndex(q=>q.ms>=target)
   const b=s.samples[i<0?s.samples.length-1:i],prev=s.samples[Math.max(0,(i<0?s.samples.length-1:i)-1)]
   const k=b.ms===prev.ms?1:Math.max(0,Math.min(1,(target-prev.ms)/(b.ms-prev.ms)))
   const x=prev.x+(b.x-prev.x)*k,y=prev.y+(b.y-prev.y)*k
   const dx=x-s.x,dy=y-s.y,dt=Math.max(1,Math.min(80,ms-s.time)),d=Math.hypot(dx,dy)
   const speed=d/dt
   s.energy+=(Math.min(1,speed/.12)-s.energy)*(1-Math.exp(-dt/(d>.025?65:85)))
   if(d>.025)s.phase=(s.phase+d/8.8)%6
   settleFacing(s,dx,dy,d,ms)
   // Different thresholds entering/leaving a gait prevent sprite swaps when
   // the measured speed hovers around a boundary.
   if(s.gait===0&&s.energy>.28)s.gait=1
   else if(s.gait>0&&s.energy<.16)s.gait=0
   else if(s.gait===1&&s.energy>.72)s.gait=2
   else if(s.gait===2&&s.energy<.49)s.gait=1
   s.x=x;s.y=y;s.time=ms
   return s.frame={x,y,facing:s.facing,side:s.side,phase:s.phase,energy:s.energy,speed,gait:s.gait}
  }
  return {reset,ingest,get}
 }
})
