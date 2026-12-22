// Estações no servidor: lembranças do festival, árvore da vila e barraca.
import './rules.js'
import './realmlife.js'
export function seasons({data,players,messages,save,persist}){
 const S=rules.seasons,world=data.season=data.season&&typeof data.season==='object'&&!Array.isArray(data.season)?data.season:{},num=v=>Number.isFinite(v)?v:0
 world.tree=num(world.tree);world.until=num(world.until);world.seen=Number.isInteger(world.seen)?world.seen:null
 const checked=new WeakSet()
 function prepare(p,t){
  if(!checked.has(p)){checked.add(p);if(p.fest!==undefined){const f=p.fest&&typeof p.fest==='object'?p.fest:{};p.fest={week:num(f.week),from:num(f.from),earned:Math.max(0,Math.floor(num(f.earned))),coins:Math.max(0,Math.floor(num(f.coins))),got:S.shop.map(q=>q.id).filter(id=>Array.isArray(f.got)&&f.got.includes(id))}}}
  step(p,t)
 }
 const ensure=(p,t)=>p.fest??={week:S.week(t),from:S.deeds(p),earned:0,coins:0,got:[]}
 // Cada quatro tarefas viram uma lembrança, até o limite da semana.
 function step(p,t){
  const f=ensure(p,t);if(f.week!==S.week(t)){f.week=S.week(t);f.from=S.deeds(p);f.earned=0;save(p);return}
  const n=Math.min(S.cap,Math.floor(Math.max(0,S.deeds(p)-f.from)/S.every));if(n>f.earned){f.coins+=n-f.earned;f.earned=n;save(p)}
 }
 const here=p=>p.room===S.room&&!p.match&&!p.down&&!p.out&&Math.hypot(p.x-S.x,p.y-S.y)<=70
 function action(p,{op,id,n},t){
  step(p,t);const f=p.fest
  if(!here(p))return 'O festival fica na Vila do Cedro, junto da árvore.'
  if(op==='festTree'){
   if(![5,20].includes(n))return 'Ofereça 5 ou 20 lembranças.'
   if(f.coins<n)return 'Você tem '+f.coins+' lembranças.'
   f.coins-=n;world.tree+=n;if(world.tree>=S.tree){world.tree-=S.tree;world.until=Math.max(t,world.until)+S.boon;messages.push(S.now(t).icon+' A árvore da estação floresceu! Todo o reino ganha +'+S.xp+'% de XP por '+S.boon/60000+' minutos.')}
   save(p);persist();return 'Você enfeitou a árvore.'
  }
  const q=S.shop.find(q=>q.id===id);if(!q||q.season!=null&&q.season!==S.at(t))return 'A barraca não tem isso agora.'
  const once=q.tint||q.home;if(once&&f.got.includes(q.id))return 'Você já tem.'
  if(f.coins<q.price)return q.name+' custa '+q.price+' lembranças.'
  if(q.home&&rules.home.stock(p,q.home)>=rules.home.spare)return 'Abra espaço nos móveis guardados.'
  f.coins-=q.price;if(once)f.got.push(q.id);for(const [i,m] of Object.entries(q.bag||{}))p.bag[i]=(p.bag[i]||0)+m;p.gold+=q.gold||0
  if(q.home){p.home??={own:{},set:[],floors:[],rugs:[],floor:'tabua',rug:'rubro'};p.home.own[q.home]=rules.home.stock(p,q.home)+1}
  save(p);return q.name+' é seu.'
 }
 function tick(t){const n=S.week(t);if(world.seen!==n){if(world.seen!=null){const s=S.now(t);messages.push(s.icon+' Chegou a estação da '+s.name+'. '+s.festival+' na Vila do Cedro!')}world.seen=n;persist()}}
 return {prepare,step,action,tick,view:t=>({i:S.at(t),ends:S.ends(t),tree:world.tree,until:world.until>t?world.until:0}),
  xp:(xp,t)=>world.until>t?Math.round(xp*(1+S.xp/100)):xp,gather:(type,t)=>S.now(t).type===type?1:0}
}
export const isFest=op=>['festTree','festBuy'].includes(op)
