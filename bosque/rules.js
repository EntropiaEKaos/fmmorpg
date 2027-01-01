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
 points:p=>Math.max(0,p.level-1-p.talents.reduce((a,b)=>a+b,0)),
 colors:['#da5340','#9871ff','#36c591','#4694ec','#efa93f','#e855a1'],
hair:['#483044','#ebad57','#e7e8fc','#ac473c','#233459'],
skin:['#ffd09f','#cb8758','#935541','#64404a'],
// Índices 0 e 1 são persistidos no mundo desde a primeira versão. Os novos
// povos têm bônus fixos (não multiplicadores), sem alterar velocidade ou colisão.
races:[
 {name:'Humano',hp:15,mp:0,trait:'Vigor natural · +15 vida',armor:3,color:'#d7a470'},
 {name:'Elfo',hp:0,mp:20,trait:'Afinidade arcana · +20 mana',cast:4,color:'#76d6ac'},
 {name:'Goblin',hp:10,mp:8,trait:'Astúcia das cavernas · +10 vida, +8 mana',crit:3,color:'#86c54f',skin:['#a6d86b','#77b851','#477b43','#829552'],hair:['#35412b','#cf9b44','#c7d9a6','#ac593a','#273f3a']},
 {name:'Fantasma',hp:-5,mp:25,trait:'Essência etérea · −5 vida, +25 mana',ward:3,color:'#83e9f7',skin:['#b5f5f4','#91b7ff','#d3baff','#99e8c8'],hair:['#537ca8','#c9f7ff','#f2dcff','#8dcabf','#465ba5']},
 {name:'Zumbi',hp:16,mp:-10,armor:3,rest:1,trait:'Carne persistente',armorName:'Carne endurecida',color:'#9ba482',jobs:[0,3,5,6,9],skin:['#b6b89b','#969e75','#727f72','#58695b'],hair:['#514b3e','#a39d83','#c9c9be','#694e49','#424943']},
 {name:'Gnomo',hp:-5,mp:12,cast:2,crit:2,trait:'Engenho preciso',castName:'Mente engenhosa',critName:'Precisão engenhosa',color:'#f1a65d',jobs:[10,1,11,2,12,13],skin:['#ffd3a6','#e5a66c','#bc815e','#875742'],hair:['#784433','#ffbc64','#e1e6f1','#ba5142','#56375f']},
 {name:'Caminhante do Vácuo',hp:-10,mp:16,ward:4,cast:2,trait:'Eco do vácuo',wardName:'Pele do vácuo',castName:'Sintonia do vácuo',color:'#b18aff',jobs:[1,5,6,7,12,14],skin:['#7774ad','#4c557e','#9765a5','#5c677b'],hair:['#29233f','#8882c8','#d9c6fb','#6a4896','#3f526d']}
],
raceInfo(i){return this.races[i]||this.races[0]},
// Compatibilidade é validada pelo servidor e usada pelo seletor. IDs antigos permanecem livres.
raceAllows(race,job){return Number.isInteger(race)&&Number.isInteger(job)&&!!this.races[race]&&!!this.classes[job]&&(!this.races[race].jobs||this.races[race].jobs.includes(job))},
raceJobs(race){return this.classes.map((_,i)=>i).filter(i=>this.raceAllows(race,i))},
raceRest(p){return Number.isInteger(p.race)?this.races[p.race]?.rest||0:0},
// Só IDs válidos recebem passivas. Monstros e entidades sem povo não são humanos.
raceCombat(p){const r=Number.isInteger(p.race)?this.races[p.race]:null;return {armor:r?.armor||0,cast:r?.cast||0,crit:r?.crit||0,ward:r?.ward||0}},
raceBenefits(i){
 const r=this.raceInfo(i),sign=n=>n>0?'+'+n:String(n).replace('-','−'),rows=[]
 if(r.hp)rows.push({name:'Vida máxima',value:sign(r.hp)+' PV',detail:'Valor fixo desde o nível 1, somado à vida da classe.'})
 if(r.mp)rows.push({name:'Mana máxima',value:sign(r.mp)+' PM',detail:'Valor fixo desde o nível 1, somado à mana da classe.'})
 if(r.armor)rows.push({name:r.armorName||'Tenacidade',value:'+'+r.armor+' pp armadura',detail:'Reduz em '+r.armor+' pontos percentuais o dano físico antes da perfuração. PvE e PvP.'})
 if(r.cast)rows.push({name:r.castName||'Sintonia arcana',value:'−'+r.cast+'% conjuração',detail:'Multiplica por '+(1-r.cast/100).toFixed(2).replace('.',',')+' o tempo após Agilidade e Domínio. Habilidades instantâneas e recarga não mudam. PvE e PvP.'})
 if(r.crit)rows.push({name:r.critName||'Golpe oportunista',value:'+'+r.crit+' pp crítico',detail:'Soma '+r.crit+' pontos percentuais à chance de crítico dos golpes que podem critar (+50% dano em PvE e +25% em PvP).'})
 if(r.ward)rows.push({name:r.wardName||'Resistência espectral',value:'+'+r.ward+' pp Égide',detail:'Reduz em '+r.ward+' pontos percentuais o dano elemental sujeito à Égide; não reduz dano físico nem concede imunidade. PvE e PvP.'})
 if(r.rest)rows.push({name:'Regeneração morta-viva',value:'+'+r.rest+' PV/s em repouso',detail:'Soma '+r.rest+' PV por segundo quando nenhuma criatura causa dano de contato. Não ressuscita nem cura acima da vida máxima. PvE e PvP.'})
 return rows
},

