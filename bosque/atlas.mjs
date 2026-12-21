const week=604800000
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function populate(mobs,nodes){
 const roam=[]
 for(const z of rules.provinces.filter(z=>!z.wild)){
  const resources=rules.atlasGathering(z)
  for(let i=0;i<21;i++){
   // Leave the approach to each survey marker clear of the patrol arcs.
   const bearing=Math.atan2(z.monument.y-z.y,z.monument.x-z.x)
   const ring=i%3,angle=bearing+1.04+(i%7)*.665+ring*.095
   const r=175+ring*65,x=Math.round(z.x+r*Math.cos(angle)),y=Math.round(z.y+r*Math.sin(angle))
   const elite=i===20,variant=elite?3:i%3,tier=Math.min(z.tier,3),max=z.tier*[60,48,76,220][variant]
   mobs.push({id:'hunt-'+z.i+'-'+i,atlas:z.i,x,y,h:max,max,tier,elite,variant,label:z.species[variant],xp:z.tier*(elite?85:24),gold:z.tier*(elite?21:5),power:10+5*z.tier})
   if(variant===1)roam.push({mob:mobs.at(-1),x,y,angle})
   if(i%4===0)nodes.push({id:'ore-'+z.i+'-'+i,x:x+45,y:y+48,atlas:z.i,ready:0,type:resources[i/4]})
  }
 }
 for(const z of rules.lands||[]){
  const resources=rules.atlasGathering(z)
  rules.landSpawns(z).forEach(([x,y],i)=>{
   const colossus=!i,variant=colossus?3:(i-1)%3,max=z.tier*(colossus?430:[62,50,78][variant])
   mobs.push({id:'sul-'+z.i+'-'+i,atlas:z.i,x,y,h:max,max,tier:Math.min(z.tier,3),elite:colossus,colossus,variant,label:z.species[variant],xp:z.tier*(colossus?170:24),gold:z.tier*(colossus?42:5),power:(colossus?16:10)+5*z.tier})
   if(variant===1)roam.push({mob:mobs.at(-1),x,y,angle:i})
   if(i>6)nodes.push({id:'veio-'+z.i+'-'+i,x:x+38,y:y+30,atlas:z.i,ready:0,type:resources[i-7]})
  })
 }
 return t=>{
  for(const {mob,x,y,angle} of roam){
   if(mob.h<=0||mob.root>t)continue
   mob.x=Math.round(x+20*Math.cos(t/1800+angle))
   mob.y=Math.round(y+20*Math.sin(t/1800+angle))
  }
 }
}
export function atlas(data,players,stop){
 let last=0
 const side=(p,t)=>p.ecos?.season===Math.floor(t/week)?p.ecos.side:null
 function tick(t){
  if(t-last<100)return
  last=t
  const w=data.ecos?.war
  for(const p of players.values()){
   const region=!p.room&&rules.province(p.x,p.y)
   if(region&&p.hp>0&&!p.down){
    p.explored??=[]
    if(!p.explored.includes(region.i))p.explored.push(region.i)
    p.monuments??=[]
    if(distance(p,region.monument)<=35&&!p.monuments.includes(region.i)){
     p.monuments.push(region.i)
     p.gold+=region.tier*10
    }
   }
   if(p.ecos?.race&&p.x< -1060)delete p.ecos.race
   if(!rules.inWar(p)){delete p.banner;continue}
   p.banner=side(p,t)
   if(p.banner==null||!w){p.x=p.y=0;stop(p)}
  }
  if(!w||data.ecos.season!==Math.floor(t/week))return
  w.armies=(w.armies||[]).filter(m=>{
   if(m.h<=0)return false
   const [x,y]=rules.keeps[m.index],point=w.points[m.index]
   if(point.owner===m.side)return false
   const ratio=Math.min(1,(t-m.start)/m.duration)
   m.x=Math.round(m.fromX+(x-m.fromX)*ratio)
   m.y=Math.round(m.fromY+(y-m.fromY)*ratio)
   if(ratio<1){
    // A column fights as one unit. Its escort warns nearby opponents before firing.
    if(m.volley&&m.volley.at<=t){
     for(const p of players.values())if(rules.inWar(p)&&p.banner!==m.side&&!p.down&&distance(p,m.volley)<42){
      p.hp-=p.guard>t?3:12;p.flash=t
     }
     m.volley=null
    }
    if(!m.volley&&!(m.cooldown>t)){
     const enemy=[...players.values()].find(p=>rules.inWar(p)&&p.banner!==m.side&&!p.down&&distance(p,m)<145)
     if(enemy){m.volley={x:enemy.x,y:enemy.y,at:t+1500};m.cooldown=t+4200}
    }
    return true
   }
   point.h-=m.power;point.impact=t
   if(point.h<=0){
    point.breach=t+15000;point.h=12;point.owner=m.side;w.scores[m.side]+=m.index+1
    w.commanders??=[];w.commanders[m.side]=m.leader
   }
   return false
  })
 }
 function travel(p,i,t){
  if(p.room||p.match||p.down||p.out||p.queue||p.root>t||p.auto||t-Math.max(p.flash||0,p.at||0,p.grimContact||0)<8000)return 'Saia do combate e aguarde 8 segundos.'
  if(rules.zone(p)&&!(rules.inWar(p)&&i===-1))return 'Retorne primeiro ao Cedro.'
  let target
  if(i===-1)target=[0,0]
  else if(i===-2)target=rules.camps[side(p,t)]
  else if(Number.isInteger(i)&&rules.provinces[i]){
   const z=rules.provinces[i];target=[z.x,z.y]
  }
  if(!target)return 'Destino indisponível. Escolha uma bandeira para entrar na guerra.'
  ;[p.x,p.y]=target;stop(p);p.target=null
  if(p.ecos)delete p.ecos.race
  p.banner=i===-2?side(p,t):undefined
  return 'Travessia concluída.'
 }
 function passable(p,x,y,t){
  if(x<=-9500||x>=-7500||y<=-1750||y>=50)return false
  return rules.keeps.every(([u,v],i)=>{
   const a=data.ecos.war.points[i]
   if(Math.abs(x-u)>80||Math.abs(y-v)>12)return true
   if(Math.abs(p.x-u)<=80&&Math.abs(p.y-v)<=12)return true
   return Math.abs(x-u)<19&&(a.owner===p.banner||a.breach>t)
  })
 }
 function view(p){
  if(!rules.inWar(p))return
  const w=data.ecos.war
  return {points:w.points,scores:w.scores,supply:w.supply,armies:w.armies||[]}
 }
 return {tick,travel,view,passable,visible:p=>rules.inWar(p)?(data.ecos.war?.armies||[]).filter(a=>a.side!==p.banner&&a.h>0&&distance(p,a)<850):[]}
}
