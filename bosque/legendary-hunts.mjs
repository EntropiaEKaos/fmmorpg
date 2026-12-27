import './rules.js'
import './legendary-hunts.js'
const L=rules.legendHunts,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const grounded=p=>!p.room&&!p.match&&!p.down&&!p.out&&!p.rowing&&!p.aloft&&p.hp>0&&!rules.zone(p)&&!rules.villageAt?.(p)
const field=p=>grounded(p)&&rules.challenge.open(p)

export function legendaryHunts({players,earn,save,damage,open=()=>true,notice=()=>{},canFight=()=>true}){
 const active=new Map()
 // Só guardamos um encontro em memória por herói. Ao perder, o rastro final
 // fica disponível de novo após a espera; troféus e vitória do dia persistem.
 const prepared=new WeakSet()
 function prepare(p,t){
  if(!prepared.has(p)){
   prepared.add(p)
   const s=p.rareHunt
   const trophies=L.found(p).map(q=>q.id)
   const today=s?.day===L.day(t)
   p.rareHunt={day:L.day(t),step:today&&Number.isInteger(s.step)?Math.max(0,Math.min(3,s.step)):0,
    done:today&&s.done===true,trophies,retry:today&&Number.isFinite(s.retry)?Math.max(0,Math.min(t+L.retry,s.retry)):0}
   // Um servidor que reinicia não recria a fera ativa automaticamente.
   if(p.rareHunt.step===3&&!p.rareHunt.done)p.rareHunt.retry=Math.max(p.rareHunt.retry,t+L.retry)
  }
  if(p.rareHunt.day!==L.day(t)){
   active.delete(p.id)
   p.rareHunt={day:L.day(t),step:0,done:false,trophies:p.rareHunt.trophies,retry:0}
   save(p)
  }
  return p.rareHunt
 }
 function eligible(p,q){return field(p)&&p.level>=q.level}
 function spawn(p,q,s,t){
  if(!open(p,q.lair.x,q.lair.y))return 'A entrada do covil está bloqueada.'
  const m={id:'rare-'+p.id+'-'+t,label:q.name,x:q.lair.x,y:q.lair.y,room:0,tier:3,h:q.hp,max:q.hp,rare:true,scripted:true,rareHunt:q.id,elite:true,strike:{wind:1200}}
  active.set(p.id,{p,m,q,end:t+L.limit,next:t+1400})
  s.step=3;s.retry=t+L.retry;save(p)
  return q.name+' despertou! Desvie dos círculos vermelhos.'
 }
 function action(p,{op,id},t){
  const s=prepare(p,t),q=L.offer(t)
  if(s.done)return 'A caçada de hoje foi concluída. Volte amanhã.'
  if(p.level<q.level)return 'Esta caçada requer nível '+q.level+'.'
  if(!field(p)||!canFight(p,t))return 'Procure Maera em terra firme, fora do PvP.'
  if(op==='rareHuntAccept'){
   if(d(p,L.npc)>L.range)return 'Aproxime-se de Maera para ouvir a pista.'
   if(s.step)return 'Você já segue a pista de '+q.name+'.'
   s.step=1;save(p);return 'Pista 1: '+q.clues[0]
  }
  if(op!=='rareHuntTrace'||id!==q.id)return 'Rastro desconhecido.'
  if(!s.step)return 'Converse com Maera primeiro.'
  if(active.has(p.id))return 'O encontro está em andamento.'
  const trace=q.traces[Math.min(1,s.step-1)]
  if(d(p,trace)>L.range)return 'Aproxime-se do rastro marcado.'
  if(s.step===1){s.step=2;save(p);return 'Pista 2: '+q.clues[1]}
  if(s.retry>t)return 'O rastro ainda está frio. Aguarde '+Math.ceil((s.retry-t)/1000)+' s.'
  return spawn(p,q,s,t)
 }
 function fightable(p,a,t){
  return a&&a.p===p&&eligible(p,a.q)&&canFight(p,t)&&p.last>=t-5500&&t<a.end&&d(p,a.q.lair)<=280
 }
 function visible(p,t){
  const a=active.get(p.id)
  return fightable(p,a,t)?[a.m]:[]
 }
 function lose(a,t){
  active.delete(a.p.id);const s=prepare(a.p,t)
  if(!s.done&&s.step===3){s.retry=t+L.retry;save(a.p);notice(a.p,'O rastro esfriou. Volte ao segundo vestígio após 45 s.',t)}
 }
 let last=0
 function tick(t){
  if(t-last<110)return
  const elapsed=Math.min(250,t-last);last=t
  const online=new Set(players.values())
  for(const a of [...active.values()]){
   const {p,m,q}=a
   if(!fightable(p,a,t)||p.rareHunt.day!==L.day(t)||!online.has(p)){lose(a,t);continue}
   if(m.root>t){delete m.blast;continue}
   if(m.blast){
    if(t<m.blast.at)continue
    const b=m.blast;delete m.blast;m.impact={...b,at:t}
    if(d(p,b)<=b.radius)damage(p,b.damage,t)
    continue
   }
   if(d(p,m)>34){
    const n=d(p,m),s=Math.min(n-32,elapsed*0.035),x=m.x+(p.x-m.x)*s/n,y=m.y+(p.y-m.y)*s/n
    if(d({x,y},q.lair)<160&&open(p,x,y)&&!rules.zone({room:0,x,y}))Object.assign(m,{x,y})
   }
   if(t>=a.next&&d(p,m)<196){
    const enraged=m.h<m.max*.35,radius=enraged?58:44
    m.blast={x:p.x,y:p.y,at:t+1200,radius,damage:Math.round(q.power*(enraged?1.45:1))}
    a.next=t+(enraged?3100:4300)
   }
  }
 }
 function hit(p,m,t,n){
  const a=active.get(p.id)
  if(!fightable(p,a,t)||a.m!==m||!(n>0)||p.rareHunt.done)return false
  if(m.h>0)return true
  const s=prepare(p,t);if(s.done||s.day!==L.day(t)||s.step!==3)return false
  active.delete(p.id);s.done=true;s.retry=0
  if(!s.trophies.includes(a.q.id))s.trophies.push(a.q.id)
  p.gold+=a.q.reward[0];earn(p,a.q.reward[1]);save(p)
  notice(p,a.q.name+' vencido · +'+a.q.reward[0]+' ouro · +'+a.q.reward[1]+' XP'+(s.trophies.length===3?' · Tinta Vigília das Feras liberada!':''),t)
  return true
 }
 function view(p,t){
  const s=prepare(p,t),q=L.offer(t),a=active.get(p.id),live=fightable(p,a,t)
  const mark=field(p)&&!s.done&&!live&&s.step?q.traces[Math.min(1,s.step-1)]:null
  return {id:q.id,name:q.name,region:q.region,level:q.level,step:s.step,done:s.done,retry:s.retry,trophies:s.trophies,reward:q.reward,clue:s.step>0?q.clues[Math.min(1,s.step-1)]:'',eligible:eligible(p,q),npc:field(p)&&d(p,L.npc)<=900?L.npc:null,nearNpc:field(p)&&d(p,L.npc)<=L.range,
   mark:mark&&d(p,mark)<=1300?mark:null,nearTrace:!!mark&&d(p,mark)<=L.range,boss:live?{id:a.m.id,h:a.m.h,max:a.m.max,ends:a.end}:null}
 }
 return {prepare,action,tick,hit,visible,view}
}
export const isLegendHunt=op=>op==='rareHuntAccept'||op==='rareHuntTrace'
