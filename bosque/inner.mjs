// Força interior e espírito guardião no servidor. Ondas e bônus ficam na memória; medidor, espírito e recarga vão no herói.
import './rules.js'
const live=new WeakMap(),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pvp=p=>rules.evolution?.pvp(p)??true
const state=p=>{let s=live.get(p);if(!s)live.set(p,s={sharp:0,boost:0,until:0,guard:0,shell:0,waves:[],last:0,seen:0,busy:false});return s}
// Dano que sai, só contra monstros.
export function innerStrike(p,damage,t){
 const s=live.get(p);if(!s||damage<=0||pvp(p))return damage
 let k=1;if(s.until>t)k+=s.boost/100
 if(s.sharp>t&&!s.busy){s.sharp=0;k+=rules.inner.strike.boost/100}
 return k===1?damage:Math.round(damage*k)
}
// Dano que entra: junto da carapaça e dos marcos.
export function innerGuard(p,damage,t){const s=live.get(p);return s&&s.shell>t&&damage>0&&!pvp(p)?Math.max(1,Math.round(damage*(1-s.guard/100))):damage}
export function inner({players,act,save}){
 let find=()=>null
 const I=()=>rules.inner,G=()=>rules.spirits
 const team=(p,r)=>[...players.values()].filter(a=>!a.down&&!a.out&&!pvp(a)&&(a===p||p.squad&&a.squad===p.squad)&&rules.sameSpace(p,a)&&(!rules.wings||rules.wings.reach(p,a))&&d(a,p)<=r)
 function add(p,n){p.inner=Math.max(0,Math.min(I().FULL,I().now(p)+n))}
 // Cada golpe que acerta monstro enche o medidor. Ondas da própria explosão não contam.
 function gain(p,hits,t){const s=state(p);if(!hits||s.busy||!I().on(p)||pvp(p))return;const g=I().gain;s.last=t;add(p,Math.min(g.cap,g.hit+g.more*(hits-1)))}
 function wave(p,q,at,t,element){
  const s=state(p);s.busy=true
  try{return act(p,13,{grimoire:true,shape:1,x:at.x,y:at.y,u:at.x,v:at.y,radius:q.radius,damage:Math.round(rules.stats(p).atk*q.power/100),element,rootMs:q.rootMs||0,rootPvpMs:0,cost:0,cd:0})}finally{s.busy=false}
 }
 const heal=(p,n,t)=>{const m=rules.stats(p);p.hp=Math.min(m.hp,p.hp+Math.ceil(m.hp*n/100));p.blessed=t},drink=(p,n)=>{const m=rules.stats(p);p.mp=Math.min(m.mp,p.mp+Math.ceil(m.mp*n/100))}
 function gifts(p,q,t){for(const a of q.group?team(p,Math.max(170,q.radius)):[p]){const s=state(a);if(q.heal)heal(a,q.heal,t);if(q.mana)drink(a,q.mana);if(q.guard){s.guard=q.guard;s.shell=t+q.ms;a.blessed=t}if(q.boost){s.boost=q.boost;s.until=t+q.ms;a.blessed=t}}}
 function release(p,t){
  const n=I().sparks(p),s=state(p)
  if(!I().on(p))return 'A força interior desperta no nível '+I().level+'.'
  if(p.down||p.out)return
  if(pvp(p))return 'A força interior não responde em área PvP.'
  if(!n)return 'Golpes certeiros enchem a força interior.'
  if(n<3){
   if(s.sharp>t)return 'A centelha já está na sua mão.'
   add(p,-I().SPARK);s.sharp=t+I().strike.ms;p.innerFx={n:1,at:t,ms:I().strike.ms};s.last=t;save(p);return 'Centelha! O próximo golpe causa +'+I().strike.boost+'%.'
  }
  const q=I().burst(p),target=q.at==='alvo'?find(p):p;if(!target)return 'Escolha um alvo a até 195 passos.'
  const at={x:target.x,y:target.y},element=rules.damageType(p,1),text=wave(p,q,at,t,element)
  if(text&&!q.group)return text==='Sem alvo ao alcance'?'Chegue perto de um monstro para explodir.':text
  gifts(p,q,t);if(q.waves)for(let i=1;i<q.waves;i++)s.waves.push({at:t+i*q.every,q,spot:q.at==='eu'||q.chase?null:at,id:q.chase?target.id:null,last:at,element,room:p.room,aloft:!!p.aloft})
  p.inner=0;s.last=t;p.innerFx={n:3,at:t,ms:Math.max(900,(q.waves||0)*(q.every||0)),x:at.x,y:at.y};save(p);return q.name+'!'
 }
 function call(p,t){
  const q=G().active(p);if(!q)return G().on(p)?'Escolha um espírito em Jornada (I) → Espírito.':'Os espíritos aparecem no nível '+G().level+'.'
  if(p.down||p.out)return
  if(pvp(p))return 'Espíritos não entram em área PvP.'
  if((p.spiritAt||0)>t)return q.name+' descansa por mais '+Math.ceil((p.spiritAt-t)/1000)+' s.'
  const n=G().force(p,q);let at=p
  if(q.power){at=find(p);if(!at)return 'Escolha um alvo a até 195 passos.';at={x:at.x,y:at.y};const text=wave(p,{...q,power:n},at,t,q.element);if(text)return text;if(q.mana)drink(p,q.mana)}
  else if(q.heal)gifts(p,{group:true,radius:q.radius,heal:n},t)
  else if(q.guard)gifts(p,{guard:n,ms:q.ms,radius:0},t)
  else{p.root=0;if(I().on(p))add(p,n);p.blessed=t}
  p.spiritAt=t+G().cooldown;p.spiritFx={k:q.key,at:t,x:at.x,y:at.y};save(p);return q.name+': '+q.skill+'!'
 }
 function show(p){const q=G().active(p),s=q?G().stage(p,q.key):0;if(!q){if(p.lume)delete p.lume}else if(p.lume?.k!==q.key||p.lume.s!==s)p.lume={k:q.key,s}}
 function killed(p,m){
  const q=G().active(p);if(!q||pvp(p))return;const was=G().stage(p,q.key),x=p.spirit.xp??={};x[q.key]=Math.min(G().steps.at(-1),G().xp(p,q.key)+(m.giant||m.colossus?25:m.elite?4:1))
  const now=G().stage(p,q.key);if(now>was){show(p);p.spiritNote={text:q.name+' cresceu: '+G().names[now]+'!',at:Date.now()};save(p)}
 }
 function action(p,{op,id},t){
  if(op==='innerUse')return release(p,t)
  if(op==='spiritUse')return call(p,t)
  if(op==='spiritPick'){
   const q=G().get(id);if(!q)return 'Espírito desconhecido.'
   if(!G().on(p))return 'Os espíritos aparecem no nível '+G().level+'.'
   if(!G().open(p,q))return q.how
   if((p.spiritAt||0)>t)return 'Espere a recarga para trocar de espírito.'
   p.spirit={use:q.key,xp:p.spirit?.xp||{}};show(p);save(p);return q.name+' agora voa ao seu lado.'
  }
 }
 // A cada passo do herói: ondas marcadas, dano sofrido e a calma que esvazia o medidor.
 function step(p,t){
  const s=live.get(p);if(!s&&!p.inner)return
  const z=s||state(p)
  if(z.waves.length){
   if(p.down||p.out||pvp(p))z.waves=[]
   else while(z.waves.length&&z.waves[0].at<=t){const w=z.waves.shift();if(w.room!==p.room||w.aloft!==!!p.aloft){z.waves=[];break}const prey=w.id&&find(p,w.id),at=w.spot||(w.id?prey||w.last:p);if(prey)for(const o of z.waves)o.last={x:prey.x,y:prey.y};wave(p,w.q,at,t,w.element);if(w.q.heal)heal(p,w.q.heal,t)}
  }
  if(!I().on(p)||pvp(p)||p.down||p.out)return
  if(p.flash&&p.flash>z.seen){if(p.flash-z.seen>400){add(p,I().gain.hurt);z.last=t}z.seen=p.flash}
  if(p.inner&&t-z.last>I().rest&&t-(z.tick||0)>=1000){z.tick=t;add(p,-I().fade)}
 }
 const checked=new WeakSet()
 function prepare(p){
  if(checked.has(p))return;checked.add(p);for(const k of ['innerFx','spiritFx','spiritNote','lume'])delete p[k]
  if(p.inner!==undefined)p.inner=I().now(p);if(p.spiritAt!==undefined&&!Number.isFinite(p.spiritAt))delete p.spiritAt
  if(p.spirit!==undefined){const q=p.spirit;if(!q||typeof q!=='object'||Array.isArray(q))delete p.spirit;else p.spirit={use:G().get(q.use)?q.use:null,xp:Object.fromEntries(G().list.map(g=>[g.key,G().xp(p,g.key)]).filter(([,n])=>n>0))}}
  const s=state(p);s.last=Date.now();s.seen=p.flash||0;show(p)
 }
 return {gain,killed,action,step,prepare,target:f=>find=f}
}
export const isInner=op=>['innerUse','spiritUse','spiritPick'].includes(op)
