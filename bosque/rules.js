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
items:['Minério','Erva','Essência','Lingote','Tinta','Pedra lisa','Poção','Runa de fogo','Runa de gelo','Runa vital','Runa do vazio','Arma','Armadura','Amuleto','Runa do trovão','Runa solar','Núcleo ancestral','Lâmina da aurora','Manto abissal','Selo de âmbar'],
// produto, quantidade, ingredientes, nível de ofício
recipes:[[3,1,{0:2},1],[4,1,{1:2,2:1},1],[5,3,{0:1,2:1},1],[6,2,{1:2},1],[7,4,{4:1,5:1},1],[8,4,{4:1,5:1},1],[9,4,{1:2,5:1},1],[10,4,{4:2,5:1},2],[11,1,{3:2,2:3},2],[12,1,{3:3,1:2},2],[13,1,{3:2,4:2},3],[14,5,{4:2,5:2},3],[15,6,{4:3,5:2},4],[17,1,{3:3,16:2},3],[18,1,{4:3,16:2},3],[19,1,{5:4,16:2},3]],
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
rules.riding=p=>p.mount>=0&&(!p.room||p.room>=6&&p.room<=9)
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
