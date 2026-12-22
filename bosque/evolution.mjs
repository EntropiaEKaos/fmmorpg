// Efeitos da evolução no servidor. Estado de combate fica só na memória; as recargas longas vão no herói.
// As regras vêm de evolution.js, que o servidor carrega depois de attributes.js. Sem elas, nada muda.
const none={pvp:()=>true,has:()=>false,bonus:()=>0},E=new Proxy({},{get:(_,key)=>(globalThis.rules?.evolution||none)[key]}),live=new WeakMap(),state=p=>{let s=live.get(p);if(!s)live.set(p,s={march:0,veil:0,hits:0});return s}
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
// Dano que sai: só chamado contra monstros.
export function strikeBonus(p,a,damage,t){
 if(E.pvp(p)||damage<=0)return damage
 const s=state(p);let k=1+E.bonus(p,2)/100
 if(E.has(p,'gume'))k+=.06
 if(E.has(p,'algoz')&&a.h<a.max*.35)k+=.18
 if(E.has(p,'marcha')&&s.march>t)k+=.15
 if(s.veil>t)k+=.25
 return Math.round(damage*k)
}
// Dano que entra: todo golpe de monstro passa por aqui.
export function shelter(p,damage,t){
 if(!(damage>0)||E.pvp(p))return damage
 const s=state(p),max=()=>rules.stats(p).hp;let k=1-E.bonus(p,3)/100
 if(E.has(p,'couro'))k-=.08
 k-=(globalThis.rules?.tame?.bonus(p,'b')||0)/100
 if(p.aloft)k-=(rules.wings.active(p)?.shell||0)/100
 if(s.veil>t)k*=.4
 damage=Math.max(1,Math.round(damage*k))
 if(s.shell>0&&s.shellUntil>t){const taken=Math.min(s.shell,damage);s.shell-=taken;damage-=taken}
 if(E.has(p,'folego')&&p.hp-damage<max()*.3&&p.hp>0&&t>=(p.breathAt||0)){p.breathAt=t+60000;p.hp=Math.min(max(),p.hp+Math.ceil(max()*.25));p.blessed=t}
 if(damage>=p.hp&&p.hp>0&&E.has(p,'imortal')&&t>=(p.undyingAt||0)){p.undyingAt=t+180000;p.guard=Math.max(p.guard||0,t+2000);p.blessed=t;damage=Math.max(0,p.hp-1)}
 return damage
}
export function killBonus(p,t){
 if(E.pvp(p))return
 if(E.has(p,'marcha'))state(p).march=t+5000
 if(E.has(p,'colheita')){const s=rules.stats(p);p.hp=Math.min(s.hp,p.hp+Math.ceil(s.hp*.04));p.mp=Math.min(s.mp,p.mp+Math.ceil(s.mp*.06))}
}
// A onda sai do oitavo golpe e não conta golpes dela mesma.
export function stormReady(p,hits){
 if(!hits||E.pvp(p)||!E.has(p,'tempestade'))return false
 const s=state(p);if(s.busy)return false
 s.hits+=hits;if(s.hits<8)return false
 s.hits=0;return true
}
export function evolution({players,act,save}){
 const wave=(p,q,damage)=>({grimoire:true,shape:1,x:p.x,y:p.y,u:p.x,v:p.y,radius:q.radius,damage,element:q.element,rootMs:q.rootMs||0,rootPvpMs:0,cost:0,cd:0})
 function storm(p,t){
  const s=state(p);s.busy=true
  try{act(p,13,wave(p,{radius:120,element:rules.damageType(p,1)},Math.round(rules.stats(p).atk*.9)))}finally{s.busy=false}
 }
 function use(p,t){
  const q=E.power(p)
  if(!q)return 'Escolha um poder de reino em Jornada (I) → Evolução.'
  if(p.down||p.out)return
  if(E.pvp(p))return 'Os poderes dos reinos não funcionam em área PvP.'
  if((p.powerAt||0)>t)return q.name+' volta em '+Math.ceil((p.powerAt-t)/1000)+' s.'
  if(q.power){
   const s=state(p);s.busy=true
   let note;try{note=act(p,13,wave(p,q,Math.round(rules.stats(p).atk*q.power/100)))}finally{s.busy=false}
   if(note)return note
  }else if(q.key==='casca'){for(const a of players.values())if(!a.down&&!a.out&&(a===p||p.squad&&a.squad===p.squad)&&rules.sameSpace(p,a)&&d(a,p)<=q.radius){Object.assign(state(a),{shell:Math.ceil(rules.stats(a).hp*.3),shellUntil:t+q.ms});a.blessed=t}}
  else state(p).veil=t+q.ms
  p.powerAt=t+E.cooldown;p.powerFx={key:q.key,at:t,ms:q.ms||700};save(p)
  return q.name+'!'
 }
 function action(p,{op,i,n,id},t){
  if(op==='power')return use(p,t)
  let note
  if(op==='evolve')note=E.choose(p,i,n)
  else if(op==='star')note=E.invest(p,i)
  else if(op==='powerPick')note=E.equip(p,id)
  else if(op==='evolveReset'){
   if(t-Math.max(p.flash||0,p.at||0)<8000)return 'Saia do combate e aguarde 8 segundos.'
   const used=E.marks.filter((_,j)=>E.pick(p,j)!=null).length+E.starTotal(p),cost=used*E.resetCost
   if(!used)return 'Você ainda não fez escolhas.'
   if(p.gold<cost)return 'Refazer custa '+cost+' moedas.'
   p.gold-=cost;p.evolve=null;p.stars=null;note='Escolhas refeitas por '+cost+' moedas.'
  }
  save(p);return note
 }
 return {action,storm}
}
export const isEvolution=op=>['evolve','star','power','powerPick','evolveReset'].includes(op)
