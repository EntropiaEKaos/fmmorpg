// Torre Sem Topo: um herói, andares sem fim. A cada cinco, um guardião. expeditions.mjs cuida da sala e da saída.
import './sky.js'
import {riftMoves as moves} from './rift-boss.mjs'
const WEEK=604800000,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const guards=[{key:'vigia_sol',moves:['aneis','cruz','chuva'],element:1},{key:'almirante',moves:['investida','ondas','chamado'],element:0},{key:'furacao',moves:['ondas','aneis','investida'],element:3},{key:'roca',moves:['investida','chuva','cruz'],element:0}]
const crews=[['grifinho','harpiaocre'],['pipaviva','espantavento'],['garcavidro','sapotrova'],['gargulaclara','sentinelaalada'],['coelholunar','sonambulo'],['fuligem','baloeiro'],['leaosolar','abelharainha'],['vendaval','cavaleirotempestade']]
const tasks=['leva','lume','pilar','corrida']
export const T=rules.tower={rest:5,limit:4*60000,crews,guards,tasks,
 // Todo mundo sobe a mesma torre durante a semana.
 plan(floor,t){const w=Math.floor(t/WEEK);return floor%5===0?{kind:'guarda',guard:guards[(floor/5+w)%guards.length],hall:3}:{kind:tasks[(floor+w)%tasks.length],crew:crews[(Math.floor((floor-1)/5)+w)%crews.length],hall:(floor+w)%3}},
 foe:f=>({hp:Math.round(190*1.115**(f-1)),boss:Math.round(3400*1.115**(f-1)),power:Math.round(16+2.6*(f-1)),hit:Math.round(20+3*(f-1))}),
 best:p=>Math.max(0,Math.floor(p.tower?.best)||0),
 // Recomeça da última varanda alcançada.
 from:p=>Math.floor(T.best(p)/5)*5,
 prize:(f,fresh)=>({gold:Math.round((25+6*f)*(fresh?1:.2)),xp:Math.round((90+34*f)*(fresh?1:.2)),piece:fresh&&f%5===0?Math.min(12,2+Math.floor(f/5)):0})
}
export const towerKinds={torreceu:{name:'Torre Sem Topo',min:1,max:1,gold:0,xp:0,rank:2,realm:5,solo:true,limit:T.limit}}
const spots=[[-40,-70],[60,-58],[-30,66],[74,58],[120,0],[10,-84],[150,30]]
function wave(r,api,n,far=0){const f=T.foe(r.floor),crew=r.plan.crew||crews[r.floor%crews.length];for(let i=0;i<n;i++){const [x,y]=spots[(i+far)%spots.length],at=[[x,y],[x*.7,y*.7],[x*.4,y*.4]].find(q=>api.open(r,...q))||[0,0];api.spawn(r,crew[i%2],...at,{hp:f.hp,power:f.power,element:rules.sky.islands[1+Math.floor((r.floor-1)/5)%11].element,xp:12,gold:0})}}
const names={leva:'Vença todos.',lume:'Encoste nas três lanternas e apague a névoa.',pilar:'Quebre os cristais. Eles pulsam: saia de perto a tempo.',corrida:'Aguente a ventania até o sino.'}
export const towerScripts={torreceu:{
 stage(r,n,t,api){
  r.floor=r.base+n+1;r.plan=T.plan(r.floor,t);r.hall=r.plan.hall;r.end=t+T.limit;api.gather(r);r.lamps=null;r.cores=null;r.bell=0;const f=T.foe(r.floor),k=r.plan.kind
  r.extra={floor:r.floor,kind:k};r.text='Andar '+r.floor+(k==='guarda'?'':' · '+names[k])
  if(k==='guarda'){r.boss=api.spawn(r,r.plan.guard.key,100,0,{hp:f.boss,power:f.power,element:r.plan.guard.element});r.text='Andar '+r.floor+' · '+r.boss.label;return}
  if(k==='leva'){wave(r,api,Math.min(7,3+Math.floor(r.floor/6)))}
  if(k==='lume'){r.props=[[-120,-58],[130,-50],[10,78]].map(([x,y])=>api.open(r,x,y)?[x,y]:[x*.7,y*.7]).map(([x,y])=>({x,y,kind:'lume',on:false}));wave(r,api,2)}
  if(k==='pilar'){r.cores=[[-90,-60],[110,-46],[20,70]].map(([x,y])=>api.open(r,x,y)?[x,y]:[x*.7,y*.7]).map(([x,y])=>api.spawn(r,r.plan.crew[1],x,y,{hp:f.hp*1.8,still:true,crystal:true,strike:null,reach:0,power:0,label:'Cristal',element:3,xp:8,gold:0}));wave(r,api,2,3)}
  if(k==='corrida'){r.bell=t+22000;r.extra.bell=r.bell;wave(r,api,2,2)}
 },
 tick(r,t,group,api){
  const f=T.foe(r.floor),k=r.plan.kind,here=api.crew(r),next=()=>{api.floor(r,t);return 'next'}
  if(k==='leva'){if(!here.length)return next();return}
  if(k==='lume'){for(const q of r.props)if(!q.on&&group.some(p=>d(p,q)<=30)){q.on=true;for(const p of group)p.blessed=t}
   if(r.props.every(q=>q.on)&&!here.length)return next()
   if(r.props.every(q=>q.on))r.text='Andar '+r.floor+' · A névoa sumiu. Vença quem sobrou.'
   else if(t>=r.next){for(const p of group)api.hazard(r,t,1500,{x:p.x,y:p.y,radius:42,element:4,damage:f.hit});r.next=t+3200}
   return}
  if(k==='pilar'){const left=r.cores.filter(m=>m.h>0);if(!left.length&&!here.length)return next();if(t>=r.next){for(const m of left)api.hazard(r,t,1600,{x:m.x,y:m.y,radius:64,element:3,damage:f.hit,of:m.id});r.next=t+4200}return}
  if(k==='corrida'){
   if(t>=r.bell)return next()
   if(t>=r.next){r.turn++;moves[r.turn%2?'ondas':'chuva'](r,t,{...api},group,{id:'vento',x:0,y:0},f.hit);r.next=t+2900}
   r.text='Andar '+r.floor+' · Aguente até o sino: '+Math.ceil((r.bell-t)/1000)+' s';return}
  const b=r.boss;if(b.h<=0)return next()
  if(r.dash&&t>=r.dash.at){b.x=r.dash.x;b.y=r.dash.y;r.dash=null}
  if(!r.dash)api.chase(r,b,group,1.25)
  if(t<r.next||!group.length)return
  const m=r.plan.guard.moves[r.turn++%3];if(m==='chamado'){if(here.length<4)wave(r,api,2,r.turn%5);api.hazard(r,t,1400,{x:b.x,y:b.y,radius:74,element:r.element??0,damage:f.hit,of:b.id})}else moves[m](r,t,api,group,b,f.hit)
  r.next=t+(b.h<b.max*.4?3300:4200)
 }
}}
