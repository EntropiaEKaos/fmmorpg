let category='mystery',selectedId='',watching
const adminAreas=['Bosque','Cripta','Salão Glacial','Vila do Cedro','Porto da Lua','Residência','Selva','Dunas','Tundra','Pântano','Caldeira','Gruta I','Gruta II','Gruta III','Arena','Raid 10','Raid 20']
function block(parent,tag,text,cls){
 const el=document.createElement(tag)
 if(text!=null)el.textContent=text
 if(cls)el.className=cls
 parent.append(el);return el
}
function studio(area){
 area.className='studio'
 const side=block(area,'section',null,'card')
 const form=block(area,'section',null,'card')
 const catalog=data.catalog,rows=catalog[category],record=rows.find(o=>o.id===selectedId)||(category==='balance'?rows[0]:null)
 const redraw=()=>{area.replaceChildren();studio(area)}
 block(side,'h2','Editor do reino')
 for(const [id,[label]] of Object.entries(codex)){
 side.append(button(label+' · '+catalog[id].length,()=>{category=id;selectedId='';redraw()},category===id?'active':''))
 }
 block(side,'hr')
 if(category!=='balance')side.append(button('＋ Novo registro',()=>{selectedId='';redraw()},record?'':'primary'))
 for(const o of rows)side.append(button(o.name,()=>{selectedId=o.id;redraw()},o===record?'active':''))
 block(form,'h2',record?.name||'Criar · '+codex[category][0])
 block(form,'p',({
 seal:'Cada personagem pode ativar um selo por vez. Uma peça equipada do conjunto libera o bônus extra. Alterações também afetam os selos já forjados.',
 balance:'Ajustes globais aplicados ao salvar. Os papéis de suporte e ressurreição continuam exclusivos.',
 item:'Equipamentos podem ser vinculados a criaturas, mistérios e raids. Peças entregues permanecem como estavam.',
 beast:'A criatura nasce ao salvar. Para limitar sua presença, vincule-a a um evento. Editar reinicia o encontro.',
 mystery:'O jogador recebe o rumor, conversa na cidade, explora o destino e responde ao enigma. Esconda a palavra-chave no rumor.',
 event:'O horário é UTC. Eventos simultâneos usam os maiores multiplicadores. Uma criatura vinculada só aparece durante a janela.',
 raid:'Até uma sala por capacidade. Mudanças valem para a próxima partida.',
 shot:'A ordem define Y e U. Todas as magias também podem ser escolhidas pelo painel N.'
 })[category])
 const fields=block(form,'div',null,'fields')
 const inputs=[]
 for(const [key,[title,a,b]] of Object.entries(codex[category][1])){
 const label=block(fields,'label',title)
 const isText=typeof a==='number'&&b==null,long=isText&&a>80
 const select=Array.isArray(a)||typeof a==='string'&&a!=='date'
 const el=block(label,select?'select':long?'textarea':'input')
 el.name=key
 if(select){
 if(Array.isArray(a))a.forEach((v,i)=>el.add(new Option(v,i)))
 else{
 el.add(new Option('Nenhum',''))
 catalog[a].forEach(v=>el.add(new Option(v.name,v.id)))
 }
 }else if(a==='date'){
 el.type='datetime-local';el.value=new Date(record?.start||Date.now()).toISOString().slice(0,16)
 }else if(isText){
 el.maxLength=a;el.required=true
 if(long){el.rows=3;label.style.gridColumn='1 / -1'}
 }else{
 el.type='number';el.required=true;el.min=a;el.max=b
 el.value=({x:0,y:0,hp:800,power:35,seconds:90,xp:100,gold:100,min:2,reach:180,delay:550,cost:15,cd:3000,radius:32,duration:30,roll:8})[key]??a
 }
 if(record&&a!=='date')el.value=record[key]
 inputs.push([key,el,a,b])
 }
 const tools=block(form,'div',null,'line')
 tools.append(button(record?'Salvar alterações':'Criar e ativar',()=>{
 const row={}
 for(const [key,el,a,b] of inputs){
 if(!el.reportValidity())return
 row[key]=a==='date'?Date.parse(el.value+'Z'):Array.isArray(a)||b!=null?Number(el.value):el.value
 }
 load('save',{kind:category,id:record?.id,record:row})
 },'primary'))
 if(record&&category!=='balance')tools.append(button('Excluir registro',()=>{if(confirm('Excluir '+record.name+'?'))load('remove',{kind:category,id:record.id})},'warn'))
}
function observe(area){
 const who=data.players.find(p=>p.id===watching)
 if(!who)return
 const box=block(area,'div',null,'watch')
 block(box,'h3',who.name+' · '+adminAreas[who.room])
 block(box,'p','Posição '+who.x+', '+who.y+' · '+who.hp+' PV · '+who.mp+' PM')
 const canvas=block(box,'canvas');canvas.width=640;canvas.height=240
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#091624';ctx.fillRect(0,0,640,240)
 ctx.fillStyle='#2a4254'
 for(let i=0;i<=640;i+=40)ctx.fillRect(i,0,1,240)
 for(let i=0;i<=240;i+=40)ctx.fillRect(0,i,640,1)
 for(let a of data.players.filter(a=>a.room===who.room)){
 const x=320+(a.x-who.x)*.65,y=120+(a.y-who.y)*.65
 ctx.fillStyle=a.id===who.id?'#ffcd76':'#72dcbd'
 ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();ctx.fillText(a.name,x+7,y)
 }
 const choices=block(box,'select')
 data.players.filter(p=>data.heroes.includes(p.id)).forEach(p=>choices.add(new Option(p.name,p.id)))
 if(choices.length)box.append(button('Levar meu herói até aqui',()=>load('goto',{id:who.id,hero:choices.value})))
 else block(box,'small','Abra seu personagem no jogo para usar o teleporte.')
}
function playerTools(area,admin){
 observe(area)
 for(const p of data.players){
 const actions=document.createElement('div')
 actions.append(button('Observar',()=>{watching=p.id;render()}))
 if(!p.role){
 actions.append(button(p.muted?'Liberar':'Silenciar',()=>load(p.muted?'unmute':'mute',{id:p.id})))
 actions.append(button('Advertir',()=>{const text=prompt('Mensagem da advertência');if(text)load('warn',{id:p.id,text})}))
 if(admin)actions.append(button('Banir',()=>{
 const hours=Number(prompt('Duração em horas: 1, 24, 168 ou 720','24'))
 if(!hours)return
 const text=prompt('Motivo do banimento de '+p.name)
 if(text)load('ban',{id:p.id,text,hours})
 },'warn'))
 }
 entry(area,p.name,'Nv. '+p.level+' · '+adminAreas[p.room]+' · '+(p.role||'Jogador')+(p.muted?' · Chat suspenso':''),actions)
 }
}
function tickets(area,admin){
 block(area,'h2','Atendimento')
 if(!data.tickets.length)block(area,'p','Nenhuma solicitação.')
 for(const o of data.tickets){
 entry(area,o.author+(o.target?' → '+o.target:'')+' · '+o.text,new Date(o.at).toLocaleString('pt-BR')+(o.reply?' · '+o.agent+' · '+o.reply:''),button('Responder',()=>{
 const text=prompt('Resposta ao jogador',o.reply||'')
 if(text)load('reply',{id:o.id,text})
 }))
 }
 block(area,'hr');block(area,'h3','Banimentos ativos')
 for(const ban of data.bans)entry(area,ban.name+' · '+ban.text,new Date(ban.until).toLocaleString('pt-BR'),admin?button('Revogar',()=>load('unban',{id:ban.id})):null)
}
