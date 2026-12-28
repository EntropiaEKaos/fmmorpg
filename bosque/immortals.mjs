// Server-authoritative NPC itineraries, individual reputation and narrative.
import './immortals.js'
const lore=globalThis.immortalLore
const DAY=86400000, STOP=12000, RANGE=58
const loc=(room,name,path)=>({room,name,path})
// The four wanderers take stable, physical paths, with pauses for dialogue.
// At the end of a regional leg, a journey occurs off-screen via existing crossings.
const places={
 kael:[loc(0,'Bosque de Éldor · trilha dos carvalhos',[[-390,125],[-480,120],[-530,170],[-422,225]]),loc(3,'Vila do Cedro · praça oeste',[[-190,73],[-139,48],[-72,18],[-146,19]])],
 nyx:[loc(4,'Porto da Lua · mercado oeste',[[-192,73],[-137,29],[-64,43],[-65,87]]),loc(3,'Vila do Cedro · praça leste',[[42,52],[90,52],[148,66],[141,86]])],
 aelwyn:[loc(0,'Bosque de Éldor · ruínas do norte',[[-95,-225],[-65,-230],[-25,-225],[-15,-190]]),loc(18,'Lunargenta · praça da Lua',[[-80,20],[-45,20],[-45,80],[-80,80]])],
 tharok:[loc(0,'Bosque de Éldor · trilha sudoeste',[[-720,390],[-650,430],[-610,500],[-735,480]]),loc(4,'Porto da Lua · praça oeste',[[-156,64],[-55,64],[-61,82],[-153,90]])],
 seraphine:[loc(17,'Aurévia · Praça do Sol',[[80,60]])],
 durgan:[loc(19,'Karn-Dhur · distrito comercial',[[-80,20]])],
 morrigan:[loc(70,'Vila Candeia · Profundezas',[[5,-984]])],
 ilyon:[loc(80,'Porto das Nuvens · Céu de Éldor',[[-80,-100]])],
 vaelkor:[loc(0,'Bosque de Éldor · Selo Partido',[[-720,660]])]
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const safe=p=>p&&p.hp>0&&!p.down&&!p.match&&!p.out&&!p.visiting&&!p.aloft&&!p.queue&&!p.rowing&&!rules.riding(p)&&!rules.tame?.riding(p)&&!(p.room===0&&rules.zone(p))&&!rules.inWar(p)
const visible=p=>p&&!p.match&&!p.out&&!p.visiting&&!rules.inWar(p)
const byId=new Map(lore.map(a=>[a.id,a]))
const secrets={aelwyn:'juramento',ilyon:'pacto'}
const trialSpecs={kael:{name:'Eco da Lâmina',hp:170,damage:13},tharok:{name:'Colosso do Eco',hp:500,damage:24},vaelkor:{name:'Vaelkor · Selo Desperto',hp:850,damage:35}}
function itinerary(path){
 const route=[]
 for(let i=0;i<path.length;i++){
  const [x,y]=path[i],[u,v]=path[(i+1)%path.length],dx=u-x,dy=v-y
  const facing=Math.atan2(.42*dx+.65*dy,.84*dx-.54*dy)
  route.push({x,y,dx:0,dy:0,ms:STOP,facing})
  if(dx||dy)route.push({x,y,dx,dy,ms:1000*Math.hypot(dx,dy)/17,facing})
 }
 return {route,total:route.reduce((s,e)=>s+e.ms,0)}
}
const paths=Object.fromEntries(Object.entries(places).map(([id,legs])=>[id,legs.map(a=>({...a,...itinerary(a.path)}))]))
export function immortalPosition(id,t){
 const legs=paths[id],i=lore.findIndex(a=>a.id===id)
 if(!legs)return null
 // Each wanderer spends half a day in each region. Nyx rotates daily on UTC.
 const day=Math.floor(t/DAY),leg=legs[(day+(id==='nyx'?0:Math.floor((t-day*DAY)/(DAY/2)))+i)%legs.length]
 let time=((t+i*3175)%leg.total+leg.total)%leg.total
 for(const a of leg.route){
  if(time<a.ms){
   const moving=a.dx||a.dy,ramp=Math.min(350,a.ms*.15),d=a.ms-ramp
   const f=moving?(time<ramp?time*time/(2*ramp):time>a.ms-ramp?d-(a.ms-time)**2/(2*ramp):time-ramp/2)/d:0
   const rate=moving?Math.min(1,time/ramp,(a.ms-time)/ramp)/d:0
   return {room:leg.room,where:leg.name,x:a.x+a.dx*f,y:a.y+a.dy*f,vx:a.dx*rate,vy:a.dy*rate,facing:a.facing,ms:a.ms-time}
  }
  time-=a.ms
 }
 return null
}
export const immortalPaths=places
const fresh=()=>({quests:{},choices:{}})
const quest=(p,id)=>p.immortals?.quests?.[id]||{step:0,count:0}
const testimonies=p=>lore.slice(0,8).filter(a=>quest(p,a.id).step===3).length
const chapterOne=p=>lore.slice(0,4).filter(a=>quest(p,a.id).step===3).length
const unlocked=(p,a)=>p.level>=a.level&&(a.chapter===1||a.chapter===2&&chapterOne(p)===4||a.chapter===3&&testimonies(p)===8)
const mutate=p=>p.immortals??=fresh()
const close=(p,a,t)=>{const pos=immortalPosition(a.id,t);return safe(p)&&pos&&p.room===pos.room&&distance(p,pos)<=RANGE}
const eligibleMob=m=>m&&!m.room&&m.h<=0&&m.tier>0&&!m.name&&!m.elite&&!m.scripted&&!m.dummy&&!m.design&&m.event==null&&!m.pack&&!m.legion&&!m.match&&!m.colossus&&!m.giant&&!m.hourly&&!m.ward&&!m.eco&&!m.cooperative&&!m.raid&&!m.caravan&&!m.livingWorld
export const isImmortal=op=>['immortalStart','immortalAnswer','immortalTrial','immortalClaim','immortalLeave','immortalRecipe','immortalBrew','immortalAura'].includes(op)
export function immortals({players,earn,save,damage,open,canFight=()=>true}){
 const runs=new Map()
 const live=(p,r,t)=>safe(p)&&p.room===r.boss.room&&distance(p,r.site)<=165&&p.last>=t-6000&&t<r.end
 const mark=(p,id)=>{const q=mutate(p).quests[id]??={step:0,count:0};return q}
 const complete=p=>quest(p,'vaelkor').step===3
 function view(p,t){
  const r=runs.get(p.id),active=r&&live(p,r,t)?r:null
  const roster=lore.map(a=>{
   const pos=immortalPosition(a.id,t),q=quest(p,a.id)
   return {id:a.id,...(pos.room===p.room?pos:{room:pos.room,where:pos.where}),near:close(p,a,t),available:unlocked(p,a),step:q.step,count:q.count,rep:q.step===3?5:q.step===2?2:q.step===1?1:0}
  })
  return {roster,npcs:visible(p)?roster.filter(a=>a.room===p.room).map(({id,x,y,vx,vy,ms,facing,near})=>({id:'immortal-'+id,immortal:id,x,y,vx,vy,ms,facing,near})):[],testimonies:testimonies(p),chapter:chapterOne(p)<4?1:testimonies(p)<8?2:3,choices:p.immortals?.choices||{},recipe:!!p.immortals?.recipe,aura:!!p.immortalAura,complete:complete(p),title:complete(p)?(p.immortals.choices.seraphine==='povo'?'Guardião do Povo':'Guardião da Coroa'):null,active:active?{id:active.id,name:active.boss.label,hp:Math.max(0,active.boss.h),max:active.boss.max,end:active.end,pulse:active.pulse,aid:active.aid||0}:null}
 }
 function action(p,a,t){
  if(!safe(p))return 'Converse a pé, vivo, em uma região segura.'
  if(a.op==='immortalLeave'){if(!runs.delete(p.id))return 'Nenhum desafio dos Imortais em curso.';return 'Desafio abandonado. Pode tentar novamente.'}
  const n=byId.get(a.id)
  if(!n||!close(p,n,t))return 'Aproxime-se do Imortal indicado.'
  const q=quest(p,n.id)
  if(!unlocked(p,n))return 'Complete o capítulo anterior e alcance o nível necessário.'
  if(a.op==='immortalStart'&&q.step===0){mark(p,n.id).step=1;save(p);return 'Crônica iniciada: '+n.title}
  if(a.op==='immortalAnswer'&&q.step===1&&['riddle','choice'].includes(n.kind)){
   if(!n.choices.some(c=>c[0]===a.answer))return 'Escolha inválida.'
   if(n.kind==='riddle'&&a.answer!==secrets[n.id])return 'O eco permaneceu silencioso. Releia a visão e tente novamente.'
   if(n.kind==='choice')mutate(p).choices[n.id]=a.answer
   mark(p,n.id).step=2;save(p);return 'Testemunho revelado. Converse novamente para registrá-lo.'
  }
  if(a.op==='immortalTrial'&&q.step===1&&(n.kind==='trial'||n.kind==='hunt'&&q.count>=n.count)){
   if(runs.has(p.id)||!canFight(p,t))return 'Conclua o desafio atual primeiro.'
   const spec=trialSpecs[n.id],site={x:p.x,y:p.y}
   const point=[[38,0],[-38,0],[0,38],[0,-38]].map(([x,y])=>({x:p.x+x,y:p.y+y})).find(a=>open(p,a.x,a.y))
   if(!point)return 'Procure um espaço livre perto do Imortal.'
   const boss={...point,id:'immortal-boss-'+p.id+'-'+n.id,room:p.room,h:spec.hp,max:spec.hp,tier:2,elite:true,scripted:true,immortalBoss:n.id,label:spec.name}
   runs.set(p.id,{id:n.id,boss,site,end:t+180000,next:t+2000,pulse:null,damage:spec.damage})
   return 'Desafio: '+spec.name+' · desvie dos círculos carmesim.'
  }
  if(a.op==='immortalClaim'&&q.step===2){
   mark(p,n.id).step=3;mark(p,n.id).at=t||1
   if(n.id==='durgan')p.immortalAura=true
   p.gold+=n.reward[0];earn(p,n.reward[1]);save(p)
   return n.id==='vaelkor'?'A verdade do selo foi registrada! · '+view(p,t).title:'Testemunho registrado · +'+n.reward[0]+' ouro · +'+n.reward[1]+' XP · Reputação 5/5'
  }
  if(n.id==='nyx'&&q.step===3){
   if(a.op==='immortalRecipe'&&!p.immortals.recipe){
    if(p.gold<30)return 'A fórmula antiga custa 30 ouro.'
    p.gold-=30;mutate(p).recipe=true;save(p);return 'Fórmula adquirida: Infusão dos Ecos.'
   }
   if(a.op==='immortalBrew'&&p.immortals.recipe){
    if((p.bag[1]||0)<1||(p.bag[2]||0)<1)return 'É preciso 1 Erva e 1 Essência.'
    if(p.bag[6]>=97)return 'Libere espaço para as poções.'
    p.bag[1]--;p.bag[2]--;p.bag[6]+=2;save(p);return 'Infusão dos Ecos preparada · +2 Poções.'
   }
  }
  if(n.id==='durgan'&&q.step===3&&a.op==='immortalAura'){p.immortalAura=!p.immortalAura;save(p);return p.immortalAura?'Marca da Forja acesa.':'Marca da Forja recolhida.'}
  return 'Cumpra a etapa atual da crônica.'
 }
 function credit(p,id){const q=quest(p,id),a=byId.get(id);if(q.step!==1||!safe(p)||q.count>=a.count)return
  q.count++;if(q.count>=a.count&&a.kind!=='hunt')q.step=2;save(p)}
 function killed(p,m){if(eligibleMob(m))credit(p,'tharok')}
 function gathered(p,m){if(m&&!m.room&&[0,1].includes(m.type)&&!m.garden&&m.isle==null&&m.atlas==null)credit(p,'nyx')}
 function crafted(p){credit(p,'durgan')}
 function visibleBoss(p,t){const r=runs.get(p.id);return r&&live(p,r,t)?[r.boss]:[]}
 function hit(p,boss,t,applied,servant=false){
  const r=runs.get(p.id);if(!r||r.boss!==boss||!live(p,r,t))return false
  // Tharok assists after a real attack, never deals the final blow.
  if(r.id==='tharok'&&!servant&&applied>0&&boss.h>1&&t-(r.aid||0)>=4000){boss.h=Math.max(1,boss.h-22);r.aid=t}
  if(boss.h>0)return false
  runs.delete(p.id);mark(p,r.id).step=2;save(p);return true
 }
 function tick(t){
  for(const [id,r] of runs){
   const p=Array.from(players.values()).find(a=>a.id===id)
   if(!p||!live(p,r,t)){runs.delete(id);continue}
   if(r.pulse&&t>=r.pulse.at){if(distance(p,r.pulse)<=r.pulse.radius)damage(p,r.damage,t);r.pulse=null}
   if(!r.pulse&&t>=r.next){r.pulse={x:p.x,y:p.y,radius:46,at:t+1450};r.next=t+4700}
  }
 }
 return {view,action,killed,gathered,crafted,visible:visibleBoss,hit,tick}
}
