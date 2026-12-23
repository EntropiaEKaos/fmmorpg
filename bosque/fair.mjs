// Festas no servidor: inscrição, último de pé, esconde-esconde e pedras malignas.
import {randomUUID,randomInt} from 'node:crypto'
import './rules.js'
import {enterTraining,leaveTraining} from './instance-return.mjs'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function fair({data,players,mobs,herds,messages,earn,stop,save,persist,down,score=()=>{},random=Math.random}){
 const F=rules.fair,C=F.capuz,E=F.esconde,S=F.pedras,kept=data.fair&&typeof data.fair==='object'?data.fair:{},world=data.fair={slot:Number.isInteger(kept.slot)?kept.slot:null,wins:kept.wins&&typeof kept.wins==='object'&&!Array.isArray(kept.wins)?Object.fromEntries(Object.entries(kept.wins).filter(([,q])=>q&&typeof q.name==='string'&&num(q.n))):{}}
 const lists=new Set(),runs=new Map(),checked=new WeakSet(),byId=id=>{for(const a of players.values())if(a.id===id)return a},online=(p,t)=>p&&t-p.last<6000,note=(p,text)=>{p.fairNote={text,at:Date.now()}},rnd=n=>Math.floor(random()*n),spot=(k=1)=>{const a=random()*6.283,r=Math.sqrt(random())*k;return {x:Math.round(212*r*Math.cos(a)),y:Math.round(112*r*Math.sin(a))}}
 let stones=null,told=0,opened=0
 const secret=()=>randomUUID()
 function prepare(p){if(checked.has(p))return;checked.add(p);for(const k of ['fairNote','hood','hiding','seeker'])if(!p.match||k==='fairNote')delete p[k]}
 const drop=m=>{for(const l of [mobs,herds?.get(m.atlas)])if(l){const i=l.indexOf(m);if(i>=0)l.splice(i,1)}}
 // ---- Inscrição e entrada.
 function sign(p,t){
  if(lists.delete(p.id))return 'Inscrição cancelada.';if(p.level<F.level)return 'As festas pedem nível '+F.level+'.';if(!F.open(t))return 'As inscrições abrem 5 minutos antes.';if(!rules.feud.free(p))return 'Inscreva-se de um lugar seguro, fora de expedições.';if(p.haul)return 'Entregue ou largue a carga antes.'
  lists.add(p.id);return 'Inscrito! Fique em um lugar seguro na hora.'
 }
 function enter(run,p,t){enterTraining(p);Object.assign(p,{match:run.id,room:F.room,queue:0,out:false,summon:null,hot:null,root:0,guard:0,...spot(.8)});delete p.aloft;delete p.emote;stop(p);const s=rules.stats(p);p.hp=s.hp}
 function release(run,p,text){
  run.ids=run.ids.filter(id=>id!==p.id);for(const k of ['hood','hiding','seeker'])delete p[k];p.team=0
  if(!leaveTraining(p)){Object.assign(p,{match:null,out:false,down:0,room:0,x:0,y:0,root:0,guard:0});stop(p)}if(text)note(p,text);save(p)
 }
 function pay(p,gold,xp,t){const day=Math.floor(t/86400000);if(p.fairDay?.day!==day)p.fairDay={day,n:0};if(p.fairDay.n>=F.paid)return ' Os prêmios de hoje já acabaram.';p.fairDay.n++;p.gold+=gold;earn(p,xp*p.level);return ' +'+gold+' de ouro.'}
 const crown=(p,key)=>{const q=world.wins[p.id]??={name:p.name,n:0};q.name=p.name;q.n++;p.fairWins=num(p.fairWins)+1;persist()}
 const people=run=>run.ids.map(byId).filter(p=>p?.match===run.id)
 function begin(at,t){
  const kind=F.kind(at).key;if(kind==='pedras'){lists.clear();return fall(at,t)}
  const all=[...lists].map(byId).filter(p=>online(p,t)&&rules.feud.free(p)&&!p.haul&&p.level>=F.level);lists.clear();if(!all.length)return
  const size=kind==='capuz'?8:12;for(let i=0;i<all.length;i+=size)(kind==='capuz'?openHood:openHide)(all.slice(i,i+size),t)
 }
 // ---- Último de pé.
 function openHood(list,t){
  const run={id:'capuz-'+randomUUID(),kind:'capuz',ids:list.map(p=>p.id),from:t+4000,hearts:new Map(),swing:new Map(),hot:new Map(),bots:[],size:0,burn:t}
  runs.set(run.id,run);list.forEach((p,i)=>{enter(run,p,t);p.team=i+1;p.hood=true;run.hearts.set(p.id,C.hearts)})
  for(let i=Math.max(C.fewest,C.total-list.length);i--;){const m={id:secret(),room:F.room,match:run.id,...spot(.85),tier:1,reach:0,scripted:true,respawn:Infinity,hood:true,h:1,max:1};run.bots.push(m);mobs.push(m);run.hearts.set(m.id,C.hearts)}
  run.size=list.length+run.bots.length;messages.push('☗ Último de Pé: '+list.length+(list.length>1?' heróis entraram encapuzados.':' herói entrou encapuzado.'))
 }
 const runOf=p=>p.match?runs.get(p.match):null
 function strike(run,from,to,t){
  if((run.swing.get(from.id)||0)>t)return false;run.swing.set(from.id,t+C.every);from.at=t;from.tx=to.x;from.ty=to.y;from.fx=0;if((run.hot.get(to.id)||0)>t)return true;run.hot.set(to.id,t+350);wound(run,to,t);return true
 }
 function wound(run,a,t){const n=run.hearts.get(a.id)-1;run.hearts.set(a.id,n);a.flash=t;if(n>0)return;if(run.bots.includes(a)){run.bots=run.bots.filter(m=>m!==a);drop(a)}else fell(run,a,t)}
 const alive=run=>people(run).length+run.bots.length
 function fell(run,p,t){const place=alive(run),beaten=run.size-place;release(run,p,'☗ Você ficou em '+place+'º de '+run.size+'.'+pay(p,40+C.gold*beaten,3+beaten,t))}
 // Qualquer golpe do herói vira o mesmo golpe curto.
 function swing(p,t){
  const run=runOf(p);if(!run||run.kind!=='capuz')return 'Aqui não se luta.';if(t<run.from)return 'Ainda não começou.'
  const to=[...people(run).filter(a=>a!==p),...run.bots].filter(a=>d(a,p)<=C.reach).sort((a,b)=>(b.id===p.target)-(a.id===p.target)||d(a,p)-d(b,p))[0];if(!to)return 'Chegue mais perto.';strike(run,p,to,t);p.lock=t+200
 }
 function hoodStep(run,t){
  for(const p of people(run))if(!online(p,t))release(run,p);const heroes=people(run);if(!heroes.length)return end(run)
  const k=C.floor(t-run.from),hot=t>=run.burn+C.burn,all=[...heroes,...run.bots];if(hot)run.burn=t
  if(t>=run.from){
   for(const a of all)if(run.hearts.get(a.id)>0&&hot&&Math.hypot(a.x/225,a.y/127)>k)wound(run,a,t)
   for(const m of [...run.bots]){
    if(!run.bots.includes(m))continue;const far=Math.hypot(m.x/225,m.y/127)>k*.88;if(!m.aim||t>m.think){m.think=t+1200+random()*2200;const near=[...people(run),...run.bots].filter(a=>a!==m).sort((a,b)=>d(a,m)-d(b,m)).slice(0,3);m.aim=near[rnd(near.length)]?.id;m.shy=random()<.3}
    const foe=people(run).find(p=>p.id===m.aim)||run.bots.find(b=>b.id===m.aim);if(!foe){m.aim=null;continue}
    const n=d(m,foe),goal=far?{x:0,y:0}:foe,q=d(m,goal)||1,dir=!far&&m.shy?-.7:1;if(far||n>C.reach*.7||m.shy){const v=C.speed*.82*dir;m.x=Math.round(Math.max(-218,Math.min(218,m.x+(goal.x-m.x)/q*v))*10)/10;m.y=Math.round(Math.max(-120,Math.min(120,m.y+(goal.y-m.y)/q*v))*10)/10}
    if(n<=C.reach&&random()<.035)strike(run,m,foe,t)
   }
  }
  for(const p of people(run)){const s=rules.stats(p);p.hp=Math.max(1,Math.round(s.hp*run.hearts.get(p.id)/C.hearts));p.root=t<run.from?t+200:0}for(const m of run.bots)m.h=run.hearts.get(m.id)/C.hearts
  const left=people(run);if(alive(run)<=1||t>run.from+C.ms+20000){
   if(left.length===1&&!run.bots.length){const p=left[0];crown(p);messages.push('☗ '+p.name+' foi o último de pé entre '+run.size+' encapuzados!');p.geo=rules.geo.have(p);const paid=p.fairDay?.day===Math.floor(t/86400000)&&p.fairDay.n>=F.paid;if(!paid)p.geo[4]++;release(run,p,'☗ Você foi o último de pé!'+pay(p,C.win+C.gold*run.size,14,t)+(paid?'':' E 1 geodo '+rules.geo.kinds[4].name+'.'))}else for(const p of left)release(run,p,'☗ O tempo acabou.'+pay(p,60,5,t))
   end(run)
  }
 }
 // ---- Esconde-esconde. A posição de quem se esconde só sai como mais um objeto da sala.
 function openHide(list,t){
  const run={id:'esconde-'+randomUUID(),kind:'esconde',ids:list.map(p=>p.id),from:t+E.hide,end:t+E.hide+E.seek,props:[],bots:[],touch:new Map(),change:new Map(),first:new Set()};runs.set(run.id,run)
  const mix=[...list].sort(()=>random()-.5),n=list.length===1?(random()<.5?1:0):Math.ceil(list.length/E.seekers),add=(o,at=spot())=>{const q={i:secret(),k:rnd(E.props.length),...at,...o};run.props.push(q);return q}
  for(const [i,p] of mix.entries()){enter(run,p,t);if(i<n){run.first.add(p.id);seek(run,p,t)}else{p.team=1;p.hiding=true;add({who:p.id},{x:p.x,y:p.y})}}
  for(let i=Math.max(0,E.hiders-(list.length-n));i--;)add({bot:true,hop:t+6000+random()*9000});for(let i=E.decoys;i--;)add({});if(!n)for(let i=2;i--;){const m={id:secret(),room:F.room,match:run.id,x:-60+i*60,y:0,tier:1,reach:0,scripted:true,respawn:Infinity,h:1,max:1,seekbot:true,face:{job:rnd(12),race:i%2,skin:rnd(4),hair:rnd(5),color:rnd(6)},label:['Sereno','Vigia','Bedel'][i],seen:new Set()};Object.defineProperty(m,'seen',{enumerable:false});run.bots.push(m);mobs.push(m)}
  run.props.sort((a,b)=>a.i<b.i?-1:1);run.hidden=run.props.filter(q=>q.who||q.bot).length;run.squeak=run.from+E.squeak;messages.push('❦ Esconde-esconde: '+list.length+(list.length>1?' heróis na brincadeira.':' herói na brincadeira.'))
 }
 function seek(run,p,t){p.team=0;delete p.hiding;p.seeker=true;p.x=0;p.y=0;stop(p);if(t<run.from)p.root=run.from}
 function reveal(run,q,by,t){
  run.props=run.props.filter(o=>o!==q);const p=q.who&&byId(q.who);if(p&&p.match===run.id){const at={x:p.x,y:p.y};seek(run,p,t);Object.assign(p,at);stop(p);p.root=t+2500;note(p,'❦ '+by+' achou você! Agora ajude a procurar.')}run.last={x:q.x,y:q.y,at:t,name:p?p.name:'um morador'}
 }
 function touch(p,id,t){
  const run=runOf(p);if(run?.kind!=='esconde'||!p.seeker)return 'Só quem procura faz isso.';if(t<run.from)return 'Conte até o fim primeiro.';if((run.touch.get(p.id)||0)>t)return 'Errou agora há pouco. Espere um instante.'
  const q=run.props.find(q=>q.i===id);if(!q)return 'Já não está aqui.';if(d(p,q)>E.touch)return 'Chegue mais perto.';if(!q.who&&!q.bot){run.touch.set(p.id,t+E.wrong);run.props=run.props.filter(o=>o!==q);return 'Era só um objeto.'}
  reveal(run,q,p.name,t);run.finds??=new Map();run.finds.set(p.id,(run.finds.get(p.id)||0)+1);return 'Achou!'
 }
 function turnInto(p,k,t){const run=runOf(p),q=run?.props.find(q=>q.who===p.id);if(!q)return 'Só quem se esconde muda de forma.';if(!Number.isInteger(k)||!E.props[k])return 'Forma desconhecida.';if((run.change.get(p.id)||0)>t)return 'Espere para mudar de novo.';run.change.set(p.id,t+E.change);q.k=k;return 'Você virou '+E.props[k]+'.'}
 function hideStep(run,t){
  for(const p of people(run))if(!online(p,t)){run.props=run.props.filter(q=>q.who!==p.id);release(run,p)}if(!people(run).length)return end(run)
  for(const q of run.props)if(q.who){const p=byId(q.who);if(!p||p.match!==run.id){q.gone=true;continue}if(Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>.5){q.x=Math.round(p.x*10)/10;q.y=Math.round(p.y*10)/10;q.moved=t}}
  else if(q.bot){if(t>q.hop){q.hop=t+7000+random()*11000;const s=spot(),n=d(q,s)||1,r=Math.min(n,46);q.to={x:q.x+(s.x-q.x)/n*r,y:q.y+(s.y-q.y)/n*r}}if(q.to){const n=d(q,q.to);if(n<3)delete q.to;else{q.x=Math.round((q.x+(q.to.x-q.x)/n*2.4)*10)/10;q.y=Math.round((q.y+(q.to.y-q.y)/n*2.4)*10)/10;q.moved=t}}}
  run.props=run.props.filter(q=>!q.gone)
  if(t>=run.squeak){run.squeak=t+E.squeak;run.noise=run.props.filter(q=>q.who||q.bot).map(q=>({x:Math.round(q.x+random()*70-35),y:Math.round(q.y+random()*50-25)}));run.noiseAt=t;
   // Quem procura escuta o espirro e confere por ali.
   for(const m of run.bots)if(run.noise.length&&random()<.1){const s=run.noise[rnd(run.noise.length)];m.aim=run.props.filter(o=>!m.seen.has(o.i)).sort((a,b)=>d(a,s)-d(b,s))[0]?.i}}
  if(t>=run.from)for(const m of run.bots){
   if(m.rest>t)continue;let q=run.props.find(o=>o.i===m.aim);const seen=run.props.filter(o=>t-(o.moved||0)<900&&d(o,m)<120);if(seen.length&&random()<.02)q=seen[0];if(!q){const l=run.props.filter(o=>!m.seen.has(o.i));q=l[rnd(l.length)];if(!q){m.seen.clear();continue}}m.aim=q.i
   const n=d(m,q);if(n>26){m.x=Math.round((m.x+(q.x-m.x)/n*4)*10)/10;m.y=Math.round((m.y+(q.y-m.y)/n*4)*10)/10;continue}m.aim=null;m.seen.add(q.i);m.rest=t+3500+random()*4000;if(q.who||q.bot)reveal(run,q,m.label,t);else if(random()<.5)run.props=run.props.filter(o=>o!==q)
  }
  const hid=run.props.filter(q=>q.who||q.bot);if(hid.length&&t<run.end)return
  for(const p of people(run)){const won=p.hiding||!hid.length&&run.first.has(p.id),n=run.finds?.get(p.id)||0;if(won)crown(p);release(run,p,'❦ '+(p.hiding?'Ninguém achou você!':!hid.length?'Todos foram achados!':'O tempo acabou.')+pay(p,(won?E.win:E.part)+n*20,won?10:5,t))}
  messages.push('❦ Esconde-esconde: '+(hid.length?hid.length+' continuaram escondidos.':'quem procurava achou todo mundo.'));end(run)
 }
 function end(run){for(const m of run.bots)drop(m);for(const p of people(run))release(run,p);runs.delete(run.id)}
 function leave(p){const run=runOf(p);if(!run)return 'Você não está em uma festa.';run.props=run.props?.filter(q=>q.who!==p.id);release(run,p);return 'Você deixou a festa.'}
 // ---- Pedras malignas, no mundo aberto.
 function fall(at,t){
  const place=S.places[Math.floor(at/3600000/3)%S.places.length],z=rules.provinces[place],list=[],lair=rules.landSpawns(z)[0];for(let i=0;list.length<S.n&&i<400;i++){const a=random()*6.283,r=130+random()*300,x=Math.round(z.x+r*Math.cos(a)),y=Math.round(z.y+r*Math.sin(a));if(rules.province(x,y)?.i!==place||rules.peakAt(x,y,70)||Math.hypot(x-lair[0],y-lair[1])<190||z.village&&Math.hypot(x-z.village.x,y-z.village.y)<220||list.some(m=>d(m,{x,y})<120))continue
   const m={id:'pedra-'+at+'-'+list.length,atlas:place,x,y,tier:Math.min(3,z.tier),reach:0,scripted:true,respawn:Infinity,malign:true,label:'Pedra Maligna',elite:true};m.h=m.max=z.tier*S.hp;list.push(m);mobs.push(m);herds?.get(place)?.push(m)}
  stones={at,place,z,list,swarm:[],end:t+S.stay,who:new Map(list.map(m=>[m,new Map()])),wave:new Map(),broken:{}};world.slot=at;persist();messages.push('◆ Pedras malignas caíram em '+z.name+'! A casa que quebrar mais ganha pontos.')
 }
 function chip(p,m,n,t){const w=stones?.who.get(m);if(!w||n<=0)return;if(!w.has(p.id)){if(w.size&&w.size<S.most){const more=stones.z.tier*S.hp*S.each;m.max+=more;m.h+=more}w.set(p.id,0)}w.set(p.id,w.get(p.id)+n);if(m.h<=0)smash(m,t)}
 function smash(m,t){
  const w=stones.who.get(m);if(!w)return;stones.who.delete(m);stones.list=stones.list.filter(o=>o!==m);drop(m);const q=S.prize(stones.z.tier);let top=0,house='';for(const [id,n] of w){const p=byId(id);if(!p||n<m.max*S.share||p.room||p.match||t-p.last>6000||d(p,m)>S.near)continue;p.gold+=q.gold;earn(p,q.xp*p.level);p.geo=rules.geo.have(p);p.geo[q.geo]++;score(p,S.points);if(p.folk&&n>top){top=n;house=p.folk.side}(stones.helped??=new Set()).add(id);note(p,'◆ Pedra quebrada: +'+q.gold+' ouro e 1 geodo '+rules.geo.kinds[q.geo].name+'.');save(p)}
  if(house)stones.broken[house]=(stones.broken[house]||0)+1
 }
 function stoneStep(t){
  if(!stones)return;for(const m of [...stones.list]){if(m.h<=0){smash(m,t);continue}const k=m.h/m.max,n=S.waves.filter(v=>k<=v).length;if(n>(stones.wave.get(m)||0)){stones.wave.set(m,n);for(let i=0;i<S.swarm;i++){const a=random()*6.283,x=Math.round(m.x+44*Math.cos(a)),y=Math.round(m.y+38*Math.sin(a)),tier=stones.z.tier,b={id:'fera-'+secret().slice(0,12),atlas:stones.place,x,y,tier:Math.min(3,tier),variant:i%3,label:'Cria maligna',swarm:true,scripted:true,reach:26,respawn:Infinity,until:t+S.swarmMs,h:tier*48,max:tier*48};stones.swarm.push(b);mobs.push(b);herds?.get(stones.place)?.push(b)}}}
  for(const b of [...stones.swarm]){
   if(b.h<=0||t>b.until){stones.swarm=stones.swarm.filter(o=>o!==b);drop(b);continue}if(b.root>t)continue;let near=null,n=420;for(const p of players.values())if(!p.room&&!p.match&&!p.down&&!p.aloft&&d(p,b)<n){n=d(p,b);near=p}
   if(near&&n>20){const x=b.x+(near.x-b.x)/n*3.6,y=b.y+(near.y-b.y)/n*3.6;if(!rules.peakAt(x,y)){b.x=Math.round(x*10)/10;b.y=Math.round(y*10)/10}}
  }
  if(stones.list.length&&t<stones.end)return
  const rank=Object.entries(stones.broken).sort((a,b)=>b[1]-a[1]),win=rank[0]&&(!rank[1]||rank[0][1]>rank[1][1])?rank[0][0]:'';if(win)for(const id of stones.helped||[]){const p=byId(id);if(p?.folk?.side===win)score(p,S.house)}
  for(const m of [...stones.list,...stones.swarm])drop(m);messages.push('◆ '+(stones.list.length?'As pedras que sobraram viraram pó.':'Todas as pedras malignas foram quebradas!')+(win?' '+rules.folk.get(win).name+' quebrou mais.':''));stones=null
 }
 function swarmed(p,b){if(b.h<=0){earn(p,12*b.tier);p.gold+=4*b.tier}}
 function tick(t){
  if(!opened)opened=F.start(t);if(t>=opened){const at=opened;opened=F.start(t);if(t-at<120000)begin(at,t);else lists.clear()}
  for(const r of [...runs.values()])r.kind==='capuz'?hoodStep(r,t):hideStep(r,t);stoneStep(t)
  const s=F.start(t);if(F.open(t)&&told!==s){told=s;const k=F.kind(s);messages.push(k.icon+' Inscrições abertas: '+k.name+'. Agenda → Festas.')}
 }
 function action(p,{op,id,i},t){if(op==='fairSign')return sign(p,t);if(op==='fairLeave')return leave(p);if(op==='hideAs')return turnInto(p,i,t);return touch(p,id,t)}
 // Velocidade igual para todos nas festas.
 const speed=(p,t)=>{const r=p.match&&runs.get(p.match);return !r?null:r.kind==='capuz'?C.speed:p.hiding?E.speed.hide:E.speed.seek}
 const hidden=(p,a)=>!!a.hiding&&a!==p
 function live(p,t){
  const r=runOf(p);if(!r)return;if(r.kind==='capuz')return {kind:'capuz',from:r.from,floor:t<r.from?1:Math.round(C.floor(t-r.from)*1000)/1000,hearts:r.hearts.get(p.id),left:alive(r),size:r.size}
  return {kind:'esconde',from:r.from,end:r.end,seeker:!!p.seeker,left:r.props.filter(q=>q.who||q.bot).length,all:r.hidden,wait:Math.max(0,(r.touch.get(p.id)||0)-t),noise:r.noise&&t-r.noiseAt<4000?r.noise:undefined,last:r.last&&t-r.last.at<4000?r.last:undefined,props:r.props.map(q=>({i:q.i,k:q.k,x:q.x,y:q.y,...(q.who===p.id?{me:1}:{})}))}
 }
 const view=p=>({signed:lists.has(p.id),n:lists.size,top:Object.values(world.wins).sort((a,b)=>b.n-a.n).slice(0,8)}),rocks=()=>stones?{place:stones.place,left:stones.list.length,end:stones.end,broken:stones.broken,x:stones.list[0]?.x??stones.z.x,y:(stones.list[0]?.y??stones.z.y)+50}:undefined
 return {prepare,action,tick,swing,speed,hidden,live,view,rocks,chip,swarmed,world,runs,lists,begin,fall,playing:p=>!!runOf(p),stones:()=>stones}
}
export const isFair=op=>['fairSign','fairLeave','hideAs','seekTouch'].includes(op)
