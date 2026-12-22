// General Cinzento no servidor: marcha, cerco, vila tomada, memória e exílio. O estado fica em world.data.legion.
// O tempo de marcha só corre com alguém no jogo. Cerco em curso não é salvo: se o servidor reinicia, ele recua.
import './rules.js'
import './realmlife.js'
const L=rules.legion,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),num=v=>Number.isFinite(v)?v:0
export function legion({data,players,mobs,herds,messages,earn,save,persist,works=()=>false,random=Math.random,start=Date.now()}){
 const kept=data.legion&&typeof data.legion==='object'&&!Array.isArray(data.legion)?data.legion:{},towns=new Map(L.villages().map(z=>[z.i,z])),elements=rules.elementNames.length
 const S=data.legion={phase:kept.phase==='exilio'?'exilio':'marcha',wait:Math.max(0,num(kept.wait))||(kept.phase?3*60000:L.march),at:towns.has(kept.at)?kept.at:[...towns.keys()][0],target:null,called:false,
  held:Object.fromEntries(Object.entries(kept.held&&typeof kept.held==='object'?kept.held:{}).filter(([i,h])=>towns.has(+i)&&h).map(([i,h])=>[i,{since:num(h.since)}])),
  resist:Number.isInteger(kept.resist)&&kept.resist>=0&&kept.resist<elements?kept.resist:null,rival:kept.rival&&typeof kept.rival.id==='string'?{id:kept.rival.id,name:String(kept.rival.name),n:Math.max(1,Math.floor(num(kept.rival.n)))}:null,falls:Math.max(0,Math.floor(num(kept.falls)))}
 let siege=null,serial=0,last=0,clock=0;const camps=new Map(),live=p=>!p.room&&!p.match&&!p.down&&!p.out&&!p.rowing&&!p.aloft
 const around=(o,r)=>[...players.values()].filter(p=>live(p)&&d(p,o)<=r),heldKeys=()=>Object.keys(S.held).map(Number)
 const note=(p,text,t)=>{p.legionNote={text,at:t}}
 function add(z,kind,x,y,extra){
  const t=z.tier,m={id:'legiao-'+z.i+'-'+serial++,atlas:z.i,legion:kind,pack:'legiao',x:Math.round(x),y:Math.round(y),tier:Math.min(3,t),element:0,reach:26,respawn:Infinity,...extra};m.h=m.max=Math.ceil(m.h);mobs.push(m);herds.get(z.i).push(m);return m
 }
 const soldier=(z,x,y,extra)=>add(z,'soldado',x,y,{label:'Soldado cinzento',h:t0(z)*L.soldier.hp,xp:z.tier*30,gold:z.tier*6,power:L.soldier.power+5*z.tier,strike:{range:50,radius:32,wind:1000,every:3100+serial%5*170},...extra})
 const t0=z=>z.tier
 function drop(m){for(const l of [mobs,herds.get(m.atlas)]){const i=l.indexOf(m);if(i>=0)l.splice(i,1)}}
 // ---- Cerco.
 const size=(z,n)=>z.tier*L.hp*(1+L.each*(Math.min(L.crowd,Math.max(1,n))-1))*(1+L.hold*heldKeys().length)
 function besiege(z,t){
  const p=L.spot(z,250,random()*6.28),n=around(z.village,L.reach).length,who=new Map()
  const boss=add(z,'general',p.x,p.y,{label:L.name,elite:true,h:size(z,n),xp:0,gold:0,power:L.power+7*z.tier,reach:32,strike:{range:130,radius:64,wind:1500,every:4200}})
  siege={z,boss,mobs:[boss],who,types:Array(elements).fill(0),people:Math.max(1,n),end:t+L.siege+(works('torres')?4*60000:0),wave:0,next:t+3000,food:100};S.phase='cerco';S.target=z.i;persist()
  messages.push('⚑ '+L.short+' cerca '+z.village.name+', em '+z.name+'!'+(S.rival?' “'+S.rival.name+', eu lembro de você.”':''))
 }
 function march(m,goal,pace,keep){
  const n=d(goal,m);if(n<=keep)return
  let ux=(goal.x-m.x)/n,uy=(goal.y-m.y)/n;for(const o of siege?siege.mobs:[])if(o!==m){const s=d(o,m);if(s<34){ux+=(m.x-o.x)/(s||1)*.7+.01;uy+=(m.y-o.y)/(s||1)*.7}}
  const l=Math.hypot(ux,uy)||1,s=Math.min(pace,n-keep+.1);ux*=s/l;uy*=s/l;const wall=rules.peakAt?.(m.x+ux,m.y+uy,14);if(wall)[ux,uy]=rules.peakSlide(wall,m.x,m.y,goal.x,goal.y).map(k=>k*s);m.x=Math.round((m.x+ux)*10)/10;m.y=Math.round((m.y+uy)*10)/10
 }
 function think(m,people,home,pace,leash){
  if(m.root>clock||m.blast)return
  const angry=clock-(m.flash||0)<5000,near=people.filter(p=>d(p,home)<leash&&d(p,m)<(angry||m.legion==='general'?330:170)).sort((a,b)=>d(a,m)-d(b,m)),rival=m.legion==='general'&&near.find(p=>p.id===S.rival?.id),foe=rival||near[0]
  if(foe){if(m.prey!==foe.id){m.prey=foe.id;m.alert=clock}march(m,foe,pace,m.legion==='general'?42:25)}else{delete m.prey;march(m,home,pace*.7,m.legion==='general'?60:72+serial%3*8);return d(m,home)<110}
 }
 function assault(t){
  const s=siege,v=s.z.village,people=around(v,L.reach)
  if(people.length>s.people){const k=size(s.z,people.length)/size(s.z,s.people);s.people=people.length;s.boss.max=Math.ceil(s.boss.max*k);s.boss.h=Math.ceil(s.boss.h*k)}
  if(s.wave<L.soldier.waves&&t>=s.next){for(let i=0;i<Math.min(9,L.soldier.many+people.length-1);i++){const q=L.spot(s.z,265+i%3*22,random()*6.28);s.mobs.push(soldier(s.z,q.x,q.y))}s.wave++;s.next=t+L.soldier.wave}
  for(const m of [...s.mobs]){if(m.h<=0){if(m===s.boss)return beaten(t);drop(m);s.mobs=s.mobs.filter(o=>o!==m);continue}if(think(m,people,v,m===s.boss?3:3.5,420))s.food=Math.max(0,s.food-(m===s.boss?.004:.0012))}
  if(s.food<=0||t>s.end)taken(t)
 }
 function clear(){for(const m of siege.mobs)drop(m);siege=null;S.target=null;S.called=false}
 function taken(t){
  const {z}=siege;clear();S.held[z.i]={since:t};S.at=z.i;S.phase='marcha';S.wait=L.march;persist()
  messages.push('⚑ '+z.village.name+' caiu. O estandarte cinzento está sobre a vila e a feira fechou.');for(const p of around(z.village,L.reach))note(p,'Queime o estandarte para libertar '+z.village.name+'.',t)
 }
 function pay(p,q,z,t,text){const gold=q.gold*z.tier,xp=q.xp*z.tier;p.gold+=gold;earn(p,xp);if(p.fest)p.fest.coins=(p.fest.coins||0)+q.coins;p.legionWins=(p.legionWins||0)+1;note(p,text+' +'+gold+' ouro, '+xp+' XP e '+q.coins+' lembranças.',t);save(p)}
 function beaten(t){
  const {z,who,types}=siege,top=[...who].sort((a,b)=>b[1].n-a[1].n)[0],best=types.indexOf(Math.max(...types));clear()
  for(const p of players.values())if(who.has(p.id)&&d(p,z.village)<1200&&!p.room&&!p.match)pay(p,L.prize,z,t,z.village.name+' resistiu!')
  S.falls++;S.at=z.i;S.phase='exilio';S.wait=L.exile;S.resist=Math.max(...types)>0?best:null
  if(top)S.rival=S.rival?.id===top[0]?{...S.rival,name:top[1].name,n:S.rival.n+1}:{id:top[0],name:top[1].name,n:1}
  persist();messages.push('⚑ '+L.short+' foi expulso de '+z.village.name+(top?'! O golpe que ele não vai esquecer foi de '+top[1].name+'.':'!'))
 }
 // ---- Vila tomada: guarda em volta do estandarte, só quando há herói por perto.
 function camp(i,t){
  const z=towns.get(i),post=L.post(z),people=around(post,L.reach);let c=camps.get(i)
  if(!people.length){if(c&&t-c.seen>45000){for(const m of c.mobs)drop(m);camps.delete(i)}return}
  if(!c){c={who:new Map(),mobs:[add(z,'capitao',post.x,post.y+30,{label:'Capitão cinzento',elite:true,h:z.tier*L.guard.captain,xp:z.tier*90,gold:z.tier*18,power:15+6*z.tier,strike:{range:70,radius:44,wind:1250,every:3600}})]};for(let k=0;k<L.guard.many;k++)c.mobs.push(soldier(z,post.x+58*Math.cos(k*1.257),post.y+48*Math.sin(k*1.257)));camps.set(i,c)}
  c.seen=t
  for(const m of [...c.mobs]){if(m.h<=0){drop(m);c.mobs=c.mobs.filter(o=>o!==m);continue}think(m,people,post,3.2,340)}
  if(c.mobs.length)return
  camps.delete(i);delete S.held[i];for(const p of players.values())if(c.who.has(p.id)&&d(p,post)<1000&&!p.room&&!p.match)pay(p,L.free,z,t,z.village.name+' está livre!')
  persist();messages.push('⚑ O estandarte cinzento queimou. '+z.village.name+' está livre!')
 }
 // Defesa aprendida: ele resiste ao elemento que mais o feriu da última vez.
 function strike(p,m,damage,type,t){
  const own=m.legion==='general'&&siege?.boss===m?siege:null,c=own?null:camps.get(m.atlas);if(own&&type===S.resist)damage=Math.max(1,Math.round(damage*(1-L.learn/100)))
  const real=Math.max(0,Math.min(m.h,damage)),book=own?.who||(siege?.mobs.includes(m)?siege.who:c?.who);if(book){const w=book.get(p.id)||{name:p.name,n:0};w.name=p.name;w.n+=real;book.set(p.id,w)}
  if(own&&Number.isInteger(type)&&type>=0&&type<elements)own.types[type]+=real
  return damage
 }
 function tick(t){
  if(t-last<100)return
  clock=t
  const step=last?Math.min(1000,t-last):0;last=t
  if(siege)return players.size?assault(t):(clear(),S.phase='marcha',S.wait=3*60000,persist())
  for(const i of heldKeys())camp(i,t)
  if(!players.size)return
  S.wait-=step;if(S.wait>0&&!(S.phase==='marcha'&&S.wait<L.warn&&!S.called))return
  if(S.phase==='exilio'){S.phase='marcha';S.wait=L.march;persist();messages.push('⚑ Batedores viram fumaça cinzenta. '+L.short+' voltou.'+(S.resist!=null?' Dizem que a armadura dele agora aguenta '+rules.elementNames[S.resist]+'.':''));return}
  if(!S.called){
   const from=towns.get(S.at).village,free=[...towns.values()].filter(z=>!S.held[z.i]);S.called=true
   if(!free.length||heldKeys().length>=L.most){S.wait=L.march;S.called=false;return}
   S.target=free.sort((a,b)=>d(a.village,from)-d(b.village,from))[Math.min(free.length-1,Math.floor(random()*3))].i;persist()
   if(works('torres'))messages.push('♜ Fogo nas torres! A legião marcha para '+towns.get(S.target).village.name+'. Faltam 5 minutos.')
   if(S.wait>0)return
  }
  if(S.wait<=0)besiege(towns.get(S.target),t)
 }
 const holds=i=>!!S.held[i],shut=p=>{const v=rules.villageAt(p);return v&&holds(v.i)?'A legião tomou '+v.name+'. Queime o estandarte para reabrir a feira.':null}
 const view=()=>({phase:S.phase,held:heldKeys(),target:siege||works('torres')&&S.called?S.target:null,wait:Math.round(S.wait/60000),resist:S.resist,rival:S.rival&&{name:S.rival.name,n:S.rival.n},falls:S.falls,...(siege?{end:siege.end,food:Math.ceil(siege.food),left:siege.mobs.length,boss:{h:Math.max(0,siege.boss.h),max:siege.boss.max}}:{})})
 return {tick,strike,view,holds,shut,state:S,siege:()=>siege,camps}
}
