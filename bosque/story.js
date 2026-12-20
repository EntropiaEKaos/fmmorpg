let storySignature=''
function storyTracker(){
 const s=state.story
 const task=s.objectives.find(a=>a.count<a.goal)
 const contract=s.complete&&p.quest?rules.quests[p.quest.i]:null
 storyName.textContent=contract?contract[0]:s.title
 storyHint.textContent=contract?'Contrato de Lia':s.complete?'Capítulo concluído':s.ready?'Entregue a Maia':task.label
 storyCount.textContent=contract?Math.min(contract[2],Math.max(0,p[contract[1]]-p.quest.start))+' / '+contract[2]:s.complete?'✓':s.ready?'◆':task.count+' / '+task.goal
 const signature=[s.complete,s.near,p.room,p.quest?.i,...s.objectives.map(a=>a.count),p.quest?p[rules.quests[p.quest.i][1]]:null].join(':')
 if(current===4&&signature!==storySignature){const top=popup.scrollTop;storyPanel();popup.scrollTop=top}
 storySignature=signature
}
function storyPanel(){
 const s=state.story
 popup.replaceChildren()
 const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar missões')
 node(popup,'b','Missões de Éldor')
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
  claim.disabled=!s.near;claim.onclick=()=>{cmd.action={op:'finishStory'}}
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
 if(!state.story.complete)title(x,labelY-14,state.story.ready?'◆':'◇','#ffe197')
 title(x,labelY,'Maia · Batedora','#fff1b7')
}
