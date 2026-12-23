// Coliseu de Bellara no servidor: inscrição, salas, ondas, placar, avanço, prêmios e coroa da semana.
import {randomUUID} from 'node:crypto'
import './rules.js'
import {enterTraining,leaveTraining} from './instance-return.mjs'
import {breakCast} from './casting.mjs'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function bellara({data,players,mobs,messages,earn,stop,save,persist,down,random=Math.random}){
 const B=rules.bella,kept=obj(data.bella),guild=n=>(data.guilds||[]).find(g=>g.name===n),row=q=>q&&typeof q.name==='string'&&num(q.score)?[{name:q.name,score:num(q.score),guild:typeof q.guild==='string'?q.guild:'',ids:(Array.isArray(q.ids)?q.ids:[]).filter(v=>typeof v==='string')}]:[]
 const okThemes=q=>Array.isArray(q)&&q.length===3&&q.every(k=>B.theme(k))
 const world=data.bella={week:Number.isInteger(kept.week)?kept.week:null,board:(Array.isArray(kept.board)?kept.board:[]).flatMap(row),crown:typeof kept.crown==='string'?kept.crown:'',themes:okThemes(kept.themes)?kept.themes:[...B.usual],due:Object.fromEntries(Object.entries(obj(kept.due)).filter(([,n])=>num(n))),best:row(kept.best)[0]||null}
 const lists=new Map(),runs=new Map(),checked=new WeakSet(),byId=id=>{for(const a of players.values())if(a.id===id)return a},online=(p,t)=>p&&t-p.last<6000,note=(p,text)=>{p.bellaNote={text,at:Date.now()}}
 let opened=0,told=0
 function prepare(p){
  if(!checked.has(p)){checked.add(p);delete p.bellaNote;if(p.laurels!==undefined)p.laurels=B.laurels(p);if(p.bellaGot!==undefined)p.bellaGot=B.got(p).filter(id=>B.shop.some(q=>q.id===id&&q.tint))}
  const n=world.due[p.id];if(n){delete world.due[p.id];p.laurels=B.laurels(p)+n;note(p,'Sua equipe foi a melhor da semana no Coliseu: +'+n+' louros.');persist()}
 }
 // ---- Inscrição. Quem está em grupo entra com ele; os outros se juntam na primeira sala com vaga.
 function sign(p,t){
  if(lists.has(p.id)){lists.delete(p.id);return 'Inscrição cancelada.'}
  if(p.level<B.level)return 'O Coliseu pede nível '+B.level+'.'
  if(!B.open(t))return 'As inscrições abrem 5 minutos antes. A próxima partida é em '+Math.ceil((B.start(t)-t)/60000)+' min.'
  if(!rules.feud.free(p))return 'Inscreva-se de um lugar seguro, fora de expedições.'
  lists.set(p.id,B.start(t));return 'Inscrito! Fique em um lugar seguro na hora.'
 }
 function begin(t){
  const all=[...lists.keys()].map(byId).filter(p=>online(p,t)&&rules.feud.free(p)&&p.level>=B.level);lists.clear();if(!all.length)return
  const teams=[],loose=[];for(const list of Map.groupBy(all,p=>p.squad||p.id).values())for(let i=0;i<list.length;i+=B.size){const part=list.slice(i,i+B.size);(part.length>1||part[0].squad?teams:loose).push(part)}
  for(const [p] of loose){const open=teams.find(q=>q.loose&&q.length<B.size);if(open)open.push(p);else teams.push(Object.assign([p],{loose:true}))}
  for(let i=0;i<teams.length;i+=B.halls)start(teams.slice(i,i+B.halls),t)
 }
 function start(teams,t){
  const run={id:'bella-'+randomUUID(),stage:0,round:0,halls:[],until:t+B.rest,fight:false,homes:new Map(),names:[...B.names].sort(()=>random()-.5)}
  for(let i=0;i<B.halls;i++){const q=teams[i];run.halls.push(q?{match:run.id+'-'+i,ids:q.map(p=>p.id),name:title(q),score:0,combo:0,at:0,mobs:[],in:true}:{name:run.names.pop(),score:0,ghost:true,in:true})}
  runs.set(run.id,run);for(const [i,q] of teams.entries())for(const p of q)enter(run,run.halls[i],p,t);messages.push('◈ O Coliseu de Bellara começou com '+teams.length+(teams.length>1?' equipes.':' equipe.'))
 }
 const title=q=>{const g=q[0].guild;return q.length>1&&g&&q.every(p=>p.guild===g)?g:q.length>1?'Equipe de '+q[0].name:q[0].name}
 function enter(run,h,p,t){run.homes.set(p.id,enterTraining(p));Object.assign(p,{match:h.match,team:0,room:B.room,queue:0,out:false,summon:null,hot:null,root:0,guard:t+3000});delete p.aloft;delete p.emote;p.cool?.fill(0);p.cd?.fill(0);fresh(h,p,t)}
 function fresh(h,p,t){breakCast(p,'Conjuração interrompida.');const m=rules.stats(p),n=h.ids.indexOf(p.id);p.hp=m.hp;p.mp=m.mp;p.out=false;p.guard=t+2000;p.x=(n%2?-1:1)*24;p.y=(n>1?-1:1)*18;stop(p)}
 function release(run,p){const q=run.homes.get(p.id)||{room:0,x:0,y:0};run.homes.delete(p.id);if(!leaveTraining(p)){Object.assign(p,{match:null,out:false,down:0,room:q.room,x:q.x,y:q.y,hot:null,summon:null,root:0,guard:0});stop(p)}}
 const clear=h=>{for(const m of h.mobs||[]){const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1)}if(h.mobs)h.mobs=[]},people=h=>(h.ids||[]).map(byId).filter(p=>p?.match===h.match)
 // ---- Ondas.
 function spawn(run,h,t,big){
  const S=B.stages[run.stage],team=people(h),q=B.theme(world.themes[run.stage]),a=random()*6.283,v=big?3:Math.min(2,Math.floor(random()*3)),k=big?B.boss:B.kinds[v],atk=team.reduce((n,p)=>n+rules.stats(p).atk,0)/Math.max(1,team.length)
  const m={id:'bel'+Math.random().toString(36).slice(2,10),room:B.room,match:h.match,x:Math.round(205*Math.cos(a)),y:Math.round(112*Math.sin(a)),tier:1,reach:0,scripted:true,respawn:Infinity,bella:v,show:q.z,label:big?'Campeão de '+q.name:rules.provinces[q.z].fauna[v].name,...(big?{elite:true}:{})};m.h=m.max=Math.ceil(atk*k.hp*S.hp*B.share(h.ids.length));h.mobs.push(m);mobs.push(m)
 }
 function hall(run,h,t){
  const S=B.stages[run.stage],since=t-run.from
  for(const p of people(h))if(!online(p,t)){h.ids=h.ids.filter(id=>id!==p.id);release(run,p);save(p)}
  if(!h.ids.length){clear(h);h.in=false;return}
  const team=people(h).filter(p=>!p.out)
  for(const m of h.mobs.filter(m=>m.h<=0)){const pts=(m.bella===3?B.boss:B.kinds[m.bella]).points;h.combo=t-h.at<B.combo.ms?Math.min(B.combo.most,h.combo+1):0;h.at=t;h.score+=Math.round(pts*(1+h.combo*B.combo.step));h.mobs=h.mobs.filter(o=>o!==m);const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1)}
  if(!team.length)return
  if(t>=(h.next||0)&&h.mobs.length<B.crowd(h.ids.length)){h.next=t+S.gap/Math.sqrt(h.ids.length);spawn(run,h,t)}
  if(since>=B.bossAt&&h.boss!==run.round){h.boss=run.round;spawn(run,h,t,true)}
  for(const m of h.mobs){
   const k=m.bella===3?B.boss:B.kinds[m.bella]
   if(m.blast){if(t<m.blast.at)continue;for(const p of team)if(d(p,m.blast)<=m.blast.radius)hurt(p,k.blast*S.hit,t);m.impact={...m.blast,at:t};m.blast=null;continue}
   if(m.root>t)continue;const p=team.reduce((a,b)=>d(b,m)<d(a,m)?b:a),n=d(p,m)
   if(k.blast&&t>=(m.nextBlast||0)&&n<150){m.nextBlast=t+k.every;m.blast={x:p.x,y:p.y,at:t+k.wind,radius:k.radius};continue}
   if(n>25){let ux=(p.x-m.x)/n,uy=(p.y-m.y)/n;for(const o of h.mobs)if(o!==m){const s=d(o,m);if(s<20){ux+=(m.x-o.x)/(s||1)*.6;uy+=(m.y-o.y)/(s||1)*.6}}const u=Math.hypot(ux,uy)||1;m.x=Math.round(Math.max(-215,Math.min(215,m.x+ux/u*k.speed))*10)/10;m.y=Math.round(Math.max(-118,Math.min(118,m.y+uy/u*k.speed))*10)/10}
   else if(t>=(m.nextHit||0)){m.nextHit=t+1300;m.hitAt=t;hurt(p,k.hit*S.hit,t)}
  }
 }
 function hurt(p,n,t){if(p.out)return;p.hp-=Math.ceil(rules.stats(p).hp*n*(p.guard>t?.35:1));p.flash=t;if(p.hp<=0)down(p,t)}
 // Equipe do reino que preenche uma sala vazia: pontua perto do que uma equipe de verdade faz.
 const ghost=run=>Math.round((B.par/B.stages[run.stage].hp)*(.55+random()*.5))
 function advance(run,t){
  if(!run.fight){run.fight=true;run.from=t;run.until=t+B.round;for(const h of run.halls)if(h.in&&!h.ghost){for(const p of people(h))fresh(h,p,t);h.next=t;h.combo=0}return}
  run.fight=false;run.until=t+B.rest;run.round++
  for(const h of run.halls)if(h.in&&h.ghost)h.score+=ghost(run);for(const h of run.halls)if(!h.ghost){clear(h);if(h.in)for(const p of people(h))fresh(h,p,t)}
  run.done=(run.done||0)+1;const S=B.stages[run.stage];if(run.done<S.rounds)return
  run.done=0;const rank=run.halls.filter(h=>h.in).sort((a,b)=>b.score-a.score||!!a.ghost-!!b.ghost)
  if(run.stage===2){pay(run,rank[0],2,t);return finish(run,rank[0],t)}
  for(const h of rank.slice(S.keep)){h.in=false;h.fell=run.stage;pay(run,h,run.stage,t)}
  run.stage++;if(!run.halls.some(h=>h.in&&!h.ghost))finish(run,rank[0],t)
 }
 function pay(run,h,stage,t){
  if(h.ghost)return;const q=B.prize[stage],day=Math.floor(t/86400000);record(h)
  for(const p of people(h)){release(run,p);if(p.bellaDay?.day!==day)p.bellaDay={day,n:0};const text=(stage===2?'Campeões do Coliseu! ':'Fim da etapa '+(stage+1)+'. ')+h.score+' pontos'
   if(p.bellaDay.n<B.paid){p.bellaDay.n++;p.gold+=q.gold;earn(p,q.xp*p.level);p.laurels=B.laurels(p)+q.laurels;note(p,text+': +'+q.gold+' ouro e '+q.laurels+(q.laurels>1?' louros.':' louro.'))}else note(p,text+'. Os prêmios de hoje já acabaram.');if(h.score>num(p.bellaBest))p.bellaBest=h.score}
  persist()
 }
 function record(h){const team=people(h),g=team.length>=B.crownSize&&team[0].guild&&team.every(p=>p.guild===team[0].guild)?team[0].guild:'',r={name:h.name,score:h.score,guild:g,ids:team.map(p=>p.id)};if(!r.score||!team.length)return;const key=q=>q.guild?'guild:'+q.guild:'team:'+q.ids.slice().sort().join(',');const old=world.board.find(q=>key(q)===key(r));if(old){if(old.score<r.score)Object.assign(old,r)}else world.board.push(r);world.board.sort((a,b)=>b.score-a.score);world.board.length=Math.min(60,world.board.length);if(r.score>(world.best?.score||0))world.best=r}
 function finish(run,win,t){for(const h of run.halls){clear(h);for(const p of people(h)){release(run,p);save(p)}}runs.delete(run.id);messages.push('◈ '+win.name+' venceu o Coliseu com '+win.score+' pontos.')}
 // Virada da semana: a melhor equipe ganha louros; a melhor guilda leva a coroa e escolhe as criaturas.
 function turn(t){
  const week=rules.seasons.week(t);if(world.week===week)return
  if(world.week!=null){const best=world.board[0],g=world.board.find(q=>q.guild&&guild(q.guild));if(best)for(const id of best.ids)world.due[id]=num(world.due[id])+B.crown;world.crown=g?.guild||'';world.themes=[...B.usual];world.board=[];if(best)messages.push('◈ Semana do Coliseu: '+best.name+', com '+best.score+' pontos.'+(world.crown?' '+world.crown+' escolhe as próximas criaturas.':''))}
  world.week=week;persist()
 }
 const runOf=p=>{for(const r of runs.values())for(const h of r.halls)if(h.ids?.includes(p.id)&&p.match===h.match)return [r,h]}
 let last=0,slow=0
 function tick(t){
  if(t-last<100)return;last=t
  const s=B.start(t);if(!opened)opened=s;if(t>=opened){opened=s;begin(t)}
  for(const r of [...runs.values()]){if(r.fight)for(const h of r.halls)if(h.in&&!h.ghost)hall(r,h,t)
   if(!r.halls.some(h=>h.in&&!h.ghost)){finish(r,[...r.halls].sort((a,b)=>b.score-a.score)[0],t);continue}
   if(t>=r.until||r.fight&&r.halls.every(h=>!h.in||h.ghost||people(h).every(p=>p.out)))advance(r,t)}
  if(B.open(t)&&told!==s){told=s;messages.push('◈ Inscrições abertas no Coliseu de Bellara: Reino → Coliseu.')}
  if(t>=slow){slow=t+30000;turn(t)}
 }
 function action(p,{op,id,list},t){
  if(op==='bellaSign')return sign(p,t)
  if(op==='bellaLeave'){const q=runOf(p);if(!q)return 'Você não está no Coliseu.';q[1].ids=q[1].ids.filter(v=>v!==p.id);release(q[0],p);save(p);return 'Você deixou o Coliseu.'}
  if(op==='bellaThemes'){if(!world.crown||p.guild!==world.crown||guild(p.guild)?.members[0]!==p.id)return 'Só o líder da guilda coroada escolhe as criaturas.';if(!okThemes(list))return 'Escolha três criaturas.';world.themes=[...list];persist();messages.push('◈ '+world.crown+' mudou as criaturas do Coliseu.');return 'Criaturas escolhidas.'}
  const q=B.shop.find(q=>q.id===id);if(!q)return 'Item desconhecido.';if(q.tint&&B.got(p).includes(id))return 'Você já tem.';if(B.laurels(p)<q.price)return 'Custa '+q.price+' louros.'
  p.laurels-=q.price;if(q.tint)p.bellaGot=[...B.got(p),id];else{p.geo=rules.geo.have(p);p.geo[q.geo[0]]+=q.geo[1]}save(p);return q.name+'.'
 }
 function live(p,t){const q=runOf(p);if(!q)return;const [r,h]=q;return {stage:r.stage,round:(r.done||0)+(r.fight?1:0),fight:r.fight,until:r.until,combo:t-h.at<B.combo.ms?h.combo:0,halls:r.halls.map(o=>({name:o.name,score:o.score,in:o.in,ghost:o.ghost,me:o===h}))}}
 const view=(p,t)=>({board:world.board.slice(0,10).map(({name,score,guild})=>({name,score,guild})),best:world.best&&{name:world.best.name,score:world.best.score},crown:world.crown,themes:world.themes,lead:!!world.crown&&p.guild===world.crown&&guild(p.guild)?.members[0]===p.id}),mine=p=>lists.has(p.id)?{n:lists.size}:lists.size?{n:lists.size,out:true}:undefined
 return {prepare,action,tick,live,view,mine,world,runs,lists,playing:p=>!!runOf(p)}
}
export const isBella=op=>['bellaSign','bellaLeave','bellaThemes','bellaBuy'].includes(op)
