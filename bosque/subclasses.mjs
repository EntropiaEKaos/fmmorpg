// Transient combat state: never written to a hero save or accepted from the client.
const states=new WeakMap()
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const has=(p,job,path)=>p.job===job&&p.path===path&&p.level>=2
function state(p){
 let s=states.get(p)
 if(!s||s.room!==p.room||s.match!==p.match){
   s={room:p.room,match:p.match}
   states.set(p,s)
 }
 return s
}
export const clearSpecialty=p=>states.delete(p)
export function guardSpecialty(p,t){
 if(has(p,0,0))state(p).interpose=p.guard
 if(has(p,3,0)){
   p.root=0
   state(p).stride=t+2000
 }
}
export function footSpeed(p,t){
 if(!has(p,2,0)&&!has(p,3,0))return 1
 return state(p).stride>t?(p.job===2?1.3:1.2):1
}
export function receivedDamage(p,damage,t,players){
 if(damage<=0)return damage
 let adjusted=damage
 const s=states.has(p)?state(p):null
 if(s?.ward>t&&adjusted>=2){
   adjusted-=Math.min(24,Math.floor(adjusted/2))
   s.ward=0
 }
 if(adjusted>=3){
   let closest=null,nearest=80
   for(const a of players){
     if(a===p||a.down||a.out||a.hp<=1||(a.match??null)!==(p.match??null)||!has(a,0,0)||!(a.guard>t)||!(state(a).interpose>t)||!rules.friend(a,p))continue
     const d=dist(a,p)
     if(d<=nearest&&(!closest||d<nearest||a.id<closest.id)){nearest=d;closest=a}
   }
   if(closest){
     const taken=Math.min(24,Math.floor(adjusted*.4),closest.hp-1)
     state(closest).interpose=0
     closest.hp-=taken;closest.flash=t
     adjusted-=taken
   }
 }
 if(adjusted>0&&has(p,0,1)&&p.guard>t)state(p).revenge=t+5000
 return adjusted
}
export function outgoingDamage(p,a,k,damage,t){
 if(has(p,2,1)&&k===0&&dist(p,a)>=135)return Math.round(damage*1.2)
 if(k!==1)return damage
 let s
 if(has(p,0,1)&&(s=state(p)).revenge>t){s.revenge=0;return Math.round(damage*1.3)}
 if(has(p,1,1)&&(s=state(p)).ember>t){s.ember=0;return Math.round(damage*1.25)}
 if(has(p,3,1)&&(s=state(p)).opening===a&&s.openUntil>t){s.opening=null;s.openUntil=0;return Math.round(damage*1.25)}
 return damage
}
export function specialtyHit(p,a,k,damage,t){
 if(damage<=0)return
 if(k===1&&has(p,2,0))state(p).stride=t+2500
 if(k===0&&has(p,3,1)){const s=state(p);s.opening=a;s.openUntil=t+4000}
 if(k===1&&has(p,4,1)&&p.cool[1]>t)p.cool[1]=Math.max(t,p.cool[1]-1000)
 if(k===1&&has(p,5,1))p.hp=Math.min(rules.stats(p).hp,p.hp+Math.min(16,Math.floor(damage*.3)))
}
export function finishSpecialtyAttack(p,k,hits,t){
 if(k!==11||hits===0)return
 if(has(p,1,0)&&hits>=2)p.mp=Math.min(rules.stats(p).mp,p.mp+8)
 if(has(p,1,1))state(p).ember=t+5000
}
export function healingSpecialty(p,target,i,t){
 if(i===1&&p!==target&&has(p,4,0)&&target.hp<rules.stats(target).hp/2)state(target).ward=t+3000
}
