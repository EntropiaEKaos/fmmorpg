// Profundezas: o continente embaixo das Terras do Sul. Dados e geometria compartilhados entre servidor e navegador.
// Carregue depois de umbra.js e mountains.js. Regras em isles.mjs, arte em deep-art.js e deep-draw.js.
{
const ROOM=70,DECK=71,{segment,folkAt,DAY,EXPEDITION,edge}=rules.realmTools
const STEP=570,W=1430,H=1430
// nome | coluna | fileira | grau | elemento | escuro | claro | brilho | luz própria (0 a 1) | chão | objetos | clima | nativos | colosso
const islands=`
Vila Candeia|2|0|0|5|#4a3c34|#7c6850|#ffc86a|.5|laje|escora,barrilpo,lampiaomina|vagalume||
Grutas de Calcário|0|0|2|3|#5a5650|#8e887c|#e8f0ff|.15|laje|estalagmite,colunacal,estalagmite|poeira|gotejador,catador|
Galeria dos Morcegos|1|0|2|5|#3a3440|#5c5464|#c8a0ff|0|placa|estalagmite,guano,colunacal|poeira|revoada,vampirao|
Mina Abandonada|3|0|3|3|#4a3a2c|#74604a|#ffb84a|.25|tabua|escora,vagao,barrilpo|poeira|mineiro,dinamiteiro|
Jardim de Cogumelos|4|0|3|4|#3c3048|#64507a|#ff9ae0|.45|musgo|cogumelao,cogumelo,cogumelao|esporo|cogumelante,gosmaesporo|micelia
Gruta dos Ventos|0|1|4|2|#465262|#7488a0|#d8f0ff|.3|placa|estalagmite,totemvento,colunacal|poeira|ecoerrante,yetinho|
Raízes do Mundo|1|1|4|4|#3e2e20|#6a5036|#b8e070|.2|raiz|raizpendente,raizes,cogumelo|vagalume|raizagarra,capataz|
Lago Cego|2|1|5|2|#1e3a48|#3a6474|#7affea|.35|agua|estalagmite,juncolume,colunacal|bolha|peixelume,caranguejocego|leviata
Galerias de Cobre|3|1|5|1|#4e3a2c|#8a5c3c|#5ae0b8|.2|veia|veiocobre,escora,vagao|poeira|golemcobre,kcapataz|
Teias Profundas|4|1|5|5|#322c38|#544a5e|#e8e0ff|0|teia|teiao,casulo,teiao|poeira|teceloapalida,casulovivo|teceloa
Cemitério de Fósseis|0|2|7|3|#6a5a44|#a08a68|#ffe8b0|.15|osso|fossilparede,costela,estalagmite|poeira|fossildesperto,escavador|
Floresta Fosforescente|1|2|7|4|#1c3a38|#2f6258|#60ffc8|.7|musgo|cogumelao,juncolume,lumen|vagalume|lumedanca,cacadorcogu|
Salão de Gelo Azul|2|2|7|2|#3a5c80|#74a4cc|#c8f4ff|.5|gelo|picogelo,colunagelo,picogelo|neve|estilhaco,trollgelado|
Cavernas de Sal|3|2|8|3|#8a7e80|#c4b4b2|#ffd8d0|.45|laje|cristalsal,sal,cristalsal|poeira|guardasal,lagartosal|
Forno de Magma|4|2|8|1|#3a2020|#6a3428|#ff7a2c|.6|veia|fumarola,vulcao,fumarola|brasa|brasino,salaforja|
Colmeia de Quitina|0|3|9|4|#4a3a1c|#80662c|#ffd84a|.3|favo|ovos,favopilar,ovos|esporo|soldadoquitina,operariaacida|quitina
Poços de Piche|1|3|9|5|#1e1a1c|#383034|#b08aff|0|lodo|bolhapiche,ossada,bolhapiche|nevoa|homempiche,polvopiche|
Geodo Gigante|2|3|10|3|#3e2c60|#70509c|#e0a0ff|.75|cristais|cristalao,ametista,cristalao|estrela|ametistino,golemgeodo|drusa
Cidade Anã Perdida|3|3|10|1|#4a4640|#7c766a|#ffb050|.35|xadrez|colunaana,estatuaana,forjaana|brasa|sentinela,automato|martelo
Rio de Mercúrio|4|3|10|3|#4c545c|#8a98a4|#f0f8ff|.4|escama|gotaprata,estalagmite,gotaprata|poeira|gotaviva,espelhado|
Ninho das Minhocas|0|4|12|3|#5a3e34|#8e6450|#ffa0a0|.05|espiral|tunelminhoca,ovos,tunelminhoca|areia|broca,cuspideira|minhocamae
Ossário dos Titãs|1|4|12|5|#544c48|#8c8074|#d0ffb0|.1|osso|fossilparede,ossada,costela|nevoa|carniceiro,coletorossos|
Caverna do Sol Interior|2|4|13|4|#4a6a30|#84a850|#fff0a0|1|grama|samambaia,palmafossil,flor|folha|raptorsol,girafera|
Jardim de Diamante|3|4|13|2|#4a6478|#8cb4c8|#ffffff|.8|cristais|diamante,cristalao,diamante|estrela|lapidario,besourodiamante|
Raiz da Montanha|4|4|14|1|#2c2228|#54404a|#ff5a3a|.45|veia|punhobasalto,fumarola,runa|brasa|magmante,bloco|tita
`.trim().split('\n').map((line,i)=>{
 const [name,col,row,tier,element,base,light,accent,glow,ground,props,weather,fauna,colossus]=line.split('|'),c=+col,r=+row
 return {i,name,col:c,row:r,x:Math.round((c-2)*STEP+34*Math.sin(i*2.7+1)),y:Math.round((r-2)*STEP+30*Math.cos(i*3.1)),rx:i?212+i*37%24:250,ry:i?186+i*29%24:214,tier:+tier,level:[8,15,25,35,45][r],element:+element,base,light,accent,glow:+glow,ground,props:props.split(','),weather,fauna:fauna?fauna.split(','):[],colossus:colossus||null,seed:i*1.3+.2}
})
islands[0].x=0
// Túneis entre salões vizinhos: [a, b, meia-largura].
const links=[[1,2],[2,0],[0,3],[3,4],[5,6],[6,7],[8,9],[1,5],[0,7],[3,8],[4,9],[10,11],[11,12],[12,13],[6,11],[7,12],[9,14],[16,17],[17,18],[18,19],[10,15],[12,17],[13,18],[14,19],[15,16],[20,21],[21,22],[22,23],[23,24],[15,20],[17,22],[19,24]]
const tunnels=links.map(([a,b],i)=>{const A=islands[a],B=islands[b];return {i,a,b,line:[A.x,A.y,B.x,B.y,38+i*7%11]}})
// Borda irregular de cada salão.
const wave=(z,a)=>1+.075*Math.sin(3*a+z.seed*2)+.05*Math.sin(5*a+z.seed*5)+.03*Math.sin(9*a+z.seed)
const depth=(z,x,y)=>{const u=(x-z.x)/z.rx,v=(y-z.y)/z.ry;return Math.hypot(u,v)/wave(z,Math.atan2(v,u))}
const on=(z,x,y,k=1)=>depth(z,x,y)<k
const near=(x,y)=>{let best=islands[0],d=1e9;for(const z of islands){const n=Math.hypot((x-z.x)/z.rx,(y-z.y)/z.ry);if(n<d){d=n;best=z}}return best}
const shore=(z,a,k=1)=>{const r=k*wave(z,a);return [Math.round(z.x+z.rx*r*Math.cos(a)),Math.round(z.y+z.ry*r*Math.sin(a))]}
const [vx,vy]=[islands[0].x,islands[0].y]
const buildings=[['salaodocapataz',vx,vy-76,50,18],['tavernafunda',vx-138,vy-22,46,16],['ferrariafunda',vx+140,vy-20,44,16],['silocogumelo',vx-108,vy+92,26,14],['elevador',vx+112,vy+94,28,14]]
// O teste de chão é repetido milhares de vezes por segundo: cada casinha de 4 passos é calculada uma vez.
const G=4,N=Math.ceil(W*2/G),grid=new Uint8Array(N*Math.ceil(H*2/G))
const floor=(x,y)=>on(near(x,y),x,y)||tunnels.some(t=>segment(x,y,t.line))
const solid=(x,y)=>{
 const i=Math.floor((x+W)/G),j=Math.floor((y+H)/G),k=j*N+i;if(!(i>=0&&i<N&&k>=0&&k<grid.length))return false
 if(!grid[k]){const u=i*G+G/2-W,v=j*G+G/2-H;grid[k]=floor(u,v)&&!buildings.some(([,a,b,w,h])=>Math.abs(u-a)<=w&&Math.abs(v-b)<=h)?1:2}
 return grid[k]===1
}
// Bocas: cada uma liga um lugar do mundo aberto ao salão que fica embaixo dele.
const peak=i=>rules.mountains[i].peaks[0],mouth=(name,isle,at,back,angle,k=.8)=>{const z=islands[isle],exit=shore(z,angle*Math.PI/180,k);return {name,isle,room:0,x:at[0],y:at[1],back,exit,land:[Math.round(z.x+(exit[0]-z.x)*.72),Math.round(z.y+(exit[1]-z.y)*.72)],level:z.level}}
const foot=(i,name,isle,angle=-128)=>({...mouth(name,isle,rules.peakFront(peak(i),1.03),rules.peakFront(peak(i),1.36),angle),peak:peak(i).id})
const mouths=[
 mouth('Gruta do Cedro',0,[-180,690],[-168,738],-128),
 foot(0,'Boca do Chá',0,-52),foot(1,'Boca dos Menires',2),foot(2,'Boca Rubra',8),foot(3,'Boca do Vento',5),foot(4,'Boca do Gelo Azul',12),
 foot(5,'Boca de Fogo',14),foot(6,'Boca dos Olhos',16),foot(7,'Boca de Ametista',17),foot(8,'Boca dos Ossos',21),foot(9,'Boca do Céu Partido',23)
].map((m,i)=>({...m,i}))
// Vagonetes: atravessam a rocha em linha reta, de salão a salão.
const ferries=[[0,12],[1,10],[4,14],[12,22],[15,21],[14,23]].map(([a,b],i)=>{
 const stop=(z,o)=>{const t=Math.atan2((o.y-z.y)/z.ry,(o.x-z.x)/z.rx);for(let n=0;n<40;n++){const a=t+.62+n*.11,q=shore(z,a,.76);if(solid(...q)&&!tunnels.some(k=>segment(q[0],q[1],[...k.line.slice(0,4),k.line[4]+42]))&&mouths.every(m=>Math.hypot(m.exit[0]-q[0],m.exit[1]-q[1])>120)&&buildings.every(b=>Math.hypot(b[1]-q[0],b[2]-q[1])>78))return q}return shore(z,t,.6)}
 return {i,a,b,from:stop(islands[a],islands[b]),to:stop(islands[b],islands[a])}
})
// Um veio raro por salão.
const treasures=islands.slice(1).map((z,i)=>{for(let n=0;n<60;n++){const q=shore(z,z.seed*2.4+n*.37,.68-n%4*.06);if(solid(...q)&&tunnels.every(k=>!segment(q[0],q[1],[...k.line.slice(0,4),k.line[4]+20]))&&ferries.every(f=>[f.from,f.to].every(a=>Math.hypot(a[0]-q[0],a[1]-q[1])>90))&&mouths.every(m=>Math.hypot(m.exit[0]-q[0],m.exit[1]-q[1])>95))return {i,x:q[0],y:q[1],isle:z.i}}return {i,x:z.x,y:z.y,isle:z.i}})
// chave: nome, corpo, cores, variação, alcance do golpe (0 = corpo a corpo). Corpo "bicho" usa a oficina de wild-art.js.
const creatures={
 gotejador:['Gotejador','bicho',['#a8a294','#d8d0c0','#8ad0ff'],'pedra olhao espinho',0],
 catador:['Kobold catador','kobold',['#a8623c','#5a4636','#ffd86a'],0,0],
 revoada:['Revoada','bats',['#3a2f48','#6a5478','#ff6a8a'],0,0],
 vampirao:['Vampirão-de-teto','bicho',['#4a2c38','#8a4a58','#ffd0d0'],'voador membrana orelha dente garra',0],
 mineiro:['Mineiro esquecido','miner',['#5a4a3c','#e0d4bc','#ffd86a'],0,0],
 dinamiteiro:['Kobold dinamiteiro','kobold',['#8a7a3c','#6a2c2c','#ff8a3a'],1,130],
 cogumelante:['Cogumelante','shroom',['#e8dcc8','#c8486a','#ffe0f0'],0,0],
 gosmaesporo:['Gosma-esporo','ooze',['#a858b8','#e0a0f0','#ffe0ff'],0,0],
 ecoerrante:['Eco errante','echo',['#8ab0d0','#d8f0ff','#ffffff'],0,140],
 yetinho:['Yeti-menino','bicho',['#dce4ec','#8aa0b8','#5ac0ff'],'bipede grande garra barba cornos',0],
 raizagarra:['Raiz-agarra','bicho',['#5a4228','#8ab04a','#ffe060'],'planta dente musgo',0],
 capataz:['Toupeira-capataz','mole',['#4e4048','#e0a088','#ffd86a'],0,0],
 peixelume:['Peixe-lume andarilho','lume',['#2c5464','#7aa8a8','#8affea'],0,0],
 caranguejocego:['Caranguejo-cego','bicho',['#c8d0cc','#7a9aa0','#ff9ab0'],'caranguejo placa cristal',0],
 golemcobre:['Golem de cobre','golem',['#b06a3c','#4ab094','#aaffe0'],0,0],
 kcapataz:['Kobold feitor','kobold',['#6a4a7a','#c8903c','#ffe08a'],2,0],
 teceloapalida:['Tecelã-pálida','bicho',['#d8d0dc','#7a6a88','#ff5a7a'],'aranha perna pinta dente',0],
 casulovivo:['Casulo vivo','bicho',['#e8e4e0','#a89ab0','#c86aff'],'bolha perna olhos',130],
 fossildesperto:['Fóssil desperto','bicho',['#a08a64','#e8dcb8','#ffb050'],'dino osso dente',0],
 escavador:['Escavador fantasma','miner',['#5a84a0','#c8e8f8','#8affff'],1,0],
 lumedanca:['Lume-dançante','bicho',['#3ab09a','#a0ffe0','#fff0a0'],'medusa lanterna brilho',130],
 cacadorcogu:['Caçador-cogumelo','shroom',['#c8e0c0','#2a9a8a','#a0ffd8'],1,0],
 estilhaco:['Estilhaço de gelo','shardling',['#8ad0f0','#e0f8ff','#ffffff'],0,130],
 trollgelado:['Troll gelado','bicho',['#5a86a8','#d8f0ff','#ffe06a'],'bipede grande curvo garra presa cristal',0],
 guardasal:['Guarda de sal','golem',['#e0d0cc','#f8f0ec','#ff9a9a'],1,0],
 lagartosal:['Lagarto-salino','bicho',['#c8a8a0','#fff0e8','#ff7a6a'],'lagarto grande placa cristal dente',0],
 brasino:['Brasino','magmin',['#5a2a20','#ff8a2c','#ffe07a'],0,130],
 salaforja:['Salamandra-forja','bicho',['#7a2c20','#ffa03c','#fff0a0'],'lagarto grande chama cornos',0],
 soldadoquitina:['Soldado de quitina','chitin',['#8a5a1c','#e0b83c','#ff5a3a'],0,0],
 operariaacida:['Operária ácida','chitin',['#5a7a2c','#b8e04a','#eaff9a'],1,130],
 homempiche:['Homem-de-piche','ooze',['#2a2428','#5a4a5c','#c8a0ff'],1,0],
 polvopiche:['Polvo-de-piche','bicho',['#241e28','#6a4a7a','#e0b0ff'],'polvo dente olhos',130],
 ametistino:['Ametistino','shardling',['#a060d8','#e8b8ff','#ffffff'],1,140],
 golemgeodo:['Golem-geodo','golem',['#6a6070','#c07af0','#f8d8ff'],2,0],
 sentinela:['Sentinela de pedra','golem',['#8a8478','#e0a83c','#ffd86a'],3,0],
 automato:['Autômato a vapor','drill',['#a07038','#5a5a64','#ff9a4a'],0,0],
 gotaviva:['Gota-prata','ooze',['#a8b4c0','#f0f8ff','#5a8aff'],2,0],
 espelhado:['Espelhado','bicho',['#b8c8d4','#ffffff','#6ac0ff'],'fantasma mascara brilho',140],
 broca:['Minhoca-broca','worm',['#c87a6a','#7a3c38','#ffe0c0'],0,0],
 cuspideira:['Minhoca-cuspideira','worm',['#9aa84a','#5a6a2c','#e8ff8a'],1,150],
 carniceiro:['Carniceiro-pálido','bicho',['#d8ccc0','#8a6a64','#ff4a4a'],'quad grande caveira osso garra juba',0],
 coletorossos:['Coletor de ossos','miner',['#4a5040','#e8dcc0','#d0ff8a'],2,0],
 raptorsol:['Raptor-solar','bicho',['#e0902c','#fff0a0','#ff4a2c'],'dino crista dente brilho listra',0],
 girafera:['Girassol-fera','bicho',['#5a9a3c','#ffd040','#fff8c0'],'planta floreira dente',0],
 lapidario:['Lapidário','shardling',['#c8f0ff','#ffffff','#ff9af0'],2,150],
 besourodiamante:['Besouro-diamante','bicho',['#5a88a0','#e8ffff','#ffffff'],'inseto garra casco cristal cornos',0],
 magmante:['Magmante','magmin',['#3a2028','#ff5a3a','#fff0a0'],1,0],
 bloco:['Punho de basalto','bicho',['#4a4048','#8a5a5a','#ff6a3a'],'pedra flutua cristal dente',0]
}
const giants={
 micelia:['Vovó Micélia','mycelia',['#e8dcc8','#c8486a','#ff9ae0'],0],
 leviata:['Leviatã Cego','blindserpent',['#4a7a88','#c8f0ec','#7affea'],0],
 teceloa:['Teceloa, a Rainha das Teias','weaver',['#3c3048','#d8d0e8','#ff5a8a'],0],
 quitina:['Rainha Quitina','antqueen',['#8a5a1c','#e8c04a','#ff6a3a'],0],
 drusa:['Drusa, o Coração do Geodo','geode',['#5a5062','#b06af0','#f8c8ff'],0],
 martelo:['Martelo-Mor, o Rei de Pedra','dwarfking',['#8a8478','#e0a83c','#ffb050'],0],
 minhocamae:['Bocarra, a Minhoca-Mãe','wormmother',['#c87a6a','#6a2c30','#ffe0c0'],0],
 tita:['Titã da Montanha','titan',['#4a3e46','#8a7078','#ff5a3a'],0],
 barao:['Barão Kobold','kobaron',['#a8623c','#8a2c4a','#ffd86a'],0],
 breu:['Breu','tarbeast',['#1e1a20','#5a4a6a','#c8a0ff'],0]
}
const folk=[
 {id:'lume',name:'Capataz Lume',kind:'mineira',k:0,day:[[vx,vy-38],[vx+38,vy-30],[vx-36,vy-32]],night:[[vx+6,vy-36]],say:'Aqui embaixo o mapa é a parede. Encoste a mão e siga. E leve luz, sempre leve luz.',lines:['Capacete na cabeça!','Conta de novo: entraram nove.','Olha a cabeça!']},
 {id:'trilho',name:'Seu Trilho',kind:'mineira',k:1,day:[[vx-42,vy+44],[vx-70,vy+34]],night:[[vx-54,vy+40]],say:'Os vagonetes são do tempo do meu bisavô. O freio também. Segure firme.',lines:['Próximo vagonete!','Óleo resolve quase tudo.','Escutou? É a rocha se ajeitando.']},
 {id:'ferrugem',name:'Bigorna, a ferreira',kind:'ana',k:0,day:[[vx+140,vy+12],[vx+112,vy+16]],night:[[vx+128,vy+14]],say:'Metal de superfície é mole. Este aqui dormiu mil anos embaixo de uma montanha.',lines:['Bate, vira, bate.','Quente ainda!','Isso aí é cobre bom.']},
 {id:'pipoca',name:'Pipoca, a mercadora',kind:'koboldinha',k:0,day:[[vx-138,vy+16],[vx-104,vy+20]],night:[[vx-122,vy+18]],say:'Kobold honesta, sim senhor! Só vendo coisa que ninguém está procurando.',lines:['Quase novo!','Brilha no escuro!','Não morde. Quase.']},
 {id:'eco',name:'Eco',kind:'koboldinha',k:1,day:[[vx-10,vy+70],[vx+60,vy+62],[vx+14,vy+118],[vx-60,vy+76]],night:[[vx+30,vy+66],[vx+40,vy+72]],say:'Se você gritar o seu nome na Gruta dos Ventos, ele volta com sotaque.',lines:['Oi! …oi! …oi!','Te peguei!','Quem apagou a luz?']},
 {id:'granito',name:'Vó Granito',kind:'ana',k:1,day:[[vx+66,vy+36],[vx+84,vy+44]],night:[[vx+74,vy+40]],say:'Os anões cavaram até ouvir um coração batendo. Aí pararam. Aí correram.',lines:['No meu tempo era mais fundo.','A montanha está acordada.','Come mais, menino.']}
]
const quests=[
 {id:'candeia',title:'Quem mora no escuro',text:'Converse com Seu Trilho, Bigorna e Vó Granito na Vila Candeia.',goal:3,gold:90,xp:260,talk:['trilho','ferrugem','granito']},
 {id:'kobolds',title:'Mãos leves',text:'Derrote 8 Kobolds catadores nas Grutas de Calcário, a oeste da vila.',goal:8,gold:150,xp:600,kill:'Kobold catador'},
 {id:'veios',title:'Cada salão tem o seu',text:'Minere 6 veios raros. Há um em cada salão.',goal:6,gold:260,xp:1100,digs:true},
 {id:'lago',title:'Alguma coisa nada no escuro',text:'Derrote o Leviatã Cego, no Lago Cego, ao sul da vila.',goal:1,gold:420,xp:2000,kill:'Leviatã Cego'},
 {id:'ana',title:'O que os anões ouviram',text:'Derrote 8 Autômatos a vapor na Cidade Anã Perdida.',goal:8,gold:700,xp:3800,kill:'Autômato a vapor'},
 {id:'tita',title:'O coração da montanha',text:'Derrote o Titã da Montanha, no salão mais fundo do leste.',goal:1,gold:1500,xp:8000,kill:'Titã da Montanha'}
]
const events=[
 {kind:'soterrados',label:'MINEIROS SOTERRADOS',note:'Mineiros soterrados em ',isles:[3,8,13],lights:8,call:z=>'⛏ O teto cedeu! Oito mineiros estão presos em '+z.name+'.',prize:{gold:160,xp:900,rank:3}},
 {kind:'saque',label:'SAQUE DOS KOBOLDS',note:'Saque dos kobolds em ',isles:[1,3,8],spawn:'dinamiteiro',many:7,tier:4,element:1,boss:'barao',call:z=>'⛏ O Barão Kobold saqueia '+z.name+'!',gone:'⛏ O Barão Kobold fugiu com os bolsos cheios.',win:'⛏ O Barão Kobold largou tudo e correu!',prize:{gold:200,xp:1200,rank:4}},
 {kind:'feira',label:'CARAVANA DO FUNDO',note:'Caravana do Fundo na ',isles:[0],trade:true,call:()=>'⛏ A Caravana do Fundo chegou à Vila Candeia. Fale com Pipoca.'},
 {kind:'breu',label:'O BREU SUBIU',note:'O Breu subiu em ',isles:[16,10,21],spawn:'homempiche',many:7,tier:10,element:5,boss:'breu',call:z=>'⛏ O Breu subiu dos poços em '+z.name+'!',gone:'⛏ O Breu voltou para o fundo.',win:'⛏ O Breu secou!',prize:{gold:340,xp:2400,rank:6}}
]
// Salões das Fendas. rifts.js escolhe o tema de cada um.
const halls=[
 {name:'Galeria Partida',open:(x,y)=>Math.abs(x)<236&&Math.abs(y)<112+10*Math.sin(x/37)},
 {name:'Encruzilhada',open:(x,y)=>Math.abs(x)<230&&Math.abs(y)<70||Math.abs(x)<150&&Math.abs(y)<128},
 {name:'Poço Redondo',open:(x,y)=>(x/228)**2+(y/136)**2<1},
 {name:'Câmara Funda',open:(x,y)=>(x/262)**2+(y/158)**2<1+.06*Math.cos(5*Math.atan2(y,x))}
]
const trades=[
 {name:'12 Runas do vazio',price:420,give:[[10,12]]},
 {name:'20 Ervas',price:60,give:[[1,20]]},
 {name:'25 Poções',price:180,give:[[6,25]]}
]
const lightsAt=slot=>{const n=events.length,cfg=events[((slot%n)+n)%n],z=islands[cfg.isles[Math.floor(slot/n)%cfg.isles.length]]
 return Array.from({length:8},(_,i)=>{for(let j=0;j<40;j++){const q=shore(z,i*.785+slot+j*.13,.42+((slot+i*3+j)%5)*.09);if(solid(...q))return {i,x:q[0],y:q[1]}}return {i,x:z.x,y:z.y}})}
rules.deep={index:4,key:'fundo',tag:'fundo',name:'Profundezas',mark:'⛏',room:ROOM,deck:DECK,expedition:EXPEDITION,level:8,crossing:0,strict:true,eternal:.8,dry:true,sky:'⛏ SUBTERRÂNEO',W,H,
 islands,tunnels,creatures,giants,ferries,bars:[],buildings,folk,folkAt,quests,treasures,ships:[],gates:{fenda:{x:vx+216,y:vy+58,isle:0}},halls,events,trades,lightsAt,day:DAY,mouths,wave,depth,
 dock:{x:mouths[0].exit[0],y:mouths[0].exit[1],reach:0,land:mouths[0].land,guard:mouths[0].exit[1]},port:{x:vx,y:vy+20},lairs:{},
 row:{air:'Nos trilhos',ms:7,rail:true,lost:'Procure um vagonete.',far:'Aproxime-se do vagonete.',go:z=>'O vagonete leva você a: '+z.name+'.'},
 lost:'Não há túnel daqui até lá.',leave:'Daqui só se sai pelas bocas de caverna.',refuse:'O ar frio que sai da boca faz você recuar.',
 keeper:'trilho',giver:'lume',giverHint:'Capataz Lume entrega as recompensas, na Vila Candeia.',merchant:'pipoca',merchantHint:'Fale com Pipoca, na taverna.',
 dig:{near:'Chegue mais perto do veio.',again:'Este veio você já tirou.',found:'Veio raro!',verb:'Minerar'},
 lightText:{near:'Chegue mais perto dos escombros.',again:'Este mineiro já está a salvo.',all:'Todos a salvo!',one:'Mineiro resgatado'},
 save:{tale:'deepTale',digs:'deepVeins',buy:'deepBuy',title:'deepTitle',lights:'deepLights'},title:'Coração de Pedra',
 haven:{i:'lume',name:'Vila Candeia',x:vx,y:vy,radius:200},shore,edge,on,
 at:(x,y)=>floor(x,y)?near(x,y):null,near,open:solid,solid,deckOpen:()=>false}
rules.realms.push(rules.deep)
}
