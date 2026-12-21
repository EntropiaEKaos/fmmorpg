// Travel is measured after collision and root handling, once per server tick.
const strides=new WeakMap()
const rideBonusArea=p=>!p.match&&!p.down&&!p.out&&rules.riding(p)&&
 (p.room>=6||!rules.zone(p))
const running=(p,t)=>{
 const s=strides.get(p)
 return s?.room===p.room&&s.mount===p.mount&&s.transit===p.transitUntil&&t-s.t<=100?s.distance:0
}
export function mountTravel(p,t){
 if(!rules.riding(p))return null
 const base=rules.stable[p.mount][1]
 if(!rideBonusArea(p))return base
 const rank=rules.mountProgress(p,p.mount).bonus
 const trait=p.mount===0&&!p.room&&running(p,t)>=120?8:p.mount===4&&p.room===8?12:0
 const speed=base*(1+(rank+trait)/100)
 // Project the same step as the server, including diagonal and short moves.
 if(!p.room&&p.gx>p.x){
  const dx=p.gx-p.x,dy=(p.gy??0)-(p.y??0)
  const scale=speed/Math.max(speed,Math.hypot(dx,dy))
  if(rules.zone({x:p.x+dx*scale}))return base
 }
 return speed
}
export function rideStep(p,t,distance,beforeX=p.x){
 if(!rideBonusArea(p)||(!p.room&&rules.zone({x:beforeX}))||distance<.01||p.root>t||t-p.last>2500){
  strides.delete(p)
  return false
 }
 if(p.mount===0&&!p.room){
  const traveled=Math.min(120,running(p,t)+distance)
  strides.set(p,{room:p.room,mount:p.mount,transit:p.transitUntil,t,distance:traveled})
 }else strides.delete(p)
 const progress=rules.mountProgress(p,p.mount)
 if(progress.next===null)return false
 p.mountDistance??={}
 p.mountDistance[p.mount]=Math.min(rules.mountRanks.at(-1),progress.distance+distance)
 return true
}
export function mountContactDamage(p,damage){
 return p.mount===5&&p.room>=6&&p.room<=9&&rideBonusArea(p)?Math.max(1,Math.ceil(damage*.75)):damage
}
