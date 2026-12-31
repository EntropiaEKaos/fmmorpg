import './rules.js'
import {placeCollectionTrophy,TROPHY_LANTERN} from './collections.mjs'
export function prepareLife(p){
 p.bank??=0;if(!Array.isArray(p.vault))p.vault=Array(20).fill(0);p.trade??=-1;p.pet??=-1;p.mount??=-1;p.owned??=[]
 p.gallery??=Array(6).fill(null)
 p.publicHome??=false
 p.favorite??=p.mount
 p.mountDistance??={}
 if(p.level>=3&&!p.owned.includes(0)){
 p.owned.push(0)
 if(p.favorite<0)p.favorite=0
 }
 p.bounty??=0;p.quest??=null;p.completed??=0;p.house??=0
}
function buyGoods(p,i,q,pct=0){
 const product=Number.isInteger(i)&&rules.shop.find(a=>a[0]===i)
 if(!product||![1,5].includes(q))return
 const price=rules.localPrice(product[1],pct)*q
 if(p.gold<price)return 'Ouro insuficiente.'
 p.gold-=price;p.bag[i]+=q;return '+'+q+' '+rules.items[i]
}
export function life(p,a,earn,stop,players=[],tradePct=0){
 const {op,item:i,qty:q}=a
 const town=rules.isTown(p.room),home=p.room===5,village=rules.villageAt?.(p)
 if(op==='supplyBuy'||op==='supplyUse')return supplies(p,i,op==='supplyBuy',town||!!village&&rules.sundries[i]?.region===village.i,town?tradePct:0)
 if(op==='vilaRest'||op==='vilaGreet'){
 if(!village||p.down||p.out||p.match)return 'Volte à vila para falar com os moradores.'
 if(op==='vilaRest'){
 if(p.last-Math.max(p.flash||0,p.at||0,p.grimContact||0)<8000)return 'Descanse depois de 8 segundos sem combate.'
 const s=rules.stats(p);p.hp=s.hp;p.mp=s.mp;return 'Você descansou em '+village.name+'.'
 }
 p.villages??=[]
 if(p.villages.includes(village.i))return 'Os moradores já conhecem você.'
 p.villages.push(village.i);p.gold+=25;earn(p,40);return 'Bem-vindo a '+village.name+' · 25 ouro e 40 XP'
 }
 if(op==='shop'&&village)return buyGoods(p,i,q)
 if(op==='tour'&&town){
 const host=[...players].find(h=>h.id===i&&h!==p&&h.house&&h.publicHome)
 if(!host)return 'Galeria indisponível.'
 p.visiting=host.id;p.room=5;p.x=p.y=0;stop(p);return 'Visitando '+host.name
 }
 if(home&&p.visiting&&op!=='visit')return 'Somente o proprietário pode fazer isso.'
 if(home&&p.house){
 if(op==='publicHome'){p.publicHome=!p.publicHome;return p.publicHome?'Visitas abertas.':'Visitas encerradas.'}
 if(op==='display'&&Number.isInteger(i)&&i>=0&&i<6){
 const piece=p.gallery[i]
 if(piece){
 if(q!==null)return 'Pedestal ocupado.'
 if(piece.trophy===TROPHY_LANTERN){p.gallery[i]=null;return 'Lanterna guardada na coleção.'}
 if(p.pack.length>=36)return 'Libere espaço na mochila.'
 p.pack.push(piece);p.gallery[i]=null
 return 'Peça devolvida à mochila.'
 }
 if(q===TROPHY_LANTERN)return placeCollectionTrophy(p,i,q)
 const idx=p.pack.findIndex(o=>o.id===q)
 if(idx<0||p.worn.includes(q))return 'Escolha uma peça da mochila sem equipá-la.'
 p.gallery[i]=p.pack.splice(idx,1)[0]
 return 'Peça em exposição.'
 }
 }
 if(op==='citySeal'){
  const capital=rules.capital(p.room)
  if(!capital||p.down||p.out||p.match||!Number.isInteger(i)||i<1||i>6)return 'Visite um dos seis distritos.'
  const [x,y]=capital.sites[i-1]
  if(Math.hypot(p.x-x,p.y-y)>42)return 'Aproxime-se do representante do distrito.'
  const book=p.citySeals??={}
  const stamps=book[p.room]??=[]
  if(stamps.includes(i))return 'Distrito já registrado.'
  stamps.push(i)
  if(stamps.length===6){p.gold+=80;earn(p,100);return capital.name+' explorada · 80 ouro e 100 XP'}
  return capital.districts[i-1]+' · '+stamps.length+'/6'
 }
 if(op==='visit'){
 if(rules.zone(p))return 'Saia da fronteira antes de viajar.'
 if(![0,5].includes(i)&&!rules.isTown(i)||i===5&&!p.house)return 'Destino indisponível.'
 p.visiting=null;p.room=i;p.x=p.y=0;stop(p);return 'Viagem concluída.'
 }
 if(op==='animal'&&p.owned.includes(i)){
 let key=rules.stable[i][1]?'mount':'pet'
 if(key==='mount')p.favorite=i
 p[key]=p[key]===i?-1:i
 return p[key]===i?'Companheiro ativo.':'Companheiro dispensado.'
 }
 if(!town&&!home)return 'Visite uma cidade.'
 if(op==='bank'||op==='vault'){
 if(!Number.isInteger(q)||!q||Math.abs(q)>1000000)return 'Quantidade inválida.'
 if(op==='bank'){
 if(q>p.gold||-q>p.bank)return 'Saldo insuficiente.'
 p.gold-=q;p.bank+=q
 }else{
 if(!Number.isInteger(i)||!rules.items[i]||[11,12,13].includes(i)||q>p.bag[i]||-q>p.vault[i])return 'Quantidade indisponível.'
 p.bag[i]-=q;p.vault[i]+=q
 const s=rules.stats(p);p.hp=Math.min(s.hp,p.hp);p.mp=Math.min(s.mp,p.mp)
 }
 return 'Transferência concluída.'
 }
 if(home&&op==='rest'){const s=rules.stats(p);p.hp=s.hp;p.mp=s.mp;return 'Vida e mana restauradas.'}
 if(!town)return 'Procure um NPC na cidade.'
 if(op==='quest'){
 if(!p.quest){
 if(!Number.isInteger(i)||!rules.quests[i])return
 p.quest={i,start:p[rules.quests[i][1]]};return 'Missão aceita.'
 }
 const [,key,goal]=rules.quests[p.quest.i]
 if(p[key]-p.quest.start<goal)return 'Conclua o objetivo primeiro.'
 p.gold+=55;earn(p,65);p.completed++;p.quest=null;return '+55 ouro e +65 XP'
 }
 if(op==='trade'&&Number.isInteger(i)&&rules.trades[i]!=null){
 if(p.trade===i)return
 if(p.trade>=0){if(p.gold<30)return 'Você precisa de 30 moedas.';p.gold-=30}
 p.trade=i;return 'Profissão ativa: '+rules.trades[i]
 }
 if(op==='shop')return buyGoods(p,i,q,tradePct)
 if(op==='animal'&&Number.isInteger(i)&&rules.animals[i]){
 const [price,speed]=rules.stable[i]
 const missing=rules.rideGoals(p,i).find(([,n,goal])=>n<goal)
 if(missing)return missing[0]+' · '+missing[1]+'/'+missing[2]
 if(i===0)return 'O Corcel é entregue no nível 3.'
 if(p.gold<price)return 'Você precisa de '+price+' moedas.'

 if(i===5){if(!(p.bag[16]>=2))return 'Faltam núcleos ancestrais.';p.bag[16]-=2}
 p.gold-=price;p.owned.push(i);p[speed?'mount':'pet']=i
 if(speed)p.favorite=i
 return rules.animals[i]+' adquirido.'
 }
 if(op==='house'&&!p.house){
 if(p.gold<120)return 'Você precisa de 120 moedas.'
 p.gold-=120;p.house=p.room;return 'Casa adquirida!'
 }
}
const REMATCH=600000
// Vencer o mesmo rival de novo em 10 minutos não rende ouro, XP nem honra.
export function duelReward(p,a,t){
 p.duels=Object.fromEntries(Object.entries(p.duels||{}).filter(([,at])=>t-at<REMATCH))
 if(p.duels[a.id])return false
 p.duels[a.id]=t
 return true
}
export function justice(p,a,t,messages){
 if(a.bounty){
 // Quem paga é o procurado: primeiro a bolsa, depois o banco. Nada é criado.
 const fromGold=Math.min(a.gold,a.bounty),fromBank=Math.min(a.bank||0,a.bounty-fromGold),paid=fromGold+fromBank
 a.gold-=fromGold
 if(fromBank)a.bank-=fromBank
 p.gold+=paid;messages.push('⚖ '+p.name+' capturou '+a.name+' e recebeu '+paid+' moedas.');a.bounty=0
 }else if(!(p.defense?.[a.id]>t)){
 p.bounty+=50;messages.push('☠ '+p.name+' está procurado por '+p.bounty+' moedas.')
 }
 delete p.defense?.[a.id];delete a.defense?.[p.id]
}

