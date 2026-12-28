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
 const f=state.lighthouse
 if(f.step>0&&f.step<4){
  storyName.textContent=f.title;storyHint.textContent=f.objective;storyCount.textContent=f.step+' / 3'
 }
 const challenge=state.farol?.active
 if(challenge){
  storyName.textContent=challenge.name
  storyHint.textContent=challenge.won?'Vitória no Farol':challenge.ritual?'Interrompa o ritual!':challenge.barrier?(challenge.mode===0?'Alterne Gelo e Raio':'Defenda os focos'):'Derrote o Sentinela'
  storyCount.textContent=farolClock(challenge.end-state.now)
 }
 const interrupt=document.getElementById('farolInterrupt')
 interrupt.hidden=!challenge?.ritual
 interrupt.disabled=!challenge?.canInterrupt
 interrupt.textContent=challenge?.canInterrupt?'✷ Interromper ritual':'✷ Aproxime-se para interromper'
 eldorStoryTrack()
 const signEldor=state.eldorStory;const signature=[signEldor?.step,signEldor?.near,signEldor?.choice,signEldor?.count,signEldor?.active?.hp,signEldor?.active?.pulse?.at,signEldor?.last,state.farol?.near,state.farol?.title,state.farol?.appearance,challenge?.hp,challenge?.barrier,challenge?.mark,challenge?.lensReady,challenge?.focus?.at,challenge?.focusResult,challenge?.ritual?.at,challenge?.canInterrupt,challenge?.ritualResult,challenge?.won,f.unlocked,f.step,f.near,s.complete,s.near,q.visited,q.complete,p.room,p.quest?.i,...s.objectives.map(a=>a.count),p.quest?p[rules.quests[p.quest.i][1]]:null].join(':')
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
 for(const [i,name] of ['I · Sinais na trilha','II · Marcos de Éldor','Expedição ao Farol','✦ Os Segredos de Éldor'].entries()){
  const b=node(popup,'button',name,'story-action');b.classList.toggle('on',tab===i)
  b.setAttribute('aria-pressed',String(tab===i));b.onclick=()=>storyPanel(i)
 }
 const rootExpedition=node(popup,'button','Cripta das Raízes','story-action');rootExpedition.onclick=()=>panel(20)
 const chronicle=node(popup,'button','✧ Crônicas dos Imortais','story-action');chronicle.onclick=()=>panel(37)
 const roam=node(popup,'button','Cael, andarilho','story-action');roam.onclick=()=>panel(14)
 if(tab===3){eldorStoryPanel(state.eldorStory);return}
 if(tab===2){lighthousePanel(state.lighthouse);return}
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

function openLighthouse(){
 current=4;popup.hidden=false;aim=null;storyPanel(2)
}
function lighthousePanel(f){
 node(popup,'hr')
 node(popup,'strong','EXPLORAÇÃO · OESTE DE ÉLDOR')
 node(popup,'h3',f.title,'story-title')
 if(!f.unlocked){node(popup,'p','A expedição abre no nível '+f.minimumLevel+', quando você também recebe o Corcel.');return}
 if(f.step===4){node(popup,'p','✓ Título conquistado: '+f.reward.title+'.');farolPanel(state.farol);return}
 const text=[
 'Lia perdeu o contato com o antigo Farol de Aster. Fale com ela na Vila do Cedro para investigar.',
 'Volte ao Bosque e siga a estrada para oeste. O Corcel ajuda na travessia; use Shift + R para montá-lo.',
 'Combine dois elementos compatíveis para romper a barreira do Sentinela. A Lança prismática (Y) e a Runa de gelo (7) formam Tempestade no catálogo padrão. Fogo + Gelo, Sombra + Luz ou Físico + Raio também funcionam. Aqui você pode fazer a combinação sozinho. Saia do círculo vermelho antes do impacto.',
 'O caminho está livre. Volte a Lia na Vila do Cedro e conte o que encontrou.'
 ]
 node(popup,'p',text[f.step])
 node(popup,'div','◆ '+f.objective,'story-step')
 node(popup,'p',f.reward.gold+' moedas · '+f.reward.xp+' XP · título '+f.reward.title)
 if(f.step===0||f.step===3){
  const b=node(popup,'button',f.step===0?'Aceitar expedição':'Entregar a Lia','story-action')
  b.disabled=!f.near
  b.onclick=()=>{cmd.action={op:f.step===0?'startLighthouse':'finishLighthouse'}}
  if(!f.near)node(popup,'p','Use o mapa (M) para procurar a rota até a Vila do Cedro e fale com Lia na praça.')
 }else if(p.room!==0)node(popup,'p','Volte ao Bosque para seguir o marcador no minimapa.')
}
function lighthouseMap(ctx,w,h,x,y,z,isMinimap){
 const f=state.lighthouse,a=f.pin
 if(!a)return
 const dx=(a.x-x)/z,dy=(a.y-y)/z,d=Math.hypot(dx,dy)
 const factor=isMinimap&&d>Math.min(w,h)/2-13?(Math.min(w,h)/2-13)/d:1
 ctx.save();ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.strokeStyle='#0c1725';ctx.lineWidth=4;ctx.fillStyle='#75e8ff'
 const tx=w/2+dx*factor,ty=h/2+dy*factor
 ctx.strokeText('✦',tx,ty);ctx.fillText('✦',tx,ty);ctx.restore()
}
function drawLighthouseBeacon(t){
 const a=state.lighthouse.pin
 if(!a)return
 const [u,v]=project(a.x,a.y)
 title(u,v-47+Math.sin(t/240)*3,'✦','#75e8ff')
}

