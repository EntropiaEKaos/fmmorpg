// Caminho no servidor: troca de classe sem perder nada e padrinhos com presentes por nível.
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function calling({data,players,messages,stop,save,persist,account=()=>null}){
 const S=rules.second,T=rules.tutor,checked=new WeakSet(),asks=new Map(),note=(p,text)=>{p.callNote={text,at:Date.now()}},byId=id=>{for(const a of players.values())if(a.id===id)return a}
 const kept=obj(data.tutors),world=data.tutors={links:Object.fromEntries(Object.entries(obj(kept.links)).filter(([,q])=>q&&typeof q.id==='string'&&typeof q.name==='string'&&typeof q.pupil==='string').map(([k,q])=>[k,{id:q.id,name:q.name,pupil:q.pupil,level:num(q.level),paid:(Array.isArray(q.paid)?q.paid:[]).filter(n=>T.steps.includes(n))}])),due:Object.fromEntries(Object.entries(obj(kept.due)).filter(([,l])=>Array.isArray(l)).map(([k,l])=>[k,l.filter(q=>q&&T.steps.includes(q.n)&&typeof q.name==='string')]))}
 const fresh=()=>({level:S.start,xp:0,talents:[0,0,0],path:-1,depth:0,discipline:[],grimoire:{known:[],equipped:null},worn:Array(6).fill(null)})
 function prepare(p){
  if(!checked.has(p)){
   checked.add(p);delete p.callNote;if(p.tutored!==undefined)p.tutored=T.done(p)
   if(p.classes!==undefined){const list=Object.entries(obj(p.classes)).filter(([k,q])=>rules.classes[k]&&+k!==p.job&&num(obj(q).level)>0);if(list.length){const [k,q]=list[0],row=fresh();for(const f of S.fields)if(q[f]!==undefined)row[f]=q[f];row.level=num(q.level);row.xp=num(q.xp);if(!Array.isArray(row.worn)||row.worn.length!==6)row.worn=Array(6).fill(null);if(!Array.isArray(row.talents))row.talents=[0,0,0];p.classes={[k]:row}}else delete p.classes}
   bind(p)
  }
  const l=world.due[p.id];if(l?.length){delete world.due[p.id];for(const q of l)gift(p,'mentor',q.n,q.name);save(p);persist()}
 }
 // ---- Segunda classe.
 function ready(p,t){if(!S.place(p))return 'Mude de classe em uma cidade, vila ou em casa.';if(t-Math.max(p.flash||0,p.at||0,p.grimContact||0)<8000)return 'Espere 8 segundos sem combate.';if(p.haul||p.loot)return 'Termine a viagem na estrada primeiro.';if(p.stand||p.rod||p.aloft||p.lift)return 'Termine o que está fazendo primeiro.'}
 function swap(p,job,row,t){
  const mine={};for(const f of S.fields)if(p[f]!==undefined){mine[f]=p[f];delete p[f]}const before=rules.stats({...p,...mine}),hp=p.hp/before.hp,mp=p.mp/before.mp
  p.classes={[p.job]:mine};Object.assign(p,fresh(),row);p.job=job
  // Peça vendida enquanto a classe descansava deixa o espaço vazio.
  p.worn=p.worn.map(id=>id&&p.pack.some(o=>o.id===id)?id:null);p.summon=null;p.hot=null;p.rite=null;p.jobAt=t+S.rest;stop(p);const s=rules.stats(p);p.hp=Math.max(1,Math.min(s.hp,Math.round(s.hp*Math.min(1,hp))));p.mp=Math.max(0,Math.min(s.mp,Math.round(s.mp*Math.min(1,mp))));p.blessed=t;save(p)
 }
 function learn(p,job,t){
  if(S.has(p))return 'Seu herói já tem duas classes.';if(p.level<S.level)return 'A segunda classe abre no nível '+S.level+'.';if(!Number.isInteger(job)||!rules.classes[job]||job===p.job)return 'Escolha outra classe.';const no=ready(p,t);if(no)return no;if(p.gold<S.cost)return 'Custa '+S.cost+' de ouro.'
  p.gold-=S.cost;const old=rules.classes[p.job][0];swap(p,job,fresh(),t);messages.push('⇄ '+p.name+' agora também é '+rules.classes[job][0]+'.');return 'Você agora é '+rules.classes[job][0]+' de nível '+S.start+'. Seu '+old+' está guardado.'
 }
 function change(p,t){const o=S.other(p);if(!o)return 'Você só tem uma classe.';const no=ready(p,t);if(no)return no;if(num(p.jobAt)>t)return 'Espere '+Math.ceil((p.jobAt-t)/1000)+' s para trocar de novo.';const row={...o};delete row.job;swap(p,o.job,row,t);return 'Você agora é '+rules.classes[p.job][0]+' de nível '+p.level+'.'}
 // ---- Padrinho.
 const pupils=p=>Object.entries(world.links).filter(([,q])=>q.id===p.id)
 function bind(p){const l=world.links[p.id];if(l){p.tutor={id:l.id,name:l.name}}else delete p.tutor}
 function gift(p,kind,n,name){const [gold,[k,m]]=T.prize[kind][n];p.gold+=gold;p.geo=rules.geo.have(p);p.geo[k]+=m;if(kind==='mentor'&&n===T.end)p.tutored=T.done(p)+1;note(p,'✿ '+(kind==='mentor'?name+' chegou ao nível '+n:'Nível '+n+' com '+name)+': +'+gold+' de ouro e '+m+' geodo '+rules.geo.kinds[k].name+'.')}
 function fits(m,q){
  if(rules.second.top(m)<T.mentor)return 'O padrinho precisa ser nível '+T.mentor+'.';if(rules.second.top(q)>T.pupil)return 'O aprendiz precisa estar no nível '+T.pupil+' ou menos.';if(world.links[q.id])return q.name+' já tem padrinho.';if(q.taught)return q.name+' já teve um padrinho.';if(world.links[m.id])return m.name+' ainda é aprendiz.';if(pupils(m).length>=T.most)return m.name+' já tem '+T.most+' aprendizes.'
  const a=account(m),b=account(q);if(a&&a===b)return 'Padrinho e aprendiz precisam ser de contas diferentes.'
 }
 function ask(p,id,t){
  const a=typeof id==='string'&&byId(id);if(!a||a===p||t-a.last>6000||!rules.sameSpace(p,a)||d(p,a)>T.range)return 'Cheguem mais perto.';if(p.match)return 'Agora não.';const pupil=rules.second.top(p)<rules.second.top(a),no=pupil?fits(a,p):fits(p,a);if(no)return no;const old=asks.get(a.id);if(old&&old.until>t&&old.id!==p.id)return a.name+' está respondendo outro pedido.'
  asks.set(a.id,{id:p.id,name:p.name,pupil,until:t+T.ask});note(a,'✿ '+p.name+(pupil?' quer ser seu aprendiz.':' quer ser seu padrinho.')+' Veja na Agenda.');return 'Pedido enviado a '+a.name+'.'
 }
 function answer(p,ok,t){
  const q=asks.get(p.id);if(!q||q.until<t)return 'O pedido expirou.';asks.delete(p.id);const a=byId(q.id);if(!a)return 'A outra pessoa saiu.';if(ok!==true){note(a,p.name+' não aceitou agora.');return 'Pedido recusado.'}
  const [m,s]=q.pupil?[p,a]:[a,p],no=fits(m,s);if(no)return no;world.links[s.id]={id:m.id,name:m.name,pupil:s.name,level:s.level,paid:T.steps.filter(n=>n<=s.level)};s.taught=true;bind(s);save(s);persist();messages.push('✿ '+m.name+' agora é padrinho de '+s.name+'.');note(a,'✿ '+p.name+' aceitou!');return '✿ '+m.name+' é padrinho de '+s.name+'.'
 }
 function part(p,id){
  if(world.links[p.id]){const m=byId(world.links[p.id].id);delete world.links[p.id];bind(p);if(m)note(m,p.name+' seguiu sozinho.');save(p);persist();return 'Você segue sem padrinho.'}
  const l=typeof id==='string'&&world.links[id];if(!l||l.id!==p.id)return 'Laço não encontrado.';delete world.links[id];const s=byId(id);if(s){bind(s);note(s,p.name+' não é mais seu padrinho.');save(s)}persist();return 'Você não é mais padrinho de '+l.pupil+'.'
 }
 // Confere níveis e distância a cada 2 segundos. Presente do padrinho espera se ele não estiver no jogo.
 let next=0
 function tick(t){
  if(t<next)return;next=t+2000;let dirty=false;for(const [k,q] of asks)if(q.until<t)asks.delete(k)
  for(const s of players.values()){
   const l=world.links[s.id];if(!l)continue;const m=byId(l.id);l.level=s.level;const near=!!m&&!m.down&&rules.sameSpace(m,s)&&d(m,s)<=T.near;if(s.tutor&&!!s.tutor.near!==near)s.tutor={id:l.id,name:l.name,...(near?{near:true}:{})}
   for(const n of T.steps)if(s.level>=n&&!l.paid.includes(n)){l.paid.push(n);dirty=true;gift(s,'pupil',n,l.name);save(s);if(m){gift(m,'mentor',n,s.name);save(m)}else(world.due[l.id]??=[]).push({n,name:s.name})}
   if(s.level>=T.end){delete world.links[s.id];bind(s);dirty=true;save(s);messages.push('✿ '+s.name+' se formou com '+l.name+'!')}
  }
  if(dirty)persist()
 }
 const boost=(p,xp)=>{const n=S.bonus(p)+T.bonus(p);return n?xp*(1+n/100):xp}
 function action(p,{op,id,i,ok},t){if(op==='classLearn')return learn(p,i,t);if(op==='classSwap')return change(p,t);if(op==='tutorAsk')return ask(p,id,t);if(op==='tutorAnswer')return answer(p,ok,t);return part(p,id)}
 function view(p,t){const q=asks.get(p.id);return {...(q&&q.until>t?{ask:{name:q.name,pupil:q.pupil}}:{}),pupils:pupils(p).map(([id,q])=>({id,name:q.pupil,level:q.level}))}}
 return {prepare,action,tick,view,boost,world,asks}
}
export const isCalling=op=>['classLearn','classSwap','tutorAsk','tutorAnswer','tutorEnd'].includes(op)
