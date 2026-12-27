// Arquipélago Corsário: dados e geometria compartilhados entre servidor e navegador.
// Carregue depois de lands.js. Servidor: isles.mjs e expeditions.mjs. Arte: isles-art.js e isles-draw.js.
{
const ROOM=30,DECK=31,EXPEDITION=2_000_000,FAR=3_000_000,HIGH=4_000_000
// nome | x | y | rx | ry | grau | elemento | escuro | claro | brilho | chão | objetos | clima | nativos | colosso
const islands=`
Baía dos Corsários|0|0|350|265|0|0|#7a6238|#b8965a|#ffd27a|duna|palma,barril,bandeira|pena||
Praia do Naufrágio|660|-170|270|205|3|2|#b08c5c|#e0c088|#8ff0f0|duna|palma,barco,mastro|pena|saqueador,canhonete|
Selva do Papagaio|1200|50|335|275|4|0|#1f4a30|#3f7a40|#a8f07a|folhas|palma,carvalho,totem|borboleta|macaco,javali|tambu
Mangue da Bruxa|1010|640|295|225|4|4|#24382c|#48603c|#b0f07a|lodo|salgueiro,junco,caveira|nevoa|mascara,crocodilo|
Ilha da Caveira|-720|-220|280|220|4|4|#4a4450|#746c70|#c8a0ff|osso|caveira,costela,lapide|nevoa|ossudo,espectro|
Vulcão Adormecido|-1260|-50|325|265|5|1|#3c2224|#643430|#ff8a3c|cinza|vulcao,rocha,palma|brasa|casco,mergulhador|ignar
Ruínas de Atlan|270|810|300|215|5|2|#24505c|#4a8088|#7af0e0|laje|coluna,arco,estatua|bolha|tritao,lanterna|atlan
Recife das Sereias|-340|920|280|195|5|5|#7a4a6c|#b87a94|#ffc0f0|coral|coral,concha,perola|bolha|sereia,cavaleiro|
Cemitério de Galeões|120|-830|305|205|5|4|#2c4048|#4c666c|#9affea|tabua|barco,mastro,ancora|chuva|arpoador,tubarao|
Ilha do Tesouro|-930|440|250|195|4|5|#b8904c|#e8c888|#ffe07a|duna|palma,palma,barril|pena|bau,artilheiro|
Fortaleza da Coroa|-740|-890|280|215|5|0|#5a6068|#8a9098|#ffd86a|laje|bandeira,torre,barril|poeira|fuzileiro,oficial|
Olho da Tormenta|910|-840|270|215|6|3|#28344c|#465a7a|#fff07a|escama|parraios,rocha,ancora|raio|enguia,vagalhao|onda
Ilha da Âncora Verde|850|1550|285|225|3|2|#396c59|#5da886|#b4ffcf|folhas|palma,ancora,barco|pena|caranguejojade,marulho|
Atol de Vidro|-10|1640|290|225|4|2|#28717b|#65b7b3|#bffff0|coral|coral,concha,perola|bolha|moreiavidro,ouricovidro|
Ilha do Farol Partido|-870|1570|300|230|5|4|#5c546a|#9186a0|#d9bdff|laje|mastro,rocha,ancora|nevoa|vigiamorto,enguiabreu|
`.trim().split('\n').map((line,i)=>{
 const [name,x,y,rx,ry,tier,element,base,light,accent,ground,props,weather,fauna,colossus]=line.split('|')
 return {i,name,x:+x,y:+y,rx:+rx,ry:+ry,tier:+tier,element:+element,base,light,accent,ground,props:props.split(','),weather,fauna:fauna?fauna.split(','):[],colossus:colossus||null,seed:i*1.7+.6}
})
// chave: nome, corpo, cores, variação, alcance do golpe (0 = corpo a corpo)
const creatures={
 saqueador:['Saqueador de praia','pirate',['#c04a3a','#3a3040','#ffd86a'],0,0],
 canhonete:['Caranguejo-canhão','cannoncrab',['#d8704a','#4a4a58','#ffb04a'],0,150],
 macaco:['Macaco ladrão','monkey',['#8a5a38','#e8c090','#ffd84a'],0,0],
 javali:['Javali de vime','boar',['#6a4a34','#f0e4c8','#a8f07a'],0,0],
 mascara:['Máscara vodu','mask',['#8a5a34','#e04a5a','#b0ff7a'],0,130],
 crocodilo:['Crocodilo de lama','croc',['#4a6a3c','#a8b878','#ffe07a'],0,0],
 ossudo:['Esqueleto corsário','pirate',['#5a4a6a','#e8e0cc','#c8a0ff'],1,0],
 espectro:['Fantasma de convés','ghost',['#a8b8e0','#5a6aa0','#e0f0ff'],0,120],
 casco:['Tartaruga de magma','magmaturtle',['#5a3c3a','#ff7a2c','#ffd05a'],0,0],
 mergulhador:['Diabo-mergulhador','diver',['#c08a3c','#d84a2a','#7af0ff'],0,120],
 tritao:['Tritão de pedra','triton',['#6a9090','#c8b070','#7af0e0'],0,0],
 lanterna:['Peixe-lanterna','angler',['#2f4a7a','#6ad0e0','#fff0a0'],0,0],
 sereia:['Sereia dissonante','siren',['#e08ac0','#3aa0a0','#ffe0f8'],0,150],
 cavaleiro:['Cavalo-marinho lanceiro','seahorse',['#f0a03c','#d0503c','#fff0a0'],0,0],
 arpoador:['Afogado arpoador','pirate',['#3a6a70','#8ab8a8','#9affea'],2,150],
 tubarao:['Tubarão-da-areia','shark',['#6a7c90','#e8eef4','#ff6a5a'],0,0],
 bau:['Baú faminto','chest',['#9a5c30','#e8b84a','#ff6a8a'],0,0],
 artilheiro:['Artilheiro corsário','pirate',['#3a6a9a','#c89a5c','#ffb04a'],3,160],
 fuzileiro:['Fuzileiro da Coroa','pirate',['#b83a3a','#f4f0e8','#ffd86a'],4,160],
 oficial:['Oficial da Coroa','pirate',['#2f4a8a','#f4f0e8','#ffd86a'],5,0],
 enguia:['Enguia-relâmpago','eel',['#3a4a90','#fff07a','#ffffff'],0,130],
 vagalhao:['Vagalhão vivo','wave',['#3a8ac0','#c8f4ff','#ffffff'],0,0],
 invasor:['Corsário de abordagem','pirate',['#2c2c38','#e0483a','#ffd86a'],0,0],
 mareante:['Caranguejo da maré','cannoncrab',['#4a90c0','#e8eef4','#c8f4ff'],1,0],
 tentaculo:['Tentáculo do Rei','tentacle',['#2f7a80','#f0a0b0','#9affea'],0,120],
 caranguejojade:['Caranguejo-jade','cannoncrab',['#247c5e','#9be6a5','#ddffbc'],1,0],
 marulho:['Marulho do recife','wave',['#277f85','#9ce4d8','#ecfff2'],0,0],
 moreiavidro:['Moreia de vidro','eel',['#339fbb','#b7f8e9','#e8ffff'],0,130],
 ouricovidro:['Ouriço coralino','cannoncrab',['#a16aad','#f0a0da','#ffeee0'],1,120],
 vigiamorto:['Vigia do Farol Partido','ghost',['#a6a0d4','#534d75','#e2c4ff'],0,120],
 enguiabreu:['Enguia do breu','eel',['#403b61','#a890e3','#f8e1ff'],0,0]
}
const giants={
 tambu:['Tambú, o Gorila-Rei','gorilla',['#4a4048','#c8a078','#ffd84a'],2],
 ignar:['Ignar, o Caranguejo de Lava','lavacrab',['#6a2c28','#ff8a2c','#ffd05a'],5],
 atlan:['Guardião de Atlan','tritonking',['#5a8a88','#d0b060','#7af0e0'],6],
 onda:['A Grande Onda','greatwave',['#2f78b0','#d0f4ff','#fff07a'],11],
 cobre:['Barba de Cobre','captain',['#2c2c38','#d0702c','#ffd86a'],0],
 contramestre:['Contramestre Sem Rosto','captain',['#4a5a4c','#a8a890','#9affea'],1],
 carpideira:['A Carpideira','sirenqueen',['#5a6a9a','#c0d8e8','#c8a0ff'],0],
 vazio:['Capitão Vazio','captain',['#2a2440','#8a7ac0','#b8a0ff'],2],
 rei:['Rei dos Mares','seaking',['#2f7a80','#f0c860','#9affea'],0]
}
// Contorno de cada ilha: elipse com ondulação fixa.
const edge=(z,a)=>1+.09*Math.sin(3*a+z.seed)+.06*Math.sin(5*a-2*z.seed)+.03*Math.sin(9*a+z.seed)
const on=(z,x,y,k=1)=>{const a=(x-z.x)/z.rx,b=(y-z.y)/z.ry,r=a*a+b*b;return r<.55*k*k||r<1.5&&Math.sqrt(r)<edge(z,Math.atan2(b,a))*k}
const shore=(z,a,k=1)=>{const r=edge(z,a)*k;return [Math.round(z.x+z.rx*r*Math.cos(a)),Math.round(z.y+z.ry*r*Math.sin(a))]}
const toward=(z,o,k)=>shore(z,Math.atan2((o.y-z.y)/z.ry,(o.x-z.x)/z.rx),k)
// Restingas: dá para ir a pé.
const bars=[[1,2],[2,3],[4,5],[5,9],[6,7]].map(([a,b])=>[islands[a].x,islands[a].y,islands[b].x,islands[b].y,24])
// Botes entre as outras ilhas.
const ferries=[[0,1],[0,4],[0,6],[0,8],[8,10],[8,11],[3,6],[4,10],[6,12],[12,13],[13,14]].map(([a,b],i)=>({i,a,b,from:toward(islands[a],islands[b],.86),to:toward(islands[b],islands[a],.86)}))
const segment=(x,y,[a,b,u,v,w])=>{const dx=u-a,dy=v-b,k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));return (x-a-dx*k)**2+(y-b-dy*k)**2<=w*w}
const pier=[40,225,40,345,15]

