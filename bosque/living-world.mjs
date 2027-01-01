// Community-triggered defense; the existing Amber escort now supplies the settlement.
import './rules.js'
import {VIGIL_PHASE_MS,vigilWindowOpen} from './invasion-clock.mjs'
const threshold=12,cap=8,level=5,towns=[{room:3,x:-124,y:73,label:'Vila do Cedro'},{room:4,x:-124,y:73,label:'Porto da Lua'},...['Aurévia','Lunargenta','Karn-Dhur','Ondália','Arborália','Nimbária'].map((label,i)=>({room:17+i,x:i===5?30:0,y:i===5?40:45,label}))],dayOf=t=>new Date(t).toISOString().slice(0,10)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const vigilTown=t=>towns[((Math.floor(t/86400000)-Math.floor(Date.UTC(2026,11,27)/86400000))%towns.length+towns.length)%towns.length]
export function livingWorld({data,players,earn,persist,announce=()=>{},damage=()=>{},onOutcome=()=>{}}){
 let event=null,last=0
 function ledger(t){
  const day=dayOf(t)
  if(data.livingWorld?.day!==day)data.livingWorld={day,points:0,contributors:{},started:false,result:''}
  return data.livingWorld
 }
 const alive=p=>p.level>=level&&!p.down&&!p.out&&!p.match&&!p.aloft&&p.hp>0
 const location=t=>event?.town||vigilTown(t)
 const close=(p,t,r=160)=>{const town=location(t);return alive(p)&&p.room===town.room&&p.last>=t-3000&&distance(p,town)<=r}
 function credit(p,n,t){
  if(!alive(p))return false
  const d=ledger(t)
  if(d.started||d.points>=threshold||typeof p.id!=='string')return false
  const own=Object.hasOwn(d.contributors,p.id)?d.contributors[p.id]:0
  const add=Math.min(n,cap-own,threshold-d.points)
  if(add<=0)return false
  d.points+=add;Object.defineProperty(d.contributors,p.id,{value:own+add,enumerable:true,writable:true,configurable:true})
  persist()
  return true
 }
 function killed(p,m,t){
  if(!rules.challenge.open(p)||!m||m.h>0||!m.tier||m.scripted||m.dummy||m.design||m.runBoss||m.ward||m.name||m.hourly||m.match||m.event!=null||m.pack||m.colossus||m.giant||m.raid||m.caravan||m.livingWorld||m.cooperative||m.legion)return
  credit(p,1,t)
 }
 function escorted(p,t){credit(p,4,t)}
 function spawn(t){
  const d=ledger(t);d.started=true;d.result='interrompida';persist()
  const id=d.day,town=location(t)
  event={id,town,phase:'defense',until:t+VIGIL_PHASE_MS,lastPressure:t+2200,crew:new Map(),mobs:[[-24,-30],[24,-26],[0,28]].map(([x,y],i)=>({id:'cedro-'+id+'-'+i,room:town.room,x:town.x+x,y:town.y+y,h:160,max:160,tier:1,native:true,livingWorld:true,label:'Saqueador da Cinza'}))}
  announce('⚔ Invasão em '+town.label+'! A comunidade abasteceu a vigília. Defenda o portão pelo painel da Caravana.')
 }
 function finish(t,won){
  const e=event,d=data.livingWorld
  if(d?.day===e.id)d.result=won?'vitória':'derrota'
  if(won){
   for(const [id,n] of e.crew){
    const p=[...players.values()].find(h=>h.id===id)
    if(n<30||!p||!close(p,t)||p.livingWorldReward===e.id)continue
    p.livingWorldReward=e.id;p.gold+=90;earn(p,140)
   }
  }
  onOutcome(e.town.room,won,t);event=null;persist();announce(won?'⚔ A Vigília venceu! Os defensores elegíveis receberam 90 ouro e 140 XP.':'A invasão terminou. A comunidade poderá reunir suprimentos novamente amanhã.')
 }
 function tick(t){
  if(t-last<500)return;last=t
  const d=ledger(t)
  if(!event&&!d.started&&d.points>=threshold&&Object.keys(d.contributors).length>=2&&vigilWindowOpen(t))spawn(t)
  if(!event)return
  if(t>=event.until){finish(t,false);return}
  if(event.mobs.every(m=>m.h<=0)){
   if(event.phase==='boss'){finish(t,true);return}
   event.phase='boss';event.until=t+VIGIL_PHASE_MS;const town=event.town
   event.mobs=[{id:'cedro-'+event.id+'-boss',room:town.room,x:town.x,y:town.y-20,h:540,max:540,tier:3,native:true,elite:true,livingWorld:true,label:'Comandante da Cinza'}]
   announce('⚔ Comandante da Cinza apareceu em '+town.label+' após a defesa do portão!')
  }
  if(t>=event.lastPressure){
   event.lastPressure=t+2200
   for(const p of players.values())if(event.crew.has(p.id)&&close(p,t)&&event.mobs.some(m=>m.h>0&&!(m.root>t)&&distance(p,m)<65))damage(p,event.phase==='boss'?8:4,t)
  }
 }
 function join(p,t){
  if(!event)return 'Não há invasão ativa.'
  if(!close(p,t))return 'Nível 5 e proximidade do portão da cidade em vigília necessários.'
  if(event.crew.has(p.id))return 'Você já está na vigília.'
  event.crew.set(p.id,0);return 'Defesa da cidade aceita!'
 }
 function visible(p){return event&&p.room===event.town.room&&!p.match?event.mobs:[]}
 function enemies(p,t){return event?.crew.has(p.id)&&close(p,t,250)?event.mobs:[]}
 function hit(p,m,t,n){if(event?.mobs.includes(m)&&event.crew.has(p.id)&&close(p,t,250)&&n>0)event.crew.set(p.id,event.crew.get(p.id)+n)}
 function view(p,t){
  const d=ledger(t),town=location(t)
  return {city:town.label,day:d.day,points:d.points,threshold,contributors:Object.keys(d.contributors).length,mine:Object.hasOwn(d.contributors,p.id)?d.contributors[p.id]:0,cap,result:d.started&&!event?d.result:'',phase:event?.phase||'gather',ends:event?.until||0,remaining:event?.mobs.filter(m=>m.h>0).length||0,joined:!!event?.crew.has(p.id),near:close(p,t),contribution:event?.crew.get(p.id)||0,rewarded:p.livingWorldReward===d.day,mark:p.room===town.room&&event?town:null}
 }
 return {killed,escorted,tick,join,visible,enemies,hit,view}
}