items:['Minério','Erva','Essência','Lingote','Tinta','Pedra lisa','Poção','Runa de fogo','Runa de gelo','Runa vital','Runa do vazio','Arma','Armadura','Amuleto','Runa do trovão','Runa solar','Núcleo ancestral','Lâmina da aurora','Manto abissal','Selo de âmbar','Resina de Âmbar','Estandarte de Âmbar'],
// produto, quantidade, ingredientes, nível de ofício
recipes:[[3,1,{0:2},1],[4,1,{1:2,2:1},1],[5,3,{0:1,2:1},1],[6,2,{1:2},1],[7,4,{4:1,5:1},1],[8,4,{4:1,5:1},1],[9,4,{1:2,5:1},1],[10,4,{4:2,5:1},2],[11,1,{3:2,2:3},2],[12,1,{3:3,1:2},2],[13,1,{3:2,4:2},3],[14,5,{4:2,5:2},3],[15,6,{4:3,5:2},4],[17,1,{3:3,16:2},3],[18,1,{4:3,16:2},3],[19,1,{5:4,16:2},3],[21,1,{20:3,4:1},1]],
runes:[7,8,9,10,14,15],
effects:['Explosão em área','Imobiliza por 2 s','Recupera 60 PV','Rouba vida','Dano alto em um alvo','Dano em área e cura'],
craftLevel:p=>1+Math.floor(p.crafts/5),
zone:p=>p.x>310,
stats(p){let [,hp,mp,range,atk]=this.classes[p.job];const race=this.raceInfo(p.race);return {hp:hp+(p.bag[18]?40:0)+p.talents[1]*(p.job===0||p.job===4?15:10)+race.hp+p.bag[12]*10+p.level*5,mp:mp+(p.bag[19]?40:0)+race.mp+p.bag[13]*10,range,atk:atk+(p.bag[17]?12:0)+p.talents[0]*(p.job===2||p.job===3?4:3)+p.level*2+p.bag[11]*3+Math.floor(Math.sqrt(p.hits/5))}}
}

