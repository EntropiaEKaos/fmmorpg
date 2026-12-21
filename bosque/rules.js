globalThis.rules={
// classe, vida, mana, alcance, poder, habilidades
classes:[
['Guardião',175,70,54,27,'Talho','Impacto','Tornado','Bastião'],
['Arcanista',90,165,166,21,'Centelha','Meteoro','Supernova','Égide'],
['Patrulheiro',110,105,195,20,'Flecha','Perfuração','Chuva de aço','Camuflagem'],
['Assassino',105,90,66,34,'Estocada','Emboscada','Lâminas','Evasão'],
['Templário',150,115,69,23,'Martelo','Juízo','Luz sagrada','Benção'],
['Ocultista',100,145,141,22,'Maldição','Drenagem','Eclipse','Pacto']],
talents:[
 ['Fio de aço','Fortaleza','Disciplina'],
 ['Foco arcano','Pele de mana','Meditação'],
 ['Mira precisa','Casca de ferro','Fôlego'],
 ['Fio letal','Tenacidade','Reflexos'],
 ['Zelo','Vitalidade','Devoção'],
 ['Ruína','Pacto de sangue','Transe']],
 points:p=>p.level-1-p.talents.reduce((a,b)=>a+b,0),
 colors:['#da5340','#9871ff','#36c591','#4694ec','#efa93f','#e855a1'],
hair:['#483044','#ebad57','#e7e8fc','#ac473c','#233459'],
skin:['#ffd09f','#cb8758','#935541','#64404a'],
items:['Minério','Erva','Essência','Lingote','Tinta','Pedra lisa','Poção','Runa de fogo','Runa de gelo','Runa vital','Runa do vazio','Arma','Armadura','Amuleto','Runa do trovão','Runa solar','Núcleo ancestral','Lâmina da aurora','Manto abissal','Selo de âmbar','Resina de Âmbar','Estandarte de Âmbar'],
// produto, quantidade, ingredientes, nível de ofício
recipes:[[3,1,{0:2},1],[4,1,{1:2,2:1},1],[5,3,{0:1,2:1},1],[6,2,{1:2},1],[7,4,{4:1,5:1},1],[8,4,{4:1,5:1},1],[9,4,{1:2,5:1},1],[10,4,{4:2,5:1},2],[11,1,{3:2,2:3},2],[12,1,{3:3,1:2},2],[13,1,{3:2,4:2},3],[14,5,{4:2,5:2},3],[15,6,{4:3,5:2},4],[17,1,{3:3,16:2},3],[18,1,{4:3,16:2},3],[19,1,{5:4,16:2},3],[21,1,{20:3,4:1},1]],
runes:[7,8,9,10,14,15],
effects:['Explosão em área','Imobiliza por 2 s','Recupera 60 PV','Rouba vida','Dano alto em um alvo','Dano em área e cura'],
craftLevel:p=>1+Math.floor(p.crafts/5),
zone:p=>p.x>310,
stats(p){let [,hp,mp,range,atk]=this.classes[p.job];return {hp:hp+(p.bag[18]?40:0)+p.talents[1]*(p.job===0||p.job===4?15:10)+(!p.race?15:0)+p.bag[12]*10+p.level*5,mp:mp+(p.bag[19]?40:0)+p.race*20+p.bag[13]*10,range,atk:atk+(p.bag[17]?12:0)+p.talents[0]*(p.job===2||p.job===3?4:3)+p.level*2+p.bag[11]*3+Math.floor(Math.sqrt(p.hits/5))}}
}

