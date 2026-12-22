// Submundo: dados e geometria compartilhados entre servidor e navegador.
// Carregue depois de terra.js. Regras em isles.mjs e umbra-boss.mjs. Arte em umbra-art.js e umbra-draw.js.
{
const ROOM=60,DECK=61
const {segment,folkAt,DAY,EXPEDITION,on,edge}=rules.realmTools
// Círculos em volta do fim: anel de fora, rio dos mortos, anel de dentro, abismo e palácio.
const W=1620,H=1130,TAU=Math.PI*2
const RIVER=[.635,.715],PIT=[.305,.365]
const polar=(x,y)=>{const u=x/W,v=y/H;return {r:Math.hypot(u,v),a:(Math.atan2(v,u)+TAU)%TAU}}
const spot=(r,a)=>[Math.round(W*r*Math.cos(a)),Math.round(H*r*Math.sin(a))]
const rim=a=>.965+.022*Math.sin(5*a+1)+.014*Math.sin(11*a)
// nome | anel (0 fora, 1 dentro, 2 palácio) | começo | fim (em graus, 90 = sul) | grau | elemento | escuro | claro | brilho | chão | objetos | clima | nativos | colosso
const islands=`
Última Vela|0|60|120|0|5|#4a4038|#76685a|#ffc86a|laje|lampiao,lapide,candelabro|vagalume||
Campos de Asfódelos|0|120|182|14|4|#3a4a40|#62786a|#e8f0ff|grama|asfodelo,asfodelo,lapide|vagalume|alma,coveiro|
Bosque das Vozes|0|182|240|14|0|#2a2830|#4a4650|#c8a0ff|raiz|arvoreboca,assombrada,arvoreboca|nevoa|galhudo,corvo|velhono
Pântano da Memória|0|240|300|15|2|#24383a|#3c5a58|#8affd8|lodo|salgueiro,junco,maopedra|nevoa|esquecido,sanguessuga|
Necrópole de Cera|0|300|358|15|1|#5a4a34|#8a7450|#ffb84a|laje|candelabro,mausoleu,lapide|brasa|velaviva,gargula|
Planície de Ferrugem|0|358|420|15|0|#4a3028|#7a4e3c|#ff9a5a|placa|correntes,espada,estacas|areia|oco,corrente|ferrao
Fogos do Flegetonte|1|90|180|16|1|#3c1c1c|#6c2e24|#ff7a2c|veia|vulcao,braseiro,estacas|brasa|foicerubra,caodofogo|
Geleira do Lamento|1|180|270|16|2|#34465c|#6a86a4|#c8f0ff|gelo|picogelo,maopedra,picogelo|neve|lamento,congelado|morana
Biblioteca dos Nomes|1|270|360|16|5|#3c2c24|#6a5240|#ffe0a0|tabua|estante,candelabro,estante|poeira|tomo,escrivao|
Jardim de Ossos|1|0|90|16|4|#5a5448|#8c8470|#e8ffd0|osso|costela,flordeosso,caveira|esporo|aranhaosso,flautista|serpentario
Palácio do Silêncio|2|180|360|17|4|#241c30|#40344e|#d8b8ff|xadrez|colunanegra,candelabro,colunanegra|poeira|guardafosco,damaluto|
Beira do Fim|2|0|180|18|3|#141020|#2c2240|#ffffff|estrela|colunanegra,runa,colunanegra|estrela|filho,serafim|
`.trim().split('\n').map((line,i)=>{
 const [name,ring,from,to,tier,element,base,light,accent,ground,props,weather,fauna,colossus]=line.split('|'),A=+from*Math.PI/180,B=+to*Math.PI/180
 const [r0,r1]=[[RIVER[1],.965],[PIT[1],RIVER[0]],[0,PIT[0]]][ring],mid=(A+B)/2,r=ring==='2'?.165:(r0+r1)/2,[x,y]=spot(r,mid)
 return {i,name,ring:+ring,A,B,r0,r1,x,y,rx:ring==='0'?400:ring==='1'?410:330,ry:ring==='0'?290:ring==='1'?285:175,tier:+tier,element:+element,base,light,accent,ground,props:props.split(','),weather,fauna:fauna?fauna.split(','):[],colossus:colossus||null,seed:i*1.3+.2}
})
const near=(x,y)=>{const {r,a}=polar(x,y),ring=r>(RIVER[0]+RIVER[1])/2?0:r>(PIT[0]+PIT[1])/2?1:2;return islands.find(z=>z.ring===ring&&(a>=z.A&&a<z.B||a+TAU>=z.A&&a+TAU<z.B))||islands[0]}
// chave: nome, corpo, cores, variação, alcance do golpe (0 = corpo a corpo)
const creatures={
 alma:['Alma errante','soul',['#c8d8f0','#7a90c0','#e8f4ff'],0,130],
 coveiro:['Coveiro sem descanso','digger',['#4a5a48','#c8b898','#8affd8'],0,0],
 galhudo:['Galhudo','twigman',['#3e3440','#6a5a5c','#c8a0ff'],0,0],
 corvo:['Corvo de três olhos','raven',['#22202e','#4a4660','#ff6a8a'],0,140],
 esquecido:['Esquecido do lodo','bogman',['#3a5450','#7a9a88','#8affd8'],0,0],
 sanguessuga:['Sanguessuga-lume','leech',['#4a2f48','#c84a6a','#8affd8'],0,120],
 velaviva:['Vela viva','candle',['#f0e4c8','#c8a878','#ffb84a'],0,140],
 gargula:['Gárgula de cera','gargoyle',['#8a7a64','#5c5044','#ffb84a'],0,0],
 oco:['Cavaleiro oco','hollow',['#6a5a58','#a0583c','#ff9a5a'],0,0],
 corrente:['Corrente viva','chain',['#8a6a5a','#4a3830','#ff9a5a'],0,120],
 foicerubra:['Foice-rubra','imp',['#a83030','#3a1a20','#ffb03a'],0,0],
 caodofogo:['Cão do Flegetonte','hellhound',['#2a1c20','#ff6a2c','#ffd86a'],0,130],
 lamento:['Lamento gelado','wail',['#a8c8e8','#5a7aa8','#ffffff'],0,150],
 congelado:['Gigante congelado','frozen',['#6a94bc','#c8e8ff','#e8ffff'],0,0],
 tomo:['Tomo faminto','tome',['#7a3a34','#f4e8cc','#ffe0a0'],0,140],
 escrivao:['Escrivão dos mortos','scribe',['#4a3a5a','#e8e0cc','#ffe0a0'],0,0],
 aranhaosso:['Aranha de ossos','bonespider',['#e8e0cc','#8a7c68','#c8ff8a'],0,0],
 flautista:['Flautista pálido','piper',['#5a7a5a','#e8e0d0','#c8ff8a'],0,150],
 guardafosco:['Guarda sem rosto','hollow',['#2c2438','#5a4a78','#d8b8ff'],1,0],
 damaluto:['Dama de luto','mourner',['#241c30','#8a7aa8','#d8b8ff'],0,150],
 filho:['Filho do vazio','voidling',['#161026','#6a4ab0','#ffffff'],0,0],
 serafim:['Serafim caído','seraph',['#e8e0f0','#3a2c50','#ffe07a'],0,160],
 ceifa:['Ceifeiro menor','reaperling',['#1e1a28','#c8d0e0','#8affd8'],0,0],
 justa:['Alma justa','soul',['#b8e0ff','#5aa0e8','#ffffff'],1,0],
 manchada:['Alma manchada','soul',['#ff8a8a','#a82a3a','#ffd0c0'],2,0]
}
const giants={
 velhono:['Velho Nó, a Árvore-Boca','oldknot',['#3e3238','#6a5454','#c8a0ff'],0],
 ferrao:['Ferrão, o Acorrentado','shackled',['#7a4a38','#4a3a38','#ff9a5a'],0],
 morana:['Morana, a Viúva do Gelo','icewidow',['#c8e0f4','#4a6a94','#ffffff'],0],
 serpentario:['Serpentário, a Hidra de Ossos','bonehydra',['#e8e0cc','#8a7c68','#c8ff8a'],0],
 cobrador:['O Cobrador','collector',['#2c2438','#e0b84a','#8affd8'],0],
 cerbero:['Cérbero','cerberus',['#2c2028','#8a3a34','#ff7a2c'],0],
 ceifador:['O Ceifador','reaper',['#16121e','#c8d0e0','#8affd8'],0],
 minos:['Minos, o Juiz','judge',['#5a4a6a','#e8c86a','#ffe9b0'],0],
 nihil:['Nihil, o Senhor do Fim','nihil',['#120c1e','#6a4ab0','#ffffff'],0]
}
// ---- Travessias: o barqueiro no rio e pontes de corrente no abismo.
const ferries=[80,205,322].map((g,i)=>{const a=g*Math.PI/180,A=spot(.755,a),B=spot(.598,a);return {i,a:near(...A).i,b:near(...B).i,from:A,to:B}})
const chains=[35,155,275].map((g,i)=>{const a=g*Math.PI/180;return {i,line:[...spot(PIT[0]-.03,a),...spot(PIT[1]+.03,a),24]}})
const at=(r,g)=>spot(r,g*Math.PI/180)
const [cx,cy]=[islands[0].x,islands[0].y]
const buildings=[['capelaluz',cx,cy-92,52,20],['tavernaossos',cx-190,cy-52,54,20],['feiramemoria',cx+185,cy-46,48,15],['relogiomudo',cx-168,cy+82,26,16],['portaoossos',cx+200,cy+80,40,12]]
const folk=[
 {id:'vela',name:'Dona Vela',kind:'lumeira',k:0,day:[[cx,cy-52],[cx+34,cy-48],[cx-34,cy-46]],night:[[cx,cy-50]],say:'Enquanto esta vela queimar, ninguém aqui está perdido. Só atrasado.',lines:['Não sopre!','Mais um chegou.','A luz é de todos.']},
 {id:'caronte',name:'Caronte Neto',kind:'coveirinho',k:1,day:[[cx-60,cy+30],[cx-90,cy+24]],night:[[cx-72,cy+30]],say:'Meu avô cobrava moeda. Eu aceito conversa. O barco sai sozinho, você só entra.',lines:['O rio está calmo.','Não toque na água.','Próximo!']},
 {id:'osso',name:'Seu Osso, da taverna',kind:'musico',k:0,day:[[cx-190,cy-12],[cx-160,cy-10],[cx-222,cy-8]],night:[[cx-176,cy-8],[cx-204,cy-6]],say:'Bebida passa direto por mim. A música, não.',lines:['Mais uma rodada!','Essa é de quando eu tinha pele.','Um, dois, três…']},
 {id:'mema',name:'Mema, das memórias',kind:'lumeira',k:1,day:[[cx+185,cy-10],[cx+215,cy-6]],night:[[cx+175,cy-8]],say:'Compro cheiro de chuva, vendo nome esquecido. Aniversário eu não aceito, dói demais.',lines:['Primeiro beijo, barato!','Isto era de um rei.','Cuidado, é frágil.']},
 {id:'fagulha',name:'Fagulha',kind:'alminha',k:0,day:[[cx-20,cy+70],[cx+70,cy+50],[cx+20,cy+100],[cx-80,cy+90]],night:[[cx+30,cy+60],[cx+44,cy+66]],say:'Eu não lembro o meu nome, mas lembro que gostava de correr!',lines:['Me acha!','Buuu! Assustou?','O gato me viu!']},
 {id:'tristao',name:'Tristão, o coveiro',kind:'coveirinho',k:0,day:[[cx+170,cy+110],[cx+205,cy+112],[cx+130,cy+104]],night:[[cx+120,cy+60],[cx+126,cy+66]],say:'Doze braseiros guiavam as almas. Apagaram um por um. Leve fogo, e não olhe para trás.',lines:['Terra boa, esta.','Descanse, amigo.','Quem apagou tudo?']}
]
const quests=[
 {id:'luz',title:'Quem ainda tem nome',text:'Converse com Seu Osso, Mema e Tristão na Última Vela.',goal:3,gold:260,xp:1100,talk:['osso','mema','tristao']},
 {id:'almas',title:'Um pouco de paz',text:'Derrote 8 Almas errantes nos Campos de Asfódelos, a oeste da Última Vela.',goal:8,gold:450,xp:2700,kill:'Alma errante'},
 {id:'fogo',title:'Caminho de volta',text:'Acenda 6 dos 12 braseiros. Os que você acende ficam acesos.',goal:6,gold:620,xp:3800,digs:true},
 {id:'caes',title:'Do outro lado do rio',text:'Atravesse com o barqueiro e derrote 8 Cães do Flegetonte.',goal:8,gold:750,xp:5000,kill:'Cão do Flegetonte'},
 {id:'juizo',title:'O peso de um nome',text:'Enfrente o Tribunal dos Mortos, na Biblioteca dos Nomes.',goal:1,gold:1200,xp:7800,done:'tribunal'},
 {id:'fim',title:'O que vem depois do fim',text:'Vença Nihil com um grupo, na Beira do Fim.',goal:1,gold:2200,xp:15000,done:'nihil'}
]
const treasures=[[.84,148],[.86,168],[.85,205],[.83,228],[.84,262],[.85,318],[.84,18],[.5,150],[.5,238],[.51,305],[.5,50],[.22,215]].map(([r,g],i)=>{const [x,y]=at(r,g);return {i,x,y,isle:near(x,y).i}})
const tribunal=at(.52,335),throne=at(.2,90)
const gates={tribunal:{isle:8,x:tribunal[0],y:tribunal[1]},nihil:{isle:11,x:throne[0],y:throne[1]}}
const prize={gold:360,xp:2700,rank:6}
const events=[
 {kind:'perdidas',label:'ALMAS PERDIDAS',note:'Almas perdidas em ',isles:[1,3,4],lights:8,call:z=>'☽ Oito almas se perderam em '+z.name+'. Guie cada uma.',prize:{gold:320,xp:2300,rank:6}},
 {kind:'cobranca',label:'A COBRANÇA',note:'A Cobrança em ',isles:[2,6,4],spawn:'ceifa',many:7,tier:16,element:4,boss:'cobrador',call:z=>'☽ O Cobrador veio buscar o que lhe devem em '+z.name+'!',gone:'☽ O Cobrador anotou os nomes e partiu.',win:'☽ O Cobrador perdeu a conta!',prize},
 {kind:'feira',label:'FEIRA DAS MEMÓRIAS',note:'Feira das Memórias na ',isles:[0],trade:true,call:()=>'☽ A Feira das Memórias abriu na Última Vela. Fale com Mema.'},
 {kind:'ocos',label:'MARCHA DOS OCOS',note:'Marcha dos Ocos na ',isles:[0],spawn:'oco',many:9,tier:15,element:4,call:()=>'☽ Os cavaleiros ocos marcham contra a Última Vela!',gone:'☽ Os ocos se desfizeram em ferrugem.',win:'☽ A Última Vela continua acesa!',prize}
]
const trades=[
 {name:'12 Runas do vazio',price:420,give:[[10,12]]},
 {name:'4 Núcleos ancestrais',price:1000,give:[[16,4]]},
 {name:'25 Poções',price:180,give:[[6,25]]}
]
const halls=[
 {name:'Porta dos Três',open:(x,y)=>Math.abs(x)<240&&Math.abs(y)<122-Math.max(0,x-150)*.5},
 {name:'Sala da Balança',open:(x,y)=>(x/238)**2+(y/138)**2<1},
 {name:'Corredor sem Luz',open:(x,y)=>Math.abs(x)<245&&Math.abs(y)<116},
 {name:'Tribunal dos Mortos',open:(x,y)=>Math.abs(x)*.6+Math.abs(y)<188&&Math.abs(x)<236&&Math.abs(y)<130},
 {name:'O Fim',open:(x,y)=>(x/345)**2+(y/210)**2<1&&y>-134}
]
const solid=(x,y)=>{
 const {r,a}=polar(x,y)
 if(r>rim(a))return false
 if(r>RIVER[0]&&r<RIVER[1])return false
 if(r>PIT[0]&&r<PIT[1]&&!chains.some(b=>segment(x,y,b.line)))return false
 return !buildings.some(([,u,v,w,h])=>Math.abs(x-u)<=w&&Math.abs(y-v)<=h)
}
const lightsAt=slot=>{const n=events.length,cfg=events[((slot%n)+n)%n],z=islands[cfg.isles[Math.floor(slot/n)%cfg.isles.length]]
 return Array.from({length:8},(_,i)=>{for(let j=0;j<50;j++){const k=(i+.5)/8+((slot*3+j*5)%7-3)*.013,q=z.r0+.03+(z.r1-z.r0-.06)*(((slot*5+i*3+j)%7)/6),[x,y]=spot(q,z.A+(z.B-z.A)*k);if(solid(x,y)&&near(x,y)===z)return {i,x,y}}return {i,x:z.x,y:z.y}})}
const exit=at(.9,105)
rules.umbra={index:3,key:'umbra',tag:'umbra',name:'Submundo',mark:'☽',room:ROOM,deck:DECK,expedition:EXPEDITION,level:60,crossing:0,strict:true,eternal:.85,dry:true,sky:'☽ TREVAS',W,H,RIVER,PIT,polar,spot,rim,chains,
 islands,creatures,giants,ferries,bars:[],buildings,folk,folkAt,quests,treasures,ships:[],gates,halls,events,trades,lightsAt,day:DAY,
 dock:{x:exit[0],y:exit[1],reach:0,land:[exit[0],exit[1]-52],guard:exit[1]-52},port:{x:cx,y:cy+30},lairs:{velhono:[0,0],ferrao:[0,0],morana:[0,-20],serpentario:[0,0]},
 passage:{room:0,x:-345,y:-95,back:[-338,-48],exit,outside:'Bosque de Éldor'},
 row:{air:'Rio dos mortos',ms:26,lost:'Procure o barqueiro na margem.',far:'Aproxime-se da barca.',go:z=>'O barqueiro leva você a: '+z.name+'.'},
 lost:'O rio dos mortos está no caminho. Procure um barqueiro (≈).',
 leave:'Do Submundo só se sai pelo portal, a oeste da Última Vela.',refuse:'O portal nem pisca para você.',
 keeper:'tristao',giver:'vela',giverHint:'Dona Vela entrega as recompensas, na capela.',merchant:'mema',merchantHint:'Fale com Mema, na feira.',
 dig:{near:'Chegue mais perto do braseiro.',again:'Este braseiro já é seu.',found:'O braseiro acendeu!',verb:'Acender'},
 lightText:{near:'Chegue mais perto da alma.',again:'Esta alma já sabe o caminho.',all:'Todas encontraram a luz!',one:'Alma guiada'},
 save:{tale:'umbraTale',digs:'umbraFires',buy:'umbraBuy',title:'umbraTitle',lights:'umbraLights'},title:'Aquele que Voltou',
 haven:{i:'vela',name:'Última Vela',x:cx,y:cy,radius:300},shore:(z,a,k=1)=>[Math.round(z.x+z.rx*k*Math.cos(a)),Math.round(z.y+z.ry*k*Math.sin(a))],edge,on,
 at:(x,y)=>{const {r,a}=polar(x,y);return r<=rim(a)+.02?near(x,y):null},near,open:solid,solid,deckOpen:()=>false}
rules.realms.push(rules.umbra)
}