// O nível do herói não tem teto de jogo; XP de cada nível segue uma curva suave.
rules.progression=Object.freeze({
 need:level=>100*level+2*Math.max(0,level-10)**2+3*Math.max(0,level-60)**2,
 rank:level=>Math.max(0,Math.floor((level-60)/10)),
 gain(p,xp){
  if(!Number.isFinite(xp)||xp<=0)return 0
  p.xp+=xp
  const from=p.level
  while(p.xp>=rules.progression.need(p.level)){
   p.xp-=rules.progression.need(p.level);p.level++
  }
  return p.level-from
 }
})
rules.adminTuning={xpRate:100,respawnRate:100,monsterDamage:120,manaRest:3,lifeRest:2,deathXP:5}
// Caça old-school: pressão de combate e perda de XP só no PvE aberto.
rules.challenge=Object.freeze({
 open(p){const room=p.room||0;return !p.match&&!p.rowing&&!rules.villageAt?.(p)&&!(rules.evolution?.pvp?.(p)??rules.zone(p))&&(!room||room>=6&&room<=9||room>=11&&room<=13||rules.inRealm?.(room))},
 hard:p=>p.level>=5&&rules.challenge.open(p),
 damage:(p,n)=>rules.challenge.hard(p)&&n>0?Math.ceil(n*rules.adminTuning.monsterDamage/100):n,
 mana:p=>rules.challenge.hard(p)?rules.adminTuning.manaRest:5,
 life:p=>rules.challenge.hard(p)?rules.adminTuning.lifeRest:4,
 lose(p){
  if(p.level<10||!rules.challenge.open(p)||!Number.isFinite(p.xp))return 0
  let left=Math.ceil(rules.progression.need(p.level)*rules.adminTuning.deathXP/100),lost=0
  while(left>0){
   const take=Math.min(left,p.xp);p.xp-=take;left-=take;lost+=take
   if(!left||p.level<=10)break
   p.level--;p.xp=rules.progression.need(p.level)
  }
  return lost
 }
})
// Tempos de reposição das criaturas do mundo, em ms; instâncias, chefes de evento,
// invocações e configurações explícitas não passam por este relógio.
rules.respawn=Object.freeze({
 get ordinary(){return 300*rules.adminTuning.respawnRate},get elite(){return 600*rules.adminTuning.respawnRate},
 get regional(){return 600*rules.adminTuning.respawnRate},get regionalElite(){return 1200*rules.adminTuning.respawnRate},get legacyDungeon(){return 1800*rules.adminTuning.respawnRate},
 get sea(){return 750*rules.adminTuning.respawnRate},get colossus(){return 3000*rules.adminTuning.respawnRate},get wild(){return 600*rules.adminTuning.respawnRate},get wildRemote(){return 750*rules.adminTuning.respawnRate},get hunt(){return 900*rules.adminTuning.respawnRate},get tamed(){return 1200*rules.adminTuning.respawnRate},
 get bossWorld(){return Math.round(240*rules.adminTuning.respawnRate/100)},get bossRoom(){return Math.round(120*rules.adminTuning.respawnRate/100)},
 base:m=>m.elite?rules.respawn.elite:rules.respawn.ordinary,
 region:m=>m.room>=11?rules.respawn.legacyDungeon:m.elite?rules.respawn.regionalElite:rules.respawn.regional,
 boss:m=>m.room?rules.respawn.bossRoom:rules.respawn.bossWorld
})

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
rules.localPrice=(base,pct=0)=>Math.max(1,Math.round(base*(100+Math.max(-20,Math.min(20,Number(pct)||0)))/100))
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
rules.riding=p=>rules.mounts.includes(p.mount)&&(!p.room||p.room>=6&&p.room<=9||rules.isCapital(p.room))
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
 ['Eclipse das luas',1,4,24,6800,900,79,180,205],
 ['Lâmina do Horizonte',0,3,20,5200,280,19,185,210],
 ['Punho dos Sete Ventos',0,0,19,5300,320,26,125,212],
 ['Estrela do Exorcista',0,5,22,6100,440,20,235,215]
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

