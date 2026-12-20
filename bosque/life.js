rooms.push('Vila do Cedro','Porto da Lua','Minha casa')
const gearIds=[11,12,13,17,18,19]
function gearLabel(i,text=rules.items[i]){
 return '<span tabindex="0" class="gear" data-gear="'+i+'">'+text+'</span>'
}
function spendAttribute(i){invoke("attribute",i)}
function hintText(k){
 const s=rules.skill(p,k,state.now)
 let text=s.damage?s.damage+' de dano':s.heal+' de cura'
 if((k===3||k===7)&&!rules.support(p))text+=' · Autocura reduzida (até 35 PV)'
 if(k===1&&p.job===6)text+=" · Drena "+s.leechPct+"% do dano antes da proteção"
 if(s.guardMs)text+=' · Proteção por '+combatSeconds(s.guardMs)
 if(s.rootMs)text+=' · Imobiliza por '+combatSeconds(s.rootMs)+' em PvE e '+combatSeconds(s.rootPvpMs)+' em PvP'
 if(s.restoreHit)text+=' · +'+s.restoreHit+' PV por alvo'
 if([2,5,10].includes(k))text+=' · Área'
 return text
}
const combatSeconds=ms=>(ms/1000).toLocaleString('pt-BR',{maximumFractionDigits:3})+' s'
function skillScaling(s){
 const format=(n,u)=>u===' ms'?combatSeconds(n):n.toLocaleString('pt-BR')+u
 return '<div class="attr-terms"><strong>VALORES COM SEUS ATRIBUTOS</strong>'+s.scaling.map(({label,from,value,unit,source})=>
 '<div><span>'+label+'</span><b>'+(label==='Conjuração'&&!value?'Instantânea':from===value?format(value,unit):format(from,unit)+' → '+format(value,unit))+'</b>'+
 (label==='Conjuração'&&!value?'':'<small>'+source+'</small>')+'</div>').join('')+'</div>'
}
let castFrame=0
function syncCastHud(cast,now){
 cancelAnimationFrame(castFrame)
 castHud.hidden=!cast
 if(!cast)return
 castName.textContent='Conjurando · '+cast.name
 const measured=performance.now()
 function drawCast(){
   const left=cast.end-now-(performance.now()-measured)
   castProgress.value=Math.max(0,Math.min(1,1-left/(cast.end-cast.start)))
   if(left>0)castFrame=requestAnimationFrame(drawCast)
 }
 drawCast()
}
function aimedText(i){
 const raw=state.adventure.spells[i]
 if(!raw)return ''
 const s=rules.aimedSkill(p,raw,true)
 const heading=document.createElement('span');heading.textContent=s.name
 const seal=document.createElement('span');seal.textContent=s.seal||''
 return '<strong>MAGIA DE MIRA</strong><h3>'+heading.innerHTML+'</h3>'+s.cost+' PM · alcance '+s.reach+' · raio '+s.radius+
 (s.seal?'<p>'+seal.innerHTML+'</p>':'')+'<p>Impacto '+combatSeconds(s.delay)+' após lançar. Dano antes de proteção e redução de PvP.</p>'+skillScaling(s)
}
function describe(el){
 if(el.dataset.shot!=null)return aimedText(+el.dataset.shot)
 if(el.dataset.rite!=null)return riteText(+el.dataset.rite)
 if(el.dataset.piece)return comparison(el)
 const isGear=el.dataset.gear!=null,i=Number(isGear?el.dataset.gear:el.dataset.skill)
 let html=''
 if(isGear){
 html='<strong>EQUIPAMENTO · '+(p.bag[i]?'EQUIPADO':'AUSENTE')+'</strong><h3>'+items[i]+'</h3>'+rules.gear[i]+' · '+p.bag[i]+' em uso ou na bolsa'
 }else{
 const s=rules.skill(p,i,state.now,true)
 html='<strong>'+([i<4?'HABILIDADE':i===4?'CONSUMÍVEL':'RUNA'])+'　['+shortcuts[i]+']</strong><h3>'+rules.skillName(p,i)+'</h3>'+hintText(i)+'<p>'+s.cost+' PM'+(i>=4?' · '+p.bag[i===4?6:runes[i-5]]+' disponíveis':'')+(s.damage?' · dano antes de proteção/PvP':'')+'</p>'+skillScaling(s)
 if(p.tech!=null&&rules.node(p,p.tech).key===i)html+='<div class="bond active">◆ '+rules.node(p,p.tech).name+' · '+rules.node(p,p.tech).effect+'</div>'
 if(p.path>=0&&i===(p.path===0?3:p.job%3))html+='<p>◆ '+rules.branches[p.job][p.path]+' · grau '+p.depth+'</p>'
 if(i===6)html+='<p>Abre Quebra-gelo por 4 s para '+rules.skillName(p,1)+'.</p>'
 }
 for(const b of rules.buffs.filter(b=>(isGear?b.gear:b.keys).includes(i))){
 const active=rules.bonus(p,b,state.now)
 const needs=b.gear.map(k=>[items[k],p.bag[k]])
 if(b.pet!=null)needs.push([rules.animals[b.pet],p.pet===b.pet])
 if(b.trade!=null)needs.push([rules.trades[b.trade],p.trade===b.trade])
 if(b.combo!=null)needs.push(['Runa de gelo '+(p.iceUntil>state.now?Math.ceil((p.iceUntil-state.now)/1000)+' s':'(4 s)'),p.iceUntil>state.now])
 html+='<div class="bond '+(active?'active':'')+'">'+(active?'◆ ':'◇ ')+b.name+' · '+(b.power?'+'+b.power+'% dano':b.heal?'+'+b.heal+' cura':'−'+b.mana+' PM')+'<small>'+needs.map(([name,ok])=>'<span class="'+(ok?'met':'')+'">'+(ok?'✓ ':'○ ')+name+'</span>').join(' + ')+'</small>'+(isGear?'<small>'+b.keys.map(k=>rules.skillName(p,k)).join(' · ')+'</small>':'')+'</div>'
 }
 return html
}
let hovered
function positionTip(el){
 const r=el.getBoundingClientRect()
 const edge=el.closest('article')?.getBoundingClientRect()||r
 const right=edge.right+tip.offsetWidth+12<innerWidth
 tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,right?edge.right+9:edge.left-tip.offsetWidth-9))+'px'
 tip.style.top=Math.max(6,Math.min(innerHeight-tip.offsetHeight-6,r.top-tip.offsetHeight/2))+'px'
}
function updateTip(){
 if(!hovered||!hovered.isConnected||hovered.closest('[hidden]')){tip.hidden=true;return}
 const html=describe(hovered)
 if(tip.innerHTML!==html)tip.innerHTML=html
 tip.hidden=false
 tip.style.zoom=Math.min(1,(innerHeight-14)/tip.scrollHeight)
 positionTip(hovered)
}
for(let evt of ['pointerover','focusin'])document.addEventListener(evt,e=>{
 hovered=e.target.closest('[data-skill],[data-gear],[data-piece],[data-rite],[data-shot]');updateTip()
})
for(let evt of ['pointerout','focusout'])document.addEventListener(evt,e=>{
 if(hovered&&!hovered.contains(e.relatedTarget)){hovered=null;tip.hidden=true}
})
function lifeAction(op,item,qty){send(op,{item,qty})}
function btn(label,op,i,q){
 return '<button onclick="lifeAction(\''+op+'\','+i+','+q+')">'+label+'</button>'
}
function row(label,description,controls){
 return '<div class=row><div>'+label+'<small>'+description+'</small></div><div>'+controls+'</div></div>'
}
const services=['Cidades','Profissões','Feira','Banco','Estábulo','Contratos','Imóveis','Procurados']
let tab=0
function city(i){
 tab=i
 const town=[3,4].includes(p.room),home=p.room===5
 let html='<button onclick="closePanel()">✕</button><b>'+services[i]+'</b><p>'+rooms[p.room]+' · '+p.gold+' moedas</p><hr>'
 for(let j of (town?[0,1,2,3,4,5,6,7]:home?[0,3,6]:[0,4,7])){
 html+='<button class="'+(i===j?'on':'')+'" onclick="city('+j+')">'+services[j]+'</button>'
 }
 html+='<hr>'
 if(!i){
 for(let j of [3,4,5,0]){
 if(j===p.room||j===5&&!p.house)continue
 html+=row(rooms[j],['Caça e coleta','','','Praça dos artesãos','Mercado do cais','Baú privado e repouso'][j],btn('Viajar','visit',j))
 }
 html+='<p>Visite uma cidade para falar com os moradores e escolher uma profissão. A primeira escolha é gratuita.</p>'
 }else if(i===1){
 html+='<em>Mestra Yara</em><p>A primeira profissão é gratuita. A troca custa 30 moedas e substitui os bônus anteriores.</p>'
 rules.trades.forEach((name,j)=>{
 const b=rules.buffs.find(b=>b.trade===j)
 html+=row(name,rules.tradeInfo[j]+' · '+gearLabel(b.gear[0],b.name),p.trade===j?'◆ Ativa':btn('Aprender','trade',j))
 })
 }else if(i===2){
 html+='<em>Mercador Ivo</em>'
 for(let [j,cost] of rules.shop)html+=row(items[j],cost+' moedas por unidade',btn('×1','shop',j,1)+btn('×5','shop',j,5))
 }else if(i===3){
 html+='<em>Saldo · '+p.bank+' moedas</em><div class=deal><input id=amount type=number min=1 value=1><div>'+btn('Depositar','bank',0,'+amount.value')+btn('Sacar','bank',0,'-amount.value')+'</div></div><hr>Baú compartilhado com sua casa'
 items.forEach((name,j)=>{
 if(![11,12,13].includes(j)&&(p.bag[j]||p.vault[j]))html+=row(gearIds.includes(j)?gearLabel(j):name,'Bolsa '+p.bag[j]+' · Baú '+p.vault[j],(p.bag[j]?btn('Guardar','vault',j,1):'')+(p.vault[j]?btn('Retirar','vault',j,-1):''))
 })
 }else if(i===4){
 rules.animals.forEach((name,j)=>{
 const owned=p.owned.includes(j)
 html+=row(name,['Montaria · +50% velocidade','Montaria · +37,5% velocidade e +2 PV/s fora de combate','Pet · +1 recurso por coleta','Pet · +2 PM/s'][j],!town&&!owned?'45 moedas':btn(!owned?'Comprar · 45':[p.mount,p.pet].includes(j)?'Dispensar':'Chamar','animal',j))
 })
 html+='<p>Montarias funcionam ao ar livre. A raposa combina com '+gearLabel(11)+' e a coruja com '+gearLabel(13)+'.</p>'
 }else if(i===5){
 html+='<em>Capitã Lia · '+p.completed+' contratos concluídos</em><p>Recompensa por contrato · 55 moedas e 65 XP</p>'
 rules.quests.forEach(([name,key,goal,desc],j)=>{
 if(!p.quest||p.quest.i===j)html+=row(name,desc+(p.quest?' · '+Math.min(goal,p[key]-p.quest.start)+'/'+goal:''),btn(p.quest?'Entregar':'Aceitar','quest',j))
 })
 }else if(i===6){
 html+=row(p.house?'Residência em '+rooms[p.house]:'Casa particular','Baú, banco e descanso completo.',home?btn('Descansar','rest',0):p.house?btn('Entrar','visit',5):btn('Comprar · 120','house',0))
 }else{
 html+='<p>Abater um jogador sem recompensa rende uma acusação de 50 moedas. Revidar em até 30 s é legítima defesa. Derrote um procurado no PvP para receber a recompensa acumulada.</p>'
 for(let [name,value] of state.wanted)html+=row(name,'Procurado',value+' moedas')
 if(!state.wanted.length)html+='<p>Nenhum procurado online.</p>'
 }
 popup.innerHTML=html
}
function village(i){
 let a=canvas(1500,1100);c.translate(750,550)
 box(-750,-550,1500,1100,i===4?'#165f7d':i===5?'#1e1822':'#234831')
 for(let y=-162;y<166;y+=10)for(let x=-270;x<275;x+=20){
 if(i===4&&x>204)continue
 box(x,y,19,9,(i===5?['#995d37','#815330','#78442c']:i===3?['#938573','#988d75','#9f9178']:['#6c828f','#768a98','#798692'])[R(3)])
 box(x,y,18,1,'#fff5c62a')
 }
 if(i===5){
 box(-110,-64,220,128,'#80223d');box(-105,-59,210,118,gold);box(-102,-56,204,112,'#9d3740')
 for(let x of [-75,0,75])oval(x,0,17,17,'#cc8045')
 }else{
 for(let x of [-190,190])for(let y of [-120,120]){
 oval(x,y,32,32,'#4a7634')
 for(let j=0;j<80;j++)box(x+R(42)-21,y+R(42)-21,2,2,['#ff9e2d','#93ca48','#fff6be'][R(3)])
 }
 for(let x=-245;x<=245;x+=42){
 box(x,143,41,4,'#77432b');box(x,140,5,10,'#dfa058')
 }
 if(i===4)for(let j=0;j<600;j++)box(227+R(250),R(600)-300,6,1,'#5da0ae')
 else for(let j=0;j<1800;j++){
 let x=R(1000)-500,y=R(700)-350
 if(Math.abs(x)>278||Math.abs(y)>168)box(x,y,3,2,'#527536')
 }
 }
 return a
}
const people=[[-112,-20,'Yara',1],[-30,-94,'Ivo',2],[65,-70,'Banco',3],[119,13,'Estábulo',4],[22,84,'Lia',5],[-92,74,'Imóveis',6]]
function townObjects(){
 if(p.room===5)return [{x:-70,y:-40,paint(x,y){
 box(x-25,y-25,50,42,'#613523');box(x-21,y-22,42,35,'#cb5651');box(x-18,y-22,36,9,'#fff2ce');title(x,y-31,'Descansar',gold)
 },service:6},{x:72,y:16,paint(x,y){
 box(x-16,y-18,32,20,'#4b281e');box(x-15,y-17,30,8,'#d68c44');box(x-3,y-12,6,8,gold);title(x,y-25,'Baú',gold)
 },service:3}]
 return [...people.map(([x,y,name,service],j)=>({x,y,service,paint(u,v){
 oval(u,v,14,4,'#10232d88')
 sprite({job:j,color:(j+p.room)%6,hair:j%5,skin:j%4,race:j%2},u,v,1.4)
 title(u,v-39,name,gold)
 }})),...[-180,-46,92].map(x=>({x,y:-145,paint:paintHouse})),...[-200,-140,174].map(x=>({x,y:118,paint:paintTree})),{x:-160,y:97,paint:lamp},{x:155,y:90,paint:lamp}]
}
function companions(a,x,y,t){
 if(a.pet>=0){
 let fox=a.pet===2,u=x-25,v=y+(fox?Math.sin(t/120)*2:-23+Math.sin(t/200)*4)
 let f=fox?'#f18237':'#bf99e5'
 oval(u,y,9,3,'#0a1e2388')
 oval(u,v-5,7,6,ink);oval(u,v-6,6,5,f)
 if(fox){oval(u-8,v-5,5,3,f);box(u-13,v-7,3,4,'white')}
 for(let j of [-1,1]){
 box(u+j*5-2,v-14,4,6,f);oval(u+j*3,v-7,2,2,'#ffe5a9');box(u+j*3,v-8,1,3,ink)
 }
 }
 if(a.mount<0||a.room)return 0
 let f=a.mount?'#af7849':'#d8c7a4',step=Math.sin(t/70)*2
 for(let i of [-13,-8,7,13])box(x+i,y-14,4,14+Math.round(step*Math.sign(i)),ink)
 oval(x,y-14,20,9,ink);oval(x,y-15,19,8,f)
 oval(x+15,y-23,7,13,f);oval(x+20,y-29,9,6,f)
 box(x+18,y-31,3,3,ink);box(x+12,y-37,4,9,ink)
 box(x-11,y-24,21,11,'#a93835');box(x-11,y-15,21,2,gold)
 if(a.mount)for(let i of [13,22]){box(x+i,y-45,2,12,gold);box(x+i-3,y-42,7,2,gold)}
 return 15
}

let townHouse,townTree
function paintHouse(x,y){
 if(!townHouse){let ctx=c;townHouse=canvas(150,125);house(75,112);c=ctx}
 c.drawImage(townHouse,x-75,y-112)
}
function paintTree(x,y){
 if(!townTree){let ctx=c;townTree=canvas(84,106);pine(42,95,76);c=ctx}
 c.drawImage(townTree,x-42,y-95)
}
