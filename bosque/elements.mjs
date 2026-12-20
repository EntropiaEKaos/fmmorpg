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
 const echo=skill.masteryEcho===true
 let mastery=echo?'Salto elétrico':''
 if(!echo&&target.tier&&k===13&&skill.classMastery?.markedPct>0&&previous?.type===3&&previous.until>t&&
    previous.room===p.room&&previous.match===p.match&&rules.friend(p,previous.source)&&!previous.source.down){
   raw=Math.round(raw*(1+skill.classMastery.markedPct/100))
   mastery='Maestria elétrica'
 }
 if(!echo&&k!==0&&k!==12){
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
 const critical=!echo&&random()*100<stats.crit
 const base=raw*(critical?(pvp?1.25:1.5):1)*(combo?(pvp?1.15:1.3):1)
 const damage=rules.resisted(base,rules.defenses(target),type,stats.pen)
 return {damage,critical,combo,type,...(mastery?{mastery}:{})}
}

// The echo is a single additional PvE target, never a second hit on the same beam.
export function masteryEchoTarget(mastery,primary,direct,candidates){
 if(!mastery?.echoRange||!primary?.tier)return null
 const hitByBeam=new Set(direct)
 let best=null,distance=Infinity
 for(const enemy of candidates){
   if(!enemy.tier||enemy.h<=0||enemy.shield||enemy===primary||hitByBeam.has(enemy))continue
   const d=Math.hypot(primary.x-enemy.x,primary.y-enemy.y)
   if(d<=mastery.echoRange&&(d<distance||d===distance&&String(enemy.id)<String(best?.id))){
     best=enemy;distance=d
   }
 }
 return best
}
