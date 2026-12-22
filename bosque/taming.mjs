// Companheiros no servidor: aproximação, desafio, cuidados, golpe e montaria.
import './taming.js'
const T=rules.tame,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function taming({players,mobs,act,stop,earn,save,messages,fauna}){
 const tries=new WeakMap(),waits=new WeakMap(),fights=new WeakMap()
 const find=id=>typeof id==='string'?mobs.find(m=>m.id===id&&m.way):null
 function clear(p){const s=tries.get(p);if(s){delete s.m.held;tries.delete(p)}delete p.taming}
 // O que os outros veem do companheiro.
 function show(p,ride=!!p.pal?.ride){const b=T.active(p);if(!b){delete p.pal;return}p.pal={key:b.key,lv:b.lv,...(b.rare?{rare:true}:{}),...(ride&&T.canRide(b)?{ride:true}:{})}}
 function start(p,id,t){
  const m=find(id)
  if(!m||m.h<=0||!rules.sameSpace(p,m))return 'Nenhum animal para domar aqui.'
  if(m.pack)return 'Este só pensa em comer. Defenda a vila!'
  if(m.cub)return 'Filhote precisa do bando. Escolha um adulto.'
  if(m.mood==='oculto')return 'Ele está escondido. Chegue perto para ele sair.'
  if(d(p,m)>T.range)return 'Chegue mais perto do animal.'
  if((p.beasts||[]).length>=T.stable)return 'Seu abrigo está cheio. Solte um companheiro no Diário.'
  const need=T.level(m);if(p.level<need)return 'Domar '+m.label+' pede nível '+need+'.'
  if(m.held&&m.held!==p.id)return 'Outra pessoa já está com este animal.'
  if(tries.has(p))return 'Você já está domando.'
  if(t<(waits.get(p)||0))return 'Espere um pouco antes de tentar de novo.'
  const gentle=T.gentle(m.way)
  if(gentle&&p.bag[1]<T.herbs*3)return 'Leve '+T.herbs*3+' ervas para oferecer.'
  if(!gentle&&m.h>m.max*.35)return 'Este não aceita comida. Enfraqueça até 35% da vida e tente de novo.'
  stop(p);p.target=null
  if(gentle)m.held=p.id
  tries.set(p,{m,gentle,x:p.x,y:p.y,start:t,step:0,at:t+(gentle?2500:5000)});p.taming={id:m.id,start:t,end:t+(gentle?7500:5000),gentle}
  return gentle?'Fique parado. '+m.label+' está sentindo o cheiro da comida…':'Mantenha-se firme por 5 s!'
 }
 function fail(p,t,text){clear(p);waits.set(p,t+4000);p.tameNote={text,at:t}}
 function progress(p,t){
  const s=tries.get(p);if(!s)return
  const {m}=s
  if(p.down||p.out||m.h<=0||!rules.sameSpace(p,m))return fail(p,t,'O animal se foi.')
  if(s.gentle&&Math.hypot(p.x-s.x,p.y-s.y)>14)return fail(p,t,'Você se mexeu e ele se assustou.')
  if(s.gentle&&p.flash>s.start)return fail(p,t,'A briga espantou o animal.')
  if(d(p,m)>T.range+20)return fail(p,t,'Ele se afastou demais.')
  if(!s.gentle&&m.h>m.max*.5)return fail(p,t,'Ele recuperou as forças.')
  if(t<s.at)return
  if(s.gentle){
   if(p.bag[1]<T.herbs)return fail(p,t,'As ervas acabaram.')
   p.bag[1]-=T.herbs;if(++s.step<3){s.at=t+2500;return}
  }
  const b={key:m.sea,lv:1,xp:0,...(m.rare?{rare:true}:{})};p.beasts=[...(p.beasts||[]),b]
  if(!T.active(p))p.beast=p.beasts.length-1
  clear(p);fauna.take(m,t);show(p);earn(p,40*(m.isle!=null?10:m.tier));save(p)
  p.tameNote={text:m.label+(b.rare?' raro':'')+' agora é seu companheiro!',at:t}
  if(b.rare)messages.push('✦ '+p.name+' domou um animal raro: '+m.label+'!')
 }
 function grow(p,b,xp){
  if(b.lv>=T.levels)return
  b.xp+=xp;let up=false;while(b.lv<T.levels&&b.xp>=T.need(b.lv)){b.xp-=T.need(b.lv);b.lv++;up=true}
  if(b.lv>=T.levels)b.xp=0
  if(up&&T.active(p)===b)show(p)
 }
 // Golpe do companheiro: ajuda no alvo que o herói está enfrentando, só contra monstros.
 function strike(p,b,t){
  const s=fights.get(p)||{next:0,roar:0,foe:null};fights.set(p,s)
  if(t<s.next||t-(p.at||0)>6000||rules.evolution.pvp(p))return
  const way=rules.wild.get(b.key).way;if(T.gentle(way))return
  const foe=mobs.find(m=>m.id===p.target);if(!foe||foe.h<=0||!foe.tier||foe.shield||!rules.sameSpace(p,foe)||d(p,foe)>190)return
  s.next=t+2400
  let k=T.damage(b);if(way==='h'||way==='t'&&s.foe!==foe.id)k*=1+T.value(b)/100
  s.foe=foe.id;const own=p.summon;p.summon=own||{}
  try{act(p,12,{damage:Math.max(1,Math.round(rules.stats(p).atk*k)),leechPct:0})}finally{p.summon=own||null}
  p.palHit={x:foe.x,y:foe.y,at:t}
  if(way==='r'&&T.rank(b)&&t>s.roar&&foe.h>0&&!foe.elite&&!foe.name&&!foe.giant){s.roar=t+T.value(b)*1000;foe.root=Math.max(foe.root||0,t+1500)}
 }
 function step(p,t){
  progress(p,t);const b=T.active(p);if(!b)return
  if(!p.pal||p.pal.key!==b.key||p.pal.lv!==b.lv)show(p)
  if(p.pal.ride&&(p.mount>=0&&rules.riding(p)||!T.rideArea(p)))show(p,false)
  strike(p,b,t)
 }
 function killed(p){const b=T.active(p);if(b)grow(p,b,T.killXp)}
 function action(p,{op,i,id},t){
  if(op==='tame')return start(p,id,t)
  if(op==='palRide'){
   const now=T.active(p)
   if(!now)return 'Chame um companheiro primeiro.'
   if(p.pal?.ride){show(p,false);return 'Você desmontou.'}
   if(!T.rideable(now.key))return 'Este companheiro não carrega gente.'
   if(now.lv<T.rideLevel)return 'Dá para montar a partir do nível '+T.rideLevel+' dele.'
   if(!T.rideArea(p))return 'Aqui não dá para montar no companheiro.'
   p.mount=-1;show(p,true);return 'Você montou: '+rules.wild.get(now.key).name+'.'
  }
  if(op==='palCall'&&i===-1){p.beast=null;delete p.pal;save(p);return 'Seu companheiro foi descansar.'}
  const b=Number.isInteger(i)?p.beasts?.[i]:null
  if(!b)return 'Companheiro desconhecido.'
  const name=rules.wild.get(b.key).name
  if(op==='palCall'){p.beast=i;show(p,false);save(p);return name+' veio até você.'}
  if(op==='palFeed'){
   if(b.lv>=T.levels)return 'Ele já chegou ao nível máximo.'
   if(p.bag[1]<T.feed.herbs)return 'Faltam ervas: '+T.feed.herbs+'.'
   p.bag[1]-=T.feed.herbs;const was=b.lv;grow(p,b,T.feed.xp);save(p);return b.lv>was?name+' chegou ao nível '+b.lv+'!':'+'+T.feed.xp+' de experiência para o companheiro.'
  }
  if(op==='palFree'){
   p.beasts=p.beasts.filter((_,j)=>j!==i);if(p.beast===i){p.beast=null;delete p.pal}else if(p.beast>i)p.beast--
   save(p);return name+' voltou para casa.'
  }
 }
 // Dados antigos ou estranhos não podem derrubar o herói. Roda uma vez por entrada no jogo.
 const checked=new WeakSet()
 function prepare(p){
  if(checked.has(p))return
  checked.add(p);delete p.taming;delete p.tameNote
  if(p.beasts===undefined)return
  p.beasts=(Array.isArray(p.beasts)?p.beasts:[]).filter(b=>b&&rules.wild.get(b.key)).slice(0,T.stable).map(b=>({key:b.key,lv:Math.max(1,Math.min(T.levels,Math.floor(b.lv)||1)),xp:Math.max(0,Number(b.xp)||0),...(b.rare?{rare:true}:{})}))
  if(p.beast!=null&&!p.beasts[p.beast])p.beast=null
  delete p.pal;show(p)
 }
 return {action,step,killed,prepare}
}
export const isTaming=op=>['tame','palCall','palRide','palFeed','palFree'].includes(op)
