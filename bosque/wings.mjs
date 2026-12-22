// Voo no servidor: decolar, fôlego, anéis de vento, ninhos e pouso. Regras em wings.js.
import './rules.js'
import './wings.js'
const W=rules.wings,S=rules.sky,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),STEP=50
export function wings({save,earn,ground,stop,messages=[]}){
 const mind=new WeakMap(),state=p=>{let m=mind.get(p);if(!m)mind.set(p,m={air:Number.isFinite(p.wings?.air)?p.wings.air:W.full,gust:0,rings:new Map(),last:0});return m}
 const note=(p,text,t)=>{p.wingNote={text,at:t}}
 // Chão firme mais perto. No mundo aberto um maciço tem até 250 passos de raio.
 function footing(p){
  if(ground(p,p.x,p.y))return [p.x,p.y]
  for(let r=12;r<1500;r+=14)for(let i=0;i<20;i++){const x=Math.round(p.x+r*Math.cos(i*.314)),y=Math.round(p.y+r*Math.sin(i*.314));if(ground(p,x,y)&&ground(p,x+9,y)&&ground(p,x-9,y))return [x,y]}
  return p.room===S.room?[S.port.x,S.port.y]:[0,0]
 }
 function land(p,t,kind='pouso'){
  if(!p.aloft)return
  delete p.aloft;const firm=ground(p,p.x,p.y)
  if(!firm){[p.x,p.y]=footing(p)
   // No céu não há chão embaixo: quem cai é pego pelo vento e chega machucado.
   if(p.room===S.room&&!p.down){p.hp=Math.max(1,p.hp-Math.ceil(rules.stats(p).hp*.18));p.flash=t;p.guard=Math.max(p.guard||0,t+1200);p.fallAt=t;kind='queda'}}
  stop(p);p.wings.air=Math.round(state(p).air);save(p)
  if(kind==='fim'||kind==='queda')note(p,kind==='queda'?'Sem ilha embaixo! Uma rajada jogou você na mais próxima.':'O fôlego acabou. Você planou até o chão.',t)
 }
 function rise(p,t){
  const w=W.active(p),m=state(p)
  if(!w)return 'Você ainda não tem asas. Suba pela Coluna de Vento, ao sul do Bosque, no nível '+S.level+'.'
  if(!W.may(p))return rules.zone(p)?'Não se voa em área PvP.':'Aqui não dá para voar.'
  if(p.root>t)return 'Você está preso ao chão.'
  if(!p.room&&!w.rush&&t-Math.max(p.at||0,p.flash||0)<W.wait)return 'Espere a briga esfriar para decolar.'
  if(m.air<W.LOW)return 'Recupere o fôlego no chão antes de voar.'
  p.aloft={k:w.key,at:t,room:p.room||0};p.target=p.auto=null;m.last=t;return w.name+': no ar!'
 }
 function action(p,{op,id},t){
  if(op==='fly')return p.aloft?(land(p,t),undefined):rise(p,t)
  if(op==='wingPick'){
   const w=W.get(id);if(!p.wings||!w)return 'Asa desconhecida.'
   if(!W.owns(p,w))return 'Você ainda não conquistou esta asa.'
   if(p.aloft)return 'Pouse antes de trocar de asa.'
   p.wings.use=w.key;save(p);return w.name+' pronta para voar.'
  }
 }
 // Roda a cada passo do herói, antes do movimento.
 function step(p,t){
  if(!p.wings){if(p.aloft)delete p.aloft;if(p.room===S.room&&!p.down){p.wings={use:'pano',air:W.full,nests:[]};note(p,'Alísia amarra um planador nas suas costas. Shift + Espaço para voar.',t);save(p)}return}
  const m=state(p),w=W.active(p),dt=Math.min(250,Math.max(0,t-(m.last||t)));m.last=t
  if(!p.aloft){
   if(m.air<W.full){m.air=Math.min(W.full,m.air+W.full/(W.rest*1000)*dt*(w.swift||1));if(p.wings.air!==Math.floor(m.air))p.wings.air=Math.floor(m.air)}
   return
  }
  // Mudou de sala: a viagem já escolheu um lugar firme.
  if(p.aloft.room!==(p.room||0)){delete p.aloft;return}
  if(!W.may(p))return land(p,t)
  m.air-=W.full/(w.time*1000)*dt
  if(p.room===S.room)for(const r of S.rings)if(d(p,r)<=W.ring&&t-(m.rings.get(r.i)||0)>2500){m.rings.set(r.i,t);m.air=W.full;m.gust=t+1800;p.gustAt=t}
  if(!p.room)for(const n of W.nests)if(!W.found(p).includes(n.i)&&d(p,n)<=W.nest.range){
   p.wings.nests=[...W.found(p),n.i];p.gold+=W.nest.gold;earn(p,W.nest.xp);m.air=W.full;save(p)
   const all=p.wings.nests.length>=W.nests.length;note(p,all?'O último ninho! As Plumas da Roca são suas.':'Ninho da '+n.name+' · '+p.wings.nests.length+'/'+W.nests.length+' · +'+W.nest.gold+' ouro e +'+W.nest.xp+' XP',t);if(all)messages.push('☁ '+p.name+' visitou os dez ninhos das serras.')
  }
  p.wings.air=Math.max(0,Math.floor(m.air));if(m.air<=0)land(p,t,'fim')
 }
 // Golpe certeiro no ar devolve fôlego: a luta dura enquanto o herói acerta.
 function hit(p,a){if(p.aloft&&a.air){const m=state(p);m.air=Math.min(W.full,m.air+(a.h<=0?30:5))}}
 const speed=(p,t)=>p.aloft?W.active(p).speed*(state(p).gust>t?1.45:1):null
 const checked=new WeakSet()
 function prepare(p){
  if(checked.has(p))return;checked.add(p);delete p.wingNote;delete p.gustAt
  if(p.wings!==undefined){const q=p.wings;if(!q||typeof q!=='object'||Array.isArray(q))delete p.wings;else p.wings={use:W.get(q.use)?q.use:'pano',air:Number.isFinite(q.air)?Math.max(0,Math.min(W.full,Math.floor(q.air))):W.full,nests:[...new Set(W.found(p))].filter(i=>W.nests[i])}}
  // Saiu do jogo no meio do voo: acorda no chão mais perto, sem se machucar.
  if(p.aloft){delete p.aloft;if(!ground(p,p.x,p.y))[p.x,p.y]=footing(p);stop(p)}
 }
 return {action,step,land,hit,speed,prepare,footing}
}
export const isWings=op=>['fly','wingPick'].includes(op)
