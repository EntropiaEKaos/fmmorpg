// Camera and sprite share this visual pose. Simulation never reads it.
globalThis.corcelMotion=Object.freeze({
 create(){
  const tracks=new Map()
  let seen=-Infinity,cadence=60
  const eligible=(a,serverTime)=>a.mount===0&&(a.room===0||a.room>=6&&a.room<=9)&&!a.down&&!a.out&&!(a.root>serverTime)
  const pose=(a,ms)=>({x:a.x,y:a.y,ms,facing:a.facing||0})
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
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
    if(!last||old.room!==a.room||distance(last,sample)>44+gap*.08){
     tracks.set(a.id,{room:a.room,samples:[sample],at:ms,phase:0,energy:0,x:a.x,y:a.y,facing:sample.facing,time:ms,frame:null})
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
   if(s.time===ms&&s.frame)return s.frame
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
   if(d>.025){
    s.phase=(s.phase+d/8.8)%6
    const sx=.84*dx-.54*dy,sy=.42*dx+.65*dy
    if(Math.abs(sx)>d*.12)s.facing=Math.atan2(sy,sx)
   }
   s.x=x;s.y=y;s.time=ms
   return s.frame={x,y,facing:s.facing,phase:s.phase,energy:s.energy,speed}
  }
  return {reset,ingest,get}
 }
})
