rooms.push('Fortaleza de Nox','Templo do Sol')
let adventureTab=0,aim=null,cursor=null
const node=(parent,tag,text,cls)=>{
 const el=document.createElement(tag)
 if(text!=null)el.textContent=text
 if(cls)el.className=cls
 parent.append(el);return el
}
function adventure(j=adventureTab){
 current=11;adventureTab=j;popup.hidden=false
 popup.innerHTML='<button onclick="closePanel()">✕</button><b>Crônicas de Valdora</b><hr>'
 const info=state.adventure
 function btn(parent,label,action){
 const el=node(parent,'button',label)
 el.onclick=typeof action==='function'?action:()=>{cmd.action=action}
 return el
 }
 ;['Grupo','Raids','Mistérios','Mira','Ajuda','Forja'].forEach((v,i)=>btn(popup,v,()=>adventure(i)).classList.toggle('on',i===j))
 btn(popup,'✧ Crônicas dos Imortais',()=>panel(37))
 node(popup,'hr')
 function card(title,desc){
 const el=node(popup,'div',null,'codexCard')
 node(el,'em',title);node(el,'p',desc)
 return el
 }
 if(j===0){
 btn(popup,'Abrir Mural de Grupos',()=>panel(19))
 muralGroupControls(popup,info)
 if(!p.squad)btn(popup,'Criar grupo',{op:'squad'})
 else{
 node(popup,'p','XP e ouro compartilhados a até 240 unidades do atacante. Saque em rodízio.')
 for(const q of info.party)card((q.id===info.leader?'♛ ':'')+q.name,(rooms[q.room]??'Farol · Desafio')+' · '+q.hp+' PV')
 btn(popup,'Sair do grupo',{op:'leaveGroup'})
 walkBlock(popup)
 }
 if(info.leader===p.id){
 node(popup,'hr');node(popup,'strong','CONVIDAR')
 const others=info.online.filter(a=>a.id!==p.id&&!a.group)
 if(!others.length)node(popup,'p','Sem outros aventureiros disponíveis.')
 for(const a of others)btn(popup,a.name,{op:'invite',id:a.id})
 }
 btn(popup,'Atualizar',()=>adventure(0))
 }else if(j===1){
 if(info.run){
 const a=info.run
 card(a.name,a.won?'Vitória! Recompensas distribuídas.':'Fase '+a.phase+(a.shield?' · Elimine os guardiões do escudo.':' · Desvie dos ataques.'))
 btn(popup,'Retornar ao bosque',{op:'exitRaid'})
 }else{
 node(popup,'p','O líder inicia com o grupo reunido em uma área segura. Cada sala fica aberta por até 15 minutos.')
 for(const r of info.raids){
 const c=card(r.name,r.min+' a '+[10,20][r.size]+' jogadores · '+r.hp+' PV · '+r.xp+' XP e '+r.gold+' moedas por participante')
 if(p.id===info.leader)btn(c,'Iniciar raid',{op:'launch',id:r.id})
 }
 }
 }else if(j===2){
 node(popup,'p','Palavras abrem diálogos. Investigue a cidade, converse e procure o brilho das relíquias.')
 for(const m of info.lore){
 const c=card((m.step===2?'✓ ':m.step?'◆ ':'◇ ')+m.name,m.step===2?'Resolvido':m.hint)
 if(m.step===2)continue
 if(!m.step&&p.room!==m.town){btn(c,'Viajar para '+rooms[m.town],{op:'visit',item:m.town});continue}
 if(m.step&&!m.riddle){node(c,'small',m.x!=null?'Aproxime-se mais.':'Explore a região descrita na pista.');btn(c,'Abrir Atlas',()=>journey(2));continue}
 if(m.riddle)node(c,'p',m.riddle)
 const input=node(c,'input');input.maxLength=48;input.placeholder=m.step?'Sua resposta':'Falar com '+m.npc
 const submit=()=>{cmd.action={op:'mystery',id:m.id,text:input.value}}
 input.onkeydown=e=>{if(e.key==='Enter')submit()}
 btn(c,m.step?'Responder':'Conversar',submit)
 }
 }else if(j===3){
 node(popup,'p','Escolha um disparo, aponte e clique no chão. Esc ou botão direito cancela. Inimigos podem desviar durante a preparação.')
 const unique=info.signature,preview=rules.aimedSkill(p,unique)
 const special=card('O · '+unique.name,classes[p.job][0]+' · '+rules.elementNames[unique.element]+' · '+(unique.shape?'Círculo':'Linha')+' · alcance '+preview.reach)
 node(special,'small',spellTip(unique))
 const mastery=preview.classMastery
 if(mastery)node(special,'p',rules.specializationMasteryText(mastery))
 btn(special,'Mirar',()=>beginAim(-1))
 info.spells.forEach((s,i)=>{
 const c=card((['Y · ','U · '][i]||'')+s.name,(s.shape?'Círculo':'Linha')+' · '+s.delay+' ms após conjurar · alcance '+s.reach)
 node(c,'small',spellTip(s))
 btn(c,'Mirar',()=>beginAim(i))
 })
 }else if(j===5){
 node(popup,'p','Forje uma vez e alterne livremente. Um selo modifica todos os disparos de mira.')
 for(const s of info.seals){
 const own=p.seals.includes(s.id),on=p.seal===s.id
 const {color,text}=rules.sealInfo(p,s)
 const c=card((on?'◆  ':'◇  ')+s.name,text)
 c.classList.add('sealCard');c.style.setProperty('--gem',color)
 const count=p.book['Lobo glacial']||0
 const needs=[[rules.items[7+s.rune],p.bag[7+s.rune],s.qty],['Essência',p.bag[2],s.essence]]
 if(s.wolves)needs.push(['Lobo glacial · Tundra Azul',count,s.wolves])
 if(!own)for(const [label,n,min] of needs)node(c,'span',label+' '+n+'/'+min,n>=min?'enough':'missing')
 const button=btn(c,on?'Ativo · Remover':own?'Ativar':'Forjar e ativar',{op:'seal',id:on?null:s.id})
 button.disabled=!own&&needs.some(([,n,min])=>n<min)
 if(!own&&count<s.wolves)btn(c,'Atlas',()=>journey(2))
 }
 }else{
 const c=card('Falar com um GM','Selecione um personagem para denunciar ou envie uma dúvida.')
 const target=node(c,'select')
 target.add(new Option('Solicitar ajuda',''))
 for(const a of info.online)if(a.id!==p.id)target.add(new Option(a.name,a.id))
 const text=node(c,'input');text.placeholder='Mensagem para a equipe';text.maxLength=240
 btn(c,'Enviar',()=>{cmd.action={op:'report',text:text.value,id:target.value}})
 for(const m of info.mail)card('Advertência · '+m.actor,m.text)
 for(const m of info.inbox)card(m.text,m.reply||'Aguardando resposta')
 }
 for(const e of info.events)node(popup,'p','✦ Evento ativo · '+e)
}
function beginAim(i){
 const raw=i===-1?state.adventure.signature:state.adventure.spells[i]
 if(!raw||p.down||p.out)return
 const s=rules.aimedSkill(p,raw)
 if(p.mp<s.cost)return tell('Mana insuficiente.')
 if(p.shotCD[s.id]>state.now)return tell('Magia em recarga.')
 closePanel();aim=s;world.style.cursor='crosshair'
 tell(s.name+' · '+(matchMedia('(pointer: coarse)').matches?'Toque no chão para disparar':'Clique para disparar'))
 syncTouchActions()
}
function point(e){
 return inverse(...worldPointer(e))
}
world.addEventListener('pointermove',e=>{if(p)cursor=point(e)})
world.oncontextmenu=e=>{e.preventDefault();aim=null}
function shoot(x,y){
 cmd.shot={id:aim.id,x,y};aim=null;syncTouchActions()
}
function drawSpell(s,color,alpha){
 const [x,y]=project(s.x,s.y),[u,v]=project(s.u,s.v)
 if(s.shape){castZone(s.u,s.v,s.radius,color,alpha);return}
 c.save();c.transform(.84,.42,-.54,.65,0,0)
 c.lineCap='round';c.strokeStyle=color;c.lineWidth=s.radius*2;c.globalAlpha=alpha
 c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.u,s.v);c.stroke()
 c.globalAlpha=.94;c.lineWidth=1;c.stroke()
 c.restore()
 glow(u,v,13,color)
}
let aimLabel
function drawAdventure(t){
 aimLabel=null
 if(aim){
 let [a,b]=cursor||[p.x+80,p.y],x=a-p.x,y=b-p.y,d=Math.hypot(x,y)||1
 let r=(aim.shape?Math.min(aim.reach,d):aim.reach)/d
 const preview={...aim,x:p.x,y:p.y,u:p.x+x*r,v:p.y+y*r}
 const color=aim.color||'#77fff5'
 drawSpell(preview,color,.29)
 const [u,v]=project(preview.u,preview.v)
 c.save();c.translate(u,v)
 c.strokeStyle=color;c.lineWidth=1.5
 for(let j=0;j<4;j++){
 c.rotate(Math.PI/2);c.beginPath();c.moveTo(5,0);c.lineTo(13,0);c.stroke()
 }
 c.restore()
 const victims=[...state.mobs.filter(o=>o.h>0&&!o.shield&&o.fort?.team!==(p.team??-1)),...state.players.filter(o=>o!==p&&!o.down&&!o.out&&rules.hostile(p,o))]
 let count=0
 for(const o of victims)if(rules.inside(preview,o)){
   marker(...project(o.x,o.y),t,'#ffca58');count++
 }
 aimLabel=[(u+project(p.x,p.y)[0])/2,(v+project(p.x,p.y)[1])/2+34,aim.name+' · '+Math.min(count,12)+' na mira',color]
 }
 animateShots()
 for(const m of state.adventure.lore)if(m.x!=null){
 const [x,y]=project(m.x,m.y)
 const v=y-8+Math.sin(t/280)*2
 glow(x,v,23,'#e7b74acc');oval(x,v,5,8,ink);oval(x,v,3,6,gold);box(x-1,v-4,2,5,'white')
 title(x,v-14,'◆ N',gold)
 }
}
function spellTip(raw){
 const s=rules.aimedSkill(p,raw)
 return s.damage+' dano · '+s.cost+' PM · '+s.cast+' ms de conjuração · '+(s.shape?'raio ':'largura ')+(s.shape?s.radius:s.radius*2)+' · '+s.cd/1000+' s'+(s.seal?' · '+s.seal:'')
}
function syncAdventure(old,request){
 shotFrame=performance.now()
 const a=state.adventure
 const muralChanged=syncMural(a,request)
 const text=a.run?(a.run.won?'Vitória!':a.run.name+' · '+(a.run.shield?'Escudo':('Fase '+a.run.phase))):a.invite&&!p.squad?'Convite de '+a.invite:a.events[0]||'Crônicas'
 chronicle.textContent='✦ '+text+'　[N]'
 if(!old||old.room!==p.room)aim=null
 if(a.mail[0]?.at> (old?.last||0))tell('Advertência · Consulte N → Ajuda.')
 if(current===11&&(request.action||old?.room!==p.room||lastInvite!==a.invite||lastCount!==a.party.length||adventureTab===0&&muralChanged)){
 const top=popup.scrollTop;adventure();popup.scrollTop=top
 }
 lastInvite=a.invite;lastCount=a.party.length
 if(aim){const raw=aim.signature?a.signature:a.spells.find(s=>s.id===aim.id);aim=raw&&rules.aimedSkill(p,raw)}
 if(current===11&&adventureTab===5&&old&&(old.kills!==p.kills||old.crafts!==p.crafts)&&!request.action)adventure()
 const quick=[...a.spells.slice(0,2),a.signature].filter(Boolean)
 let names=quick.map(o=>o.id+o.name).join()
 if(aimBar.dataset.list!==names){
 aimBar.dataset.list=names;aimBar.replaceChildren()
 quick.forEach((s,i)=>{
 if(s.signature)i=-1
 const el=node(aimBar,'button')
 el.onclick=()=>beginAim(i);el.dataset.shot=i;el.setAttribute('aria-label',s.name)
 node(el,'i',i===-1?'O':i?'U':'Y');node(el,'b',s.shape?'◎':'➶');node(el,'span')
 })
 }
 for(let i=0;i<aimBar.children.length;i++){
 const s=quick[i],left=(p.shotCD[s.id]-state.now)/1000
 const button=aimBar.children[i]
 button.style.borderColor=s.color||''
 button.querySelector('b').style.color=s.color||''
 aimBar.children[i].lastChild.textContent=left>0?Math.ceil(left):''
 }
}
let lastInvite,lastCount

