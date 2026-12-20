// Transient marks never enter character saves. Each hit can complete at most one pair.
const marks=new WeakMap()
export function clearMark(target){
 marks.delete(target)
 delete target.sigil
}
export function elementalHit(p,target,k,skill,raw,t,random=Math.random){
 const type=rules.damageType(p,k,skill)
 const stats=rules.battleStats(p),pvp=!target.tier
 const previous=marks.get(target)
 let combo=''
 if(k!==0&&k!==12){
   if(previous&&previous.until>t&&previous.source!==p&&previous.source.job!==p.job&&
      previous.room===p.room&&previous.match===p.match&&rules.friend(p,previous.source)&&!previous.source.down){
     combo=rules.reactions.find(([a,b])=>(a===previous.type&&b===type)||(a===type&&b===previous.type))?.[2]||''
   }
   if(combo)clearMark(target)
   else{
     const until=t+4000
     marks.set(target,{source:p,type,until,room:p.room,match:p.match})
     target.sigil={type,until,job:p.job}
   }
 }
 const critical=random()*100<stats.crit
 const base=raw*(critical?(pvp?1.25:1.5):1)*(combo?(pvp?1.15:1.3):1)
 const damage=rules.resisted(base,rules.defenses(target),type,stats.pen)
 return {damage,critical,combo,type}
}
