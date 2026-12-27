const eldorStoryLooks={
 iria:{job:1,race:1,skin:1,hair:2,color:0,gender:1,facing:0,bag:[]},
 loen:{job:10,race:0,skin:0,hair:3,color:4,gender:0,facing:0,bag:[]},
 tari:{job:4,race:2,skin:1,hair:1,color:2,gender:1,facing:0,bag:[]}
}
function eldorStoryPanel(s){
 if(!s)return
 node(popup,'hr');node(popup,'strong','CAMPANHA NARRATIVA')
 node(popup,'h3',s.title,'story-title');node(popup,'em',s.chapter)
 if(!s.available){node(popup,'p','Disponível a partir do nível '+s.minimumLevel+'.');return}
 if(s.complete){node(popup,'p','✓ '+s.earned);node(popup,'p',s.dialogue);node(popup,'p','Recompensa recebida.');return}
 const milestones=['Mapa partido','Juramento escolhido','Juramento cumprido','Guardião vencido','Fragmento entregue','Esquecido vencido','História concluída']
 const meter=node(popup,'progress');meter.max=7;meter.value=s.step;meter.setAttribute('aria-label','Progresso da campanha')
 node(popup,'small',s.step+' / 7 etapas · '+milestones[Math.min(s.step,6)])
 node(popup,'div','◆ '+s.objective,'story-step')
 node(popup,'p',s.dialogue)
 if(s.choice)node(popup,'p','Juramento: '+s.choices.find(c=>c.id===s.choice)?.name)
 if(s.step===2){
  const row=node(popup,'div',null,'story-step');const m=node(row,'progress');m.max=s.goal;m.value=s.count;node(row,'span',s.count+' / '+s.goal)
 }
 if(s.active){
  const row=node(popup,'div',null,'story-step');node(row,'b',s.active.name)
  const m=node(row,'progress');m.max=s.active.max;m.value=s.active.hp
  node(row,'p',s.active.hp+' / '+s.active.max+' PV · '+(s.active.pulse?'Saia do círculo vermelho!':'Desvie dos pulsos e ataque.'))
  const b=node(popup,'button','Abandonar tentativa','story-action');b.onclick=()=>send('eldorStoryLeave')
 }else{
  const action=(label,op,id)=>{
   const b=node(popup,'button',label,'story-action');b.type='button';b.disabled=!s.near;b.onclick=()=>{send(op,{id});if(op==='eldorStoryTrial')closePanel()};return b
  }
  if(s.step===0)action('Ouvir Iria e iniciar', 'eldorStoryStart')
  if(s.step===1)for(const a of s.choices){action('Juramento da '+a.name,'eldorStoryChoose',a.id);node(popup,'small',a.hint)}
  if(s.step===3||s.step===5)action('Despertar '+s.boss,'eldorStoryTrial')
  if(s.step===4)action('Entregar fragmento a Tari','eldorStorySpeak')
  if(s.step===6)action('Encerrar campanha com Iria','eldorStoryClaim')
  if(!s.near&&s.pin&&s.step!==2){
   const b=node(popup,'button','Caminhar até o marcador violeta','story-action')
   b.onclick=()=>{Object.assign(cmd,{x:s.pin.x,y:s.pin.y,auto:null});closePanel()}
  }
 }
 if(s.last)node(popup,'p',s.last)
 node(popup,'hr');node(popup,'p',s.reward.gold+' ouro · '+s.reward.xp+' XP · título do juramento (recompensa única)')
}
function eldorStoryTrack(){
 const s=state.eldorStory
 if(!s?.available||s.complete||!s.step||state.farol?.active||state.crypt?.active)return
 storyName.textContent='Os Segredos de Éldor';storyHint.textContent=s.active?'Derrote '+s.active.name:s.objective
 storyCount.textContent=s.step===2?s.count+' / '+s.goal:s.step+' / 7'
}
function eldorStoryObjects(t){
 const a=state.eldorStory?.marker
 if(!a)return []
 return [{x:a.x,y:a.y,service:true,paint(x,y){
  oval(x,y,16,5,'#101b2999')
  if(a.type==='npc')sprite(eldorStoryLooks[a.id],x,y,1.6)
  else{
   glow(x,y-9,23,'#bc80ff88')
   box(x-12,y-8,24,8,'#2d2540');box(x-8,y-24,16,18,'#8066ad')
   box(x-4,y-22,8,11,'#ce9aff');box(x-2,y-20,4,5,'#fff1c2')
   for(let q of [-1,1])box(x+q*13-2,y-10,4,3,'#c48aff')
  }
  title(x,y-58+Math.sin(t/250)*2,'✦','#dfb4ff')
  title(x,y-44,a.name,'#f9e4ff')
 }}]
}
function pickEldorStory(u,v){
 const a=state.eldorStory?.marker
 if(!a)return false
 const [x,y]=project(a.x,a.y)
 if(Math.hypot(u-x,v-y+(a.type==='npc'?20:10))>25)return false
 current=4;popup.hidden=false;popup.dataset.view=4;aim=null;storyPanel(3);return true
}
function eldorStoryMap(ctx,w,h,x,y,z,minimap){
 const a=state.eldorStory?.pin
 if(!a)return
 const dx=(a.x-x)/z,dy=(a.y-y)/z,n=Math.hypot(dx,dy),limit=Math.min(w,h)/2-12
 const f=minimap&&n>limit?limit/n:1
 ctx.save();ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#171122';ctx.lineWidth=4;ctx.fillStyle='#d8b0ff'
 const u=w/2+dx*f,v=h/2+dy*f;ctx.strokeText('✦',u,v);ctx.fillText('✦',u,v);ctx.restore()
}
function drawEldorStory(t){
 const active=state.eldorStory?.active
 if(active?.pulse){const a=active.pulse;castZone(a.x,a.y,a.radius,'#fa536d',.23+.1*Math.sin(t/100));const [u,v]=project(a.x,a.y);title(u,v+20,'Eco · '+(Math.max(0,a.at-t)/1000).toFixed(1)+' s','#ffd9dc')}
}
function paintEldorStoryBoss(a,x,y,t){
 c.save();c.translate(x,y);c.scale(1.3,1.3)
 westSpirit(a,0,0,t)
 glow(0,-25,22,'#b06bfa88')
 box(-2,-33,4,4,'#f4d7ff');box(-3,-17,6,3,'#c7a0ff')
 c.restore()
 title(x,y-71,a.label,'#debaff')
}
