// Comportamento da fauna viva: pastar, fugir, caçar, emboscar, avisar, dormir e criar filhotes.
// Só pensa a região que tem herói por perto. As outras ficam paradas e não custam nada.
import './wild.js'
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function wildlife({players,mobs,earn=()=>{},random=Math.random}){
 const groups=[],minds=new Map(),inSeason=(q,t)=>q.season==null||!rules.seasons||rules.seasons.at(t)===q.season
 // ---- Nascimento.
 function place(g,taken,free,prey){
  // Procura um canto livre em espiral, sempre o mesmo para a mesma região.
  // Quem caça mora perto de quem é caçado.
  for(const [room,king,reach] of prey?[[75,160,290],[52,130,290],[75,160,1e9],[34,112,1e9]]:[[75,160],[52,130],[34,112]])for(let k=0;k<400;k++){
   const a=k*2.39996+g.seed,r=.22+((k*37)%60)/100,x=Math.round(g.x+g.rx*r*Math.cos(a)),y=Math.round(g.y+g.ry*r*Math.sin(a))
   if((!prey||Math.hypot(prey[0]-x,prey[1]-y)<reach)&&free(x,y)&&!taken.some(m=>Math.hypot(m.x-x,m.y-y)<(m.colossus?king:room)))return [x,y]
  }
  return null
 }
 function spawn(g,q,n,x,y,cub){
  const w=rules.wild.ways[q.way],tier=g.tier,south=g.atlas!=null,def=rules.wild.book(q.key).creatures[q.key]
  const m={id:'vivo-'+q.key+'-'+n,...(south?{atlas:g.atlas}:{room:g.room,isle:g.isle,element:g.element}),sea:q.key,way:q.way,label:q.name,x,y,
   tier:Math.min(tier,3),xp:Math.round(tier*(south?24:26)*w.xp*(cub?.5:1)),gold:Math.round(tier*(south?5:6)*(cub?.5:1)),power:Math.round(((south?10:12)+5*tier)*w.power),reach:0,meek:true}
  if(cub)m.cub=true
  else if(w.power)m.strike={range:def[4]||50,radius:def[4]?28:32,wind:1000,every:3200+n*170}
  m.h=m.max=Math.ceil(tier*(south?62:125)*w.hp*(cub?.4:1))
  minds.set(m,{home:[x,y],q,w,seen:0,angry:0,panic:0,out:0,warn:0,full:20000*n,think:0,goal:null})
  if(!inSeason(q,Date.now())){m.h=0;m.respawn=Infinity;const s=minds.get(m);s.dead=true;s.away=true}
  g.own.push(m);mobs.push(m)
 }
 function settle(g,free){
  const taken=mobs.filter(g.has);g.others=taken.filter(m=>!m.colossus&&m.event==null);g.own=[]
  let first=null
  for(const key of g.zone.wildlife){
   const q=rules.wild.get(key),w=rules.wild.ways[q.way],at=place(g,taken,free,first);if(!at)throw Error('Sem lugar para '+q.name)
   first=at
   for(let n=0;n<w.many+(w.cub?1:0);n++){let x=at[0],y=at[1];if(n)for(let j=0;j<24;j++){const a=n*2.1+j*.6,r=44+j%4*9,u=Math.round(at[0]+r*Math.cos(a)),v=Math.round(at[1]+r*Math.sin(a));if(free(u,v)&&!taken.some(m=>Math.hypot(m.x-u,m.y-v)<(m.colossus?130:34))){x=u;y=v;break}}
    if(n&&x===at[0]&&y===at[1])continue
    spawn(g,q,n,x,y,n===w.many);taken.push(g.own.at(-1))}
  }
  for(const m of g.others)if(g.atlas!=null&&m.variant!==1)minds.set(m,{home:[m.x,m.y],think:0,goal:null})
  groups.push(g)
 }
 const doors=[...rules.routes.filter(r=>r.to===0||r.from>=19).map(r=>[r.u,r.v]),...rules.realms.flatMap(r=>rules.doors(r)).filter(g=>!g.room).map(g=>[g.x,g.y])]
 for(const z of rules.lands){
  const ok=(x,y)=>rules.province(x,y)===z&&!rules.peakAt?.(x,y,14)&&!(z.village&&Math.hypot(x-z.x,y-z.y)<172)&&Math.hypot(x-z.monument.x,y-z.monument.y)>70
  settle({zone:z,atlas:z.i,tier:z.tier,x:z.x,y:z.y,rx:470,ry:410,seed:z.i*1.3,ok,has:m=>m.atlas===z.i},(x,y)=>ok(x,y)&&ok(x+30,y)&&ok(x-30,y)&&ok(x,y+30)&&ok(x,y-30)&&!(z.village&&Math.hypot(x-z.x,y-z.y)<225)&&Math.hypot(x-z.monument.x,y-z.monument.y)>145&&doors.every(q=>Math.hypot(q[0]-x,q[1]-y)>190))
 }
 for(const R of rules.realms){
  const solid=R.solid||R.open,spots=[...Object.values(R.gates).map(g=>[g.x,g.y,150]),...R.ferries.flatMap(f=>[f.from,f.to]).map(q=>[...q,120]),...rules.doors(R).map(g=>[...g.exit,R.mouths?120:200]),[R.haven.x,R.haven.y,R.haven.radius+40],[R.port.x,R.port.y,260]]
  for(const z of R.islands)if(z.i&&z.wildlife?.length){
   const ok=(x,y)=>solid(x,y)&&!R.salvageCoast?.(x,y)&&(!R.strict||R.near(x,y)===z)
   settle({zone:z,realm:R,room:R.room,isle:z.i,tier:z.tier,element:z.element,x:z.x,y:z.y,rx:z.rx,ry:z.ry,seed:z.seed+1,ok,has:m=>m.room===R.room&&m.isle===z.i},(x,y)=>ok(x,y)&&ok(x+24,y)&&ok(x-24,y)&&ok(x,y+24)&&ok(x,y-24)&&spots.every(([u,v,r])=>Math.hypot(u-x,v-y)>r))
  }
 }
 // ---- Passo a passo.
 const mood=(m,v)=>{if(m.mood!==v){if(v)m.mood=v;else delete m.mood}}
 const calm=(m,on)=>{if(m.meek!==on){m.meek=on;m.reach=on||m.cub?0:28}}
 function walk(g,m,[x,y],pace,keep=4){
  const dx=x-m.x,dy=y-m.y,n=Math.hypot(dx,dy);if(n<=keep)return false
  const step=Math.min(pace,n)
  for(const turn of [0,.7,-.7,1.4,-1.4]){
   const a=Math.atan2(dy,dx)+turn,u=Math.round((m.x+step*Math.cos(a))*10)/10,v=Math.round((m.y+step*Math.sin(a))*10)/10
   if(!g.ok(u,v)||g.own.some(o=>o!==m&&o.h>0&&Math.hypot(o.x-u,o.y-v)<(m.cub||o.cub?18:34)&&Math.hypot(o.x-u,o.y-v)<d(o,m)))continue
   m.x=u;m.y=v;return true
  }
  return false
 }
 function graze(g,m,s,t){
  // O pasto do bando muda devagar de lugar; filhote não larga o adulto.
  if(t>s.think||!s.goal){
   const lead=m.cub&&g.own.find(o=>o!==m&&o.sea===m.sea&&o.h>0),a=random()*6.283,r=lead?20:15+random()*48
   const [cx,cy]=lead?[lead.x,lead.y]:[s.home[0]+42*Math.cos(t/47000+g.seed),s.home[1]+30*Math.sin(t/47000+g.seed)]
   s.goal=random()<(lead?.2:.5)?[m.x,m.y]:[cx+r*Math.cos(a),cy+r*Math.sin(a)];s.think=t+(lead?900:2600)+random()*(lead?1400:5200)
  }
  mood(m,walk(g,m,s.goal,s.w.speed*(m.cub?.6:.36))?undefined:'pasta')
 }
 function flee(g,m,s,from,t){
  const a=Math.atan2(m.y-from.y,m.x-from.x)+(Number(m.id.at(-1))||0)*.25-.25,far=Math.hypot(m.x-s.home[0],m.y-s.home[1])>330
  walk(g,m,far?s.home:[m.x+90*Math.cos(a),m.y+90*Math.sin(a)],s.w.speed*(m.cub?1.08:1),1);mood(m,'foge')
 }
 // O bando inteiro sente o que um sente.
 const herd=(g,m,r,f)=>{for(const o of g.own)if(o.sea===m.sea&&o.h>0&&d(o,m)<r)f(minds.get(o),o)}
 // Região escassa demora mais para repor as presas. Em colapso, elas só voltam quando nature.mjs deixar.
 const wait=(g,m,ms)=>g?.scarce&&'mcb'.includes(m.way)?g.scarce>1?Infinity:ms*2:ms
 function kill(m,s,t,g){m.h=0;delete m.held;m.blast=null;s.dead=true;m.respawn=t+wait(g,m,rules.respawn.hunt);[m.x,m.y]=s.home;mood(m)}
 function live(g,m,t,people){
  const s=minds.get(m)
  if(!inSeason(s.q,t)){if(m.h>0){m.h=0;delete m.held;delete m.prey;m.blast=null;mood(m);[m.x,m.y]=s.home}m.respawn=Infinity;s.dead=true;s.away=true;return}
  if(s.away){s.away=false;m.respawn=t+2000+random()*15000}
  if(m.h<=0){if(!s.dead){s.dead=true;m.respawn=t+wait(g,m,g.atlas!=null?rules.respawn.wild:rules.respawn.wildRemote);[m.x,m.y]=s.home;Object.assign(s,{goal:null,angry:0,panic:0,warn:0,out:0,hunt:null,eat:0});delete m.prey;mood(m);calm(m,true)}return}
  if(s.dead){
   // De vez em quando nasce um raro: mais forte, de outra cor e bom de domar.
   s.dead=false;s.base??=m.max;const rare=!m.cub&&(s.lucky||random()*60<1);s.lucky=false
   if(rare)m.rare=true;else delete m.rare
   m.max=m.h=Math.ceil(s.base*(rare?1.6:1));s.pay??=[m.xp,m.gold];m.xp=s.pay[0]*(rare?4:1);m.gold=s.pay[1]*(rare?6:1)
  }
  if(m.root>t||m.blast)return
  if(m.held){
   const p=people.find(p=>p.id===m.held)
   if(!p)delete m.held
   else{calm(m,true);delete m.prey;mood(m,walk(g,m,[p.x,p.y],s.w.speed*.35,38)?'olha':'come');return}
  }
  let hero=null,near=1e9;for(const p of people){const n=d(p,m);if(n<near){near=n;hero=p}}
  if(m.flash>s.seen){s.seen=m.flash;if(t-m.flash<3000)herd(g,m,280,q=>{if(s.w.power)q.angry=t+12000;else q.panic=t+5000})}
  const angry=s.angry>t,away=Math.hypot(m.x-s.home[0],m.y-s.home[1])
  // Sono: só passo perto demais ou pancada acorda.
  if(rules.wild.asleep(s.q,t,g.realm?.eternal)&&!angry&&s.panic<t){
   if(near>58){mood(m,'dorme');calm(m,true);return}
   s.panic=t+6000;if(s.w.power&&s.q.way!=='b')s.angry=t+9000
  }
  if(s.tired&&away<40)s.tired=false
  if(away>(s.hunt?520:360)||s.tired){s.tired=true;delete m.prey;calm(m,true);mood(m);if(m.h<m.max)m.h=Math.min(m.max,m.h+Math.ceil(m.max*.02));if(!walk(g,m,s.home,s.w.speed*1.3)&&away>20)[m.x,m.y]=s.home;return}
  const attack=()=>{if(m.cub)return flee(g,m,s,hero,t);if(m.prey!==hero.id){m.prey=hero.id;m.alert=t}calm(m,false);mood(m,'furia');walk(g,m,[hero.x,hero.y],s.w.speed,m.strike.range>100?88:24)}
  const way=s.q.way
  if(way==='m'||way==='c'||way==='b'&&!angry||m.cub){
   calm(m,true);delete m.prey
   let threat=null
   if(way!=='b'||m.cub&&angry){
    if(near<(way==='c'?58:95)*(rules.fate?.tread(hero,true)??1)&&hero)threat=hero
    else for(const o of g.hunters)if(o.h>0&&o.mood!=='dorme'&&o.mood!=='oculto'&&o.mood!=='come'&&d(o,m)<(minds.get(o)?.hunt===m?150:64)){threat=o;break}
    if(threat){s.from=threat;s.panic=Math.max(s.panic,t+1600);herd(g,m,130,q=>{if(q.panic<t){q.panic=t+1500;q.from=threat}})}
    if(s.panic>t&&(s.from||hero))return flee(g,m,s,s.from||hero,t)
    s.from=null
    if(way==='c'&&hero&&!m.cub&&near<250&&(t+g.seed*9000)%24000<13000){mood(m,'olha');if(near>125)walk(g,m,[hero.x,hero.y],s.w.speed*.5,110);return}
   }
   return graze(g,m,s,t)
  }
  if(way==='b')return attack()
  if(way==='t'){
   if(hero&&near<66&&s.out<t){s.out=t+9000;m.alert=t}
   if(hero&&near<300&&(s.out>t||angry))return attack()
   delete m.prey
   if(away>24){calm(m,true);mood(m);walk(g,m,s.home,s.w.speed);return}
   calm(m,true);mood(m,'oculto');return
  }
  if(way==='r'){
   if(hero&&angry&&near<320)return attack()
   delete m.prey
   if(hero&&near<165){
    s.warn||=t;calm(m,true);mood(m,'avisa');if(t-s.warn>2400){s.warn=0;herd(g,m,200,q=>q.angry=t+10000)}
    return
   }
   if(near>205)s.warn=0
   calm(m,true);return graze(g,m,s,t)
  }
  // Caçadores.
  if(hero&&(near<(g.scarce?215:150)*(rules.fate?.tread(hero,false)??1)||angry&&near<330)){s.hunt=null;s.eat=0;if(m.prey!==hero.id)herd(g,m,220,q=>q.angry=Math.max(q.angry,t+5000));return attack()}
  delete m.prey;calm(m,true)
  if(s.eat>t)return mood(m,'come')
  if(s.hunt){
   const q=s.hunt
   if(q.h<=0||t>s.until){s.hunt=null;s.full=t+14000+random()*12000}
   else if(d(m,q)<41){kill(q,minds.get(q),t,g);s.hunt=null;s.eat=t+9000;s.full=t+75000+random()*60000;herd(g,q,300,o=>o.panic=t+3000);return mood(m,'come')}
   else{mood(m,'caca');walk(g,m,[q.x,q.y],5.3,2);return}
  }
  if(t>s.full){const q=g.own.filter(o=>o.h>0&&!o.cub&&'mc'.includes(o.way)&&d(o,m)<380).sort((a,b)=>d(a,m)-d(b,m))[0];if(q){s.hunt=q;s.until=t+11000}else s.full=t+8000}
  graze(g,m,s,t)
 }
 // Nativos antigos do sul: passos curtos, sem sair do próprio canto.
 function amble(g,m,t){
  const s=minds.get(m);if(!s||m.h<=0||m.root>t||m.blast)return
  if(t>s.think){const a=random()*6.283,r=random()*24;s.goal=random()<.6?null:[s.home[0]+r*Math.cos(a),s.home[1]+r*Math.sin(a)];s.think=t+2500+random()*6000}
  if(s.goal){const dx=s.goal[0]-m.x,dy=s.goal[1]-m.y,n=Math.hypot(dx,dy);if(n<2)s.goal=null;else{m.x=Math.round((m.x+dx/n*Math.min(1.3,n))*10)/10;m.y=Math.round((m.y+dy/n*Math.min(1.3,n))*10)/10}}
 }
 // Avistar uma espécie viva de perto preenche o bestiário.
 function sight(p,m,t){
  const i=rules.wild.index(m.sea);if(rules.wild.seen(p,i)||m.mood==='oculto')return
  p.fauna=rules.wild.mark(p,i);p.sighting={key:m.sea,at:t};earn(p,12*(m.isle!=null?10:m.tier))
 }
 let last=0,active=new Set()
 function tick(t){
  if(t-last<100)return
  last=t
  const now=new Map(),close=(g,p)=>g.atlas!=null?!p.room&&!p.match&&Math.abs(g.x-p.x)<980&&Math.abs(g.y-p.y)<920:p.room===g.room&&Math.abs(g.x-p.x)<g.rx+620&&Math.abs(g.y-p.y)<g.ry+620
  for(const p of players.values())if(!p.down&&!p.out&&!p.rowing&&!p.aloft&&(rules.inRealm(p.room)||!p.room&&rules.inSouth(p.x,Math.max(p.y,911))))for(const g of groups)if(close(g,p)){if(!now.has(g))now.set(g,[]);now.get(g).push(p)}
  for(const g of active)if(!now.has(g))for(const m of g.own)if(!m.blast){calm(m,true);mood(m);delete m.prey}
  active=new Set(now.keys())
  for(const [g,people] of now){
   g.hunters=[...g.own.filter(m=>m.way==='h'||m.way==='t'),...g.others]
   for(const m of g.own)live(g,m,t,people)
   if(g.atlas!=null)for(const m of g.others)amble(g,m,t)
   for(const p of people)for(const m of g.own)if(m.h>0&&d(p,m)<140)sight(p,m,t)
  }
 }
 return {tick,groups,minds,
  // Domado: sai do mundo e outro nasce no lugar um minuto depois.
  take(m,t){const g=groups.find(g=>g.own.includes(m));kill(m,minds.get(m),t);m.respawn=t+wait(g,m,rules.respawn.tamed)},
  // Região protegida: troca uma presa por um raro da mesma espécie.
  bless(g,t){const list=g.own.filter(m=>'mcb'.includes(m.way)&&!m.cub&&!m.held&&!m.rare),m=list[Math.floor(random()*list.length)];if(!m)return null;const s=minds.get(m);kill(m,s,t);s.lucky=true;m.respawn=t+2000;return m}}
}
