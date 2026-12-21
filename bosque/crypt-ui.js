let lastCryptPanel=''
function cryptPanel(){
 const v=state.crypt,a=v?.active
 if(!v)return
 popup.replaceChildren();popup.hidden=false;popup.dataset.view='20';current=20
 const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar Cripta')
 node(popup,'b','Cripta das Raízes');node(popup,'hr')
 function button(label,op,disabled=false,i){
  const b=node(popup,'button',label,'story-action')
  b.type='button';b.disabled=disabled;b.onclick=()=>{send(op,{i});b.disabled=true}
  return b
 }
 if(!a){
  node(popup,'p','Nível 3 · 1 a 3 heróis · 12 min. Jogue sozinho para aprender ou leve seu grupo até Lia, na Vila do Cedro.')
  button('Abrir expedição','cryptStart',!v.near)
  if(v.title){
   button('Chave do Abismo +'+v.key+' · 1 fragmento','cryptStart',!v.near||!v.shards,'abyss')
   node(popup,'p','+10% de vida por nível · +2 explosão do Nó · +3 poças · +4 fúria · +5 impacto ampliado · +10 encontro secreto.')
  }
  if(v.last)node(popup,'p',v.last)
  if(v.title){
   node(popup,'strong',v.title)
   node(popup,'p','Melhor solo: '+(v.best.solo==null?'—':farolClock(v.best.solo))+' · Grupo: '+(v.best.group==null?'—':farolClock(v.best.group)))
   if(v.forged)button(v.equipped?'Guardar Lanterna de Raiz':'Equipar Lanterna de Raiz','cryptLook',![3,4,17,18].includes(p.room))
   else {
    node(popup,'p','Receita cosmética: '+Object.entries(v.recipe).map(([i,n])=>n+'× '+rules.items[i]).join(' + ')+'.')
    button('Fabricar Lanterna de Raiz','cryptForge',!v.canForge)
   }
  }
  const back=node(popup,'button','Voltar a Missões','story-action');back.onclick=()=>panel(4)
  return
 }
 if(a.won){
  node(popup,'p','Cripta concluída. Título Vigia das Raízes e receita cosmética da Lanterna de Raiz liberados.')
  button('Voltar à Vila do Cedro','cryptLeave')
  return
 }
 node(popup,'strong',(a.solo?'APRENDIZADO SOLO':'EXPEDIÇÃO DE GRUPO')+' · '+a.stage+(a.key===10?'/3':'/2')+(a.key?' · Chave +'+a.key:''))
 node(popup,'p',a.name+' · '+a.hp+' / '+a.max+' PV'+(a.barrier?' · Barreira ativa':''))
 if(a.stage===1&&a.barrier){
  node(popup,'p',a.solo?'Contenha uma raiz e corra até a outra. Você tem 12 s.':'Dois aventureiros diferentes devem conter as raízes juntas. Cada raiz fica presa por 3,7 s.')
  a.roots.forEach((q,i)=>button('Conter raiz '+(i+1)+(q.ready?' ✓':''),'cryptRoot',!q.near,i))
 }
 if(a.stage===2){
  node(popup,'p','Proteja '+(a.solo?'a lanterna ativa em cada pulso; ela alterna de lado':'as duas lanternas ao mesmo tempo; uma pessoa em cada círculo')+'. A barreira volta se uma lanterna apagar.')
  node(popup,'p','Pulso em '+Math.max(0,Math.ceil((a.nextPulse-state.now)/1000))+' s.')
 }
 if(a.result)node(popup,'p',a.result)
 node(popup,'p','Saia das marcas vermelhas antes do impacto.')
 button('Deixar Cripta','cryptLeave')
}
function syncCrypt(){
 const v=state.crypt,a=v?.active
 if(a){
  storyName.textContent='Cripta das Raízes'
  storyHint.textContent=a.won?'Expedição concluída':a.stage===1?(a.barrier?'Separe as raízes':'Ataque o Nó Ancestral'):a.stage===3?'Enfrente o Oráculo':'Proteja as lanternas'
  storyCount.textContent=farolClock(a.end-state.now)
 }
 const sig=JSON.stringify([v,v?.active?.stage===2?Math.ceil((v.active.nextPulse-state.now)/1000):null])
 if(current===20&&sig!==lastCryptPanel){const scroll=popup.scrollTop;cryptPanel();popup.scrollTop=scroll}
 lastCryptPanel=sig
}
function pickCrypt(u,v){
 const a=state.crypt?.active
 if(a?.stage!==1||!a.barrier)return false
 const i=a.roots.findIndex(q=>{const [x,y]=project(q.x,q.y);return Math.hypot(x-u,y-v-12)<20})
 if(i<0)return false
 if(a.roots[i].near)send('cryptRoot',{i})
 else{const {x,y}=a.roots[i];Object.assign(cmd,{x,y,auto:null});tell('Aproxime-se e toque na raiz para contê-la.')}
 return true
}
function drawRootLantern(x,y,t){
 const flicker=Math.sin(t/140)*2
 glow(x,y-13,23+flicker,'#84e6a294')
 box(x-4,y-19,8,3,'#3a251d');box(x-6,y-16,12,12,'#251f24')
 box(x-4,y-14,8,8,'#e0a54a');box(x-2,y-13,4,5,'#a8f78a')
 box(x-5,y-5,10,3,'#644531')
}
function drawCrypt(t){
 const a=state.crypt?.active
 if(!a||a.won)return
 if(a.pool)castZone(a.pool.x,a.pool.y,26,'#ae59ff',.38)
 if(a.attack)castZone(a.attack.x,a.attack.y,a.attack.radius,'#ff6558',.22)
 if(a.stage===1&&a.barrier)for(const [i,q] of a.roots.entries()){
  const [x,y]=project(q.x,q.y)
  oval(x,y,19,6,'#292226')
  for(const s of [-1,1]){
   box(x+4*s-3,y-15,6,17,'#472e38');box(x+7*s-2,y-18,4,14,q.ready?'#85d884':'#bb7e5d')
  }
  glow(x,y-14,20,q.ready?'#97f08470':'#da807399')
  title(x,y+15,'Raiz '+(i+1),q.ready?'#aeffaa':'#ffd2a0')
 }
 if(a.stage===2)for(const q of a.lanterns){
  const [x,y]=project(q.x,q.y)
  castZone(q.x,q.y,34,'#9bf382',.25)
  drawRootLantern(x,y,t)
  title(x,y+18,Math.max(0,(a.nextPulse-t)/1000).toFixed(1)+' s','#caff9f')
 }
}
function drawCryptBoss(a,x,y,t){
 const first=a.id==='cripta-1',leaf=first?'#79914c':'#9279af',core=first?'#c8ed85':'#bba0fc'
 oval(x,y,31,10,'#142521');glow(x,y-24,39,a.barrier?'#a6e89b77':'#e3864855')
 for(let i=-3;i<=3;i++){
  const q=x+i*8,h=16+((5-Math.abs(i))*5)+Math.round(Math.sin(t/490+i)*4)
  box(q-4,y-h,9,h,'#352832')
  box(q-3,y-h+3,6,h-6,leaf)
  box(q-2,y-h+4,2,h-10,'#d2aa6c')
  box(q-3,y-6,8,4,'#4a2f35')
 }
 box(x-11,y-29,23,10,'#272132');box(x-7,y-27,4,4,core);box(x+3,y-27,4,4,core)
 box(x-16,y-43,32,4,'#331e29');box(x-15,y-42,30*Math.max(0,a.h/a.max),2,'#ef735d')
 title(x,y-50,a.label,'#ffe9a8')
 if(a.barrier)title(x,y-65,'◇ Barreira','#b4ffab')
}
