// Servidor do Arquipélago: viagens, botes, bichos que vagam e perseguem, eventos, missões e tesouros.
import './rules.js'
import {drop} from './frontier.mjs'
const S=()=>rules.isles
// Índices vêm do navegador: só vale inteiro que exista na lista.
const pick=(list,i)=>Number.isInteger(i)?list[i]:undefined
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const SLOT=480000,OPEN=240000
const ops=['sail','sailSkip','row','isleTalk','isleQuest','isleDig','isleTrade','expStart','expLeave']
export const isIsle=op=>ops.includes(op)
export const trades=[
 {id:0,name:'5 Runas de gelo',price:55,give:[[8,5]]},
 {id:1,name:'Núcleo ancestral',price:280,give:[[16,1]]},
 {id:2,name:'10 Poções',price:85,give:[[6,10]]}
]
export function eventAt(t){
 const slot=Math.floor(t/SLOT),into=t-slot*SLOT
 if(into>=OPEN)return null
 const kind=['abordagem','mercador','mare'][slot%3]
 return {slot,kind,end:slot*SLOT+OPEN,isle:kind==='abordagem'?[1,2,9,6][Math.floor(slot/3)%4]:0}
}
export function islesWorld({players,mobs,nodes,messages,stop,save,earn,expeditions,random=Math.random}){
 const {room,islands,creatures,giants,ferries,ships,folk,folkAt,quests,treasures,port}=S()
 const herd=[],event={slot:-1,ids:[]}
 function creature(key,x,y,z,extra={}){
  const giant=giants[key],def=giant||creatures[key],tier=z.tier||3
  const m={id:'mar-'+z.i+'-'+(extra.tag??key)+'-'+(extra.n??0),room,isle:z.i,sea:key,giant:!!giant,colossus:!!giant,label:def[0],x,y,home:[x,y],tier:3,elite:!!giant,element:z.element,
   xp:tier*(giant?190:26),gold:tier*(giant?46:6),power:(giant?18:12)+5*tier,reach:giant?60:34,
   strike:giant?{range:150,radius:78,wind:1700,every:5200}:{range:def[4]||50,radius:def[4]?28:32,wind:1000,every:3200+(extra.n||0)*170},
   roam:giant?40:70,speed:giant?2.1:3.5+(extra.n||0)%3*.4,back:giant?150000:26000}
  m.h=m.max=tier*(giant?900:125);if(extra.event)m.event=extra.event
  return m
 }
 for(const z of islands){
  z.fauna.forEach((key,k)=>{
   for(let n=0;n<4;n++){
    for(let j=0;j<60;j++){
     const a=(n*2+k)*.785+z.seed+j*.31,r=.5+(n+j)%3*.13,x=Math.round(z.x+z.rx*r*Math.cos(a)),y=Math.round(z.y+z.ry*r*Math.sin(a))
     if(!S().open(x,y)||ferries.some(f=>[f.from,f.to].some(q=>Math.hypot(q[0]-x,q[1]-y)<120))||Object.values(S().gates).some(g=>Math.hypot(g.x-x,g.y-y)<130)||herd.some(m=>Math.hypot(m.x-x,m.y-y)<60))continue
     herd.push(creature(key,x,y,z,{n}));break
    }
   }
  })
  if(z.colossus)herd.push(creature(z.colossus,z.x+(z.i===11?-90:0),z.y+(z.i===11?70:20),z))
  if(z.i)for(let n=0;n<4;n++){const a=n*1.571+z.seed*2;nodes.push({id:'mar-no-'+z.i+'-'+n,isle:z.i,room,x:Math.round(z.x+z.rx*.68*Math.cos(a)),y:Math.round(z.y+z.ry*.68*Math.sin(a)),type:[0,1,2,3][(n+z.i)%4],ready:0})}
 }
 mobs.push(...herd)
 // ---- Comportamento. Só pensa quem tem jogador por perto.
 let thought=0
 function minds(t){
  if(t-thought<100)return
  thought=t
  const people=[...players.values()].filter(p=>p.room===room&&!p.down&&!p.out),around=mobs.filter(m=>m.room===room&&m.isle!=null)
  for(const m of around){
   if(m.h<=0){
    if(m.respawn===Infinity&&!m.event){m.respawn=t+m.back;[m.x,m.y]=m.home;m.goal=null;m.prey=null}
    continue
   }
   if(m.root>t||m.blast)continue
   const close=people.filter(p=>d(p,m)<700)
   if(!close.length){if(m.h<m.max&&m.x===m.home[0])m.h=m.max;continue}
   const fromHome=Math.hypot(m.x-m.home[0],m.y-m.home[1]),leash=m.event?900:m.giant?240:280
   let prey=m.prey&&close.find(p=>p.id===m.prey&&!p.rowing&&d(p,m)<260)
   if(!prey||fromHome>leash){prey=null;m.prey=null}
   if(!prey&&fromHome<leash*.8&&!m.tired){
    prey=close.filter(p=>!p.rowing&&d(p,m)<(m.event!=null?200:m.giant?190:150)).sort((a,b)=>d(a,m)-d(b,m))[0]
    if(prey){m.prey=prey.id;m.alert=t}
   }
   m.tired=fromHome>=leash||m.tired&&fromHome>30
   let goal=prey?[prey.x,prey.y]:m.tired?m.home:m.goal,pace=prey?m.speed:m.tired?m.speed*1.3:m.speed*.42
   if(!prey&&!m.tired&&(!goal||t>m.think)){
    // Passeia, para, olha em volta e passeia de novo.
    const a=random()*6.283,r=m.roam*(.3+random()*.7)
    goal=m.goal=random()<.35?[m.x,m.y]:[m.home[0]+r*Math.cos(a),m.home[1]+r*Math.sin(a)];m.think=t+2500+random()*4500
   }
   const dx=goal[0]-m.x,dy=goal[1]-m.y,n=Math.hypot(dx,dy),keep=prey?(m.strike.range>100?90:24):4
   if(m.tired&&m.h<m.max)m.h=Math.min(m.max,m.h+Math.ceil(m.max*.02))
   if(n<=keep)continue
   const x=m.x+dx/n*Math.min(pace,n),y=m.y+dy/n*Math.min(pace,n)
   if(S().open(x,y)&&!around.some(o=>o!==m&&o.h>0&&o.isle===m.isle&&Math.hypot(o.x-x,o.y-y)<30&&Math.hypot(o.x-x,o.y-y)<d(o,m))){m.x=Math.round(x*10)/10;m.y=Math.round(y*10)/10}
   else if(m.tired&&n<60)[m.x,m.y]=m.home
   else m.think=0
  }
 }
 // ---- Eventos: a cada 8 minutos, algo acontece durante 4.
 function drive(t){
  const e=eventAt(t)
  if(event.slot!==-1&&(!e||e.slot!==event.slot)){
   for(let i=mobs.length-1;i>=0;i--)if(mobs[i].event===event.slot)mobs.splice(i,1)
   if(event.kind!=='mercador'&&!event.done)messages.push('⚓ '+(event.kind==='mare'?'A maré baixou na Baía dos Corsários.':'Os corsários zarparam com o que roubaram.'))
   event.slot=-1
  }
  if(!e)return
  if(event.slot!==e.slot){
   Object.assign(event,e,{done:false,helpers:new Set()})
   const z=islands[e.isle]
   if(e.kind==='mercador')messages.push('⚓ Um navio mercante atracou na Baía dos Corsários. Fale com Zuca.')
   else{
    const many=e.kind==='mare'?9:6
    for(let n=0;n<many;n++){const [x,y]=S().shore(z,n*6.283/many+.3,.78);if(S().open(x,y)&&Math.hypot(x-40,y-270)>150)mobs.push(creature(e.kind==='mare'?'mareante':'invasor',x,y,{...z,tier:e.kind==='mare'?3:4,element:e.kind==='mare'?2:0},{tag:'evento'+e.slot,n,event:e.slot}))}
    if(e.kind==='abordagem')mobs.push(creature('cobre',z.x,z.y+40,{...z,tier:4,element:0},{tag:'evento'+e.slot,n:99,event:e.slot}))
    messages.push(e.kind==='mare'?'⚓ Maré viva! Caranguejos invadiram a Baía dos Corsários.':'⚓ Abordagem! Barba de Cobre desembarcou em '+z.name+'.')
   }
  }
  if(event.done||e.kind==='mercador')return
  const crew=mobs.filter(m=>m.event===e.slot)
  for(const m of crew)if(m.contributors)for(const id of Object.keys(m.contributors))event.helpers.add(id)
  for(const p of players.values())if(p.room===room&&crew.some(m=>m.h<=0&&d(p,m)<260||m.id===p.target))event.helpers.add(p.id)
  if(crew.length&&crew.every(m=>m.h<=0)){
   event.done=true
   for(const p of players.values())if(event.helpers.has(p.id)&&p.room===room){p.gold+=90;earn(p,220);drop(p,3);save(p)}
   messages.push('⚓ '+(e.kind==='mare'?'A Baía está salva!':'Barba de Cobre foi derrotado!')+' Quem ajudou recebeu 90 ouro, 220 XP e uma peça.')
  }
 }
 // ---- Navios e botes.
 function land(p){
  const v=p.voyage
  delete p.voyage
  if(!v||v.to==='mar'){p.room=room;p.x=p.gx=40;p.y=p.gy=300}
  else{const s=ships[v.ship]||ships[0];p.room=s.room;p.x=p.gx=s.x-4;p.y=p.gy=s.y+18}
  stop(p);save(p)
 }
 function step(p,t){
  if(p.rowing){
   const r=p.rowing,k=Math.min(1,(t-r.start)/(r.end-r.start))
   p.x=p.gx=r.x+(r.u-r.x)*k;p.y=p.gy=r.y+(r.v-r.y)*k;p.facing=Math.atan2(.42*(r.u-r.x)+.65*(r.v-r.y),.84*(r.u-r.x)-.54*(r.v-r.y))
   if(k>=1){delete p.rowing;stop(p);save(p)}
   return true
  }
  if(p.room>=S().deck&&p.room<S().deck+ships.length*2&&(!p.voyage||t>=p.voyage.end))land(p)
  return false
 }
 function sail(p,i,t){
  const s=pick(ships,i),home=p.room===room
  if(!s)return 'Destino desconhecido.'
  if(home?Math.hypot(p.x-40,p.y-262)>75:p.room!==s.room||d(p,s)>62)return 'Fale com a capitania no cais.'
  if(p.level<S().level)return s.captain+': “O Arquipélago mastiga novatos. Volte no nível '+S().level+'.”'
  if(p.target&&t-Math.max(p.at||0,p.flash||0)<6000)return 'Ninguém embarca no meio de uma briga.'
  const work=p.gold<s.price
  // Ninguém fica preso na ilha por falta de moeda.
  if(work&&!home)return 'A passagem custa '+s.price+' moedas.'
  if(!work)p.gold-=s.price
  p.voyage={ship:i,to:home?'porto':'mar',start:t,end:t+S().crossing};p.room=S().deck+i*2+(home?1:0);p.queue=0;p.target=null;p.x=-90;p.y=20;stop(p);save(p)
  return work?'Sem moedas? Então segure o esfregão. Bem-vindo ao '+s.name+'.':'Bem-vindo a bordo do '+s.name+'.'
 }
 function row(p,i,t){
  const f=pick(ferries,i)
  if(!f||p.room!==room||p.rowing)return 'Procure um bote.'
  const back=Math.hypot(p.x-f.to[0],p.y-f.to[1])<=42
  if(!back&&Math.hypot(p.x-f.from[0],p.y-f.from[1])>42)return 'Aproxime-se do bote.'
  const [x,y]=back?f.to:f.from,[u,v]=back?f.from:f.to
  p.rowing={x,y,u,v,start:t,end:t+Math.round(Math.hypot(u-x,v-y)*11)};p.target=null;stop(p)
  return 'Remando para '+islands[back?f.a:f.b].name+'.'
 }
 // ---- Missões.
 const tale=p=>p.isleTale??={n:0,start:0,talk:[]}
 function count(p){
  const s=tale(p),q=quests[s.n]
  if(!q)return 0
  if(q.id==='terra')return s.talk.length
  if(q.kill)return (p.book?.[q.kill]||0)-s.start
  if(q.id==='mapa')return (p.digs||[]).length
  return p.sea?.[q.id==='sino'?'galeao':'trono']?1:0
 }
 const nearFolk=(p,id,t)=>{const n=folk.find(a=>a.id===id);if(!n||p.room!==room)return null;const at=folkAt(n,t);return d(p,at)<=70?n:null}
 function action(p,a,t){
  if(p.down||p.out||p.match)return 'Agora não dá.'
  if(a.op==='sail')return sail(p,a.i,t)
  if(a.op==='sailSkip'){if(!p.voyage)return;land(p);return 'Você cochilou no porão e acordou no cais.'}
  if(a.op==='row')return row(p,a.i,t)
  if(a.op==='expStart')return expeditions.start(p,a.id,t)
  if(a.op==='expLeave'){if(p.room<S().expedition)return;expeditions.leave(p,'Você saiu da expedição.');return 'De volta ao Arquipélago.'}
  if(a.op==='isleTalk'){
   const n=nearFolk(p,a.id,t)
   if(!n)return 'Aproxime-se para conversar.'
   const s=tale(p)
   if(quests[s.n]?.id==='terra'&&['tibor','inês','brasa'].includes(n.id)&&!s.talk.includes(n.id)){s.talk.push(n.id);save(p);return n.name+' vai lembrar do seu nome.'}
   return
  }
  if(a.op==='isleQuest'){
   if(!nearFolk(p,'moreia',t))return 'Dona Moreia entrega as recompensas, na taverna.'
   const s=tale(p),q=quests[s.n]
   if(!q)return 'Você já é uma lenda por aqui.'
   if(count(p)<q.goal)return 'Ainda falta: '+q.text
   s.n++;s.start=quests[s.n]?.kill?p.book?.[quests[s.n].kill]||0:0
   p.gold+=q.gold;earn(p,q.xp);if(!quests[s.n])p.seaTitle=true
   save(p);return q.title+' · +'+q.gold+' ouro · +'+q.xp+' XP'+(p.seaTitle?' · Título Lobo do Mar':'')
  }
  if(a.op==='isleDig'){
   const spot=pick(treasures,a.i)
   if(!spot||p.room!==room||d(p,spot)>34)return 'Chegue mais perto do X.'
   const found=p.digs??=[]
   if(found.includes(spot.i))return 'Só sobrou o buraco.'
   found.push(spot.i);const gold=35+islands[spot.isle].tier*12;p.gold+=gold;drop(p,islands[spot.isle].tier);save(p)
   return 'Tesouro! +'+gold+' ouro e uma peça de equipamento.'
  }
  if(a.op==='isleTrade'){
   const e=eventAt(t),x=pick(trades,a.i)
   if(e?.kind!=='mercador')return 'O mercante não está no porto.'
   if(!x||!nearFolk(p,'zuca',t))return 'Fale com Zuca no mercado.'
   if(p.isleBuy===e.slot)return 'Uma compra por visita do mercante.'
   if(p.gold<x.price)return 'Ouro insuficiente.'
   p.gold-=x.price;for(const [i,n] of x.give)p.bag[i]+=n;p.isleBuy=e.slot;save(p);return 'Negócio fechado · '+x.name
  }
 }
 function view(p,t){
  const s=p.isleTale||{n:0,talk:[]},q=quests[s.n],e=eventAt(t)
  return {voyage:p.voyage||null,rowing:!!p.rowing,tale:{n:s.n,talk:s.talk,count:q?Math.min(q.goal,Math.max(0,count(p))):0},digs:p.digs||[],done:{galeao:p.sea?.galeao||0,trono:p.sea?.trono||0},last:p.seaLast||null,
   event:e&&{kind:e.kind,isle:e.isle,end:e.end,done:event.slot===e.slot&&event.done},bought:!!e&&p.isleBuy===e.slot,run:expeditions.view(p,t)}
 }
 return {tick(t){minds(t);drive(t);expeditions.tick(t)},step,action,view,land,herd,
  open(p,x,y){return p.room===room?S().open(x,y):p.room<S().expedition?S().deckOpen(x,y):expeditions.open(p,x,y)},
  // Quem cai no mar acorda na Baía.
  wake(p){delete p.rowing;delete p.voyage;p.room=room;p.x=port.x;p.y=port.y}}
}
