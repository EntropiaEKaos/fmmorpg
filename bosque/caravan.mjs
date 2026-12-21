import { randomUUID } from 'node:crypto'

const town={room:3,x:-124,y:73}
const points=[[-113,5],[-30,25],[-34,172],[-41,332],[-55,460],[-55,558]]
const minLevel=3,maxIntegrity=120,radius=128
const gap=180000,departure=20000,journey=180000
const runs=['staging','travel','ambush','repair']
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const alive=p=>!p.match&&!p.down&&!p.out&&p.hp>0
const resin=20,banner=21

// Volatile shared event, with rewards committed onto existing persistent heroes.
export function caravans({players,earn,saveHero},start=Date.now()){
 let route
 let mobs=[]
 function reset(t){
  route={id:randomUUID(),phase:'staging',next:t,ready:0,expires:0,leg:0,room:3,x:town.x,y:town.y,integrity:maxIntegrity,crew:new Map(),clock:t,pressure:t,worker:null,dir:1}
  mobs=[]
 }
 reset(start)
 function crewNear(p,t,d=radius){
  return alive(p)&&p.last>=t-3000&&p.room===route.room&&dist(p,route)<=d
 }
 function success(t){
  route.phase='success';route.next=t+gap
  for(const [id,member] of route.crew){
   const p=member.hero
   if(member.travel<9000||!member.help||!crewNear(p,t))continue
   // In a short absence, storage can create a fresh object for the same hero.
   // Only credit the live instance seen at the tick, once.
   if(p.id!==id||p.amberCaravan?.id===route.id)continue
   p.bag[resin]=(p.bag[resin]||0)+3;p.gold+=65;earn(p,95)
   p.amberCaravan={id:route.id}
   member.rewarded=true;saveHero(p)
  }
 }
 function fail(t){
  route.phase='failed';route.next=t+gap;route.worker=null;mobs=[]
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
  if(!runs.includes(route.phase)){if(t>=route.next)reset(t);return}
  const elapsed=Math.min(180,Math.max(0,t-route.clock));route.clock=t
  if(route.phase==='staging'){
   if(route.crew.size&&t>=route.ready){
    Object.assign(route,{phase:'travel',room:0,x:points[0][0],y:points[0][1],leg:1,expires:t+journey})
   }
   return
  }
  if(t>=route.expires){fail(t);return}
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
    route.pressure=t+1800
    route.integrity-=mobs.filter(a=>a.h>0&&!(a.root>t)).length*3
    if(route.integrity<=0){route.integrity=0;fail(t)}
   }
   return
  }
  if(route.phase==='repair'){
   if(!route.worker)return
   const hero=nearby.find(p=>p.id===route.worker.id)
   if(!hero||!crewNear(hero,t,45)||dist(hero,route.worker)>8||hero.root>t||hero.flash>route.worker.since){route.worker=null;return}
   if(t>=route.worker.until){
    route.crew.get(hero.id).help=true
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
 function action(p,{op},t){
  if(op==='amberBanner'){
   if(!alive(p)||![3,4].includes(p.room))return 'Ajuste o estandarte na Vila do Cedro ou no Porto da Lua.'
   if(!p.amberBanner&&!(p.bag[banner]>0))return 'Crie um Estandarte de Âmbar na oficina.'
   if(p.amberBanner){p.amberBanner=false;p.bag[banner]=(p.bag[banner]||0)+1}
   else {p.bag[banner]--;p.amberBanner=true}
   saveHero(p);return p.amberBanner?'Estandarte de Âmbar equipado.':'Estandarte devolvido à bolsa.'
  }
  if(!alive(p)||p.level<minLevel)return 'Escolta disponível no nível 3.'
  if(op==='joinCaravan'){
   if(!runs.includes(route.phase))return 'A próxima caravana ainda não saiu.'
   if(!crewNear(p,t,route.phase==='staging'?74:radius))return 'Aproxime-se da caravana para participar.'
   if(route.crew.has(p.id))return 'Você já está na escolta.'
   route.crew.set(p.id,{travel:0,help:false,hero:p,rewarded:false})
   if(route.phase==='staging'&&!route.ready)route.ready=t+departure
   return 'Escolta aceita · Acompanhe a caravana e ajude nos incidentes.'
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
  const m=route.crew.get(p.id)
  const phase=route.phase,gone=phase==='success'||phase==='failed'
  return {phase,near:crewNear(p,t,phase==='staging'?74:radius),canRepair:phase==='repair'&&!route.worker&&!!m&&crewNear(p,t,45),joined:!!m,rewarded:!!m?.rewarded,contributed:!!m?.help,travel:Math.floor((m?.travel||0)/1000),eligible:p.level>=minLevel,leg:route.leg,integrity:route.integrity,maxIntegrity,
   ends:gone?route.next:phase==='staging'?route.ready:route.expires,
   wagon:route.room===p.room&&!p.match&&!gone?{x:route.x,y:route.y,dir:route.dir}:null,
   repairs:route.worker?.until??0,
   entrance:p.room===0&&phase==='staging'?{x:-113,y:5}:null}
 }
 return {tick,view,action,
  // The convoy spotter keeps background monsters from overwhelming low-level escorts.
  // This only caps periodic contact damage, never aimed strikes, PvP or wagon damage.
  sheltered:(p,t)=>route.room===0&&runs.includes(route.phase)&&route.crew.has(p.id)&&crewNear(p,t,55),
  visible:p=>p.room===0&&!p.match?mobs:[],
  enemies:(p,t)=>route.crew.has(p.id)&&crewNear(p,t,radius+45)?mobs:[],
  hit(p,m,t,applied){
   if(!applied||!mobs.includes(m)||!crewNear(p,t,radius+45))return
   const member=route.crew.get(p.id)
   if(member)member.help=true
  }
 }
}