function approach(r){
 if(Math.hypot(p.x-r.x,p.y-r.y)<=32)return send('cross',{id:r.id})
 Object.assign(cmd,{x:r.x,y:r.y,auto:null})
 pointerMark={x:r.x,y:r.y,time:state.now}
 tell('Ao chegar, pressione P ou clique novamente.')
}
function useCrossing(){
 if(libraryUse()||seaUse()||realmUse()||yardUse()||standUse()||tieUse()||fateUse())return
 const nearest=rules.routes.find(r=>r.from===p.room&&Math.hypot(p.x-r.x,p.y-r.y)<=32)
 if(nearest)approach(nearest)
 else panel(2)
}
function pickCrossing(u,v){
 for(const r of rules.routes.filter(r=>r.from===p.room)){
 const [x,y]=project(r.x,r.y)
 if(Math.hypot(u-x,v-y+14)<22){approach(r);return true}
 }
 if(p.room===3||p.room===4)for(const h of neighborhood()){
 const [x,y]=project(h.x,h.y)
 if(Math.abs(u-x)>32||v<y-60||v>y+6)continue
 if(h.owner){
 if(h.owner.id===p.id)send('visit',{item:5})
 else send('tour',{item:h.owner.id})
 }else{current=8;popup.hidden=false;city(6)}
 return true
 }
 return false
}
function crossingObjects(){
 return rules.routes.filter(r=>r.from===p.room).map(r=>({...r,paint(x,y){
 const near=Math.hypot(p.x-r.x,p.y-r.y)<=32
 const boat=r.kind==='boat',cave=r.kind==='cave'
 oval(x,y,24,7,'#09182588')
 if(boat){
 oval(x,y,33,11,'#174d66');oval(x,y,29,8,'#42b3bc')
 for(let k=0;k<5;k++)box(x-12+k*7,y+3,4,1,'#b0fbf9')
 y+=Math.round(Math.sin(state.now/450)*1.5)
 for(let i=0;i<10;i++)box(x-16-i,y-i,32+2*i,2,i===9?gold:i%4?'#93502c':'#442331')
 box(x-2,y-43,3,35,ink)
 for(let i=0;i<27;i++){
 box(x+2,y-40+i,i*.67+1,1,i<22?'#ffebb2':'#ab402d')
 box(x-4-i*.55,y-38+i,i*.55+1,1,'#f4ad5e')
 }
 box(x,y-44,12,4,'#fc624a')
 }else if(cave){
 oval(x,y-12,25,19,'#39384a');oval(x,y-12,16,15,'#080f22')
 for(let n=0;n<9;n++){
 const a=n*Math.PI/8
 box(x+20*Math.cos(a)-4,y-14-16*Math.sin(a),9,9,'#76738b')
 box(x+20*Math.cos(a)-4,y-14-16*Math.sin(a),9,2,'#bab9be')
 }
 for(let j=0;j<4;j++)box(x-7-2*j,y-10+j*3,14+j*4,2,'#8b9dcc')
 glow(x,y-13,18,'#6274ff99')
 }else{
 for(let i of [-14,14]){
 box(x+i-3,y-31,7,32,ink);box(x+i-2,y-30,4,29,'#945438')
 box(x+i-4,y-34,9,5,gold)
 }
 box(x-21,y-30,42,9,'#523329');box(x-20,y-29,40,2,'#da9c52')
 glow(x,y-13,22,'#ffcf5777')
 }
 title(x,near?y+21:y-(boat?49:39),(near?'[P] ':'')+rooms[r.to],near?'#89ffbf':gold)
 }}))
}
function neighborhood(){
 const owners=state.estate.list.filter(o=>o.town===p.room)
 if(p.house===p.room)owners.unshift(p)
 return [-150,-14,116].map((x,j)=>{
 const owner=owners[j]
 return {owner,x,y:-136,paint(u,v){
 c.save();c.translate(u,v);c.scale(.62,.62);paintHouse(0,0);c.restore()
 const color=p.room===3?'#66b594':'#5cc5fd'
 box(u-29,v-28,57,3,color)
 title(u,v+10,owner?owner.name+(owner===p?' · Lar':' · Visitar'):p.room===3?'Vila Alta':'Beira-Mar',owner?gold:'#cae8ed')
 }}
 })
}
function drawNative(a,x,y,t){
 const i=a.room?a.room-6:7,wing=Math.round(5*Math.sin(t/105))
 const f=['#70fbb2','#ffa545','#8ce5ff','#b8e55e','#ff5d3a','#95baff','#c587ff','#ffdc58'][i]
 oval(x,y,19,5,'#0e142c80')
 y-=16+Math.round(Math.sin(t/210)*3)
 glow(x,y,25,f+'55')
 for(const d of [-1,1]){
 if([1,4,7].includes(i)){
 for(let j=0;j<3;j++)box(x+d*14-5,y-5+j*6,11,3,ink)
 oval(x+d*8,y,8,13,ink);oval(x+d*8,y,6,10,f)
 box(x+d*8-1,y-9,2,11,'#ffefd4')
 }else{
 for(let j=0;j<4;j++){
 const u=x+d*(10+4*j),v=y-5-j*2+wing
 oval(u,v,6,11-j,ink);oval(u,v,4,9-j,f)
 }
 }
 }
 oval(x,y,9,12,ink);oval(x,y-2,7,8,'#44314e')
 for(const d of [-1,1])box(x+d*4-2,y-5,4,3,f)
 box(x-13,y-21,27,4,ink);box(x-12,y-20,Math.ceil(a.h/a.max*25),2,gold)
}

