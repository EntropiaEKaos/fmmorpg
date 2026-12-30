// Servidor dos reinos do mar: viagens, botes, bichos que vagam e perseguem, eventos, missões e achados.
// Um mundo por reino. Os dados vêm de isles.js e jade.js.
import './rules.js'
import {drop} from './frontier.mjs'
// Índices vêm do navegador: só vale inteiro que exista na lista.
const pick=(list,i)=>Number.isInteger(i)?list[i]:undefined
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const SLOT=480000,OPEN=240000
const ops=['passage','sail','sailSkip','row','isleTalk','isleQuest','isleDig','isleTrade','isleLight','expStart','expLeave','allyPick','isleWreck','isleDive','isleSalvage','isleSurface','isleDecode']
export const isIsle=op=>ops.includes(op)
export function eventAt(t,R=rules.isles){
 const slot=Math.floor(t/SLOT),into=t-slot*SLOT,n=R.events.length
 if(!n||into>=OPEN)return null
 const cfg=R.events[slot%n]
 return {slot,kind:cfg.kind,cfg,end:slot*SLOT+OPEN,isle:cfg.isles[Math.floor(slot/n)%cfg.isles.length]}
}
export function islesWorld({players,mobs,nodes,messages,stop,save,earn,expeditions,random=Math.random},R=rules.isles){
 const S=()=>R,F=R.save
 // Chão firme: sem as pontes que somem. Bichos e objetos só usam este.
 const solid=R.solid||R.open
 const {room,islands,creatures,giants,ferries,ships,folk,folkAt,quests,treasures,port,trades,dock}=R
 const herd=[],event={slot:-1,ids:[]},salvage=R.salvage||[],dives=new WeakMap()
 // Progresso permanente, somente do servidor; mergulho vive na sessão.
 const journal=p=>{
  const a=p.lostSalvage,seen=Array.isArray(a?.seen)?a.seen:[],found=Array.isArray(a?.found)?a.found:[]
  return {seen:salvage.filter(q=>seen.includes(q.i)).map(q=>q.i),found:salvage.filter(q=>found.includes(q.i)).map(q=>q.i)}
 }
 const ready=p=>p.room===room&&p.hp>0&&!p.down&&!p.out&&!p.match&&!p.aloft&&!p.rowing&&!p.voyage
 function diveAt(p,t){
  const v=dives.get(p)
  if(!v)return null
  if(!ready(p)||t>=v.end||d(p,v.q)>112||(p.flash||0)>v.flash||rules.riding(p)||rules.tame?.riding(p)){dives.delete(p);return null}
  return v
 }
 function wreckAction(p,a,t){
  if(a.op==='isleSurface'){dives.delete(p);return 'Você voltou à superfície.'}
  const q=pick(salvage,a.i),s=journal(p)
  if(!q||!ready(p)||p.level<q.level)return 'Esta exploração exige terra firme e o nível indicado.'
  if(s.found.includes(q.i))return 'Relíquia já recuperada por este herói.'
  if(a.op==='isleWreck'){
   if(d(p,q)>42)return 'Aproxime-se dos destroços.'
   if(!s.seen.includes(q.i)){s.seen.push(q.i);p.lostSalvage=s;save(p)}
   return 'Destroços examinados. Mergulhe na lagoa para buscar '+q.name+'.'
  }
  if(a.op==='isleDive'){
   if(!s.seen.includes(q.i)||d(p,q)>42)return 'Examine os destroços antes do mergulho.'
   if(diveAt(p,t))return 'Você já está mergulhando.'
   if(t-Math.max(p.at||0,p.flash||0)<6000)return 'Aguarde 6 s sem combate.'
   if(rules.riding(p)||rules.tame?.riding(p))return 'Desmonte antes de mergulhar.'
   dives.set(p,{q,end:t+25000,flash:p.flash||0})
   return 'Mergulho iniciado! Caminhe até a relíquia antes de acabar o ar.'
  }
  if(a.op==='isleSalvage'){
   const v=diveAt(p,t)
   if(!v||v.q!==q||d(p,q.cache)>28)return 'Mergulhe nestes destroços e aproxime-se da relíquia antes que o ar acabe.'
   // A marca e as moedas ficam no mesmo save. Um prêmio por herói, não por dia.
   dives.delete(p);s.found.push(q.i);p.lostSalvage=s;p.gold+=q.gold;earn(p,q.xp);save(p)
   return q.name+' recuperado! +'+q.gold+' ouro · +'+q.xp+' XP · '+s.found.length+'/'+salvage.length
  }
 }
 function salvageView(p,t){
  if(!salvage.length)return undefined
  const s=journal(p),v=diveAt(p,t)
  return {...s,active:v?{i:v.q.i,end:v.end}:null}
 }

 function creature(key,x,y,z,extra={}){
  const giant=giants[key],def=giant||creatures[key],tier=z.tier||3
  const m={id:R.tag+'-'+z.i+'-'+(extra.tag??key)+'-'+(extra.n??0),room,isle:z.i,sea:key,giant:!!giant,colossus:!!giant,label:def[0],x,y,home:[x,y],tier:3,elite:!!giant,element:z.element,
   xp:tier*(giant?190:26),gold:tier*(giant?46:6),power:(giant?18:12)+5*tier,reach:giant?60:34,
   strike:giant?{range:150,radius:78,wind:1700,every:5200}:{range:def[4]||50,radius:def[4]?28:32,wind:1000,every:3200+(extra.n||0)*170},
   roam:giant?40:70,speed:giant?2.1:3.5+(extra.n||0)%3*.4,back:giant?rules.respawn.colossus:rules.respawn.sea}
  m.h=m.max=tier*(giant?900:125);if(extra.event!=null)m.event=extra.event
  return m
 }
 for(const z of islands){
  z.fauna.forEach((key,k)=>{
   for(let n=0;n<(salvage.some(q=>q.isle===z.i)?2:4);n++){
    for(let j=0;j<60;j++){
     const a=(n*2+k)*.785+z.seed+j*.31,r=.5+(n+j)%3*.13,x=Math.round(z.x+z.rx*r*Math.cos(a)),y=Math.round(z.y+z.ry*r*Math.sin(a))
     if(!solid(x,y)||R.salvageCoast?.(x,y)||R.strict&&R.near(x,y)!==z||ferries.some(f=>[f.from,f.to].some(q=>Math.hypot(q[0]-x,q[1]-y)<120))||Object.values(S().gates).some(g=>Math.hypot(g.x-x,g.y-y)<130)||R.mouths?.some(g=>Math.hypot(g.exit[0]-x,g.exit[1]-y)<130)||herd.some(m=>Math.hypot(m.x-x,m.y-y)<60))continue
     herd.push(creature(key,x,y,z,{n}));break
    }
   }
  })
  if(z.colossus){const [u,v]=R.lairs[z.colossus]||[0,20];herd.push(creature(z.colossus,z.x+u,z.y+v,z))}
  if(z.i)for(let n=0;n<4;n++){const a=n*1.571+z.seed*2;let k=0,x,y;do{const q=a+k*.17,r=.68-k%4*.08;x=Math.round(z.x+z.rx*r*Math.cos(q));y=Math.round(z.y+z.ry*r*Math.sin(q))}while((!solid(x,y)||R.strict&&R.near(x,y)!==z)&&++k<90);nodes.push({id:R.tag+'-no-'+z.i+'-'+n,isle:z.i,room,x,y,type:[0,1,2,3][(n+z.i)%4],ready:0})}
 }
 // Bandos do ar: vivem no vão entre as ilhas.
 for(const f of R.flocks||[])for(let n=0;n<f.n;n++){const a=n*6.283/f.n+f.i,m=creature(f.key,Math.round(f.x+64*Math.cos(a)),Math.round(f.y+52*Math.sin(a)),islands[f.isle],{n,tag:'ar'+f.i});m.air=true;m.roam=120;herd.push(m)}
 if(R.perch){const q=R.perch,m=creature(q.key,q.x,q.y,{...islands[q.isle],tier:q.tier},{tag:'ar'});m.air=true;m.roam=170;m.speed=3.4;herd.push(m)}
 mobs.push(...herd)
 // ---- Comportamento. Só pensa quem tem jogador por perto.
 let thought=0
 function minds(t){
  if(t-thought<100)return
  const people=[...players.values()].filter(p=>p.room===room&&!p.down&&!p.out)
  if(!people.length&&t-thought<1000)return
  thought=t
  const around=mobs.filter(m=>m.room===room&&m.isle!=null&&!m.way)
  for(const m of around){
   const firm=m.air?R.air:(x,y)=>solid(x,y)&&!R.salvageCoast?.(x,y),reach=p=>!!m.air===!!p.aloft&&!R.salvageCoast?.(p.x,p.y)
   if(m.h<=0){
    if(m.respawn===Infinity&&m.event==null){m.respawn=t+(m.giant?rules.respawn.colossus:rules.respawn.sea);[m.x,m.y]=m.home;m.goal=null;m.prey=null}
    continue
   }
   if(m.root>t||m.blast)continue
   const close=people.filter(p=>d(p,m)<700)
   if(!close.length){if(m.h<m.max&&m.x===m.home[0])m.h=m.max;continue}
   const fromHome=Math.hypot(m.x-m.home[0],m.y-m.home[1]),leash=m.event!=null?900:m.giant?240:280
   let prey=m.prey&&close.find(p=>p.id===m.prey&&!p.rowing&&reach(p)&&d(p,m)<260)
   if(!prey||fromHome>leash){prey=null;m.prey=null}
   if(!prey&&fromHome<leash*.8&&!m.tired){
    prey=close.filter(p=>!p.rowing&&reach(p)&&d(p,m)<(m.event!=null?200:m.giant?190:150)).sort((a,b)=>d(a,m)-d(b,m))[0]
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
   if(firm(x,y)&&!around.some(o=>o!==m&&o.h>0&&o.isle===m.isle&&!!o.air===!!m.air&&Math.hypot(o.x-x,o.y-y)<30&&Math.hypot(o.x-x,o.y-y)<d(o,m))){m.x=Math.round(x*10)/10;m.y=Math.round(y*10)/10}
   else if(m.tired&&n<60)[m.x,m.y]=m.home
   else m.think=0
  }
 }
 // ---- Eventos: a cada 8 minutos, algo acontece durante 4.
 function drive(t){
  const e=eventAt(t,R)
  if(event.slot!==-1&&(!e||e.slot!==event.slot)){
   for(let i=mobs.length-1;i>=0;i--)if(mobs[i].event===event.slot&&mobs[i].room===room)mobs.splice(i,1)
   if(event.cfg.gone&&!event.done)messages.push(event.cfg.gone)
   event.slot=-1
  }
  if(!e)return
  const cfg=e.cfg
  if(event.slot!==e.slot){
   Object.assign(event,e,{done:false,helpers:new Set()})
   const z=islands[e.isle],mark={tag:'evento'+e.slot,event:e.slot},place={...z,tier:cfg.tier,element:cfg.element}
   for(let n=0;n<(cfg.many||0);n++){
    const a=n*6.283/cfg.many+.3;let k=.78,x,y
    do{x=Math.round(z.x+z.rx*k*Math.cos(a));y=Math.round(z.y+z.ry*k*Math.sin(a));k-=.08}while(!solid(x,y)&&k>.2)
    if(solid(x,y)&&Math.hypot(x-dock.x,y-dock.guard)>150)mobs.push(creature(cfg.spawn,x,y,place,{...mark,n}))
   }
   if(cfg.boss)mobs.push(creature(cfg.boss,z.x,z.y+40,place,{...mark,n:99}))
   messages.push(cfg.call(z))
  }
  if(event.done||!cfg.spawn)return
  const crew=mobs.filter(m=>m.event===e.slot&&m.room===room)
  for(const m of crew)if(m.contributors)for(const id of Object.keys(m.contributors))event.helpers.add(id)
  for(const p of players.values())if(p.room===room&&crew.some(m=>!!m.air===!!p.aloft&&(m.h<=0&&d(p,m)<260||m.id===p.target)))event.helpers.add(p.id)
  if(crew.length&&crew.every(m=>m.h<=0)){
   event.done=true;const {gold,xp,rank}=cfg.prize
   for(const p of players.values())if(event.helpers.has(p.id)&&p.room===room){
    p.realmEventPaid??={};if(p.realmEventPaid[R.key]===e.slot)continue
    p.realmEventPaid[R.key]=e.slot;p.gold+=gold;earn(p,xp);drop(p,rank);save(p)
   }
   messages.push(cfg.win+' Quem ajudou recebeu '+gold+' ouro, '+xp+' XP e uma peça.')
  }
 }
 // ---- Navios e botes.
 function land(p){
  const v=p.voyage
  delete p.voyage
  if(!v||v.to==='mar'){p.room=room;[p.x,p.y]=dock.land;p.gx=p.x;p.gy=p.y}
  else{const s=ships[v.ship]||ships[0];p.room=s.room;p.x=p.gx=s.x-4;p.y=p.gy=s.y+18}
  stop(p);save(p)
 }
 // Onde o herói volta a pisar depois de cair.
 function footing(x,y){for(let r=20;r<700;r+=20)for(let i=0;i<16;i++){const u=x+r*Math.cos(i*.393),v=y+r*Math.sin(i*.393);if(solid(u,v)&&solid(u+12,v)&&solid(u-12,v))return [Math.round(u),Math.round(v)]}return [port.x,port.y]}
 function step(p,t){
  diveAt(p,t)
  if(p.rowing){
   const r=p.rowing,k=Math.min(1,(t-r.start)/(r.end-r.start))
   p.x=p.gx=r.x+(r.u-r.x)*k;p.y=p.gy=r.y+(r.v-r.y)*k;p.facing=Math.atan2(.42*(r.u-r.x)+.65*(r.v-r.y),.84*(r.u-r.x)-.54*(r.v-r.y))
   if(k>=1){delete p.rowing;stop(p);save(p)}
   return true
  }
  if(R.living&&p.room===room&&!p.down&&!R.open(p.x,p.y,t)){
   ;[p.x,p.y]=footing(p.x,p.y);stop(p);p.hp=Math.max(1,p.hp-Math.ceil(rules.stats(p).hp*.18));p.flash=t;p.guard=Math.max(p.guard||0,t+1200);p.fallAt=t;save(p);return true
  }
  if(p.room>=S().deck&&p.room<S().deck+ships.length*2&&(!p.voyage||t>=p.voyage.end))land(p)
  return false
 }
 function sail(p,i,t){
  const s=pick(ships,i),home=p.room===room
  if(!s)return 'Destino desconhecido.'
  if(home?d(p,dock)>dock.reach:p.room!==s.room||d(p,s)>62)return 'Fale com a capitania no cais.'
  if(p.level<S().level)return s.captain+': “'+R.refuse+' Volte no nível '+S().level+'.”'
  if(p.target&&t-Math.max(p.at||0,p.flash||0)<6000)return 'Ninguém embarca no meio de uma briga.'
  const work=p.gold<s.price
  // Ninguém fica preso na ilha por falta de moeda.
  if(work&&!home)return 'A passagem custa '+s.price+' moedas.'
  if(!work)p.gold-=s.price
  p.voyage={ship:i,to:home?'porto':'mar',start:t,end:t+S().crossing};p.room=S().deck+i*2+(home?1:0);p.queue=0;p.target=null;p.x=-90;p.y=20;stop(p);save(p)
  return work?R.work+' Bem-vindo ao '+s.name+'.':'Bem-vindo a bordo do '+s.name+'.'
 }
 function row(p,i,t){
  const f=pick(ferries,i)
  if(!f||p.room!==room||p.rowing)return R.row?.lost||'Destino desconhecido.'
  const back=Math.hypot(p.x-f.to[0],p.y-f.to[1])<=42
  if(!back&&Math.hypot(p.x-f.from[0],p.y-f.from[1])>42)return R.row.far
  const [x,y]=back?f.to:f.from,[u,v]=back?f.from:f.to
  p.rowing={x,y,u,v,start:t,end:t+Math.round(Math.hypot(u-x,v-y)*R.row.ms),fly:!!R.row.fly};p.target=null;stop(p)
  return R.row.go(islands[back?f.a:f.b])
 }
 // Reinos a pé: uma passagem liga este lugar ao mundo aberto.
 function pass(p,t){
  const doors=rules.doors(R),inside=p.room===room
  if(!doors.length)return 'Destino desconhecido.'
  const g=doors.find(g=>inside?d(p,{x:g.exit[0],y:g.exit[1]})<=70:p.room===g.room&&d(p,g)<=70)
  if(!g)return 'Aproxime-se da passagem.'
  if(!inside&&R.underwater&&(rules.riding(p)||rules.tame?.riding(p)))return 'Desmonte antes de mergulhar.'
  if(!inside&&p.level<g.level)return R.refuse+' Volte no nível '+g.level+'.'
  if(p.target&&t-Math.max(p.at||0,p.flash||0)<6000)return 'Não dá para atravessar no meio de uma briga.'
  p.queue=0;p.target=null;if(inside){p.room=g.room;[p.x,p.y]=g.back}else{p.room=room;[p.x,p.y]=g.land||dock.land}
  stop(p);save(p);return inside?'De volta: '+(g.outside||g.name)+'.':'Você entrou em: '+(g.isle!=null?islands[g.isle].name:R.name)+'.'
 }
 // ---- Missões.
 const tale=p=>p[F.tale]??={n:0,start:0,talk:[]}
 function count(p){
  const s=tale(p),q=quests[s.n]
  if(!q)return 0
  if(q.talk)return s.talk.length
  if(q.kill)return (p.book?.[q.kill]||0)-s.start
  if(q.digs)return (p[F.digs]||[]).length
  return p.sea?.[q.done]?1:0
 }
 const nearFolk=(p,id,t)=>{const n=folk.find(a=>a.id===id);if(!n||p.room!==room)return null;const at=folkAt(n,t);return d(p,at)<=70?n:null}
 function action(p,a,t){
  if(p.down||p.out||p.match)return 'Agora não dá.'
  if(p.rowing)return 'Aguarde o fim da travessia.'
  if(p.aloft)return 'Pouse antes de interagir com o chão.'
  if(['isleWreck','isleDive','isleSalvage','isleSurface'].includes(a.op))return wreckAction(p,a,t)
  if(a.op==='passage')return pass(p,t)
  if(a.op==='sail')return sail(p,a.i,t)
  if(a.op==='sailSkip'){if(!p.voyage)return;land(p);return 'Você cochilou no porão e acordou no cais.'}
  if(a.op==='row')return row(p,a.i,t)
  if(a.op==='expStart')return expeditions.start(p,a.id,t,a.n)
  if(a.op==='allyPick')return expeditions.ally(p,a.id)
  if(a.op==='expLeave'){if(p.room<S().expedition)return;expeditions.leave(p,'Você saiu da expedição.');return 'De volta: '+R.name+'.'}
  if(a.op==='isleDecode'){
   if(!R.dialect||!nearFolk(p,R.dialect.speaker,t)||p.hp<=0)return 'Aproxime-se da Voz das Pérolas.'
   const s=p.abyssWords??={heard:[],solved:false,attempt:0}
   if(s.solved)return 'A língua da maré já foi decifrada.'
   if(!R.dialect.glyphs.every(g=>s.heard.includes(g)))return 'Aprenda os cinco signos falando com os habitantes.'
   if(t-(s.attempt||0)<5000)return 'Escute o silêncio por cinco segundos.'
   if(!Number.isInteger(a.i)||a.i<0||a.i>=R.dialect.choices.length)return 'Escolha uma leitura válida.'
   s.attempt=t
   if(a.i!==0){save(p);return 'As conchas permanecem fechadas. Compare os signos.'}
   s.solved=true;p.abyssTitle=true;p.gold+=350;earn(p,900);save(p);return 'Intérprete das Marés! +350 ouro · +900 XP'
  }
  if(a.op==='isleTalk'){
   const n=nearFolk(p,a.id,t)
   if(!n)return 'Aproxime-se para conversar.'
   if(R.dialect&&n.clue){const s=p.abyssWords??={heard:[],solved:false,attempt:0};if(!s.heard.includes(n.clue[0])){s.heard.push(n.clue[0]);save(p);return 'Novo signo registrado: '+n.clue[0]}return n.say}
   const s=tale(p)
   if(quests[s.n]?.talk?.includes(n.id)&&!s.talk.includes(n.id)){s.talk.push(n.id);save(p);return n.name+' vai lembrar do seu nome.'}
   return
  }
  if(a.op==='isleQuest'){
   if(!nearFolk(p,R.giver,t))return R.giverHint
   const s=tale(p),q=quests[s.n]
   if(!q)return 'Você já é uma lenda por aqui.'
   if(count(p)<q.goal)return 'Ainda falta: '+q.text
   s.n++;s.start=quests[s.n]?.kill?p.book?.[quests[s.n].kill]||0:0
   p.gold+=q.gold;earn(p,q.xp);if(!quests[s.n])p[F.title]=true
   save(p);return q.title+' · +'+q.gold+' ouro · +'+q.xp+' XP'+(p[F.title]?' · Título '+R.title:'')
  }
  if(a.op==='isleDig'){
   const spot=pick(treasures,a.i)
   if(!spot||p.room!==room||d(p,spot)>34)return R.dig.near
   const found=p[F.digs]??=[]
   if(found.includes(spot.i))return R.dig.again
   found.push(spot.i);const gold=35+islands[spot.isle].tier*12;p.gold+=gold;drop(p,islands[spot.isle].tier);save(p)
   return R.dig.found+' +'+gold+' ouro e uma peça de equipamento.'
  }
  if(a.op==='isleTrade'){
   const e=eventAt(t,R),x=pick(trades,a.i)
   if(!e?.cfg.trade)return 'O mercante não está no porto.'
   if(!x||!nearFolk(p,R.merchant,t))return R.merchantHint
   if(p[F.buy]===e.slot)return 'Uma compra por visita do mercante.'
   if(p.gold<x.price)return 'Ouro insuficiente.'
   p.gold-=x.price;for(const [i,n] of x.give)p.bag[i]+=n;p[F.buy]=e.slot;save(p);return 'Negócio fechado · '+x.name
  }
  if(a.op==='isleLight'){
   const e=eventAt(t,R),list=e?.cfg.lights?R.lightsAt(e.slot):[],light=pick(list,a.i)
   if(!light||p.room!==room||d(p,light)>40)return R.lightText?.near||'Chegue mais perto da lanterna.'
   const mine=p[F.lights]?.slot===e.slot?p[F.lights]:p[F.lights]={slot:e.slot,got:[]}
   if(mine.got.includes(a.i))return R.lightText?.again||'Esta você já soltou.'
   mine.got.push(a.i);const all=mine.got.length===list.length,{gold,xp,rank}=e.cfg.prize
   if(all){p.gold+=gold;earn(p,xp);drop(p,rank)}
   save(p);return all?(R.lightText?.all||'Todas no céu!')+' +'+gold+' ouro · +'+xp+' XP · 1 peça':(R.lightText?.one||'Lanterna solta')+' · '+mine.got.length+'/'+list.length
  }
 }
 function view(p,t){
  const s=p[F.tale]||{n:0,talk:[]},q=quests[s.n],e=eventAt(t,R)
  return {realm:R.index,dialect:R.dialect?{heard:folk.filter(n=>p.abyssWords?.heard?.includes(n.clue?.[0])).map(n=>n.clue),solved:!!p.abyssWords?.solved}:undefined,salvage:salvageView(p,t),voyage:p.voyage||null,rowing:!!p.rowing,tale:{n:s.n,talk:s.talk,count:q?Math.min(q.goal,Math.max(0,count(p))):0},digs:p[F.digs]||[],done:p.sea||{},fell:p.fallAt||0,lights:e&&p[F.lights]?.slot===e.slot?p[F.lights].got:[],last:p.seaLast||null,
   event:e&&{kind:e.kind,isle:e.isle,end:e.end,done:event.slot===e.slot&&event.done},slot:e?.slot,bought:!!e&&p[F.buy]===e.slot,run:expeditions.view(p,t)}
 }
 return {tick(t){minds(t);drive(t);if(!R.index)expeditions.tick(t)},step,action,view,land,herd,
  open(p,x,y){return p.room===room?p.aloft?!!R.air?.(x,y):S().open(x,y):p.room<S().expedition?S().deckOpen(x,y):expeditions.open(p,x,y)},
  // Quem cai acorda no porto do reino.
  wake(p){dives.delete(p);delete p.rowing;delete p.voyage;p.room=room;p.x=port.x;p.y=port.y}}
}
// Todos os reinos de uma vez: cada pedido vai para o reino onde o herói está.
export function realmsWorld(options){
 const worlds=rules.realms.map(R=>islesWorld(options,R)),at=room=>worlds[rules.realm(room)?.index]
 return {worlds,
  tick(t){for(const w of worlds)w.tick(t)},
  step:(p,t)=>at(p.room)?.step(p,t)||false,
  // O embarque diz para qual reino; o resto acontece onde o herói já está.
  action(p,a,t){const w=['sail','passage'].includes(a.op)?worlds[Number.isInteger(a.r)?a.r:0]:at(p.room)||worlds[0];return w?w.action(p,a,t):'Destino desconhecido.'},
  view:(p,t)=>(at(p.room)||worlds[0]).view(p,t),open:(p,x,y)=>!!at(p.room)?.open(p,x,y),wake(p){(at(p.room)||worlds[0]).wake(p)}}
}
