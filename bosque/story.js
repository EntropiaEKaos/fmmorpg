let storySignature='',storyTab=0,surveyPin=null
function followSurvey(){
 const s=state.survey
 if(!s.unlocked||s.complete||s.ready)return null
 const next=s.points.filter(a=>!a.visited)
 return next.find(a=>a.id===surveyPin)||next[0]
}
function storyTracker(){
 const s=state.story,q=state.survey,active=q.unlocked&&!q.complete,tracked=followSurvey()
 const task=s.objectives.find(a=>a.count<a.goal)
 const contract=s.complete&&!active&&p.quest?rules.quests[p.quest.i]:null
 storyName.textContent=active?q.title:contract?contract[0]:q.complete?q.title:s.title
 storyHint.textContent=active?(q.ready?'Entregue a Maia':tracked?.name||'Explore o bosque'):contract?'Contrato de Lia':q.complete?'Cartógrafo de Éldor':s.complete?'Capítulo concluído':s.ready?'Entregue a Maia':task.label
 storyCount.textContent=active?q.visited+' / '+q.total:contract?Math.min(contract[2],Math.max(0,p[contract[1]]-p.quest.start))+' / '+contract[2]:s.complete?'✓':s.ready?'◆':task.count+' / '+task.goal
 const signature=[s.complete,s.near,q.visited,q.complete,p.room,p.quest?.i,...s.objectives.map(a=>a.count),p.quest?p[rules.quests[p.quest.i][1]]:null].join(':')
 if(current===4&&signature!==storySignature){const top=popup.scrollTop;storyPanel();popup.scrollTop=top}
 storySignature=signature
}
function storyPanel(tab=storyTab){
 storyTab=tab
 const s=state.story,q=state.survey
 popup.replaceChildren()
 const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar missões')
 node(popup,'b','Missões de Éldor')
 node(popup,'hr')
 for(const [i,name] of ['I · Sinais na trilha','II · Marcos de Éldor'].entries()){
  const b=node(popup,'button',name,'story-action');b.classList.toggle('on',tab===i)
  b.setAttribute('aria-pressed',String(tab===i));b.onclick=()=>storyPanel(i)
 }
 if(tab===1){surveyPanel(q);return}
 node(popup,'hr')
 node(popup,'strong','CAPÍTULO I')
 node(popup,'h3',s.title,'story-title')
 node(popup,'p','Maia patrulha o bosque. Mostre que você sabe se defender, colher recursos e preparar suprimentos.')
 for(const step of s.objectives){
  const row=node(popup,'div',null,'story-step')
  const name=node(row,'em',(step.count===step.goal?'✓ ':'')+step.label)
  const meter=node(row,'progress');meter.max=step.goal;meter.value=step.count;meter.setAttribute('aria-label',step.label)
  node(row,'span',step.count+' / '+step.goal)
  node(row,'p',step.tip)
 }
 if(!s.complete&&s.objectives[2].count<s.objectives[2].goal){
  const workshop=node(popup,'button','Abrir Oficina');workshop.className='story-action';workshop.onclick=()=>panel(0)
 }
 node(popup,'p',s.complete?'Recompensa recebida.':s.reward.gold+' moedas · '+s.reward.xp+' XP')
 if(s.ready){
  node(popup,'p',s.near?'Maia está ao seu lado.':s.guide?'Siga o losango dourado no minimapa até Maia.':'Volte ao Bosque de Éldor e procure Maia.')
  const claim=node(popup,'button','Entregar capítulo');claim.className='story-action'
  claim.disabled=!s.near;claim.onclick=()=>{storyTab=1;cmd.action={op:'finishStory'}}
 }
 node(popup,'hr')
 if(p.quest){
  const [name,key,goal,desc]=rules.quests[p.quest.i]
  node(popup,'em',name)
  node(popup,'p',desc+' · '+Math.min(goal,Math.max(0,p[key]-p.quest.start))+' / '+goal+'. Entregue o contrato a Lia em uma das cidades.')
 }else node(popup,'p','Contratos repetíveis continuam disponíveis com Lia nas cidades (T).')
 const cities=node(popup,'button','Ver cidades');cities.className='story-action';cities.onclick=()=>panel(8)
}
const fieldScout={job:2,race:1,skin:1,hair:0,color:2,facing:1,bag:[]}
function drawStoryGuide(x,y){
 oval(x,y,16,6,'#101b2999')
 sprite(fieldScout,x,y,1.6)
 const [px,py]=project(p.x,p.y)
 const labelY=Math.abs(x-px)<99&&Math.abs(y-py)<19?Math.min(y-47,py-66):y-47
 if(!state.story.complete||state.survey.ready)title(x,labelY-14,state.story.ready||state.survey.ready?'◆':'◇','#ffe197')
 title(x,labelY,'Maia · Batedora','#fff1b7')
}

