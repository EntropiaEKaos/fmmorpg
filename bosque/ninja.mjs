// Ninja: all control, seals and corpses are transient server-owned state.
const seals=new WeakMap(),fallen=new WeakMap(),companions=new WeakMap()
export const ninjaField=p=>p.job===12&&!p.room&&!p.match&&!p.down&&!p.out&&!p.rowing&&!p.aloft&&!rules.zone(p)&&!rules.villageAt?.(p)&&!rules.riding(p)&&!rules.tame?.riding(p)
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const eligibleNinjaMob=m=>!!(m?.tier&&!m.room&&!m.match&&!m.name&&!m.elite&&!m.rare&&!m.held&&!m.cub&&!m.scripted&&!m.design&&!m.boss&&!m.raid&&!m.ward&&!m.eco&&!m.caravan&&!m.fort&&!m.siege&&!m.hourly&&!m.mimic&&!m.cooperative&&!m.runBoss&&!m.air&&!m.colossus&&!m.disabled&&!m.dummy&&!m.shield)
export const heldNinjaMob=(m,t)=>m.ninjaHeldUntil>t
export function rememberNinjaKill(p,m,t){if(ninjaField(p)&&eligibleNinjaMob(m))fallen.set(p,{x:m.x,y:m.y,t,id:m.id})}
const clear=(p,t)=>{
 const c=companions.get(p)
 if(c?.source&&c.source.ninjaHeldUntil===c.until){delete c.source.ninjaHeldUntil;if(c.source.root===c.until)c.source.root=t}
 if(p.summon?.ninja)p.summon=null
 companions.delete(p)
}
export function releaseNinja(p,t){clear(p,t);seals.delete(p);delete p.ninjaSeal;fallen.delete(p)}
function safe(p,x,y,open){
 if(!Number.isFinite(x)||!Number.isFinite(y)||d(p,{x,y})>150)return false
 const n=Math.max(1,Math.ceil(d(p,{x,y})/4))
 for(let i=1;i<=n;i++){const u=p.x+(x-p.x)*i/n,v=p.y+(y-p.y)*i/n;if(!open(p,u,v)||rules.zone({...p,x:u,y:v})||rules.villageAt?.({...p,x:u,y:v}))return false}
 return true
}
export function castNinja(p,i,s,t,{mobs,open,stop}){
 if(!ninjaField(p))return 'Selos do Ninja só funcionam a pé, na caça aberta PvE.'
 if(p.root>t)return 'Imobilização impede os selos.'
 if(i===2){
  const m=mobs.find(m=>m.id===p.target&&eligibleNinjaMob(m)&&m.h>0&&!heldNinjaMob(m,t)&&d(p,m)<=150)
  if(!m)return 'Selecione uma criatura comum a até 150 passos.'
  const n=d(p,m)
  if(n<=40)return 'O alvo já está próximo.'
  const x=m.x+(p.x-m.x)*36/n,y=m.y+(p.y-m.y)*36/n
  if(!safe(p,x,y,open))return 'O caminho do selo está bloqueado.'
  const seal={x:p.x,y:p.y,until:t+8000};seals.set(p,seal);p.ninjaSeal=seal;Object.assign(p,{x,y})
 }else if(i===3){
  const a=seals.get(p)
  if(!a||a.until<=t)return 'Não há selo de retorno ativo.'
  if(!safe(p,a.x,a.y,open))return 'Selo distante ou caminho bloqueado.'
  Object.assign(p,{x:a.x,y:a.y});seals.delete(p);delete p.ninjaSeal
 }else if(i===4||i===5){
  if(companions.has(p)&&p.summon?.ninja&&p.summon.until>t)return 'Já existe um aliado ativo.'
  let source
  if(i===4){
   const a=fallen.get(p)
   if(!a||t-a.t>12000||d(p,a)>100)return 'Abata uma criatura comum próxima nos últimos 12 s.'
   fallen.delete(p)
  }else{
   source=mobs.find(m=>m.id===p.target&&eligibleNinjaMob(m)&&m.h>0&&m.h<=m.max*.4&&d(p,m)<=100&&!heldNinjaMob(m,t))
   if(!source)return 'Selecione uma criatura comum com até 40% PV, a 100 passos.'
  }
  clear(p,t);const until=t+12000
  if(source){source.ninjaHeldUntil=until;source.root=Math.max(source.root||0,until);source.blast=null}
  companions.set(p,{until,source})
  p.summon={ninja:i===4?'echo':'dominated',until,next:t+500,interval:s.interval,damage:s.damage,leechPct:0}
 }else return 'Selo inválido.'
 p.lock=t+300;p.mp-=s.cost;p.cool[i]=t+s.cd;p.rite={i,t,x:p.x,y:p.y};stop(p)
}
export function tickNinja(p,t){
 if(p.job!==12)return
 const c=companions.get(p)
 if(!ninjaField(p)){releaseNinja(p,t);return}
 if(!c||!p.summon?.ninja||c.until<=t||c.source&&(c.source.h<=0||d(p,c.source)>220)){clear(p,t)}
 const a=seals.get(p);if(!a||a.until<=t){seals.delete(p);delete p.ninjaSeal}
}
