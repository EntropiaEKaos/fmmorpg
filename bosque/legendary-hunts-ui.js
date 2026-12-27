/* A conversa, o mapa e os rastros do mundo. As ações sempre passam pelo /sync. */
let rarePanelKey='',rareToast=0
function rareHuntPanel(){
 current=36;popup.hidden=false;popup.dataset.view='36'
 const v=state.rareHunts,top=popup.scrollTop
 popup.innerHTML='<button onclick="closePanel()" aria-label="Fechar">✕</button><b>Caçadas lendárias</b><hr>'
 if(!v)return
 const q=rules.legendHunts.get(v.id),add=(tag,t,cls)=>node(popup,tag,t,cls)
 add('h3','Maera · Rastreadora','story-title');add('p','“Não são feras comuns. A cada amanhecer surge um rastro diferente. Siga as pistas, sozinho, e volte vivo.”')
 const card=add('div',null,'palCard');const art=node(card,'canvas');art.width=118;art.height=87;art.setAttribute('role','img');art.setAttribute('aria-label',q.name)
 const old=c;c=art.getContext('2d');try{paintRareHunt({rareHunt:q.id,h:q.hp,max:q.hp,label:q.name},59,69,state.now,false)}finally{c=old}
 const side=node(card,'div');node(side,'b',q.name);node(side,'small',q.region+' · Nível '+q.level+'+');node(side,'small','+ '+q.reward[0]+' ouro · '+q.reward[1]+' XP')
 add('p','Rotação diária à meia-noite UTC. Uma vitória por personagem a cada dia; os troféus ficam no registro. Solo, sem disputa de recompensa.')
 const steps=add('div',null,'daily');node(steps,'strong',v.done?'◆ CAÇADA CONCLUÍDA':'RASTROS · '+Math.max(0,Math.min(v.step-1,2))+' / 2')
 const meter=node(steps,'progress');meter.max=2;meter.value=Math.max(0,Math.min(v.step-1,2));meter.setAttribute('aria-label','Rastros encontrados')
 const button=(label,op,fields={},disabled=false)=>{const b=add('button',label);b.type='button';b.disabled=disabled;b.onclick=()=>send(op,fields);return b}
 if(v.done){add('p','Recompensa já recebida. Amanhã haverá uma nova fera.')}
 else if(!v.step){
  add('p','Procure Maera no início do Bosque, ao norte da clareira de entrada; o ícone ◆ no mapa indica sua localização.')
  button('Ouvir a pista', 'rareHuntAccept',{},!v.nearNpc||!v.eligible)
 }else if(v.boss){
  add('p','A fera está em combate. Feche o painel, ataque e desvie dos círculos vermelhos. Ela entra em fúria abaixo de 35% de PV.')
  add('p',v.boss.h+' / '+v.boss.max+' PV · '+Math.max(0,Math.ceil((v.boss.ends-state.now)/1000))+' s')
 }else{
  add('p',v.clue)
  add('p',v.mark?'O losango dourado indica o próximo rastro no mapa. Aproxime-se para examinar.':'Vá para '+v.region+' e procure o losango dourado no mapa.')
  const cold=Math.max(0,Math.ceil((v.retry-state.now)/1000))
  button(cold?'Rastro frio · '+cold+' s':v.step===1?'Examinar rastro 1':v.step===2?'Examinar rastro 2':'Reabrir o covil','rareHuntTrace',{id:v.id},!v.nearTrace||!!cold||!v.eligible)
 }
 add('h3','Registro de troféus','story-title')
 for(const h of rules.legendHunts.hunts){const line=add('p',(v.trophies.includes(h.id)?'◆ ':'◇ ')+h.name+' · '+h.region);if(v.trophies.includes(h.id))line.style.color='#a3f0c8'}
 add('p','Vença as três feras distintas para desbloquear a tinta exclusiva Vigília das Feras (Jornada → Visual). Sem bônus de poder.')
 const b=add('button','Voltar ao Diário');b.onclick=()=>panel(10)
 popup.scrollTop=top
}
function syncRareHunts(old,request){
 const n=p.rareHuntNotice,v=state.rareHunts
 if(!v)return
 if(n&&rareToast!==n.at){if(old&&state.now-n.at<10000)tell(n.text);rareToast=n.at}
 if(v.boss)document.querySelector('header div').textContent+=' · '+v.name.toUpperCase()
 const key=JSON.stringify([v.id,v.step,v.done,v.nearNpc,v.nearTrace,v.eligible,v.retry>state.now?Math.ceil((v.retry-state.now)/1000):0,v.boss&&[v.boss.h,Math.ceil((v.boss.ends-state.now)/1000)],v.trophies])
 if(current===36&&(key!==rarePanelKey||request.action?.op?.startsWith('rareHunt')))rareHuntPanel()
 rarePanelKey=key
}
function rareHuntMap(ctx,w,h,x,y,z){
 const v=state.rareHunts;if(!v)return
 for(const [a,s,f] of [[v.npc,'◆','#80e8bd'],[v.mark,'◇','#ffd887']]){
  if(!a)continue
  const u=w/2+(a.x-x)/z,v=h/2+(a.y-y)/z
  ctx.font='bold 15px Arial';ctx.textAlign='center';ctx.strokeStyle='#101e21';ctx.lineWidth=3;ctx.strokeText(s,u,v+4);ctx.fillStyle=f;ctx.fillText(s,u,v+4)
 }
 ctx.textAlign='start'
}
function rareHuntObjects(){
 const v=state.rareHunts;if(!v)return []
 const out=[]
 if(v.npc)out.push({...v.npc,service:true,paint:(x,y)=>{oval(x,y,13,4,'#102a2099');sprite({job:2,color:2,gender:1,race:1,skin:1,hair:3},x,y,1.5);title(x,y-43,'◆ Maera · Rastreadora','#a8f0c8')}})
 if(v.mark)out.push({...v.mark,service:true,paint:(x,y)=>{
  oval(x,y,18,8,'#443b257e');glow(x,y-4,28,'#ffd87988')
  for(const [u,w] of [[-8,-4],[1,3],[8,-5]]){oval(x+u,y+w,4,3,'#654c30');box(x+u-3,y+w-5,2,4,'#e0b66a');box(x+u+1,y+w-6,2,4,'#e0b66a')}
  title(x,y-24,'◇ Rastro lendário','#ffe4a4')
 }})
 return out
}
function pickRareHunt(u,v){
 const q=state.rareHunts;if(!q)return false
 for(const [a,n] of [[q.npc,28],[q.mark,9]])if(a){
  const [x,y]=project(a.x,a.y)
  if(Math.hypot(u-x,v-y+n)<23){panel(36);return true}
 }
 return false
}
function paintRareHunt(a,x,y,t,labels=true){
 const q=rules.legendHunts.get(a.rareHunt);if(!q)return
 const color=q.tint,dark=q.dark,bob=Math.round(Math.sin(t/200+x)*2),Y=y-18+bob
 oval(x,y,27,7,'#132026a0');glow(x,Y,36,color+'55')
 if(q.id==='cervobruma'){
  // A grande galhada bifurcada e quatro patas dão uma silhueta distinta.
  oval(x-5,Y+3,22,12,ink);oval(x-5,Y+2,20,10,dark);oval(x-6,Y-3,16,5,color)
  for(const [u,j] of [[-20,0],[-10,1],[3,0],[13,1]]){const leg=Math.round(Math.sin(t/170+j*Math.PI)*2);box(x+u,Y+7,5,16+leg,ink);box(x+u+1,Y+7,3,13+leg,dark);box(x+u-1,Y+20+leg,6,3,color)}
  box(x+9,Y-16,12,19,ink);box(x+10,Y-15,10,16,dark)
  oval(x+16,Y-17,9,8,ink);oval(x+16,Y-17,7,6,dark);box(x+20,Y-19,4,3,'#fff7c9')
  for(const k of [-1,1]){
   c.save();c.translate(x+13+k*4,Y-22);c.scale(k,1)
   for(let i=0;i<9;i++){box(i,-i*2,3,5,ink);box(i+1,-i*2,2,4,color)}
   for(let i=0;i<6;i++){box(5+i,-8-i*2,2,4,color);box(2-i,-2-i*2,2,4,color)}
   c.restore()
  }
  for(const i of [-16,-8,0,8])box(x+i,Y,2,2,'#e1fff0')
 }else if(q.id==='grifoazul'){
  const wing=Math.round(4*Math.sin(t/120));oval(x,Y+6,19,12,ink);oval(x,Y+5,17,10,dark)
  for(const d of [-1,1])for(let j=0;j<5;j++){
   const u=x+d*(8+j*5),v=Y-2-j*3+wing
   box(u-3,v-8,8,24-j*3,ink);box(u-2,v-7,6,19-j*3,color);box(u-1,v+8-j*3,3,4,'#e3f9ff')
  }
  oval(x+3,Y-12,11,10,ink);oval(x+3,Y-13,9,8,'#c6e5f5');box(x+8,Y-12,8,4,'#dbac56');box(x+8,Y-16,3,3,ink)
  for(const u of [-11,7]){box(x+u,Y+12,7,11,ink);box(x+u+1,Y+12,5,9,'#e6bb68')}
  box(x-27,Y+10,12,4,dark);box(x-28,Y+8,5,9,color)
 }else{
  for(const d of [-1,1]){
   for(let i=0;i<4;i++){const u=x+d*(12+i%2*4),v=Y-5+i*6;box(u-2,v,14,4,ink);box(u-1,v+1,12,2,dark);box(u+d*12-2,v+1,4,7,color)}
   oval(x+d*22,Y+9,11,7,ink);oval(x+d*22,Y+9,9,5,dark);box(x+d*28-2,Y+5,4,5,color)
  }
  for(let i=0;i<5;i++){oval(x-i,Y-i*4,14-i,7,ink);oval(x-i,Y-i*4-1,12-i,5,dark);box(x-i-7,Y-i*4-4,12,2,color)}
  for(let i=0;i<8;i++){const u=x+13+i*2,v=Y-20-i*2+bob;oval(u,v,5,5,ink);oval(u,v,3,3,dark)}
  box(x+26,Y-38,7,7,ink);box(x+27,Y-38,5,5,color)
  oval(x,Y+8,9,7,ink);oval(x,Y+8,7,5,dark);for(const u of [-4,2])box(x+u,Y+6,2,2,'#fff2c8')
 }
 if(labels){box(x-27,y-65,54,5,ink);box(x-26,y-64,Math.max(0,Math.ceil(a.h/a.max*52)),3,color);title(x,y-70,a.label,color)}
}
