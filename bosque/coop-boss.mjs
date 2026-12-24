// Prova da Concórdia. Sem recompensas por abate: o prêmio requer completar objetivos em equipe.
import './rifts.js'
import {riftMoves} from './rift-boss.mjs'
const C=rules.coopExpedition,d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
export const coopKind={name:C.name,min:2,max:3,realm:4,gate:'fenda',limit:C.limit,coop:true,...C.prize}
const spots=[[86,-58],[86,58],[148,-28],[148,28],[25,-84],[25,84]]
const plates=[[-105,-58],[105,-58],[0,77]]
const safe=(r,api,x,y)=>api.open(r,x,y)?[x,y]:[x*.65,y*.65]
function wave(r,api,n,shift=0){
 for(let i=0;i<n;i++){
  const [x,y]=spots[(i+shift)%spots.length]
  api.spawn(r,r.theme.crew[i%2],...safe(r,api,x,y),{hp:150,power:11,element:r.element})
 }
}
function pulse(r,t,api,q,hit=20){api.hazard(r,t,1400,{x:q.x,y:q.y,radius:54,damage:hit,element:r.element})}
export const coopScript={
 stage(r,n,t,api){
  r.hall=n===0?0:n===1?2:3
  r.near=[];r.seen=new Set();r.echo=null
  api.gather(r)
  if(n===0){r.wave=1;wave(r,api,3);r.text='Concórdia · primeira leva: derrotem as três sentinelas.'}
  if(n===1){
   r.hold=0;r.sample=t;r.props=plates.slice(0,r.heroes).map(([x,y])=>({x,y,kind:'concordia',on:false,k:0}))
   r.coreList=r.task.key==='nucleos'?[[0,-76],[95,10],[-95,10]].map(([x,y])=>api.spawn(r,r.theme.crew[1],x,y,{hp:400,still:true,scripted:true,crystal:true,strike:null,reach:0,power:0,label:'Núcleo Instável',element:r.element})):[]
   r.text=r.task.text
  }
  if(n===2){r.boss=api.spawn(r,r.theme.boss,100,0,{hp:2600,power:22,element:r.element});r.text=r.boss.label+' · '+r.twist.name+'. Desviem das áreas marcadas.'}
 },
 tick(r,t,group,api){
  group=group.filter(p=>!p.down&&!p.out&&p.hp>0)
  if(r.twist.key==='esporo')for(const m of r.near)if(m.h<=0&&!r.seen.has(m)&&m!==r.boss){r.seen.add(m);pulse(r,t,api,m,14)}
  const here=api.crew(r);r.near=here
  if(r.stage===0){
   if(here.length)return
   if(r.wave===1){r.wave=2;wave(r,api,4,2);r.text='Concórdia · segunda leva: eliminem os reforços.';return}
   return 'next'
  }
  if(r.stage===1){
   const remaining=r.coreList.filter(m=>m.h>0)
   if(remaining.length){
    r.text='Núcleos instáveis · '+(3-remaining.length)+'/3. Aguardem para sincronizar os selos.'
    if(t>=r.next){for(const m of remaining)pulse(r,t,api,m);r.next=t+4200}
    return
   }
   // Cada placa só conta um herói real diferente. Distância entre placas impede sobreposição.
   const used=new Set()
   for(const q of r.props){
    const member=group.find(p=>!used.has(p.id)&&d(p,q)<=32)
    q.on=!!member;if(member)used.add(member.id)
   }
   const together=r.props.every(q=>q.on)
   r.hold=together?Math.min(C.hold,r.hold+Math.min(100,t-r.sample)):0;r.sample=t
   for(const q of r.props)q.k=r.hold/C.hold
   const count=r.props.filter(q=>q.on).length
   r.text='Selos simultâneos · '+count+'/'+r.props.length+' · '+Math.floor(r.hold/1000)+'/'+(C.hold/1000)+' s. Não saiam antes do fim.'
   if(r.hold>=C.hold){r.participated=new Set(used);return 'next'}
   // Ataque marcado no chão alterna selos e brechas. É possível desviar e retomar.
   if(t>=r.next){const q=r.props[r.turn++%r.props.length];pulse(r,t,api,q,18);r.next=t+5200}
   return
  }
  const b=r.boss
  if(b.h<=0)return 'win'
  if(r.dash&&t>=r.dash.at){b.x=r.dash.x;b.y=r.dash.y;r.dash=null}
  if(r.echo&&t>=r.echo.at){for(const h of r.echo.list)api.hazard(r,t,1200,{...h,damage:Math.round(h.damage*.5)});r.echo=null}
  if(!r.dash)api.chase(r,b,group,1.0)
  if(t<r.next||!group.length)return
  const low=b.h<b.max*.5,move=r.theme.moves[r.turn++%3],from=r.hazards.length
  // Evita reforços sem fim: dois ajudantes no máximo, sem espólio próprio.
  if(move==='chamado'){if(here.length<3)wave(r,api,2,r.turn%4);pulse(r,t,api,b,24)}
  else riftMoves[move](r,t,api,group,b,24)
  if(r.twist.key==='eco'&&move!=='chamado')r.echo={at:t+2150,list:r.hazards.slice(from).map(({shape,x,y,u,v,radius,inner,element,damage})=>({shape,x,y,u,v,radius,inner,element,damage}))}
  r.next=t+(low&&r.twist.key==='furia'?3000:4500)
 }
}