// Keep the original indexes stable for saves, waypoints and travel requests.
const borealLands=[
 ['Baía das Lanternas','Lontra de âmbar','#105565','#319398','#ffcf74'],
 ['Ilhas do Albatroz','Albatroz azul','#23456a','#4793ac','#cdfbff'],
 ['Cânion dos Titãs','Carneiro de ferro','#773b2b','#bc7042','#ffbd64'],
 ['Mar de Vidro','Basilisco de sílica','#956437','#d59f5c','#ffffbb'],
 ['Mangue dos Sussurros','Jacaré musgoso','#18443b','#40826b','#c4fa75'],
 ['Jardim dos Gigantes','Besouro de pétala','#374952','#897ba1','#ff95ca'],
 ['Vila das Forjas','Sentinela de latão','#483434','#965344','#ff9964'],
 ['Caldeira do Dragão','Serpe do magma','#43202b','#8b342d','#ff663a'],
 ['Bosque dos Esporos','Micélio errante','#332959','#764d93','#e9a7ff'],
 ['Ossário Esquecido','Gárgula de sal','#3a354b','#767187','#e0d5ff'],
 ['Glaciar da Meia-Noite','Mamute de safira','#224164','#6fa7c6','#a6ffff'],
 ['Observatório Polar','Dragão de aurora','#172847','#396399','#6effcc']
]
borealLands.forEach(([name,beast,base,light,accent],j)=>rules.provinces.push({
 name,beast,base,light,accent,i:24+j,x:-1560-Math.floor(j/2)*1000,y:-3140-j%2*900,tier:3+Math.floor(j/4)
}))
rules.biomes=['Pradaria','Cristal','Ruínas','Mangue','Selva','Glaciar','Deserto','Vulcão','Litoral','Cogumelos','Montanha','Aurora']
// Stable order and positions; only the material at each of the six spots varies.
rules.gatherNames=['Minério','Erva','Peixe','Madeira']
const biomeGather=[
 [0,1,0,3,1,3], // Pradaria
 [0,1,0,0,1,0], // Cristal
 [0,1,0,3,1,0], // Ruínas
 [0,1,2,3,1,2], // Mangue
 [0,1,3,1,3,1], // Selva
 [0,1,2,0,2,0], // Glaciar
 [0,1,0,0,1,0], // Deserto
 [0,1,0,0,1,0], // Vulcão
 [0,1,2,3,2,2], // Litoral
 [0,1,3,1,3,1], // Cogumelos
 [0,1,0,3,0,3], // Montanha
 [0,1,2,0,1,2]  // Aurora
]
rules.atlasGathering=z=>biomeGather[z.biome]
const fauna=[
 [0,0,'Lebre dourada','Melro do orvalho','Íris, a colhedora'],
 [1,1,'Vespa prismática','Golem de safira','Azel, o lapidador'],
 [2,2,'Chacal de cobre','Corvo de bronze','O relojoeiro'],
 [3,3,'Enguia das almas','Aranha do junco','A bruxa da turfa'],
 [4,4,'Gato das orquídeas','Cobra violeta','Rainha das pétalas'],
 [5,0,'Foca de gelo','Gaivota de nácar','O quebra-gelo'],
 [6,5,'Serpente dourada','Abutre das dunas','Sahir, o escaldante'],
 [2,6,'Rã da chuva','Vigia índigo','Iara dos trovões'],
 [9,0,'Esporo noturno','Mariposa lunar','Umbra, a devoradora'],
 [7,6,'Cão de bronze','Escorpião da forja','O fundidor'],
 [4,4,'Lagarto de jade','Cervo florido','Dama das raízes'],
 [5,0,'Arminho boreal','Coruja estelar','Koru, o silencioso'],
 [3,5,'Víbora de sangue','Mosquito rubro','A viúva escarlate'],
 [1,2,'Morcego do zênite','Aranha de quartzo','Broca profunda'],
 [4,0,'Macaco sineiro','Papagaio de âmbar','O badalo vivo'],
 [6,6,'Hiena de marfim','Escaravelho de osso','Rei da carcaça'],
 [8,4,'Caranguejo coral','Arraia de névoa','Dama dos recifes'],
 [10,0,'Alce de prata','Falcão do pinhal','O alfa de ferro'],
 [7,4,'Gato de fuligem','Salamandra do ocaso','Garra de cinza'],
 [10,4,'Bode elétrico','Golem do trovão','Tor, o fulminante'],
 [8,2,'Serpente da maré','Medusa do sino','O bispo afogado'],
 [2,2,'Cão de sal','Espectro das urnas','Regente do vazio'],
 [11,4,'Raposa das luzes','Serpe do véu','O primeiro clarão'],
 [9,3,'Morcego solar','Aracnídeo do poente','O último monarca'],
 [8,0,'Siri da lanterna','Garça de âmbar','Capitã da baía'],
 [8,4,'Tartaruga de espuma','Raia azul','O almirante alado'],
 [10,1,'Águia ferrugem','Colosso de basalto','O titã partido'],
 [6,6,'Escorpião de sílica','Chacal espelhado','O prisma vivo'],
 [3,6,'Sapo sussurrante','Mosca do lodo','Avô do mangue'],
 [4,5,'Corça gigante','Borboleta imperial','A jardineira'],
 [2,2,'Rato de latão','Faísca da bigorna','Mestre do fole'],
 [7,6,'Besouro de lava','Grifo de carvão','A garganta ardente'],
 [9,3,'Lesma de esporos','Aranha fúngica','O enxame branco'],
 [2,4,'Guardião de ossos','Cobra da cripta','A voz das tumbas'],
 [5,0,'Leopardo do gelo','Morcego de geada','O marfim eterno'],
 [11,4,'Sentinela polar','Lobo das constelações','A estrela caída']
]
rules.provinces.forEach((z,i)=>{
 const [b,form,a,c,boss]=fauna[i]
 z.biome=b;z.species=[z.beast,a,c,boss]
 z.forms=[form,...[[0,4],[4,2],[0,4],[6,5],[0,6],[0,4],[6,4],[0,5],[5,4],[3,4],[1,4],[0,6]][b],(form+2)%7]
 z.affinity=[5,3,0,4,5,2,1,1,2,4,3,3][b]
})
rules.province=(x,y)=>{
 if(x>=-1060||x<=-7060||y>=910||y<=-4490)return null
 const [u,v]=rules.worldCell(x,y)
 const col=Math.floor(u),row=Math.floor(v)
 return rules.provinces[row<4?col*4+row:24+col*2+row-4]
}
// Two reversible shears make roads and edges continuous across adjacent areas.
const bendX=v=>.13*Math.sin(Math.PI*v)*Math.cos(2.7*v)
const bendY=u=>.11*Math.sin(Math.PI*u)*Math.cos(3.6*u)
const unbend=(x,k)=>x<.25+k?x/(1+4*k):x>5.75+k?6-(6-x)/(1-4*k):x-k
rules.worldCell=(x,y)=>{
 const a=(-1060-x)/1000,b=(910-y)/900
 const u=unbend(a,bendX(b))
 return [u,unbend(b,bendY(u))]
}
rules.worldPoint=(u,v)=>{
 const b=v+bendY(u)*Math.min(1,v*4,(6-v)*4)
 const a=u+bendX(b)*Math.min(1,u*4,(6-u)*4)
 return [-1060-a*1000,910-b*900]
}
// Survey monuments stay inside their home region and away from the portal.
for(const z of rules.provinces){
 const angle=z.i*2.39996+.4
 z.monument={
  name:['Pedra do Sol','Prisma Antigo','Arco Perdido','Totem da Bruma','Árvore-Mãe','Pilar de Gelo','Obelisco','Altar de Cinzas','Farol','Coroa Fúngica','Mirante','Astrolábio'][z.biome],
  x:z.x+Math.round(316*Math.cos(angle)),y:z.y+Math.round(276*Math.sin(angle))
 }
}