// Shared by the authoritative simulation and the tooltip renderer.
rules.trades=['Ferreiro','Alquimista','Runista']
rules.tradeInfo=['+1 lingote por fundição','+2 poções por preparo','+1 carga por fabricação de runas']
rules.yield=(p,id,q)=>q+(p.trade===0&&id===3?1:p.trade===1&&id===6?2:p.trade===2&&rules.runes.includes(id)?1:0)
rules.gear={11:'+3 ataque por nível',12:'+10 PV por nível',13:'+10 PM por nível',17:'+12 ataque',18:'+40 PV',19:'+40 PM'}
rules.animals=['Corcel','Alce','Raposa','Coruja']
rules.buffs=[
 {name:'Gume afiado',gear:[11],keys:[0],power:10},
 {name:'Retaliação',gear:[11,12],keys:[1],power:20},
 {name:'Convergência',gear:[13],keys:[2],mana:5},
 {name:'Segunda pele',gear:[12],keys:[3],heal:15},
 {name:'Alvorada',gear:[17],keys:[1,5,9],power:25},
 {name:'Sangue antigo',gear:[18],keys:[3,7],heal:30},
 {name:'Inscrição real',gear:[19],keys:[5,6,8,9,10],power:15},
 {name:'Trindade',gear:[17,18,19],keys:[0,1,2],power:20},
 {name:'Têmpera',gear:[11],trade:0,keys:[1],power:10},
 {name:'Destilação',gear:[13],trade:1,keys:[4,7],heal:20},
 {name:'Glifo duplo',gear:[13],trade:2,keys:[5,6,8,9,10],power:10},
 {name:'Vínculo selvagem',gear:[11],pet:2,keys:[0],power:8},
 {name:'Olhar da noite',gear:[13],pet:3,keys:[1,2,3],mana:3},
 {name:'Quebra-gelo',gear:[11],combo:6,keys:[1],power:35}
]
// Room 5 is a private copy per player, even when two players view the same gallery.
rules.sameSpace=(p,a)=>{
 const room=p.room??0
 if(room!==(a.room??0)||(p.match??null)!==(a.match??null))return false
 return room!==5||p===a||p.id!=null&&p.id===a.id
}
rules.skillName=(p,k)=>k<4?rules.classes[p.job][k+5]:k===4?'Poção':rules.items[rules.runes[k-5]]
rules.bonus=(p,b,t)=>b.gear.every(i=>p.bag[i]>0)&&(b.trade==null||p.trade===b.trade)&&(b.pet==null||p.pet===b.pet)&&(b.combo==null||p.iceUntil>t)
rules.skill=(p,k,t)=>{
 const stats=rules.stats(p)
 let cost=[0,13,22,24][k]||0
 let base=Math.round(stats.atk*[1,2,1.45,0,0,1.7,1.3,0,1.6,3,2][k])
 if(k===1&&p.job===3)base+=18
 if(k===2&&p.job===1)base+=17
 let heal=k===3?(p.job===4?90:30):k===4?45:k===7?60:0
 let power=0
 for(const b of rules.buffs)if(b.keys.includes(k)&&rules.bonus(p,b,t)){
 power+=b.power||0;cost-=b.mana||0;heal+=b.heal||0
 }
 return {cost,base,damage:Math.round(base*(100+power)/100),heal,power,cd:[610,2100,3800,7500,3900,2800,3900,4100,3000,3500,3900][k]}
}
rules.shop=[[0,4],[1,4],[2,7],[6,10],[7,15],[8,15],[9,15]]
rules.quests=[['Limpeza das trilhas','kills',5,'Derrote 5 monstros'],['Cestos da feira','gathers',4,'Colete 4 vezes'],['Encomenda da guarda','crafts',5,'Fabrique 5 vezes']]

