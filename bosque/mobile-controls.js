// Eight camera-relative directions; only validated integer walk inputs reach the server.
globalThis.mobileMovement=Object.freeze({
 direction(x,y,radius,previous=[0,0]){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!(radius>0))return [0,0]
  const length=Math.hypot(x,y)
  if(length<radius*(previous[0]||previous[1]? .15:.20))return [0,0]
  const a=Math.atan2(y,x),steps=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]
  if(previous[0]||previous[1]){
   const old=Math.atan2(previous[1],previous[0]),diff=Math.atan2(Math.sin(a-old),Math.cos(a-old))
   if(Math.abs(diff)<Math.PI/8+.07)return previous.slice()
  }
  return steps[(Math.round(a/(Math.PI/4))+8)%8].slice()
 }
})
globalThis.mobileControls=(()=>{
 let active=null,vec=[0,0],mounted=false,canMove=()=>false,onGate=()=>{},wasBlocked=false
 const advancedIds=['innerButton','spiritButton','fateButton','powerButton','strikeButton','wingBox'],originalParents=new Map()
 const coarse=matchMedia('(pointer: coarse)'),portrait=matchMedia('(orientation: portrait)')
 const mobile=()=>coarse.matches&&(navigator.maxTouchPoints>0||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent))
 const blocked=()=>mobile()&&portrait.matches
 const el=id=>document.getElementById(id)
 function clear(){
  if(active===null&&!vec[0]&&!vec[1])return
  const old=active;active=null;vec=[0,0]
  const stick=el('mobileJoystick'),knob=el('mobileKnob')
  if(knob)knob.style.transform='translate(-50%,-50%)'
  if(stick){stick.classList.remove('moving');if(old!=null&&stick.hasPointerCapture?.(old)){try{stick.releasePointerCapture(old)}catch{}}}
 }
 function refresh(){
  const isMobile=mobile(),gate=blocked(),dialog=el('rotateGate'),full=el('mobileFullscreen')
  document.documentElement.classList.toggle('mobile-game',isMobile)
  document.documentElement.classList.toggle('mobile-landscape',isMobile&&!gate)
  if(dialog)dialog.hidden=!gate
  if(full){full.hidden=!isMobile||gate||!document.fullscreenEnabled;const label=document.fullscreenElement?'Sair da tela cheia':'Tela cheia';if(full.getAttribute('aria-label')!==label){full.textContent='⛶';full.setAttribute('aria-label',label);full.title=label}}
  const advanced=el('mobileAdvanced')
  if(advanced){
   for(const id of advancedIds){const item=el(id);if(!item)continue
    if(!originalParents.has(id))originalParents.set(id,item.parentNode)
    const dest=isMobile&&!item.classList.contains('capture')?advanced:originalParents.get(id)
    if(item.parentNode!==dest)dest.append(item)
   }
   advanced.hidden=!isMobile||gate||![...advanced.children].some(e=>!e.hidden)
  }
  const allowed=isMobile&&!gate&&canMove()&&!document.hidden
  const stick=el('mobileJoystick');if(stick)stick.hidden=!allowed
  if(!allowed)clear()
  if(gate!==wasBlocked){wasBlocked=gate;onGate(gate)}
  return allowed
 }
 function change(e){
  if(active!==e.pointerId)return
  if(!refresh())return
  const stick=el('mobileJoystick'),knob=el('mobileKnob'),room=stick.getBoundingClientRect()
  const radius=Math.min(room.width,room.height)*.33,dx=e.clientX-room.left-room.width/2,dy=e.clientY-room.top-room.height/2
  vec=mobileMovement.direction(dx,dy,radius,vec)
  const n=Math.hypot(dx,dy),ratio=n>radius?radius/n:1
  const x=vec[0]||vec[1]?dx*ratio:0,y=vec[0]||vec[1]?dy*ratio:0
  knob.style.transform='translate(calc(-50% + '+Math.round(x)+'px),calc(-50% + '+Math.round(y)+'px))'
  stick.classList.toggle('moving',!!(vec[0]||vec[1]));e.preventDefault()
 }
 async function fullscreen(){
  try{
   if(document.fullscreenElement){await document.exitFullscreen();screen.orientation?.unlock?.()}
   else if(document.documentElement.requestFullscreen){
    await document.documentElement.requestFullscreen()
    try{await screen.orientation?.lock?.('landscape')}catch{}
   }
  }catch{}
  if(blocked())el('rotateHint').textContent='Seu navegador não pode girar a tela automaticamente. Ative a rotação do aparelho e vire-o de lado.'
  refresh()
 }
 function mount(options={}){
  if(mounted)return;mounted=true;canMove=options.canMove||canMove;onGate=options.onGate||onGate
  const stick=el('mobileJoystick')
  stick.addEventListener('pointerdown',e=>{
   if(active!=null||e.button!==0||!refresh())return
   active=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch{clear();return}change(e)
  },{passive:false})
  stick.addEventListener('pointermove',change,{passive:false})
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(event,e=>{if(e.pointerId===active)clear()})
  for(const query of [coarse,portrait]){if(query.addEventListener)query.addEventListener('change',()=>{clear();refresh()});else query.addListener(()=>{clear();refresh()})}
  window.addEventListener('resize',refresh);window.addEventListener('blur',clear);window.addEventListener('pagehide',clear)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();refresh()})
  document.addEventListener('fullscreenchange',()=>{clear();refresh()})
  el('rotateFullscreen').hidden=!document.fullscreenEnabled
  el('rotateFullscreen').onclick=fullscreen;el('mobileFullscreen').onclick=fullscreen
  refresh()
 }
 return {mount,refresh,blocked,mobile,stop:clear,vector(){return refresh()?vec.slice():[0,0]}}
})()
