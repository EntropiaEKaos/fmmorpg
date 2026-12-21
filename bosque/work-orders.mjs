import {randomUUID} from 'node:crypto'

const day=86400000
const hold=15*60000
const maxOrders=100
const maxPerHero=5
const maxQty=20
const maxReward=999999
const isInt=(n,max)=>Number.isSafeInteger(n)&&n>=1&&n<=max
const ops=new Set(['workPost','workAccept','workAbandon','workFulfill','workCancel'])
export const isWorkOrder=op=>ops.has(op)

export function workOrders(data,rules,craft){
 const board=data.workBoard??={list:[],deliveries:{}}
 const catalog=new Map(rules.recipes.flatMap((recipe,i)=>[11,12,13].includes(recipe[0])?[]:[[recipe[0],i]]))
 function deliver(id,gold=0,item=null,qty=0){
  const parcel=board.deliveries[id]??={gold:0,items:{}}
  parcel.gold+=gold
  if(item!==null)parcel.items[item]=(parcel.items[item]||0)+qty
 }
 function remove(order){board.list.splice(board.list.indexOf(order),1)}
 const reserved=(o,t)=>Boolean(o.crafter&&o.holdUntil>t)
 function expire(t){
  let changed=false
  for(const o of [...board.list]){
   if(o.ends<=t){deliver(o.owner,o.reward);remove(o);changed=true}
   else if(o.crafter&&!reserved(o,t)){delete o.crafter;delete o.holdUntil;changed=true}
  }
  return changed
 }
 function collect(p){
  const parcel=board.deliveries[p.id]
  if(!parcel)return null
  p.gold+=parcel.gold
  const report=parcel.gold?['+'+parcel.gold+' ouro']:[]
  for(const [item,qty] of Object.entries(parcel.items)){
   p.bag[item]=(p.bag[item]||0)+qty
   report.push('+'+qty+' '+rules.items[item])
  }
  delete board.deliveries[p.id]
  return 'Mural de Encomendas · '+report.join(' · ')
 }
 function workNeeded(p,recipe,qty){
  const [item,base,ingredients,level]=rules.recipes[recipe]
  const crafts=Math.ceil(qty/rules.yield(p,item,base))
  const cost=Object.entries(ingredients).map(([id,n])=>[Number(id),n*crafts])
  return {crafts,cost,level,enough:cost.every(([id,n])=>p.bag[id]>=n)&&rules.craftLevel(p)>=level}
 }
 function handle(p,a,t){
  if(a.op==='workPost'){
   if(!catalog.has(a.item)||!isInt(a.qty,maxQty)||!isInt(a.reward,maxReward))return 'Confira item, quantidade (1–20) e recompensa.'
   if(p.gold<a.reward)return 'Ouro insuficiente para reservar esta recompensa.'
   const open=board.list.filter(o=>o.ends>t)
   if(open.length>=maxOrders||open.filter(o=>o.owner===p.id).length>=maxPerHero)return 'Limite do mural ou de encomendas próprias atingido.'
   p.gold-=a.reward
   board.list.push({id:randomUUID(),item:a.item,qty:a.qty,reward:a.reward,owner:p.id,name:p.name,ends:t+day})
   return 'Encomenda publicada. A recompensa ficou reservada.'
  }
  const o=board.list.find(o=>o.id===a.id&&o.ends>t)
  if(!o)return 'Esta encomenda foi encerrada.'
  const busy=reserved(o,t)
  const mine=o.owner===p.id
  if(a.op==='workCancel'){
   if(!mine||busy)return 'Só o autor pode retirar uma encomenda não reservada.'
   p.gold+=o.reward;remove(o)
   return 'Encomenda cancelada. O ouro voltou à carteira.'
  }
  if(mine)return 'Você não pode produzir a própria encomenda.'
  if(a.op==='workAccept'){
   if(busy)return 'Esta encomenda já está reservada.'
   if(board.list.some(row=>row.ends>t&&reserved(row,t)&&row.crafter===p.id))return 'Conclua ou solte a encomenda que você já aceitou.'
   const need=workNeeded(p,catalog.get(o.item),o.qty)
   if(rules.craftLevel(p)<need.level)return 'Esta receita exige nível '+need.level+' de ofício.'
   o.crafter=p.id;o.holdUntil=Math.min(o.ends,t+hold)
   return 'Encomenda aceita. Você tem até 15 min para produzir e entregar.'
  }
  if(!busy||o.crafter!==p.id)return 'Aceite a encomenda antes de entregar ou soltar.'
  if(a.op==='workAbandon'){
   delete o.crafter;delete o.holdUntil
   return 'Encomenda solta. Outro artesão já pode aceitar.'
  }
  if(a.op==='workFulfill'){
   const recipe=catalog.get(o.item)
   const need=workNeeded(p,recipe,o.qty)
   if(!need.enough)return 'Faltam materiais ou nível de ofício. Confira a receita.'
   for(let i=0;i<need.crafts;i++)craft(p,recipe)
   p.bag[o.item]-=o.qty
   const stats=rules.stats(p);p.hp=Math.min(p.hp,stats.hp);p.mp=Math.min(p.mp,stats.mp)
   p.gold+=o.reward
   deliver(o.owner,0,o.item,o.qty);remove(o)
   return 'Encomenda entregue. Você recebeu '+o.reward+' ouro.'
  }
  return 'Operação indisponível.'
 }
 function view(p,t){
  return board.list.filter(o=>o.ends>t).map(o=>{
   const busy=reserved(o,t),needed=workNeeded(p,catalog.get(o.item),o.qty)
   return {id:o.id,item:o.item,qty:o.qty,reward:o.reward,name:o.name,ends:o.ends,mine:o.owner===p.id,busy,accepted:busy&&o.crafter===p.id,holdUntil:busy?o.holdUntil:null,...needed}
  })
 }
 return {expire,collect,handle,view}
}
