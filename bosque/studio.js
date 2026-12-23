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
// Administrator controls use textContent, bounded fields and server-side permission checks.
function manageCenter(area,tab){
 const c=data.control;if(!c)return
 area.className='card'
 if(tab===7){
  block(area,'h2','Observatório de Valdora')
  block(area,'p','Estado atual do reino. Utilize as abas para ajustar regras, personagens, conteúdo, economia e equipe.')
  const grid=block(area,'div',null,'metrics')
  for(const [key,label,icon] of [['accounts','Contas','♙'],['heroes','Heróis','⚔'],['online','Online','●'],['creatures','Criaturas no mapa','♞'],['guilds','Guildas','⚑'],['listings','Leilões','◈']]){
   const tile=block(grid,'div',null,'metric');block(tile,'span',icon);block(tile,'b',String(c.metrics[key]));block(tile,'small',label)
  }
  block(area,'h3','Central de operação')
  const actions=block(area,'div',null,'manageLinks')
  for(const [i,title,desc] of [[8,'Mundo e equilíbrio','XP, respawn, PvE, recuperação e morte'],[9,'Personagens','Pesquisa offline, ouro, XP, materiais e moderação'],[10,'Economia e guildas','Leilões com devolução, abertura e fechamento'],[6,'Editor de conteúdo','Classes, criaturas, itens, selos, agenda, mistérios, raids e skillshots'],[0,'Chefes','Vida, dano, respawn, suspensão e invocação'],[4,'Atendimento','Chamados e banimentos'],[5,'Equipe','Conceder ou revogar GMs'],[2,'Avisos','Comunicado global']]){
   const b=button(title,()=>{tabIndex(i)});block(b,'small',desc);actions.append(b)
  }
 }else if(tab===8){
  block(area,'h2','Ajuste global do mundo')
  block(area,'p','Aplicado ao servidor sem reiniciar. XP afeta ganhos novos; respawn afeta as próximas mortes de criaturas comuns. Eventos roteirizados e chefes configurados individualmente conservam seus tempos. A densidade das clareiras adicionais pode ser reduzida sem afetar as criaturas originais; essa alteração é imediata. A proteção inicial, PvP e instâncias continuam preservados.')
  const grid=block(area,'div',null,'fields'),inputs={}
  for(const [key,[label,base,min,max]] of Object.entries(c.fields)){
   const row=block(grid,'label',label)
   const input=block(row,'input');input.type='number';input.required=true;input.min=min;input.max=max;input.step=1;input.value=c.config[key];inputs[key]=input
   block(row,'small','Padrão: '+base+' · Limites: '+min+'–'+max)
  }
  const row=block(area,'div',null,'line')
  row.append(button('Salvar regras no servidor',()=>{const values={};for(const [key,input] of Object.entries(inputs)){if(!input.reportValidity())return;values[key]=input.valueAsNumber}if(confirm('Publicar estas regras para todos os jogadores?'))load('worldConfig',{record:values})},'primary'),button('Restaurar padrões',()=>{if(confirm('Restaurar o equilíbrio padrão do alpha?'))load('worldReset')},'warn'))
  block(area,'hr');block(area,'h3','Distribuição das criaturas');block(area,'p','Contagem de criaturas fixas por mapa/região, excluindo instâncias e eventos temporários.')
  const filter=block(area,'input');filter.placeholder='Filtrar por nome, sala ou região'
  const table=block(area,'div',null,'controlScroll')
  const draw=()=>{table.replaceChildren();const q=filter.value.trim().toLowerCase();for(const r of c.regions.filter(r=>!q||r.name.toLowerCase().includes(q)||String(r.room).includes(q)||String(r.region).includes(q))){
   const actions=block(document.createElement('div'),'div',null,'line')
   actions.append(button('Visualizar mapa',()=>load('mapRead',{room:r.room,region:r.region})))
   if(r.ambient&&r.habitat!==null)actions.append(button('Regular clareiras',()=>{const value=prompt('Percentual ativo de 0 a 100 para '+r.name+' (vazio = regra global)',r.override??'');if(value===null)return;const reason=prompt('Motivo obrigatório');if(reason)load('habitatConfig',{region:r.habitat,rate:value.trim()===''?null:Number(value),reason})}))
   entry(table,r.name+' · sala '+r.room,r.alive+' ativas / '+r.total+' · '+r.elite+' elites/chefes · '+r.ambient+' extras'+(r.override!=null?' · Densidade '+r.override+'%':''),actions)
  }}
  filter.oninput=draw;draw()
  if(data.map){
   const map=data.map,reg=c.regions.find(r=>r.room===map.room&&r.region===map.region)
   block(area,'hr');block(area,'h3','Mapa de distribuição · '+(reg?.name||'Região'))
   block(area,'p','Pontos: azul = comuns; ouro = elites; verde = clareiras novas; cinza = inativas. Coordenadas reais do servidor.')
   const canvas=block(area,'canvas',null,'adminMap');canvas.width=800;canvas.height=410
   const ctx=canvas.getContext('2d');ctx.fillStyle='#0b1d29';ctx.fillRect(0,0,800,410);ctx.strokeStyle='#31505c';for(let x=0;x<800;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,410);ctx.stroke()}for(let y=0;y<410;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(800,y);ctx.stroke()}
   if(map.points.length){const xs=map.points.map(p=>p.x),ys=map.points.map(p=>p.y),minX=Math.min(...xs)-50,minY=Math.min(...ys)-50,maxX=Math.max(...xs)+50,maxY=Math.max(...ys)+50,scale=Math.min(760/(maxX-minX),370/(maxY-minY));for(const p of map.points){ctx.fillStyle=!p.alive?'#586674':({ambient:'#78dcbc',common:'#78a8df',elite:'#ffce79',off:'#586674'})[p.type];ctx.beginPath();ctx.arc(20+(p.x-minX)*scale,20+(p.y-minY)*scale,p.type==='elite'?5:3,0,Math.PI*2);ctx.fill()}}
  }
 }else if(tab===9){
  block(area,'h2','Personagens e contas')
  block(area,'p','Pesquise heróis online ou offline. Ajustes exigem motivo e são registrados; senhas, chaves e tokens nunca aparecem aqui.')
  const search=block(area,'div',null,'line');const inp=block(search,'input');inp.placeholder='Nome do personagem ou usuário';inp.value=data.roster?.query||'';inp.style.flex='1'
  const run=page=>load('heroSearch',{query:inp.value,page})
  search.append(button('Buscar',()=>run(0),'primary'));inp.onkeydown=e=>{if(e.key==='Enter')run(0)}
  const gift=block(area,'div',null,'line');block(gift,'small','Premium para todas as contas');const giftDays=block(gift,'input');giftDays.type='number';giftDays.min=1;giftDays.max=90;giftDays.value=30;giftDays.style.maxWidth='90px';gift.append(button('Dar dias a todos',()=>{const days=giftDays.valueAsNumber,reason=prompt('Motivo obrigatório');if(reason&&confirm('Dar '+days+' dias de premium a TODAS as contas?'))load('premiumAll',{days,reason,...(data.roster?{query:data.roster.query,page:data.roster.page}:{})})}))
  if(!data.roster){block(area,'p','Clique em Buscar para listar os primeiros 50 personagens.');return}
  const {query,page,rows,more}=data.roster
  if(!rows.length)block(area,'p','Nenhum personagem encontrado.')
  for(const p of rows){
   const card=block(area,'div',null,'entry')
   block(card,'h3',p.name+' · Nv. '+p.level)
   block(card,'small',(c.classes[p.job]||'Classe')+' · '+(p.account||'Sem conta')+' · '+(p.online?'Online':'Offline')+' · XP '+p.xp+' · Ouro '+p.gold+(p.role?' · Equipe':''))
   const pr=block(card,'div',null,'line');block(pr,'small',p.premium>data.now?'❂ Premium até '+new Date(p.premium).toLocaleDateString('pt-BR'):'Sem premium');const days=block(pr,'input');days.type='number';days.placeholder='Dias (+ ou −)';days.style.maxWidth='130px';days.step=1;pr.append(button('Aplicar premium',()=>{const n=days.valueAsNumber;if(!Number.isSafeInteger(n)||!n)return notify('Informe os dias.');const reason=prompt('Motivo obrigatório do premium para a conta de '+p.name);if(reason&&confirm('Aplicar '+n+' dias à conta '+(p.account||p.name)+'?'))load('premiumGrant',{id:p.id,days:n,reason,query,page})}))
   if(p.role)continue
   const row=block(card,'div',null,'line')
   const sel=block(row,'select');sel.style.maxWidth='180px'
   for(const [k,t] of [['gold','Ouro (+ ou −)'],['xp','Conceder XP'],['material','Materiais (+ ou −)']])sel.add(new Option(t,k))
   const item=block(row,'select');item.hidden=true;item.style.maxWidth='200px';for(const o of c.materials)item.add(new Option(o.label,o.id));sel.onchange=()=>{item.hidden=sel.value!=='material'}
   const qty=block(row,'input');qty.type='number';qty.placeholder='Quantidade';qty.style.maxWidth='130px';qty.step=1
   row.append(button('Aplicar ajuste',()=>{const amount=qty.valueAsNumber;if(!Number.isSafeInteger(amount)||amount===0)return notify('Informe uma quantidade válida.');const reason=prompt('Motivo obrigatório do ajuste para '+p.name);if(reason&&confirm('Aplicar '+amount+' a '+p.name+'?'))load('heroAdjust',{id:p.id,kind:sel.value,item:Number(item.value),amount,reason,query,page})},'primary'))
   row.append(button('Advertir',()=>{const text=prompt('Mensagem da advertência a '+p.name);if(text)load('warn',{id:p.id,text,query,page})}))
   row.append(button('Banir',()=>{const hours=Number(prompt('Duração em horas: 1, 24, 168 ou 720','24'));const text=hours&&prompt('Motivo do banimento');if(text&&confirm('Suspender acesso de '+p.name+'?'))load('ban',{id:p.id,text,hours,query,page})},'warn'))
  }
  const nav=block(area,'div',null,'line');if(page>0)nav.append(button('Anterior',()=>run(page-1)));block(nav,'small','Página '+(page+1));if(more)nav.append(button('Próxima',()=>run(page+1)))
 }else if(tab===10){
  block(area,'h2','Economia e guildas')
  block(area,'p','Cancelamento administrativo devolve o lote ao vendedor e o ouro reservado ao maior licitante. Não confisca os recursos. O histórico registra o motivo.')
  block(area,'h3','Ofertas da Casa de Leilões')
  if(!c.orders.length)block(area,'p','Sem ofertas ativas.')
  for(const o of c.orders)entry(area,o.qty+' × '+o.item+' · '+o.name,'Preço '+o.price+' ouro'+(o.bid?' · Lance reservado '+o.bid:''),button('Cancelar e devolver',()=>{const reason=prompt('Motivo do cancelamento');if(reason&&confirm('Devolver o lote e todo ouro reservado?'))load('marketCancel',{id:o.id,reason})},'warn'))
  block(area,'hr');block(area,'h3','Guildas')
  for(const g of c.guilds)entry(area,g.name,g.members+' membros · '+(g.leader||'Líder não registrado')+' · '+(g.closed?'Fechada':'Aberta'),button(g.closed?'Reabrir inscrições':'Fechar inscrições',()=>{const reason=prompt('Motivo da alteração');if(reason)load('guildGate',{id:g.name,closed:!g.closed,reason})}))
  if(!c.guilds.length)block(area,'p','Nenhuma guilda.')
 }
}
function tabIndex(i){tab=i;render()}