function supplies(p,i,buy,town,tradePct=0){
 const r=Number.isInteger(i)&&rules.sundries[i]
 if(!r||p.down||p.out||p.match)return 'Indisponível.'
 const n=p.supplies?.[i]||0
 if(buy){
  if(!town)return 'Visite a Feira.'
  if(r.atk&&n)return 'Você já possui esta relíquia.'
  const base=rules.fate?.price(p,r.price,Date.now())??r.price
  const price=r.atk?base:rules.localPrice(base,tradePct)
  if(p.gold<price)return 'Ouro insuficiente.'
  p.gold-=price
  rules.awardSupply(p,i)
  return 'Compra concluída · '+r.name
 }
 if(!n)return 'Item ausente.'
 if(r.atk){
  p.relic=p.relic===i?undefined:i
  const s=rules.stats(p)
  p.hp=Math.min(p.hp,s.hp)
  p.mp=Math.min(p.mp,s.mp)
  return p.relic===i?'Equipada · '+r.name:'Relíquia removida.'
 }
 if(r.contents){
  for(const [k,count] of r.contents)p.bag[k]+=count
 }else{
  if(p.supplyReady>p.last)return 'Aguarde '+Math.ceil((p.supplyReady-p.last)/1000)+' s.'
  const s=rules.stats(p)
  if(p.hp>=s.hp&&p.mp>=s.mp)return 'Vida e mana cheias.'
  p.hp=Math.min(s.hp,p.hp+r.hp)
  p.mp=Math.min(s.mp,p.mp+r.mp)
  p.supplyReady=p.last+15000
 }
 if(!--p.supplies[i])delete p.supplies[i]
 return r.name+' · '+r.text
}
