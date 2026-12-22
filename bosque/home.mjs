// Casa decorada e bairros no servidor. Os bairros ficam em world.data.wards e são gravados com o reino.
import './rules.js'
import './home.js'
const WEEK=604800000,H=rules.home,W=H.ward,time=v=>Number.isFinite(v)?v:0
export function homes({data,players,messages,stop,save,persist}){
 const wards=data.wards=(Array.isArray(data.wards)?data.wards:[]).filter(w=>w&&typeof w.id==='string'&&Array.isArray(w.members)&&w.members.length)
 for(const w of wards){w.homes=w.homes&&typeof w.homes==='object'?w.homes:{};w.done=w.done&&typeof w.done==='object'?w.done:{};w.paid=Array.isArray(w.paid)?w.paid:[];w.claps=Array.isArray(w.claps)?w.claps:[];w.level=time(w.level);w.week=time(w.week)}
 const mine=p=>wards.find(w=>w.members.some(m=>m.id===p.id)),deeds=p=>(p.kills||0)+(p.gathers||0)+(p.crafts||0)
 const goal=w=>Math.max(W.least,W.each*w.members.length),total=w=>w.members.reduce((n,m)=>n+(w.done[m.id]||0),0)
 function clean(p){
  if(p.home===undefined)return
  const h=H.at(p),own={},set=[];for(const q of H.list)if(H.stock(p,q.key))own[q.key]=Math.min(H.spare,H.stock(p,q.key))
  for(const o of H.placed(p))if(o&&H.get(o.k)&&set.length<H.most&&Number.isFinite(o.x)&&Number.isFinite(o.y))set.push({k:o.k,x:Math.max(-H.W,Math.min(H.W,o.x)),y:Math.max(-H.H,Math.min(H.H,o.y)),...(o.f?{f:true}:{})})
  const some=(list,find)=>[...new Set((Array.isArray(list)?list:[]).filter(k=>find(k)))]
  p.home={own,set,floors:some(h.floors,H.floor),rugs:some(h.rugs,H.rug),floor:H.floor(h.floor)?h.floor:'tabua',rug:H.rug(h.rug)?h.rug:'rubro'}
 }
 const checked=new WeakSet()
 function prepare(p){if(checked.has(p))return;checked.add(p);clean(p)}
 const ensure=p=>{if(p.home===undefined)p.home={own:{},set:[],floors:[],rugs:[],floor:'tabua',rug:'rubro'};return p.home}
 // O que uma visita vê.
 const look=p=>({set:H.placed(p),floor:H.at(p).floor||'tabua',rug:H.at(p).rug||'rubro'})
 // Retrato da casa de um vizinho, para visitar mesmo com ele fora do jogo.
 function portrait(p,w){
  if(!p.house||!p.publicHome){if(w.homes[p.id]){delete w.homes[p.id];return true}return false}
  const next={name:p.name,gallery:(p.gallery||[]).map(o=>o&&(o.trophy?{trophy:o.trophy}:{slot:o.slot,rank:o.rank,set:o.set,kind:o.kind,plus:o.plus,affix:o.affix,roll:o.roll,sockets:o.sockets||[]})),hen:!!p.ecos?.hen,...look(p)}
  if(JSON.stringify(next)===JSON.stringify(w.homes[p.id]))return false
  w.homes[p.id]=structuredClone(next);return true
 }
 // Anfitrião guardado: só entre vizinhos do mesmo bairro.
 function ghost(p,id){const online=[...players.values()].find(a=>a.id===id);if(online&&(!online.house||!online.publicHome))return null;const w=mine(p),h=w&&w.members.some(m=>m.id===id)&&w.homes[id];return h?{id,name:h.name,gallery:h.gallery,ecos:{hen:h.hen},home:h}:null}
 function turn(w,t){const week=Math.floor(t/WEEK);if(w.week!==week){w.week=week;w.done={};w.paid=[];w.won=false;return true}return false}
 function leave(p,w){w.members=w.members.filter(m=>m.id!==p.id);delete w.homes[p.id];delete w.done[p.id];if(!w.members.length)wards.splice(wards.indexOf(w),1);else if(w.founder===p.id)w.founder=w.members[0].id}
 let last=0
 function tick(t){
  if(t-last<3000)return
  last=t;let dirty=false
  for(const w of wards)if(turn(w,t))dirty=true
  for(const p of players.values()){
   const w=mine(p);if(!w)continue
   // Conta o que foi feito desde a última olhada, só enquanto a pessoa é do bairro.
   const now=deeds(p),mark=p.wardMark;if(mark?.id===w.id&&now>mark.n){w.done[p.id]=(w.done[p.id]||0)+now-mark.n;dirty=true}
   if(mark?.id!==w.id||mark.n!==now){p.wardMark={id:w.id,n:now};save(p)}if(portrait(p,w))dirty=true
   if(!w.won&&total(w)>=goal(w)){w.won=true;w.level++;dirty=true;messages.push('⌂ O bairro '+w.name+' completou o mutirão da semana!')}
  }
  if(dirty)persist()
 }
 function decorate(p,{op,i,id,x,y}){
  if(p.room!==5||p.visiting||!p.house)return 'Entre na sua casa para decorar.'
  const h=ensure(p)
  if(op==='homeFloor'||op==='homeRug'){
   const floor=op==='homeFloor',q=floor?H.floor(id):H.rug(id),got=floor?h.floors:h.rugs;if(!q)return 'Acabamento desconhecido.'
   let paid='';if(q.price&&!got.includes(q.key)){if(p.gold<q.price)return q.name+' custa '+q.price+' moedas.';p.gold-=q.price;got.push(q.key);paid=' por '+q.price+' moedas'}
   h[floor?'floor':'rug']=q.key;save(p);return (floor?'Piso: ':'Tapete: ')+q.name+paid+'.'
  }
  if(op==='homeTake'||op==='homeTurn'||op==='homeMove'){
   const o=Number.isInteger(i)?h.set[i]:null;if(!o)return 'Móvel desconhecido.'
   const q=H.get(o.k)
   if(op==='homeTurn'){if(o.f)delete o.f;else o.f=true;save(p);return q.name+' virado.'}
   if(op==='homeMove'){const no=H.fits(h.set,q,x,y,i);if(no)return no;o.x=Math.round(x);o.y=Math.round(y);save(p);return q.name+' no lugar.'}
   if(H.stock(p,o.k)>=H.spare)return 'Abra espaço neste estoque antes de guardar.'
   h.set.splice(i,1);h.own[o.k]=H.stock(p,o.k)+1;save(p);return q.name+' guardado.'
  }
  const q=H.get(id);if(!q)return 'Móvel desconhecido.'
  if(op==='homeBuy'){
   if(!H.open(p,q))return H.why(q)+'.'
   if(H.stock(p,q.key)>=H.spare)return 'Você já tem bastante deste guardado.'
   if(p.gold<q.price)return q.name+' custa '+q.price+' moedas.'
   p.gold-=q.price;h.own[q.key]=H.stock(p,q.key)+1;save(p);return q.name+' comprado. Escolha o lugar.'
  }
  if(op==='homeSell'){if(!H.stock(p,q.key)||!q.price)return 'Nada para vender.';h.own[q.key]--;if(!h.own[q.key])delete h.own[q.key];const back=Math.floor(q.price*H.sell);p.gold+=back;save(p);return '+'+back+' moedas por '+q.name+'.'}
  if(!H.stock(p,q.key))return 'Você não tem este móvel guardado.'
  if(h.set.length>=H.most)return 'A sala aceita até '+H.most+' móveis.'
  const no=H.fits(h.set,q,x,y);if(no)return no
  h.own[q.key]--;if(!h.own[q.key])delete h.own[q.key];h.set.push({k:q.key,x:Math.round(x),y:Math.round(y)});save(p);return q.name+' no lugar.'
 }
 const named=v=>typeof v==='string'?v.normalize('NFC').replace(/\s+/g,' ').trim():''
 function action(p,a,t){
  const {op,id}=a
  if(!op.startsWith('ward'))return decorate(p,a)
  const w=mine(p)
  if(op==='wardFound'){
   if(w)return 'Você já mora em um bairro.'
   if(!p.house)return 'Compre uma casa primeiro.'
   const name=named(id);if(!/^[\p{L}\p{N}][\p{L}\p{N} '-]{2,23}$/u.test(name))return 'Use de 3 a 24 letras no nome.'
   if(wards.some(o=>o.name.toLowerCase()===name.toLowerCase()))return 'Já existe um bairro com este nome.'
   if(p.gold<W.cost)return 'Fundar um bairro custa '+W.cost+' moedas.'
   const wardId='b'+t.toString(36)+Math.floor(Math.random()*1e6).toString(36);p.wardMark={id:wardId,n:deeds(p)};p.gold-=W.cost;wards.push({id:wardId,name,founder:p.id,members:[{id:p.id,name:p.name}],homes:{},done:{},paid:[],claps:[],level:0,open:true,week:Math.floor(t/WEEK)});save(p);persist();return 'Bairro '+name+' fundado!'
  }
  if(op==='wardJoin'){
   if(w)return 'Saia do seu bairro antes.'
   if(!p.house)return 'Compre uma casa primeiro.'
   const o=wards.find(o=>o.id===id);if(!o||!o.open)return 'Bairro indisponível.'
   if(o.members.length>=W.size)return 'Este bairro está cheio.'
   o.members.push({id:p.id,name:p.name});p.wardMark={id:o.id,n:deeds(p)};save(p);persist();return 'Bem-vindo ao bairro '+o.name+'!'
  }
  if(!w)return 'Você ainda não mora em um bairro.'
  turn(w,t)
  if(op==='wardLeave'){leave(p,w);delete p.wardMark;save(p);persist();return 'Você deixou o bairro '+w.name+'.'}
  if(op==='wardLock'||op==='wardKick'){
   if(w.founder!==p.id)return 'Só quem cuida do bairro pode fazer isso.'
   if(op==='wardLock'){w.open=!w.open;persist();return w.open?'Bairro aberto a novos moradores.':'Bairro fechado a novos moradores.'}
   const m=w.members.find(m=>m.id===id&&m.id!==p.id);if(!m)return 'Morador desconhecido.'
   leave(m,w);persist();return m.name+' saiu do bairro.'
  }
  if(op==='wardClaim'){
   if(!w.won)return 'O mutirão ainda não terminou.'
   if(w.paid.includes(p.id))return 'Prêmio já recebido.'
   if((w.done[p.id]||0)<W.mine)return 'Ajude com pelo menos '+W.mine+' tarefas para receber.'
   const list=H.list.filter(q=>q.need==='bairro'&&q.n<=w.level),q=list[(w.week+w.level)%list.length],h=ensure(p)
   if(H.stock(p,q.key)>=H.spare)return 'Abra espaço para o móvel do mutirão antes de receber.'
   w.paid.push(p.id);p.gold+=W.gold;h.own[q.key]=H.stock(p,q.key)+1;save(p);persist();return '+'+W.gold+' ouro e '+q.name+' para a sua casa.'
  }
  if(op==='wardVisit'){
   if(!(rules.isTown(p.room)||p.room===5)||p.down||p.out||p.match)return 'Visite os vizinhos a partir de uma cidade ou de casa.'
   if(id===p.id||!ghost(p,id))return 'Esta casa está fechada para visitas.'
   p.visiting=id;p.room=5;p.x=p.y=0;stop(p);return 'Visitando '+w.homes[id].name+'.'
  }
  if(op==='wardClap'){
   if(p.room!==5||!p.visiting||p.visiting!==id||!w.members.some(m=>m.id===id))return 'Aplauda durante a visita a um vizinho.'
   const day=Math.floor(t/864e5);w.claps=w.claps.filter(c=>c.day===day||c.total)
   if(w.claps.some(c=>c.day===day&&c.from===p.id&&c.to===id))return 'Você já aplaudiu esta casa hoje.'
   w.claps.push({day,from:p.id,to:id});const sum=w.claps.find(c=>c.total===id);if(sum)sum.n++;else w.claps.push({total:id,n:1});persist();return 'Você aplaudiu a casa!'
  }
 }
 function view(p){
  const w=mine(p)
  if(!w)return {open:rules.isTown(p.room)||p.room===5?wards.filter(o=>o.open&&o.members.length<W.size).slice(0,20).map(o=>({id:o.id,name:o.name,level:o.level,n:o.members.length})):[]}
  return {id:w.id,name:w.name,level:w.level,founder:w.founder,locked:!w.open,week:w.week,goal:goal(w),total:total(w),won:!!w.won,paid:w.paid.includes(p.id),members:w.members.map(m=>({id:m.id,name:m.name,n:w.done[m.id]||0,home:!!w.homes[m.id],claps:w.claps.find(c=>c.total===m.id)?.n||0}))}
 }
 return {action,tick,view,ghost,look,prepare,wards,sync(p){const w=mine(p);if(w&&portrait(p,w))persist()}}
}
export const isHome=op=>typeof op==='string'&&['homeBuy','homeSell','homePut','homeTake','homeTurn','homeMove','homeFloor','homeRug','wardFound','wardJoin','wardLeave','wardLock','wardKick','wardClaim','wardVisit','wardClap'].includes(op)
