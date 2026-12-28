const npcClock=walkMotion.clock()
let walkingTalk='cael',walkingUi=''
const walkerMotion=walkMotion.create({strideLength:18,fullSpeed:.023})
document.addEventListener('visibilitychange',()=>walkerMotion.reset())
function walkingSnapshot(now){walkerMotion.ingest([...(state.walkers?.npcs||[]),...(state.immortals?.npcs||[])],now,state.now)}
function walkingNPCs(frameTime=performance.now()){
 return ([...(state.walkers?.npcs||[]),...(state.immortals?.npcs||[])]).map(a=>{
  const pose=walkerMotion.get(a.id,frameTime)
  if(a.immortal)return immortalObject(a,pose)
  const [job,color,skin,hair]=a.look
  return {...a,x:pose?.x??a.x,y:pose?.y??a.y,service:true,
   paint(x,y){
    oval(x,y,13,4,'#101b2999')
    sprite({job,color,skin,hair,race:a.id==='cael'?1:0,facing:a.facing},x,y,1.35,false,pose)
    title(x,y-36,a.name,a.id==='cael'?'#ffdf98':'#e9ebdc')
    if(a.id==='cael'&&!state.walkers.quest.complete)title(x,y-49,state.walkers.quest.ready?'◆':'◇','#ffd667')
   }}
 })
}
function pickWalker(u,v){
 const selected=walkingNPCs().map(a=>({a,pos:project(a.x,a.y)}))
  .map(({a,pos:[x,y]})=>({a,d:Math.hypot(u-x,v-y+17)})).sort((a,b)=>a.d-b.d)[0]
 if(!selected||selected.d>20)return false
 const {a}=selected
 if(!a.near)Object.assign(cmd,{x:a.x,y:a.y,auto:null})
 if(a.immortal)panel(37,false,a.immortal);else panel(14,false,a.id);return true
}
function openWalkingTalk(id='cael'){
 walkingTalk=id
 renderWalkingTalk(true)
}
function renderWalkingTalk(force=false){
 if(current!==14||!state.walkers)return
 const {npcs,where,hint,quest:q}=state.walkers
 const npc=npcs.find(a=>a.id===walkingTalk)
 const sig=JSON.stringify([walkingTalk,npc?.near,npc?.name,where,hint,q])
 if(!force&&walkingUi===sig)return
 walkingUi=sig
 const top=popup.scrollTop
 popup.replaceChildren()
 const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar diálogo')
 node(popup,'b',walkingTalk==='cael'?'Cael, andarilho':npc?.name||'Moradores de Valdora')
 node(popup,'hr')
 const back=node(popup,'button','← Missões','story-action');back.onclick=()=>panel(4)
 if(walkingTalk!=='cael'){
  node(popup,'p',npc?.near?npc.say:npc?'Aproxime-se para conversar.':'Este morador está em outra área.')
  popup.scrollTop=top;return
 }
 node(popup,'p',npc?.near?'“As estradas ensinam o que os livros esquecem.”':hint)
 if(!npc?.near)node(popup,'small','Último trecho: '+where+'. Cael não para por muito tempo.')
 if(q.complete){node(popup,'p','✓ Você concluiu as três missões de Cael.');return}
 node(popup,'h3',q.title,'story-title');node(popup,'p',q.line)
 node(popup,'p',q.gold+' moedas · '+q.xp+' XP · '+q.completed.length+'/3 missões de Cael')
 if(q.active){
  const meter=node(popup,'progress');meter.max=q.goal;meter.value=q.count;meter.setAttribute('aria-label','Progresso da missão de Cael')
  node(popup,'p',q.count+' / '+q.goal)
 }
 const take=node(popup,'button',q.ready?'Entregar missão':q.active?'Missão em andamento':'Aceitar missão','story-action')
 take.disabled=(!npc?.near)||!!p.down||(q.active&&!q.ready)
 take.onclick=()=>{cmd.action={op:q.ready?'claimWanderer':'acceptWanderer',id:'cael'}}
 popup.scrollTop=top
}

function markWalker(ctx,w,h,x,y,z,isMinimap){
 const status=state.walkers
 const a=status?.npcs.find(n=>n.id==='cael')
 if(!a||status.quest.complete)return
 const dx=(a.x-x)/z,dy=(a.y-y)/z
 const radius=Math.min(w,h)/2-11,distance=Math.hypot(dx,dy)
 const fit=isMinimap&&distance>radius?radius/distance:1
 ctx.save();ctx.strokeStyle='#101b29';ctx.lineWidth=3;ctx.fillStyle='#ffd987'
 ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.strokeText('◇',w/2+dx*fit,h/2+dy*fit)
 ctx.fillText('◇',w/2+dx*fit,h/2+dy*fit);ctx.restore()
}
