// Estado incremental do /sync, compartilhado entre servidor e navegador.
// Regra única: aplicar o patch sobre a base precisa reproduzir a resposta completa.
globalThis.stateDelta=(()=>{
 const lists=['players','mobs','nodes']
 // Valem só para a resposta em que aparecem. Nunca entram na base.
 const transient=['note','community','ecos']
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)

 // Campos que mudaram entre dois objetos já serializados.
 function fields(before,after){
  const a=JSON.parse(before),b=JSON.parse(after),set={},drop=[]
  for(const key of Object.keys(b))if(!Object.hasOwn(a,key)||JSON.stringify(a[key])!==JSON.stringify(b[key]))set[key]=b[key]
  for(const key of Object.keys(a))if(!Object.hasOwn(b,key))drop.push(key)
  return {set,...(drop.length?{drop}:{})}
 }
 // Quem observa a mesma cena costuma estar no mesmo passo. Guardar as últimas
 // comparações de cada linha evita refazer a conta para cada observador.
 const recent=new Map()
 function shared(id,before,after){
  let ring=recent.get(id)
  if(!ring){
   if(recent.size>5000)recent.clear()
   recent.set(id,ring=[])
  }
  const hit=ring.find(r=>r.after===after&&r.before===before)
  if(hit)return hit.change
  const change=fields(before,after)
  ring.unshift({before,after,change})
  if(ring.length>6)ring.pop()
  return change
 }
 function merge(before,{set,drop}){
  const next={...before,...set}
  for(const key of drop||[])delete next[key]
  return next
 }

 // text(entidade) permite reaproveitar a serialização entre jogadores.
 function snapshot(data,text=JSON.stringify){
  const base={lists:{},parts:new Map(),unique:true}
  for(const [key,value] of Object.entries(data)){
   if(value===undefined||transient.includes(key))continue
   if(lists.includes(key)){
    const rows=new Map()
    for(const row of value)rows.set(row.id,text(row))
    // Sem id único não há como apontar a linha. Quem chama envia tudo.
    if(rows.size!==value.length||rows.has(undefined))base.unique=false
    base.lists[key]=rows
   }else base.parts.set(key,{plain:plain(value),json:JSON.stringify(value)})
  }
  return base
 }
 function diff(old,next,data){
  const patch={set:{},part:{},drop:[],lists:{},once:{}}
  for(const key of transient)if(data[key]!==undefined)patch.once[key]=data[key]
  for(const [key,now] of next.parts){
   const was=old.parts.get(key)
   if(was?.json===now.json)continue
   if(was?.plain&&now.plain)patch.part[key]=fields(was.json,now.json)
   else patch.set[key]=data[key]
  }
  for(const key of old.parts.keys())if(!next.parts.has(key))patch.drop.push(key)
  for(const key of lists){
   const was=old.lists[key]||new Map(),now=next.lists[key]||new Map(),add=[],change=[],gone=[]
   for(const [id,json] of now){
    const before=was.get(id)
    if(before===undefined)add.push(JSON.parse(json))
    else if(before!==json)change.push([id,shared(id,before,json)])
   }
   for(const id of was.keys())if(!now.has(id))gone.push(id)
   // O cliente mantém as linhas que já tem e põe as novas no fim. A ordem decide
   // empates na escolha de alvo, então vai junto quando ele não chegaria à mesma.
   const kept=[...was.keys()].filter(id=>now.has(id)).concat(add.map(row=>row.id)),ids=[...now.keys()]
   const order=ids.some((id,i)=>id!==kept[i])?ids:undefined
   if(add.length||change.length||gone.length||order)patch.lists[key]={add,change,gone,...(order?{order}:{})}
  }
  return patch
 }
 function apply(base,patch){
  const next={...base,...patch.set}
  for(const key of patch.drop)delete next[key]
  for(const [key,change] of Object.entries(patch.part))next[key]=merge(base[key],change)
  for(const [key,{add,change,gone,order}] of Object.entries(patch.lists)){
   const rows=new Map(base[key].map(row=>[row.id,row]))
   for(const id of gone)rows.delete(id)
   for(const [id,delta] of change)rows.set(id,merge(rows.get(id),delta))
   for(const row of add)rows.set(row.id,row)
   next[key]=order?order.map(id=>rows.get(id)):[...rows.values()]
  }
  return next
 }
 // Cliente: guarda a última base confirmada e devolve o estado completo.
 function client(){
  let base=null,rev=0
  return {
   get seen(){return rev},
   read(data){
    if(!data.id&&!data.patch)return data
    if(data.patch){
     base=apply(base,data.patch);rev=data.rev
     return {...base,...data.patch.once}
    }
    base={...data};rev=data.rev||0
    delete base.rev
    for(const key of transient)delete base[key]
    return data
   }
  }
 }
 return Object.freeze({snapshot,diff,apply,client,transient})
})()
