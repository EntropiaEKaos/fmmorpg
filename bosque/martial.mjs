// The server, never a client command, owns Chi and the hunter's current mark.
const dist=(p,a)=>Math.hypot(p.x-a.x,p.y-a.y)
const scope=p=>p.room??0
export function resetMartial(p){
 delete p.chi;delete p.chiUntil;delete p.chiRoom
 delete p.hunterMark;delete p.shadowWardUntil;delete p.shadowWardRoom
}
export function tickMartial(p,t){
 if(![13,14].includes(p.job))return
 if(!rules.classPvE(p)){resetMartial(p);return}
 if(p.job===13&&(p.chiUntil<=t||p.chiRoom!==scope(p))){delete p.chi;delete p.chiUntil;delete p.chiRoom}
 if(p.hunterMark&&(p.hunterMark.until<=t||p.hunterMark.room!==scope(p)))delete p.hunterMark
 if(p.shadowWardUntil<=t||p.shadowWardRoom!==scope(p)){delete p.shadowWardUntil;delete p.shadowWardRoom}
}
export function martialHit(p,a,k,applied,t){
 if(p.job!==13||k!==0||!a.tier||a.dummy||applied<=0||!rules.classPvE(p))return
 tickMartial(p,t)
 p.chi=Math.min(5,rules.chi(p)+1);p.chiUntil=t+20000;p.chiRoom=scope(p)
}
export function martialCost(p,s,t){
 if(p.job!==13||!s.chi||!rules.classPvE(p))return true
 tickMartial(p,t)
 return rules.chi(p)>=s.chi
}
export function martialSpend(p,s,t){
 if(p.job===13&&s.chi&&rules.classPvE(p)){
  if(!martialCost(p,s,t))return false
  p.chi=rules.chi(p)-s.chi
 }
 return true
}
export function martialDamage(p,a,n,t){
 if(p.job!==14||n<=0||!a.tier||a.dummy||!rules.classPvE(p))return n
 const m=p.hunterMark
 if(m?.id!==a.id||m.until<=t||m.room!==scope(p))return n
 return Math.round(n*(rules.affinity(a)===4?1.25:1.15))
}
export function martialWard(p,n,type,t){
 return p.job===14&&rules.classPvE(p)&&type===4&&p.shadowWardUntil>t&&p.shadowWardRoom===scope(p)&&n>0?Math.max(1,Math.round(n*.7)):n
}
export function martialRite(p,i,s,t,{enemies,stop,restore}){
 if(!rules.classPvE(p))return 'Técnica exclusiva da caça PvE.'
 tickMartial(p,t)
 if(!martialCost(p,s,t))return 'Chi insuficiente. Acerte monstros com o golpe básico (1).'
 let subject=p
 if(p.job===14&&i===2){
  subject=enemies(p).find(a=>a.id===p.target&&a.tier&&!a.dummy&&!a.shield&&a.h>0&&dist(p,a)<=s.reach)
  if(!subject)return 'Selecione uma criatura viva a até '+s.reach+' passos.'
  p.hunterMark={id:subject.id,until:t+8000,room:scope(p)}
 }else if(p.job===14&&i===3){
  p.shadowWardUntil=t+5000;p.shadowWardRoom=scope(p);restore(p,s.heal,t,p)
 }else if(p.job===13&&i===2){
  p.guard=Math.max(p.guard||0,t+s.guardMs)
 }else if(p.job===13&&i===3){
  restore(p,s.heal,t,p);p.mp=Math.min(rules.stats(p).mp,p.mp-s.cost+15)
 }
 if(!martialSpend(p,s,t))return 'Chi insuficiente.'
 if(!(p.job===13&&i===3))p.mp-=s.cost
 p.lock=t+300;p.cool[i]=t+s.cd
 p.rite={i,t,x:subject.x,y:subject.y};stop(p)
}
