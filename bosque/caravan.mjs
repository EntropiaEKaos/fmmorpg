import './rules.js'
import { randomUUID } from 'node:crypto'

const town={room:3,x:-124,y:73}
const points=[[-113,5],[-30,25],[-34,172],[-41,332],[-55,460],[-55,558]]
const minLevel=3,maxIntegrity=120,radius=128
const gap=180000,departure=20000,journey=180000
const rescueTime=120000,stockTime=360000
const camp={room:0,x:-138,y:655,dir:-1}
export const cedarRecipes=Object.freeze({
 provisions:{label:'Provisões do Cedro',item:6,quantity:4,cost:{20:1,1:2}},
 ward:{label:'Kit de vigília',item:9,quantity:5,cost:{20:1,5:1}}
})
const runs=['staging','travel','ambush','repair']
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const alive=p=>!p.match&&!p.down&&!p.out&&p.hp>0
const resin=20,banner=21

// Volatile shared event, with rewards committed onto existing persistent heroes.
export function caravans({players,earn,saveHero,announce=()=>{},damage=()=>{},onDelivery=()=>{},onOutcome=()=>{}},start=Date.now()){
 let route
 let mobs=[],stockUntil=0
 function reset(t){
  route={id:randomUUID(),phase:'staging',next:t,ready:0,expires:0,leg:0,room:3,x:town.x,y:town.y,integrity:maxIntegrity,crew:new Map(),clock:t,pressure:t,worker:null,dir:1}
  mobs=[]
 }
 reset(start)
 function crewNear(p,t,d=radius){
  return alive(p)&&!p.aloft&&p.last>=t-3000&&p.room===route.room&&dist(p,route)<=d
 }
 function give(t,crew,isRescue=false){
  for(const [id,member] of crew){
   const p=member.hero
   const helped=member.attack>=10||member.heal>=8||member.repaired||(isRescue&&member.recovered)
   if(!helped||(!isRescue&&member.travel<9000&&!member.joinedLate)||!crewNear(p,t))continue
   if(p.id!==id||p.amberCaravan?.id===route.id)continue
   p.bag[resin]=(p.bag[resin]||0)+(isRescue?2:3);p.gold+=isRescue?40:65;earn(p,isRescue?65:95)
   p.amberCaravan={id:route.id,...(isRescue?{rescue:true}:{})}
   member.rewarded=true;saveHero(p);if(!isRescue)onDelivery(p,t)
  }
 }
 function success(t){
  route.phase='success';route.next=t+gap;stockUntil=t+stockTime
  give(t,route.crew);onOutcome('success',t)
  announce('A caravana abasteceu a Vila do Cedro! A Oficina ganhou duas receitas por 6 minutos.')
 }
 function raid(t){
  Object.assign(route,{phase:'rescue',...camp,next:t+rescueTime,worker:null,pressure:t+2400,rescuers:new Map()})
  mobs=[[-32,-16,80],[29,-9,80],[-7,34,100]].map(([x,y,h],i)=>({
   id:'amber-rescue-'+route.id+'-'+i,caravan:true,native:true,tier:1,label:'Vespa vigia',room:0,x:camp.x+x,y:camp.y+y,h,max:h
  }))
  onOutcome('raid',t);announce('Caravana perdida! O acampamento dos saqueadores foi marcado nos Campos de Âmbar.')
 }
 function fail(t,recovered=false){
  route.phase=recovered?'rescued':'failed';route.next=t+gap;route.worker=null;mobs=[]
  onOutcome(recovered?'rescued':'failed',t);announce(recovered?'A carga da caravana foi recuperada!':'O rastro dos saqueadores se perdeu.')
 }
 function roster(){return route.phase==='rescue'?route.rescuers:route.crew}
 function record(p){return {travel:0,attack:0,heal:0,repaired:false,recovered:false,joinedLate:route.phase!=='staging'&&route.leg>=2,hero:p,rewarded:false}}
 function pressure(t,crew){
  if(t<route.pressure)return
  route.pressure=t+2400
  const attackers=mobs.filter(a=>a.h>0&&!(a.root>t))
  if(!attackers.length)return
  for(const member of crew.values()){
   const p=member.hero
   if(crewNear(p,t)&&attackers.some(a=>dist(p,a)<=58))damage(p,2+attackers.length,t)
  }
 }
 function tickRescue(t){
  if(t>=route.next){fail(t);return}
  const crew=route.rescuers
  for(const p of players.values())if(crew.has(p.id)&&crewNear(p,t))crew.get(p.id).hero=p
  pressure(t,crew)
  if(!route.worker)return
  const {id,x,y,since,until}=route.worker,hero=crew.get(id)?.hero
  if(!hero||!crewNear(hero,t,45)||dist(hero,{x,y})>8||hero.root>t||hero.flash>since){route.worker=null;return}
  if(t<until)return
  crew.get(id).recovered=true
  give(t,crew,true);fail(t,true)
 }
 function nextLeg(t){
  if(route.leg===2){
   route.phase='ambush';route.pressure=t+1800
   const count=Math.min(4,1+route.crew.size)
   mobs=Array.from({length:count},(_,i)=>{
    const offset=[[-27,-24],[32,-33],[-28,39],[31,38]][i],hp=i<2?82:105
    return {id:'amber-raider-'+route.id+'-'+i,caravan:true,native:true,tier:1,label:'Vespa saqueadora',room:0,x:route.x+offset[0],y:route.y+offset[1],h:hp,max:hp}
   })
  }else if(route.leg===4){
   route.phase='repair';route.worker=null
  }else if(route.leg===points.length-1){success(t)}
  else route.leg++
 }
 function tick(t){
  if(route.phase==='rescue'){tickRescue(t);return}
  if(!runs.includes(route.phase)){if(t>=route.next)reset(t);return}
  const elapsed=Math.min(180,Math.max(0,t-route.clock));route.clock=t
  if(route.phase==='staging'){
   if(route.crew.size&&t>=route.ready){
    Object.assign(route,{phase:'travel',room:0,x:points[0][0],y:points[0][1],leg:1,expires:t+journey})
   }
   return
  }
  if(t>=route.expires){raid(t);return}
  const nearby=[]
  for(const p of players.values()){
   const m=route.crew.get(p.id)
   if(!m||!crewNear(p,t))continue
   m.hero=p;nearby.push(p)
   if(route.phase==='travel')m.travel+=elapsed
  }
  if(route.phase==='ambush'){
   if(!mobs.some(a=>a.h>0)){mobs=[];route.phase='travel';route.leg++;return}
   if(t>=route.pressure){
    pressure(t,route.crew)
    route.pressure=t+1800
    route.integrity-=mobs.filter(a=>a.h>0&&!(a.root>t)).length*3
    if(route.integrity<=0){route.integrity=0;raid(t)}
   }
   return
  }
  if(route.phase==='repair'){
   if(!route.worker)return
   const hero=nearby.find(p=>p.id===route.worker.id)
   if(!hero||!crewNear(hero,t,45)||dist(hero,route.worker)>8||hero.root>t||hero.flash>route.worker.since){route.worker=null;return}
   if(t>=route.worker.until){
    route.crew.get(hero.id).repaired=true
    route.integrity=Math.min(maxIntegrity,route.integrity+35)
    route.worker=null;route.phase='travel';route.leg++
   }
   return
  }
  if(!nearby.length)return
  const [x,y]=points[route.leg],dx=x-route.x,dy=y-route.y,d=Math.hypot(dx,dy),step=elapsed*.019
  if(Math.abs(.84*dx-.54*dy)>2)route.dir=Math.sign(.84*dx-.54*dy)
  if(d<=step){route.x=x;route.y=y;nextLeg(t)}
  else {route.x+=dx*step/d;route.y+=dy*step/d}
 }
 function action(p,{op,id},t){
  if(op==='cedarRecipe'){
   if(stockUntil<=t||!alive(p)||p.room!==3)return 'As receitas da entrega só ficam disponíveis na Vila do Cedro enquanto houver suprimentos.'
   const recipe=Object.hasOwn(cedarRecipes,id)?cedarRecipes[id]:null
   if(!recipe)return 'Receita de Cedro desconhecida.'
   if(Object.entries(recipe.cost).some(([i,q])=>!(p.bag[i]>=q)))return 'Faltam materiais.'
   for(const [i,q] of Object.entries(recipe.cost))p.bag[i]-=q
   p.bag[recipe.item]=(p.bag[recipe.item]||0)+recipe.quantity
   p.crafts=(p.crafts||0)+1;saveHero(p)
   return recipe.label+' · +'+recipe.quantity+' '+rules.items[recipe.item]+'.'
  }
  if(op==='amberBanner'){
   if(!alive(p)||!rules.isTown(p.room))return 'Ajuste o estandarte na Vila do Cedro ou no Porto da Lua.'
   if(!p.amberBanner&&!(p.bag[banner]>0))return 'Crie um Estandarte de Âmbar na oficina.'
   if(p.amberBanner){p.amberBanner=false;p.bag[banner]=(p.bag[banner]||0)+1}
   else {p.bag[banner]--;p.amberBanner=true}
   saveHero(p);return p.amberBanner?'Estandarte de Âmbar equipado.':'Estandarte devolvido à bolsa.'
  }
  if(!alive(p)||p.level<minLevel)return 'Escolta disponível no nível 3.'
  if(op==='joinCaravan'){
   if(route.phase==='rescue'){
    if(!crewNear(p,t))return 'Aproxime-se do acampamento dos saqueadores.'
    if(route.rescuers.has(p.id))return 'Você já está no resgate.'
    route.rescuers.set(p.id,record(p))
    return 'Resgate aceito · Derrote as vespas e recupere os suprimentos.'
   }
   if(!runs.includes(route.phase))return 'A próxima caravana ainda não saiu.'
   if(!crewNear(p,t,route.phase==='staging'?74:radius))return 'Aproxime-se da caravana para participar.'
   if(route.crew.has(p.id))return 'Você já está na escolta.'
   route.crew.set(p.id,record(p))
   if(route.phase==='staging'&&!route.ready)route.ready=t+departure
   return 'Escolta aceita · Acompanhe a caravana e ajude nos incidentes.'
  }
  if(op==='recoverCaravan'){
   if(route.phase!=='rescue'||!route.rescuers.has(p.id)||!crewNear(p,t,45))return 'Entre no resgate e aproxime-se dos suprimentos.'
   if(mobs.some(a=>a.h>0))return 'Derrote primeiro as vespas do acampamento.'
   if(p.root>t)return 'Livre-se da imobilização para recuperar a carga.'
   if(route.worker)return 'Alguém já está recuperando a carga.'
   route.worker={id:p.id,x:p.x,y:p.y,since:t,until:t+2200}
   return 'Recuperando a carga · Fique parado.'
  }
  if(op==='repairCaravan'){
   if(route.phase!=='repair'||!route.crew.has(p.id)||!crewNear(p,t,45))return 'Aproxime-se da carroça como integrante da escolta.'
   if(p.root>t)return 'Livre-se da imobilização para reparar.'
   if(route.worker)return 'Já tem alguém consertando a roda.'
   route.worker={id:p.id,x:p.x,y:p.y,since:t,until:t+2600}
   return 'Consertando a roda · Fique parado por 3 segundos.'
  }
 }
 function view(p,t){
  const phase=route.phase,rescue=phase==='rescue',gone=['success','failed','rescued'].includes(phase)
  const m=(phase==='rescued'?route.rescuers:roster())?.get(p.id)
  return {phase,stockUntil,recipes:p.room===3&&stockUntil>t?cedarRecipes:null,
   canRecover:rescue&&!route.worker&&!!m&&crewNear(p,t,45)&&!mobs.some(a=>a.h>0),
   rescueLeft:rescue?mobs.filter(a=>a.h>0).length:0,late:!!m?.joinedLate,
   near:crewNear(p,t,phase==='staging'?74:radius),canRepair:phase==='repair'&&!route.worker&&!!m&&crewNear(p,t,45),joined:!!m,rewarded:!!m?.rewarded,contributed:!!m&&(m.attack>=10||m.heal>=8||m.repaired||m.recovered),travel:Math.floor((m?.travel||0)/1000),eligible:p.level>=minLevel,leg:route.leg,integrity:route.integrity,maxIntegrity,
   ends:gone||rescue?route.next:phase==='staging'?route.ready:route.expires,
   wagon:route.room===p.room&&!p.match&&!gone?{x:route.x,y:route.y,dir:route.dir}:null,
   repairs:route.worker?.until??0,
   entrance:p.room===0&&phase==='staging'?{x:-113,y:5}:null}
 }
 return {tick,view,action,
  // The convoy spotter keeps background monsters from overwhelming low-level escorts.
  // This only caps periodic contact damage, never aimed strikes, PvP or wagon damage.
  sheltered:(p,t)=>route.room===0&&(runs.includes(route.phase)||route.phase==='rescue')&&roster().has(p.id)&&crewNear(p,t,55),
  visible:p=>p.room===0&&!p.match?mobs:[],
  enemies:(p,t)=>roster().has(p.id)&&crewNear(p,t,radius+45)?mobs:[],
  hit(p,m,t,applied){
   if(!applied||!mobs.includes(m)||!crewNear(p,t,radius+45))return
   const member=roster().get(p.id)
   if(member)member.attack+=applied
  },
  heal(p,ally,t,amount){
   if(amount<=0||p===ally||!['ambush','repair','rescue'].includes(route.phase)||!crewNear(p,t)||!crewNear(ally,t))return
   const members=roster(),member=members.get(p.id)
   if(member&&members.has(ally.id))member.heal+=amount
  }
 }
}
