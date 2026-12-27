// Os Segredos de Éldor · independent of the tutorial / survey.
// Story progress and rewards are server-owned; encounters are ephemeral and private.
import './rules.js'
const LEVEL=5, LIMIT=180000, RANGE=55
const npc=(id,name,room,x,y)=>Object.freeze({id,name,room,x,y,type:'npc'})
const place=(id,name,x,y)=>Object.freeze({id,name,room:0,x,y,type:'place'})
const IRIA=npc('iria','Iria · Cronista',0,50,100)
const LOEN=npc('loen','Loen · Arquivista',3,69,75)
const TARI=npc('tari','Tari · Vigia',4,-43,77)
const RUIN=place('ruin','Selo dos Sussurros',-92,-225)
const HEART=place('heart','Coração de Éldor',-570,80)
const VOWS=Object.freeze({
 memoria:Object.freeze({name:'Memória',goal:'Colete três recursos naturais no Bosque',hint:'Preserve os vestígios de Éldor. Colha 3 cristais ou ervas naturais no Bosque, depois procure o Selo dos Sussurros.',title:'Guardião da Memória'}),
 centelha:Object.freeze({name:'Centelha',goal:'Derrote três criaturas naturais no Bosque',hint:'Proteja os viajantes. Vença 3 criaturas comuns naturais no Bosque, depois procure o Selo dos Sussurros.',title:'Portador da Centelha'})
})
const REWARD=Object.freeze({gold:320,xp:460})
const CHAPTERS=['I · O mapa partido','II · A memória ferida','III · O juramento de Éldor']
const BOSSES=[
 {name:'Sentinela dos Sussurros',max:230,damage:18,site:RUIN},
 {name:'O Esquecido de Éldor',max:390,damage:26,site:HEART}
]
const meters=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const safe=p=>p&&p.hp>0&&!p.down&&!p.out&&!p.match&&!p.queue&&!p.aloft&&!rules.zone(p)&&!rules.inWar(p)
const near=(p,a)=>safe(p)&&p.room===a.room&&meters(p,a)<=RANGE
const state=p=>p.eldorStory??={step:0,choice:null,count:0}
const done=p=>p.eldorStory?.step===7
export const isEldorStory=op=>['eldorStoryStart','eldorStoryChoose','eldorStoryTrial','eldorStorySpeak','eldorStoryClaim','eldorStoryLeave'].includes(op)
export function eldorCampaign({players,earn,save,damage}){
 const runs=new Map()
 const current=p=>runs.get(p.id)
 const live=(p,r,t)=>safe(p)&&p.room===r.boss.room&&meters(p,r.site)<=180&&p.last>=t-5000&&t<r.end
 function view(p,t){
  const s=p.eldorStory||{step:0,choice:null,count:0},v=VOWS[s.choice],r=current(p),active=r&&live(p,r,t)?r:null
  const target=[IRIA,LOEN,RUIN,RUIN,TARI,HEART,IRIA,null][s.step]??null
  const available=p.level>=LEVEL
  const boss=s.step===3?BOSSES[0]:s.step===5?BOSSES[1]:null
  const loc=target?.room===p.room?target:null
  const objective=[
   'Encontre Iria no Bosque de Éldor.',
   'Fale com Loen na Vila do Cedro e escolha seu juramento.',
   v?.goal||'Cumpra o juramento escolhido.',
   'Abra o Selo dos Sussurros e vença seu guardião.',
   'Leve o fragmento a Tari no Porto da Lua.',
   'Restaure o Coração de Éldor e derrote o Esquecido.',
   'Retorne a Iria no Bosque para encerrar a história.',
   'Campanha concluída.'
  ][s.step]
  const dialogue=[
   '“As páginas do mapa de meu avô foram apagadas. Procure Loen no Cedro; há um nome escondido nos fragmentos.”',
   '“O selo pode ser preservado ou defendido. Escolha. A memória exige cuidado; a centelha, coragem. Ambas podem salvar Éldor.”',
   s.choice==='memoria'?'“Cada planta e cristal guarda um eco. Reúna três vestígios; leve-os ao selo.”':'“Os viajantes não chegam mais. Proteja a estrada e mostre ao selo que Éldor ainda vive.”',
   '“A pedra sussurra. Seu guardião desperta. Fuja dos círculos vermelhos antes que o eco atinja você.”',
   '“Este fragmento fala do Esquecido, um guardião que perdeu o nome. O Coração de Éldor guarda sua memória. Só você poderá libertá-lo.”',
   '“Devolva o nome ao guardião. O coração foi tomado pela névoa: lute e desvie dos pulsos.”',
   '“O guardião dorme em paz. As páginas se recompuseram; seu juramento ficará escrito no Códice.”',
   s.choice==='memoria'?'Iria registrou sua escolha: as memórias foram preservadas.':'Iria registrou sua escolha: a chama dos viajantes foi protegida.'
  ][s.step]
  const pin=available&&target&&s.step!==2&&!done(p)?(loc??rules.routes.find(a=>a.from===p.room&&a.to===target.room)??(p.room===0?null:rules.routes.find(a=>a.from===p.room&&a.to===0))):null
  return {title:'Os Segredos de Éldor',chapter:CHAPTERS[s.step<2?0:s.step<5?1:2],minimumLevel:LEVEL,available,step:s.step,choice:s.choice,count:s.count??0,goal:3,objective,dialogue,complete:done(p),reward:REWARD,earned:done(p)?v?.title:null,choices:Object.entries(VOWS).map(([id,x])=>({id,...x})),target,near:available&&target&&near(p,target),marker:available&&loc&&s.step!==2&&!done(p)?loc:null,pin:pin?{x:pin.x,y:pin.y}:null,boss:boss?.name,active:active?{name:active.boss.label,hp:Math.max(0,active.boss.h),max:active.boss.max,end:active.end,pulse:active.pulse}:null,last:s.last??null}
 }
 function action(p,a,t){
  if(!safe(p))return 'Campanha indisponível neste local.'
  if(p.level<LEVEL)return 'Alcance o nível '+LEVEL+' para iniciar a campanha.'
  const s=state(p)
  if(done(p))return 'Campanha já concluída.'
  if(a.op==='eldorStoryLeave'){
   if(!runs.delete(p.id))return 'Nenhum desafio ativo.'
   s.last='Você saiu do desafio. Pode tentar novamente.';save(p);return s.last
  }
  if(a.op==='eldorStoryStart'&&s.step===0&&near(p,IRIA)){
   s.step=1;save(p);return 'Capítulo I · O mapa partido.'
  }
  if(a.op==='eldorStoryChoose'&&s.step===1&&near(p,LOEN)){
   if(!Object.hasOwn(VOWS,a.id))return 'Escolha Memória ou Centelha.'
   s.choice=a.id;s.count=0;s.step=2;save(p);return 'Juramento: '+VOWS[s.choice].name+'.'
  }
  if(a.op==='eldorStorySpeak'&&s.step===4&&near(p,TARI)){
   s.step=5;save(p);return 'Capítulo III · O juramento de Éldor.'
  }
  if(a.op==='eldorStoryTrial'&&(s.step===3||s.step===5)){
   const b=BOSSES[s.step===3?0:1]
   if(!near(p,b.site))return 'Aproxime-se do marco indicado.'
   if(current(p))return 'O guardião já despertou.'
   const boss={id:'eldor-story-'+p.id+'-'+s.step,room:0,x:b.site.x+37,y:b.site.y,h:b.max,max:b.max,tier:2,elite:true,scripted:true,eldorStoryBoss:true,label:b.name}
   runs.set(p.id,{boss,site:b.site,end:t+LIMIT,next:t+2100,pulse:null,damage:b.damage})
   s.last=null;save(p);return b.name+' despertou! Desvie dos pulsos.'
  }
  if(a.op==='eldorStoryClaim'&&s.step===6&&near(p,IRIA)){
   s.step=7;s.completedAt=t;s.last=null;p.gold+=REWARD.gold;earn(p,REWARD.xp);save(p)
   return 'Título: '+VOWS[s.choice].title+' · +'+REWARD.gold+' ouro · +'+REWARD.xp+' XP'
  }
  return 'Cumpra a etapa atual e aproxime-se do personagem ou marco indicado.'
 }
 function credit(p,choice){
  const s=p.eldorStory
  if(s?.step!==2||s.choice!==choice||!safe(p)||p.room!==0)return
  s.count=Math.min(3,s.count+1)
  if(s.count===3){s.step=3;s.last='Juramento cumprido! Procure o Selo dos Sussurros.'}
  save(p)
 }
 function killed(p,m){
  if(!m||!Number.isFinite(m.h)||m.h>0||m.room||m.tier!==1||m.name||m.elite||m.scripted||m.dummy||m.design||m.event!=null||m.pack||m.legion||m.match||m.colossus||m.giant||m.hourly||m.ward||m.eco||m.cooperative||m.raid||m.caravan||m.livingWorld)return
  credit(p,'centelha')
 }
 function gathered(p,m){
  if(!m||m.room||![0,1].includes(m.type)||m.garden||m.isle!=null||m.atlas!=null)return
  credit(p,'memoria')
 }
 function visible(p,t){const r=current(p);return r&&live(p,r,t)?[r.boss]:[]}
 function hit(p,boss,t){
  const r=current(p)
  if(!r||r.boss!==boss||!live(p,r,t)||boss.h>0)return false
  const s=state(p);if(s.step!==3&&s.step!==5)return false
  runs.delete(p.id);s.step++;s.last=boss.label+' vencido!';save(p)
  return true
 }
 function tick(t){
  for(const [id,r] of runs){
   const p=[...players.values()].find(h=>h.id===id)
   if(!p||!live(p,r,t)){
    runs.delete(id)
    if(p){const s=state(p);s.last='O guardião voltou a adormecer. Retorne ao marco para tentar novamente.';save(p)}
    continue
   }
   if(r.pulse&&t>=r.pulse.at){
    if(meters(p,r.pulse)<=52)damage(p,r.damage,t)
    r.pulse=null
   }
   if(!r.pulse&&t>=r.next){
    r.pulse={x:p.x,y:p.y,at:t+1450,radius:52}
    r.next=t+4800
   }
  }
 }
 return {view,action,killed,gathered,visible,hit,tick}
}