rules.animals.push('Lobo de geada','Draco de cinzas')
rules.stable=[
 [0,6,'+50% de velocidade · presente do nível 3'],[45,5.5,'+37,5% de velocidade e +2 PV/s em repouso'],
 [45,0,'Pet · +1 recurso por coleta'],[45,0,'Pet · +2 PM/s'],
 [180,6.5,'+62,5% de velocidade'],
 [300,7,'+75% de velocidade']
]
rules.mounts=Object.freeze([0,1,4,5])
rules.riding=p=>rules.mounts.includes(p.mount)&&(!p.room||p.room>=6&&p.room<=9)
rules.mountRanks=Object.freeze([0,800,2400,4800])
rules.mountProgress=(p,id)=>{
 const stored=p.mountDistance?.[id]
 const distance=Number.isFinite(stored)?Math.max(0,Math.min(rules.mountRanks.at(-1),stored)):0
 const rank=rules.mountRanks.findLastIndex(goal=>distance>=goal)+1
 return {distance,rank,bonus:4*(rank-1),next:rules.mountRanks[rank]??null}
}
rules.mountPassives=Object.freeze({
 0:['Galope de Estrada','Depois de 120 unidades cavalgadas sem parar no Bosque fora da fronteira, ganha +8% de velocidade-base da montaria até parar.'],
 1:['Repouso Silvestre','Regenera +2 PV por segundo enquanto montado e sem inimigos próximos, como antes.'],
 4:['Passo Boreal','Ganha +12% de velocidade-base da montaria na Tundra Azul.'],
 5:['Escamas de Cinza','Reduz em 25% o dano de proximidade de monstros nas quatro regiões de caça (não protege de golpes ou magia).']
})
rules.rideGoals=(p,i)=>{
 const level=n=>['Nível',p.level,n]
 switch(i){
 case 0:return [level(3)]
 case 1:return [level(5),['Contratos de Lia',p.completed||0,2]]
 case 4:return [level(8),['Lobos glaciais',p.book?.['Lobo glacial']||0,12]]
 case 5:return [level(12),['Mistérios resolvidos',Object.values(p.lore||{}).filter(s=>s===2).length,2],['Núcleos consumidos',p.bag[16]||0,2]]
 default:return []
 }
}

rules.inside=function(s,a){
 if(s.shape)return Math.hypot(a.x-s.u,a.y-s.v)<=s.radius
 const dx=s.u-s.x,dy=s.v-s.y
 const k=Math.max(0,Math.min(1,((a.x-s.x)*dx+(a.y-s.y)*dy)/(dx*dx+dy*dy)))
 return Math.hypot(a.x-s.x-k*dx,a.y-s.y-k*dy)<=s.radius
}

// Each crossing has a physical entrance at both ends. IDs are stable across reloads.
rules.routes=[]
function connectEldor(id,kind,from,x,y,to,u,v){
 rules.routes.push({id,kind,from,x,y,to,u,v},{id:id+'-back',kind,from:to,x:u,y:v,to:from,u:x,v:y})
}
connectEldor('cedro','gate',0,-113,5,3,-191,73)
connectEldor('porto','gate',0,152,4,4,-192,73)
connectEldor('estrada','gate',3,181,73,4,-182,-41)
connectEldor('farol','cave',0,-914,-88,11,-194,1)
connectEldor('pedreira','cave',3,-187,-36,11,-180,104)
connectEldor('quartzo','cave',11,201,-94,12,-194,0)
connectEldor('violeta','cave',12,201,-94,13,-194,0)
connectEldor('mar','boat',4,194,-42,6,-198,0)
connectEldor('balsa','boat',4,189,73,8,-198,0)
connectEldor('areia','gate',6,191,-95,7,-199,0)
connectEldor('gelo','gate',7,191,-95,8,193,-95)
connectEldor('brejo','gate',8,191,104,9,-198,0)
rules.regional=['Mariposa de jade','Escaravelho de âmbar','Corvo boreal','Vespa do brejo','Besouro de magma','Morcego de cristal','Mariposa espectral','Escaravelho solar']
rules.signature=job=>{
 // Name, area type, element, mana, cast cooldown, impact delay, radius, range, attack percentage.
 const row=[
 ['Ruptura de escudo',0,0,16,5200,420,23,143,195],
 ['Solfatara',1,1,28,7600,1150,68,180,258],
 ['Flecha polar',0,2,18,4900,270,11,250,195],
 ['Punhal do eclipse',0,4,14,4100,200,10,148,220],
 ['Aurora radiante',1,5,23,6000,720,62,160,190],
 ['Poço do ocaso',1,4,26,6300,880,73,152,194],
 ['Estilhaço sepulcral',0,4,19,5500,510,27,185,215],
 ['Fenda elétrica',0,3,22,5100,310,17,232,215],
 ['Inverno verde',1,2,23,6100,740,72,165,189],
 ['Fissura de lava',0,1,17,4700,350,29,142,210],
 ['Canhão de indução',0,3,20,5600,440,16,260,223],
 ['Eclipse das luas',1,4,24,6800,900,79,180,205]
 ][job]
 if(!row)return
 const [name,shape,element,cost,cd,delay,radius,reach,power]=row
 return {name,shape,element,cost,cd,delay,radius,reach,power,id:'class-'+job,signature:true,color:rules.elementColors[element]}
}

