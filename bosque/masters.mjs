// Ofícios de mestre no servidor: partes, obras-primas assinadas, entrega a um colega, Praça e fama.
import './rules.js'
import './masters.js'
import {randomUUID} from 'node:crypto'
const DAY=86400000,num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,plain=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
export function masters({data,players,messages,earn,save,persist}){
 const M=rules.masters,P=M.plaza,kept=plain(data.plaza),fair=data.plaza={list:(Array.isArray(kept.list)?kept.list:[]).filter(o=>o&&typeof o.id==='string'&&typeof o.seller==='string'&&num(o.price)>0&&(o.piece?plain(o.piece).id:Object.hasOwn(M.goods,o.good)&&num(o.qty)>0)),due:plain(kept.due)}
 const board=data.masters=Object.fromEntries(Object.entries(plain(data.masters)).filter(([,q])=>q&&typeof q.name==='string').map(([id,q])=>[id,{name:q.name,job:M.get(q.job)?q.job:null,fame:num(q.fame)}])),checked=new WeakSet()
 function prepare(p){
  if(checked.has(p)){syncFame(p);return collect(p)};checked.add(p);if(p.master!==undefined){const m=plain(p.master),xp={},goods={};for(const j of M.jobs)if(num(plain(m.xp)[j.key]))xp[j.key]=num(m.xp[j.key]);for(const k of Object.keys(M.goods))if(num(plain(m.goods)[k]))goods[k]=Math.min(M.most,num(m.goods[k]));p.master={job:M.get(m.job)?m.job:null,xp,goods,fame:num(m.fame),day:num(m.day),bought:num(m.bought),drink:num(m.drink)}}
  syncFame(p);return collect(p)
 }
 const ensure=p=>p.master??={job:null,xp:{},goods:{},fame:0,day:0,bought:0,drink:0}
 function syncFame(p){if(board[p.id]?.fame>M.fame(p)){ensure(p).fame=board[p.id].fame;save(p)}}
 const room=(p,key)=>M.most-M.stock(p,key),add=(p,key,n)=>{ensure(p).goods[key]=M.stock(p,key)+n},take=(p,key,n)=>{const g=ensure(p).goods;g[key]=M.stock(p,key)-n;if(!g[key])delete g[key]}
 const due=id=>{const d=fair.due[id]??={gold:0,goods:{},pieces:[]};d.goods=plain(d.goods);d.pieces=Array.isArray(d.pieces)?d.pieces:[];d.gold=num(d.gold);return d}
 // Entrega o que o reino guarda. O que não cabe continua guardado.
 function collect(p){
  if(!fair.due[p.id])return null
  const d=due(p.id),report=[];if(d.gold){p.gold+=d.gold;report.push('+'+d.gold+' ouro');d.gold=0}
  for(const [k,n] of Object.entries(d.goods)){const q=Object.hasOwn(M.goods,k)?Math.min(num(n),room(p,k)):0;if(q){add(p,k,q);report.push('+'+q+' '+M.goods[k].name);d.goods[k]-=q}if(!Object.hasOwn(M.goods,k)||!d.goods[k])delete d.goods[k]}
  while(d.pieces.length&&p.pack.length<rules.packRoom(p)){const o=d.pieces.shift();p.pack.push(o);report.push(o.name)}
  if(!d.gold&&!Object.keys(d.goods).length&&!d.pieces.length)delete fair.due[p.id]
  if(!report.length)return null
  save(p);persist();return 'Praça dos Ofícios · '+report.join(' · ')
 }
 function learn(p,n){const m=ensure(p),was=M.grade(p);m.xp[m.job]=M.xp(p)+n;const now=M.grade(p);if(now>was)messages.push('⚒ '+p.name+' agora é '+M.names[now-1]+' em '+M.job(p).name+'.')}
 function renown(p,n){const m=ensure(p);m.fame=Math.max(M.fame(p),board[p.id]?.fame||0)+n;board[p.id]={name:p.name,job:m.job,fame:m.fame};const ids=Object.keys(board);if(ids.length>300)for(const id of ids.sort((a,b)=>board[a].fame-board[b].fame).slice(0,ids.length-300))delete board[id]}
 // Pele: só quem é Caçador sabe tirar.
 function killed(p,a){if(p.master?.job==='cacador'&&a.way&&!a.cub&&!a.pack&&!rules.evolution.pvp(p)&&room(p,'pele')>0)add(p,'pele',a.rare?3:1)}
 const lack=(p,list)=>list.find(([key,n])=>M.stock(p,key)<n)
 function work(p,{id,n,to,skin}){
  const j=M.job(p),w=j?.works.find(w=>w.key===id);if(!w)return 'Seu ofício não faz esta obra.'
  const no=lack(p,Object.entries(w.needs));if(no)return 'Falta '+M.goods[no[0]].name.toLowerCase()+' ('+M.stock(p,no[0])+'/'+no[1]+'). Quem faz é o '+M.maker(no[0]).name.toLowerCase()+'.'
  const g=M.grade(p);let who=p
  if(w.good){if(room(p,w.good)<w.many)return 'Você já guarda elixires demais.'}
  else{
   if(!Number.isInteger(n)||!rules.sets[n])return 'Escolha o conjunto.'
   if(to!=null&&to!==p.id){who=[...players.values()].find(a=>a.id===to&&p.squad&&a.squad===p.squad&&rules.sameSpace(p,a)&&Math.hypot(a.x-p.x,a.y-p.y)<=M.near);if(!who)return 'O colega precisa estar no seu grupo e por perto.'}
   if(who.pack.length>=rules.packRoom(who))return (who===p?'Sua mochila':'A mochila de '+who.name)+' está cheia.'
  }
  for(const [k,m] of Object.entries(w.needs))take(p,k,m)
  learn(p,M.workXp);renown(p,who===p?1:4);earn(p,60*g);p.crafts++
  if(w.good){add(p,w.good,w.many);save(p);persist();return w.name+' prontos.'}
  const q=M.quality(g),o={id:randomUUID(),slot:w.slot,rank:q.rank,set:n,kind:w.kind??0,plus:q.plus,affix:Number.isInteger(skin)&&rules.affixes[skin]?skin:0,roll:q.roll,sockets:[],name:w.name+' de '+rules.sets[n],by:p.name,byId:p.id}
  who.pack.push(o);save(p);if(who!==p){who.masterNote={text:p.name+' fez para você: '+o.name+'.',at:p.last||1};save(who)}persist();return who===p?o.name+' leva a sua assinatura.':o.name+' entregue a '+who.name+'.'
 }
 function action(p,a,t){
  const {op,id,n,qty,price}=a,m=ensure(p)
  if(p.down||p.out||p.match)return 'Agora não dá para trabalhar.'
  if(op==='elixir'){
   if(!M.stock(p,'elixir'))return 'Você não tem elixir dourado.'
   if(rules.evolution.pvp(p))return 'O elixir não funciona em área PvP.'
   if(t<m.drink)return 'Outro elixir em '+Math.ceil((m.drink-t)/1000)+' s.'
   const s=rules.stats(p);take(p,'elixir',1);p.hp=s.hp;p.mp=s.mp;m.drink=t+M.elixir;p.blessed=t;save(p);return 'Vida e mana cheias.'
  }
  if(op==='masterJob'){
   const j=M.get(id);if(!j)return 'Ofício desconhecido.'
   if(m.job===j.key)return 'Este já é o seu ofício.'
   if(m.job){if(p.gold<M.swap)return 'Mudar de ofício custa '+M.swap+' moedas.';p.gold-=M.swap}
   m.job=j.key;if(board[p.id])board[p.id].job=j.key;save(p);persist();return 'Agora você trabalha como '+j.name+'. O que aprendeu nos outros fica guardado.'
  }
  if(op==='masterPart'){
   const j=M.job(p);if(!j)return 'Escolha um ofício primeiro.'
   const q=Number.isInteger(n)?Math.max(1,Math.min(10,n)):1;let done=0;while(done<q&&j.raw.every(r=>M.have(p,r)>=r.n)&&room(p,j.part)>0){for(const r of j.raw)if(r.good)take(p,r.good,r.n);else if(r.stock!=null)p.stock[r.stock]-=r.n;else p.bag[r.bag]-=r.n;add(p,j.part,1);done++}
   if(!done)return room(p,j.part)<1?'Você já guarda '+M.most+' disso.':'Faltam materiais: '+j.raw.map(r=>r.n+' '+M.label(r).toLowerCase()).join(', ')+'.'
   learn(p,M.partXp*done);p.crafts+=done;earn(p,6*done);save(p);return '+'+done+' '+M.goods[j.part].name
  }
  if(op==='masterWork')return work(p,a)
  // ---- Dona Cota.
  if(op==='cotaBuy'||op==='cotaSell'){
   const g=Object.hasOwn(M.goods,id)&&!M.goods[id].raw&&id!=='elixir';if(!g)return 'Dona Cota não trabalha com isso.'
   if(op==='cotaSell'){if(!M.stock(p,id))return 'Você não tem '+M.goods[id].name.toLowerCase()+'.';take(p,id,1);p.gold+=M.cota.buy;save(p);return '+'+M.cota.buy+' moedas.'}
   const day=Math.floor(t/DAY);if(m.day!==day){m.day=day;m.bought=0}
   if(m.bought>=M.cota.day)return 'Dona Cota guarda o resto para os outros. Volte amanhã.'
   if(p.gold<M.cota.sell)return 'Dona Cota pede '+M.cota.sell+' moedas.'
   if(room(p,id)<1)return 'Você já guarda '+M.most+' disso.'
   p.gold-=M.cota.sell;m.bought++;add(p,id,1);save(p);return '+1 '+M.goods[id].name
  }
  // ---- Praça.
  if(op==='plazaSell'){
   if(!Number.isSafeInteger(price)||price<1||price>P.max)return 'Confira o preço.'
   if(fair.list.length>=P.all||fair.list.filter(o=>o.seller===p.id).length>=P.most)return 'A Praça está cheia ou você já tem '+P.most+' anúncios.'
   const o={id:randomUUID(),seller:p.id,name:p.name,price,ends:t+P.days*DAY}
   if(Object.hasOwn(M.goods,id)){if(!Number.isInteger(qty)||qty<1||qty>P.lot||qty>M.stock(p,id))return 'Confira a quantidade.';take(p,id,qty);o.good=id;o.qty=qty}
   else{const i=p.pack.findIndex(q=>q.id===id);if(i<0||!p.pack[i].by)return 'A Praça só aceita partes e peças assinadas.';if(p.worn.includes(id))return 'Tire a peça antes.';o.piece=p.pack.splice(i,1)[0]}
   fair.list.push(o);save(p);persist();return 'Anúncio na Praça por '+P.days+' dias.'
  }
  const o=fair.list.find(o=>o.id===id);if(!o||o.ends<=t)return 'Este anúncio acabou.'
  const gone=()=>fair.list.splice(fair.list.indexOf(o),1),give=(who)=>{const d=due(who);if(o.piece)d.pieces.push(o.piece);else d.goods[o.good]=num(d.goods[o.good])+o.qty}
  if(op==='plazaCancel'){if(o.seller!==p.id)return 'Este anúncio não é seu.';gone();give(p.id);persist();return collect(p)||'Guardado na Praça até ter espaço.'}
  if(op==='plazaBuy'){
   if(o.seller===p.id)return 'Este anúncio é seu.'
   if(p.gold<o.price)return 'Você tem '+p.gold+' moedas.'
   if(o.piece?p.pack.length>=rules.packRoom(p):room(p,o.good)<o.qty)return 'Libere espaço antes de comprar.'
   p.gold-=o.price;gone();due(o.seller).gold+=o.price;give(p.id)
   const seller=[...players.values()].find(a=>a.id===o.seller);if(o.piece&&o.piece.byId===o.seller){if(seller)renown(seller,5);else if(board[o.seller])board[o.seller].fame+=5}
   if(seller)collect(seller);const text=collect(p);save(p);persist();return text||'Compra guardada na Praça.'
  }
 }
 function expire(t){let dirty=false;for(const o of [...fair.list])if(o.ends<=t){fair.list.splice(fair.list.indexOf(o),1);const d=due(o.seller);if(o.piece)d.pieces.push(o.piece);else d.goods[o.good]=num(d.goods[o.good])+o.qty;dirty=true}if(dirty)persist()}
 let last=0
 return {prepare,action,killed,collect,learn,tick(t){if(t-last<5000)return;last=t;expire(t);for(const p of players.values())syncFame(p)},
  view:(p,t)=>({list:fair.list.filter(o=>o.ends>t).map(o=>({id:o.id,name:o.name,price:o.price,ends:o.ends,mine:o.seller===p.id,...(o.piece?{piece:o.piece}:{good:o.good,qty:o.qty})})),top:Object.values(board).filter(q=>q.fame).sort((a,b)=>b.fame-a.fame).slice(0,10),due:!!fair.due[p.id]})}
}
export const isMaster=op=>['masterJob','masterPart','masterWork','elixir','cotaBuy','cotaSell','plazaSell','plazaBuy','plazaCancel'].includes(op)
