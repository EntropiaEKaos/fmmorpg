import {db,owner} from './storage.mjs'
import {premiumBook,premiumKey} from './premium.mjs'
// Explicit allowlist: no arbitrary JSON or code execution in the staff console.
export const controlFields=Object.freeze({
 xpRate:['Experiência global (%)',100,25,250],
 respawnRate:['Tempo de respawn mundial (%)',100,50,300],
 ambientRate:['Clareiras adicionais ativas (%)',100,0,100],
 monsterDamage:['Dano em caça PvE (%)',120,100,200],
 manaRest:['Mana natural/seg na caça',3,0,5],
 lifeRest:['Vida natural/seg em repouso',2,0,4],
 deathXP:['Perda de XP em morte PvE (%)',5,0,10]
})
export const defaults=()=>Object.fromEntries(Object.entries(controlFields).map(([k,v])=>[k,v[1]]))
export function validated(record){
 if(!record||typeof record!=='object'||Array.isArray(record)||Object.keys(record).some(k=>!Object.hasOwn(controlFields,k)))throw Error('Parâmetro desconhecido.')
 const next={}
 for(const [key,[label,,min,max]] of Object.entries(controlFields)){
  const n=record[key];if(!Number.isInteger(n)||n<min||n>max)throw Error(label+': use '+min+' a '+max+'.')
  next[key]=n
 }
 return next
}
const count=table=>db.prepare('SELECT count(*) AS n FROM '+table).get().n
const cleanReason=value=>typeof value==='string'&&value.trim().length>=4&&value.trim().length<=160
const safeInt=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
export function controlCenter(world,players,mobs,ops,role){
 const premium=premiumBook(world.data),dated=t=>new Date(t).toISOString().slice(0,10)
 const config=ops.worldRules??={...defaults()}
 // Restore only recognized settings; old saves were written before this schema.
 const loaded=defaults()
 for(const [key,[,,min,max]] of Object.entries(controlFields))if(safeInt(config[key],min,max))loaded[key]=config[key]
 const buckets=Map.groupBy(mobs.filter(m=>m.ambient),m=>m.atlas??-1)
 const overrides=ops.habitatRules??={}
 for(const [key,value] of Object.entries(overrides))if(!buckets.has(Number(key))||!safeInt(value,0,100))delete overrides[key]
 function applyDensity(rate){
  for(const [region,list] of buckets){
   const limit=Math.round(list.length*(overrides[region]??rate)/100)
   list.sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}))
   for(const [i,m] of list.entries()){
    const disabled=i>=limit
    if(disabled!==!!m.disabled){m.disabled=disabled;m.h=disabled?0:m.max;m.respawn=disabled?Infinity:null;m.blast=null;m.root=0;m.contributors={}}
   }
  }
 }
 ops.worldRules=loaded;Object.assign(rules.adminTuning,loaded);applyDensity(loaded.ambientRate)
 const roster=db.prepare("SELECT h.token,h.data,o.name AS account FROM heroes h LEFT JOIN owners o ON h.token=o.token WHERE lower(json_extract(h.data,'$.name')) LIKE ? ESCAPE '\\' OR lower(coalesce(o.name,'')) LIKE ? ESCAPE '\\' ORDER BY lower(json_extract(h.data,'$.name')),h.token LIMIT 51 OFFSET ?")
 const find=db.prepare("SELECT token,data FROM heroes WHERE json_extract(data,'$.id')=? LIMIT 1")
 const write=db.prepare('UPDATE heroes SET data=? WHERE token=?')
 const safeHero=(token,p,account=owner(token))=>({id:p.id,name:p.name,account:account||null,level:p.level,xp:p.xp,gold:p.gold,job:p.job,room:p.room||0,online:players.has(token)&&Date.now()-(p.last||0)<15000,role:role(account),premium:Math.max(0,premium.until(premiumKey(account,p.id)))})
 function findHero(id){
  if(typeof id!=='string'||id.length>100)throw Error('Personagem inválido.')
  const live=[...players].find(([,p])=>p.id===id)
  if(live)return {token:live[0],p:live[1],live:true}
  const row=find.get(id)
  if(!row)throw Error('Personagem não encontrado.')
  return {token:row.token,p:JSON.parse(row.data),live:false}
 }
 function command(req){
  const {op,id,record,reason}=req
  if(op==='worldConfig'||op==='worldReset'){
   const next=op==='worldReset'?defaults():validated(record)
   if(op==='worldReset')for(const key of Object.keys(overrides))delete overrides[key]
   ops.worldRules=next;Object.assign(rules.adminTuning,next);applyDensity(next.ambientRate)
   return Object.entries(next).map(([k,v])=>k+'='+v).join(' · ')
  }
  if(op==='habitatConfig'){
   if(!Number.isInteger(req.region)||!buckets.has(req.region)||req.rate!==null&&!safeInt(req.rate,0,100)||!cleanReason(reason))throw Error('Confira a região, percentual e motivo.')
   if(req.rate===null)delete overrides[req.region];else overrides[req.region]=req.rate
   applyDensity(ops.worldRules.ambientRate)
   return (req.region===-1?'Bosque de Éldor':rules.provinces[req.region]?.name||req.region)+' · '+(req.rate===null?'Regra global':req.rate+'%')+' · '+reason.trim()
  }
  if(op==='heroAdjust'){
   if(!cleanReason(reason))throw Error('Informe o motivo (4 a 160 caracteres).')
   const {token,p,live}=findHero(id)
   if(role(owner(token)))throw Error('Contas da equipe não podem receber ajustes por este painel.')
   const {kind,amount,item}=req
   if(kind==='gold'){
    if(!safeInt(amount,-100000,100000)||amount===0||!safeInt(p.gold+amount,0,Number.MAX_SAFE_INTEGER))throw Error('Ouro inválido ou saldo insuficiente.')
    p.gold+=amount
   }else if(kind==='material'){
    if(!safeInt(item,0,rules.items.length-1)||[11,12,13,17,18,19].includes(item)||!safeInt(amount,-1000,1000)||amount===0||!safeInt((p.bag[item]||0)+amount,0,Number.MAX_SAFE_INTEGER))throw Error('Material inválido ou quantidade insuficiente. Equipamentos são gerenciados no Editor.')
    p.bag[item]=(p.bag[item]||0)+amount
   }else if(kind==='xp'){
    if(!safeInt(amount,1,100000))throw Error('XP deve estar entre 1 e 100.000.')
    rules.progression.gain(p,amount)
   }else throw Error('Ajuste desconhecido.')
   if(!live)write.run(JSON.stringify(p),token)
   return p.name+' · '+kind+(kind==='material'?' '+rules.items[item]:'')+' '+(amount>0?'+':'')+amount+' · '+reason.trim()
  }
  // Dias de premium: por conta, com motivo e histórico. Não há pagamento.
  if(op==='premiumGrant'){
   if(!cleanReason(reason))throw Error('Informe o motivo (4 a 160 caracteres).')
   const {token,p}=findHero(id),account=owner(token),until=premium.grant(premiumKey(account,p.id),req.days,reason.trim(),Date.now())
   return (account||p.name)+' · '+(req.days>0?'+':'')+req.days+' dias · até '+dated(until)+' · '+reason.trim()
  }
  if(op==='premiumAll'){
   if(!cleanReason(reason)||!safeInt(req.days,1,90))throw Error('Use de 1 a 90 dias e informe o motivo.')
   const names=db.prepare('SELECT name FROM accounts').all();for(const {name} of names)premium.grant(name,req.days,reason.trim(),Date.now())
   return names.length+' contas · +'+req.days+' dias · '+reason.trim()
  }
  if(op==='guildGate'){
   const g=world.data.guilds.find(g=>g.name===id)
   if(!g||typeof req.closed!=='boolean'||!cleanReason(reason))throw Error('Confira a guilda, o estado e o motivo.')
   g.closed=req.closed
   return g.name+' · '+(g.closed?'Fechada':'Aberta')+' · '+reason.trim()
  }
  if(op==='marketCancel'){
   if(!cleanReason(reason))throw Error('Informe o motivo do cancelamento.')
   const name=world.market.staffCancel(id,Date.now())
   return name+' · '+reason.trim()
  }
  throw Error('Comando de administração desconhecido.')
 }
 function view(){
  const regions=new Map()
  for(const m of mobs){
   if(m.match||m.raid||m.runBoss||m.ward||m.event!=null)continue
   const id=m.room||0,key=id+':'+(m.isle??m.atlas??'')
   const region=m.isle??m.atlas??null
   const name=m.isle!=null?(rules.realm(id)?.islands?.[region]?.name||'Região '+(region+1)):m.atlas!=null?(rules.provinces[region]?.name||'Província '+(region+1)):id===0?'Bosque de Éldor':rules.capital?.(id)?.name||rules.realm?.(id)?.name||'Sala '+id
   const r=regions.get(key)??{room:id,region,name,total:0,alive:0,elite:0,ambient:0,habitat:id===0?(region??-1):null,override:id===0?overrides[region??-1]??null:null}
   r.total++;if(m.ambient)r.ambient++;if(m.h>0&&!m.disabled)r.alive++;if(m.elite||m.name)r.elite++;regions.set(key,r)
  }
  const d=world.data
  return {config:ops.worldRules,fields:controlFields,metrics:{accounts:count('accounts'),heroes:count('heroes'),online:[...players.values()].filter(p=>Date.now()-(p.last||0)<15000).length,guilds:d.guilds.length,listings:d.orders.length,creatures:[...regions.values()].reduce((sum,r)=>sum+r.total,0)},regions:[...regions.values()].sort((a,b)=>a.room-b.room||(a.region??-1)-(b.region??-1)),
   guilds:d.guilds.map(g=>({name:g.name,members:g.members.length,leader:g.names?.[g.members[0]]||null,closed:!!g.closed})),
   orders:d.orders.map(o=>({id:o.id,name:o.name,item:rules.items[o.item]||'Item',qty:o.qty,price:o.price,bid:o.bid?.amount||0,ends:o.ends||null})),
   materials:rules.items.map((label,id)=>({id,label})).filter(o=>![11,12,13,17,18,19].includes(o.id)),
   classes:rules.classes.map(c=>c[0])}
 }
 function map(req){
  const {room,region}=req
  if(!safeInt(room,0,100000)||region!==null&&!safeInt(region,0,100000))throw Error('Região inválida.')
  const points=mobs.filter(m=>(m.room||0)===room&&(m.isle??m.atlas??null)===region&&!m.match&&!m.raid&&!m.runBoss&&!m.ward&&m.event==null).slice(0,500).map(m=>({x:m.x,y:m.y,type:m.disabled?'off':m.ambient?'ambient':m.elite||m.name?'elite':'common',alive:m.h>0&&!m.disabled}))
  return {room,region,points}
 }
 function search(req){
  const q=typeof req.query==='string'?req.query.trim().toLowerCase().slice(0,60):''
  const page=safeInt(req.page,0,100000)?req.page:0
  const pattern='%'+q.replace(/[\\%_]/g,'\\$&')+'%'
  const rows=roster.all(pattern,pattern,page*50)
  return {query:q,page,more:rows.length>50,rows:rows.slice(0,50).map(row=>safeHero(row.token,players.get(row.token)||JSON.parse(row.data),row.account))}
 }
 return {command,view,search,map,findHero}
}