// Baía: prédios com base sólida e moradores com dois lugares, um de dia e outro à noite.
const buildings=[['taverna',-150,-70,54,20],['estaleiro',165,-90,56,20],['cartografia',-215,70,34,15],['mercado',185,70,44,14],['farol',255,-10,24,14],['capela',10,-165,34,15]]
const folk=[
 {id:'mare',name:'Capitã Maré',kind:'capitao',k:0,day:[[40,262]],night:[[40,262]],say:'O mar está bom. Suba quando quiser, mas suba.',lines:['Içar!','Olha a maré virando.','Quem embarca comigo?']},
 {id:'moreia',name:'Dona Moreia',kind:'taverneira',k:0,day:[[-135,-32],[-90,-26],[-150,-20]],night:[[-120,-28],[-170,-26]],say:'Aqui se serve caldo quente e notícia fresca. A notícia costuma ser pior.',lines:['Caldo saindo!','Pague antes de brigar.','Hoje tem polvo.']},
 {id:'tibor',name:'Tibor, carpinteiro',kind:'marujo',k:1,day:[[130,-52],[175,-48],[205,-50]],night:[[-100,-6],[-96,2]],say:'Todo navio que afunda por aqui, eu já consertei uma vez.',lines:['Falta madeira.','Segura essa tábua!','Prego bom não enferruja.']},
 {id:'inês',name:'Inês Compasso',kind:'cartografa',k:0,day:[[-205,102],[-170,112],[-215,120]],night:[[-190,100]],say:'Pago por mapa verdadeiro. Mapa falso eu coleciono de graça.',lines:['Norte é opinião.','Essa ilha não estava aqui.','Hmm, interessante…']},
 {id:'zuca',name:'Zuca, vendedor',kind:'marujo',k:2,day:[[178,98],[205,100]],night:[[-60,-14],[-66,-4]],say:'Tudo legítimo, tudo achado, nada roubado. Quase nada.',lines:['Barato, barato!','Leve dois!','Isso aí é raro, hein.']},
 {id:'pingo',name:'Pingo',kind:'crianca',k:0,day:[[-40,60],[60,40],[90,120],[-10,150],[-90,110]],night:[[-60,150],[-20,170]],say:'Eu vi o Rei dos Mares! Ele tem coroa e mau hálito.',lines:['Me pega!','Olha um caranguejo!','Eu vou ser capitão!']},
 {id:'brasa',name:'Velho Brasa',kind:'marujo',k:0,day:[[-30,-60],[20,-70]],night:[[-70,10],[-62,18]],say:'O Galeão aparece quando o sino toca sem vento. Fica no Cemitério, ao norte.',lines:['No meu tempo…','Ouviu o sino?','Não vá sozinho.']},
 {id:'lia-mar',name:'Marujos',kind:'marujo',k:1,day:[[70,205],[40,235],[10,200]],night:[[-110,14],[-118,22]],say:'Carrega, descarrega, carrega de novo. É a vida.',lines:['Um, dois, puxa!','Cuidado com o pé!','Cadê o rum?']}
]
const DAY=Math.PI*90000
// Mesma conta nos dois lados: a posição do morador depende só do horário do servidor.
function folkAt(n,t){
 const phase=Math.floor(t/DAY),into=t-phase*DAY,isDay=phase%2===0,spots=isDay?n.day:n.night,old=isDay?n.night:n.day
 const seed=n.id.length*977+n.name.length*131
 const place=(list,when)=>{
  const step=9000+seed%4000,k=Math.floor((when+seed)/step),f=((when+seed)%step)/step
  const a=list[k%list.length],b=list[(k+1)%list.length],go=Math.max(0,(f-.55)/.45)
  return {x:a[0]+(b[0]-a[0])*go,y:a[1]+(b[1]-a[1])*go,moving:go>0&&(a[0]!==b[0]||a[1]!==b[1]),dx:b[0]-a[0],dy:b[1]-a[1]}
 }
 if(into<16000){
  const from=place(old,phase*DAY),to=place(spots,phase*DAY+16000),k=into/16000
  return {x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k,moving:Math.hypot(to.x-from.x,to.y-from.y)>8,dx:to.x-from.x,dy:to.y-from.y,isDay}
 }
 return {...place(spots,t),isDay}
}
const quests=[
 {id:'terra',title:'Terra à vista',text:'Converse com Tibor, Inês e o Velho Brasa na Baía.',goal:3,gold:60,xp:90,talk:['tibor','inês','brasa']},
 {id:'praia',title:'Praia limpa',text:'Derrote 8 Saqueadores de praia na Praia do Naufrágio. Há um bote para lá no lado leste.',goal:8,gold:120,xp:260,kill:'Saqueador de praia'},
 {id:'mapa',title:'Pedaços do mapa',text:'Desenterre 3 tesouros. Procure o X no chão das ilhas.',goal:3,gold:180,xp:420,digs:true},
 {id:'sino',title:'O sino do galeão',text:'Conclua o Galeão Fantasma, no Cemitério de Galeões.',goal:1,gold:300,xp:800,done:'galeao'},
 {id:'trono',title:'O trono de sal',text:'Vença o Rei dos Mares com um grupo, no Olho da Tormenta.',goal:1,gold:500,xp:1600,done:'trono'}
]
const treasures=[[1,.9,.55],[2,2.6,.6],[3,.3,.55],[4,3.6,.6],[5,1.8,.6],[6,5.1,.55],[7,4.2,.55],[9,2.4,.55],[9,5.4,.5],[10,.7,.6]].map(([z,a,k],i)=>({i,isle:z,x:Math.round(islands[z].x+islands[z].rx*k*Math.cos(a)),y:Math.round(islands[z].y+islands[z].ry*k*Math.sin(a))}))
// Novas lagoas rasas. Naufrágios e relíquias têm pontos distintos.
const salvage=[
 {i:0,isle:12,name:'Estrela de âmbar',wreck:'Destroços da Estrela',level:15,x:750,y:1420,cache:{x:805,y:1385},gold:150,xp:340},
 {i:1,isle:13,name:'Astrolábio de vidro',wreck:'Casco do Navegante',level:18,x:165,y:1610,cache:{x:135,y:1545},gold:220,xp:520},
 {i:2,isle:14,name:'Sino da última vigília',wreck:'Nau da Vigília',level:21,x:-660,y:1580,cache:{x:-700,y:1525},gold:320,xp:780}
]
const ships=[
 {name:'Dama da Maré',port:'Porto da Lua',room:4,x:203,y:16,price:40,captain:'Capitã Maré'},
 {name:'Concha Veloz',port:'Ondália',room:20,x:556,y:36,price:30,captain:'Capitão Coral'}
]
const gates={galeao:{isle:8,x:islands[8].x-40,y:islands[8].y-70},trono:{isle:11,x:islands[11].x+30,y:islands[11].y-60}}
const LEVEL=15,CROSSING=24000
// A cada 8 minutos começa um evento, na ordem da lista. Quem ajuda recebe o prêmio.
const prize={gold:90,xp:220,rank:3}
const events=[
 {kind:'abordagem',label:'ABORDAGEM',note:'Abordagem em ',isles:[1,2,9,6],spawn:'invasor',many:6,tier:4,element:0,boss:'cobre',call:z=>'⚓ Abordagem! Barba de Cobre desembarcou em '+z.name+'.',gone:'⚓ Os corsários zarparam com o que roubaram.',win:'⚓ Barba de Cobre foi derrotado!',prize},
 {kind:'mercador',label:'MERCANTE',note:'Mercante na ',isles:[0],trade:true,call:()=>'⚓ Um navio mercante atracou na Baía dos Corsários. Fale com Zuca.'},
 {kind:'mare',label:'MARÉ VIVA',note:'Maré viva na ',isles:[0],spawn:'mareante',many:9,tier:3,element:2,call:()=>'⚓ Maré viva! Caranguejos invadiram a Baía dos Corsários.',gone:'⚓ A maré baixou na Baía dos Corsários.',win:'⚓ A Baía está salva!',prize}
]
const trades=[
 {name:'5 Runas de gelo',price:55,give:[[8,5]]},
 {name:'Núcleo ancestral',price:280,give:[[16,1]]},
 {name:'10 Poções',price:85,give:[[6,10]]}
]
// Convés e salas das expedições.
const deckOpen=(x,y)=>Math.abs(x)<205&&Math.abs(y)<(x>120?58-(x-120)*.55:58)-4&&!(Math.abs(x+20)<11&&Math.abs(y)<9)
const halls=[
 {name:'Convés do Galeão',open:(x,y)=>Math.abs(x)<240&&Math.abs(y)<112-Math.max(0,x-130)*.7},
 {name:'Porão Alagado',open:(x,y)=>Math.abs(x)<225&&Math.abs(y)<118},
 {name:'Cabine do Capitão',open:(x,y)=>(x/235)**2+(y/130)**2<1},
 {name:'Trono de Sal',open:(x,y)=>(x/330)**2+(y/200)**2<1&&y>-128}
]
rules.isles={index:0,key:'ilhas',tag:'mar',name:'Arquipélago Corsário',mark:'⚓',room:ROOM,events,trades,
 dock:{x:40,y:262,reach:75,land:[40,300],captain:'Capitã Maré',guard:270},lairs:{onda:[-90,70]},
 row:{ms:11,lost:'Procure um bote.',far:'Aproxime-se do bote.',go:z=>'Remando para '+z.name+'.'},leave:'Daqui só se sai de barco. Fale com a capitania no cais.',
 refuse:'O Arquipélago mastiga novatos.',work:'Sem moedas? Então segure o esfregão.',
 keeper:'inês',giver:'moreia',giverHint:'Dona Moreia entrega as recompensas, na taverna.',merchant:'zuca',merchantHint:'Fale com Zuca no mercado.',
 dig:{near:'Chegue mais perto do X.',again:'Só sobrou o buraco.',found:'Tesouro!',verb:'Cavar'},
 // Nomes dos campos gravados no herói.
 save:{tale:'isleTale',digs:'digs',buy:'isleBuy',title:'seaTitle'},title:'Lobo do Mar',haven:{i:'corsaria',name:'Baía dos Corsários',x:0,y:0,radius:330},deck:DECK,expedition:EXPEDITION,level:LEVEL,crossing:CROSSING,islands,creatures,giants,ferries,bars,pier,buildings,folk,folkAt,quests,treasures,salvage,ships,gates,halls,day:DAY,
 port:{x:20,y:60},
 // Os destroços ficam nas pequenas enseadas onde a fauna não costuma entrar.
 salvageCoast(x,y){return salvage.some(q=>Math.hypot(q.x-x,q.y-y)<177||Math.hypot(q.cache.x-x,q.cache.y-y)<160)},
 shore,edge,on,
 at(x,y){return islands.find(z=>on(z,x,y))||null},
 near(x,y){return islands.reduce((a,z)=>{const d=Math.hypot((x-z.x)/z.rx,(y-z.y)/z.ry);return d<a.d?{d,z}:a},{d:Infinity}).z},
 open(x,y){
  if(!islands.some(z=>on(z,x,y,.95))&&!bars.some(b=>segment(x,y,b))&&!segment(x,y,pier))return false
  return !buildings.some(([,a,b,w,h])=>Math.abs(x-a)<=w&&Math.abs(y-b)<=h)
 },
 deckOpen
}
// ---- Continentes alcançados de navio. Cada um é um "reino" com a mesma estrutura.
rules.realms=[rules.isles]
rules.realmTools={edge,on,shore,segment,folkAt,DAY,EXPEDITION,
 // Sala da expedição de número n. Os quatro primeiros reinos dividem a faixa antiga, para salas já salvas continuarem valendo; Profundezas e Céu têm faixa própria.
 runRoom:(n,realm)=>realm<4?EXPEDITION+4*n+realm:(realm===4?FAR:HIGH)+n}
