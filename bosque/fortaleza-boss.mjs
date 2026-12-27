// Fortaleza: escolha física em grupo, operação remota das armadilhas, dois encontros PvE.
import './fortaleza.js'
const F=rules.fortaleza
export const fortressKind={name:F.name,min:F.min,max:F.max,realm:4,limit:F.limit,fortress:true,...F.prize}
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const at=(p,q)=>d(p,q)<=F.radius
const prop=(q,kind,label)=>({x:q.x,y:q.y,kind,label,on:false,k:0})
function pulse(r,t,api,q,damage=18){api.hazard(r,t,1450,{x:q.x,y:q.y,radius:46,damage,element:r.path.element})}
export const fortressScript={
 stage(r,n,t,api){
  r.sample=t;r.hold=0;r.boss=null;r.next=t+2100
  if(n===0){
   r.hall=4;r.props=F.routes.map(q=>prop(q,'fortressChoice',q.name))
   api.gather(r);r.text='Escolham juntos uma rota. Caminhem até o mesmo portal: Ferro ao norte ou Véu ao sul.'
  }else if(n===1){
   r.hall=r.path.hall;r.props=[prop(F.lever,'fortressLever','Alavanca'),prop(F.winch,'fortressWinch','Guincho')]
   api.gather(r);r.disabled=false;r.text=r.path.hint
  }else{
   r.hall=7;r.props=[];api.gather(r)
   r.boss=api.spawn(r,'tita',104,0,{hp:580,power:16,element:5,label:'Regente Acorrentado',still:true})
   r.text='O Regente Acorrentado protege o trono. Desviem e participem do combate.'
  }
 },
 tick(r,t,group,api){
  group=group.filter(p=>!p.down&&!p.out&&p.hp>0)
  const dt=Math.max(0,Math.min(100,t-r.sample));r.sample=t
  if(r.stage===0){
   const i=F.routes.findIndex(q=>group.length>=F.min&&group.every(p=>at(p,q)))
   if(i<0||r.chosen!==i)r.hold=0
   if(i>=0)r.hold+=dt
   r.chosen=i
   for(const [j,q] of r.props.entries()){q.on=i===j;q.k=q.on?Math.min(1,r.hold/F.choice):0}
   if(r.hold>=F.choice){r.path=F.routes[i];r.fortressMembers=new Set(group.map(p=>p.id));r.fortressHits=new Set();return 'next'}
   return
  }
  if(r.stage===1&&!r.disabled){
   const lever=group.find(p=>at(p,F.lever)),winch=group.find(p=>p.id!==lever?.id&&at(p,F.winch))
   r.props[0].on=!!lever;r.props[1].on=!!winch
   if(lever)r.hazards=[]
   r.hold=lever&&winch?r.hold+dt:0
   r.props[0].k=lever?1:0;r.props[1].k=Math.min(1,r.hold/F.hold)
   if(r.hold>=F.hold){
    r.disabled=true;r.hazards=[]
    r.boss=api.spawn(r,r.path.boss,105,0,{label:r.path.bossName,hp:335,power:13,element:r.path.element,still:true})
    r.props.forEach(q=>{q.on=true;q.k=1})
    r.text='Armadilhas desativadas para todo o grupo. Enfrentem '+r.path.bossName+'.';r.next=t+2400
    return
   }
   r.text=lever?'Alavanca segura! Outro herói pode atravessar e manter o guincho por 1,8 s.':'Armadilhas ativas! Fiquem na alavanca para proteger o companheiro.'
   if(!lever&&t>=r.next){
    if(r.path.id==='ferro'){for(const x of [-76,0,76])api.hazard(r,t,1450,{shape:'line',x,y:-87,u:x,v:87,radius:14,damage:21,element:1})}
    else{for(const [x,y] of [[-73,0],[0,-30],[55,24]])api.hazard(r,t,1600,{x,y,radius:34,damage:19,element:5})}
    r.next=t+3900
   }
   return
  }
  if(r.boss.h<=0)return r.stage===1?'next':'win'
  if(t<r.next)return
  if(r.stage===1){for(const p of group)pulse(r,t,api,p,18);r.next=t+4600}
  else{
   const b=r.boss,low=b.h<b.max*.45;r.phase=low?2:1
   switch(r.turn++%3){
    case 0:for(const p of group)api.hazard(r,t,1500,{x:p.x,y:p.y,radius:47,damage:23,element:5});break
    case 1:api.hazard(r,t,1600,{shape:'ring',x:b.x,y:b.y,inner:35,radius:106,damage:26,element:1,of:b.id});break
    case 2:for(const y of [-68,68])api.hazard(r,t,1350,{shape:'line',x:-205,y,u:205,v:y,radius:19,damage:24,element:5});break
   }
   r.text=low?'Fúria do Regente! Desviem das marcas e finalizem juntos.':'Regente: alterne ataques com desvios das correntes marcadas.'
   r.next=t+(low?3000:4200)
  }
 }
}
