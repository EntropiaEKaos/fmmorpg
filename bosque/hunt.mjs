// Caderno do Caçador no servidor: bônus contra espécies, presa do dia, alfa e baú da semana.
import './rules.js'
import './hunt.js'
import {drop} from './frontier.mjs'
const H=rules.hunt,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pvp=p=>rules.evolution.pvp(p)
const combo=new WeakMap()
// Dano que sai. Os bônus fixos somados não passam de H.cap por cento.
export function huntStrike(p,a,damage,t){
 if(!a.sea||damage<=0||pvp(p))return damage
 const k=Math.min(H.cap,(H.has(p,'gume',a.sea)?12:0)+H.boon(p,t,a.sea,'dano'))
 let out=damage*(1+k/100)
 if(H.has(p,'sangria',a.sea)){const n=(combo.get(p)||0)+1;combo.set(p,n%5);if(n===5)out*=1.6}
 return Math.round(out)
}
// Dano que entra de um golpe marcado no chão.
export function huntGuard(p,a,damage,t){
 if(!a.sea||damage<=0||pvp(p))return damage
 return Math.max(1,Math.round(damage*(1-Math.min(H.cap,(H.has(p,'couro',a.sea)?15:0)+H.boon(p,t,a.sea,'defesa'))/100)))
}
export function hunting({players,mobs,herds,fauna,earn,save,messages,open=()=>true,random=Math.random}){
 const alphas=new Map(),zones=new Map(fauna.groups.map(g=>[rules.nature.key(g),g]))
 const calm=k=>(zones.get(k)?.stage??2)>=2
 const list=(o,v)=>o&&typeof o==='object'&&!Array.isArray(o)?o:v
 // Vira o dia e a semana. Também limpa dado estranho.
 function refresh(p,t){
  if(p.quarry?.day!==H.day(t)){gone(p);p.quarry={day:H.day(t),offer:H.offer(p,t,calm),n:0}}
  const week=H.week(t)
  if(!p.weekly||!Array.isArray(p.weekly.from)){p.weekly={week,from:H.counts(p)};return}
  if(p.weekly.week!==week){
   const tiers=H.tiers(p),kept=p.weekly.week===week-1&&!p.weekly.taken&&tiers.some(Boolean)?{tiers}:null
   p.weekly={week,from:H.counts(p),...(kept?{kept}:{})}
  }
 }
 const checked=new WeakSet()
 function prepare(p,t){
  if(!checked.has(p)){
   checked.add(p)
   if(p.hunter!==undefined){const h=list(p.hunter,{}),on={};for(const m of H.marks){const q=rules.wild.get(list(h.on,{})[m.key]);if(q)on[m.key]=q.key}
    p.hunter={marks:H.marks.map(m=>m.key).filter(k=>Array.isArray(h.marks)&&h.marks.includes(k)),on,extra:Math.max(0,Math.floor(h.extra)||0)}}
   const q=p.quarry;if(q&&!(Array.isArray(q.offer)&&q.offer.length===3&&q.offer.every(o=>rules.wild.get(o?.key)&&H.boons.some(b=>b.key===o.boon))&&(q.pick===undefined||Number.isInteger(q.pick)&&q.pick>=0&&q.pick<q.offer.length)))delete p.quarry
  }
  refresh(p,t)
 }
 const note=(p,text,t)=>{p.huntNote={text,at:t}}
 // ---- Alfa da caçada difícil: é ele quem procura o herói.
 function gone(p){const a=alphas.get(p.id);if(!a)return;alphas.delete(p.id);for(const l of [mobs,a.herd])if(l){const i=l.indexOf(a.m);if(i>=0)l.splice(i,1)}}
 function appear(p,q,g,t){
  for(let i=0;i<24;i++){
   const w=random()*6.283,x=Math.round(p.x+150*Math.cos(w)),y=Math.round(p.y+150*Math.sin(w));if(!g.ok(x,y)||!open(p,x,y))continue
   const south=g.atlas!=null,h=Math.ceil(g.tier*(south?62:125)*H.alpha.hp)
   const m={id:'alfa-'+p.id+'-'+t,...(south?{atlas:g.atlas}:{room:g.room,isle:g.isle,element:g.element}),sea:q.key,way:'h',pack:'alfa:'+p.id,label:'Alfa · '+q.name,rare:true,x,y,tier:Math.min(3,g.tier),
    xp:g.tier*(south?90:110),gold:g.tier*22,power:Math.round(((south?10:12)+5*g.tier)*H.alpha.power),reach:28,h,max:h,respawn:Infinity,mood:'furia',prey:p.id,alert:t,strike:{range:54,radius:36,wind:1050,every:2900}}
   const herd=south?herds.get(g.atlas):null;mobs.push(m);herd?.push(m);alphas.set(p.id,{m,g,herd,end:t+H.alpha.time})
   note(p,'O alfa encontrou você!',t);return true
  }
  return false
 }
 const next=new WeakMap();let last=0
 function tick(t){
  if(t-last<100)return
  last=t
  for(const [id,a] of [...alphas])if(![...players.values()].some(p=>p.id===id)||a.m.h<=0)gone({id})
  for(const p of players.values()){
   if(p.quarry&&p.quarry.day!==H.day(t)||p.weekly&&p.weekly.week!==H.week(t))refresh(p,t)
   const q=H.prey(p,t);if(!q?.hard||q.alpha)continue
   const k=H.region(rules.wild.get(H.preyKey(p,t))),here=!p.down&&!p.out&&!p.rowing&&!p.aloft&&!pvp(p)&&rules.nature.at(p)?.key===k,a=alphas.get(p.id)
   if(a){
    const m=a.m
    if(t>a.end||p.down||p.out||pvp(p)||!rules.sameSpace(p,m)||d(p,m)>620){gone(p);next.set(p,t+H.alpha.every);note(p,'O alfa perdeu seu rastro. Ele volta.',t);continue}
    if(m.root>t||m.blast)continue
    const n=d(p,m);if(n>28){
     let ux=(p.x-m.x)/n,uy=(p.y-m.y)/n;const wall=!m.room&&rules.peakAt(m.x+ux*4,m.y+uy*4,14);if(wall)[ux,uy]=rules.peakSlide(wall,m.x,m.y,p.x,p.y)
     const s=Math.min(3.9,n-26),x=m.x+ux*s,y=m.y+uy*s
     if(a.g.realm&&!(a.g.realm.solid||a.g.realm.open)(x,y))continue
     m.x=Math.round(x*10)/10;m.y=Math.round(y*10)/10
    }
    continue
   }
   if(!here){next.delete(p);continue}
   if(!next.has(p)){next.set(p,t+H.alpha.first);note(p,'Você está no território da presa. Algo observa você.',t);continue}
   if(t>=next.get(p))next.set(p,t+(appear(p,rules.wild.get(H.preyKey(p,t)),zones.get(k),t)?H.alpha.every:4000))
  }
 }
 function killed(p,a,t){
  const q=a.sea&&rules.wild.get(a.sea);if(!q||pvp(p))return
  if(a.pack!=='alfa:'+p.id&&String(a.pack).startsWith('alfa:'))return
  const xp=(H.has(p,'saber',q.key)?30:0)+H.boon(p,t,q.key,'xp'),gold=(H.has(p,'bolsa',q.key)?40:0)+H.boon(p,t,q.key,'ouro')
  if(xp)earn(p,Math.round(a.xp*xp/100))
  if(gold)p.gold+=Math.round(a.gold*gold/100)
  const n=H.kills(p,q),i=H.stages.indexOf(n);if(i>=0&&a.label===q.name)note(p,'Estudo de '+q.name+(i===2?' completo':' avançou')+': +'+H.points[i]+(H.points[i]>1?' pontos.':' ponto.'),t)
  const o=H.prey(p,t);if(!o||o.offer[o.pick].key!==q.key||o.paid)return
  if(a.pack==='alfa:'+p.id)o.alpha=true;else o.n=Math.min(H.goal,o.n+1)
  if(H.done(o))note(p,'Presa do dia vencida. Receba o prêmio no Caderno (L).',t)
 }
 function action(p,{op,i,id,key,hard,old},t){
  refresh(p,t);const h=()=>p.hunter??={marks:[],on:{},extra:0}
  if(op==='preyPick'){
   const q=p.quarry;if(!Number.isInteger(i)||!q.offer[i])return 'Presa desconhecida.'
   if(Number.isInteger(q.pick))return 'A presa de hoje já foi escolhida.'
   q.pick=i;if(hard===true)q.hard=true;save(p)
   const s=rules.wild.get(q.offer[i].key);return 'Presa do dia: '+s.name+(q.hard?'. O alfa vai procurar você.':'.')
  }
  if(op==='preyClaim'){
   const q=H.prey(p,t);if(!q)return 'Escolha a presa do dia primeiro.'
   if(q.paid)return 'Prêmio já recebido.'
   if(!H.done(q))return 'A caçada ainda não terminou.'
   const r=H.reward(p,q);q.paid=true;p.gold+=r.gold;earn(p,r.xp);if(r.points)h().extra+=r.points;save(p)
   return '+'+r.gold+' ouro · +'+r.xp+' XP'+(r.points?' · +'+r.points+' pontos de caçador':'')
  }
  if(op==='markBuy'||op==='markSet'){
   const m=H.marks.find(m=>m.key===id);if(!m)return 'Marca desconhecida.'
   const own=H.owned(p).includes(m)
   if(op==='markBuy'){
    if(own)return 'Você já tem esta marca.'
    if(H.free(p)<m.cost)return m.name+' custa '+m.cost+' pontos de caçador.'
    h().marks.push(m.key);save(p);return m.name+' aprendida. Escolha uma espécie estudada.'
   }
   if(!own)return 'Aprenda a marca primeiro.'
   const q=typeof key==='string'?rules.wild.get(key):null
   if(!q||H.stage(p,q)<3)return 'Só uma espécie com estudo completo recebe marcas.'
   if(H.on(p,m.key)===q.key)return q.name+' já tem esta marca.'
   if(H.marks.filter(o=>H.has(p,o.key,q.key)).length>=2)return 'Cada espécie aceita duas marcas.'
   if(H.on(p,m.key)){if(p.gold<H.swap)return 'Trocar a marca custa '+H.swap+' moedas.';p.gold-=H.swap}
   h().on[m.key]=q.key;save(p);return m.name+' marcada em '+q.name+'.'
  }
  if(op==='vaultTake'){
   const v=p.weekly,from=old===true?v.kept?.tiers:v.taken?null:H.tiers(p),n=Number.isInteger(i)&&i>=0&&i<3?from?.[i]:0
   if(!from)return old===true?'Não há prêmio da semana passada.':'O baú desta semana já foi aberto.'
   if(!n)return 'Esta opção ainda está fechada.'
   if(i===1&&p.pack.length+(n>2?2:1)>rules.packRoom(p))return 'Abra espaço na mochila antes.'
   if(i===0){p.gold+=[150,320,600][n-1];p.bag[2]+=[4,8,14][n-1]}
   if(i===1)for(let j=0;j<(n>2?2:1);j++)drop(p,n>1?8:5)
   if(i===2){const m=[8,16,28][n-1];p.bag[0]+=m;p.stock[1]+=m;for(let j=0;j<[1,2,4][n-1];j++)p.bag[7+j%3]++}
   if(old===true)delete v.kept;else v.taken=true
   save(p);return 'Baú da semana · '+H.tracks[i].prize[n-1]+'.'
  }
 }
 return {tick,killed,action,prepare,alphas}
}
export const isHunt=op=>['preyPick','preyClaim','markBuy','markSet','vaultTake'].includes(op)
