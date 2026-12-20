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
 node(popup,'hr')
 function card(title,desc){
 const el=node(popup,'div',null,'codexCard')
 node(el,'em',title);node(el,'p',desc)
 return el
 }
 if(j===0){
 if(info.invite&&!p.squad)btn(popup,'Aceitar convite de '+info.invite,{op:'accept'})
 if(!p.squad)btn(popup,'Criar grupo',{op:'squad'})
 else{
 node(popup,'p','XP e ouro compartilhados a até 240 unidades do atacante. Saque em rodízio.')
 for(const q of info.party)card((q.id===info.leader?'♛ ':'')+q.name,rooms[q.room]+' · '+q.hp+' PV')
 btn(popup,'Sair do grupo',{op:'leaveGroup'})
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
 const s=state.adventure.spells[i]
 if(!s||p.down||p.out)return
 if(p.mp<s.cost)return tell('Mana insuficiente.')
 if(p.shotCD[s.id]>state.now)return tell('Magia em recarga.')
 closePanel();aim=rules.aimedSkill(p,s);world.style.cursor='crosshair'
 tell(s.name+' · Clique para disparar')
}
function point(e){
 return inverse(...worldPointer(e))
}
world.addEventListener('pointermove',e=>{if(p)cursor=point(e)})
world.oncontextmenu=e=>{e.preventDefault();aim=null}
function shoot(x,y){
 cmd.shot={id:aim.id,x,y};aim=null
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
 const victims=[...state.mobs.filter(o=>o.h>0&&!o.shield),...state.players.filter(o=>o!==p&&!o.down&&!o.out&&rules.hostile(p,o))]
 let count=0
 for(const o of victims)if(rules.inside(preview,o)){
   marker(...project(o.x,o.y),t,'#ffca58');count++
 }
 aimLabel=[(u+project(p.x,p.y)[0])/2,(v+project(p.x,p.y)[1])/2+34,aim.name+' · '+Math.min(count,12)+' na mira',color]
 }
 for(const s of state.adventure.shots)drawSpell(s,s.source===p.id?(s.color||'#67eaff'):'#dd98ff',.42)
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
 const a=state.adventure
 const text=a.run?(a.run.won?'Vitória!':a.run.name+' · '+(a.run.shield?'Escudo':('Fase '+a.run.phase))):a.invite&&!p.squad?'Convite de '+a.invite:a.events[0]||'Crônicas'
 chronicle.textContent='✦ '+text+'　[N]'
 if(!old||old.room!==p.room)aim=null
 if(a.mail[0]?.at> (old?.last||0))tell('Advertência · Consulte N → Ajuda.')
 if(current===11&&(request.action||old?.room!==p.room||lastInvite!==a.invite||lastCount!==a.party.length)){
 const top=popup.scrollTop;adventure();popup.scrollTop=top
 }
 lastInvite=a.invite;lastCount=a.party.length
 if(aim){const raw=a.spells.find(s=>s.id===aim.id);aim=raw&&rules.aimedSkill(p,raw)}
 if(current===11&&adventureTab===5&&old&&(old.kills!==p.kills||old.crafts!==p.crafts)&&!request.action)adventure()
 let names=a.spells.slice(0,2).map(o=>o.id+o.name).join()
 if(aimBar.dataset.list!==names){
 aimBar.dataset.list=names;aimBar.replaceChildren()
 a.spells.slice(0,2).forEach((s,i)=>{
 const el=node(aimBar,'button')
 el.onclick=()=>beginAim(i);el.dataset.shot=i;el.setAttribute('aria-label',s.name)
 node(el,'i',i?'U':'Y');node(el,'b',s.shape?'◎':'➶');node(el,'span')
 })
 }
 for(let i=0;i<aimBar.children.length;i++){
 const s=a.spells[i],left=(p.shotCD[s.id]-state.now)/1000
 const button=aimBar.children[i]
 button.style.borderColor=s.color||''
 button.querySelector('b').style.color=s.color||''
 aimBar.children[i].lastChild.textContent=left>0?Math.ceil(left):''
 }
}
let lastInvite,lastCount