const decks=r=>r.ships.length*2,holds=(r,room)=>room===r.room||room>=r.deck&&room<r.deck+decks(r)
// Salas de expedição alternam entre os reinos: o resto por 4 diz de qual são.
rules.realm=room=>room>=EXPEDITION?rules.realms[room>=HIGH?5:room>=FAR?4:room%4]||null:rules.realms.find(r=>holds(r,room))||null
// Ligações a pé com o mundo aberto: uma passagem só, ou várias bocas.
rules.doors=R=>R.mouths||(R.passage?[{...R.passage,i:0,name:R.name,level:R.level}]:[])
rules.atSea=room=>room>=EXPEDITION||!!rules.realm(room)
rules.inRealm=room=>rules.realms.some(r=>r.room===room)
rules.roomName=room=>{const r=room<EXPEDITION&&rules.realm(room);return r?room===r.room?r.name:r.ships[(room-r.deck)>>1].name:null}
const riding=rules.riding
rules.riding=p=>riding(p)||rules.mounts.includes(p.mount)&&rules.inRealm(p.room)&&!p.rowing
const affinity=rules.affinity
rules.affinity=m=>m.element??affinity(m)
// O porto de cada reino oferece o mesmo que uma vila: descanso, boas-vindas e feira.
const village=rules.villageAt
rules.villageAt=p=>{const r=rules.realms.find(r=>r.room===p.room);return r?(Math.hypot(p.x-r.haven.x,p.y-r.haven.y)<r.haven.radius&&!p.rowing?r.haven:null):village(p)}
}
