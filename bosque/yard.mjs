// Baú da arena e bonecos de treino no servidor.
import {randomUUID} from 'node:crypto'
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function yard({data,players,mobs,matches,messages,down,persist,random=Math.random}){
 const C=rules.chest,D=rules.dummy,note=(p,text)=>{p.yardNote={text,at:Date.now()}}
 // ---- Baú. Vive junto da partida: m.chest = {open por quem, at em que aparece}.
 const vex=(p,damage,t)=>p.opening&&p.opening.end>t?Math.ceil(damage*C.harm):damage
 function open(p,t){
  const m=matches.get(p.match),c=m?.chest;if(!c||c.at>t)return 'Não há baú agora.'
  if(p.out||p.down)return
  if(d(p,c)>C.range)return 'Chegue perto do baú.';if(c.by)return 'Alguém já está abrindo.'
  p.gx=p.x;p.gy=p.y;p.auto=null;c.by=p.id;p.opening={at:t,end:t+C.ms,x:p.x,y:p.y};return 'Abrindo… você recebe '+Math.round(C.harm*100-100)+'% mais dano.'
 }
 function halt(p){if(!p.opening)return;const c=matches.get(p.match)?.chest;if(c?.by===p.id)c.by=null;delete p.opening}
 const drop=(m)=>{if(m.mimic){const i=mobs.indexOf(m.mimic);if(i>=0)mobs.splice(i,1);m.mimic=null}}
 function prize(m,p,t){
  let r=random(),k='monstro';for(const [name,n] of C.luck){if(r<n){k=name;break}r-=n}
  const s=rules.stats(p);m.chest={x:0,y:(random()<.5?-1:1)*46,at:t+C.every,by:null}
  if(k==='vida'){p.hp=Math.min(s.hp,p.hp+Math.ceil(s.hp*C.heal));p.blessed=t;note(p,'Poção! +'+Math.round(C.heal*100)+'% da vida.')}
  else if(k==='mana'){p.mp=s.mp;p.cd.fill(0);p.cool.fill(0);note(p,'Elixir! Mana cheia e recargas zeradas.')}
  else{drop(m);const x={id:'mimico-'+randomUUID().slice(0,8),room:14,match:m.id,x:p.x+18,y:p.y,tier:1,reach:0,scripted:true,respawn:Infinity,label:'Mímico',mimic:true,until:t+C.mimic.ms,prey:p.id};x.h=x.max=Math.ceil(s.atk*C.mimic.hp);m.mimic=x;mobs.push(x);note(p,'Era um mímico!')}
 }
 const seen=new Map()
 function arena(t){
  for(const [id,m] of seen)if(!matches.has(id)){drop(m);for(const p of m.members)delete p.opening;seen.delete(id)}
  for(const m of matches.values()){
   seen.set(m.id,m);m.chest??={x:0,y:0,at:t+C.first,by:null}
   for(const p of m.members)if(p.opening){if(p.out||p.down||p.match!==m.id||d(p,p.opening)>3||p.root>t)halt(p);else if(t>=p.opening.end){delete p.opening;prize(m,p,t)}}
   const x=m.mimic;if(!x)continue;if(x.h<=0||t>=x.until){drop(m);continue}
   const prey=m.members.filter(p=>!p.out&&!p.down&&p.match===m.id).sort((a,b)=>d(a,x)-(a.id===x.prey?200:0)-d(b,x)+(b.id===x.prey?200:0))[0];if(!prey||x.root>t)continue
   const n=d(prey,x);if(n>26){x.x+=(prey.x-x.x)/n*Math.min(n,3.6);x.y+=(prey.y-x.y)/n*Math.min(n,3.6)}else if(t>=(x.next||0)){x.next=t+C.mimic.every;x.hitAt=t;prey.hp-=Math.ceil(rules.stats(prey).hp*C.mimic.hit*(prey.guard>t?.35:1));prey.flash=t;if(prey.hp<=0)down(prey,t)}
  }
 }
 // ---- Bonecos: nunca caem, nada rendem. Um teste de 30 s soma o dano; o maior golpe vale sempre.
 const kept=obj(data.yard),rows=v=>(Array.isArray(v)?v:[]).filter(q=>q&&typeof q.id==='string'&&typeof q.name==='string'&&num(q.n)).map(q=>({id:q.id,name:q.name,job:num(q.job),n:num(q.n)}))
 const world=data.yard={week:Number.isInteger(kept.week)?kept.week:null,hit:rows(kept.hit),sum:rows(kept.sum),best:rows([kept.best])[0]||null},runs=new WeakMap(),dolls=D.spots.map((q,i)=>({id:'boneco-'+i,room:D.room,x:q.x,y:q.y,h:1e6,max:1e6,tier:1,reach:0,scripted:true,dummy:true,label:'Boneco de treino'}));mobs.push(...dolls)
 let dirty=false
 function put(list,p,n){const q=list.find(r=>r.id===p.id);if(q){if(n<=q.n)return false;Object.assign(q,{n,name:p.name,job:p.job})}else list.push({id:p.id,name:p.name,job:p.job,n});list.sort((a,b)=>b.n-a.n);list.length=Math.min(list.length,200);dirty=true;return true}
 function hit(p,a,damage,t){
  a.h=a.max;a.flash=t;const n=Math.floor(damage),r=runs.get(p);if(!(n>0))return;p.dollHit=n
  if(put(world.hit,p,n)&&n>(world.best?.n||0)){world.best={id:p.id,name:p.name,job:p.job,n};messages.push('✦ '+p.name+' deu o golpe mais forte já visto no boneco: '+n+'.')}
  if(r&&t<r.end){r.sum+=n;r.most=Math.max(r.most,n);r.hits++}
 }
 function start(p,t){if(!D.near(p))return 'Os bonecos ficam na Vila do Cedro.';runs.set(p,{end:t+D.ms,sum:0,most:0,hits:0});return 'Valendo! Bata por '+D.ms/1000+' segundos.'}
 let last=0
 function tick(t){
  arena(t);if(t-last<250)return;last=t
  const week=rules.seasons.week(t);if(world.week!==week){Object.assign(world,{week,hit:[],sum:[]});dirty=true}
  for(const p of players.values()){const r=runs.get(p);if(!r)continue;if(!D.near(p)){runs.delete(p);note(p,'Você se afastou. O teste parou.')}else if(t>=r.end){runs.delete(p);if(r.sum)put(world.sum,p,r.sum);note(p,r.sum?'Teste: '+r.sum+' de dano, '+Math.round(r.sum/D.ms*1000)+' por segundo. Maior golpe: '+r.most+'.':'Nenhum golpe acertou.');p.dollLast={sum:r.sum,most:r.most,hits:r.hits}}}
  if(dirty&&t%2000<300){dirty=false;persist()}
 }
 const checked=new WeakSet();function prepare(p){if(checked.has(p))return;checked.add(p);for(const k of ['opening','yardNote','dollHit','dollLast'])delete p[k]}
 function view(p,t){const m=matches.get(p.match),r=runs.get(p),top=list=>list.slice(0,D.board).map(({name,job,n})=>({name,job,n}));return {...(m?.chest?{chest:{x:m.chest.x,y:m.chest.y,at:m.chest.at,by:m.chest.by}}:{}),...(D.near(p)?{hit:top(world.hit),sum:top(world.sum),best:world.best&&{name:world.best.name,n:world.best.n},...(r?{run:{end:r.end,sum:r.sum}}:{})}:{})}}
 return {open,halt,vex,hit,start,tick,prepare,view,world}
}
export const isYard=op=>['chestOpen','dummyStart'].includes(op)
