// Mundo que reage no servidor: população por região, fome, ataque a vilas e animais raros.
// O estado fica em world.data.fauna e é gravado junto com o reino. O ataque em curso não é salvo.
import './nature.js'
const N=rules.nature,R=N.raid,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function nature({data,players,mobs,herds,fauna,messages,earn,save,random=Math.random,start=Date.now()}){
 const kept=data.fauna&&typeof data.fauna==='object'&&!Array.isArray(data.fauna)?data.fauna:{},all=data.fauna={},groups=new Map(fauna.groups.map(g=>[N.key(g),g])),raids=new Map()
 let seen={}
 // Só entra o que faz sentido; região que não existe mais é esquecida.
 const time=v=>Number.isFinite(v)?v:0
 for(const [k,r] of Object.entries(kept))if(groups.has(k)&&r&&Number.isFinite(r.n))all[k]={n:Math.max(0,Math.min(N.full,r.n)),at:Math.min(start,time(r.at)),...(r.sunk?{sunk:true}:{}),rare:time(r.rare),raid:time(r.raid),shut:time(r.shut)}
 const count=(r,t)=>{const m=Math.max(0,t-r.at)/N.minute;return r.n<N.base?Math.min(N.base,r.n+m):Math.max(N.base,r.n-m)}
 const record=(k,t)=>all[k]||={n:N.base,at:t,rare:0,raid:0,shut:0}
 const stage=k=>{const g=groups.get(k);return g?.stage??2}
 const note=(p,text,t)=>{p.natureNote={text,at:t}}
 const here=g=>[...players.values()].filter(p=>N.at(p)?.key===N.key(g))
 function set(k,n,t){const r=record(k,t);r.n=Math.max(0,Math.min(N.full,n));r.at=t;look(k,t)}
 // Confere se a região mudou de estado e aplica o que muda no mundo.
 function look(k,t){
  const g=groups.get(k),r=all[k],was=g.stage??2,now=N.stage(count(r,t),r.sunk);if(now===was)return
  g.stage=now;seen={...seen};if(now===2)delete seen[k];else seen[k]=now
  g.scarce=now<2?2-now:0;if(now)delete r.sunk;else r.sunk=true
  if(now===0)for(const m of g.own)if(N.isPrey(m)){m.h=0;m.respawn=Infinity;m.blast=null;delete m.held;delete m.prey}
  if(was===0)for(const m of g.own)if(m.h<=0&&m.respawn===Infinity)m.respawn=t+3000+random()*20000
  const text=now<was?['As presas sumiram de '+g.zone.name+'.','A caça está acabando em '+g.zone.name+'.'][now]:now===3?g.zone.name+' está cheia de vida.':now===2?'A caça voltou a '+g.zone.name+'.':'As primeiras presas voltam a '+g.zone.name+'.'
  if(text)for(const p of here(g))note(p,text,t)
  if(!now&&was!==0){
   messages.push('⚠ '+g.zone.name+' entrou em colapso: caçaram demais.')
   if(g.zone.village&&t-r.raid>R.every)attack(g,r,t)
  }
 }
 function killed(p,m,t){
  if(m.pack){raids.get(m.pack)?.who.add(p.id);return}
  const g=groups.get(m.atlas!=null?'sul:'+m.atlas:m.isle!=null?m.room+':'+m.isle:'');if(!g||m.event!=null||m.colossus)return
  const k=N.key(g),r=record(k,t),n=count(r,t)
  if(m.way&&N.isPrey(m))return set(k,n-(m.cub?N.cub:N.prey),t)
  set(k,n+N.hunter,t)
  if(r.n>=N.full&&t-r.rare>N.rareEvery){
   const lucky=fauna.bless(g,t);if(!lucky)return
   r.rare=t;r.n=N.base+5
   messages.push('✦ '+g.zone.name+' está protegida: um animal raro apareceu!')
   for(const q of here(g))note(q,'Um animal raro apareceu: '+lucky.label+'!',t)
   look(k,t)
  }
 }
 // ---- Ataque à vila.
 function hunterFor(g){
  const own=g.own.find(m=>m.way==='h');if(own)return rules.wild.get(own.sea)
  return rules.wild.all.filter(q=>q.home==='sul'&&q.way==='h'&&!q.hour).sort((a,b)=>Math.abs(rules.provinces[a.place].tier-g.tier)-Math.abs(rules.provinces[b.place].tier-g.tier))[0]
 }
 function attack(g,r,t){
  const k=N.key(g),people=here(g).length
  r.raid=t;const size=Math.min(R.most,R.pack+R.each*Math.max(0,people-1))
  raids.set(k,{k,g,q:hunterFor(g),start:t,end:t+R.time,food:R.food,left:size,size,born:0,next:t+4000,who:new Set(),mobs:[]})
  messages.push('⚔ Um bando faminto avança sobre '+g.zone.village.name+', em '+g.zone.name+'!')
 }
 function send(a,n){
  const {g,q}=a,v=g.zone.village,side=random()*6.283
  for(let i=0;i<n;i++){
   let w=side+(i-(n-1)/2)*.3;for(let j=0;j<20&&rules.peakAt?.(v.x+340*Math.cos(w),v.y+320*Math.sin(w),30);j++)w+=.3
   const x=Math.round(v.x+340*Math.cos(w)),y=Math.round(v.y+320*Math.sin(w)),h=Math.ceil(g.tier*62*1.05),id=a.born++
   const m={id:'faminto-'+g.atlas+'-'+a.start+'-'+id,atlas:g.atlas,sea:q.key,way:'h',pack:a.k,label:q.name+' faminto',x,y,tier:Math.min(3,g.tier),xp:g.tier*29,gold:g.tier*5,power:10+5*g.tier,reach:28,h,max:h,respawn:Infinity,mood:'caca',strike:{range:50,radius:32,wind:1000,every:3200+id*130}}
   a.mobs.push(m);mobs.push(m);herds.get(g.atlas).push(m)
  }
  a.left-=n
 }
 function drop(a,m){a.mobs=a.mobs.filter(o=>o!==m);for(const list of [mobs,herds.get(a.g.atlas)]){const i=list.indexOf(m);if(i>=0)list.splice(i,1)}}
 function raid(a,t){
  const v=a.g.zone.village
  if(a.left&&t>=a.next){send(a,a.born?a.left:Math.ceil(a.left/2));a.next=t+R.wave}
  const people=[...players.values()].filter(p=>!p.room&&!p.match&&!p.down&&!p.out&&d(p,v)<700)
  for(const m of [...a.mobs]){
   if(m.h<=0){drop(a,m);continue}
   if(m.root>t||m.blast)continue
   const foe=people.filter(p=>d(p,m)<(t-(m.flash||0)<4000?300:120)).sort((x,y)=>d(x,m)-d(y,m))[0],far=d(m,v)>460
   m.meek=!foe;if(foe&&!far){if(m.prey!==foe.id){m.prey=foe.id;m.alert=t}m.mood='furia'}else delete m.prey
   const goal=foe&&!far?foe:v,keep=foe&&!far?24:46,n=d(goal,m)
   if(n>keep){
    let ux=(goal.x-m.x)/n,uy=(goal.y-m.y)/n;for(const o of a.mobs)if(o!==m){const s=d(o,m);if(s<34){ux+=(m.x-o.x)/(s||1)*.7+.01;uy+=(m.y-o.y)/(s||1)*.7}}
    const l=Math.hypot(ux,uy)||1,pace=Math.min(n,foe?4.1:3);ux*=pace/l;uy*=pace/l;const wall=rules.peakAt?.(m.x+ux,m.y+uy,14);if(wall)[ux,uy]=rules.peakSlide(wall,m.x,m.y,goal.x,goal.y).map(k=>k*pace);m.x=Math.round((m.x+ux)*10)/10;m.y=Math.round((m.y+uy)*10)/10;if(!foe)m.mood='caca'
   }else if(!foe||far){m.mood='come';a.food=Math.max(0,a.food-.04)}
  }
  if(a.food<=0)return over(a,t,false)
  if(!a.left&&!a.mobs.length||t>a.end)over(a,t,true)
 }
 function over(a,t,won){
  const {g}=a,r=record(a.k,t),v=g.zone.village;raids.delete(a.k);for(const m of [...a.mobs])drop(a,m)
  if(!won){r.shut=t+R.shut;messages.push('⚔ O bando comeu os estoques de '+v.name+'. A feira fecha por 10 minutos.');for(const p of here(g))note(p,'Os estoques de '+v.name+' acabaram.',t);return}
  messages.push('⚔ '+v.name+' resistiu ao bando faminto!')
  for(const p of players.values())if(a.who.has(p.id)){const gold=R.gold*g.tier;p.gold+=gold;p.bag[1]+=R.herbs;earn(p,R.xp*g.tier);note(p,v.name+' agradece: +'+gold+' ouro, '+R.xp*g.tier+' XP e '+R.herbs+' ervas.',t);save(p)}
  set(a.k,count(r,t)+R.saved,t)
 }
 let last=0,slow=0
 function tick(t){
  if(t-last<100)return
  last=t
  for(const a of [...raids.values()])raid(a,t)
  if(t-slow<1000)return
  slow=t;seen={}
  for(const [k,r] of Object.entries(all)){
   look(k,t);const s=stage(k);if(s!==2)seen[k]=s
   // Região em paz e sem espera pendente não precisa ficar gravada.
   if(count(r,t)===N.base&&t-r.rare>N.rareEvery&&t-r.raid>R.every&&t>r.shut)delete all[k]
  }
 }
 // O que o herói vê: regiões fora do equilíbrio e detalhes de onde ele está.
 function view(p,t){
  const at=N.at(p);if(!at)return {seen}
  const r=all[at.key],a=raids.get(at.key),v={seen,key:at.key,n:r?Math.round(count(r,t)):N.base,stage:stage(at.key)}
  if(r?.shut>t)v.shut=r.shut
  if(a)v.raid={food:Math.ceil(a.food),left:a.left+a.mobs.length,size:a.size,end:a.end}
  return v
 }
 const closed=(p,t)=>{const v=rules.villageAt(p),r=v&&all['sul:'+v.i];return r?.shut>t?'A feira de '+v.name+' está sem estoque por '+Math.ceil((r.shut-t)/60000)+' min.':null}
 for(const [k,r] of Object.entries(all)){
  const g=groups.get(k);g.stage=N.stage(count(r,start),r.sunk);g.scarce=g.stage<2?2-g.stage:0
  if(!g.stage)for(const m of g.own)if(N.isPrey(m)){m.h=0;m.respawn=Infinity}
 }
 return {tick,killed,view,closed,raids,groups,count:(k,t)=>all[k]?count(all[k],t):N.base,set}
}
