// Céu de Éldor: ilhas soltas acima das nuvens. Dados e geometria compartilhados entre servidor e navegador.
// Carregue depois de deep.js. Regras em isles.mjs, voo em wings.js, torre em tower-boss.mjs, arte em sky-art.js e sky-draw.js.
{
const ROOM=80,DECK=81,W=1740,H=1420,{on,shore,folkAt,DAY,EXPEDITION,edge}=rules.realmTools
// Não há ponte: de uma ilha a outra só se vai voando ou no dorso de uma baleia-nuvem.
// nome | x | y | rx | ry | grau | elemento | escuro | claro | brilho | chão | objetos | clima | nativos | colosso
const islands=`
Porto das Nuvens|0|40|300|230|0|0|#6a8a5a|#a8c878|#ffe9a0|grama|bandeira,flor,carvalho|pena||
Pomar de Vento|690|-330|275|205|5|0|#5a8a4a|#98c860|#ffb0a0|folhas|outono,flor,parreira|folha|cataventinho,ladraodefruta|
Ninhal dos Grifos|-690|-330|280|210|5|0|#8a7850|#c8b078|#fff0b0|duna|ovo,tronco,rocha|pena|grifinho,harpiaocre|
Campo das Pipas|60|660|290|205|6|3|#4a8a8a|#88c8b8|#ffe07a|grama|estandarte,moinho,flor|borboleta|pipaviva,espantavento|
Jardim Suspenso|800|360|280|215|6|5|#3a7a5a|#70b080|#ffb0e8|petala|cerejeira,coluna,floreiras|petala|florete,ninfaheras|
Cachoeira sem Fundo|-800|400|285|215|7|2|#2f6a80|#68a8b8|#c8ffff|agua|junco,rocha,nenufar|bolha|garcavidro,sapotrova|
Ruínas Aladas|-20|-830|290|205|8|5|#7a7890|#b0b0c4|#c8d8ff|laje|coluna,estatua,arco|poeira|gargulaclara,sentinelaalada|
Forja do Raio|1380|-40|270|215|9|3|#3c4060|#646c90|#fff07a|placa|parraios,engrenagem,obsidiana|raio|centelhao,martelonimbo|
Ilha da Lua|-1380|-20|270|215|9|4|#34386a|#6068a0|#e8e8ff|cratera|cratera,obelisco,lumen|estrela|coelholunar,sonambulo|
Cemitério de Balões|860|-1080|285|205|10|1|#6a5048|#a07c68|#ffb86a|cinza|balaovelho,mastro,sucata|fumaca|baloeiro,fuligem|
Jardim do Sol|720|1080|285|205|11|1|#a8803a|#e0b858|#fff4a0|terraco|girassolalto,coluna,flor|brasa|leaosolar,abelharainha|
Olho do Furacão|-880|-1080|290|215|12|3|#3a4a68|#6a7ea0|#a8f0ff|escama|parraios,rocha,menir|raio|vendaval,cavaleirotempestade|furacao
`.trim().split('\n').map((line,i)=>{
 const [name,x,y,rx,ry,tier,element,base,light,accent,ground,props,weather,fauna,colossus]=line.split('|')
 return {i,name,x:+x,y:+y,rx:+rx,ry:+ry,tier:+tier,element:+element,base,light,accent,ground,props:props.split(','),weather,fauna:fauna?fauna.split(','):[],colossus:colossus||null,seed:i*1.9+.4}
})
// chave: nome, corpo, cores, peças, alcance do golpe (0 = corpo a corpo). Corpo "bicho" usa a oficina de wild-art.js.
const creatures={
 cataventinho:['Cata-vento arisco','bicho',['#d8504a','#f8e8c0','#ffe07a'],'inseto asa antena mini',0],
 ladraodefruta:['Ladrão-de-fruta','bicho',['#7a5a8a','#e8c8a0','#ff9a8a'],'bipede mini redonda rabofino bolsa asinha',0],
 grifinho:['Grifo-moço','bicho',['#c89a4a','#fff0d0','#ffd86a'],'quad asa bicao rabao',0],
 harpiaocre:['Harpia-ocre','bicho',['#a8683a','#f0d8a8','#fff0b0'],'bipede asa crista garra',0],
 pipaviva:['Pipa viva','bicho',['#e8583a','#4ab0c8','#ffe07a'],'raia listra olhao',130],
 espantavento:['Espanta-vento','bicho',['#8a6a3a','#e8d080','#ffe07a'],'bipede chapeu remendo garra',0],
 florete:['Florete-rosa','bicho',['#4a9a5a','#ff9ac8','#ffe0f0'],'planta floreira dente',0],
 ninfaheras:['Ninfa das heras','bicho',['#6ab07a','#e8ffd0','#ffb0e8'],'bipede tunica floreira asinha',130],
 garcavidro:['Garça-de-vidro','bicho',['#a8e0e8','#ffffff','#c8ffff'],'ave perna pescoco crista brilho',0],
 sapotrova:['Sapo-trovador','bicho',['#3a8a9a','#c8f0d0','#ffe07a'],'sapo crista barriga',130],
 gargulaclara:['Gárgula-clara','bicho',['#b0b0c4','#7a7890','#c8d8ff'],'bipede grande membrana cornos garra',0],
 sentinelaalada:['Sentinela alada','bicho',['#8890b0','#e8e8ff','#a8d0ff'],'pedra flutua cristal olhao',140],
 centelhao:['Centelhão','bicho',['#4a5088','#fff07a','#ffffff'],'quad grande juba dente brilho',0],
 martelonimbo:['Martelo-nimbo','bicho',['#6a7098','#d8e0f0','#fff07a'],'bipede grande nevoa placa',0],
 coelholunar:['Coelho-lunar','bicho',['#d8d8f0','#8088c0','#ffe0ff'],'quad orelhao pompom presa brilho',0],
 sonambulo:['Sonâmbulo','bicho',['#484c80','#c8c8f0','#e8e8ff'],'fantasma capuz mascara',140],
 baloeiro:['Baloeiro perdido','bicho',['#8a4a3a','#e8b888','#ffb86a'],'bipede chapeu bolsa barba',150],
 fuligem:['Fuligem viva','bicho',['#3a3034','#8a7068','#ff9a4a'],'bolha bocao olhos',0],
 leaosolar:['Leão-solar','bicho',['#e0a030','#fff0a0','#ff6a2c'],'quad grande juba chama dente',0],
 abelharainha:['Abelha do meio-dia','bicho',['#e8b830','#4a3420','#fff4a0'],'inseto asa listra coroa',130],
 vendaval:['Vendaval','bicho',['#7a94b8','#e8f8ff','#a8f0ff'],'fantasma cornos nevoa bocao',140],
 cavaleirotempestade:['Cavaleiro da tempestade','bicho',['#3a4a70','#c8d8f0','#a8f0ff'],'bipede grande placa coroa membrana',0],
 // Estas só vivem no ar: quem está no chão não alcança nem é alcançado.
 raiacirrus:['Raia-cirro','bicho',['#a8c8e8','#ffffff','#e8f8ff'],'raia brilho',0],
 aguavivavento:['Água-viva do vento','bicho',['#c8a0e8','#f8e8ff','#ffe0ff'],'medusa brilho',130],
 dragaozinho:['Serpe-menor','bicho',['#4a9a8a','#e8e0a0','#ffe07a'],'voador membrana cauda dente cornos',130],
 enguiaraio:['Enguia de trovoada','bicho',['#4a5aa8','#fff07a','#ffffff'],'peixe grande espinho listra dente',140],
 bandoleiro:['Bandoleiro do ar','bicho',['#8a3a4a','#e8c8a0','#ffd86a'],'voador membrana chapeu garra',130],
 corvotrovao:['Corvo-trovão','bicho',['#2c3048','#7a88b0','#a8f0ff'],'ave voa grande bicao crista',0]
}
const AIR=['raiacirrus','aguavivavento','dragaozinho','enguiaraio','bandoleiro','corvotrovao']
const giants={
 furacao:['Furacão, o Primeiro Vento','windking',['#5a7298','#d8ecff','#a8f0ff'],0],
 roca:['Roca, a Ave-Montanha','rocbird',['#b0803a','#f8e8c0','#ffd86a'],0],
 almirante:['Almirante Sem Chão','captain',['#3a3050','#e8b04a','#ffd86a'],1],
 vigia_sol:['Guardiã do Zênite','sunkeeper',['#c89a3a','#fff4d0','#fff4a0'],0]
}
const air=(x,y)=>Math.abs(x)<W&&Math.abs(y)<H
const near=(x,y)=>{let best=islands[0],d=1e9;for(const z of islands){const n=Math.hypot((x-z.x)/z.rx,(y-z.y)/z.ry);if(n<d){d=n;best=z}}return best}
const buildings=[['oficinaasas',-130,-35,52,18],['torredosventos',215,45,34,16],['casadenuvem',-160,130,42,16],['observatorio',150,130,42,18]]
const built=(x,y)=>buildings.some(([,a,b,w,h])=>Math.abs(x-a)<=w&&Math.abs(y-b)<=h)
const solid=(x,y)=>islands.some(z=>on(z,x,y,.95))&&!built(x,y)
// Bandos do ar, no vão entre as ilhas: espécie, lugar e quantos.
const flocks=[['raiacirrus',340,-150,3],['raiacirrus',-360,-120,3],['aguavivavento',430,480,3],['aguavivavento',-390,540,3],['bandoleiro',1070,170,3],['dragaozinho',-1090,190,3],['corvotrovao',330,-640,3],['corvotrovao',-420,-700,3],['enguiaraio',1130,-560,3],['enguiaraio',-1180,-560,3],['dragaozinho',400,1000,2]].map(([key,x,y,n],i)=>({i,key,x,y,n,isle:near(x,y).i||(y<0?1:3)}))
// O ninho da Roca fica no ar aberto, longe de tudo.
const perch={key:'roca',x:1240,y:760,isle:10,tier:10}
// Anéis de vento: atravessar um enche o fôlego e dá um empurrão.
const rings=[[360,-20],[-360,-10],[40,370],[430,250],[-420,300],[330,-390],[-330,-470],[0,-480],[1040,-190],[1120,300],[-1050,-200],[-1110,250],[780,-700],[420,-980],[-450,-980],[420,860],[-480,900],[1200,-640],[-1230,-700],[1130,640]].map(([x,y],i)=>({i,x,y}))
const toward=(z,o,k)=>shore(z,Math.atan2((o.y-z.y)/z.ry,(o.x-z.x)/z.rx),k)
// Baleias-nuvem: para quem ainda não voa bem. Ligam todas as ilhas.
const ferries=[[0,1],[0,2],[0,3],[1,4],[2,5],[2,6],[4,7],[5,8],[1,9],[3,10],[6,11]].map(([a,b],i)=>({i,a,b,from:toward(islands[a],islands[b],.8),to:toward(islands[b],islands[a],.8)}))
const treasures=islands.slice(1).map((z,i)=>{for(let n=0;n<60;n++){const q=shore(z,z.seed*2.1+n*.41,.62-n%4*.07);if(solid(...q)&&ferries.every(f=>[f.from,f.to].every(a=>Math.hypot(a[0]-q[0],a[1]-q[1])>85)))return {i,x:q[0],y:q[1],isle:z.i}}return {i,x:z.x,y:z.y,isle:z.i}})
const folk=[
 {id:'alisia',name:'Alísia, mestra das asas',kind:'aeronauta',k:0,day:[[-120,20],[-90,44],[-130,60]],night:[[-110,30]],say:'Cair todo mundo cai. O segredo é errar o chão até aprender.',lines:['Joelhos soltos!','O vento virou.','Confia na asa.']},
 {id:'zefiro',name:'Zéfiro, do bazar',kind:'aeronauta',k:1,day:[[80,-30],[110,-10],[70,10]],night:[[90,-20]],say:'Tudo que o vento leva, um dia para na minha banca.',lines:['Pena de Roca, meia!','Olha o balão!','Troco por história.']},
 {id:'cirro',name:'Mestre Cirro',kind:'astronoma',k:0,day:[[150,176],[110,172]],night:[[124,176]],say:'Conto estrelas caídas. Onze ainda brilham nas ilhas, uma em cada.',lines:['Onze… doze… não, onze.','A Lua mudou de humor.','Silêncio, estou medindo.']},
 {id:'rajada',name:'Rajada, a carteira',kind:'aeronauta',k:2,day:[[-40,190],[30,200],[-20,170]],night:[[0,180]],say:'Entrego carta em qualquer ilha. Só não entrego em furacão. De novo, não.',lines:['Carta para o Zéfiro!','Atrasada, atrasada!','Vento de cauda!']},
 {id:'nimbo',name:'Nimbo',kind:'crianca',k:0,day:[[-60,100],[40,110],[80,70],[-20,60]],night:[[-120,176]],say:'Eu já fui até o centésimo andar! Bom, até o décimo. Bom, eu vi a porta.',lines:['Olha sem as mãos!','Me empresta a asa?','Vruuum!']},
 {id:'brisa',name:'Vovó Brisa',kind:'astronoma',k:1,day:[[-150,172],[-190,168]],night:[[-160,172]],say:'No meu tempo as ilhas eram uma só. Aí o Primeiro Vento perdeu a paciência.',lines:['Agasalho, menino!','O chá voa, segura.','Já vi vento pior.']}
]
const quests=[
 {id:'porto',title:'Pés no ar',text:'Converse com Zéfiro, Mestre Cirro e Vovó Brisa no Porto das Nuvens.',goal:3,gold:120,xp:420,talk:['zefiro','cirro','brisa']},
 {id:'raias',title:'Quem manda no vão',text:'Voando, derrote 6 Raias-cirro nos bandos perto do Porto.',goal:6,gold:200,xp:900,kill:'Raia-cirro'},
 {id:'estrelas',title:'Contagem do Mestre Cirro',text:'Recolha 5 estrelas caídas. Há uma em cada ilha.',goal:5,gold:300,xp:1500,digs:true},
 {id:'torre',title:'Torre Sem Topo',text:'Vença o andar 10 da Torre Sem Topo, no Porto das Nuvens.',goal:1,gold:480,xp:2400,done:'torreceu'},
 {id:'roca',title:'Sombra do tamanho de uma vila',text:'Voando, derrote a Roca, a Ave-Montanha, no céu aberto do sudeste.',goal:1,gold:800,xp:4000,kill:'Roca, a Ave-Montanha'},
 {id:'furacao',title:'O Primeiro Vento',text:'Derrote Furacão, no Olho do Furacão.',goal:1,gold:1300,xp:7000,kill:'Furacão, o Primeiro Vento'}
]
const prize={gold:210,xp:1300,rank:4}
const events=[
 {kind:'estrelas',label:'CHUVA DE ESTRELAS',note:'Chuva de estrelas em ',isles:[1,3,5],lights:8,call:z=>'☁ Oito estrelas caíram em '+z.name+'! Recolha antes que apaguem.',prize:{gold:170,xp:1000,rank:3}},
 {kind:'esquadra',label:'ESQUADRA SEM CHÃO',note:'Esquadra Sem Chão em ',isles:[4,2,1],spawn:'baloeiro',many:7,tier:6,element:0,boss:'almirante',call:z=>'☁ A Esquadra Sem Chão desceu em '+z.name+'!',gone:'☁ A Esquadra Sem Chão subiu com o saque.',win:'☁ O Almirante Sem Chão bateu em retirada!',prize},
 {kind:'bazar',label:'BAZAR DOS VENTOS',note:'Bazar dos Ventos no ',isles:[0],trade:true,call:()=>'☁ O Bazar dos Ventos abriu no Porto das Nuvens. Fale com Zéfiro.'},
 {kind:'temporal',label:'TEMPORAL VIVO',note:'Temporal vivo em ',isles:[7,8,6],spawn:'vendaval',many:7,tier:9,element:3,boss:'vigia_sol',call:z=>'☁ Um temporal vivo se fechou sobre '+z.name+'!',gone:'☁ O temporal se desfez sozinho.',win:'☁ O céu abriu de novo!',prize:{gold:300,xp:2100,rank:6}}
]
const trades=[{name:'10 Runas de raio',price:260,give:[[9,10]]},{name:'2 Núcleos ancestrais',price:520,give:[[16,2]]},{name:'25 Poções',price:180,give:[[6,25]]}]
// Salões da Torre Sem Topo.
const halls=[
 {name:'Pátio de Nuvem',open:(x,y)=>(x/235)**2+(y/135)**2<1},
 {name:'Escadaria Partida',open:(x,y)=>Math.abs(x)<232&&Math.abs(y)<108+12*Math.cos(x/41)},
 {name:'Terraço dos Ventos',open:(x,y)=>Math.abs(x)*.5+Math.abs(y)<165&&Math.abs(x)<234&&Math.abs(y)<130},
 {name:'Varanda do Guardião',open:(x,y)=>(x/262)**2+(y/158)**2<1+.05*Math.cos(6*Math.atan2(y,x))}
]
const lightsAt=slot=>{const n=events.length,cfg=events[((slot%n)+n)%n],z=islands[cfg.isles[Math.floor(slot/n)%cfg.isles.length]]
 return Array.from({length:8},(_,i)=>{for(let j=0;j<40;j++){const q=shore(z,i*.785+slot+j*.13,.4+((slot+i*3+j)%5)*.09);if(solid(...q))return {i,x:q[0],y:q[1]}}return {i,x:z.x,y:z.y}})}
const step=shore(islands[0],Math.PI/2,.82)
rules.sky={index:5,key:'ceu',tag:'ceu',name:'Céu de Éldor',mark:'☁',room:ROOM,deck:DECK,expedition:EXPEDITION,level:20,crossing:0,strict:true,dry:true,W,H,
 islands,creatures,giants,AIR,ferries,bars:[],flocks,perch,rings,air,buildings,folk,folkAt,quests,treasures,ships:[],gates:{torreceu:{isle:0,x:0,y:-120}},halls,events,trades,lightsAt,day:DAY,
 dock:{x:step[0],y:step[1],reach:0,land:[step[0],step[1]-55],guard:0},port:{x:0,y:70},lairs:{furacao:[0,10]},
 passage:{room:0,x:-400,y:960,back:[-400,1018],exit:step,outside:'Campos de Centeio'},
 row:{air:'No dorso da baleia-nuvem',ms:6,fly:true,lost:'Procure uma baleia-nuvem.',far:'Aproxime-se da baleia-nuvem.',go:z=>'A baleia-nuvem leva você a: '+z.name+'.'},
 lost:'Não dá para ir a pé. Voe ou procure uma baleia-nuvem.',leave:'Daqui só se desce pela Coluna de Vento, ao sul do Porto.',refuse:'O vento ergue você um palmo e devolve ao chão.',
 keeper:'cirro',giver:'alisia',giverHint:'Alísia entrega as recompensas, junto à oficina de asas.',merchant:'zefiro',merchantHint:'Fale com Zéfiro, no bazar.',
 dig:{near:'Chegue mais perto da estrela.',again:'Esta estrela já está na conta.',found:'Estrela caída!',verb:'Recolher'},
 lightText:{near:'Chegue mais perto da estrela.',again:'Esta você já recolheu.',all:'Todas recolhidas!',one:'Estrela recolhida'},
 save:{tale:'skyTale',digs:'skyStars',buy:'skyBuy',title:'skyTitle',lights:'skyLights'},title:'Filho do Vento',
 haven:{i:'nuvens',name:'Porto das Nuvens',x:0,y:40,radius:290},shore,edge,on,
 at:(x,y)=>islands.find(z=>on(z,x,y,1.02))||null,near,open:solid,solid,deckOpen:()=>false}
rules.realms.push(rules.sky)
}
