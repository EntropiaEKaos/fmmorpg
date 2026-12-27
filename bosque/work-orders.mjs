import {randomUUID} from 'node:crypto'
const day=86400000,hold=15*60000,maxOrders=100,maxPerHero=5,maxQty=20,maxReward=999999,minLevel=5,rareGrade=3
const isInt=(n,max)=>Number.isSafeInteger(n)&&n>=1&&n<=max
const count=v=>Number.isSafeInteger(v)&&v>=0?v:0
const ops=new Set(['workPost','workPostContract','workAccept','workAbandon','workFulfill','workCancel'])
export const isWorkOrder=op=>ops.has(op)
const ranks=[[0,'Aprendiz das Ordens'],[10,'Artífice Credenciado'],[35,'Mestre das Ordens'],[80,'Artífice Eminente']]
const title=points=>ranks.filter(([n])=>points>=n).at(-1)[1]
const dayOf=t=>Math.floor(t/day),professional=o=>o.kind==='part'||o.kind==='piece'
export function workOrders(data,rules,craft,{account=()=>null,lookup=()=>null}={}){
 const board=data.workBoard??={list:[],deliveries:{}},renown=board.renown??={}
 let leaders=null
 const catalog=new Map(rules.recipes.flatMap((recipe,i)=>[11,12,13].includes(recipe[0])?[]:[[recipe[0],i]])),M=rules.masters
 // Old recipes, deliveries and reservations survive unchanged. New orders hold the customer's exact ingredients separately.
 const spec=(kind,key,qty,set)=>{
  if(!M||!['part','piece'].includes(kind)||typeof key!=='string')return null
  if(kind==='part'){
   const j=M.jobs.find(j=>j.part===key);if(!j||!isInt(qty,10))return null
   return {j,name:M.goods[key].name,grade:1,inputs:j.raw.map(r=>r.good?{type:'good',key:r.good,n:r.n*qty}:r.stock!=null?{type:'stock',key:r.stock,n:r.n*qty}:{type:'bag',key:r.bag,n:r.n*qty})}
  }
  const j=M.jobs.find(j=>j.works.some(w=>w.key===key&&!w.good))
  if(!j||qty!==1||!Number.isInteger(set)||!rules.sets[set])return null
  const w=j.works.find(w=>w.key===key)
  return {j,w,name:w.name+' de '+rules.sets[set],grade:rareGrade,inputs:Object.entries(w.needs).map(([key,n])=>({type:'good',key,n}))}
 }
 const actor=p=>account(p)||null,ownerAccount=o=>o.ownerAccount||lookup(o.owner)||null
 const isMine=(p,o,history=true)=>o.owner===p.id||Boolean(actor(p)&&(o.ownerAccount||(history?lookup(o.owner):null))===actor(p))
 const sameCrafter=(p,o)=>o.crafter===p.id
 const reserved=(o,t)=>Boolean(o.crafter&&o.holdUntil>t)
 const ensure=p=>p.master??={job:null,xp:{},goods:{},fame:0,day:0,bought:0,drink:0}
 const stock=(p,r)=>r.type==='good'?M.stock(p,r.key):count((r.type==='stock'?p.stock:p.bag)?.[r.key])
 function take(p,r){
  if(r.type==='good'){const g=ensure(p).goods;g[r.key]=stock(p,r)-r.n;if(!g[r.key])delete g[r.key]}
  else (r.type==='stock'?p.stock:p.bag)[r.key]-=r.n
 }
 function profile(key,t,create=false){
  let r=key&&Object.hasOwn(renown,key)?renown[key]:null
  if(!r){r={points:0,day:dayOf(t),peers:[],rareDone:0,rareReceived:0};if(key&&create)Object.defineProperty(renown,key,{value:r,writable:true,enumerable:true,configurable:true})}
  if(r.day!==dayOf(t)){if(!create)return {...r,day:dayOf(t),peers:[],rareDone:0,rareReceived:0};Object.assign(r,{day:dayOf(t),peers:[],rareDone:0,rareReceived:0})}
  return r
 }
 function credit(key,peer,rare,t,p,job){
  if(!key||!peer||key===peer)return 0
  const r=profile(key,t,true);if(r.peers.includes(peer)||r.peers.length>=3)return 0
  r.peers.push(peer);const n=Math.min(rare?4:2,200-r.points);r.points+=n;r.name=p.name;r.job=job;leaders=null;return n
 }
 function parcel(id){const d=board.deliveries[id]??={gold:0,items:{}};d.items??={};d.goods??={};d.stock??={};d.pieces??=[];return d}
 function deliver(id,gold=0,item=null,qty=0){const d=parcel(id);d.gold+=gold;if(item!==null)d.items[item]=(d.items[item]||0)+qty}
 function deposit(id,r){const d=parcel(id),bag=r.type==='good'?d.goods:r.type==='stock'?d.stock:d.items;bag[r.key]=(bag[r.key]||0)+r.n}
 function remove(o){board.list.splice(board.list.indexOf(o),1)}
 function release(o){delete o.crafter;delete o.crafterAccount;delete o.holdUntil}
 function refund(o){deliver(o.owner,o.reward);if(professional(o))for(const r of o.escrow)deposit(o.owner,r);remove(o)}
 function expire(t){let changed=false;for(const o of [...board.list]){if(o.ends<=t){refund(o);changed=true}else if(o.crafter&&!reserved(o,t)){release(o);changed=true}}return changed}
 function collect(p){
  if(!board.deliveries[p.id])return null
  const d=parcel(p.id),report=[]
  if(d.gold){p.gold+=d.gold;report.push('+'+d.gold+' ouro');d.gold=0}
  for(const [item,qty] of Object.entries(d.items)){p.bag[item]=(p.bag[item]||0)+qty;report.push('+'+qty+' '+rules.items[item]);delete d.items[item]}
  if(Array.isArray(p.stock))for(const [key,qty] of Object.entries(d.stock)){p.stock[key]=(p.stock[key]||0)+qty;report.push('+'+qty+' Madeira');delete d.stock[key]}
  for(const [key,n] of Object.entries(d.goods)){
   const qty=Math.min(n,Math.max(0,M.most-M.stock(p,key)))
   if(qty){ensure(p).goods[key]=M.stock(p,key)+qty;d.goods[key]-=qty;report.push('+'+qty+' '+M.goods[key].name)}
   if(!d.goods[key])delete d.goods[key]
  }
  while(d.pieces.length&&p.pack?.length<36){const piece=d.pieces.shift();p.pack.push(piece);report.push(piece.name)}
  if(!d.gold&&!Object.keys(d.items).length&&!Object.keys(d.stock).length&&!Object.keys(d.goods).length&&!d.pieces.length)delete board.deliveries[p.id]
  return report.length?'Mural de Encomendas · '+report.join(' · '):null
 }
 function pending(p){const d=board.deliveries[p.id];return d?{gold:d.gold,goods:Object.entries(d.goods||{}).map(([key,n])=>({name:M.goods[key]?.name||key,n})),pieces:d.pieces?.length||0}:null}
 function workNeeded(p,recipe,qty){
  const [item,base,ingredients,level]=rules.recipes[recipe]
  const crafts=Math.ceil(qty/rules.yield(p,item,base)),cost=Object.entries(ingredients).map(([id,n])=>[Number(id),n*crafts])
  return {crafts,cost,level,enough:cost.every(([id,n])=>p.bag[id]>=n)&&rules.craftLevel(p)>=level}
 }
 function eligible(p,o,t){
  const key=actor(p),s=spec(o.kind,o.product,o.qty,o.set)
  if(!key||p.level<minLevel)return 'Entre na conta e alcance o nível '+minLevel+' para trabalhar nas Ordens de Ofício.'
  if(!s)return 'Receita de ofício indisponível.'
  if(M.job(p)?.key!==s.j.key)return 'Esta encomenda exige a profissão '+s.j.name+'.'
  if(M.grade(p)<s.grade)return 'Esta obra rara exige o grau '+M.names[s.grade-1]+' em '+s.j.name+'.'
  if(o.kind==='piece'&&(profile(key,t).rareDone||profile(ownerAccount(o),t).rareReceived))return 'Limite de uma obra rara por conta ao dia (UTC).'
  return null
 }
 function handle(p,a,t){
  if(p.down||p.out||p.match||rules.evolution?.pvp(p))return 'Trabalhe fora de combate PvP e partidas.'
  if(a.op==='workPost'||a.op==='workPostContract'){
   const key=actor(p),open=board.list.filter(o=>o.ends>t)
   if(open.length>=maxOrders||open.filter(o=>isMine(p,o)).length>=maxPerHero)return 'Limite do mural ou de encomendas próprias atingido.'
   if(!isInt(a.reward,maxReward))return 'Confira item, quantidade e recompensa.'
   if(a.op==='workPost'){
    if(!catalog.has(a.item)||!isInt(a.qty,maxQty))return 'Confira item, quantidade (1–20) e recompensa.'
    if(p.gold<a.reward)return 'Ouro insuficiente para reservar esta recompensa.'
    p.gold-=a.reward;board.list.push({id:randomUUID(),item:a.item,qty:a.qty,reward:a.reward,owner:p.id,name:p.name,ends:t+day,...(key?{ownerAccount:key}:{})})
    return 'Encomenda publicada. A recompensa ficou reservada.'
   }
   if(!key||p.level<minLevel)return 'Entre na conta e alcance o nível '+minLevel+' para publicar uma Ordem de Ofício.'
   const s=spec(a.kind,a.product,a.qty,a.set)
   if(!s||a.reward<(a.kind==='piece'?50:5))return 'Confira produto, quantidade, conjunto e recompensa mínima.'
   const d=pending(p);if(d&&(d.pieces||d.goods.length))return 'Retire os materiais e as peças guardadas antes de publicar outra ordem.'
   if(a.kind==='piece'&&(profile(key,t).rareReceived||open.some(o=>o.kind==='piece'&&isMine(p,o))))return 'Uma encomenda rara por vez e uma recebida por conta ao dia (UTC).'
   if(p.gold<a.reward)return 'Ouro insuficiente para reservar esta recompensa.'
   if(s.inputs.some(r=>stock(p,r)<r.n))return 'Faltam materiais para depositar em garantia.'
   for(const r of s.inputs)take(p,r)
   p.gold-=a.reward;board.list.push({id:randomUUID(),kind:a.kind,product:a.product,...(a.kind==='piece'?{set:a.set}:{}),qty:a.qty,reward:a.reward,owner:p.id,ownerAccount:key,name:p.name,ends:t+day,escrow:s.inputs})
   return 'Ordem publicada. Ouro e materiais ficaram reservados.'
  }
  const o=board.list.find(o=>o.id===a.id&&o.ends>t)
  if(!o)return 'Esta encomenda foi encerrada.'
  const busy=reserved(o,t),mine=isMine(p,o),key=actor(p)
  if(a.op==='workCancel'){
   if(o.owner!==p.id||busy)return 'Só o autor pode retirar uma encomenda não reservada.'
   if(professional(o)){refund(o);return 'Ordem cancelada. '+(collect(p)||'Ouro e materiais guardados no Mural.')}
   p.gold+=o.reward;remove(o);return 'Encomenda cancelada. O ouro voltou à carteira.'
  }
  if(mine)return 'Você não pode produzir a própria encomenda, inclusive de outro herói da mesma conta.'
  if(a.op==='workAccept'){
   if(busy)return 'Esta encomenda já está reservada.'
   if(board.list.some(row=>row.ends>t&&reserved(row,t)&&(row.crafter===p.id||key&&(row.crafterAccount||lookup(row.crafter))===key)))return 'Conclua ou solte a encomenda que você já aceitou.'
   if(professional(o)){const blocked=eligible(p,o,t);if(blocked)return blocked}
   else{const need=workNeeded(p,catalog.get(o.item),o.qty);if(rules.craftLevel(p)<need.level)return 'Esta receita exige nível '+need.level+' de ofício.'}
   o.crafter=p.id;if(key)o.crafterAccount=key;o.holdUntil=Math.min(o.ends,t+hold)
   return 'Encomenda aceita. Você tem até 15 min para produzir e entregar.'
  }
  if(!busy||!sameCrafter(p,o))return 'Aceite a encomenda antes de entregar ou soltar.'
  if(a.op==='workAbandon'){release(o);return 'Encomenda solta. Outro artesão já pode aceitar.'}
  if(a.op==='workFulfill'){
   if(professional(o)){
    const blocked=eligible(p,o,t);if(blocked)return blocked
    const s=spec(o.kind,o.product,o.qty,o.set),g=M.grade(p),m=ensure(p)
    // Terms and output are calculated from the server's catalog. The escrow is consumed once.
    if(o.kind==='part')deposit(o.owner,{type:'good',key:o.product,n:o.qty})
    else{
     const q=M.quality(g);parcel(o.owner).pieces.push({id:randomUUID(),slot:s.w.slot,rank:q.rank,set:o.set,kind:s.w.kind??0,plus:q.plus,affix:0,roll:q.roll,sockets:[],name:s.name,by:p.name,byId:p.id})
     profile(key,t,true).rareDone=1;profile(ownerAccount(o),t,true).rareReceived=1
    }
    const xp=o.kind==='piece'?M.workXp:M.partXp*o.qty
    m.xp[s.j.key]=M.xp(p)+xp;p.crafts+=o.qty
    const gain=credit(key,ownerAccount(o),o.kind==='piece',t,p,s.j.name)
    p.gold+=o.reward;remove(o);return 'Ordem entregue. +'+o.reward+' ouro · +'+xp+' XP de ofício'+(gain?' · +'+gain+' reputação.':' · reputação diária já creditada para esta parceria ou limite.')
   }
   const recipe=catalog.get(o.item),need=workNeeded(p,recipe,o.qty)
   if(!need.enough)return 'Faltam materiais ou nível de ofício. Confira a receita.'
   for(let i=0;i<need.crafts;i++)craft(p,recipe)
   p.bag[o.item]-=o.qty;const stats=rules.stats(p);p.hp=Math.min(p.hp,stats.hp);p.mp=Math.min(p.mp,stats.mp)
   p.gold+=o.reward;deliver(o.owner,0,o.item,o.qty);remove(o);return 'Encomenda entregue. Você recebeu '+o.reward+' ouro.'
  }
  return 'Operação indisponível.'
 }
 function view(p,t){
  return board.list.filter(o=>o.ends>t).map(o=>{
   const busy=reserved(o,t),mine=isMine(p,o,false),accepted=busy&&sameCrafter(p,o)
   const common={id:o.id,qty:o.qty,reward:o.reward,name:o.name,ends:o.ends,mine,canCancel:o.owner===p.id,accountOwn:mine&&o.owner!==p.id,busy,accepted,holdUntil:busy?o.holdUntil:null}
   if(!professional(o))return {...common,item:o.item,...workNeeded(p,catalog.get(o.item),o.qty)}
   const s=spec(o.kind,o.product,o.qty,o.set),why=eligible(p,o,t)
   return {...common,kind:o.kind,product:o.product,set:o.set,productName:s.name,job:s.j.name,grade:M.names[s.grade-1],inputs:o.escrow,eligible:!why,why,ownerTitle:title(profile(o.ownerAccount,t).points)}
  })
 }
 function summary(p,t){
  const key=actor(p),r=profile(key,t),j=M.job(p),g=j?M.grade(p):null
  return {account:!!key,level:minLevel,job:j?.name||null,grade:g?M.names[g-1]:null,xp:j?M.xp(p):0,next:g?M.steps[g]??null:null,points:r.points,title:title(r.points),nextTitle:ranks.find(([n])=>n>r.points)?.[0]??null,credited:r.peers.length,rareDone:!!r.rareDone,rareReceived:!!r.rareReceived,pending:pending(p),leaders:leaders??=Object.values(renown).filter(r=>r.points&&typeof r.name==='string').sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name)).slice(0,5).map(r=>({name:r.name,job:r.job,points:r.points,title:title(r.points)}))}
 }
 return {expire,collect,handle,view,summary}
}
