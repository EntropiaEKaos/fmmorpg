// Time-based paths keep every client in the same world without a per-NPC server loop.
const cedro='Vila do Cedro', porto='Porto da Lua', bosque='Bosque de Éldor'
const walkers=[
 {id:'bento',name:'Bento, guarda',room:3,look:[0,4,1,2],speed:18,path:[[-151,64],[-151,12],[-66,12],[-66,52],[-151,52]],say:'O portão oeste dá no Bosque. Se ouvir o sino, deixe a estrada livre para a caravana.'},
 {id:'nara',name:'Nara, mensageira',room:3,look:[2,1,2,3],speed:23,path:[[42,52],[90,52],[148,66],[141,86],[44,78]],say:'A Lia anota os contratos da vila. Cael nunca fica tempo demais no mesmo lugar. Os rumores das tavernas indicam os Imortais.'},
 {id:'ina',name:'Ina, pescadora',room:4,look:[5,2,0,4],speed:17,path:[[150,-79],[174,-79],[174,-7],[143,-7],[143,-65]],say:'A balsa para a Tundra parte ao sul. Lá fora as trilhas engolem passos depressa.'},
 {id:'rui',name:'Rui, carregador',room:4,look:[0,3,2,1],speed:20,path:[[-156,64],[-55,64],[-61,82],[-153,90]],say:'Planta, pesca ou forja? Procure a Casa de Leilões quando a bolsa pesar.'}
]
const cae={id:'cael',name:'Cael, andarilho',look:[2,5,1,0],speed:21}
const legs=[
 {room:3,name:cedro,hint:'Entre a praça e o portão do Bosque, na Vila do Cedro.',path:[[-190,73],[-139,48],[-60,52],[-72,18],[-146,19],[-190,73]]},
 {room:0,name:bosque,hint:'Na estrada do Bosque, entre os portões da Vila e do Porto.',path:[[-113,5],[-67,4],[-19,36],[30,17],[81,6],[152,4]]},
 {room:4,name:porto,hint:'Perto da praça oeste, no Porto da Lua.',path:[[-192,73],[-137,29],[-64,43],[-65,87],[-142,97],[-192,73]]},
 {room:0,name:bosque,hint:'Na estrada do Bosque, voltando em direção a Cedro.',path:[[152,4],[81,6],[30,17],[-19,36],[-67,4],[-113,5]]}
]
const quests=[
 {id:'rastro',title:'Rastros na estrada',line:'Derrote 3 monstros depois de aceitar. Precisamos de uma estrada segura até o Porto.',goal:3,key:'kills',gold:35,xp:45},
 {id:'herbario',title:'O herbário de Cael',line:'Faça 3 coletas depois de aceitar. Quero anotar o que ainda cresce perto das trilhas.',goal:3,key:'gathers',gold:45,xp:55},
 {id:'oficio',title:'Suprimentos de viagem',line:'Fabrique 2 receitas da Oficina (C) depois de aceitar. Você fica com os itens.',goal:2,key:'crafts',gold:55,xp:65}
]
function segments(path,speed,linger,close=false){
 return (close?[...path,path[0]]:path).slice(1).flatMap(([x1,y1],i)=>{
  const [x,y]=path[i], dx=x1-x,dy=y1-y
  // A brief acceleration/braking ramp without changing the itinerary duration.
  const duration=1000*Math.hypot(dx,dy)/speed
  const pause=linger*(i%3===0?1.45:i%3===1?.7:.85)
  const move={x,y,dx,dy,duration,facing:Math.atan2(.42*dx+.65*dy,.84*dx-.54*dy)}
  return [{...move,dx:0,dy:0,duration:pause},move]
 })
}
const total=route=>route.reduce((n,a)=>n+a.duration,0)
const cityRoutes=walkers.map((a,i)=>({...a,offset:i*2300,route:segments(a.path,a.speed,1900,true)}))
const itinerary=legs.flatMap(a=>segments(a.path,cae.speed,3900).map(s=>({...s,...a})))
const cycle=total(itinerary)
function at(route,t,length=total(route)){
 let left=((t%length)+length)%length
 for(const s of route){
  if(left<s.duration){
   const ramp=Math.min(320,s.duration*.15),moving=!!(s.dx||s.dy)
   const d=moving?s.duration-ramp:1
   const f=!moving?0:(left<ramp?left*left/(2*ramp):left>s.duration-ramp?d-(s.duration-left)**2/(2*ramp):left-ramp/2)/d
   const rate=!moving?0:Math.min(1,left/ramp,(s.duration-left)/ramp)/d
   return {x:s.x+f*s.dx,y:s.y+f*s.dy,vx:s.dx*rate,vy:s.dy*rate,ms:s.duration-left,facing:s.facing,room:s.room,where:s.name,hint:s.hint}
  }
  left-=s.duration
 }
 return at(route,0,length)
}
function describe(a,pos,p){
 return {id:a.id,name:a.name,look:a.look,say:a.say,...pos,near:Math.hypot(p.x-pos.x,p.y-pos.y)<=53}
}
function questView(p){
 const completed=quests.filter(q=>p.cael?.done?.[q.id]).map(q=>q.id)
 const index=quests.findIndex(q=>!completed.includes(q.id))
 if(index<0)return {complete:true,completed}
 const {key,...q}=quests[index], active=p.cael?.active?.id===q.id
 const count=active?Math.min(q.goal,Math.max(0,(p[key]||0)-p.cael.active.start)):0
 return {...q,active,count,ready:active&&count>=q.goal,completed}
}
export function walkerView(p,t){
 const pos=at(itinerary,t,cycle)
 const hidden=p.match||p.out||p.visiting||p.room>=15
 const npcs=hidden?[]:cityRoutes.filter(a=>a.room===p.room).map(a=>describe(a,{...at(a.route,t+a.offset),room:a.room},p))
 if(!hidden&&pos.room===p.room)npcs.push(describe(cae,pos,p))
 return {npcs,where:pos.where,hint:pos.hint,quest:questView(p)}
}
export function walkerAction(p,op,id,t,earn){
 if(p.down||p.match||p.out||p.visiting||id!=='cael')return {note:'Conversa indisponível.'}
 const view=walkerView(p,t), npc=view.npcs.find(a=>a.id===id)
 if(!npc?.near)return {note:'Aproxime-se de Cael. '+view.hint}
 const q=view.quest
 if(q.complete)return {note:'Você concluiu as três missões de Cael.'}
 if(op==='acceptWanderer'&&!q.active){
  const {key}=quests.find(a=>a.id===q.id)
  p.cael??={done:{}};p.cael.active={id:q.id,start:p[key]||0}
  return {changed:true,note:'Missão aceita: '+q.title+'.'}
 }
 if(op==='claimWanderer'&&q.ready){
  p.cael.done[q.id]=t||1;delete p.cael.active
  p.gold+=q.gold;earn(p,q.xp)
  return {changed:true,note:'Missão entregue · +'+q.gold+' ouro · +'+q.xp+' XP'}
 }
 return {note:q.active?'Continue os objetivos de '+q.title+'.':'Aceite a missão primeiro.'}
}
