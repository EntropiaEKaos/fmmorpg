const channels={all:'Todos',global:'Geral',local:'Local',guild:'Guilda',trade:'Comércio',private:'Sussurros',system:'Sistema'}
const socialUI={channel:'all',find:'',data:{chat:[],friends:[],requests:[],people:[],blocked:[]},due:0,marketDue:0,privateTo:'',seen:new Set(),unread:0,offers:[],workOrders:[],workProfile:null,marketView:'lots',first:true}
const byEl=id=>document.getElementById(id)
function communityEl(parent,tag,value,cls){
 const el=document.createElement(tag)
 if(value!=null)el.textContent=value
 if(cls)el.className=cls
 parent.append(el);return el
}
function communityButton(parent,label,fn,cls){
 const b=communityEl(parent,'button',label,cls)
 b.type='button';b.onclick=fn;return b
}
const coins=n=>Number(n).toLocaleString('pt-BR')+' ouro'
const normalized=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR')
function initCommunity(){
 const tabs=byEl('chatChannels')
 for(const key of Object.keys(channels))communityButton(tabs,channels[key],()=>chooseChannel(key)).dataset.channel=key
 byEl('socialToggle').onclick=()=>current===12?closePanel():panel(12)
 byEl('chatFold').onclick=()=>{
  const open=byEl('chatBody').hidden
  byEl('chatBody').hidden=!open;byEl('chatFold').setAttribute('aria-expanded',String(open))
  byEl('chatFold').textContent=open?'−':'+'
 }
 byEl('chatForm').onsubmit=e=>{e.preventDefault();submitCommunityChat()}
 byEl('whisperTo').onchange=e=>socialUI.privateTo=e.target.value
 byEl('chatDock').hidden=false
 chooseChannel('all')
}
function chooseChannel(k){
 socialUI.channel=k
 document.querySelectorAll('#chatChannels button').forEach(b=>{
  b.classList.toggle('on',b.dataset.channel===k)
  b.setAttribute('aria-pressed',String(b.dataset.channel===k))
 })
 if(k==='all'||k==='private')socialUI.unread=0
 if(k!=='private')byEl('whisperTo').hidden=true
 else refreshWhisper()
 byEl('chat').disabled=k==='system'
 byEl('chatSubmit').disabled=k==='system'
 byEl('chat').placeholder=k==='system'?'Avisos do reino':k==='private'?'Escreva um sussurro…':k==='all'?'Escreva no Geral…':'Escreva em '+channels[k]+'…'
 drawCommunityChat(true)
}
function refreshWhisper(){
 const select=byEl('whisperTo'),friends=socialUI.data.friends.filter(a=>a.online)
 select.hidden=socialUI.channel!=='private'
 const signature=JSON.stringify(friends)
 if(select.dataset.sig===signature&&select.value===socialUI.privateTo)return
 select.dataset.sig=signature;select.replaceChildren()
 communityEl(select,'option','Escolha um amigo online').value=''
 for(const a of friends)communityEl(select,'option',a.name).value=a.id
 select.value=socialUI.privateTo
 socialUI.privateTo=select.value
}
function submitCommunityChat(){
 const field=byEl('chat'),value=field.value.trim(),channel=socialUI.channel
 if(!value||channel==='system')return
 if(channel==='private'&&!socialUI.privateTo){tell('Escolha um amigo online para sussurrar.');return}
 if(cmd.msg){tell('Aguarde o envio anterior.');return}
 cmd.msg={channel:channel==='all'?'global':channel,text:value,...(channel==='private'?{target:socialUI.privateTo}:{})}
 field.value='';field.focus()
}
function drawCommunityChat(force=false){
 const box=byEl('log'),k=socialUI.channel
 const msgs=socialUI.data.chat.filter(m=>k==='all'||m.channel===k)
 const system=k==='all'||k==='system'?state?.messages||[]:[]
 const sig=JSON.stringify([k,system,msgs])
 if(force||box.dataset.sig!==sig){
  const pinned=force||box.scrollHeight-box.clientHeight-box.scrollTop<30
  const from=box.scrollTop
  box.dataset.sig=sig;box.replaceChildren()
  for(const v of system.slice(-12))communityEl(box,'div',v,'chatLine system')
  for(const m of msgs){
   const line=communityEl(box,'div',null,'chatLine '+m.channel)
   const tag=m.channel==='private'?(m.from.id===p.id?'Para '+m.to.name:'De '+m.from.name):channels[m.channel]
   communityEl(line,'span',tag,'chatTag')
   if(m.channel!=='private')communityEl(line,'strong',(m.staff?'◆ ':'')+m.from.name+': ')
   line.append(document.createTextNode(m.text))
  }
  if(!box.children.length)communityEl(box,'div',k==='private'?'Sussurros são visíveis só aos dois amigos presentes.':'Nenhuma mensagem neste canal.','chatEmpty')
  box.scrollTop=pinned?box.scrollHeight:from
 }
 document.querySelector('[data-channel=private]').textContent='Sussurros'+(socialUI.unread?' · '+socialUI.unread:'')
 const count=socialUI.data.requests.length
 byEl('socialToggle').textContent='Amigos'+(count?' · '+count:'')
}
function requestCommunity(op,id){
 if(cmd.community?.action)return
 cmd.community={action:{op,id},find:socialUI.find}
}
function whisper(id){
 socialUI.privateTo=id
 closePanel();byEl('chatBody').hidden=false;byEl('chatFold').textContent='−';byEl('chatFold').setAttribute('aria-expanded','true')
 chooseChannel('private');byEl('chat').focus()
}
function socialPanel(){
 popup.replaceChildren()
 communityButton(popup,'✕',closePanel,'communityClose').setAttribute('aria-label','Fechar Amigos')
 communityEl(popup,'b','Amigos de Valdora')
 communityEl(popup,'p','Adicione outro herói e veja quando ele estiver online. Pedidos e amizades ficam salvos no servidor.')
 const search=communityEl(popup,'input');search.id='socialSearch';search.maxLength=16;search.placeholder='Buscar heróis online pelo nome';search.setAttribute('aria-label','Buscar heróis online pelo nome')
 search.value=socialUI.find
 search.oninput=()=>{socialUI.find=search.value;socialUI.due=0}
 communityEl(popup,'div').id='socialRows'
 drawSocialRows()
}
function drawSocialRows(){
 const list=byEl('socialRows')
 if(!list)return
 const d=socialUI.data,sig=JSON.stringify([d.friends,d.requests,d.people,d.blocked])
 if(list.dataset.sig===sig)return
 list.dataset.sig=sig;list.replaceChildren()
 function group(title,entries,empty,draw){
  communityEl(list,'h3',title)
  if(!entries.length)communityEl(list,'p',empty)
  for(const a of entries){
   const row=communityEl(list,'div',null,'communityRow')
   const info=communityEl(row,'div');communityEl(info,'strong',a.name)
   draw(a,info,communityEl(row,'div',null,'communityActions'))
  }
 }
 function act(a,actions){
  return (parent,labels)=>labels.forEach((label,i)=>communityButton(parent,label,()=>requestCommunity(actions[i],a.id)))
 }
 group('Pedidos recebidos',d.requests,'Nenhum pedido pendente.',(a,info,actions)=>act(a,['accept','decline','block'])(actions,['Aceitar','Recusar','Bloquear']))
 group('Meus amigos',d.friends,'Sua lista ainda está vazia.',(a,info,actions)=>{
  communityEl(info,'div',a.online?'● Online':'○ Offline',a.online?'presenceOnline':'presenceOffline')
  if(a.online)communityButton(actions,'Sussurrar',()=>whisper(a.id))
  act(a,['remove','block'])(actions,['Remover','Bloquear'])
 })
 group('Encontrar heróis',d.people,'Nenhum herói online encontrado.',(a,info,actions)=>{
  communityEl(info,'div','Nv. '+a.level+' · '+rules.classes[a.job]?.[0],'presenceOffline')
  const add=communityButton(actions,a.pending?'Convite enviado':'Adicionar',()=>requestCommunity('request',a.id));add.disabled=a.pending
  act(a,['block'])(actions,['Bloquear'])
 })
 group('Bloqueados',d.blocked,'Nenhum herói bloqueado.',(a,info,actions)=>act(a,['unblock'])(actions,['Desbloquear']))
}
function marketPanel(){
 popup.replaceChildren()
 communityButton(popup,'✕',closePanel,'communityClose').setAttribute('aria-label','Fechar Casa de Leilões')
 communityEl(popup,'b','Casa de Leilões')
 const tabs=communityEl(popup,'div',null,'marketTabs')
 const sell=communityButton(tabs,'Anúncios e leilões',()=>showMarket('lots'))
 const work=communityButton(tabs,'Ordens de Ofício',()=>showMarket('work'))
 const lots=communityEl(popup,'div'),board=communityEl(popup,'div')
 board.id='workBoard'
 function showMarket(key){
  socialUI.marketView=key
  lots.hidden=key!=='lots';board.hidden=key!=='work'
  sell.setAttribute('aria-pressed',String(!lots.hidden));work.setAttribute('aria-pressed',String(!board.hidden))
  socialUI.marketDue=0
  if(board.hidden)drawMarket(true);else drawWorkOrders(true)
 }
 communityEl(lots,'p','Negocie lotes com outros heróis por ouro do jogo.')
 communityEl(lots,'em').id='marketGold'
 const listing=communityEl(lots,'details',null,'marketListing')
 communityEl(listing,'summary','Anunciar um lote')
 const form=communityEl(listing,'form')
 const field=(text,type,id)=>{
  const label=communityEl(form,'div',null,'marketField')
  const tag=communityEl(label,'label',text);tag.htmlFor=id
  const el=communityEl(label,type);el.id=id
  return el
 }
 const type=field('Modalidade','select','offerType')
 ;[['fixed','Preço fixo'],['auction','Leilão com lances']].forEach(([v,l])=>communityEl(type,'option',l).value=v)
 const goods=field('Item da mochila','select','marketGoods')
 const quantity=field('Quantidade','input','offerQty')
 const requested=field('Preço total do lote','input','offerPrice')
 const buyout=field('Compra imediata (opcional)','input','offerBuyout')
 for(const [el,v] of [[quantity,1],[requested,10],[buyout,'']]){el.type='number';el.min=1;el.max=999999;el.value=v;el.required=el!==buyout}
 const duration=field('Duração','select','offerDuration')
 for(const h of [12,24,48])communityEl(duration,'option',h+' horas').value=h
 duration.value=24
 communityEl(form,'button','Publicar anúncio')
 const choose=()=>{
  buyout.parentElement.hidden=type.value!=='auction'
  requested.previousElementSibling.textContent=type.value==='auction'?'Lance inicial do lote':'Preço total do lote'
 }
 type.onchange=choose;choose()
 form.onsubmit=e=>{
  e.preventDefault()
  if(!goods.value)return
  send('sell',{mode:type.value,item:Number(goods.value),qty:quantity.valueAsNumber,price:requested.valueAsNumber,hours:Number(duration.value),buyout:type.value==='auction'&&buyout.value?buyout.valueAsNumber:null})
 }
 const filters=communityEl(lots,'div',null,'marketFilters')
 const search=communityEl(filters,'input');search.id='marketSearch';search.placeholder='Buscar item ou vendedor';search.setAttribute('aria-label','Buscar item ou vendedor')
 const filter=communityEl(filters,'select');filter.id='marketFilter';filter.setAttribute('aria-label','Tipo de oferta')
 ;[['all','Todos os lotes'],['auction','Só leilões'],['fixed','Preço fixo'],['mine','Meus anúncios e lances']].forEach(([v,l])=>communityEl(filter,'option',l).value=v)
 search.oninput=filter.onchange=()=>drawMarket(true)
 communityEl(lots,'div').id='marketRows'
 buildWorkBoard(board)
 showMarket(socialUI.marketView)
 if(socialUI.marketView==='lots')drawMarket()
 socialUI.marketDue=0
}
function drawMarket(force=false){
 const list=byEl('marketRows'),goods=byEl('marketGoods')
 if(!list||!goods)return
 byEl('marketGold').textContent=coins(p.gold)+' na carteira'
 const stock=p.bag.flatMap((n,i)=>n&&items[i]&&![11,12,13].includes(i)?[[i,n]]:[])
 if(goods.dataset.sig!==JSON.stringify(stock)){
  const previous=goods.value;goods.dataset.sig=JSON.stringify(stock);goods.replaceChildren()
  communityEl(goods,'option',stock.length?'Selecione um item':'Mochila sem itens negociáveis').value=''
  for(const [i,n] of stock)communityEl(goods,'option',items[i]+' × '+n).value=i
  goods.value=stock.some(([i])=>String(i)===previous)?previous:''
 }
 goods.required=true
 const type=byEl('marketFilter').value,query=normalized(byEl('marketSearch').value.trim())
 const offers=socialUI.offers.filter(o=>(type==='all'||type==='mine'&&(o.seller===p.id||o.leading)||type===o.mode)&&normalized((items[o.item]||'')+' '+o.name).includes(query))
 const sig=JSON.stringify([offers,Math.floor(state.now/60000),p.gold])
 if(!force&&(list.dataset.sig===sig||list.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'))return
 list.dataset.sig=sig;list.replaceChildren()
 if(!offers.length)communityEl(list,'p','Nenhum anúncio nesta seleção.','chatEmpty')
 for(const o of offers){
  const mine=o.seller===p.id, row=communityEl(list,'div',null,'marketLot')
  const info=communityEl(row,'div')
  communityEl(info,'strong',items[o.item]+' × '+o.qty)
  const remaining=o.ends?Math.max(1,Math.ceil((o.ends-state.now)/60000)):null
  const time=remaining===null?'Oferta antiga':remaining>=60?Math.floor(remaining/60)+' h '+remaining%60+' min':remaining+' min'
  communityEl(info,'p',o.name+' · '+time)
  const auction=o.mode==='auction'
  communityEl(info,'em',auction?(o.bid?'Maior lance: '+coins(o.bid):'Lance inicial: '+coins(o.price)):coins(o.price))
  const buttons=communityEl(row,'div',null,'marketButtons')
  const act=(op,label,disabled=false)=>{const b=communityButton(buttons,label,()=>send(op,{id:o.id}));b.disabled=disabled}
  if(mine){act('cancel',o.bid?'Com lance':'Retirar lote',!!o.bid);continue}
  if(!auction){act('buy','Comprar • '+coins(o.price),p.gold<o.price);continue}
  if(o.leading)communityEl(buttons,'p','Você está na frente','presenceOnline')
  if(!o.leading&&o.min<=Math.min(o.buyout?o.buyout-1:999999,p.gold)){
   const form=communityEl(buttons,'form'),amount=communityEl(form,'input')
   amount.type='number';amount.min=o.min;amount.max=Math.min(o.buyout?o.buyout-1:999999,p.gold)
   amount.required=true;amount.value=o.min;amount.setAttribute('aria-label','Seu lance em ouro')
   communityEl(form,'button','Dar lance')
   form.onsubmit=e=>{e.preventDefault();amount.blur();send('bid',{id:o.id,amount:amount.valueAsNumber})}
  }
  if(o.buyout)act('buy','Compra imediata • '+coins(o.buyout),p.gold+(o.leading?o.bid:0)<o.buyout)
 }
}
function buildWorkBoard(root){
 communityEl(root,'h3','⚒ Ordens de Ofício','story-title')
 communityEl(root,'p','Contrate artesãos: deposite os materiais e o pagamento. Quem trabalha recebe ouro, experiência no ofício e reputação. As entregas chegam mesmo se você sair do jogo.')
 const profile=communityEl(root,'div',null,'workProfile');profile.id='workProfile'
 const master=communityEl(root,'details',null,'marketListing masterOrder')
 communityEl(master,'summary','✦ Contratar um artesão especialista')
 const contract=communityEl(master,'form')
 const choose=(label,tag,id)=>{const row=communityEl(contract,'div',null,'marketField');communityEl(row,'label',label).htmlFor=id;const el=communityEl(row,tag);el.id=id;return el}
 const M=rules.masters
 const prod=choose('Produto desejado','select','workMasterGoods');communityEl(prod,'option','Selecione o produto').value=''
 const partGroup=communityEl(prod,'optgroup');partGroup.label='Componentes'
 for(const j of M.jobs)communityEl(partGroup,'option',j.icon+' '+M.goods[j.part].name+' · '+j.name).value='part:'+j.part
 const pieceGroup=communityEl(prod,'optgroup');pieceGroup.label='Obras raras assinadas'
 for(const j of M.jobs)for(const w of j.works.filter(w=>!w.good))communityEl(pieceGroup,'option',w.name+' · '+j.name).value='piece:'+w.key
 const amount=choose('Quantidade (1–10)','input','workMasterQty');amount.type='number';amount.min=1;amount.max=10;amount.value=1;amount.required=true
 const set=choose('Conjunto da peça','select','workMasterSet');rules.sets.forEach((v,i)=>{communityEl(set,'option',v).value=i})
 const pay=choose('Pagamento total em ouro','input','workMasterReward');pay.type='number';pay.min=5;pay.max=999999;pay.value=20;pay.required=true
 const cost=communityEl(contract,'p',null,'workEscrow');cost.id='workMasterCost'
 const post=communityEl(contract,'button','Publicar ordem com depósito');post.id='workMasterPost'
 function update(){
  const [kind,key]=prod.value.split(':'),rare=kind==='piece'
  amount.parentElement.hidden=rare||!kind;set.parentElement.hidden=!rare
  if(rare)amount.value=1
  pay.min=rare?50:5
  if(+pay.value<+pay.min)pay.value=pay.min
  const j=kind==='part'?M.jobs.find(j=>j.part===key):M.jobs.find(j=>j.works.some(w=>w.key===key))
  const w=j?.works.find(w=>w.key===key),inputs=j?(rare?Object.entries(w.needs).map(([k,n])=>({good:k,n})):j.raw):[]
  const qty=rare?1:amount.valueAsNumber
  if(!j){cost.textContent='Selecione um produto para ver o depósito necessário.';post.disabled=true;return}
  const check=inputs.every(r=>M.have(p,r)>=r.n*qty)
  cost.textContent='Depósito: '+inputs.map(r=>r.n*qty+' '+M.label(r)+' ('+M.have(p,r)+' disponíveis)').join(' · ')+'. Profissão: '+j.name+(rare?' · grau Oficial ou superior.':' · qualquer grau.')+' Ouro fica reservado por 24 h.'
  post.disabled=!check||!socialUI.workProfile?.account||p.level<5||p.gold<pay.valueAsNumber||!Number.isInteger(qty)||qty<1||qty>10||rare&&socialUI.workProfile?.rareReceived
 }
 prod.onchange=amount.oninput=set.onchange=pay.oninput=update
 contract.onsubmit=e=>{e.preventDefault();const [kind,product]=prod.value.split(':');if(!product||post.disabled)return;post.disabled=true;send('workPostContract',{kind,product,qty:kind==='piece'?1:amount.valueAsNumber,set:Number(set.value),reward:pay.valueAsNumber})}
 root.refreshWorkMaster=update;update()
 communityEl(root,'p','O mural antigo continua disponível: encomende itens comuns, e o artesão fornece os próprios insumos.')
 communityEl(root,'em').id='workGold'
 const listing=communityEl(root,'details',null,'marketListing')
 communityEl(listing,'summary','Pedir um item comum (mural original)')
 const form=communityEl(listing,'form')
 function field(label,type,id){
  const wrap=communityEl(form,'div',null,'marketField')
  communityEl(wrap,'label',label).htmlFor=id
  const el=communityEl(wrap,type);el.id=id;el.required=true;return el
 }
 const goods=field('Item fabricável','select','workGoods')
 communityEl(goods,'option','Selecione um item').value=''
 const craftable=[...new Set(rules.recipes.map(r=>r[0]))].filter(id=>![11,12,13].includes(id))
 for(const id of craftable)communityEl(goods,'option',items[id]).value=id
 const qty=field('Quantidade','input','workQty')
 const reward=field('Recompensa total em ouro','input','workReward')
 for(const [el,max,value] of [[qty,20,1],[reward,999999,20]]){el.type='number';el.min=1;el.max=max;el.value=value}
 communityEl(form,'button','Publicar encomenda')
 form.onsubmit=e=>{
  e.preventDefault()
  if(goods.value==='')return
  send('workPost',{item:Number(goods.value),qty:qty.valueAsNumber,reward:reward.valueAsNumber})
 }
 const filter=communityEl(root,'select');filter.id='workFilter';filter.setAttribute('aria-label','Filtrar encomendas')
 for(const [value,label] of [['all','Todas as encomendas'],['open','Disponíveis'],['mine','Minhas encomendas'],['accepted','Encomenda aceita'],['rare','Obras raras'],['professional','Ordens profissionais']]){
  communityEl(filter,'option',label).value=value
 }
 filter.onchange=()=>drawWorkOrders(true)
 communityEl(root,'div').id='workRows'
}
function drawWorkOrders(force=false){
 const list=byEl('workRows'),wallet=byEl('workGold')
 if(!list)return
 wallet.textContent=coins(p.gold)+' na carteira'
 byEl('workBoard')?.refreshWorkMaster?.()
 const box=byEl('workProfile'),prof=socialUI.workProfile
 if(box&&prof){const sig=JSON.stringify([prof,p.level]);if(box.dataset.sig!==sig){box.dataset.sig=sig;box.replaceChildren()
  communityEl(box,'small','SELO DE REPUTAÇÃO · ORDENS DE ÉLDOR','workOverline')
  communityEl(box,'strong','✦ '+prof.title,'workTitle')
  const points=communityEl(box,'p',prof.points+' / 200 reputação'+(prof.nextTitle?' · próximo título em '+prof.nextTitle:' · título máximo'))
  points.title='Somente contratos profissionais entregues a contas distintas. +2 por ordem de componentes, +4 por obra rara. Até 3 parceiros diferentes por dia UTC.'
  const progress=communityEl(box,'progress');progress.max=prof.nextTitle||200;progress.value=prof.points;progress.setAttribute('aria-label','Reputação das Ordens de Ofício')
  communityEl(box,'p','Profissão: '+(prof.job?prof.job+' · '+prof.grade+' ('+prof.xp+' XP)':'Escolha um ofício em Reino → Ofícios'))
  if(prof.job&&prof.next)communityEl(box,'small',prof.next-prof.xp+' XP até o próximo grau')
  if(!prof.account||p.level<prof.level)communityEl(box,'p','Ordens profissionais: conta registrada e nível '+prof.level+'+.')
  else communityEl(box,'p','Parcerias de reputação hoje: '+prof.credited+'/3 · obra rara produzida '+Number(prof.rareDone)+'/1 · recebida '+Number(prof.rareReceived)+'/1 (UTC)')
  if(prof.leaders?.length){const best=communityEl(box,'details',null,'workRanks');communityEl(best,'summary','Artesãos de renome');for(const r of prof.leaders)communityEl(best,'p',r.name+' · '+r.job+' · '+r.points+' reputação · '+r.title)}
  if(prof.pending&&(prof.pending.pieces||prof.pending.goods.length)){
   const labels=[prof.pending.pieces?prof.pending.pieces+' peça(s) no Arsenal':null,...prof.pending.goods.map(r=>r.n+' '+r.name)].filter(Boolean)
   communityEl(box,'p','📦 Guardado no mural: '+labels.join(' · ')+'. Libere espaço; a entrega será automática.','workPending')
  }
 }}
 const filter=byEl('workFilter').value
 const orders=socialUI.workOrders.filter(o=>filter==='all'||filter==='mine'&&o.mine||filter==='accepted'&&o.accepted||filter==='open'&&!o.mine&&!o.busy||filter==='rare'&&o.kind==='piece'||filter==='professional'&&!!o.kind)
 const sig=JSON.stringify([orders,Math.floor(state.now/60000),p.bag])
 if(!force&&list.dataset.sig===sig)return
 list.dataset.sig=sig;list.replaceChildren()
 if(!orders.length)communityEl(list,'p','Nenhuma encomenda nesta seleção.','chatEmpty')
 const remaining=when=>{
  const minutes=Math.max(1,Math.ceil((when-state.now)/60000))
  return minutes>=60?Math.floor(minutes/60)+' h '+minutes%60+' min':minutes+' min'
 }
 for(const o of [...orders].sort((a,b)=>Number(b.accepted)-Number(a.accepted))){
  const row=communityEl(list,'div',null,'marketLot')
  const info=communityEl(row,'div')
  if(o.kind)communityEl(info,'small',o.kind==='piece'?'✦ OBRA RARA ASSINADA':'⚒ ORDEM PROFISSIONAL',o.kind==='piece'?'workRare':'workOverline')
  communityEl(info,'strong',(o.productName||items[o.item])+' × '+o.qty+' · '+coins(o.reward))
  communityEl(info,'p',o.name+' · vence em '+remaining(o.ends))
  if(o.busy)communityEl(info,'p',(o.accepted?'Aceita por você':'Reservada')+' · '+remaining(o.holdUntil))
  if(o.kind){
   communityEl(info,'p',o.job+' · '+o.grade+'+ · insumos depositados')
   communityEl(info,'p',o.inputs.map(r=>r.n+' '+(r.type==='good'?rules.masters.goods[r.key].name:r.type==='stock'?'Madeira':items[r.key])).join(' · '))
   if(!o.mine&&o.why)communityEl(info,'p',o.why,'presenceOffline')
  }else if(!o.mine){
   communityEl(info,'p','Ofício Nv. '+o.level+' · '+o.cost.map(([id,n])=>items[id]+' '+(p.bag[id]||0)+'/'+n).join(' · '))
  }
  const buttons=communityEl(row,'div',null,'marketButtons')
  function button(op,label,disabled){
   communityButton(buttons,label,()=>send(op,{id:o.id})).disabled=Boolean(disabled)
  }
  if(o.mine)button('workCancel',o.accountOwn?'Outro herói da conta':o.kind?'Cancelar e recuperar depósito':'Cancelar e recuperar ouro',o.busy||o.canCancel===false)
  else if(o.accepted){button('workFulfill','Produzir e entregar',o.kind?!o.eligible:!o.enough);button('workAbandon','Soltar')}
  else button('workAccept',o.busy?'Reservada':'Aceitar',o.busy||(o.kind?!o.eligible:rules.craftLevel(p)<o.level))
 }
}
function communityRequest(request){
 const t=Date.now()
 if(p&&(t>=socialUI.due||request.community)){
  request.community??={find:current===12?socialUI.find:''}
  socialUI.due=t+950
 }
 request.market=current===5&&(t>=socialUI.marketDue||['sell','buy','cancel','bid'].includes(request.action?.op)||request.action?.op?.startsWith('work'))
 if(request.market)socialUI.marketDue=t+1100
}
function communitySync(data){
 if(data.community){
  const next=data.community
  if(!socialUI.first&&socialUI.channel!=='private'&&socialUI.channel!=='all')for(const m of next.chat){
   if(m.channel==='private'&&m.from.id!==p.id&&!socialUI.seen.has(m.id))socialUI.unread++
  }
  for(const m of next.chat)socialUI.seen.add(m.id)
  if(socialUI.seen.size>400)socialUI.seen=new Set([...socialUI.seen].slice(-300))
  socialUI.first=false;socialUI.data=next
  if(socialUI.channel==='private')refreshWhisper()
  if(current===12)drawSocialRows()
 }
 if(data.realm.orders)socialUI.offers=data.realm.orders
 if(data.realm.workOrders)socialUI.workOrders=data.realm.workOrders
 if(data.realm.workProfile)socialUI.workProfile=data.realm.workProfile
 if(current===5&&socialUI.marketView==='work')drawWorkOrders()
 if(current===5&&socialUI.marketView==='lots'&&(data.realm.orders||byEl('marketGold')?.textContent!==coins(p.gold)+' na carteira'))drawMarket()
 drawCommunityChat()
}
