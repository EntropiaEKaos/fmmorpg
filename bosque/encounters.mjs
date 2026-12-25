import {martialRite,tickMartial,resetMartial,martialWard} from './martial.mjs'
import {castNinja,tickNinja,releaseNinja,heldNinjaMob} from './ninja.mjs'
import {clearMark} from './elements.mjs'
import {clearSpecialty,healingSpecialty,receivedDamage} from './subclasses.mjs'
import {beginCast,casting,breakCast} from './casting.mjs'
const dist=(p,a)=>Math.hypot(p.x-a.x,p.y-a.y)
import {wardDamage} from './grimoire.mjs'
import {huntGuard} from './hunt.mjs'

// Quem voa e quem está no chão não se alcançam. Sem wings.js, todos estão no chão.
const reach=(p,m)=>globalThis.rules?.wings?rules.wings.reach(p,m):true
export function defend(p,t){
 return p.guard>t?.35:1
}
export function encounters({players,mobs,stop,home,same,enemies,act,messages,onHeal=()=>{},onDown=()=>{},calm=()=>false,open=()=>false}){
 function restore(a,n,t,p){const before=a.hp;a.hp=Math.min(rules.stats(a).hp,a.hp+n);if(p&&a.hp>before)onHeal(p,a,t,a.hp-before)}
 function down(p,t,byHero=false){
 clearMark(p)
 if(p.down||p.out)return
 releaseNinja(p,t);resetMartial(p)
 breakCast(p,'Conjuração interrompida.');clearSpecialty(p);stop(p);p.target=null;p.hp=0;p.hot=null;p.summon=null;p.queue=0;p.root=p.guard=0
 if(p.match){p.out=true;return}
 delete p.grimWard
 p.down=t+30000
 const level=p.level,loss=byHero?0:rules.challenge.lose(p);p.deathLoss=loss?{xp:loss,level,at:t}:null
 if(loss)onDown(p,t)
 }
 function revive(a,t,{percent,guard}){
 a.down=0;delete a.deathLoss;a.hp=Math.ceil(rules.stats(a).hp*percent/100);a.guard=t+guard
 a.blessed=t;a.regen=t
 }
 function cast(p,i,ally,t,finished=false){
 const s=Number.isInteger(i)&&rules.rites(p)[i]
 if(!rules.allowed(p,i))return 'Sua classe não possui esta magia.'
 if(!rules.support(p)&&i===1)ally=null
 if(!s||p.out||p.down||p.cool[i]>t)return
 if(casting(p))return 'Já está conjurando.'
 if(p.lock>t)return 'Aguarde o fim do ataque.'
 if(p.mp<s.cost)return 'Mana insuficiente.'
 if(p.job===12&&i>=2)return castNinja(p,i,s,t,{mobs,open,stop})
 if([13,14].includes(p.job)&&i>=2)return martialRite(p,i,s,t,{enemies,stop,restore})
 const friends=[...players.values()].filter(a=>rules.friend(p,a)&&dist(p,a)<=155&&!a.down)
 let target=ally?friends.find(a=>a.id===ally):p
 if(i===0)return act(p,11,s)
 if(i===4){
 if(p.match)return 'Ressurreição indisponível na arena.'
 target=[...players.values()].filter(a=>a.down>t&&(!finished||a.id===ally)&&dist(p,a)<=155&&rules.friend(p,a)).sort((a,b)=>(b.id===ally)-(a.id===ally)||dist(p,a)-dist(p,b))[0]
 if(!target)return 'Nenhum aliado caído ao alcance.'
 if(!finished&&s.cast){
   if(p.root>t)return 'Imobilização impede a conjuração.'
   stop(p);const targetId=target.id
   return beginCast(p,s,t,when=>cast(p,i,targetId,when,true))
 }
 revive(target,t,s);messages.push(p.name+' ressuscitou '+target.name+'.')
 }else if(i===3){
 for(const a of friends)if(dist(p,a)<=s.radius){restore(a,s.heal,t,p);a.blessed=t}
 target=p
 }else if(i===5){
 if(p.match)return 'O servo só ataca monstros fora da arena.'
 p.summon={until:t+12000,next:t+500,interval:s.interval,damage:s.damage,leechPct:s.leechPct};target=p
 }else{
 if(!target)return 'Selecione um aliado vivo a até 155 unidades.'
 healingSpecialty(p,target,i,t)
 const immediate=i===2&&s.immediate
 if(i===1||immediate)restore(target,s.heal,t,p)
 if(i===2)target.hot={source:p.id,amount:s.heal,next:t+1000,left:immediate?5:6}
 target.blessed=t
 }
 p.lock=t+300;p.mp-=s.cost;p.cool[i]=t+s.cd
 p.rite={i,t,x:target.x,y:target.y};stop(p)
 }
 function tickHero(p,t){
 tickNinja(p,t);tickMartial(p,t)
 if(p.down){
 if(p.down<=t)home(p)
 return true
 }
 if(p.hot&&t>=p.hot.next){
 restore(p,p.hot.amount,t,[...players.values()].find(a=>a.id===p.hot.source));p.blessed=t;p.hot.next=t+1000
 if(--p.hot.left<=0)p.hot=null
 }
 if(p.summon){
 if(p.summon.until<=t)p.summon=null
 else if(p.summon.next<=t){
 p.summon.next=t+(p.summon.interval??1500)
 if(!p.match)act(p,12,{damage:p.summon.damage,leechPct:p.summon.leechPct})
 }
 }
 return false
 }
 function tickMobs(t){
 // Heróis separados por sala: bicho em sala vazia não custa nada.
 const halls=Map.groupBy([...players.values()].filter(p=>!p.down&&!p.out&&!p.rowing&&!calm(p,t)),p=>p.room??0)
 for(const m of mobs){
 if(m.scripted||m.meek&&!m.blast||!(m.strike||m.name||m.elite||m.variant===2||m.raid||m.x0!=null&&m.tier>=3))continue
 if(m.h<=0||m.shield||m.disabled||m.root>t||heldNinjaMob(m,t)){m.blast=null;continue}
 if(m.blast){
 if(t<m.blast.at)continue
 const b=m.blast
 for(const a of players.values()){
 if(a.down||a.out||!same(a,m)||!reach(a,m)||dist(a,b)>b.radius||calm(a,t))continue
 a.hp-=wardDamage(a,receivedDamage(a,martialWard(a,rules.resisted(huntGuard(a,m,Math.ceil(rules.challenge.damage(a,b.damage)*defend(a,t)),t),rules.battleStats(a),rules.affinity(m)),rules.affinity(m),t),t,players.values()),t);a.flash=t
 if(a.hp<=0){if(a.room===10)a.bag[2]-=Math.ceil(a.bag[2]/4);down(a,t)}
 }
 m.impact={...b,at:t};m.blast=null
 continue
 }
 if(t<(m.nextBlast||0))continue
 const crowd=halls.get(m.room??0);if(!crowd)continue
 const range=m.strike?.range??(m.name?200:m.colossus?185:110);let target=null,near=range
 for(const p of crowd){const dx=p.x-m.x;if(dx>near||dx< -near)continue;const n=dist(p,m);if(n<near&&same(p,m)&&reach(p,m)){near=n;target=p}}
 if(!target)continue
 const rage=m.h<m.max*.35, middle=m.name&&m.h<=m.max*.7
 const damage=Math.round((m.power??(m.elite?21:13))*(rage?1.5:1))
 m.blast={x:target.x,y:target.y,at:t+(m.strike?.wind??(rage?1400:1900)),radius:m.strike?.radius??(m.colossus?82:m.atlas!=null?(m.elite?55:27):m.name?(middle?75:57):39),damage}
 m.nextBlast=t+(m.strike?m.strike.every*(rage?.75:1):rage?4400:middle?5500:6800)
 }
 }
 return {cast,down,tickHero,tickMobs}
}