// Public city rooms follow the two raid rooms. District IDs match city services.
rules.isCapital=room=>Number.isInteger(room)&&room>=17&&room<17+rules.capitals.length
// Lugares com todos os serviços da cidade.
rules.isTown=room=>room===3||room===4||rules.isCapital(room)
rules.capitals=[
 {room:17,name:'Aurévia',theme:'Capital do Sol · canais e comércio',square:'Praça do Sol',
  districts:['Bairro dos Ourives','Mercado das Especiarias','Tesouro Real','Prado dos Grifos','Bastião da Guarda','Vila das Pontes'],
  sites:[[-420,-255],[0,-300],[420,-255],[-420,255],[0,300],[420,255]]},
 {room:18,name:'Lunargenta',theme:'Capital da Lua · magia e jardins',square:'Praça da Lua',
  districts:['Academia de Vidro','Feira das Estrelas','Cofre de Nacre','Jardim dos Cervos','Ordem do Eclipse','Terraços da Névoa'],
  sites:[[0,-330],[395,-210],[430,165],[-390,190],[-390,-210],[0,320]]}
]
rules.capital=room=>rules.capitals[room-17]
connectEldor('sol','gate',3,20,-106,17,-560,0)
connectEldor('lua','boat',4,30,-103,18,-560,0)
connectEldor('duas-coroas','boat',17,560,0,18,560,0)
connectEldor('pomar-real','gate',17,-210,385,0,-1560,460)
connectEldor('safira-real','gate',18,210,385,0,-1560,-440)

