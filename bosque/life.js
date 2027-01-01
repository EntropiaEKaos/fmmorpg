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
 if(k===1&&[6,9].includes(p.job))text+=" · Drena "+s.leechPct+"% do dano antes da proteção"
 if(s.guardMs)text+=' · Proteção por '+combatSeconds(s.guardMs)
 if(s.rootMs)text+=' · Imobiliza por '+combatSeconds(s.rootMs)+' em PvE e '+combatSeconds(s.rootPvpMs)+' em PvP'
 if(s.restoreHit)text+=' · +'+s.restoreHit+' PV por alvo'
 if([2,5,10].includes(k))text+=' · Área'
 if(p.job===13&&k===0)text+=' · +1 Chi por acerto real em monstro (máx. 5).'
 if(p.job===14&&k<=2)text+=' · R marca uma criatura e fortalece os acertos nela.'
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
 const raw=i===-1?state.adventure.signature:state.adventure.spells[i]
 if(!raw)return ''
 const s=rules.aimedSkill(p,raw,true)
 const heading=document.createElement('span');heading.textContent=s.name
 const seal=document.createElement('span');seal.textContent=s.seal||''
 return '<strong>MAGIA DE MIRA</strong><h3>'+heading.innerHTML+'</h3>'+s.cost+' PM · alcance '+s.reach+' · raio '+s.radius+
 (s.seal?'<p>'+seal.innerHTML+'</p>':'')+'<p>Impacto '+combatSeconds(s.delay)+' após lançar. Dano antes de proteção e redução de PvP.</p>'+elementTip(13,s)+(s.classMastery?'<p>'+rules.specializationMasteryText(s.classMastery)+'</p>':'')+skillScaling(s)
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
 html='<strong>'+([i<4?'HABILIDADE':i===4?'CONSUMÍVEL':'RUNA'])+'　['+shortcuts[i]+']</strong><h3>'+rules.skillName(p,i)+'</h3>'+hintText(i)+'<p>'+s.cost+' PM'+(i>=4?' · '+p.bag[i===4?6:runes[i-5]]+' disponíveis':'')+(s.damage?' · dano antes de proteção/PvP':'')+'</p>'+elementTip(i,s)+skillScaling(s)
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
const services=['Cidades','Profissões','Feira','Banco','Estábulo','Contratos','Imóveis','Procurados','Alforje']
let tab=0
let stand=0
function city(i){
 if(p.visiting&&i!==0&&i!==8)i=6
 tab=i
 const town=rules.isTown(p.room),home=p.room===5
 let html='<button onclick="closePanel()">✕</button><b>'+services[i]+'</b><p>'+rooms[p.room]+' · '+p.gold+' moedas</p><hr>'
 for(let j of (town?[0,1,2,3,4,5,6,7]:home?(p.visiting?[0,6]:[0,3,6]):[0,4,7])){
 html+='<button class="'+(i===j?'on':'')+'" onclick="city('+j+')">'+services[j]+'</button>'
 }
 html+='<hr>'
 html+='<button onclick="city(8)">Alforje · '+Object.keys(p.supplies||{}).length+'</button>'
 if(town)html+=row('Rumores das tavernas','Onde foram vistos os Imortais?','<button type=button onclick="panel(37)">Ouvir rumores</button>')
 if(i===8){popup.innerHTML=html+supplyList(town);return}
 if(rules.isCapital(p.room)&&i>0&&i<7){
  const cap=rules.capital(p.room),[x,y]=cap.sites[i-1]
  html+=row(cap.districts[i-1],'Passaporte · '+(p.citySeals?.[p.room]?.length||0)+'/6',
   p.citySeals?.[p.room]?.includes(i)?'✓ Selo obtido':Math.hypot(p.x-x,p.y-y)<=42?btn('Carimbar','citySeal',i):'<button onclick="walkDistrict('+i+')">Caminhar</button>')
 }
 if(!i){
 for(const cap of rules.capitals)html+=row('♜ '+cap.name,cap.theme,p.room===cap.room?'<button onclick="panel(2)">Ver distritos</button>':btn('Viajar','visit',cap.room))
 for(let j of [3,4,5,0]){
 if(j===p.room||j===5&&!p.house)continue
 html+=row(rooms[j],['Caça e coleta','','','Praça dos artesãos','Mercado do cais','Baú privado e repouso'][j],btn('Viajar','visit',j))
 }
 if(town){
 html+='<em>Casas abertas · '+state.estate.list.length+'</em>'
 for(const h of state.estate.list)html+=row(h.name,h.count+' peças expostas',btn('Visitar','tour',"'"+h.id+"'"))
 }
 html+=row('Caravanas de Âmbar','Escolta PvE no nível 3 · Vila do Cedro','<button type=button onclick="panel(16)">Abrir</button>')
 html+=row('Vigília Viva','Caravanas, guerras de guilda e desafios do Farol','<button type=button onclick="panel(17)">Abrir Vigília Viva</button>')
 html+=row('Atlas do Poente',rules.provinces.length+' regiões, '+rules.villages.length+' vilas e o vale de guerra','<button type=button onclick="panel(2)">Mapa</button>')
 html+=row('Ecos dos Ancestrais','Invasão, selos, trilhas e reinos','<button type=button onclick="panel(22)">Explorar</button>')
 html+=row('Companhias de Éldor','Grupos, Cripta e conquistas','<button type=button onclick="panel(18)">Abrir Companhias de Éldor</button>')
 html+='<p>Visite uma cidade para falar com os moradores e escolher uma profissão. A primeira escolha é gratuita.</p>'
 }else if(i===1){
 html+='<em>Mestra Yara</em><p>A primeira profissão é gratuita. A troca custa 30 moedas e substitui os bônus anteriores.</p>'
 rules.trades.forEach((name,j)=>{
 const b=rules.buffs.find(b=>b.trade===j)
 html+=row(name,rules.tradeInfo[j]+' · '+gearLabel(b.gear[0],b.name),p.trade===j?'◆ Ativa':btn('Aprender','trade',j))
 })
 }else if(i===2){
 html+='<em>Mercador Ivo</em> <button onclick="city(8)">Catálogo regional</button>'
 const pct=state.cityTrade?.local?.pct||0
 if(pct)html+='<p>Comércio local: '+(pct>0?'+':'')+pct+'% · acontecimentos da Vigília e caravanas.</p>'
 for(let [j,cost] of rules.shop)html+=row(items[j],rules.localPrice(cost,pct)+' moedas por unidade',btn('×1','shop',j,1)+btn('×5','shop',j,5))
 }else if(i===3){
 html+='<em>Saldo · '+p.bank+' moedas</em><div class=deal><input id=amount type=number min=1 value=1><div>'+btn('Depositar','bank',0,'+amount.value')+btn('Sacar','bank',0,'-amount.value')+'</div></div><hr>Baú compartilhado com sua casa'
 items.forEach((name,j)=>{
 if(![11,12,13].includes(j)&&(p.bag[j]||p.vault[j]))html+=row(gearIds.includes(j)?gearLabel(j):name,'Bolsa '+p.bag[j]+' · Baú '+p.vault[j],(p.bag[j]?btn('Guardar','vault',j,1):'')+(p.vault[j]?btn('Retirar','vault',j,-1):''))
 })
 }else if(i===4){
 html+=stablePanel(town)
 if(town&&(p.amberBanner||p.bag[21]))html+=row('Estandarte de Âmbar','Visual para suas montarias · não altera atributos','<button type=button onclick="send(&quot;amberBanner&quot;)">'+(p.amberBanner?'Guardar':'Equipar')+'</button>')
 rules.animals.forEach((name,j)=>{
 if(mounts[j])return
 const owned=p.owned.includes(j)
 const [price,speed,desc]=rules.stable[j]
 html+=row(name,(speed?'Montaria · ':'')+desc,!town&&!owned?price+' moedas':btn(!owned?'Comprar · '+price:[p.mount,p.pet].includes(j)?'Dispensar':'Chamar','animal',j))
 })
 html+='<p>Shift + R · Montar ou desmontar no bosque e nas regiões de caça até o pântano. Vínculo cresce pela distância percorrida em áreas PvE; os bônus de velocidade não valem na fronteira PvP. A raposa combina com '+gearLabel(11)+' e a coruja com '+gearLabel(13)+'.</p>'
 }else if(i===5){
 html+='<em>Capitã Lia · '+p.completed+' contratos concluídos</em><p>Recompensa por contrato · 55 moedas e 65 XP</p>'
 if(p.room===3)html+=row('Expedição ao Farol','Contrato especial · nível 3','<button onclick="openLighthouse()">Ver expedição</button>')
 rules.quests.forEach(([name,key,goal,desc],j)=>{
 if(!p.quest||p.quest.i===j)html+=row(name,desc+(p.quest?' · '+Math.min(goal,p[key]-p.quest.start)+'/'+goal:''),btn(p.quest?'Entregar':'Aceitar','quest',j))
 })
 }else if(i===6){
 if(!p.visiting)html+=row(p.house?'Residência em '+rooms[p.house]:'Casa particular','Baú, banco e descanso completo.',home?btn('Descansar','rest',0):p.house?btn('Entrar','visit',5):btn('Comprar · 120','house',0))
 html+='<button onclick="homeTab='+(home&&!p.visiting?0:2)+';panel(27)">'+(home&&!p.visiting?'Decorar e bairro':'Bairro')+'</button>'
 if(home){
 const items=state.estate.gallery
 html+='<hr><em>Galeria de '+state.estate.name+'</em>'
 if(!p.visiting)html+=row(p.publicHome?'Aberta para visitas':'Casa privada','Visitantes podem observar enquanto você estiver online.',btn(p.publicHome?'Fechar':'Abrir visitas','publicHome',0))
 for(let n=0;n<6;n++)html+='<button class="'+(stand===n?'on':'')+'" onclick="stand='+n+';city(6)">'+(items[n]?'◆ ':'◇ ')+(n+1)+'</button>'
 const piece=items[stand]
 const show=o=>'<span style="color:'+rules.palette[o.rank]+'">'+pieceName(o)+' +'+o.plus+'</span>'
 const desc=o=>rules.rarity[o.rank]+' · '+rules.affixes[o.affix]+' +'+o.roll+' · '+rules.sets[o.set]
 if(piece?.trophy==='farol-lantern')html+=row('Lanterna Azul do Farol','Troféu · coleção Luzes do Farol',p.visiting?'':btn('Guardar lanterna','display',stand,null))
 else if(piece)html+=row(show(piece),desc(piece),p.visiting?'':btn('Retirar','display',stand,null))
 else if(!p.visiting){
 html+='<p>Pedestal '+(stand+1)+' · Escolha uma peça livre. Ela sairá da mochila até ser retirada.</p>'
 for(const o of p.pack)if(!p.worn.includes(o.id))html+=row(show(o),desc(o),btn('Expor','display',stand,"'"+o.id+"'"))
 if(state.collection?.lantern&&!items.some(o=>o?.trophy==='farol-lantern'))html+=row('Lanterna Azul do Farol','Troféu da coleção · não ocupa mochila',btn('Expor lanterna','display',stand,"'farol-lantern'"))
 }else html+='<p>Pedestal vazio.</p>'
 html+=btn('Sair da casa','visit',3)
 }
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
 decorateHall()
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
const people=[[-112,-20,'Yara',1],[-29,-26,'Ivo',2],[65,-42,'Banco',3],[119,13,'Estábulo',4],[22,84,'Lia',5],[-92,74,'Imóveis',6]]
function townObjects(){
 if(p.room===5)return [...exhibits(),...homeObjects(),{x:0,y:80,paint(x,y){
 if(state.estate.garden){
  box(x-26,y-8,52,16,'#804425')
  for(let j=-20;j<=20;j+=10){box(x+j,y-6,3,9,'#62bf69');if(state.estate.garden<=state.now)box(x+j-1,y-8,5,5,gold)}
 }
 if(state.estate.hen){oval(x+37,y,7,5,'#fff9de');box(x+39,y-9,5,7,'white');box(x+39,y-11,4,3,'#df4936');box(x+44,y-7,3,2,gold)}
 },service:6},{x:-170,y:0,paint(x,y){
 box(x-25,y-25,50,42,'#613523');box(x-21,y-22,42,35,'#cb5651');box(x-18,y-22,36,9,'#fff2ce');if(!p.visiting)title(x,y-31,'Descansar',gold)
 },service:6},{x:171,y:0,paint(x,y){
 box(x-16,y-18,32,20,'#4b281e');box(x-15,y-17,30,8,'#d68c44');box(x-3,y-12,6,8,gold);if(!p.visiting)title(x,y-25,'Baú',gold)
 },service:3}]
 return [...people.map(([x,y,name,service],j)=>({x,y,service,paint(u,v){
 oval(u,v,14,4,'#10232d88')
 sprite({job:j,color:(j+p.room)%6,hair:j%5,skin:j%4,race:j%2},u,v,1.4)
 title(u,v-39,name,gold)
 }})),...neighborhood(),...[-50,99].map(x=>({x,y:118,paint:paintTree})),{x:-124,y:117,paint:lamp},{x:136,y:55,paint:lamp}]
}
function companions(a,x,y,t){
 if(a.pet>=0){
 let fox=a.pet===2,u=x-(rules.riding(a)?54:25),v=y+(fox?Math.sin(t/120)*2:-23+Math.sin(t/200)*4)
 let f=fox?'#f18237':'#bf99e5'
 oval(u,y,9,3,'#0a1e2388')
 oval(u,v-5,7,6,ink);oval(u,v-6,6,5,f)
 if(fox){oval(u-8,v-5,5,3,f);box(u-13,v-7,3,4,'white')}
 for(let j of [-1,1]){
 box(u+j*5-2,v-14,4,6,f);oval(u+j*3,v-7,2,2,'#ffe5a9');box(u+j*3,v-8,1,3,ink)
 }
 }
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

function decorateHall(){
 for(let i=-99;i<100;i+=6)for(let j of [-53,53])box(i,j,3,2,gold)
 for(let x of [-72,0,72])for(let n=24;n>0;n--)for(let sign of [-1,1]){
 const w=25-n
 box(x-w,sign*n,w*2,1,w<3||n<3?'#eab663':w<7?'#511b36':'#72243a')
 }
 for(let y of [-130,125])for(let x=-223;x<225;x+=14){
 box(x,y,13,6,'#4b2b29');box(x,y,13,1,'#bf8653')
 }
 for(let x of [-230,225])box(x,-130,6,260,'#533331')
 for(let i=0;i<600;i++)box(R(450)-225,R(260)-130,3+R(7),1,'#431c242d')
}
const artifacts=[
 ['      WW','     WGW','    WGW','   WGW','G WGW',' GGG',' GG G','B   G'],
 ['  GGGG',' GWWWWG','GWWCCWWG','GCCCCCCG','GGGCCGGG',' CBCCBC',' C C  C','G  GG  G'],
 ['GG    GG','WCG  GCW','CCCGGCCC','GCCCCCCG',' GCGGCG',' CCCCC C',' GCCCCG','  GGGG '],
 ['    WG','  WGCGWG','GCGCCGCG','GCCCCCCG',' GGGGCG','  CCCC','  GGGG'],
 [' CC  CC',' GC  GC',' CC  CC',' GC  GC',' CC  CC','GCC GCC','WWW WWW','GGG GGG'],
 ['   WW','  WCCG',' GCCCCG','  GCCG',' GG  GG',' G    G',' GG  GG','  GGGG']
]
function exhibits(){
 const list=[]
 for(let i=0;i<6;i++){
 const o=state.estate.gallery[i]
 list.push({x:(i%3-1)*95,y:i<3?-84:87,slot:i,service:6,paint(x,y){
 const lantern=o?.trophy==='farol-lantern'
 const tint=lantern?'#70d5ff':o?rules.palette[o.rank]:'#ac8956'
 oval(x,y,22,7,'#27142980')
 for(let j=0;j<15;j++){
 const r=j<4||j>11?16:12
 oval(x,y-j,r,5,j===3||j===12?gold:j===14?'#956540':'#302735')
 }
 for(const k of [-8,-4,4,8])box(x+k,y-10,2,8,'#685167')
 oval(x,y-15,15,5,'#edc27d');oval(x,y-15,13,4,'#422037')
 if(!o){title(x,y-20,'◇ '+(i+1),gold);return}
 const v=y-31+Math.round(Math.sin(state.now/390+i)*2)
 glow(x,v,28,tint+'ab')
 if(lantern){
  const pixels=['   DDD   ','   DLD   ','  DGCGD  ',' DCWCWCD ',' DCWWCCD ',' DCWCWCD ','  DGGGD  ','  GDDDG  '],pal={D:'#152239',L:'#9bd7d6',G:'#608296',C:'#42b9f3',W:'#d7f8ff'}
  pixels.forEach((line,j)=>[...line].forEach((cell,k)=>{if(pal[cell])box(x-13+k*3,v-16+j*3,3,3,pal[cell])}))
  title(x,v-23,'Lanterna Azul',tint);return
 }
 const pixels=artifacts[o.slot],palette={C:tint,W:'#fff9e0',G:'#f2bc5b',B:'#90543f'}
 for(const pad of [1,0])pixels.forEach((line,row)=>[...line].forEach((ch,k)=>{
 if(ch!==' ')box(x-12+k*3-pad,v-12+row*3-pad,3+2*pad,3+2*pad,pad?'#1a172d':palette[ch])
 }))
 for(let n=0;n<5;n++)box(x+Math.sin(i+n*7)*17,v+13-(state.now/65+n*11)%30,2,2,tint)
 title(x,v-18,rules.rarity[o.rank]+(o.plus?' +'+o.plus:''),tint)
 }})
 }
 for(let x=-217;x<220;x+=18)list.push({x,y:-132,service:6,paint(u,v){
 for(let j=0;j<17;j++){
 box(u+j-8,v-44+j*.5,1,45,'#403240')
 for(let k=0;k<5;k++)box(u+j-8,v-42+j*.5+k*9,1,7,(j+k*8)%16?'#604c50':'#302434')
 box(u+j-8,v-47+j*.5,1,4,'#a47449')
 box(u+j-8,v-7+j*.5,1,4,'#321824')
 }
 }})
 for(const x of [-198,-108,0,108,198])list.push({x,y:-127,service:6,paint(u,v){
 box(u-17,v-48,34,51,ink)
 for(let j=0;j<5;j++)for(let k=0;k<3;k++)box(u-16+k*11,v-47+j*10,10,9,['#544554','#493c4c','#685262'][(j+k)%3])
 box(u-18,v-51,36,5,'#cb9059');box(u-17,v-46,34,2,'#593125')
 if(!x||Math.abs(x)===198){
 box(u-9,v-44,18,35,'#8b273f');box(u-7,v-44,14,32,'#b33c47')
 for(let i=-6;i<=6;i++)box(u-6+Math.abs(i),v-28+i,13-2*Math.abs(i),1,gold)
 }else{
 glow(u,v-24,45,'#ffb74299');box(u-3,v-22,6,15,ink);oval(u,v-26,5,9,'#ff762c');oval(u,v-24,2,6,'#ffed82')
 }
 }})
 return list
}

function elementTip(k,s){
 if(!s.damage)return ''
 const type=rules.damageType(p,k,s),stats=rules.battleStats(p),racial=rules.raceCombat(p)
 const target=[...state.mobs,...state.players].find(o=>o.id===p.target)
 const detail=target?' · Defesa do alvo '+rules.mitigation(rules.defenses(target),type,stats.pen)+'%':''
 const pairs=rules.reactions.filter(([a,b])=>a===type||b===type).map(([a,b,name])=>rules.elementNames[a===type?b:a]+' → '+name)
 return '<div class="bond active"><strong style="color:'+rules.elementColors[type]+'">'+rules.elementNames[type]+'</strong> · Crítico '+stats.crit+'%'+(racial.crit?' ('+rules.raceInfo(p.race).name+' +'+racial.crit+' pp)':'')+(!type?' · Perfuração '+stats.pen+' pp':'')+detail+
 (k!==0&&k!==12?'<small>Combine em 4 s com outra classe · +30% PvE / +15% PvP<br>'+pairs.join('<br>')+'</small>':'')+'</div>'
}

let supplyRegion=-1,supplyPage=0
function browseSupply(region,page){
 supplyRegion=region
 supplyPage=page
 city(8)
 popup.scrollTop=0
}
function supplyList(town){
 const equipped=rules.sundries[p.relic]
 let html='<p>'+(equipped?'◆ '+equipped.name+' · '+equipped.text:'Uma relíquia ativa por vez')+'</p>'
 html+='<small>Caçadas do Atlas · Provisões compartilham 15 s de espera. '+(town?'Compre por região.':'Compre nas cidades.')+'</small><p><select style="max-width:100%" aria-label="Região" onchange="browseSupply(+this.value,0)"><option value="-1">Meus itens</option>'
 for(const z of rules.provinces)html+='<option value="'+z.i+'" '+(supplyRegion===z.i?'selected':'')+'>'+z.name+'</option>'
 html+='</select></p>'
 const list=rules.sundries.filter(r=>supplyRegion<0?p.supplies?.[r.id]:r.region===supplyRegion)
 if(!list.length)return html+'Escolha uma região para ver os 20 itens locais.'
 const last=Math.ceil(list.length/10)-1
 supplyPage=Math.min(last,supplyPage)
 if(supplyPage)html+='<button onclick="browseSupply(supplyRegion,supplyPage-1)">‹</button>'
 html+=' '+(supplyPage+1)+' / '+(last+1)+' '
 if(supplyPage<last)html+='<button onclick="browseSupply(supplyRegion,supplyPage+1)">›</button>'
 for(const r of list.slice(supplyPage*10,supplyPage*10+10)){
  const n=p.supplies?.[r.id]||0
  let buttons=n?btn(r.atk?(p.relic===r.id?'Remover':'Equipar'):r.contents?'Abrir':'Consumir','supplyUse',r.id):''
  if(town&&!(n&&r.atk))buttons+=btn('Comprar · '+(r.atk?rules.fate.price(p,r.price,state.now):rules.localPrice(rules.fate.price(p,r.price,state.now),state.cityTrade?.local?.pct)),'supplyBuy',r.id)
  html+=row(r.name+' × '+n,r.type+' · '+r.text,buttons)
 }
 return html
}
