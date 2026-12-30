// Estado incremental do /sync, compartilhado entre servidor e navegador.
// Regra única: aplicar o patch sobre a base precisa reproduzir a resposta completa.
globalThis.stateDelta=(()=>{
 const lists=['players','mobs','nodes']
 // Valem só para a resposta em que aparecem. Nunca entram na base.
 const transient=['note','community','ecos','libraryRead']
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)

 // Um objeto em pedaços: o texto de cada campo. Comparar pedaços dispensa ler o JSON de volta.
 function keys(value){
  const out=new Map()
  for(const key of Object.keys(value)){const json=JSON.stringify(value[key]);if(json!==undefined)out.set(key,json)}
  return out
 }
 const pieces=row=>typeof row==='string'?keys(JSON.parse(row)):row
 const whole=row=>typeof row==='string'?row:'{'+[...row].map(([key,json])=>JSON.stringify(key)+':'+json).join()+'}'
 // Campos que mudaram, já escritos em JSON.
 function fields(before,after){
  const a=pieces(before),b=pieces(after),set=[],drop=[]
  for(const [key,json] of b)if(a.get(key)!==json)set.push(JSON.stringify(key)+':'+json)
  for(const key of a.keys())if(!b.has(key))drop.push(key)
  return '{"set":{'+set.join()+'}'+(drop.length?',"drop":'+JSON.stringify(drop):'')+'}'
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
  const change='['+JSON.stringify(id)+','+fields(before,after)+']'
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
 // Pode devolver o JSON inteiro ou os pedaços de keys().
 // keep no lugar de uma parte quer dizer: vale a que já foi enviada em old.
 const keep=Symbol('keep')
 function snapshot(data,text=JSON.stringify,old=null){
  const base={lists:{},parts:new Map(),unique:true}
  for(const [key,value] of Object.entries(data)){
   if(value===undefined||transient.includes(key))continue
   if(value===keep){if(old?.parts.has(key))base.parts.set(key,old.parts.get(key));continue}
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
 const same=(a,b)=>{
  if(a===b)return true
  if(typeof a==='string'||typeof b==='string'||a.size!==b.size)return false
  for(const [key,json] of a)if(b.get(key)!==json)return false
  return true
 }
 // O patch sai pronto em texto: os pedaços iguais para todos são escritos uma vez só.
 function encode(old,next,data){
  const set=[],part=[],drop=[],changed=[],once=[]
  for(const key of transient)if(data[key]!==undefined)once.push('"'+key+'":'+JSON.stringify(data[key]))
  for(const [key,now] of next.parts){
   const was=old.parts.get(key)
   if(was?.json===now.json)continue
   if(was?.plain&&now.plain)part.push('"'+key+'":'+fields(was.json,now.json))
   else set.push('"'+key+'":'+now.json)
  }
  for(const key of old.parts.keys())if(!next.parts.has(key))drop.push(key)
  for(const key of lists){
   const was=old.lists[key]||new Map(),now=next.lists[key]||new Map(),add=[],change=[],gone=[],added=[]
   for(const [id,row] of now){
    const before=was.get(id)
    if(before===undefined){add.push(whole(row));added.push(id)}
    else if(!same(before,row))change.push(typeof row==='string'?shared(id,before,row):'['+JSON.stringify(id)+','+fields(before,row)+']')
   }
   for(const id of was.keys())if(!now.has(id))gone.push(id)
   // O cliente mantém as linhas que já tem e põe as novas no fim. A ordem decide
   // empates na escolha de alvo, então vai junto quando ele não chegaria à mesma.
   let order=false,i=0;const kept=[];for(const id of was.keys())if(now.has(id))kept.push(id)
   kept.push(...added);for(const id of now.keys())if(id!==kept[i++]){order=true;break}
   if(add.length||change.length||gone.length||order)changed.push('"'+key+'":{"add":['+add.join()+'],"change":['+change.join()+'],"gone":'+JSON.stringify(gone)+(order?',"order":'+JSON.stringify([...now.keys()]):'')+'}')
  }
  return '{"set":{'+set.join()+'},"part":{'+part.join()+'},"drop":'+JSON.stringify(drop)+',"lists":{'+changed.join()+'},"once":{'+once.join()+'}}'
 }
 const diff=(old,next,data)=>JSON.parse(encode(old,next,data))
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
 return Object.freeze({snapshot,keep,keys,encode,diff,apply,client,transient})
})()
