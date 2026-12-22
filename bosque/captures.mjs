// Captura de golpes de chefe no servidor. Estado de combate fica só na memória; recarga e coleção vão no herói.
import './rules.js'
import './captures.js'
const C=rules.captures,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pvp=p=>rules.evolution.pvp(p),live=new WeakMap()
const state=p=>{let s=live.get(p);if(!s)live.set(p,s={boost:0,until:0,charges:0,guard:0,shell:0});return s}
export function strikeBoost(p,damage,t){
 const s=live.get(p);if(!s||damage<=0||pvp(p))return damage
 let k=1;if(s.until>t)k+=s.boost/100
 if(s.charges>0&&s.sharpUntil>t&&!s.busy){s.charges--;k+=s.sharp/100}
 return k===1?damage:Math.round(damage*k)
}
export function strikeGuard(p,damage,t){const s=live.get(p);return s&&s.shell>t&&damage>0&&!pvp(p)?Math.max(1,Math.round(damage*(1-s.guard/100))):damage}
export function captures({players,act,save}){
 const hits=new WeakMap()
 const note=(p,text,t)=>{p.strikeNote={text,at:t}}
 function hit(p,m,t){if(!m.colossus&&!m.giant)return;let h=hits.get(m);if(!h)hits.set(m,h=new Map());h.set(p.id,t)}
 // A essência fica no ar para quem participou da luta e continua por perto.
 function offer(p,m,t){
  const q=C.of(m);if(!q||p.down||p.out||pvp(p))return
  if(C.taken(p).includes(q.boss))return
  p.essence={...q,until:t+C.window};note(p,'A essência de '+q.name+' está no ar. Capture '+C.get(q.key).name+'!',t)
 }
 function killed(m,t){const h=hits.get(m);if(!h)return;hits.delete(m);for(const p of players.values())if(t-(h.get(p.id)||0)<60000&&h.has(p.id)&&rules.sameSpace(p,m)&&d(p,m)<520)offer(p,m,t)}
 function use(p,t){
  const q=C.equipped(p);if(!q)return 'Capture um golpe de chefe e escolha em Jornada (I) → Golpes.'
  if(p.down||p.out)return
  if(pvp(p))return 'Golpes de chefe não funcionam em área PvP.'
  if((p.strikeAt||0)>t)return q.name+' volta em '+Math.ceil((p.strikeAt-t)/1000)+' s.'
  const s=state(p),force=C.force(p,q.key),max=rules.stats(p)
  if(q.power){
   let at=p;if(q.at==='alvo'){at=q.at==='alvo'&&find(p);if(!at)return 'Escolha um alvo a até 195 passos.'}
   s.busy=true;let text;try{text=act(p,13,{grimoire:true,shape:1,x:at.x,y:at.y,u:at.x,v:at.y,radius:q.radius,damage:Math.round(max.atk*q.power/100*force),element:q.element,rootMs:q.rootMs||0,rootPvpMs:0,cost:0,cd:0})}finally{s.busy=false}
   if(text)return text
   p.strikeFx={key:q.key,at:t,x:at.x,y:at.y}
  }else p.strikeFx={key:q.key,at:t,x:p.x,y:p.y}
  const team=q.group?[...players.values()].filter(a=>!a.down&&!a.out&&(a===p||p.squad&&a.squad===p.squad)&&rules.sameSpace(p,a)&&(!rules.wings||rules.wings.reach(p,a))&&d(a,p)<=q.radius):[p]
  for(const a of team){
   const m=rules.stats(a),z=state(a)
   if(q.heal){a.hp=Math.min(m.hp,a.hp+Math.ceil(m.hp*q.heal/100*force));a.blessed=t}
   if(q.boost&&!q.charges){z.boost=Math.round(q.boost*force);z.until=t+q.ms;a.blessed=t}
  }
  if(q.mana)p.mp=Math.min(max.mp,p.mp+Math.ceil(max.mp*q.mana/100*force))
  if(q.guard){s.guard=Math.min(55,Math.round(q.guard*force));s.shell=t+q.ms;p.blessed=t}
  if(q.charges){s.charges=q.charges;s.sharp=Math.round(q.boost*force);s.sharpUntil=t+q.ms}
  p.strikeAt=t+C.cooldown;save(p);return q.name+'!'
 }
 let find=()=>null
 function action(p,{op,id},t){
  if(op==='strikeUse')return use(p,t)
  if(op==='strikeTake'){
   const e=p.essence;if(!e||e.until<t){delete p.essence;return 'Não há essência por perto.'}
   if(p.bag[2]<C.cost)return 'Capturar pede '+C.cost+' essências.'
   const q=C.get(e.key),was=C.rank(p,q.key);p.bag[2]-=C.cost;p.essences=[...C.taken(p),e.boss];delete p.essence
   const now=C.rank(p,q.key);if(!C.equipped(p))p.strike=q.key;save(p)
   return was?now>was?q.name+' subiu para o grau '+now+'.':'Essência de '+e.name+' guardada na coleção.':'Você aprendeu '+q.name+'!'
  }
  if(op==='strikePick'){
   const q=C.get(id);if(!q||!C.rank(p,q.key))return 'Você ainda não capturou este golpe.'
   if((p.strikeAt||0)>t)return 'Espere a recarga para trocar.'
   p.strike=q.key;save(p);return q.name+' pronto para usar.'
  }
 }
 const checked=new WeakSet()
 function prepare(p){
  if(checked.has(p))return;checked.add(p);delete p.essence;delete p.strikeFx;if(!Number.isFinite(p.strikeAt))delete p.strikeAt
  if(p.essences!==undefined){const all=new Set(C.list.flatMap(q=>C.bosses(q.key).map(b=>b.boss)));p.essences=[...new Set(C.taken(p))].filter(b=>all.has(b))}
 }
 return {hit,killed,offer,action,prepare,target:f=>find=f}
}
export const isCapture=op=>['strikeUse','strikeTake','strikePick'].includes(op)