function surveyPanel(s){
 node(popup,'hr')
 node(popup,'strong','CAPÍTULO II')
 node(popup,'h3',s.title,'story-title')
 if(!s.unlocked){node(popup,'p','Conclua Sinais na trilha para receber a próxima missão de Maia.');return}
 const tracked=followSurvey()
 node(popup,'p',s.complete?'Título conquistado: '+s.reward.title+'.':'Maia quer saber se as rotas seguem abertas. Aproxime-se dos três marcos para registrá-los no mapa.')
 for(const point of s.points){
  const row=node(popup,'div',null,'story-step')
  node(row,'em',(point.visited?'✓ ':'◇ ')+point.name)
  node(row,'p',point.visited?'Descoberto':point.hint)
  if(!point.visited){
   const track=node(row,'button',tracked?.id===point.id?'Rastreando':'Marcar no mapa','story-action')
   track.setAttribute('aria-pressed',String(tracked?.id===point.id))
   track.onclick=()=>{surveyPin=point.id;storyPanel(1)}
  }
 }
 if(!s.complete)node(popup,'p',s.reward.gold+' moedas · '+s.reward.xp+' XP · título '+s.reward.title)
 if(s.ready){
  node(popup,'p',s.near?'Entregue suas anotações.':'Retorne a Maia no bosque para entregar as anotações.')
  const claim=node(popup,'button','Entregar mapa a Maia','story-action')
  claim.disabled=!s.near;claim.onclick=()=>{cmd.action={op:'finishSurvey'}}
 }
 if(!s.complete&&s.points[0]?.x==null)node(popup,'p','Volte ao Bosque de Éldor para ver os marcos no mapa.')
}
function drawSurveyMap(ctx,w,h,x,y,z,isMinimap){
 const s=state.survey
 if(!s.unlocked)return
 const guide=state.story.guide
 const tracked=s.ready&&guide?{...guide,id:'return'}:followSurvey()
 const points=s.ready&&guide?[...s.points,tracked]:s.points
 ctx.save()
 ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 for(const a of points){
 if(a.x==null||a.visited&&isMinimap)continue
 const tx=(a.x-x)/z,ty=(a.y-y)/z
 const focus=tracked?.id===a.id
 const radius=Math.min(w,h)/2-10
 const distance=Math.hypot(tx,ty)
 if(isMinimap&&distance>radius&&!focus)continue
 const fit=isMinimap&&distance>radius?radius/distance:1
 ctx.fillStyle=a.visited?'#9dd596':focus?'#ffe197':'#c8b88b'
 ctx.fillText(a.visited?'✓':focus?'◆':'◇',w/2+tx*fit,h/2+ty*fit)
 }
 ctx.restore()
}
function drawSurveyBeacons(t){
 const tracked=followSurvey()
 for(const a of state.survey.points){
 if(a.x==null||a.visited)continue
 const [x,y]=project(a.x,a.y)
 const focus=tracked?.id===a.id
 const float=Math.sin(t/220)*2
 oval(x,y,11,5,'#0c1b2399')
 if(focus)glow(x,y-9,16,'#e1b9699e')
 box(x-4,y-14,8,12,'#243646')
 box(x-3,y-14,6,10,focus?'#d6b05c':'#91835d')
 box(x-1,y-12,2,4,'#fff3bd')
 title(x,y-24+float,focus?'◆':'◇','#ffe1a0')
 }
}