function farolClock(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000))
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
function farolPanel(f){
 if(!f)return
 node(popup,'hr')
 node(popup,'h3','Farol · Modo Desafio','story-title')
 const a=f.active
 const button=(label,op,disabled=false)=>{
  const b=node(popup,'button',label,'story-action')
  b.disabled=disabled;b.onclick=()=>{cmd.action={op}}
  return b
 }
 if(!a){
  node(popup,'p','Rotação desta semana: '+f.rotation+' · 1 a 3 aventureiros · limite de 12 minutos.')
  node(popup,'p','A mecânica muda às segundas, 00:00 UTC.')
  node(popup,'p','Conclua a Expedição e reúna o grupo inteiro ao lado de Lia, na Vila do Cedro. A vitória concede título e insígnia de nome, sem poder de combate.')
  button('Iniciar desafio','farolStart',!f.near)
  node(popup,'p','Veterano · '+f.modifier+' · '+(f.unlockedVeteran?'Vença para descobrir uma receita alternativa de Grimório e ganhar a insígnia ✷.':'Libere vencendo o desafio normal.'))
  button('Iniciar veterano','farolVeteran',!f.near||!f.unlockedVeteran)
  if(f.last)node(popup,'p',f.last)
 }else if(a.won){
  node(popup,'p',a.veteran?'Vitória veterana! Insígnia ✷ e a receita Eco da sua classe no Grimório.':'Vitória! Você conquistou o título Guardião do Farol e a insígnia ✦.')
  button('Voltar à Vila do Cedro','farolLeave')
 }else{
  node(popup,'div',a.name+' · Sentinela '+a.hp+' / '+a.max+' PV','story-step')
  if(a.barrier&&a.mode===0){
   node(popup,'p','Use Gelo e Raio em sequência em até 6,5 s. Toda classe pode usar as lentes abaixo.')
   if(a.mark!==null)node(popup,'p',a.mark===2?'Gelo marcado · aplique Raio.':'Raio marcado · aplique Gelo.')
   button('Lente de Gelo','farolIce',!a.lensReady)
   button('Lente de Raio','farolLightning',!a.lensReady)
  }else if(a.barrier){
   node(popup,'p','Entre no círculo azul e fique até o pulso. Proteja dois focos seguidos ('+a.seals+'/2).')
   if(a.focusResult)node(popup,'p',a.focusResult)
  }else node(popup,'p','Barreira rompida. Ataque e saia dos círculos vermelhos.')
  if(a.veteran&&a.mode===1)node(popup,'p','Os focos se movem. Acompanhe o círculo azul até o pulso.')
  if(a.veteran&&a.mode===0){
   node(popup,'p','Ao iniciar o ritual, aproxime-se do Sentinela e interrompa antes do pulso. Se não interromper, afaste-se do anel dourado.')
   if(a.ritual)button('Interromper ritual','farolInterrupt',!a.canInterrupt)
   if(a.ritualResult)node(popup,'p',a.ritualResult)
  }
  button('Abandonar desafio','farolLeave')
 }
 if(f.title){
  node(popup,'p','Título: '+f.title+' · Melhores tempos: '+f.best.map(v=>v===null?'—':farolClock(v)).join(' / ')+' (Tempestade / Focos)')
  if(f.aurora)node(popup,'p','Tempos veteranos: '+f.veteranBest.map(v=>v===null?'—':farolClock(v)).join(' / ')+' (Ritual / Focos Errantes)')
  button(f.appearance?'Ocultar insígnia':'Exibir insígnia','farolAppearance')
 }
}
function drawFarolFocus(t){
 const a=state.farol?.active
 if(a?.ritual){
  const {x,y,at}=a.ritual
  castZone(x,y,105,'#ffd27f',.21+.09*Math.sin(t/120))
  const [u,v]=project(x,y)
  title(u,v+19,'✷ Ritual · '+Math.max(0,(at-t)/1000).toFixed(1),'#ffe19a')
 }
 const focus=a?.focus
 if(!focus)return
 const {x,y,at,radius}=focus
 castZone(x,y,radius,'#39dcf7',.26+.10*Math.sin(t/130))
 const [u,v]=project(x,y)
 glow(u,v-10,21,'#70e9ff99')
 title(u,v-13,'◇ Foco · '+Math.max(0,(at-t)/1000).toFixed(1),'#84eaff')
}
