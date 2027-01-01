// Masmorras e raids dos reinos do mar. Cada grupo tem a própria sala.
// Galeão Fantasma e Trono de Sal ficam aqui; as de Jade, em jade-boss.mjs.
import './rules.js'
import {drop} from './frontier.mjs'
import {jadeKinds,jadeScripts} from './jade-boss.mjs'
import {terraKinds,terraScripts} from './terra-boss.mjs'
import {umbraKinds,umbraScripts} from './umbra-boss.mjs'
import {riftKinds,riftScripts} from './rift-boss.mjs'
import {towerKinds,towerScripts} from './tower-boss.mjs'
import {hire,stepAllies} from './allies.mjs'
import {coopKind,coopScript} from './coop-boss.mjs'
import {fortressKind,fortressScript} from './fortaleza-boss.mjs'
const scripts={...towerScripts,...riftScripts,mitica:riftScripts.fenda,...jadeScripts,...terraScripts,...umbraScripts,concordia:coopScript,fortaleza:fortressScript}
const LIMIT=15*60000
const live=p=>p&&!p.down&&!p.out&&p.hp>0
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const kinds={
 galeao:{name:'Galeão Fantasma',min:1,max:5,gold:140,xp:420,rank:4,realm:0},
 trono:{name:'Rei dos Mares',min:2,max:12,gold:320,xp:950,rank:6,realm:0,need:'galeao',needText:'Alguém do grupo precisa ter vencido o Galeão Fantasma.'},
 ...jadeKinds,
 ...terraKinds,
 ...umbraKinds,
 ...riftKinds,
 ...towerKinds,concordia:coopKind,fortaleza:fortressKind,mitica:{name:rules.mythic.name,min:1,max:5,realm:4,gate:"fenda",limit:rules.mythic.limit,mythic:true}
}
export function inHazard(h,p){
 // Tempestade: acerta a sala toda, menos os olhos marcados.
 if(h.shape==='storm')return !h.safe.some(s=>d(s,p)<=s.radius)
 if(h.shape==='box')return Math.abs(p.x-h.x)<=h.w&&Math.abs(p.y-h.y)<=h.h
 if(h.shape==='ring'){const n=d(h,p);return n>h.inner&&n<=h.radius}
 if(h.shape!=='line')return d(h,p)<=h.radius
 const dx=h.u-h.x,dy=h.v-h.y,k=Math.max(0,Math.min(1,((p.x-h.x)*dx+(p.y-h.y)*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(p.x-h.x-dx*k,p.y-h.y-dy*k)<=h.radius
}
export function expeditions({players,mobs,stop,save,earn,damage,messages,leader=null,random=Math.random,onWin=null,onFloor=null}){
 const runs=new Map(),realmOf=r=>rules.realms[kinds[r.kind].realm],EXP=rules.realmTools.EXPEDITION
 const A=rules.allies,G=rules.rifts,C=rules.coopExpedition,M=rules.mythic;let nextRun=0,serial=0
 const get=p=>runs.get(p.room)
 const party=r=>[...players.values()].filter(p=>p.room===r.room&&r.ids.has(p.id))
 const online=(p,t)=>live(p)&&t-p.last<=6000
 const crew=r=>mobs.filter(m=>m.room===r.room&&m.h>0)
 function clear(r){for(let i=mobs.length-1;i>=0;i--)if(mobs[i].room===r.room)mobs.splice(i,1);r.hazards=[]}
 function spawn(r,key,x,y,extra={}){
  const S=realmOf(r),giant=S.giants[key],def=giant||S.creatures[key],scale=1+.6*(r.count-1)
  const m={id:'exp-'+r.room+'-'+serial++,room:r.room,sea:key,giant:!!giant,label:def[0],x,y,tier:3,elite:!!giant,element:4,reach:giant?44:32,respawn:Infinity,scripted:!!giant,home:[x,y],
   strike:giant?null:{range:def[4]||46,radius:26,wind:1000,every:3400},power:30,xp:giant?0:70,gold:giant?0:12,...extra}
  m.h=m.max=Math.ceil((extra.hp||260)*scale);delete m.hp
  if(r.coop||r.mythic||r.fortress){m.cooperative=true;m.xp=m.gold=0}
  mobs.push(m);return m
 }
 function place(p,x,y){p.x=x;p.y=y;stop(p)}
 function leave(p,note){
  const r=get(p),S=r?realmOf(r):rules.realm(p.room)||rules.isles,gate=r?S.gates[kinds[r.kind].gate||r.kind]:p.fortressReturn&&S.gates.fortaleza||Object.values(S.gates)[0]
  r?.ids.delete(p.id)
  delete p.fortressReturn
  p.room=S.room;place(p,gate.x,gate.y+44)
  p.down=0;p.hot=null;p.summon=null;p.root=0;if(p.hp<=0)p.hp=Math.ceil(rules.stats(p).hp/2)
  p.seaLast=note||null;save(p)
 }
 const gather=r=>party(r).forEach((p,i)=>{if(!p.down)place(p,-150+Math.floor(i/5)*20,(i%5-2)*24)})
 function stage(r,n,t){
  if(scripts[r.kind]){clear(r);Object.assign(r,{stage:n,hall:n,begin:t,phase:1,next:t+3500,turn:0,bells:[],lamps:null,pair:null,boss:null,dash:null,props:null,extra:null});scripts[r.kind].stage(r,n,t,api);return}
  clear(r);r.stage=n;r.hall=r.kind==='trono'?3:n;r.begin=t;r.phase=1;r.next=t+3500;r.bells=[];r.boss=null
  if(r.kind==='trono'){
   r.boss=spawn(r,'rei',0,-118,{hp:36000,element:2,power:46,reach:36});r.text='Desvie das ondas e ataque o Rei dos Mares.'
   party(r).forEach((p,i)=>place(p,(i%6-2.5)*34,70+Math.floor(i/6)*26));return
  }
  gather(r)
  if(n===0){for(let i=0;i<5;i++)spawn(r,i%2?'espectro':'ossudo',40+i*32,(i%3-1)*62);r.text='Derrote a tripulação do convés.'}
  if(n===1){for(let i=0;i<4;i++)spawn(r,i%2?'lanterna':'arpoador',20+i*46,i%2?60:-60);r.text='O porão está alagado. Limpe o caminho.'}
  if(n===2){r.boss=spawn(r,'vazio',95,0,{hp:10000,power:40});r.text='O Capitão Vazio acordou.'}
 }
 // Escolhe ou dispensa um aliado. O salário só sai na entrada.
 function ally(p,key){
  if(!A.get(key))return 'Aliado desconhecido.'
  const team=A.hired(p),had=team.includes(key)
  if(!had&&team.length>=2)return 'Você já escolheu dois aliados.'
  p.hired=had?team.filter(k=>k!==key):[...team,key];save(p);return A.get(key).name+(had?' volta para a taverna.':' vai com você na próxima expedição.')
 }
 function start(p,kind,t,grade){
  const cfg=Object.hasOwn(kinds,kind)?kinds[kind]:null
  if(!cfg)return 'Expedição desconhecida.'
  if(!cfg.solo&&p.squad&&leader&&leader(p)!==p.id)return 'O líder do grupo deve iniciar a expedição.'
  const S=rules.realms[cfg.realm],gate=S.gates[cfg.gate||kind]
  const group=p.squad&&!cfg.solo?[...players.values()].filter(a=>a.squad===p.squad):[p]
  const ready=a=>live(a)&&a.level>=S.level&&a.room===S.room&&!a.rowing&&!a.aloft&&!a.match&&d(a,gate)<=95&&t-a.last<=5000
  if(!group.every(ready))return 'Reúna o grupo vivo, no nível '+S.level+', junto à entrada.'
  if(cfg.coop){
   if(!p.squad||group.length<cfg.min||group.length>cfg.max)return 'A Concórdia exige de 2 a 3 heróis reais em grupo; aliados não contam.'
   if(group.some(a=>a.queue))return 'Saiam da fila antes da Prova da Concórdia.'
   const waiting=group.find(a=>C.next(a)>t)
   if(waiting)return waiting.name+' ainda precisa esperar '+Math.ceil((C.next(waiting)-t)/1000)+' s para outra prova.'
  }
  const fortress=!!cfg.fortress,F=rules.fortaleza
  if(fortress){
   if(!p.squad||group.length<F.min||group.length>F.max)return 'A Fortaleza exige 2 a 3 heróis reais em grupo; aliados não contam.'
   if(group.some(a=>a.level<F.minLevel||a.queue))return 'Todos devem estar no nível '+F.minLevel+' e fora da fila.'
   if(group.some(a=>F.next(a)>t))return 'Aguarde o intervalo de 3 minutos da Fortaleza.'
  }
  const mythic=!!cfg.mythic
  if(mythic){
   if(!Number.isInteger(grade)||grade<1||grade>M.top)return 'Escolha um grau mítico de 1 a '+M.top+'.'
   if(group.some(a=>a.level<M.minLevel||G.best(a)<M.requiredRift))return 'Todos precisam de nível '+M.minLevel+' e Fenda grau '+M.requiredRift+' vencida.'
   if(group.some(a=>M.open(a)<grade))return 'Todos precisam vencer o grau mítico '+(grade-1)+' antes.'
   if(group.some(a=>a.queue))return 'Saiam da fila antes da Fenda Mítica.'
   if(group.some(a=>M.next(a)>t))return 'Aguarde o intervalo de 2 minutos entre Fendas Míticas.'
  }
  const rift=kind==='fenda',contract=cfg.coop&&C.day(t),helpers=cfg.solo||cfg.coop||mythic||fortress?[]:A.hired(p).slice(0,Math.max(0,A.team-group.length)),wage=helpers.length*A.wage(p)
  if(rift&&(!Number.isInteger(grade)||grade<1||grade>G.top))return 'Escolha um grau de 1 a '+G.top+'.'
  if(rift&&!group.some(a=>G.open(a)>=grade))return 'Vença o grau '+(grade-1)+' antes.'
  if(group.length+helpers.length<cfg.min||group.length>cfg.max)return cfg.name+' pede de '+cfg.min+' a '+cfg.max+' heróis. Aliados contam.'
  if(cfg.need&&!group.some(a=>a.sea?.[cfg.need]))return cfg.needText
  if(p.gold<wage)return 'Os aliados pedem '+wage+' moedas.'
  p.gold-=wage
  const chart=mythic?M:G,theme=(rift||mythic)&&chart.theme(grade,t),r={kind,room:rules.realmTools.runRoom(nextRun++,cfg.realm),allies:[],leader:p.id,...(kind==='torreceu'?{base:rules.tower.from(p)}:{}),...((rift||mythic)?{grade,theme,mythic,element:rules.deep.islands[theme.isle].element,twists:chart.twist(grade,t),cfg:{...cfg,...chart.prize(grade,t)},mythicWeek:mythic?M.week(t):null,mythicRoute:mythic?M.route(grade,t):null}:{}),...(fortress?{fortress:true}:{}),...(contract?{coop:true,theme:contract.theme,element:rules.deep.islands[contract.theme.isle].element,task:contract.task,twist:contract.twist,twists:[contract.twist]}:{}),ids:new Set(group.map(a=>a.id)),heroes:group.length,count:group.length+helpers.length*.2,end:t+(cfg.limit||LIMIT),start:t,hazards:[],won:false}
  runs.set(r.room,r);r.allies=helpers.map((_,i)=>hire({...p,hired:helpers},r,i,helpers.length))
  for(const a of group){a.room=r.room;a.queue=0;a.target=null;a.hot=null;a.summon=null;a.seaLast=null;a.guard=t+2500;if(cfg.coop)(a.sea??={}).concordiaNext=t+C.cooldown;if(mythic)(a.sea??={}).mythicNext=t+M.cooldown;if(fortress){(a.sea??={}).fortalezaNext=t+F.cooldown;a.fortressReturn=true}}
  stage(r,0,t)
  if(cfg.coop||mythic||fortress)for(const a of group)save(a)
  return cfg.name+((rift||mythic)?' · grau '+grade:'')+' · '+r.heroes+(r.heroes>1?' heróis':' herói')+(wage?' e '+helpers.length+(helpers.length>1?' aliados':' aliado')+' por '+wage+' moedas':'')
 }
 // Todo golpe aparece no chão antes de acertar.
 function hazard(r,t,wind,h){r.hazards.push({id:serial++,start:t,at:t+wind,radius:34,element:4,damage:38,...h})}
 const pick=(list,n)=>[...list].sort(()=>random()-.5).slice(0,n)
 function crewStage(r,t,group){
  if(r.boss)return
  if(crew(r).length)return
  if(r.stage===0){r.boss=spawn(r,'contramestre',90,0,{hp:6000,power:36});r.text='O Contramestre chama os canhões. Saia das linhas.'}
  else{r.boss=spawn(r,'carpideira',95,0,{hp:6500,power:34});r.boss.shield=true;r.bells=[{x:-95,y:-72},{x:-95,y:72}].map(b=>({...b,rung:0}));r.text='Fique junto dos dois sinos para calar o canto e quebrar o escudo.'}
  r.next=t+2600
 }
 function chase(r,b,group,step){
  if(r.allies.length)group=[...group,...r.allies.filter(a=>!a.down)]
  const q=group.reduce((a,p)=>!a||d(p,b)<d(a,b)?p:a,null)
  if(!q||b.blast||r.hazards.some(h=>h.of===b.id)||b.root>r.now)return
  const n=d(q,b);if(n<(b.strike?.range>100?90:40))return
  if(b!==r.boss&&crew(r).some(o=>o!==b&&d(o,b)<20&&o.id<b.id))return
  const x=b.x+(q.x-b.x)/n*step,y=b.y+(q.y-b.y)/n*step
  if(realmOf(r).halls[r.hall].open(x,y)){b.x=Math.round(x*10)/10;b.y=Math.round(y*10)/10}
 }
 function attack(r,t,group){
  const b=r.boss,low=b.h<b.max*.4,targets=pick(group,3)
  r.turn=(r.turn||0)+1
  if(b.sea==='contramestre'){
   if(r.turn%2)for(let i=0;i<(low?4:3);i++){const y=-84+Math.floor(random()*8)*24;hazard(r,t,1700,{shape:'line',x:-240,y,u:240,v:y,radius:15,element:1})}
   else hazard(r,t,1300,{x:b.x,y:b.y,radius:72,element:0,of:b.id})
   r.next=t+(low?3000:3900)
  }
  if(b.sea==='carpideira'){
   for(const p of targets)hazard(r,t,1600,{x:p.x,y:p.y,radius:38,element:2,damage:32})
   if(r.turn%3===0&&crew(r).length<4)spawn(r,'espectro',150,random()<.5?-70:70,{hp:160})
   r.next=t+(low?3000:4200)
  }
  if(b.sea==='vazio'){
   if(r.turn%3===0){for(let i=0;i<8;i++){const a=i*Math.PI/4+r.turn;hazard(r,t,1700,{shape:'line',x:b.x,y:b.y,u:b.x+260*Math.cos(a),v:b.y+260*Math.sin(a),radius:13,element:4,of:b.id})}}
   else if(r.turn%3===1)for(const p of targets){hazard(r,t,1500,{x:p.x,y:p.y,radius:36});hazard(r,t,2300,{x:p.x,y:p.y,radius:62,damage:30})}
   else hazard(r,t,1300,{x:b.x,y:b.y,radius:80,element:0,of:b.id,damage:46})
   r.next=t+(low?2900:3900)
  }
  if(b.sea==='rei'){
   const kind=r.turn%3
   if(kind===1){const gap=Math.floor(random()*5);for(let i=0;i<6;i++)if(i!==gap&&i!==gap+1)hazard(r,t,2300,{shape:'line',x:-330,y:-92+i*46,u:330,v:-92+i*46,radius:22,element:2,damage:52})}
   else if(kind===2)for(const p of pick(group,r.phase===3?6:3))hazard(r,t,1700,{x:p.x,y:p.y,radius:42,element:2,damage:44})
   else hazard(r,t,1800,{x:0,y:-118,radius:120,element:0,damage:50,of:b.id})
   if(r.phase===3)for(const p of group)hazard(r,t,2700,{x:p.x+random()*60-30,y:p.y+random()*60-30,radius:30,element:3,damage:36})
   r.next=t+(r.phase===3?3700:4700)
  }
 }
 function phases(r,t,group){
  const b=r.boss
  if(b.sea==='carpideira'){
   for(const bell of r.bells)if(group.some(p=>d(p,bell)<=34))bell.rung=t+5000
   if(b.shield&&r.bells.every(q=>q.rung>t)){b.shield=false;r.text='O canto parou. Ataque a Carpideira!';r.open=t+11000}
   else if(!b.shield&&t>r.open){b.shield=true;for(const q of r.bells)q.rung=0;r.text='Ela voltou a cantar. Toque os sinos de novo.'}
  }
  if(b.sea==='vazio'&&r.phase===1&&b.h<b.max*.6){r.phase=2;for(const y of [-60,60])spawn(r,'ossudo',60,y,{hp:240});r.text='A tripulação voltou para defender o capitão.'}
  if(b.sea==='rei'){
   if(r.phase===1&&b.h<b.max*.68){
    r.phase=2;b.shield=true;for(const [x,y] of [[-190,-40],[190,-40],[-150,80],[150,80]])spawn(r,'tentaculo',x,y,{hp:2800,element:2,still:true,reach:30,power:34});r.text='Ele mergulhou! Corte os tentáculos e fuja do redemoinho.'
   }
   if(r.phase===2){
    if(!crew(r).some(m=>m.sea==='tentaculo')){r.phase=3;b.shield=false;b.h=Math.min(b.h,Math.ceil(b.max*.66));r.text='O Rei está exposto. A tormenta não para!'}
    else for(const p of group){
     const n=Math.hypot(p.x,p.y)||1,x=p.x-p.x/n*1.15,y=p.y-p.y/n*1.15
     if(n>18&&rules.isles.halls[3].open(x,y)){p.x=x;p.y=y}
     if(n<34&&t>=(r.drown||0)){damage(p,14,t);r.wet=true}
    }
    if(r.wet){r.drown=t+800;r.wet=false}
   }
  }
 }
 function win(r,t){
  const fallen=r.boss;r.won=true;r.end=t+40000;clear(r);r.text='Vitória! Recolha o prêmio e saia quando quiser.'
  const cfg=r.cfg||kinds[r.kind],day=Math.floor(t/86400000)
  for(const p of party(r)){
   if(r.fortress){
    const F=rules.fortaleza,eligible=online(p,t)&&!p.match&&fallen&&d(p,fallen)<=240&&r.fortressMembers?.has(p.id)&&r.fortressHits?.has(p.id)
    const first=!!eligible&&!F.rewarded(p,t),sea=p.sea??={}
    p.seaPrize={gold:0,xp:0,first,piece:false,tint:null}
    if(eligible){
     sea.fortaleza=(sea.fortaleza||0)+1
     const routes=F.routes.filter(q=>F.record(p,q.id)).map(q=>q.id)
     if(!routes.includes(r.path.id)){routes.push(r.path.id);p.seaPrize.tint=r.path.tint}
     sea.fortalezaRoutes=routes
     if(first){sea.fortalezaDay=day;const before=p.pack.length;p.gold+=cfg.gold;earn(p,cfg.xp);drop(p,cfg.rank);p.runs=(p.runs||0)+1;Object.assign(p.seaPrize,{gold:cfg.gold,xp:cfg.xp,piece:p.pack.length>before})}
    }
    save(p);continue
   }
   if(r.mythic){
    const eligible=online(p,t)&&!p.match&&fallen&&d(p,fallen)<=240&&r.mythicParticipants?.has(p.id)
    const sea=p.sea??={},old=M.best(p),record=eligible&&r.grade>old
    const first=eligible&&sea.mythicWeek!==r.mythicWeek
    p.seaPrize={gold:0,xp:0,first:!!first,piece:false,tint:null}
    if(eligible){
     sea.mitica=(sea.mitica||0)+1
     if(record){sea.mythicBest=r.grade;p.seaPrize.tint=M.tints.find(q=>q.grade===r.grade)?.name||null}
     if(first){sea.mythicWeek=r.mythicWeek;const slots=p.pack.length;p.gold+=cfg.gold;earn(p,cfg.xp);drop(p,cfg.rank);p.runs=(p.runs||0)+1;Object.assign(p.seaPrize,{gold:cfg.gold,xp:cfg.xp,piece:p.pack.length>slots})}
    }
    save(p);continue
   }
   if(r.coop){
    // Só quem esteve nos selos, segue vivo, está perto do chefe e ativo recebe a vitória.
    const eligible=online(p,t)&&!p.match&&r.participated?.has(p.id)&&fallen&&d(p,fallen)<=240
    const first=eligible&&!C.rewarded(p,t)
    p.seaPrize={gold:first?cfg.gold:0,xp:first?cfg.xp:0,first:!!first,piece:false}
    if(eligible){
     const sea=p.sea??={};sea.concordia=(sea.concordia||0)+1
     if(first){sea.concordiaDay=day;const before=p.gold,slots=p.pack.length;p.gold+=cfg.gold;earn(p,cfg.xp);drop(p,cfg.rank);p.runs=(p.runs||0)+1;p.seaPrize.gold=p.gold-before;p.seaPrize.piece=p.pack.length>slots}
    }
    save(p);continue
   }
   const sea=p.sea??={},key=r.kind+'Day',record=r.grade>G.best(p),first=sea[key]!==day||record,rate=first?1:.35
   sea[key]=day;p.runs=(p.runs||0)+1;sea[r.kind]=(sea[r.kind]||0)+1
   p.gold+=Math.round(cfg.gold*rate);earn(p,Math.round(cfg.xp*rate));if(first)drop(p,cfg.rank)
   if(record)p.riftBest=r.grade
   if(p.id===r.leader)for(const a of r.allies)(p.bonds??={})[a.ally]=A.wins(p,a.ally)+1
   p.seaPrize={gold:Math.round(cfg.gold*rate),xp:Math.round(cfg.xp*rate),first};save(p);if(fallen)onWin?.(p,fallen,t)
  }
  if(!r.grade||r.grade>=5)messages.push(realmOf(r).mark+' '+cfg.name+(r.grade?' (grau '+r.grade+')':'')+' foi vencido por '+party(r).map(p=>p.name).join(', ')+'!')
 }
 // Fôlego entre andares.
 const revive=(group,t)=>{for(const p of group){const s=rules.stats(p);p.hp=Math.min(s.hp,p.hp+Math.ceil(s.hp*.35));p.mp=s.mp;p.blessed=t}}
 const api={damage,floor:(r,t)=>{const b=r.boss;for(const p of party(r).filter(p=>online(p,t))){onFloor?.(p,r.floor,t);if(b&&!p.down)onWin?.(p,b,t)}},spawn,place,party,crew,hazard,pick,chase,random,gather,open:(r,x,y)=>realmOf(r).halls[r.hall].open(x,y)}
 let last=0
 function tick(t){
  if(t-last<50)return
  last=t
  for(const [room,r] of runs){
   const all=party(r),group=all.filter(p=>online(p,t));r.now=t
   if(!all.length||t>=r.end||!r.won&&!group.length){
    for(const p of all)leave(p,r.won?'Expedição concluída.':r.floor?'Torre Sem Topo: você parou no andar '+r.floor+'. Volte e recomece da última varanda.':t>=r.end?'O tempo da expedição acabou.':'O grupo caiu. Descansem e tentem de novo.')
    clear(r);runs.delete(room);continue
   }
   stepAllies(r,t,group,{crew,open:api.open,inHazard})
   if(r.won)continue
   if(r.coop||r.fortress){
    // Permite pequena oscilação de rede, mas não deixa concluir sozinho.
    if(group.length<2){r.missingSince??=t;if(t-r.missingSince>=15000){for(const p of all)leave(p,kinds[r.kind].name+' exige dois heróis vivos. A expedição foi encerrada.');clear(r);runs.delete(room)};continue}
    r.missingSince=null
   }
   for(let i=r.hazards.length-1;i>=0;i--){
    const h=r.hazards[i]
    if(t<h.at)continue
    if(!h.hit){h.hit=true;for(const p of group)if(inHazard(h,p))damage(p,h.damage,t,h.element);if(!h.hurt){h.hurt=true;for(const a of r.allies)if(!a.down&&inHazard(h,a)){a.hp-=Math.ceil(h.damage*(a.role==='escudo'?.6:.9));a.flash=t}}}
    if(t>h.at+700)r.hazards.splice(i,1)
   }
   // A ventania pode derrubar o herói no mesmo ciclo em que o sino toca.
   if(r.kind==='torreceu'&&!group.some(live)||(r.coop||r.fortress)&&group.filter(live).length<2)continue
   for(const m of crew(r))if(m!==r.boss&&!m.still)chase(r,m,group,m.strike?.range>100?.8:1.3)
   const script=scripts[r.kind]
   if(script){
    const end=script.tick(r,t,group,api)
    if(end==='next'){revive(group,t);stage(r,r.stage+1,t)}else if(end==='win')win(r,t)
    continue
   }
   if(!r.boss){crewStage(r,t,group);continue}
   if(r.boss.h<=0){
    if(r.kind==='galeao'&&r.stage<2){
     revive(group,t);stage(r,r.stage+1,t)
    }else win(r,t)
    continue
   }
   phases(r,t,group)
   if(r.boss.sea!=='rei')chase(r,r.boss,group,1.5)
   if(t>=r.next)attack(r,t,group)
  }
 }
 function view(p,t){
  const r=get(p)
  if(!r?.ids.has(p.id))return null
  const b=r.boss
  return {kind:r.kind,name:kinds[r.kind].name,hall:r.hall,stage:r.stage,phase:r.phase,text:r.text,end:r.end,won:r.won,prize:r.won?p.seaPrize:null,
   boss:b&&{id:b.id,label:b.label,h:Math.max(0,b.h),max:b.max,shield:!!b.shield},bells:r.bells.map(({x,y,rung})=>({x,y,on:rung>t})),
   lamps:r.lamps&&r.lamps.map(({x,y,hue,on})=>({x,y,hue,on})),show:r.show||null,pair:r.pair&&r.pair.map(m=>({id:m.id,label:m.label,h:Math.max(0,m.h),max:m.max})),fly:!!r.fly,props:r.props||null,extra:r.extra||null,
   ...(r.grade?{grade:r.grade}:{}),...(r.theme?{theme:G.themes.indexOf(r.theme),twists:r.twists.map(q=>q.key)}:{}),...(r.coop?{coop:true,task:r.task.key}:{}),...(r.mythic?{mythic:true,route:r.mythicRoute,week:r.mythicWeek,bonus:r.cfg.bonus}:{}),...(r.fortress?{fortress:true,path:r.path?.id||null}:{}),
   whirl:r.kind==='trono'&&r.phase===2,hazards:r.hazards.map(({id,shape,x,y,u,v,radius,start,at,element,safe,of,inner,w,h})=>({inner,w,h,id,of,shape,x,y,u,v,radius,start,at,element,safe}))}
 }
 function mythicHit(p,m,amount){
  const r=get(p)
  if(r?.fortress&&r.stage===2&&r.ids.has(p.id)&&amount>0&&m===r.boss)r.fortressHits.add(p.id)
  if(r?.mythic&&r.stage===2&&r.ids.has(p.id)&&amount>0&&(m===r.boss||r.anchors?.includes(m)))r.mythicParticipants.add(p.id)
 }
 return {start,ally,mythicHit,canStrike:(p,t)=>{const r=get(p);return !r?.fortress||r.ids.has(p.id)&&!r.won&&party(r).filter(a=>online(a,t)).length>=rules.fortaleza.min&&t<r.end},allies:p=>get(p)?.allies||[],tick,view,leave,runs,kinds,
  open:(p,x,y)=>{const r=get(p);return !!r&&realmOf(r).halls[r.hall].open(x,y)},
  recover(p){if(p.room>=EXP&&!get(p)?.ids.has(p.id))leave(p,'A expedição anterior terminou.')}}
}