// The west is continuous with the forest. The isolated valley requires a faction.
rules.inWar=p=>!p.room&&p.x< -7300
rules.camps=[[-9300,-850],[-7820,-1530],[-7820,-170]]
rules.keeps=[[-8640,-1200],[-8640,-500],[-8180,-850]]
rules.factionColors=['#ffbc57','#56edbe','#ff6280']
rules.provinces=[
 ['Pomar da Alvorada','Raposa solar','#435f36','#838849','#ffc660'],
 ['Bosque das Safiras','Cervo celeste','#154953','#277074','#65f6fd'],
 ['Ruínas de Vitra','Autômato de cobre','#66422f','#976549','#ffc780'],
 ['Charco das Almas','Lume errante','#164545','#36705b','#8affb5'],
 ['Vale das Orquídeas','Louva-a-deus real','#492e57','#814c7c','#ff9ccc'],
 ['Fiorde de Nacre','Urso de pérola','#365676','#57899a','#c3fbff'],
 ['Dunas de Mirra','Escorpião de vidro','#835238','#c18c50','#ffe193'],
 ['Templo da Chuva','Serpente índigo','#28375a','#40578a','#79caff'],
 ['Mata do Eclipse','Pantera lunar','#262845','#504073','#bd91ff'],
 ['Fornalha de Bronze','Salamandra ígnea','#492e33','#7d3930','#ff8844'],
 ['Jardins Suspensos','Vespa de jade','#1a5041','#438263','#ace788'],
 ['Tundra das Estrelas','Lince de neve','#364664','#68749a','#caaaff'],
 ['Pântano Carmesim','Sapo de sangue','#4d2339','#832f47','#ff7582'],
 ['Minas do Zênite','Golem de cristal','#22445b','#306383','#85f5f5'],
 ['Selva dos Sinos','Javali de âmbar','#3c542d','#667a3d','#ffee84'],
 ['Deserto de Ossos','Verme de marfim','#644739','#987661','#ffdebd'],
 ['Abismo de Coral','Quimera coralina','#243357','#375381','#ff7bb5'],
 ['Pinhal de Prata','Lobo de aço','#324350','#516775','#c6edff'],
 ['Coroa das Cinzas','Draco do ocaso','#3f2632','#702c38','#ff6045'],
 ['Monte do Relâmpago','Grifo elétrico','#2a2d53','#43457a','#97afff'],
 ['Catedral Submersa','Sentinela das marés','#123748','#1c6279','#53fbd5'],
 ['Necrópole de Sal','Cavaleiro vazio','#39344e','#665379','#d7baff'],
 ['Véu das Auroras','Fênix boreal','#193c51','#285875','#57ffb3'],
 ['Trono do Crepúsculo','Devorador de sóis','#332242','#592654','#ff9c69']
].map(([name,beast,base,light,accent],i)=>({
 name,beast,base,light,accent,i,x:-1560-1000*Math.floor(i/4),y:460-900*(i%4),tier:1+Math.floor(i/6)
}))
rules.province=(x,y)=>x< -1060&&x>=-7060&&y<910&&y>=-2690?
 rules.provinces[Math.floor((-1060-x)/1000)*4+Math.min(3,Math.floor((910-y)/900))]:null
