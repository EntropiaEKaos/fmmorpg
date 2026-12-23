// Estrada no servidor: papéis, carga, emboscada, escolta, assalto e receptador.
import {randomUUID} from 'node:crypto'
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function road({players,mobs,messages,earn,save,down,random=Math.random}){
 const R=rules.road,checked=new WeakSet(),seen=new WeakMap(),gangs=new Map(),note=(p,text)=>{p.roadNote={text,at:Date.now()}},byId=id=>{for(const a of players.values())if(a.id===id)return a}
 const post=v=>Number.isInteger(v)&&R.posts[v]?R.posts[v]:null
 function prepare(p){
  if(checked.has(p))return;checked.add(p);delete p.roadNote;delete p.loot;if(p.guise!==undefined&&!Object.hasOwn(R.roles,p.guise))delete p.guise
  if(p.roads!==undefined)p.roads=Object.fromEntries(Object.keys(R.roles).map(k=>[k,R.done(p,k)]).filter(([,n])=>n))
  const h=p.haul;if(h!==undefined&&!(h&&post(h.from)&&post(h.to)&&h.from!==h.to&&Number.isInteger(h.size)&&R.sizes[h.size]&&p.guise==='mercador'))delete p.haul
  else if(h)p.haul={from:h.from,to:h.to,size:h.size,risk:!!h.risk,cost:R.sizes[h.size].cost,pay:R.pay(h.size,h.from,h.to,!!h.risk),at:num(h.at),guards:[],hits:Math.min(2,num(h.hits))}
  mark(p)
 }
 const mark=p=>{const v=p.haul?p.haul.risk?'risco':'segura':p.loot?'roubo':'';if(v)p.cargo=v;else delete p.cargo}
 const use=(p,k,t)=>{const day=R.day(t);if(p.roadDay?.day!==day)p.roadDay={day};p.roadDay[k]=num(p.roadDay[k])+1},made=(p,k)=>{(p.roads??={})[k]=R.done(p,k)+1}
 const calm=(p,t)=>t-Math.max(p.flash||0,p.grimContact||0)>=8000
 function scatter(id){for(const m of gangs.get(id)||[]){const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1)}gangs.delete(id)}
 function role(p,id,t){
  if(!R.post(p)&&!rules.isTown(p.room))return 'Escolha o papel em uma cidade ou vila.';if(p.level<R.level)return 'A estrada pede nível '+R.level+'.';if(p.haul||p.loot)return 'Termine a viagem primeiro.'
  if(id==null){if(!p.guise)return 'Você não tem um papel.';if(!calm(p,t))return 'Espere 8 segundos sem combate.';delete p.guise;save(p);return 'Você deixou a estrada.'}
  if(typeof id!=='string'||!Object.hasOwn(R.roles,id))return 'Papel desconhecido.';if(p.guise===id)return 'Você já é '+R.roles[id].name.toLowerCase()+'.';if(num(p.guiseAt)>t)return 'Você pode trocar em '+Math.ceil((p.guiseAt-t)/60000)+' min.'
  p.guise=id;p.guiseAt=t+R.rest;save(p);return 'Agora você é '+R.roles[id].name.toLowerCase()+'.'
 }
 function buy(p,{to,size,risk},t){
  const from=R.post(p),q=post(to),s=Number.isInteger(size)&&R.sizes[size];if(p.guise!=='mercador')return 'Só mercadores levam carga.';if(!from)return 'Compre na feira de uma vila.';if(p.haul)return 'Você já leva uma carga.';if(!q||q===from)return 'Escolha outra vila como destino.';if(!s)return 'Carga desconhecida.';if(p.level<s.level)return s.name+' pede nível '+s.level+'.'
  if(R.used(p,t,'trips')>=R.trips)return 'As feiras já fecharam as contas com você hoje.';if(p.gold<s.cost)return 'Custa '+s.cost+' de ouro.';if(p.aloft||p.lift||p.rowing)return 'Fique em terra firme.'
  p.gold-=s.cost;use(p,'trips',t);p.haul={from:from.n,to:q.n,size,risk:risk===true,cost:s.cost,pay:R.pay(size,from.n,q.n,risk===true),at:t,guards:[],hits:0};seen.set(p,{x:p.x,y:p.y});mark(p);save(p);return from.good+' na mula. Leve a '+q.name+': '+p.haul.pay+' de ouro.'
 }
 function sell(p,t){
  const h=p.haul,at=R.post(p);if(!h)return 'Você não leva carga.';if(at?.n!==h.to)return 'Entregue em '+R.posts[h.to].name+'.';let pay=h.pay;delete p.haul;scatter(p.id);let near=0
  for(const id of h.guards){const g=byId(id);if(!g||g.guise!=='cacador'||t-g.last>6000||g.down||g.room||d(p,g)>R.escort)continue;near++;if(R.used(g,t,'guards')<R.paid){use(g,'guards',t);const n=Math.max(30,Math.round((h.pay-h.cost)*.4));g.gold+=n;earn(g,8*g.level);made(g,'cacador');note(g,'⚔ Escolta completa: +'+n+' de ouro.')}else note(g,'⚔ Escolta completa. Os pagamentos de hoje já acabaram.');save(g)}
  if(near)pay+=Math.round((h.pay-h.cost)*.1);p.gold+=pay;earn(p,(h.risk?14:8)*p.level);made(p,'mercador');mark(p);save(p);return 'Vendido por '+pay+' de ouro, lucro de '+(pay-h.cost)+'.'
 }
 function drop(p,t){const h=p.haul;if(!h)return 'Você não leva carga.';const back=calm(p,t)?Math.floor(h.cost/2):0;delete p.haul;scatter(p.id);p.gold+=back;mark(p);save(p);return 'Carga largada'+(back?': você recuperou '+back+' de ouro.':'.')}
 function guard(p,id,t){
  const a=typeof id==='string'&&byId(id);if(p.guise!=='cacador')return 'Só caçadores escoltam.';if(!a||a===p||!a.haul?.risk||!rules.sameSpace(p,a)||d(p,a)>R.range)return 'Chegue perto de um mercador na estrada perigosa.';if(a.haul.guards.includes(p.id))return 'Você já escolta esta carga.';if(a.haul.guards.length>=R.guards)return 'Esta carga já tem escolta.'
  a.haul.guards=[...a.haul.guards,p.id];note(a,'⚔ '+p.name+' escolta a sua carga.');return 'Você escolta '+a.name+' até '+R.posts[a.haul.to].name+'. Fique por perto.'
 }
 function fence(p,t){const l=p.loot,at=R.post(p);if(!l)return 'Você não leva carga roubada.';if(!at||d(at,l)<R.far)return 'Venda em uma vila longe do assalto.';p.gold+=l.pay;delete p.loot;made(p,'ladrao');mark(p);earn(p,10*p.level);save(p);return 'O receptador pagou '+l.pay+' de ouro.'}
 // ---- Queda por outro jogador na estrada.
 function felled(p,a,t){
  if(p.guise==='ladrao'&&a.haul){const h=a.haul;delete a.haul;scatter(a.id);mark(a);if(!p.loot)p.loot={pay:Math.round(h.cost*R.fence),x:a.x,y:a.y,until:t+R.lootMs,from:a.id,cost:h.cost};mark(p);note(a,'☠ '+p.name+' levou a sua carga.');note(p,'☠ Carga roubada! Venda em uma vila longe daqui em até 10 min.');messages.push('☠ '+p.name+' assaltou '+a.name+' na estrada.')}
  else if(p.guise==='cacador'&&a.guise==='ladrao'){
   const l=a.loot;delete a.loot;mark(a);if(l){const v=byId(l.from);if(v){v.gold+=l.cost;note(v,'⚔ '+p.name+' recuperou a sua carga: '+l.cost+' de ouro de volta.');save(v)}}
   const list=p.roadDay?.day===R.day(t)&&Array.isArray(p.roadDay.fell)?p.roadDay.fell:[];if(list.length<R.fell&&!list.includes(a.id)){if(p.roadDay?.day!==R.day(t))p.roadDay={day:R.day(t)};p.roadDay.fell=[...list,a.id];p.gold+=l?120:60;earn(p,8*p.level);made(p,'cacador');note(p,'⚔ Ladrão derrubado: +'+(l?120:60)+' de ouro.')}else note(p,'⚔ Ladrão derrubado.')
   messages.push('⚔ '+p.name+' derrubou o ladrão '+a.name+'.')
  }
  save(p);save(a)
 }
 // ---- Emboscada: bandidos do reino na estrada perigosa.
 function ambush(p,t){
  const many=p.level<25?2:3,list=[],hp=Math.ceil(rules.stats(p).atk*5);for(let i=0;i<many;i++){const a=random()*6.283,x=Math.round(p.x+120*Math.cos(a)),y=Math.round(p.y+120*Math.sin(a));if(rules.peakAt(x,y))continue;const m={id:'bando-'+randomUUID().slice(0,12),room:0,x,y,tier:1,reach:0,scripted:true,respawn:Infinity,bandit:p.id,label:'Bandido',face:{job:[3,9,2][i],race:i%2,skin:i,hair:i+1,color:1},h:hp,max:hp};list.push(m);mobs.push(m)}
  if(list.length){gangs.set(p.id,[...(gangs.get(p.id)||[]),...list]);note(p,'☠ Emboscada! Defenda a carga ou corra.')}
 }
 function struck(p,m){if(m.h>0)return;p.gold+=8+Math.floor(p.level/4);earn(p,3*p.level);const l=gangs.get(m.bandit);if(l)gangs.set(m.bandit,l.filter(o=>o!==m));const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1)}
 function step(p,t){
  if(p.loot&&(p.down||t>p.loot.until||p.room||p.match||p.aloft)){delete p.loot;mark(p);note(p,'☠ A carga roubada se perdeu.')}
  const h=p.haul;if(!h)return;const old=seen.get(p)||p;seen.set(p,{x:p.x,y:p.y})
  if(p.down){const taken=gangs.get(p.id)?.length;delete p.haul;scatter(p.id);mark(p);note(p,taken?'☠ Os bandidos levaram a sua carga.':'A mula fugiu com a carga.');save(p);return}
  // A mula não viaja por portais, barcos nem asas. Fora de combate, a feira devolve o que você pagou.
  if(p.room||p.match||p.aloft||p.rowing||p.lift||d(old,p)>160){const back=calm(p,t)?h.cost:0;delete p.haul;scatter(p.id);mark(p);p.gold+=back;note(p,back?'A mula não acompanhou. A feira devolveu '+back+' de ouro.':'A mula não acompanhou, e a carga se perdeu.');save(p);return}
  if(!h.risk)return;const A=R.posts[h.from],B=R.posts[h.to],whole=d(A,B),left=d(p,B);if(h.hits<2&&left<whole*[.7,.38][h.hits]&&!R.calm(p)){h.hits++;ambush(p,t)}
  const gang=gangs.get(p.id);if(!gang)return;for(const m of gang){if(m.h<=0){struck(p,m);continue}if(m.root>t)continue;const n=d(m,p);if(n>640){const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);gangs.set(p.id,gangs.get(p.id).filter(o=>o!==m));continue}
   if(n>30){const x=m.x+(p.x-m.x)/n*3.9,y=m.y+(p.y-m.y)/n*3.9;if(!rules.peakAt(x,y)){m.x=Math.round(x*10)/10;m.y=Math.round(y*10)/10}}else if(t>=(m.nextHit||0)){m.nextHit=t+1500;m.hitAt=t;p.hp-=Math.ceil(rules.stats(p).hp*.05*(p.guard>t?.35:1));p.flash=t;if(p.hp<=0){down(p,t);return}}}
 }
 let next=0
 function tick(t){for(const p of players.values())if(p.haul||p.loot)step(p,t);if(t<next)return;next=t+2000;const live=new Set([...players.values()].map(p=>p.id));for(const id of gangs.keys())if(!live.has(id))scatter(id)}
 function action(p,a,t){const {op,id}=a;if(p.down||p.out||p.match)return 'Agora não.';if(op==='roadRole')return role(p,id,t);if(op==='haulBuy')return buy(p,a,t);if(op==='haulSell')return sell(p,t);if(op==='haulDrop')return drop(p,t);if(op==='roadGuard')return guard(p,id,t);return fence(p,t)}
 const speed=p=>p.haul?R.speed:null
 const view=p=>p.guise==='cacador'||p.haul?{near:[...players.values()].filter(a=>a!==p&&a.haul?.risk&&rules.sameSpace(p,a)&&d(p,a)<900).slice(0,6).map(a=>({id:a.id,name:a.name,to:a.haul.to,n:a.haul.guards.length,mine:a.haul.guards.includes(p.id)})),guards:p.haul?.guards.map(id=>byId(id)?.name).filter(Boolean)}:undefined
 return {prepare,action,step,tick,struck,felled,speed,view,gangs}
}
export const isRoad=op=>['roadRole','haulBuy','haulSell','haulDrop','roadGuard','lootSell'].includes(op)
