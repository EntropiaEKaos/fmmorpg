// Relógio dos chefes no servidor: aviso, chegada, vida que cresce com o público e prêmio para quem lutou.
import './rules.js'
export function hourly({data,players,mobs,herds,messages,earn,save,persist}){
 const H=rules.hourly,kept=data.hourly&&typeof data.hourly==='object'?data.hourly:{},num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0
 const world=data.hourly={slot:Number.isInteger(kept.slot)?kept.slot:null,last:Object.fromEntries(H.bosses.filter(b=>typeof kept.last?.[b.key]==='string').map(b=>[b.key,kept.last[b.key]]))}
 let live=null,warned=null
 const note=(p,text)=>{p.bossNote={text,at:Date.now()}},checked=new WeakSet()
 function drop(m){for(const l of [mobs,herds.get(m.atlas)||[]]){const i=l.indexOf(m);if(i>=0)l.splice(i,1)}}
 function rise(slot,t){
  const b=H.of(slot),m={id:'relogio-'+slot,atlas:b.place,x:b.x,y:b.y,tier:Math.min(3,b.tier),elite:true,colossus:true,variant:3,label:b.name,hourly:{look:b.look,key:b.key},respawn:Infinity,xp:b.tier*60,gold:b.tier*20,power:16+6*b.tier,reach:50,strike:{range:210,radius:78,wind:1700,every:4300}}
  m.h=m.max=b.tier*H.hp;mobs.push(m);herds.get(b.place)?.push(m);live={b,m,slot,end:slot*H.every+H.stay,who:new Map()};messages.push('⏰ '+b.name+' chegou: '+rules.provinces[b.place].name+'!')
 }
 // Cada herói novo na luta aumenta a vida, sem apagar o que já foi tirado.
 function hit(p,m,n){
  if(live?.m!==m||n<=0)return;const w=live.who;if(!w.has(p.id)){w.set(p.id,{name:p.name,n:0});if(w.size>1&&w.size<=H.most){const more=Math.round(live.b.tier*H.hp*H.each);m.max+=more;if(m.h>0)m.h+=more}}
  w.get(p.id).n+=n
 }
 function end(t){
  const {b,m,who,slot}=live;live=null;drop(m);world.slot=slot
  if(m.h>0){persist();messages.push('⏰ '+b.name+' foi embora sem ser vencido.');return}
  const rank=[...who.entries()].sort((a,z)=>z[1].n-a[1].n),q=H.prize(b),z=rules.provinces[b.place]
  const eligible=rank.map(([id,r])=>({r,p:[...players.values()].find(a=>a.id===id)})).filter(({r,p})=>p&&(rank.length===1||r.n>=m.max*.01)&&!p.room&&!p.match&&t-p.last<=6000&&Math.hypot(p.x-m.x,p.y-m.y)<=H.range)
  if(!eligible.length){persist();messages.push('⏰ '+b.name+' caiu sem combatentes elegíveis.');return}
  world.last[b.key]=eligible[0].p.name
  for(const [i,{p}] of eligible.entries()){
   const best=i===0,geo=[...q.geo,...(best?[q.geo[1]]:[])];p.gold+=q.gold;earn(p,q.xp*p.level);p.geo=rules.geo.have(p);for(const k of geo)p.geo[k]++;p.bossWins=num(p.bossWins)+1
   note(p,b.name+' caiu: +'+q.gold+' ouro e geodos '+geo.map(k=>rules.geo.kinds[k].name).join(', ')+(best?'. Você deu o maior dano!':'.'))
  }
  persist();messages.push('⏰ '+b.name+' caiu em '+z.name+'. Maior dano: '+eligible[0].p.name+(eligible.length>1?', com '+eligible.length+' heróis na luta.':'.'))
 }
 let last=0
 function tick(t){
  if(t-last<500)return;last=t;const slot=H.slot(t)
  if(live&&(live.m.h<=0||t>=live.end))end(t)
  // Depois de um reinício, o chefe da vez ainda vem se a janela não passou.
  if(!live&&world.slot!==slot){if(t-slot*H.every<H.stay)rise(slot,t);else{world.slot=slot;persist()}}
  const s=slot+1;if(s*H.every-t<=H.warn&&warned!==s){warned=s;const b=H.of(s);messages.push('⏰ Em '+Math.max(1,Math.round((s*H.every-t)/MINUTE))+' min: '+b.name+', em '+rules.provinces[b.place].name+'.')}
 }
 const prepare=p=>{if(checked.has(p))return;checked.add(p);delete p.bossNote;if(p.bossWins!==undefined)p.bossWins=num(p.bossWins)}
 const view=()=>({last:world.last,...(live?{live:{i:live.b.i,h:Math.max(0,live.m.h/live.m.max),n:live.who.size,end:live.end}}:{})})
 return {tick,hit,prepare,view,world,now:()=>live}
}
const MINUTE=60000
