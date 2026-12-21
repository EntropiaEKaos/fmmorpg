// Server-owned campaign. Supply depots and the tower all lie on the existing PvP side.
const ROUND=1800000, CAPTURE=15000, TRIP=75000, RESTOCK=90000
const tower={x:450,y:655,radius:62}
const routes=[
 {id:'north',name:'Rota da Guarita',x:431,y:494,radius:34},
 {id:'south',name:'Rota do Banhado',x:495,y:825,radius:34}
]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function southernFront(data,messages){
 let attacker='',started=0,contested=false,online=[]
 const loads=new Map()
 const s=data.south??={round:-1,owner:'',scores:[],last:''}
 s.depots??={}
 const exists=name=>data.guilds.some(g=>g.name===name)
 const atWar=(a,b)=>a!==b&&data.wars.some(pair=>pair.includes(a)&&pair.includes(b))
 const ready=(p,t)=>p.room===0&&!p.match&&!p.down&&!p.out&&p.hp>0&&p.x>310&&p.y>=420&&t-p.last<2500&&exists(p.guild)
 const near=(p,spot)=>distance(p,spot)<=spot.radius
 const blocked=(guild,spot,t)=>online.some(q=>ready(q,t)&&atWar(guild,q.guild)&&near(q,spot))
 const canTake=side=>side&&side!==s.owner&&(!s.owner||atWar(side,s.owner))
 function points(guild,amount){
  let row=s.scores.find(a=>a.guild===guild)
  if(!row){row={guild,points:0};s.scores.push(row)}
  row.points+=amount
  s.scores.sort((a,b)=>b.points-a.points||a.guild.localeCompare(b.guild))
 }
 function tick(players,t){
  online=players
  const round=Math.floor(t/ROUND)
  s.scores=s.scores.filter(a=>exists(a.guild))
  if(s.round!==round){
   const [first,second]=s.scores
   if(first&&first.points!==second?.points){
    s.last=first.guild
    const guild=data.guilds.find(g=>g.name===s.last)
    guild.vigiliaWins=(guild.vigiliaWins??0)+1
    messages.push(s.last+' venceu a campanha da Vigília!')
   }
   Object.assign(s,{round,owner:'',scores:[],depots:{},next:t+30000})
   attacker='';loads.clear()
  }
  if(!exists(s.owner))s.owner=''
  if(s.last&&!exists(s.last))s.last=''
  for(const [id,load] of loads){
   const p=players.find(q=>q.id===id)
   if(!p||!ready(p,t)||p.guild!==load.guild||t>=load.expires)loads.delete(id)
  }
  const sides=new Set(players.filter(p=>ready(p,t)&&near(p,tower)&&(p.guild===s.owner||canTake(p.guild))).map(p=>p.guild))
  contested=sides.size>1
  const side=contested?'':[...sides][0]
  if(!canTake(side))attacker=''
  else if(attacker!==side){attacker=side;started=t}
  else if(t-started>=CAPTURE){
   s.owner=side;attacker='';s.next=t+30000
   messages.push(side+' tomou a Torre da Vigília!')
  }
  if(t>=s.next){
   s.next=t+30000
   if(s.owner&&!contested)points(s.owner,1)
  }
 }
 function action(p,id,t){
  if(s.round!==Math.floor(t/ROUND)||!ready(p,t))return 'Leve um herói de guilda à fronteira PvP dos Campos de Âmbar.'
  if(id==='deliver'){
   const load=loads.get(p.id)
   if(!load||load.guild!==p.guild||load.expires<=t)return 'Você não tem suprimentos da Vigília.'
   if(!near(p,tower))return 'Leve a carga ao círculo da Torre da Vigília.'
   if(blocked(p.guild,tower,t))return 'Afaste a guilda rival do círculo antes de entregar.'
   loads.delete(p.id)
   s.depots[load.id]=t+RESTOCK
   points(p.guild,2)
   messages.push(p.guild+' entregou suprimentos à Vigília · +2 pontos!')
   return 'Entrega registrada · +2 pontos para a guilda.'
  }
  const route=routes.find(a=>a.id===id)
  if(!route||!near(p,route))return 'Aproxime-se do posto de suprimentos indicado.'
  if(loads.has(p.id))return 'Entregue sua carga antes de retirar outra.'
  if((s.depots[id]??0)>t||[...loads.values()].some(a=>a.id===id))return 'O posto está sem carga disponível.'
  if(blocked(p.guild,route,t))return 'Afaste a guilda rival do posto antes de retirar.'
  loads.set(p.id,{id,guild:p.guild,expires:t+TRIP})
  return 'Carga retirada. Leve-a à Torre da Vigília em até 75 segundos.'
 }
 function view(t,p){
  const load=loads.get(p?.id)
  return {round:s.round,owner:s.owner,scores:s.scores,last:s.last,attacker,contested,
   progress:attacker?Math.max(0,Math.min(100,Math.floor((t-started)/(CAPTURE/100)))):0,end:(s.round+1)*ROUND,
   routes:routes.map(r=>({...r,readyAt:s.depots[r.id]??0,occupied:[...loads.values()].some(a=>a.id===r.id)})),
   load:load&&load.guild===p.guild?load:null}
 }
 return {tick,view,action}
}
