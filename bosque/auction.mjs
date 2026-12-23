import {randomUUID} from 'node:crypto'

const maximum=999999
const validGold=n=>Number.isSafeInteger(n)&&n>0&&n<=maximum
export function auction(data,items,clamp){
 const returned=data.auctionReturns??={}
 // Legacy listings lack an expiration and remain fixed-price offers.
 const ends=o=>o.ends||Infinity
 const price=o=>o.mode==='auction'?(o.bid?o.bid.amount+1:o.price):o.price
 function credit(id,amount){if(amount)data.credit[id]=(data.credit[id]||0)+amount}
 function give(id,item,qty){
  const bag=returned[id]??={}
  bag[item]=(bag[item]||0)+qty
 }
 function payout(o,total){
  const lords=(data.castles||[]).filter(Boolean)
  const guild=lords.length?data.guilds.find(g=>g.name===lords[o.item%lords.length]):null
  const lord=guild?.members[0],tax=lord?Math.floor(total*.05):0
  credit(o.seller,total-tax)
  if(lord)credit(lord,tax)
 }
 function settle(o,buyer,total){
  if(buyer){
   give(buyer,o.item,o.qty);payout(o,total)
  }else give(o.seller,o.item,o.qty)
  data.orders.splice(data.orders.indexOf(o),1)
 }
 function expire(t){
  let changed=false
  for(const o of [...data.orders])if(ends(o)<=t){settle(o,o.bid?.who,o.bid?.amount);changed=true}
  return changed
 }
 function collect(p){
  const report=[]
  if(data.credit[p.id]){
   const gold=data.credit[p.id];p.gold+=gold;delete data.credit[p.id];report.push('+'+gold+' ouro')
  }
  if(returned[p.id]){
   let total=0
   for(const [i,n] of Object.entries(returned[p.id])){p.bag[i]=(p.bag[i]||0)+n;total+=n}
   delete returned[p.id];report.push('+'+total+(total===1?' item':' itens')+' na mochila')
  }
  return report.length?'Casa de Leilões · '+report.join(' · '):null
 }
 function handle(p,{op,item,qty,price:asked,id,mode='fixed',hours=24,buyout=null,amount},t){
  if(op==='sell'){
   if(!Number.isInteger(item)||!items[item]||[11,12,13].includes(item)||!Number.isSafeInteger(qty)||qty<1||qty>999999||qty>p.bag[item]||!validGold(asked))return 'Confira o lote e o preço.'
   if(!['fixed','auction'].includes(mode)||![12,24,48].includes(hours)||buyout!==null&&(mode!=='auction'||!validGold(buyout)||buyout<=asked))return 'Confira a modalidade, a duração e a compra imediata.'
   if(data.orders.length>=250)return 'A Casa está cheia. Tente novamente mais tarde.'
   if(data.orders.filter(o=>o.seller===p.id).length>=10)return 'Limite de dez anúncios.'
   p.bag[item]-=qty;clamp(p)
   data.orders.push({item,qty,price:asked,id:randomUUID(),seller:p.id,name:p.name,mode,buyout,ends:t+hours*3600000})
   return 'Lote anunciado.'
  }
  const o=data.orders.find(o=>o.id===id&&ends(o)>t)
  if(!o)return 'Oferta encerrada.'
  if(op==='cancel'){
   if(o.seller!==p.id||o.bid)return 'Não dá para retirar um lote de outro herói ou com lance ativo.'
   settle(o);collect(p);return 'Lote devolvido.'
  }
  if(o.seller===p.id)return 'Você não pode comprar nem dar lance no próprio lote.'
  if(op==='bid'){
   if(o.mode!=='auction'||!validGold(amount)||amount<price(o))return 'Confira o lance mínimo atual.'
   if(o.buyout!==null&&amount>=o.buyout)return 'Use a compra imediata para esse valor.'
   if(o.bid?.who===p.id)return 'Você já tem o maior lance.'
   if(p.gold<amount)return 'Ouro insuficiente.'
   if(o.bid)credit(o.bid.who,o.bid.amount)
   p.gold-=amount;o.bid={who:p.id,amount}
   return 'Lance registrado. O ouro fica reservado até o resultado.'
  }
  if(op==='buy'){
   const total=o.mode==='auction'?o.buyout:o.price
   if(!validGold(total))return 'Este lote só aceita lances.'
   const reserved=o.bid?.who===p.id?o.bid.amount:0
   if(total-reserved>p.gold)return 'Ouro insuficiente.'
   if(o.bid&&!reserved)credit(o.bid.who,o.bid.amount)
   p.gold-=total-reserved
   settle(o,p.id,total);collect(p)
   return 'Compra concluída.'
  }
  return 'Operação indisponível.'
 }
 function view(p,t){
  return data.orders.filter(o=>ends(o)>t).map(o=>({
   id:o.id,item:o.item,qty:o.qty,price:o.price,name:o.name,seller:o.seller,mode:o.mode||'fixed',ends:o.ends||null,buyout:o.buyout||null,
   bid:o.bid?.amount||null,min:price(o),leading:o.bid?.who===p.id
  }))
 }
 function staffCancel(id,t){
  const o=data.orders.find(o=>o.id===id&&ends(o)>t)
  if(!o)throw Error('Oferta encerrada.')
  // Refund the escrow to the bidder and return the item to the seller.
  if(o.bid)credit(o.bid.who,o.bid.amount)
  settle(o)
  return o.name+' · '+o.qty+' × '+items[o.item]
 }
 return {expire,collect,handle,view,staffCancel}
}
