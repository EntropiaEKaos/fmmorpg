// Império de Jade: dados e geometria compartilhados entre servidor e navegador.
// Carregue depois de isles.js. Regras em isles.mjs e jade-boss.mjs. Arte em jade-art.js e jade-draw.js.
{
const ROOM=40,DECK=41
const {on,shore,segment,folkAt,DAY,EXPEDITION}=rules.realmTools
// O império é uma terra só. As regiões são manchas sobre ela.
const coast={x:0,y:140,rx:1540,ry:1070,seed:2.05}
// nome | x | y | rx | ry | grau | elemento | escuro | claro | brilho | chão | objetos | clima | nativos | colosso
const islands=`
Porto de Lótus|0|860|360|250|0|5|#6a6a5c|#a8a48c|#ffd27a|laje|lanterna,cerejeira,vaso|petala||
Arrozais de Espelho|-680|790|350|240|6|2|#3a6a4a|#7ab06a|#c8f0ff|terraco|junco,nenufar,espanta|borboleta|sapo,garca|
Bosque de Bambu|690|760|350|250|6|0|#2f5a34|#5a8a48|#c8f08a|folhas|bambu,bambu,lanterna|folha|panda,serpe|anciao
Jardim das Cerejeiras|0|330|370|190|6|5|#5a7a4a|#8ab068|#ffc0dc|petala|cerejeira,cerejeira,lanterna|petala|ronin,papel|
Montes de Chá|-640|290|330|210|7|0|#3f6a38|#74a050|#e8f0a0|terraco|chazal,chazal,vaso|poeira|bule,cabra|
Campo de Cevada|690|230|360|200|7|1|#8a7438|#c8a850|#ffe08a|grama|trigo,espanta,estandarte|poeira|lanceiro,arqueiro|
Exército de Terracota|1180|330|260|260|7|0|#7a4a34|#b07850|#ffc08a|placa|terracota,terracota,estandarte|areia|terracota,cavalo|general
Lago do Luar|-1160|400|270|260|7|2|#24485a|#4a7a88|#c8e8ff|musgo|nenufar,salgueiro,lanterna|vagalume|kappa,carpim|carpa
Floresta dos Oni|-1010|-320|350|270|8|4|#2c2438|#54405c|#ff7a5a|raiz|assombrada,torii,caveira|nevoa|onirubro,oniazul|reioni
Templo das Mil Lanternas|-330|-330|340|250|8|5|#5a4a3a|#94785a|#ffb84a|laje|torii,lanterna,lanterna|vagalume|chochin,kasa|
Cidade Proibida|330|-370|330|260|9|1|#7a3430|#a85a4c|#ffd86a|laje|vaso,estandarte,lanterna|petala|guarda,leaozinho|
Picos do Dragão|960|-400|340|290|9|3|#4a5a70|#8a9cb4|#c8f0ff|nuvem|picogelo,pinheiro,rocha|neve|tengu,filhote|
`.trim().split('\n').map((line,i)=>{
 const [name,x,y,rx,ry,tier,element,base,light,accent,ground,props,weather,fauna,colossus]=line.split('|')
 return {i,name,x:+x,y:+y,rx:+rx,ry:+ry,tier:+tier,element:+element,base,light,accent,ground,props:props.split(','),weather,fauna:fauna?fauna.split(','):[],colossus:colossus||null,seed:i*1.9+.4}
})
// chave: nome, corpo, cores, variação, alcance do golpe (0 = corpo a corpo)
const creatures={
 sapo:['Sapo samurai','frogman',['#5a9a4a','#c8483a','#ffd86a'],0,0],
 garca:['Garça lanceira','crane',['#f4f4f0','#c83a3a','#2a2a34'],0,0],
 panda:['Panda lutador','panda',['#f4f0e8','#24242c','#c8483a'],0,0],
 serpe:['Serpente de bambu','bamboosnake',['#6ab04a','#c8e88a','#ffe07a'],0,120],
 ronin:['Ronin sem nome','samurai',['#4a4a6a','#c8b08a','#ffc0dc'],0,0],
 papel:['Grou de papel','origami',['#fff4f8','#ff8ab8','#ffd0e4'],0,150],
 bule:['Bule possuído','teapot',['#4a8a7a','#e8d8a0','#c8f0a0'],0,130],
 cabra:['Cabra das encostas','goat',['#d8ccb4','#6a5a4a','#e8f0a0'],0,0],
 lanceiro:['Lanceiro da muralha','samurai',['#8a3a30','#c8b08a','#ffd86a'],1,0],
 arqueiro:['Arqueiro da muralha','samurai',['#3a5a4a','#c8b08a','#ffd86a'],2,170],
 terracota:['Soldado de terracota','samurai',['#b0704c','#c88a64','#ffc08a'],3,0],
 cavalo:['Cavalo de terracota','clayhorse',['#b0704c','#8a5438','#ffc08a'],0,0],
 kappa:['Kappa do lago','kappa',['#4a9a7a','#c8b868','#c8e8ff'],0,0],
 carpim:['Carpa voadora','koi',['#ff8a4a','#fff4e8','#ffd86a'],0,130],
 onirubro:['Oni rubro','oni',['#d0483c','#3a2a24','#ffd86a'],0,0],
 oniazul:['Oni azul','oni',['#4a78c0','#3a2a24','#c8e8ff'],1,140],
 chochin:['Lanterna viva','chochin',['#e8583a','#ffd88a','#ffb84a'],0,140],
 kasa:['Guarda-chuva saltador','kasa',['#8a4ab0','#f0e0c0','#ff7a9a'],0,0],
 guarda:['Guarda imperial','samurai',['#c8a03a','#c8b08a','#ff6a4a'],4,0],
 leaozinho:['Leão guardião','foodog',['#5ab09a','#f0d070','#ff6a4a'],0,0],
 tengu:['Tengu dos ventos','tengu',['#c83a3a','#2a2a3a','#c8f0ff'],0,150],
 filhote:['Filhote de dragão','whelp',['#4aa8b8','#f0d070','#c8f0ff'],0,140],
 ninja:['Sombra do clã','ninja',['#2a2a3a','#7a3a8a','#ff5a6a'],0,130],
 jiangshi:['Jiangshi','jiangshi',['#3a5a8a','#a8c0a0','#ffe07a'],0,0],
 reflexo:['Reflexo de papel','origami',['#d8c8ff','#8a6ad0','#e8d8ff'],0,120]
}
const giants={
 anciao:['Pai-Bambu, o Ancião','elderpanda',['#f0ece0','#2a2a30','#8ac05a'],2],
 general:['General de Terracota','general',['#b0704c','#8a4a34','#ffc08a'],6],
 carpa:['Koi, Senhora do Lago','greatkoi',['#ff7a3a','#fff4e8','#c8e8ff'],7],
 reioni:['Shuten, o Rei Oni','oniking',['#c83a34','#2a2024','#ffd86a'],8],
 sombra:['Mestre das Sombras','shadow',['#20202e','#7a3a8a','#ff5a6a'],0],
 leao:['Leão de Jade','jadelion',['#4ab08a','#f0d070','#c8ffe0'],0],
 yin:['Yin, a Lua','twin',['#28283c','#8a8ac8','#c8c8ff'],0],
 yang:['Yang, o Sol','twin',['#f4ead0','#e0903a','#ffe08a'],1],
 raposa:['Raposa de Nove Caudas','ninetails',['#fff4ec','#e85a4a','#ffb8e8'],0],
 tianlong:['Tianlong, o Dragão Celeste','celestial',['#2f9a9a','#f0c860','#c8fff4'],0]
}
// ---- Rio, lago e Grande Muralha: barreiras com passagens.
const river=[[-1060,520],[-860,540],[-420,540],[0,560],[420,520],[800,500],[1130,640],[2000,820]],RIVER=30
const lake={x:-1190,y:470,rx:135,ry:95}
const wall=[[-2000,-40],[-900,0],[-420,60],[0,70],[420,-10],[900,-30],[2000,0]],WALL=13
const cut=(line,k,half)=>{// passagem perpendicular no ponto k (índice.fração) da linha
 const i=Math.floor(k),f=k-i,[a,b]=line[i],[u,v]=line[i+1],n=Math.hypot(u-a,v-b),x=a+(u-a)*f,y=b+(v-b)*f,p=-(v-b)/n,q=(u-a)/n
 return {x:Math.round(x),y:Math.round(y),px:p,py:q,line:[x-p*half,y-q*half,x+p*half,y+q*half,0]}
}
const bridges=[1.45,3.1,4.6,5.4].map(k=>({...cut(river,k,62),w:23})),gates_=[1.35,3.15,4.75].map((k,i)=>({...cut(wall,k,60),w:44,name:['Portão do Oeste','Portão do Sol','Portão do Leste'][i]}))
for(const q of [...bridges,...gates_])q.line[4]=q.w
const along=(line,x,y,w)=>line.some(([a,b],i)=>i+1<line.length&&segment(x,y,[a,b,...line[i+1],w]))
const wet=(x,y)=>((x-lake.x)/lake.rx)**2+((y-lake.y)/lake.ry)**2<1||along(river,x,y,RIVER)&&!bridges.some(b=>segment(x,y,b.line))
const walled=(x,y)=>along(wall,x,y,WALL)&&!gates_.some(g=>segment(x,y,g.line))
const quay=shore(coast,Math.PI/2-.03,.97),pier=[quay[0],quay[1]-20,quay[0],quay[1]+95,17]
const dock={x:quay[0],y:quay[1]+22,reach:75,land:[quay[0],quay[1]-8],captain:'Mestre Han',guard:quay[1]}
const buildings=[['pagode',-190,770,46,22],['casadecha',170,762,54,20],['dojo',262,890,52,18],['sedas',-236,905,46,15],['templo',0,690,62,22]]
const folk=[
 {id:'han',name:'Mestre Han',kind:'barqueiro',k:0,day:[[dock.x,dock.y]],night:[[dock.x,dock.y]],say:'O rio leva, o mar devolve. Embarque quando a pressa passar.',lines:['Devagar também chega.','O junco não tem pressa.','Vento leste, bom sinal.']},
 {id:'mei',name:'Senhora Mei',kind:'gueixa',k:0,day:[[160,808],[200,812],[130,816]],night:[[150,812],[185,816]],say:'Chá primeiro, assunto depois. Os espíritos daqui respeitam quem sabe esperar.',lines:['Chá de jasmim!','Sente-se, viajante.','A água está no ponto.']},
 {id:'kenji',name:'Kenji, do dojo',kind:'mestre',k:0,day:[[250,935],[215,930],[285,938]],night:[[110,835],[104,846]],say:'O sapo salta antes de cortar. Olhe os pés, não a espada.',lines:['Mais uma vez!','Joelhos firmes!','Respire. Agora corte.']},
 {id:'lian',name:'Lian das Sedas',kind:'gueixa',k:1,day:[[-236,945],[-200,950]],night:[[90,842],[80,850]],say:'Seda de lua, papel de arroz, segredo de família. Só o segredo não está à venda.',lines:['Toque, é de verdade!','Azul combina com você.','Última peça!']},
 {id:'bao',name:'Monge Bao',kind:'monge',k:1,day:[[-20,740],[30,742],[0,752]],night:[[0,738]],say:'Doze sinos dormem pelo império. Toque um e ele se lembra de você.',lines:['Om…','O sino ouve.','Varrer também é rezar.']},
 {id:'yun',name:'Yun, a pipeira',kind:'crianca',k:0,day:[[-90,880],[-30,930],[60,900],[-60,840]],night:[[60,850],[70,858]],say:'Minha pipa viu um dragão! Ele piscou para ela.',lines:['Mais linha!','Olha lá em cima!','Não prende no telhado!']},
 {id:'tao',name:'Tao, pescador',kind:'pescador',k:0,day:[[-140,1000],[-100,1008]],night:[[-120,1000]],say:'Dizem que uma carpa do lago virou rainha. Eu só pesco as pequenas.',lines:['Shh… mordeu.','Era deste tamanho!','Paciência.']},
 {id:'guarda1',name:'Patrulha',kind:'mestre',k:1,day:[[-70,800],[90,800],[90,960],[-70,960]],night:[[-60,790],[60,790]],say:'Pela Muralha só se passa nos portões. São três.',lines:['Tudo em ordem.','Quem vem lá?','Portões abertos.']}
]
const quests=[
 {id:'maneiras',title:'Boas maneiras',text:'Converse com Kenji, Monge Bao e Lian das Sedas no Porto de Lótus.',goal:3,gold:120,xp:400,talk:['kenji','bao','lian']},
 {id:'sapos',title:'O brejo desafinado',text:'Derrote 8 Sapos samurais nos Arrozais de Espelho, a oeste do porto.',goal:8,gold:220,xp:900,kill:'Sapo samurai'},
 {id:'sinos',title:'Sinos adormecidos',text:'Toque 5 dos 12 sinos de oração espalhados pelo império.',goal:5,gold:320,xp:1300,digs:true},
 {id:'oni',title:'Máscaras vermelhas',text:'Derrote 8 Oni rubros na floresta além da Grande Muralha.',goal:8,gold:380,xp:1800,kill:'Oni rubro'},
 {id:'torre',title:'A torre que respira',text:'Suba a Torre de Jade, na Cidade Proibida.',goal:1,gold:600,xp:2800,done:'torre'},
 {id:'dragao',title:'Aquele que piscou',text:'Vença Tianlong com um grupo, nos Picos do Dragão.',goal:1,gold:1000,xp:5000,done:'tianlong'}
]
const spots=[[-760,900],[620,880],[150,400],[-560,220],[760,120],[1260,440],[-990,330],[-1130,-200],[-480,-420],[420,-520],[830,-570],[-1190,190]]
const treasures=spots.map(([x,y],i)=>({i,x,y,isle:0}))
const ships=[
 {name:'Junco Dourado',port:'Baía dos Corsários',room:30,x:-230,y:150,price:90,captain:'Mestre Han'},
 {name:'Garça Branca',port:'Ondália',room:20,x:-556,y:-74,price:110,captain:'Capitã Hana'}
]
const gates={torre:{isle:10,x:330,y:-450},tianlong:{isle:11,x:960,y:-530}}
const prize={gold:180,xp:900,rank:4}
const events=[
 {kind:'festival',label:'FESTIVAL DAS LANTERNAS',note:'Festival das Lanternas no ',isles:[0],lights:8,call:()=>'❖ Festival das Lanternas no Porto de Lótus! Solte as oito.',prize:{gold:140,xp:700,rank:4}},
 {kind:'sombras',label:'CLÃ DAS SOMBRAS',note:'Clã das Sombras em ',isles:[3,5,2,4],spawn:'ninja',many:6,tier:7,element:4,boss:'sombra',call:z=>'❖ O Clã das Sombras cercou '+z.name+'!',gone:'❖ O Clã das Sombras sumiu na fumaça.',win:'❖ O Mestre das Sombras caiu!',prize},
 {kind:'caravana',label:'CARAVANA DA SEDA',note:'Caravana da Seda no ',isles:[0],trade:true,call:()=>'❖ A Caravana da Seda chegou ao Porto de Lótus. Fale com Lian.'},
 {kind:'jiangshi',label:'NOITE DOS JIANGSHI',note:'Jiangshi no ',isles:[0],spawn:'jiangshi',many:9,tier:6,element:4,call:()=>'❖ Os Jiangshi saltam em direção ao Porto de Lótus!',gone:'❖ O galo cantou. Os Jiangshi voltaram para a terra.',win:'❖ O Porto de Lótus está salvo!',prize}
]
const trades=[
 {name:'8 Runas de raio',price:160,give:[[14,8]]},
 {name:'2 Núcleos ancestrais',price:520,give:[[16,2]]},
 {name:'15 Poções',price:120,give:[[6,15]]}
]
// Oito lanternas por festival. A conta é a mesma no servidor e no navegador.
const lightsAt=slot=>Array.from({length:8},(_,i)=>{
 for(let j=0;j<30;j++){const a=i*.785+slot*.37+j*.11,r=.45+((slot*7+i*3+j)%5)*.09,x=Math.round(islands[0].x+islands[0].rx*r*Math.cos(a)),y=Math.round(islands[0].y+islands[0].ry*r*Math.sin(a));if(open(x,y))return {i,x,y}}
 return {i,x:dock.land[0],y:dock.land[1]-60-i*8}
})
const halls=[
 {name:'Salão dos Guerreiros',open:(x,y)=>Math.abs(x)<240&&Math.abs(y)<120},
 {name:'Jardim dos Espelhos',open:(x,y)=>Math.abs(x)+Math.abs(y)*1.5<300&&Math.abs(x)<232&&Math.abs(y)<128},
 {name:'Dojo do Equilíbrio',open:(x,y)=>(x/232)**2+(y/140)**2<1},
 {name:'Trono da Raposa',open:(x,y)=>Math.abs(x)<215&&Math.abs(y)<132&&Math.abs(x)+Math.abs(y)<300},
 {name:'Céu do Dragão',open:(x,y)=>(x/345)**2+(y/210)**2<1&&y>-135}
]
const land=(x,y)=>on(coast,x,y,.97)
function open(x,y){
 if(!land(x,y)&&!segment(x,y,pier))return false
 return !wet(x,y)&&!walled(x,y)&&!buildings.some(([,a,b,w,h])=>Math.abs(x-a)<=w&&Math.abs(y-b)<=h)
}
const near=(x,y)=>islands.reduce((a,z)=>{const d=Math.hypot((x-z.x)/z.rx,(y-z.y)/z.ry);return d<a.d?{d,z}:a},{d:Infinity}).z
// Cada sino pertence à região onde está.
for(const s of treasures)s.isle=near(s.x,s.y).i
rules.jade={index:1,key:'jade',tag:'jade',name:'Império de Jade',mark:'❖',room:ROOM,deck:DECK,expedition:EXPEDITION,level:30,crossing:30000,
 islands,creatures,giants,ferries:[],bars:[],pier,buildings,folk,folkAt,quests,treasures,ships,gates,halls,events,trades,lightsAt,day:DAY,dock,
 port:{x:0,y:830},lairs:{general:[60,-20],carpa:[60,-110],reioni:[-40,-20],anciao:[60,10]},coast,river,lake,wall,bridges,portals:gates_,RIVER,WALL,wet,
 leave:'Daqui só se sai de barco. Fale com a capitania no cais.',
 refuse:'O Império recebe quem já sabe cair em pé.',work:'Sem moedas? Então cante para o vento.',
 keeper:'bao',giver:'mei',giverHint:'Senhora Mei entrega as recompensas, na casa de chá.',merchant:'lian',merchantHint:'Fale com Lian, nas sedas.',
 dig:{near:'Chegue mais perto do sino.',again:'Este sino já conhece você.',found:'O sino respondeu!',verb:'Tocar'},
 save:{tale:'jadeTale',digs:'jadeBells',buy:'jadeBuy',title:'jadeTitle',lights:'jadeLights'},title:'Amigo do Dragão',
 haven:{i:'lotus',name:'Porto de Lótus',x:0,y:860,radius:330},
 shore:(z,a,k)=>shore(z,a,k),edge:rules.realmTools.edge,on,land,
 at:(x,y)=>land(x,y)?near(x,y):null,near,open,
 deckOpen:(x,y)=>Math.abs(x)<195&&Math.abs(y)<62-Math.max(0,Math.abs(x)-110)*.35-4&&!(Math.abs(x-10)<11&&Math.abs(y)<9)}
rules.realms.push(rules.jade)
}