// Stable IDs: province index and position in its 20-entry collection.
rules.regionGoods=({i,name:origin})=>{
 const x=i%6,y=Math.floor(i/6)%6
 const list=[]
 function add(label,type,price,text,data){
  list.push({id:i*20+list.length,region:i,name:label+' · '+origin,type,price,text,...data})
 }
 ;['Broche da Vigília','Bússola de Jade','Medalhão do Vento','Ídolo de Âmbar','Sinete de Ferro','Dente do Predador'].forEach((label,j)=>{
  const atk=j+1,hp=18-3*j+2*x,mp=4+3*y+j
  add(label,'Relíquia',90+hp+mp+atk*5,'+'+atk+' ataque · +'+hp+' PV · +'+mp+' mana',{atk,hp,mp})
 })
 ;['Chá de Lótus','Suco de Amora','Pão de Mel','Torta de Pêssego','Caldo de Raízes','Ensopado de Caça'].forEach((label,j)=>{
  const hp=6+10*j+x,mp=55-10*j+y
  add(label,'Provisão',12+x+y,'Recupera '+hp+' PV e '+mp+' mana',{hp,mp})
 })
 ;['Caixa do Mineiro','Cesto da Herbalista','Estojo do Alquimista','Carga do Ferreiro','Maleta do Escriba','Saco do Lapidador','Aljava de Brasas','Aljava de Geada'].forEach((label,j)=>{
  const k=[0,1,2,3,4,5,7,8][j],contents=[[k,x+1],[j===0?2:0,y+1],[6,1+j]]
  const price=contents.reduce((total,[id,n])=>total+n*[4,4,7,13,12,9,10,15,15][id],0)
  add(label,'Kit',price,contents.map(([id,n])=>n+' × '+rules.items[id]).join(' · '),{contents})
 })
 return list
}
rules.sundries=rules.provinces.flatMap(rules.regionGoods)
const statsWithoutRelic=rules.stats
rules.stats=function(p){
 const s=statsWithoutRelic.call(this,p),r=rules.sundries[p.relic]
 if(r?.atk){s.hp+=r.hp;s.mp+=r.mp;s.atk+=r.atk}
 return s
}
rules.awardSupply=(p,id)=>{
 const bag=p.supplies??={}
 bag[id]=(bag[id]||0)+1
}

// Coordinates are ground footprints. Roofs may overlap a walker behind a house.
for(const cap of rules.capitals){
 const exits=rules.routes.filter(r=>r.from===cap.room).map(r=>[r.x,r.y])
 cap.avenues=[...cap.sites,...exits].map(point=>[0,0,...point])
 cap.sites.forEach((point,i)=>cap.avenues.push([...point,...cap.sites[(i+1)%6]]))
 cap.houses=[]
 for(let i=0;i<10;i++){
  const x=-540+120*i
  for(const y of [-420,410]){
   if(Math.abs(x)<100||cap.sites.some(([a,b])=>Math.hypot(a-x,b-y)<130))continue
   if(exits.some(([a,b])=>Math.hypot(a-x,b-y)<80))continue
   cap.houses.push([x,y,i])
  }
 }
 const blocks=[[-85,-120,78,24],[-153,0,35,15],[153,0,35,15]]
 for(const [x,y] of cap.houses)blocks.push([x,y-12,41,19])
 for(const [i,[x,y]] of cap.sites.entries()){
  blocks.push([x-67,y-74,41,19])
  if(i===1)for(const d of [-1,1])blocks.push([x+d*85,y-5,39,16])
  if(i===3)blocks.push([x+75,y-30,36,12])
 }
 if(cap.room===17)for(const d of [-1,1])for(const j of [-1,1])blocks.push([169*d,106*j-5,39,16])
 cap.open=(x,y)=>{
  if(Math.abs(x)>=620||Math.abs(y)>=440)return false
  if(blocks.some(([a,b,w,h])=>Math.abs(x-a)<=w&&Math.abs(y-b)<=h))return false
  const water=cap.room===17?
   Math.abs(Math.abs(x)-245)<39&&![0,150,315].some(b=>Math.abs(Math.abs(y)-b)<=24):
   (Math.abs(x)-215)**2+(Math.abs(y)-206)**2<135**2
  if(!water)return true
  return cap.avenues.some(([a,b,u,v])=>{
   const dx=u-a,dy=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
   return (x-a-dx*t)**2+(y-b-dy*t)**2<=14**2
  })
 }
}