let shotFrame=0
function animateShots(){
 const t=state.now+Math.min(100,performance.now()-shotFrame)
 for(const s of state.adventure.shots){
 const color=s.source===p.id?(s.color||'#67eaff'):'#ff887f'
 const f=Math.max(0,Math.min(1,(t-s.start)/(s.at-s.start)))
 drawSpell(s,color,.24)
 const [x,y]=project(s.x,s.y),[u,v]=project(s.u,s.v)
 c.save()
 c.globalCompositeOperation='lighter'
 if(s.shape){
 c.translate(u,v);c.transform(.84,.42,-.54,.65,0,0)
 c.rotate(f*2.8)
 for(let i=0;i<10;i++){
 c.rotate(Math.PI/5)
 const d=s.radius*(1-.83*f)
 glow(d,0,9,color);box(d-2,-1,4,2,'#fff9cf')
 }
 c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(0,0,s.radius*f,0,Math.PI*2);c.stroke()
 }else{
 for(let i=9;i>=0;i--){
 const a=Math.max(0,f-i*.035),px=x+(u-x)*a,py=y+(v-y)*a
 c.globalAlpha=1-i*.095
 glow(px,py,12-i*.5,color)
 box(px-2,py-2,4,4,'#fff6bc')
 for(const sign of [-1,1])box(px,py+sign*Math.sin(i+f*7)*i,2,2,color)
 }
 }
 c.restore()
 }
}
