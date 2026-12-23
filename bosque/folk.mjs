// Casas e prova de classe no servidor: pontos da semana, entregas, virada, tarefas da função e duelo com o mestre.
import {randomUUID} from 'node:crypto'
import './rules.js'
import {enterTraining,leaveTraining} from './instance-return.mjs'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pvp=p=>rules.evolution?.pvp(p)??true
export const gradeStrike=(p,damage)=>{const n=p.grade;return n&&damage>0&&!pvp(p)?Math.round(damage*(1+n*rules.grades.bonus/100)):damage}
export function folk({data,players,mobs,messages,earn,stop,save,persist,down}){
 const F=rules.folk,G=rules.grades,kept=obj(data.folk),keys=F.houses.map(h=>h.key),note=(p,text)=>{p.folkNote={text,at:Date.now()}}
 const world=data.folk={week:Number.isInteger(kept.week)?kept.week:null,points:Object.fromEntries(keys.map(k=>[k,Object.fromEntries(Object.entries(obj(kept.points?.[k])).filter(([,q])=>num(q?.n)&&typeof q.name==='string').map(([id,q])=>[id,{name:q.name,n:num(q.n)}]))])),winner:keys.includes(kept.winner)?kept.winner:'',due:Object.fromEntries(Object.entries(obj(kept.due)).filter(([,n])=>num(n)))}
 const checked=new WeakSet(),duels=new Map(),streak=new WeakMap(),byId=id=>{for(const a of players.values())if(a.id===id)return a}
 const total=k=>{const scores=Object.values(world.points[k]).map(r=>Math.min(F.cap,r.n));return {sum:scores.reduce((n,r)=>n+r,0),n:scores.length,scores}}
 function prepare(p){
  if(!checked.has(p)){
   checked.add(p);for(const k of ['folkNote','kin'])delete p[k]
   if(p.folk!==undefined){const s=F.of(p);if(s)p.folk={side:s.key,at:num(p.folk.at)};else delete p.folk}
   if(p.folkSeals!==undefined)p.folkSeals=F.seals(p);if(p.folkGot!==undefined)p.folkGot=F.got(p).filter(id=>F.shop.some(q=>q.id===id&&q.tint))
   if(p.grade!==undefined&&!(p.grade=G.of(p)))delete p.grade;if(p.gradeTask!==undefined)p.gradeTask={role:num(p.gradeTask?.role),elite:num(p.gradeTask?.elite)}
   if(p.folk)p.kin=p.folk.side
  }
  const n=world.due[p.id];if(n){delete world.due[p.id];p.folkSeals=F.seals(p)+n;note(p,'A semana das casas rendeu '+n+' selos.');persist()}
 }
 function score(p,n){const s=F.of(p);if(!s||n<=0)return 0;const q=world.points[s.key][p.id]??={name:p.name,n:0};q.name=p.name;q.n+=n;return n}
 // ---- Abates: pontos da casa, ouro da casa vencedora e tarefas da prova.
 function killed(p,m,t){
  if(pvp(p))return;const big=m.giant||m.colossus||m.runBoss||m.name;score(p,big?F.boss:m.elite?F.elite:F.kill)
  if(p.folk&&p.folk.side===world.winner)p.gold+=Math.ceil((m.gold??5*m.tier)*F.bonus/100)
  const n=G.next(p);if(n==null||p.level<G.levels[n])return
  const was=G.ready(p),q=p.gradeTask??={role:0,elite:0},need=G.role(p).need[n];if(m.elite||big)q.elite=Math.min(G.elites[n],q.elite+1)
  const kind=G.kind(p);let ok=false
  if(kind==='escudo')ok=p.hp<rules.stats(p).hp/2
  else if(kind==='mira')ok=d(p,m)>90
  else if(kind==='sombra')ok=!(t-(p.flash||0)<6000)
  else if(kind==='magia'){const s=(streak.get(p)||[]).filter(v=>t-v<6000);s.push(t);ok=s.length>=3;streak.set(p,ok?[]:s)}
  if(ok)q.role=Math.min(need,q.role+1);if(!was&&G.ready(p)){note(p,'Tarefas prontas! Chame '+G.masters[p.job]+' em Jornada → Prova.');save(p)}
 }
 function healed(p,t){const n=G.next(p);if(n==null||p.level<G.levels[n]||G.kind(p)!=='cura'||pvp(p)||!(t-(p.flash||0)<4000))return;const was=G.ready(p),q=p.gradeTask??={role:0,elite:0};q.role=Math.min(G.role(p).need[n],q.role+1);if(!was&&G.ready(p))note(p,'Tarefas prontas! Chame '+G.masters[p.job]+' em Jornada → Prova.')}
 // ---- Duelo com o mestre, em sala própria. Perder só custa a espera.
 function duel(p,t){
  const n=G.next(p);if(n==null)return 'Você já é uma lenda da sua classe.'
  if(!G.ready(p))return 'Termine as tarefas da prova primeiro.';if((p.duelAt||0)>t)return 'O mestre espera você em '+Math.ceil((p.duelAt-t)/1000)+' s.'
  if(!rules.feud.free(p))return 'Chame o mestre de um lugar seguro.'
  const id='mestre-'+randomUUID(),Q=G.duel,s=rules.stats(p),home=enterTraining(p);Object.assign(p,{match:id,team:0,room:14,queue:0,out:false,summon:null,hot:null,root:0,guard:t+2500,x:-70,y:0});delete p.aloft;delete p.emote;p.cool?.fill(0);p.cd?.fill(0);p.hp=s.hp;p.mp=s.mp;stop(p)
  const m={id:'mst'+id.slice(-8),room:14,match:id,x:70,y:0,tier:1,reach:0,scripted:true,respawn:Infinity,elite:true,master:n,label:G.masters[p.job],face:{job:p.job,race:(p.job+1)%2,skin:p.job%4,hair:(p.job+2)%5,color:(p.job+3)%7,grade:3}};m.h=m.max=Math.ceil(s.atk*Q.hp[n]);mobs.push(m);duels.set(p.id,{id,m,n,home,end:t+Q.ms,next:t+2600,hit:0});return G.masters[p.job]+': “Mostre o que aprendeu.”'
 }
 function close(p,q,t,won){
  duels.delete(p?.id);const i=mobs.indexOf(q.m);if(i>=0)mobs.splice(i,1);if(!p||p.match!==q.id)return
  if(!leaveTraining(p)){Object.assign(p,{match:null,out:false,down:0,room:q.home.room,x:q.home.x,y:q.home.y,hot:null,summon:null,root:0,guard:0});stop(p)}
  if(won){p.grade=q.n+1;delete p.gradeTask;delete p.duelAt;const [k,n]=G.gift[q.n];p.geo=rules.geo.have(p);p.geo[k]+=n;note(p,'Você agora é '+G.titles[p.grade]+'! Ganhou o manto e '+n+' geodos '+rules.geo.kinds[k].name+'.');messages.push('✪ '+p.name+' venceu '+G.masters[p.job]+' e se tornou '+G.titles[p.grade]+'.')}else{p.duelAt=t+G.duel.rest;note(p,G.masters[p.job]+': “Ainda não. Volte quando recuperar o fôlego.”')}
  save(p)
 }
 function fight(p,q,t){
  const Q=G.duel,m=q.m,n=q.n,rage=m.h<m.max*.5
  if(m.h<=0)return close(p,q,t,true);if(p.out||t>=q.end||t-p.last>6000||p.match!==q.id)return close(p,q,t,false)
  const hurt=k=>{p.hp-=Math.ceil(rules.stats(p).hp*k*(p.guard>t?.3:1));p.flash=t;if(p.hp<=0)down(p,t)}
  if(m.blast){if(t<m.blast.at)return;if(d(p,m.blast)<=m.blast.radius)hurt(Q.blast[n]);m.impact={...m.blast,at:t};m.blast=null;return}
  if(m.root>t)return
  if(t>=q.next){q.next=t+Q.every[n]*(rage?.72:1);m.blast={x:p.x,y:p.y,at:t+Q.wind[n],radius:rage?58:46};return}
  // Mestres de mira e magia guardam distância; os outros vêm para cima.
  const far=['mira','magia'].includes(G.kind(p)),k=d(p,m),want=far?120:28,dx=(p.x-m.x)/(k||1),dy=(p.y-m.y)/(k||1),go=k>want+8?1:far&&k<want-30?-1:0;if(go){m.x=Math.round(Math.max(-210,Math.min(210,m.x+dx*Q.speed*go))*10)/10;m.y=Math.round(Math.max(-115,Math.min(115,m.y+dy*Q.speed*go))*10)/10}
  if(k<want+45&&t>=q.hit){q.hit=t+1500;m.hitAt=t;hurt(Q.hit[n]*(far?.7:1))}
 }
 // ---- Pedidos.
 function action(p,{op,id,good,n},t){
  if(op==='duelCall')return duel(p,t)
  if(op==='cloak'){if(!p.grade)return 'Você ainda não tem o manto.';if(p.cloakOff)delete p.cloakOff;else p.cloakOff=true;save(p);return p.cloakOff?'Manto guardado.':'Manto vestido.'}
  if(op==='duelLeave'){const q=duels.get(p.id);if(!q)return 'Você não está em duelo.';close(p,q,t,false);return 'Você deixou o duelo.'}
  if(op==='folkJoin'){
   const s=typeof id==='string'&&F.get(id);if(!s)return 'Casa desconhecida.';if(p.level<F.level)return 'As casas aceitam heróis a partir do nível '+F.level+'.';if(p.folk?.side===id)return 'Você já é da '+s.name+'.'
   if(p.folk&&t-p.folk.at<F.rest)return 'Você pode mudar de casa em '+Math.ceil((p.folk.at+F.rest-t)/86400000)+' dias.'
   if(p.folk)delete world.points[p.folk.side][p.id];p.folk={side:id,at:t};p.kin=id;save(p);persist();return 'Bem-vindo à '+s.name+'. “'+s.say+'”'
  }
  const s=F.of(p);if(!s)return 'Escolha uma casa primeiro.'
  if(op==='folkGive'){
   if(!(p.room>=3&&p.room<=4||rules.isCapital(p.room))||p.match)return 'As entregas são feitas nas cidades.';const g=typeof good==='string'&&Object.hasOwn(F.goods,good)?rules.post.goods[good]:null;if(!g)return 'A casa não recebe isso.';if(!Number.isInteger(n)||n<1||n>200)return 'Quantidade inválida.'
   const day=Math.floor(t/86400000);if(p.folkDay?.day!==day)p.folkDay={day,n:0};const left=Math.floor((F.gifts-p.folkDay.n)/F.goods[good]);if(left<1)return 'Suas entregas de hoje já bastam.';const k=Math.min(n,left);if(rules.works.has(p,g)<k)return 'Você não tem '+k+' de '+g.name.toLowerCase()+'.'
   rules.works.take(p,g,k);const got=k*F.goods[good];p.folkDay.n+=got;score(p,got);save(p);persist();return 'A '+s.name+' agradece: +'+got+' pontos.'
  }
  const q=F.shop.find(q=>q.id===id);if(!q||q.side&&q.side!==s.key)return 'A sua casa não troca isso.';if(q.tint&&F.got(p).includes(id))return 'Você já tem.';if(F.seals(p)<q.price)return 'Custa '+q.price+' selos.'
  p.folkSeals-=q.price;if(q.tint)p.folkGot=[...F.got(p),id];else{p.geo=rules.geo.have(p);p.geo[q.geo[0]]+=q.geo[1]}save(p);return q.name+'.'
 }
 function turn(t){
  const week=F.week(t);if(world.week===week)return
  if(world.week!=null){const [a,b]=keys.map(k=>F.score(total(k))),win=a===b?'':keys[a>b?0:1];world.winner=win;for(const k of keys)for(const [id,q] of Object.entries(world.points[k]))if(q.n>=F.least)world.due[id]=num(world.due[id])+(k===win?F.won:F.lost);if(a||b)messages.push(win?F.get(win).icon+' A '+F.get(win).name+' venceu a semana, '+Math.max(a,b)+' a '+Math.min(a,b)+'.':'As casas empataram na semana.')}
  world.points=Object.fromEntries(keys.map(k=>[k,{}]));world.week=week;persist()
 }
 let last=0,slow=0,keep=0
 function tick(t){
  if(t-last<100)return;last=t;for(const [id,q] of [...duels]){const p=byId(id);if(!p){close(null,q,t);duels.delete(id)}else fight(p,q,t)}
  if(t>=slow){slow=t+30000;turn(t)}if(t>=keep){if(keep)persist();keep=t+300000}
 }
 const live=(p,t)=>{const q=duels.get(p.id);return q?{end:q.end,name:q.m.label,n:q.n}:undefined}
 const view=p=>({score:keys.map(k=>F.score(total(k))),people:keys.map(k=>total(k).n),mine:p.folk?world.points[p.folk.side][p.id]?.n||0:0,winner:world.winner,top:p.folk?Object.values(world.points[p.folk.side]).sort((a,b)=>b.n-a.n).slice(0,8):[],left:F.gifts-(p.folkDay?.day===Math.floor(Date.now()/86400000)?p.folkDay.n:0)})
 return {prepare,killed,healed,action,tick,live,view,world,duels,score}
}
export const isFolk=op=>['folkJoin','folkGive','folkBuy','duelCall','duelLeave','cloak'].includes(op)
