// Terra Partida: dados e geometria compartilhados entre servidor e navegador.
// Carregue depois de jade.js. Regras em isles.mjs e terra-boss.mjs. Arte em terra-art.js e terra-draw.js.
{
const ROOM=50,DECK=51
const {on,shore,segment,folkAt,DAY,EXPEDITION,edge}=rules.realmTools
// Cada região é um pedaço de terra solto sobre o abismo.
// nome | x | y | rx | ry | grau | elemento | escuro | claro | brilho | chão | objetos | clima | nativos | colosso
const islands=`
Última Fogueira|0|690|335|235|0|1|#7a5a3c|#a88458|#ffb84a|duna|totemosso,palma,tendacouro|poeira||
Savana Rachada|-720|640|335|255|10|0|#8a7038|#c8a850|#ffe08a|grama|acacia,cupim,rocha|poeira|raptor,trice|montanha
Mar de Samambaias|720|650|335|255|10|0|#2f5a34|#5a9048|#c8f08a|folhas|samambaia,samambaia,toro|borboleta|dilo,estego|
Cânion do Eco|0|150|325|215|10|0|#8a4a34|#c07a50|#ffc08a|terraco|arcopedra,rocha,menir|areia|rasante,pedrego|
Poços de Piche|-1340|330|275|245|11|4|#2a2630|#4a4450|#c8a0ff|lodo|costela,seca,poca|nevoa|piche,escorp|
Campo de Gêiseres|-660|60|305|225|11|2|#5a6a70|#90a4a4|#c8f8ff|cratera|geiser,rocha,geiser|fumaca|salam,vespa|
Cristais Cantantes|690|60|315|230|11|5|#4a4a7a|#7a7ab0|#e0c8ff|cristais|cristal,ametista,cristal|estrela|aranhaq,prismal|prisma
Cemitério de Titãs|1340|340|275|250|12|4|#6a6458|#a09880|#fff0d0|osso|costela,ossotita,caveira|poeira|ossario,abutre|
Coração de Magma|-1210|-330|325|265|12|1|#3a2024|#6a3028|#ff8a3c|veia|vulcao,obsidiana,braseiro|brasa|magmar,cria|vulkar
Pradaria Suspensa|0|-400|315|215|12|3|#4a7a6a|#80b090|#e8fff0|musgo|menir,arcopedra,flor|pena|arraiac,redemo|
Selva Carnívora|1210|-330|325|265|13|0|#1f4030|#3a6a40|#ff8ab8|raiz|cogumelo,samambaia,presas|esporo|planta,besouro|bocarra
Fenda do Mundo|0|-910|330|225|13|4|#2c2038|#503a60|#ff7ae0|cristais|obsidiana,runa,presas|raio|fendido,vigia|
`.trim().split('\n').map((line,i)=>{
 const [name,x,y,rx,ry,tier,element,base,light,accent,ground,props,weather,fauna,colossus]=line.split('|')
 return {i,name,x:+x,y:+y,rx:+rx,ry:+ry,tier:+tier,element:+element,base,light,accent,ground,props:props.split(','),weather,fauna:fauna?fauna.split(','):[],colossus:colossus||null,seed:i*2.3+.8}
})
// chave: nome, corpo, cores, variação, alcance do golpe (0 = corpo a corpo)
const creatures={
 raptor:['Raptor listrado','raptor',['#c8883a','#5a3424','#ffe07a'],0,0],
 trice:['Tricórnio','trike',['#7a8a6a','#d8c890','#ffb04a'],0,0],
 dilo:['Cuspidor de crista','raptor',['#5a9a5a','#e8483a','#c8ff7a'],1,140],
 estego:['Espinhaço','stego',['#8a6a4a','#e0803a','#ffd86a'],0,0],
 rasante:['Rasante do cânion','ptero',['#b0603c','#f0c890','#ffe0a0'],0,150],
 pedrego:['Pedregoso','boulder',['#9a8068','#6a5444','#ffc08a'],0,0],
 piche:['Piche vivo','tar',['#1c1a24','#5a4a6a','#c8a0ff'],0,0],
 escorp:['Escorpião de basalto','scorpling',['#3a3a48','#7a6a80','#ff7a5a'],0,0],
 salam:['Salamandra de vapor','newt',['#d86a4a','#ffd0a0','#c8f8ff'],0,130],
 vespa:['Vespa-gêiser','wasp',['#e0b03a','#3a3040','#c8f8ff'],0,120],
 aranhaq:['Aranha de ametista','gemspider',['#8a7ac8','#e0d0ff','#ffffff'],0,0],
 prismal:['Lagarto prismático','gemlizard',['#5a8ac8','#ffb8f0','#e8fff8'],0,150],
 ossario:['Raptor de ossos','raptor',['#e8e0cc','#8a7a68','#c8a0ff'],2,0],
 abutre:['Abutre-real','vulture',['#4a3a44','#e8d8c0','#ff8a6a'],0,130],
 magmar:['Magmar','magmar',['#4a2824','#ff7a2c','#ffe07a'],0,0],
 cria:['Cria de vulcão','lavaling',['#c8442c','#ffb03a','#fff0a0'],0,130],
 arraiac:['Arraia do vento','skyray',['#5a90b0','#e8f8ff','#c8fff4'],0,140],
 redemo:['Redemoinho faminto','windling',['#a8d8c8','#5a9a8a','#ffffff'],0,0],
 planta:['Boca-de-lobo','flytrap',['#4a8a3c','#e0487a','#ffd0e4'],0,120],
 besouro:['Besouro-aríete','ramhorn',['#3a5a8a','#c8a04a','#ff8ab8'],0,0],
 fendido:['Fendido','riftkin',['#4a2f5a','#d0b0e0','#ff7ae0'],0,0],
 vigia:['Vigia da fenda','rifteye',['#5a3a70','#ffe8ff','#ff7ae0'],0,160],
 alfa:['Raptor alfa','raptor',['#a83a3a','#2a2028','#ffd86a'],3,0],
 ovo:['Ovo da rainha','egg',['#d8c8a0','#8a6a90','#ff8ae0'],0,0],
 larva:['Larva da rainha','grub',['#e0d0b0','#8a5a80','#ff8ae0'],0,0]
}
const giants={
 montanha:['Três-Montanhas, o Avô','eldertrike',['#6a7a5c','#d8c890','#ffb04a'],0],
 prisma:['Prisma, a Tecelã','prismweaver',['#6a5ab0','#e8d8ff','#ffffff'],0],
 vulkar:['Vulkar, o Magma Antigo','vulkar',['#3a2224','#ff7a2c','#ffe07a'],0],
 bocarra:['Bocarra, a Flor Faminta','maw',['#3a7a38','#d83a70','#ffd86a'],0],
 arauto:['Arauto da Fenda','herald',['#3a2448','#c8a8e0','#ff7ae0'],0],
 rex:['Tirano-Rei','rex',['#8a4a34','#e0b880','#ffd84a'],0],
 coracao:['Coração Cantante','heart',['#8a5ac8','#ffb8f0','#ffffff'],0],
 rainha:['Rainha Escavadora','broodqueen',['#5a3a6a','#d8b8a0','#ff8ae0'],0],
 punho:['Punho de Gaia','fist',['#7a6a54','#5a8a4a','#ffc85a'],0],
 gaia:['Gaia, a Titã Partida','gaia',['#7a6a54','#5a8a4a','#ffc85a'],0]
}
// ---- Pontes. As de pedra ficam; as vivas caem e se refazem num ciclo igual para todos.
const span=([a,b],i,w)=>({i,a,b,line:[islands[a].x,islands[a].y,islands[b].x,islands[b].y,w]})
const stone=[[0,1],[0,2],[0,3],[1,4],[3,5],[3,6],[2,7],[5,8],[3,9],[6,10],[9,11]].map((q,i)=>span(q,i,21))
const living=[[1,5],[2,6],[4,8],[7,10],[5,9],[6,9]].map((q,i)=>span(q,i,18))
const CYCLE=90000,STAND=62000,WARN=8000
const bridgeAt=(i,t)=>{const k=(t+i*17000)%CYCLE;return {up:k<STAND,shake:k>STAND-WARN&&k<STAND,k:k<STAND?Math.min(1,k/1500):0,back:k<STAND?0:CYCLE-k,left:STAND-k}}
const toward=(z,o,k)=>shore(z,Math.atan2((o.y-z.y)/z.ry,(o.x-z.x)/z.rx),k)
// Correntes de vento: lançam o herói de um pedaço a outro.
const ferries=[[0,9],[1,8],[2,10],[8,11],[10,11],[4,7]].map(([a,b],i)=>{
 const place=(z,o)=>{for(let j=0;j<12;j++){const s=(j%2?1:-1)*Math.ceil(j/2)*.22,ang=Math.atan2((o.y-z.y)/z.ry,(o.x-z.x)/z.rx)+s+.3,q=shore(z,ang,.76);if(![...stone,...living].some(b=>segment(...q,[...b.line.slice(0,4),46])))return q}return toward(z,o,.76)}
 return {i,a,b,from:place(islands[a],islands[b]),to:place(islands[b],islands[a])}
})
const buildings=[['tendachefe',-10,610,54,20],['forjaosso',200,640,46,18],['cabanaxama',-205,655,40,17],['curral',175,790,50,15],['mirante',-190,790,28,14]]
const folk=[
 {id:'oria',name:'Oriá, a chefe',kind:'chefe',k:0,day:[[-10,655],[40,660],[-50,662]],night:[[-34,722],[-40,730]],say:'A terra quebrou, e nós ficamos. Quem fica junto do fogo é da tribo.',lines:['Contem as crianças!','O chão falou esta noite.','Hoje se caça junto.']},
 {id:'tek',name:'Tek, do osso',kind:'ferreiro',k:1,day:[[200,682],[165,680],[235,684]],night:[[30,742],[36,750]],say:'Ferro quebra. Osso de titã verga e volta. Quer apostar?',lines:['Segura firme!','Mais fogo!','Isso aqui foi um dente.']},
 {id:'nuru',name:'Nuru, a xamã',kind:'xama',k:0,day:[[-205,694],[-170,700]],night:[[-4,764],[2,770]],say:'Doze totens seguravam o mundo. Dez ainda escutam. Encoste a mão e espere.',lines:['Shh. A pedra sonha.','As pontes respiram.','Sinta o tremor…']},
 {id:'kaela',name:'Kaela, batedora',kind:'chefe',k:1,day:[[90,560],[150,570],[120,600]],night:[[60,716],[66,724]],say:'Ponte que treme é ponte que cai. Se cair com ela, você volta mais magro.',lines:['Raptor à esquerda!','A ponte tremeu. Corre!','Vento bom para voar.']},
 {id:'pip',name:'Pip',kind:'crianca',k:0,day:[[-90,720],[-30,770],[60,780],[90,700]],night:[[-60,700],[-66,706]],say:'Eu montei num tricórnio! Ele não sabia, mas eu montei.',lines:['Rááár!','Aposto que alcanço!','Olha o meu dente!']},
 {id:'bron',name:'Bron, do curral',kind:'chefe',k:2,day:[[175,825],[140,820],[215,822]],night:[[-70,752],[-76,760]],say:'Manada é família grande. Barulhenta, fedida e boa.',lines:['Calma, menina.','Quem comeu a cerca?','Eles sentem o estouro antes.']}
]
const quests=[
 {id:'fogo',title:'Lugar junto ao fogo',text:'Converse com Tek, Nuru e Kaela no acampamento Última Fogueira.',goal:3,gold:180,xp:700,talk:['tek','nuru','kaela']},
 {id:'raptores',title:'Garras na trilha',text:'Derrote 8 Raptores listrados na Savana Rachada, a oeste do acampamento.',goal:8,gold:320,xp:1700,kill:'Raptor listrado'},
 {id:'totens',title:'Os que seguram o mundo',text:'Desperte 5 dos 10 totens ancestrais espalhados pelos pedaços.',goal:5,gold:460,xp:2400,digs:true},
 {id:'magma',title:'Sangue da terra',text:'Derrote 8 Magmares no Coração de Magma.',goal:8,gold:540,xp:3200,kill:'Magmar'},
 {id:'espinha',title:'O que cava lá embaixo',text:'Desça à Espinha do Mundo, na Selva Carnívora.',goal:1,gold:850,xp:4800,done:'espinha'},
 {id:'gaia',title:'Mão estendida',text:'Vença Gaia com um grupo, na Fenda do Mundo.',goal:1,gold:1500,xp:8500,done:'gaia'}
]
const treasures=[[1,2.4,.55],[2,.6,.55],[3,3.5,.55],[4,2.2,.5],[5,2.5,.55],[6,5.6,.55],[7,.5,.55],[8,3.4,.55],[9,.3,.6],[10,5.5,.55]].map(([z,a,k],i)=>({i,isle:z,x:Math.round(islands[z].x+islands[z].rx*k*Math.cos(a)),y:Math.round(islands[z].y+islands[z].ry*k*Math.sin(a))}))
const gates={espinha:{isle:10,x:1290,y:-420},gaia:{isle:11,x:0,y:-985}}
const prize={gold:260,xp:1700,rank:5}
const events=[
 {kind:'meteoros',label:'CHUVA DE METEOROS',note:'Chuva de meteoros em ',isles:[3,1,6,5],lights:8,call:z=>'◈ Chuva de meteoros em '+z.name+'! Recolha os oito núcleos.',prize:{gold:220,xp:1400,rank:5}},
 {kind:'estouro',label:'ESTOURO DA MANADA',note:'Raptores alfa em ',isles:[1,2],spawn:'alfa',many:8,tier:11,element:0,call:z=>'◈ Raptores alfa cercaram a manada em '+z.name+'!',gone:'◈ A manada se espalhou.',win:'◈ A manada está salva!',prize},
 {kind:'nomade',label:'CARAVANA NÔMADE',note:'Caravana nômade em ',isles:[0],trade:true,call:()=>'◈ Uma caravana nômade parou na Última Fogueira. Fale com Tek.'},
 {kind:'ritual',label:'RITUAL DA FENDA',note:'Ritual da Fenda em ',isles:[3,9,5],spawn:'fendido',many:7,tier:12,element:4,boss:'arauto',call:z=>'◈ Os Fendidos abriram um ritual em '+z.name+'!',gone:'◈ O ritual se fechou sozinho.',win:'◈ O Arauto da Fenda caiu!',prize}
]
const trades=[
 {name:'10 Runas solares',price:260,give:[[15,10]]},
 {name:'3 Núcleos ancestrais',price:760,give:[[16,3]]},
 {name:'20 Poções',price:150,give:[[6,20]]}
]
const halls=[
 {name:'Teto do Abismo',open:(x,y)=>Math.abs(x)<240&&Math.abs(y)<117},
 {name:'Covil do Tirano',open:(x,y)=>(x/240)**2+(y/138)**2<1},
 {name:'Câmara Cantante',open:(x,y)=>Math.abs(x)*.55+Math.abs(y)<172&&Math.abs(x)<236&&Math.abs(y)<128},
 {name:'Ninho da Rainha',open:(x,y)=>(x/238)**2+(y/136)**2<1+.05*Math.sin(5*Math.atan2(y,x))},
 {name:'Palma de Gaia',open:(x,y)=>(x/345)**2+(y/208)**2<1&&y>-132}
]
const inside=(x,y)=>islands.some(z=>on(z,x,y,.95)),built=(x,y)=>buildings.some(([,a,b,w,h])=>Math.abs(x-a)<=w&&Math.abs(y-b)<=h)
const solid=(x,y)=>(inside(x,y)||stone.some(b=>segment(x,y,b.line)))&&!built(x,y)
const open=(x,y,t=Date.now())=>solid(x,y)||living.some(b=>bridgeAt(b.i,t).up&&segment(x,y,b.line))&&!built(x,y)
const lightsAt=slot=>{const n=events.length,cfg=events[((slot%n)+n)%n],z=islands[cfg.isles[Math.floor(slot/n)%cfg.isles.length]]
 return Array.from({length:8},(_,i)=>{for(let j=0;j<40;j++){const a=i*.785+slot*.37+j*.13,r=.35+((slot*7+i*3+j)%5)*.1,x=Math.round(z.x+z.rx*r*Math.cos(a)),y=Math.round(z.y+z.ry*r*Math.sin(a));if(solid(x,y))return {i,x,y}}return {i,x:z.x,y:z.y}})}
const step=shore(islands[0],Math.PI/2,.8)
rules.terra={index:2,key:'terra',tag:'terra',name:'Terra Partida',mark:'◈',room:ROOM,deck:DECK,expedition:EXPEDITION,level:45,crossing:0,
 islands,creatures,giants,ferries,bars:[],stone,living,bridgeAt,CYCLE,STAND,WARN,buildings,folk,folkAt,quests,treasures,ships:[],gates,halls,events,trades,lightsAt,day:DAY,
 dock:{x:step[0],y:step[1],reach:0,land:[step[0],step[1]-55],guard:690},port:{x:0,y:740},lairs:{montanha:[-40,0],prisma:[50,10],vulkar:[40,20],bocarra:[-60,40]},
 passage:{room:0,x:-4180,y:9790,back:[-4180,9735],exit:step,outside:'Fenda Arcana'},
 row:{air:'Corrente de vento',ms:4.6,fly:true,lost:'Procure uma corrente de vento.',far:'Entre no círculo de vento.',go:z=>'O vento leva você a: '+z.name+'.'},
 leave:'A Terra Partida só tem uma saída: a passagem ao sul do acampamento.',refuse:'O chão aqui não perdoa passo fraco.',
 keeper:'nuru',giver:'oria',giverHint:'Oriá entrega as recompensas, junto à tenda.',merchant:'tek',merchantHint:'Fale com Tek, na forja.',
 dig:{near:'Chegue mais perto do totem.',again:'Este totem já acordou.',found:'O totem despertou!',verb:'Despertar'},
 lightText:{near:'Chegue mais perto do meteoro.',again:'Este núcleo você já pegou.',all:'Céu limpo!',one:'Núcleo recolhido'},
 save:{tale:'terraTale',digs:'terraTotems',buy:'terraBuy',title:'terraTitle',lights:'terraLights'},title:'Filho da Fogueira',
 haven:{i:'fogueira',name:'Última Fogueira',x:0,y:690,radius:320},shore,edge,on,
 at:(x,y)=>islands.find(z=>on(z,x,y,1.02))||null,near:(x,y)=>islands.reduce((a,z)=>{const d=Math.hypot((x-z.x)/z.rx,(y-z.y)/z.ry);return d<a.d?{d,z}:a},{d:Infinity}).z,open,solid,deckOpen:()=>false}
rules.realms.push(rules.terra)
}
