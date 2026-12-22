// Fauna viva: duas espécies novas por região selvagem das Terras do Sul e dos quatro reinos.
// Dados compartilhados entre servidor e navegador. Carregue depois de umbra.js.
// Comportamento em wild.mjs. Corpos e peças em wild-art.js. Bestiário em wild-draw.js.
{
// Nome, corpo e peças, cor, detalhe, hábito
// Hábitos: m manso · c curioso · b bravo · h caçador · t tocaia · r territorial. Depois, n noturno ou d diurno.
const ways={
 m:{name:'Manso',note:'Pasta em bando e foge de gente e de caçadores.',meek:true,many:3,cub:true,hp:.7,xp:.6,power:0,speed:4.3},
 c:{name:'Curioso',note:'Segue heróis de longe e corre se alguém chega perto demais.',meek:true,many:2,cub:true,hp:.7,xp:.6,power:0,speed:4.7},
 b:{name:'Bravo',note:'Pasta em paz. Se ferem um, o bando inteiro ataca.',meek:true,many:2,cub:true,hp:1.35,xp:1.1,power:1.1,speed:3.7},
 h:{name:'Caçador',note:'Persegue os mansos da região e quem cruzar o caminho. O bando ataca junto.',many:2,hp:1.05,xp:1.2,power:1,speed:4.1},
 t:{name:'De tocaia',note:'Fica escondido e só aparece quando a vítima está em cima.',many:2,hp:.95,xp:1.2,power:1.25,speed:3.9},
 r:{name:'Territorial',note:'Avisa antes de atacar. Quem se afasta a tempo sai ileso.',many:2,hp:1.3,xp:1.15,power:1.1,speed:3.5}
}
const south=`
Perdiz-espiga,ave crista barriga pinta,#b88438,#e8c868,md;Raposa-foice,quad orelha rabao dente barriga,#b8602c,#fff0d8,hn
Caramujo-abóbora,caracol listra antena,#e07a28,#78a040,m;Rastejador de palha,bipede curvo remendo chapeu garra,#8a6838,#e8c060,tn
Ovelha-chazeira,quad juba musgo chifre,#d8d0b0,#5a8a48,md;Leopardo do terraço,quad perna pinta redonda rabofino dente,#c8a860,#4a4038,hd
Rato-do-bambu,quad mini redonda rabofino focinho,#a08868,#e8dcc0,c;Louva-broto,inseto garra antena perna,#78b850,#c8f0a0,t
Cervo-cereja,quad perna galhada floreira pinta,#c08868,#ffd0e0,md;Víbora-pétala,cobra floreira barriga,#d86890,#fff0f4,h
Pato-lótus,ave bico floreira barriga,#f0ecf4,#e890b8,m;Lúcio do brejo,peixe dente listra vela,#4a9078,#c0e8b0,hn
Alce-turfeiro,quad grande galhada musgo barba,#5a4634,#88a050,b;Bruxa-de-junco,planta olhao antena musgo,#58683c,#a8d070,tn
Urso-meleiro,quad grande redonda barriga pompom,#6a4028,#f0b040,b;Vespão-lanceiro,voador ferrao listra antena,#e8a020,#38241c,hd
Coelho-borboleta,quad mini orelhao asinha pompom,#f0e4f0,#f090c8,md;Aranha-flor,aranha floreira barriga,#e080b0,#ffe080,t
Estorninho-bago,ave mini pinta bico,#4a3058,#c070d0,md;Cobra-saca-rolha,cobra corno listra,#a05040,#e0c890,h
Esquilo-bolota,quad mini rabao orelha barriga,#b0602c,#f0c890,cd;Lince-folha,quad orelha juba pinta dente,#c08040,#ffd890,hn
Zebra-tambor,quad perna listra crista rabofino,#ece0c8,#3a2c28,md;Guepardo-poeira,quad perna pinta rabofino dente,#e0b058,#3a2c20,hd
Bisão-menir,quad grande cornos placa juba,#4c4238,#8a9a88,b;Menir andante,pedra olhao musgo,#788478,#a8e8b0,r
Toupeira-raiz,quad mini baixo focinho garra,#4a3c38,#e8a890,mn;Centopeia-cipó,centopeia musgo dente,#5c7a38,#b0d868,t
Baiacu-coral,rolo espinho pinta barriga,#f0a060,#fff0d8,m;Moreia-tigre,cobra listra dente crista,#c89038,#4a2c34,tn
Maçarico-concha,ave mini perna bicao barriga,#c0a078,#fff4e0,cd;Siri-ferreiro,caranguejo placa,#c06838,#ffd0a0,r
Rato-de-porão,quad mini redonda rabofino remendo,#6a6468,#d0a8a0,mn;Polvo-âncora,polvo placa olhos,#486878,#90c8c0,h
Lhama-de-sal,quad perna pescoco juba orelha,#f4f0ec,#c8b0c0,m;Lagarto-prisma,lagarto cristal listra,#b0c0d0,#ffffff,t
Peixe-voador do atol,peixe asa barriga,#38a8b8,#f0f8d8,m;Barracuda esmeralda,peixe dente vela listra,#2c8868,#c0f8d0,h
Ostra-saltadora,concha brilho,#a898c8,#fff0ff,m;Lula-lanterna,polvo lanterna brilho,#5a4a90,#f0d0ff,hn
Carneiro do penhasco,quad chifre juba baixo,#c8ccd8,#5a607a,b;Albatroz-raio,ave voa bicao crista,#e8ecf8,#ffd850,h
Jerboa-rubra,quad mini orelhao rabofino pompom,#d88058,#fff0d0,mn;Monstro-de-gila,lagarto pinta dente cauda,#38282c,#f08048,t
Gazela-safira,quad perna cornos barriga pinta,#d8a860,#60b8e0,md;Crocodilo do oásis,lagarto grande placa dente,#6a8048,#d0c888,t
Escaravelho-dourado,inseto casco brilho,#c89830,#4ad0d0,m;Múmia andarilha,bipede remendo barba,#d0c090,#4a9ca0,rn
Muflão-pintado,quad chifre listra perna,#b87848,#f0dcb0,b;Coiote-ocre,quad orelha rabao dente barriga,#b08048,#f0d8a8,hn
Feneco-ônix,quad mini orelhao rabao barriga,#38303c,#e090b0,cn;Escorpião-magenta,aranha ferrao garra placa,#48283c,#f060a8,t
Íbis-dourada,ave perna bicao crista,#e8d8a0,#2c3850,md;Gato-mumificado,quad orelha remendo rabofino coroa dente,#c8b888,#58c0c8,hn
Tatu-seixo,rolo placa focinho,#908878,#c8bca0,m;Aranha-fóssil,aranha osso,#b0a890,#5c5048,t
Boi-almiscarado,quad grande chifre juba barba,#4c4448,#b0b8c0,b;Raposa-da-geada,quad orelha rabao dente brilho,#e8f0f8,#80b8e0,h
Alce-prateado,quad grande perna galhada barba,#8898a8,#e8f4f8,b;Coruja-nevasca,ave voa olhao pinta,#f0f4f8,#7088a0,hn
Morsa-azul,foca grande presa barba,#58789c,#d0e8f8,b;Urso-glacial,quad grande redonda dente cristal,#dce8f4,#68a8d8,r
Lontra-de-gelo,quad baixo focinho rabofino barriga,#607890,#e8f4fc,c;Esturjão-lâmina,peixe placa dente vela,#5880a0,#d8f4ff,h
Caribu-aurora,quad perna galhada brilho juba,#7888a0,#88ffc8,m;Lobo-aurora,quad orelha rabao dente brilho,#48587c,#90ffd0,hn
Cisne-bruma,ave pescoco nevoa,#e4ecf4,#8898b0,m;Cão-de-névoa,quad orelha nevoa dente rabao,#a0b0c0,#f0f8ff,hn
Marmota do pico,quad mini baixo redonda barriga,#a07848,#f0dcb8,cd;Águia-tormenta,ave voa bicao crista listra,#685848,#fff0c8,hd
Tartaruga-brasa,tartaruga vulcao placa,#4a3034,#ff8838,m;Serpe-de-lava,cobra chama dente cornos,#8c3028,#ffb040,h
Iguana-enxofre,lagarto crista barriga,#c8b830,#688030,m;Nuvem peçonhenta,fantasma olhos bocao,#b8c040,#506028,r
Besouro-vidro,inseto casco cristal,#403858,#c898ff,m;Pantera-obsidiana,quad redonda rabofino dente cristal,#282038,#b080f0,hn
Corça-carvão,quad perna orelha brilho pinta,#4a4244,#ffa060,m;Salamandra-carvoeira,lagarto chama pinta,#3c3030,#ff8030,t
Capivara-termal,quad redonda focinho barriga baixo,#a07850,#e0c8a0,m;Naja-vapor,cobra capuz listra dente,#90b0a8,#e8ffff,h
Pavão-cinza,ave leque crista,#888488,#ffb098,m;Viúva-das-cinzas,aranha pinta perna,#38343c,#ff7860,tn
Pombo-parafuso,ave engrenagem remendo,#98806c,#70e8f8,cd;Cão-sucata,quad engrenagem dente remendo orelha,#88705c,#70f0ff,h
Axolote-luz,lagarto guelra brilho mini,#f0a8c8,#60ffe0,m;Morcego-neon,voador membrana orelha brilho,#304878,#50f8e0,hn
Porco-trufa,quad baixo orelha focinho cogu,#c88890,#8a4a68,m;Lesma-esporo,lesma cogu antena,#b878a8,#ffe0f0,t
Traça-de-seda,voador antena juba pinta,#e8e0e4,#c0a0b8,mn;Opilião-rubro,aranha perna mini,#a83848,#ffb0c0,h
Ouriço-geodo,rolo cristal focinho,#5a4078,#d8a8ff,m;Basilisco-lilás,lagarto cristal coroa dente,#7850a8,#f0d8ff,r
Caramujo-pupila,caracol olhao antena,#7a4868,#ffd870,c;Centopeia-de-olhos,centopeia olhos dente,#50305c,#ff80b8,h
Búfalo-do-piche,quad grande cornos baixo nevoa,#302a2c,#c89848,b;Tentáculo de piche,planta bocao dente,#2c2628,#e0a850,t
Ácaro-rosado,inseto barriga antena mini,#e08890,#ffe0d0,m;Boca-andante,bolha bocao dente perna,#a83848,#ffc8b8,h
Camundongo-marcador,quad mini redonda rabofino chapeu,#a89078,#c04848,c;Coruja-bibliotecária,ave olhao chapeu listra,#785c40,#ffe8b0,rn
Tartaruga-corda,tartaruga engrenagem,#b08840,#f8e8b0,m;Aranha-ponteiro,aranha engrenagem perna,#806830,#ffe888,h
Cavalo de xadrez,quad perna crista listra pescoco,#e8e0d0,#383440,c;Bispo-sombrio,bipede tunica chapeu halo,#38343f,#ff8080,r
Cervo-espelhado,quad perna galhada cristal,#a0b8c8,#ffffff,m;Louva-espelho,inseto garra cristal perna,#80a0b0,#f0ffff,t
Grilo-violino,inseto perna antena listra,#a86038,#ffe0a0,mn;Galo-trompa,ave crista leque bicao,#d09030,#c04838,rd
Elefante de pelúcia,quad grande tromba redonda remendo,#88a8d8,#ffb8c8,b;Palhaço de mola,bipede chapeu listra garra,#f0e8e0,#e04848,t
Urso-goma,quad redonda brilho baixo,#f06888,#ffd0e0,m;Crocodilo-alcaçuz,lagarto listra dente grande,#3c2838,#f07898,h
Gato-lápide,quad orelha rabofino osso,#585068,#c8b0f0,cn;Cão-funerário,quad caveira orelha rabofino nevoa,#38304c,#e0d8e8,hn
Corvo-catador,ave bicao remendo mini,#303038,#c0c8d8,c;Corcel de guerra vazio,quad grande perna placa chama,#70747f,#e05848,r
Pomba de vitral,ave halo leque pinta,#d8dce8,#f0b858,m;Frade-morcego,bipede tunica membrana orelha,#4c4650,#ffd880,hn
Cervo-sussurro,quad perna galhada caveira nevoa,#40585a,#b0ffd0,cn;Raposa-espectral,quad orelha rabao nevoa dente,#507870,#c0ffe0,hn
Tatu-ossário,rolo osso placa,#a89878,#f0e8d0,m;Hiena-caveira,quad caveira crista dente pinta,#8a7458,#f8f0d8,hn
Grou-pincel,ave perna pescoco crista,#e8e4dc,#282a34,m;Tigre de nanquim,quad listra orelha rabofino dente grande,#e0dcd0,#20222c,h
Toupeira-lunar,quad mini baixo focinho brilho,#c0c0d0,#fff8d0,m;Larva-meteoro,centopeia cristal chama,#68647c,#ffe8a0,t
Baleote do céu,peixe grande barriga baleia,#6098c0,#f0f8ff,m;Grifo-jovem,quad asa bico dente rabofino,#b88848,#f8f0e0,hd
Pássaro-algodão,ave juba barriga mini,#f8f8ff,#a8b8e8,m;Serpente-cirro,cobra asa juba,#a0b8e8,#ffffff,h
Lagarto-moeda,lagarto placa brilho mini,#c89838,#ffe890,m;Wyvern-escarlate,voador membrana cornos dente cauda,#b83830,#ffd060,h
Pégaso-menor,quad perna asa crista rabao,#f4f0fc,#c8b0f0,md;Querubim-arqueiro,fantasma halo asa olhao,#f0dcc0,#fff0b0,r
Gato-rúnico,quad orelha brilho rabofino barriga,#48489a,#98f8ff,c;Elemental-arcano,pedra cristal brilho flutua,#38388a,#a0ffff,h
Camelo-constelação,quad grande pescoco corcova brilho,#40407a,#ffe8ff,m;Escorpião-cometa,aranha ferrao garra brilho,#50408c,#ffb8f0,h
Cervo-primordial,quad grande perna galhada arvore,#a8783c,#fff0b0,b;Serpente-raiz,cobra musgo cornos dente,#6a4c2c,#c8e868,r
`.trim().split('\n')
const realms={
isles:`
Tartaruga dos baixios,tartaruga barriga,#4a9a78,#e8d890,m;Gaivotão-ladrão,ave voa bicao barriga,#f0f0f0,#707c90,hd
Arara-fogo,ave voa leque crista,#e04830,#3898d0,md;Onça-das-ilhas,quad pinta redonda rabofino dente,#d89838,#3a2820,hn
Guará-rubro,ave perna bicao,#e84c50,#ffb0a0,m;Sapo-de-vodu,sapo remendo olhos,#58784c,#c0a0e0,tn
Cabra-caveira,quad chifre caveira barba,#605868,#f0e8d8,b;Morcego-corsário,voador membrana chapeu orelha,#4a3448,#e05050,hn
Lagarto-pomes,lagarto placa barriga,#8a7c78,#d8c8b8,m;Raia-de-magma,raia chama pinta,#5a2828,#ff9038,h
Hipocampo-azul,hipocampo crista listra,#4888c8,#a0f0e8,m;Cariátide partida,bipede tunica placa cristal,#b8c8c0,#58b0a8,r
Polvo-mímico,polvo pinta olhao,#c07098,#ffe0f0,c;Peixe-leão,peixe espinho listra dente,#c04848,#fff0e0,r
Água-viva lampião,medusa brilho lanterna,#6090b0,#a0fff0,mn;Moreia do porão,cobra dente pinta crista,#4c6848,#c0d890,t
Porquinho-tesoureiro,quad mini baixo focinho coroa,#e8a0a0,#ffd860,m;Siri-dourado,caranguejo coroa brilho,#d8a030,#fff0a0,r
Pelicano-real,ave bicao bolsa barriga,#e8ecf0,#f0a848,md;Mastim da Coroa,quad grande redonda dente placa,#6a5a50,#d8b858,h
Peixe para-raios,peixe corno brilho,#5068a0,#fff080,m;Gavião-trovão,ave voa crista listra bicao,#38405c,#ffe858,h
`,
jade:`
Búfalo d'água,quad grande cornos baixo rabofino,#585460,#a8a0a8,b;Cobra-de-arroz,cobra listra barriga,#58984c,#e0f0a0,t
Faisão-dourado,ave leque crista pinta,#e0a030,#c83c30,md;Tigre-do-bambu,quad grande listra redonda rabofino dente,#e08838,#2c2420,hn
Coelho-mochi,quad mini orelhao pompom barriga,#fff4f4,#f0b0c8,md;Borboleta-navalha,voador antena listra garra,#c04c80,#ffe8f0,r
Macaco-de-chá,bipede curvo mini redonda rabofino,#90704c,#f0d0a0,cd;Doninha-do-vento,quad baixo rabao garra dente,#c8a068,#e8fff0,h
Codorna-de-cevada,ave mini barriga listra,#a88850,#f0e0b0,md;Gafanhoto-general,inseto perna placa antena,#88a038,#d04838,r
Boi-de-barro,quad grande cornos remendo placa,#a86848,#e8b890,b;Cão-vigia de barro,quad juba dente remendo,#b87850,#f0d0a8,r
Cisne-lunar,ave pescoco brilho,#d8e4f8,#90b0f0,mn;Bagre-do-terremoto,peixe grande barba pinta,#3c4858,#a8b8c8,t
Cervo-das-almas,quad perna galhada chama,#5a4868,#b0a0ff,cn;Aranha-ogra,aranha cornos dente placa,#6a2838,#ffa080,hn
Raposinha do templo,quad mini orelha rabao mascara,#f0e8e0,#e05038,c;Guarda-incenso,fantasma chama halo,#a08878,#ffc060,r
Pavão-imperial,ave leque coroa brilho,#2c7888,#f0c848,md;Qilin de bronze,quad perna corno placa juba,#a8803c,#58c0a0,r
Grou-do-cume,ave perna pescoco crista,#f4f4f8,#d04040,m;Leopardo-da-neve,quad pinta rabao redonda dente,#d8dce4,#606878,h
`,
terra:`
Galimimo-corredor,dino pescoco listra,#c09850,#6a4830,md;Carnotauro-anão,dino cornos dente pinta,#a84c30,#f0c080,hd
Paquicéfalo-jovem,dino domo barriga,#7a8c48,#e8d8a0,b;Libélula-gigante,voador libelula listra,#3c9880,#d8fff0,hd
Cinodonte-do-eco,quad mini baixo focinho dente,#a87850,#f0d8b0,m;Quetzal-das-fendas,ave voa bicao pescoco crista,#b87058,#ffe0b8,h
Preguiça-terrestre,bipede grande curvo garra barriga,#7a6048,#c8b090,b;Dentes-de-sabre,quad grande presa redonda dente listra,#b88848,#f0dcb0,h
Anquilo-termal,quad grande baixo placa clava,#7c8878,#c8d8c8,b;Sapo-gêiser,sapo vulcao pinta,#5c8890,#d0f8f8,t
Trilobita-canora,inseto casco cristal antena,#7070a8,#e8d0ff,m;Raptor-de-cristal,dino cristal dente crista,#5c5c98,#f0b8ff,h
Tatu-titã,rolo grande placa espinho,#8a7c68,#d8c8a8,m;Hiena-das-ossadas,quad osso crista dente orelha,#98805c,#f8f0d8,hn
Besouro-fornalha,inseto casco brilho cornos,#4a2c2c,#ff8c38,m;Espinossauro-rubro,dino vela dente listra,#8c3434,#ffb060,r
Mamute-lanudo-anão,quad grande tromba presa juba,#6a4c3c,#b89878,b;Ave-do-terror,ave perna bicao crista grande dente,#486878,#f0c868,h
Tapir-musgoso,quad tromba musgo baixo barriga,#3c3c44,#a0b8a0,m;Dioneia-caminhante,planta bocao dente floreira,#4c8840,#ff6090,t
Lesma-de-fenda,lesma cristal brilho,#6a4888,#ff98f0,m;Caçador-sem-sombra,dino nevoa olhos dente,#382c50,#ff88e8,h
`,
umbra:`
Ovelha-do-além,quad juba chifre nevoa,#c8d0d8,#7088a0,m;Cão-psicopompo,quad orelha perna dente halo,#38404c,#e8f0ff,h
Mariposa-caveira,voador antena caveira juba,#605068,#e8d8f8,mn;Sussurrante,fantasma bocao olhos,#484058,#c8a8ff,h
Garça-do-esquecimento,ave perna pescoco nevoa,#88a8a8,#c0fff0,m;Crocodilo-de-lápides,lagarto grande placa dente osso,#3c5450,#a8b8b0,t
Rato-de-cera,quad mini redonda rabofino velas,#e8d8b0,#d09850,c;Escaravelho-funerário,inseto casco velas,#4c3c30,#ffc060,r
Corcel-enferrujado,quad grande perna placa crista,#8c5038,#c8b8a8,b;Espada-errante,espada nevoa,#a0a8b8,#ff9858,r
Salamandra-do-Estige,lagarto brilho guelra,#503038,#ffa050,m;Fúria-alada,bipede membrana chama garra,#982c34,#ffc058,h
Foca-espectral,foca nevoa barriga,#90b0d0,#f0ffff,m;Wendigo,bipede grande galhada caveira garra,#48586c,#f0f8ff,h
Tinteiro-saltador,bolha pena perna,#28283c,#f0e0b0,c;Esfinge-catalogadora,quad asa juba coroa,#b08c50,#4870a0,r
Coelho-de-ossos,quad mini orelhao caveira osso,#d8d0b8,#a8e070,m;Louva-fêmur,inseto garra osso perna,#e0d8c0,#90a860,t
Pavão-enlutado,ave leque nevoa,#302840,#c0a0f0,m;Felino de armadura,quad placa orelha rabofino dente,#3c3450,#d8c0ff,r
Baleia-do-nada,peixe grande baleia brilho,#1c1834,#a090ff,m;Devorador de estrelas,bolha bocao olhos brilho,#181028,#c0a0ff,h
`}
const read=(line,tag,accent)=>line.split(';').map((one,k)=>{
 const [name,spec,a,b,way]=one.split(',')
 return {key:tag+(k?'b':'a'),name,spec,colors:[a,b,accent],way:way[0],hour:way[1]||null}
})
const all=[],add=(z,list,at)=>{z.wildlife=list.map(q=>q.key);for(const q of list){Object.assign(q,at);all.push(q)}}
// Corpo no mesmo formato das criaturas dos reinos: [nome, corpo, cores, peças, alcance].
const row=q=>[q.name,'bicho',q.colors,q.spec,/voa|polvo|fantasma|medusa/.test(q.spec)&&!ways[q.way].meek?125:0]
rules.southWild={key:'sul',name:'Terras do Sul',creatures:{},giants:{}}
if(south.length!==rules.lands.length)throw Error('Faltam bichos no sul.')
south.forEach((line,j)=>{const z=rules.lands[j],list=read(line,'sul'+j,z.accent);add(z,list,{home:'sul',place:z.i});for(const q of list)rules.southWild.creatures[q.key]=row(q)})
for(const [key,text] of Object.entries(realms)){
 const R=rules.realms.find(r=>r.key===key)||rules[key],lines=text.trim().split('\n')
 if(lines.length!==R.islands.length-1)throw Error('Faltam bichos em '+R.name)
 lines.forEach((line,j)=>{const z=R.islands[j+1],list=read(line,key+(j+1),z.accent);add(z,list,{home:R.key,place:z.i});for(const q of list)R.creatures[q.key]=row(q)})
}
// Espécies acrescentadas depois da primeira leva. Só cresce no fim: a posição é o que fica salvo no herói.
// Formato: lugar:região;Nome,corpo e peças,cor,detalhe,hábito. Lugar é sul, ilhas, jade, terra ou umbra.
const later=[]
later.forEach((line,n)=>{const [where,one]=line.split(';'),[home,i]=where.split(':'),R=rules.realms.find(r=>r.key===home),z=R?R.islands[i]:rules.provinces[i],[q]=read(one,'novo'+n,z.accent);q.key='novo'+n;Object.assign(q,{home,place:z.i});z.wildlife.push(q.key);all.push(q);(R||rules.southWild).creatures[q.key]=row(q)})
const order=new Map(all.map((q,i)=>[q.key,i]))
const byKey=new Map(all.map(q=>[q.key,q]))
rules.wild={ways,all,get:key=>byKey.get(key),
 // Quem guarda a ficha de uma criatura: um reino ou o sul.
 book:key=>rules.realms.find(r=>r.giants[key]||r.creatures[key])||rules.southWild,
 // Espécies avistadas ficam em um texto hexadecimal, um bit por espécie, na ordem das tabelas acima.
 // Não insira nem reordene linhas em south e realms: espécie nova entra em later.
 index:key=>order.get(key),
 seen:(p,i)=>!!(parseInt(p.fauna?.[i>>2]||'0',16)>>(i&3)&1),
 mark(p,i){const a=[...(p.fauna||'').padEnd(Math.ceil(all.length/4),'0')];a[i>>2]=(parseInt(a[i>>2],16)|1<<(i&3)).toString(16);return a.join('')},
 night:t=>Math.sin(t/90000)<0,
 asleep:(q,t,eternal)=>!eternal&&!!q.hour&&(q.hour==='n')!==rules.wild.night(t)}
}
