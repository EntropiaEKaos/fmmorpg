// Terras do Sul: dados compartilhados entre servidor e navegador.
// Carregue depois de rules.js e attributes.js. A arte fica em lands-art.js e lands-draw.js.
// Os índices 0–35 das províncias pertencem ao Atlas do Poente. O sul começa em 36.
{
const FIRST=36,COLS=7,ROWS=10,EAST=-60,NORTH=910
rules.south={first:FIRST,cols:COLS,rows:ROWS,east:EAST,north:NORTH,west:EAST-COLS*1000,end:NORTH+ROWS*900}

// Colossos. Cada um reina em duas regiões.
// chave | nome | corpo | cor | detalhe | brilho | variação
rules.colossi=`
feno|O Espantalho-Rei|lich|#9a7430|#5d3a28|#ffd75e|0
gourd|Vó Cucúrbita|titan|#d8762a|#4f6b2c|#ffe35c|3
jade|Tian, a serpente de jade|leviathan|#3f9d6e|#d9b24c|#c8ffb0|0
lotus|Sapo-Imperador|toad|#5c8f45|#d98bb4|#ffe28a|0
rainha|Rainha Dourada|brood|#d99a26|#3c2a22|#fff0a0|1
mariposa|Imperatriz das Asas|phoenix|#c06ac4|#f4c65a|#ffe9ff|1
vinha|Baco Retorcido|treant|#6d4a36|#8a3f7a|#d86bd0|1
juba|Leão de Âmbar Velho|mammoth|#c98a3a|#7a4424|#ffd27a|2
menir|Sentinela dos Menires|titan|#7d8a86|#4f6b5a|#a8ffd0|0
raizame|Avô Raiz|treant|#5a3f2c|#4f8a3c|#b8f06a|0
corais|Carapaça do Recife|crab|#d9605a|#f2b48a|#8ff0e6|0
naufrago|Kraken do Naufrágio|kraken|#7a4a7a|#d98a9a|#9affea|0
salina|Tartaruga-Mundo|turtle|#8fa7a4|#4f8f86|#e6fffb|0
tormenta|Leviatã da Tormenta|leviathan|#3b6aa0|#a9d8f0|#fff07a|1
rubra|Escorpião de Cornalina|scorpion|#b8402e|#5a2230|#ffb35c|0
farao|Faraó sem Nome|lich|#d6b04a|#2f6f8a|#7af0ff|1
areia|Verme das Dunas|worm|#b98a52|#7a4d34|#ffdf9a|0
petreo|Basilisco Petrificado|dragon|#8f8574|#5c5148|#ffe08a|2
geada|Mamute da Primeira Neve|mammoth|#7f97ae|#e6f2f8|#9af0ff|0
vidrogelo|Hidra de Gelo|hydra|#5fa3cf|#dff6ff|#b6fbff|1
nevoa|O Olho na Névoa|watcher|#7f93a6|#c9d8e2|#e6faff|1
rocal|Roca dos Picos|phoenix|#7d6a58|#efe3cf|#ffd98a|2
magma|Senhor do Magma|titan|#4a2b2e|#ff6a26|#ffd05a|1
enxofre|Salamandra Imperial|dragon|#c9a72c|#6a3a24|#fff27a|1
cinzal|Fênix das Cinzas|phoenix|#d3502c|#ffb03a|#fff0a0|0
sucata|Colosso de Sucata|titan|#8a6a52|#4a5a66|#6af0ff|2
lumen|Mãe Luminosa|kraken|#3a4f9a|#4af0d0|#baffef|1
micelio|Patriarca Fúngico|toad|#a85a9a|#e6d0b4|#ffb0f0|1
tecela|A Tecelã|brood|#4a3a52|#c94a6a|#ff8aa8|0
ametista|Dragão de Ametista|dragon|#7a4ac0|#d0a0ff|#f0d0ff|0
arquivo|O Arquivista|lich|#3c4a7a|#d9c08a|#9ad0ff|2
xeque|Rei do Tabuleiro|warlord|#33333f|#e6dcc4|#ff6a6a|0
ossada|Hidra de Ossos|hydra|#d9cfb4|#7a6a5c|#b8ff9a|0
nanquim|Guerreiro de Nanquim|warlord|#1e2238|#5a6a9a|#c9a8ff|1
primordio|O Primeiro Dragão|dragon|#e0b24a|#c0403a|#fff6c0|3
`.trim().split('\n').map((line,n)=>{
 const [key,name,body,c1,c2,c3,v]=line.split('|')
 return {key,name,body,colors:[c1,c2,c3],v:+v,n}
})
const reign=key=>rules.colossi.findIndex(a=>a.key===key)

// região | bioma | escuro | claro | brilho | chão | objetos | clima | afinidade | coleta
// | nativo | corpo | cor | detalhe | variação | colosso
const rows=`
Campos de Centeio|Trigal|#6e5524|#a98a38|#ffe07a|grama|trigo,moinho,espantalho|folha|0|010313|Gralha de palha|bird|#3a3440|#e0b04a|0|feno
Vale das Abóboras|Aboboral|#3d3a22|#6d5c2c|#ff9a3c|grama|abobora,seca,espantalho|vagalume|4|010313|Gato-lanterna|beast|#e07a2c|#3a2a24|0|gourd
Colinas do Chá|Chazal|#2f5a34|#5c8f45|#c9f07a|terraco|arbusto,toro,carvalho|nevoa|5|011313|Tanuki do bule|beast|#8a6a4a|#e6d6b0|1|jade
Floresta de Bambu|Bambuzal|#245037|#3f8052|#b8f59a|folhas|bambu,bambu,toro|folha|0|013313|Panda errante|biped|#e8e6dc|#2c2c34|3|jade
Jardim das Cerejeiras|Cerejal|#6a3d56|#a0647c|#ffc0dc|petala|cerejeira,toro,arco|petala|5|010313|Raposa de nove sinos|beast|#f4e2e0|#e0668a|2|mariposa
Lago dos Nenúfares|Lagoa florida|#1f5450|#3a8478|#ffa8d8|agua|nenufar,flor,salgueiro|vagalume|2|012123|Rã cantora|frog|#6cc058|#ffd8e8|0|lotus
Turfeira dos Salgueiros|Turfeira|#2c3f2c|#4d6640|#a8d878|lodo|salgueiro,lampiao,junco|nevoa|4|012313|Fogo-fátuo|wisp|#7af0c0|#d8ffe8|0|lotus
Colmeia Real|Favos|#8a5a18|#c98c24|#ffe26a|favo|colmeia,flor,favos|esporo|5|011013|Operária blindada|insect|#e8b030|#3a2a20|1|rainha
Prado das Borboletas|Flores gigantes|#3f6a3a|#6e9c4c|#ff9ae0|petala|flor,flor,cogumelo|borboleta|5|011311|Lagarta de veludo|worm|#7ac04a|#f0a0d0|0|mariposa
Vinhedo Antigo|Vinhedo|#4d3a2c|#7a5a3c|#c060d0|terraco|parreira,barril,coluna|folha|4|010313|Sátiro ébrio|biped|#a8703c|#6a3a6a|0|vinha
Bosque de Outono|Outonal|#6a3a22|#a05e2c|#ffb04a|folhas|outono,outono,cogumelo|folha|1|013313|Ouriço de folhas|beast|#a8602c|#e8a040|3|raizame
Savana das Acácias|Savana|#8a6a2c|#bf9a48|#ffd884|grama|acacia,cupim,rocha|areia|1|010301|Hiena-tambor|beast|#c09a5c|#4a3428|1|juba
Planície dos Menires|Menires|#3c5040|#647a5c|#a0ffd0|espiral|menir,menir,arco|nevoa|5|010013|Druida de musgo|knight|#5a7a4c|#c0d8a0|2|menir
Floresta de Raízes|Raizame|#33402a|#56643a|#c8f07a|raiz|raizes,cogumelo,carvalho|esporo|0|013313|Broto faminto|sprout|#5c9a3c|#e0506a|0|raizame
Recife Exposto|Recife|#7a4a5c|#b87a7c|#7af0e0|coral|coral,coral,concha|bolha|2|012012|Caranguejo-anêmona|crab|#e8705a|#ffc0d0|0|corais
Praia das Conchas|Praia|#b08c5c|#e0c088|#8ff0f0|duna|concha,palma,barco|pena|5|012321|Eremita espiral|crab|#e0a070|#f4ead0|1|corais
Cemitério de Navios|Naufrágio|#25404a|#45666c|#9affea|tabua|barco,ancora,mastro|chuva|2|012332|Marujo afogado|biped|#5a9a90|#c8b888|1|naufrago
Salinas Espelhadas|Salar|#8c9ca8|#c4d0d4|#ffffff|gelo|sal,sal,espelho|areia|5|010012|Flamingo de sal|bird|#f0a0b0|#ffffff|2|salina
Atol Esmeralda|Atol|#18706a|#38a890|#fff0a0|agua|palma,coral,tenda|bolha|2|012321|Tartaruguinha de coral|turtle|#3fa088|#f0805a|0|salina
Gruta das Pérolas|Perolário|#3a4470|#6a78a8|#f0e0ff|escama|perola,concha,cristal|bolha|5|012012|Moreia prateada|serpent|#a0b0d0|#f0e0ff|0|corais
Costa das Tempestades|Costa bravia|#2c3850|#4a5c78|#fff07a|laje|parraios,rocha,ancora|raio|3|012002|Gaivota-trovão|bird|#d8dce8|#ffd84a|1|tormenta
Deserto Rubro|Deserto vermelho|#8a3a24|#bf6038|#ffc07a|duna|mesa,cacto,caveira|areia|1|010010|Víbora de cornalina|serpent|#d0503a|#ffd08a|1|rubra
Oásis de Safira|Oásis|#8a7038|#c0a458|#5ae0ff|duna|palma,tenda,flor|vagalume|2|012313|Camelo de vidro|beast|#d0b080|#5ac0e0|4|rubra
Cidade Soterrada|Cidade enterrada|#7a6038|#ae9058|#ffe0a0|laje|coluna,arco,obelisco|areia|5|010010|Guardião de adobe|golem|#b88c50|#4ac0c0|0|farao
Cânion Pintado|Cânion|#8a4a34|#c07a4c|#ffd8a0|faixa|mesa,rocha,totem|areia|0|010010|Lagarto listrado|beast|#d08040|#5a3a6a|5|areia
Mar de Dunas Negras|Duna negra|#26222e|#443c4c|#ff8ab0|duna|cristal,caveira,obelisco|estrela|4|010010|Escaravelho de ônix|insect|#2c2838|#d060a0|0|areia
Vale dos Reis|Necrópole dourada|#6e5a2c|#a88c44|#7af0ff|laje|estatua,obelisco,sarcofago|poeira|5|010010|Chacal embalsamado|biped|#d8c898|#2f6f8a|2|farao
Floresta Petrificada|Petrificado|#5c5650|#88807a|#ffe08a|faixa|tronco,tronco,rocha|poeira|0|010300|Galo-basilisco|bird|#9a9084|#d04a3a|3|petreo
Campos de Geada|Geada|#6a8498|#a4bcc8|#e0ffff|gelo|arbusto,pinheiro,rocha|neve|2|010313|Lebre de geada|beast|#e8f2f8|#7ab0d8|6|geada
Taiga Silenciosa|Taiga|#2f5058|#56787c|#d0ffff|neve|pinheiro,pinheiro,cabana|neve|2|013313|Carcaju pálido|beast|#c8ccd0|#4a4a5a|7|geada
Geleira Azul|Geleira|#2f6a9a|#62a4cc|#c0ffff|gelo|picogelo,picogelo,cristal|neve|2|010020|Pinguim lanceiro|knight|#2c4060|#ffc04a|3|vidrogelo
Lago Congelado|Lago de gelo|#4a7aa0|#8ab8d4|#f0ffff|gelo|picogelo,barco,junco|neve|2|012022|Foca de cristal|frog|#90b8d8|#f0ffff|2|vidrogelo
Planalto Boreal|Tundra boreal|#34506a|#5c7a90|#8affc0|neve|menir,totem,pinheiro|aurora|5|010013|Rena espectral|beast|#a0b8c8|#8affc0|8|nevoa
Mar de Névoa|Nevoeiro|#5a6878|#8494a0|#e6faff|nuvem|seca,lampiao,arco|nevoa|4|012013|Vulto da bruma|wisp|#c0d0dc|#ffffff|1|nevoa
Picos do Vento|Alpino|#5a5c68|#8c8e98|#ffe8a0|laje|rocha,bandeira,pinheiro|pena|3|010303|Cabra das nuvens|beast|#f0e8dc|#a07850|9|rocal
Rio de Lava|Lava|#3c1c20|#6c2c28|#ff7a2c|cinza|vulcao,rocha,braseiro|brasa|1|010010|Diabrete de brasa|biped|#d84a2a|#ffc04a|4|magma
Campos de Enxofre|Enxofre|#7a6a1c|#b0a030|#fff27a|cinza|geiser,cristal,rocha|fumaca|1|010010|Lagartixa ácida|beast|#d8d040|#5a7a2c|5|enxofre
Planície de Obsidiana|Obsidiana|#1e1a28|#38304a|#c08aff|escama|obsidiana,obsidiana,braseiro|brasa|1|010010|Golem vítreo|golem|#2c2440|#c08aff|1|magma
Floresta Carbonizada|Carvoaria|#2a2422|#4a3c36|#ff8a3c|cinza|queimada,queimada,braseiro|brasa|1|013010|Lobo de carvão|beast|#3a3434|#ff7a2c|10|cinzal
Gêiseres do Titã|Gêiseres|#5c6a68|#8ca09a|#a0fff0|escama|geiser,geiser,rocha|fumaca|2|012010|Caracol termal|worm|#c08a70|#a0fff0|1|enxofre
Jardim de Cinzas|Cinzal|#4a4648|#76706e|#ffb0a0|cinza|seca,flor,lapide|poeira|4|010013|Mariposa de cinza|bat|#a89a98|#ff9a7a|0|cinzal
Ferro-Velho de Vulkar|Ferro-velho|#4a3c34|#7a6250|#6af0ff|placa|sucata,engrenagem,chamine|fumaca|3|010003|Rato-sucata|mimic|#a07850|#6af0ff|0|sucata
Cavernas Luminosas|Bioluminescente|#14283c|#205068|#4affd8|musgo|lumen,lumen,cogumelo|vagalume|3|011013|Medusa do ar|jelly|#5a8af0|#4affd8|0|lumen
Reino dos Cogumelos|Fungário|#4a2c4c|#7a4a70|#ffa0e8|musgo|cogumelo,cogumelo,cogumelo|esporo|4|011313|Fungo marchador|shroom|#d8503c|#fff0d8|0|micelio
Ninho de Seda|Teias|#2c2834|#4c4454|#ffb8d0|teia|teia,casulo,seca|nevoa|4|010310|Tecelã menor|spider|#5a4660|#ff6a8a|0|tecela
Veio de Ametista|Geodo|#3a2464|#64429a|#e0b0ff|cristais|ametista,ametista,cristal|estrela|3|010000|Lapidário vivo|golem|#7a50c0|#f0d0ff|2|ametista
Abismo dos Olhos|Abissal|#1a1430|#322450|#ff7ab8|escama|olho,olho,espinho|esporo|4|010012|Vigia flutuante|eye|#8a3a6a|#ffe07a|0|lumen
Pântano de Piche|Piche|#1c1a1c|#3a3430|#d8a04a|lodo|bolhapiche,caveira,seca|fumaca|4|010310|Limo de piche|slime|#2a2428|#e0a040|0|micelio
Entranhas da Terra|Orgânico|#5c2434|#8c3c48|#ffb0a0|veia|costela,espinho,ovo|esporo|4|011010|Verme-coração|worm|#d86070|#ffd0b0|2|tecela
Biblioteca Perdida|Biblioteca|#4a3424|#76563a|#ffe0a0|tabua|livros,livros,vela|poeira|5|010313|Grimório mordedor|mimic|#7a3040|#f0dcb0|1|arquivo
Jardim dos Relógios|Relojoaria|#4c4428|#7c7040|#ffe07a|placa|relogio,engrenagem,lampiao|poeira|3|010003|Cuco mecânico|mimic|#a87830|#f0e0b0|2|arquivo
Tabuleiro Real|Xadrez|#2c2c34|#d0c8b4|#ff7a7a|xadrez|peao,torre,estatua|estrela|0|010010|Peão encantado|knight|#e6dcc4|#a03a3a|0|xeque
Vale dos Espelhos|Espelhado|#56687c|#90a8b8|#f0ffff|cristais|espelho,espelho,arco|estrela|5|010010|Reflexo partido|biped|#b0d0e0|#ffffff|5|nevoa
Orquestra de Pedra|Musical|#5a3c50|#8a607a|#ffd08a|espiral|harpa,sino,tubos|nota|3|010313|Tambor saltador|mimic|#b0503a|#f4dca0|3|menir
Cidade de Brinquedo|Brinquedos|#3a6a9a|#68a0c8|#ffe04a|xadrez|bloco,bloco,bandeira|balao|5|010303|Soldado de corda|knight|#d03a3a|#3050a0|1|xeque
Terra dos Doces|Confeitaria|#a0587c|#d890ac|#fff0c0|confeito|pirulito,bolo,bengala|confete|5|010313|Biscoito furioso|biped|#c08040|#fff4f0|6|gourd
Necrópole Violeta|Cemitério|#2c2440|#4c4064|#c8a0ff|laje|lapide,lapide,seca|nevoa|4|010313|Coveiro oco|knight|#4a4468|#c8a0ff|4|ossada
Campo das Espadas|Campo de batalha|#4a3a30|#74604c|#ff9a7a|lodo|espada,bandeira,espada|poeira|0|010003|Armadura sem dono|knight|#8a8c98|#c0403a|5|feno
Catedral em Ruínas|Gótico|#34343e|#5a5a66|#ffd07a|laje|vitral,coluna,vela|poeira|5|010010|Gárgula de vigília|bat|#6a6c78|#ffd07a|1|tormenta
Floresta dos Sussurros|Assombrado|#1c2c2c|#34484a|#a0ffc0|raiz|assombrada,assombrada,lapide|nevoa|4|013313|Coruja de duas faces|bird|#5a5048|#a0ffc0|4|vinha
Vale dos Ossos Reais|Ossuário gigante|#6a5c48|#9c8c70|#fff0c8|osso|costela,caveira,costela|poeira|0|010000|Abutre real|bird|#4a3a3a|#f0c8a0|5|ossada
Mar de Tinta|Nanquim|#14161e|#e4dcc8|#c04a4a|tinta|pincel,toro,rocha|tinta|4|012012|Carpa de nanquim|ray|#20222e|#d04a4a|0|nanquim
Lua Caída|Cratera lunar|#4c4c60|#7e7e94|#fff8c8|cratera|cratera,obelisco,cristal|estrela|5|010000|Coelho lunar|biped|#f0f0f8|#b0a0e0|7|nanquim
Ilhas Flutuantes|Ilhas do céu|#4a80a8|#80b4d0|#c8ff9a|nuvem|ilha,ilha,carvalho|pena|3|011313|Arraia dos ventos|ray|#6ab0d8|#f0ffff|1|rocal
Mar de Nuvens|Nuvens|#7a90c0|#b0c4e4|#ffffff|nuvem|coluna,ilha,harpa|pena|3|010313|Carneiro-nuvem|beast|#f8f8ff|#7a8ac0|11|mariposa
Templo dos Dragões|Dracônico|#4c2c28|#7c4838|#ffc84a|escama|dragao,braseiro,ovo|brasa|1|010010|Filhote de draco|serpent|#c0483a|#ffd05a|2|petreo
Jardim Celeste|Celestial|#6a6498|#a098c8|#fff0b0|estrela|cerejeira,coluna,perola|estrela|5|011313|Serafim menor|eye|#f0e0b0|#a0e0ff|1|juba
Fenda Arcana|Arcano|#24204c|#443a84|#8af0ff|espiral|runa,runa,cristal|raio|3|010010|Runa viva|golem|#3a3a7a|#8af0ff|3|ametista
Deserto Estelar|Estelar|#1c1c40|#38386c|#ffd8ff|estrela|estrela,obelisco,cristal|estrela|4|010010|Cometa rastejante|wisp|#ffb0f0|#fff8d0|2|naufrago
Coração do Mundo|Primordial|#3c2c1c|#6c542c|#fff0a0|veia|arvoremae,runa,ovo|aurora|5|011313|Fragmento primevo|slime|#e0b040|#fffbe0|1|primordio
`.trim().split('\n')
if(rows.length!==COLS*ROWS)throw Error('O sul precisa de '+COLS*ROWS+' regiões.')

const fluids={agua:'#1f7f92',lodo:'#2c3a2c',cinza:'#e0501c',veia:'#a03048',tinta:'#14161e'}
rows.forEach((line,j)=>{
 const [name,biome,base,light,accent,ground,props,weather,affinity,gather,beast,body,c1,c2,v,boss]=line.split('|')
 const col=j%COLS,row=Math.floor(j/COLS)
 rules.biomes.push(biome)
 rules.provinces.push({
  name,beast,base,light,accent,i:FIRST+j,x:EAST-500-1000*col,y:NORTH+450+900*row,tier:2+Math.floor(row/2),
  biome:12+j,wild:true,ground,props:props.split(','),weather,affinity:+affinity,gather:[...gather].map(Number),
  fluid:fluids[ground],short:name.replace(/^(Campos?|Vale|Colinas|Floresta|Jardim|Lago|Turfeira|Prado|Bosque|Planície|Mar|Cidade|Terra|Costa|Praia|Gruta|Deserto|Pântano|Entranhas|Orquestra|Rio|Picos|Reino|Ninho|Veio|Abismo|Templo|Cemitério|Ferro-Velho|Coração) (de|do|da|dos|das|em) /,''),
  native:{name:beast,body,colors:[c1,c2,accent],v:+v},colossus:reign(boss)
 })
})
const lands=rules.provinces.slice(FIRST)
rules.lands=lands
const at=(col,row)=>lands[((row+ROWS)%ROWS)*COLS+(col+COLS)%COLS]
for(const z of lands){
 const j=z.i-FIRST,col=j%COLS,row=Math.floor(j/COLS)
 // Nativo, o vizinho do oeste em patrulha, o do sul com ataque em área e o colosso.
 z.fauna=[z,at(col+1,row),at(col,row+1)].map(a=>a.native)
 z.species=[...z.fauna.map(a=>a.name),rules.colossi[z.colossus].name]
}
const gathering=rules.atlasGathering
rules.atlasGathering=z=>z.gather||gathering(z)

// O mesmo encaixe ondulado do Atlas, com bordas retas para emendar com o norte.
const bendX=v=>.12*Math.sin(Math.PI*v)*Math.cos(1.9*v),bendY=u=>.1*Math.sin(Math.PI*u)*Math.cos(2.3*u)
const taper=(n,max)=>Math.max(0,Math.min(1,n*4,(max-n)*4))
const undo=(n,k,max)=>n<.25+k?n/(1+4*k):n>max-.25+k?max-(max-n)/(1-4*k):n-k
const cell=(x,y)=>{
 const a=(EAST-x)/1000,b=(y-NORTH)/900,u=undo(a,bendX(b),COLS)
 return [u,undo(b,bendY(u),ROWS)]
}
rules.southPoint=(u,v)=>{
 const b=v+bendY(u)*taper(v,ROWS),a=u+bendX(b)*taper(u,COLS)
 return [EAST-a*1000,NORTH+b*900]
}
rules.inSouth=(x,y)=>x>EAST-COLS*1000&&x<EAST&&y>=NORTH&&y<NORTH+ROWS*900
const oldProvince=rules.province
rules.province=(x,y)=>{
 if(!rules.inSouth(x,y))return oldProvince(x,y)
 const [u,v]=cell(x,y)
 return lands[Math.min(ROWS-1,Math.max(0,Math.floor(v)))*COLS+Math.min(COLS-1,Math.max(0,Math.floor(u)))]
}

// Vilas: ficam no centro da região, longe dos bichos. Quem chega descansa e compra.
// índice | nome | casa | povo | anfitrião | fala | contador | rumor
rules.villages=`
0|Espiga Alta|palha|campones|Dona Firmina|Pode entrar, o pão acabou de sair. Descanse até a poeira baixar.|Tio Zeca|Os espantalhos mudam de lugar à noite. Contei quatro ontem. Hoje são cinco.
3|Nó-de-Bambu|bambu|monge|Mestre Oku|Beba o chá devagar. A pressa faz barulho e o bambu escuta.|Lin|A serpente de jade só aparece para quem anda em linha reta. Ande em curvas.
5|Vila-Lótus|palafita|pescador|Nair|As casas flutuam, então não estranhe se acordar do outro lado do lago.|Beto|O Sapo-Imperador coleciona coroas. Não use chapéu perto dele.
11|Tambor Velho|tenda|nomade|Kessa|A sombra da acácia é de todos. Sente-se.|Ibo|Quando as hienas batucam três vezes, o leão está caçando.
15|Concha Rosada|concha|pescador|Marejada|Lave os pés de sal e entre. A maré avisa antes de subir.|Coralina|Encoste o ouvido na concha grande. Dá para ouvir Ondália.
18|Porto Esmeralda|palafita|pescador|Capitão Jorá|Temos rede, sombra e peixe. Falta só a sua história.|Lua|A ilha do meio não é ilha. Ela respira.
22|Sete Palmas|tenda|nomade|Zahira|A água é a primeira cortesia do deserto. Beba.|Omar|Há um escorpião vermelho do tamanho da caravana inteira. Eu era da caravana.
29|Lareira do Norte|tronco|nortista|Astrid|Tire a neve das botas. A sopa é de raiz e coragem.|Torvald|O mamute não está bravo. Está perdido desde a primeira neve.
34|Ninho Alto|pedra|nortista|Edda|Respire fundo. Aqui em cima o ar é pouco e a vista é muita.|Pico|A roca leva cabras para o ninho. Por isso eu ando com sino.
41|Rebite|sucata|ferreiro|Bruna Rosca|Se faz barulho, está funcionando. Se parou, chame alguém.|Parafuso|O colosso é feito das peças que a gente jogou fora. Ele lembra.
43|Chapéu-Manso|cogumelo|fungo|Vovó Esporinha|Não coma as paredes, por favor. Já crescemos esta casa duas vezes.|Tico|O patriarca espirra de tarde. Prenda o fôlego.
49|Marca-Página|livro|escriba|Irmã Vírgula|Silêncio, sim? Os livros grandes acabaram de dormir.|Ponto|Falta uma página no meu livro. Acho que é ela que está mordendo as pessoas.
55|Açúcar-Cândi|doce|confeiteiro|Mestre Suspiro|Entre antes que o telhado derreta.|Jujuba|O último biscoito que fizemos saiu correndo. E muito bravo.
63|Âncora do Céu|balao|aereo|Aurélia|Amarre a corda na cintura até se acostumar.|Zéfiro|Mais ao sul há uma cidade inteira que nunca tocou o chão.
`.trim().split('\n').map(line=>{
 const [j,name,house,folk,host,hello,teller,rumor]=line.split('|'),z=lands[+j]
 return z.village={i:z.i,name,house,folk,host,hello,teller,rumor,x:z.x,y:z.y,radius:135,
  houses:[[-92,-74],[84,-86],[-104,52],[98,60],[0,-112]],people:[[-34,-40],[44,-32],[-30,58]]}
})
rules.villageAt=p=>{
 if(p.room||p.y<NORTH)return null
 const v=rules.province(p.x,p.y)?.village
 return v&&Math.hypot(p.x-v.x,p.y-v.y)<=v.radius?v:null
}

// Marcos: mesma distância e mesma recompensa do Atlas.
const markers=['Marco','Obelisco','Pedra','Santuário','Mirante','Altar','Pilar']
for(const z of lands){
 const angle=z.i*2.39996+.4
 z.monument={name:markers[z.i%7]+' · '+z.short,x:z.x+Math.round(300*Math.cos(angle)),y:z.y+Math.round(258*Math.sin(angle))}
}
rules.sundries.push(...lands.flatMap(rules.regionGoods))

// Posições fixas dos bichos: colosso primeiro, sem encostar em vila nem no caminho do marco.
rules.landSpawns=z=>{
 const spots=[],home=(x,y)=>[[0,0],[34,0],[-34,0],[0,34],[0,-34],[42,36]].every(([a,b])=>rules.province(x+a,y+b)===z)
 const {x:mx,y:my}=z.monument,dx=mx-z.x,dy=my-z.y,size=dx*dx+dy*dy
 const trail=(x,y)=>{const k=Math.max(0,Math.min(1,((x-z.x)*dx+(y-z.y)*dy)/size));return Math.hypot(x-z.x-dx*k,y-z.y-dy*k)}
 const near=z.village?272:178
 for(let k=0;k<900&&spots.length<13;k++){
  const boss=!spots.length,angle=k*2.39996+z.i,r=(boss?300:near)+(k*37%(boss?130:430-near))
  const x=Math.round(z.x+r*Math.cos(angle)),y=Math.round(z.y+r*.86*Math.sin(angle))
  if(Math.hypot(x-z.x,y-z.y)<(boss&&z.village?328:near-8)||!home(x,y)||trail(x,y)<(boss?190:146))continue
  if(spots.some((s,n)=>Math.hypot(s[0]-x,s[1]-y)<(n?62:125)))continue
  spots.push([x,y])
 }
 return spots
}

// Quatro capitais. Cada planta é a união de áreas e passarelas sobre o vazio.
// pads: [x,y,raio] ou [x,y,meia-largura,meia-altura]. lanes: [x,y,u,v,meia-largura].
const ring=(n,rx,ry,turn=0)=>Array.from({length:n},(_,i)=>[Math.round(rx*Math.cos(turn+i*2*Math.PI/n)),Math.round(ry*Math.sin(turn+i*2*Math.PI/n))])
const loop=points=>points.map((a,i)=>[...a,...points[(i+1)%points.length]])
const oak=ring(24,400,285)
rules.capitals.push(
 {room:19,style:'forja',name:'Karn-Dhur',theme:'Fortaleza-forja · anões sobre a lava',square:'Pátio da Bigorna',gate:'Obsidiana',
  districts:['Salão dos Mestres','Mercado do Carvão','Cofre de Basalto','Currais de Ferro','Quartel do Malho','Galerias Profundas'],
  sites:[[-430,-270],[0,-310],[430,-270],[430,270],[0,310],[-430,270]],
  pads:[[0,0,172,120],[-430,-280,130,92],[0,-318,118,72],[430,-280,130,92],[430,280,130,92],[0,318,118,72],[-430,280,130,92],[-560,0,52,64],[560,0,52,64]],
  lanes:[[-172,0,-560,0,26],[172,0,560,0,26],[0,-120,0,-318,30],[0,120,0,318,30],[-430,-280,-430,280,22],[430,-280,430,280,22],[-430,-318,430,-318,18],[-430,318,430,318,18]],
  hall:[0,-62],houses:[[-505,-335],[-355,-335],[505,-335],[355,-335],[-505,225],[-355,225],[505,225],[355,225],[-78,-352],[78,-352],[-78,284],[78,284]],
  extras:[[-120,-70,'chamine'],[120,-70,'chamine'],[-125,70,'bigorna'],[125,70,'bigorna']],exits:[[-575,0],[575,0]]},
 {room:20,style:'mare',name:'Ondália',theme:'Arquipélago vivo · conchas e navios',square:'Ilha do Farol',gate:'Pérolas',
  districts:['Estaleiro das Ondas','Mercado Flutuante','Cofre da Ostra','Lagoa dos Hipocampos','Casa dos Arpões','Vila das Marolas'],
  sites:[[-350,-250],[60,-335],[425,-190],[330,240],[-90,325],[-455,110]],
  pads:[[0,0,138],[-350,-258,116],[60,-330,84],[425,-195,108],[330,245,122],[-90,325,92],[-455,110,102],[572,60,44],[-572,-90,42]],
  lanes:[[0,0,-210,-110,13],[-210,-110,-350,-250,13],[0,0,60,-330,13],[60,-330,260,-300,13],[260,-300,425,-195,13],[425,-195,572,60,13],[572,60,440,190,13],[440,190,330,245,13],[330,245,110,340,13],[110,340,-90,325,13],[-90,325,-300,250,13],[-300,250,-455,110,13],[-455,110,-572,-90,13],[-572,-90,-350,-250,13],[0,0,330,245,13],[0,0,-90,325,13]],
  hall:[-10,-72],houses:[[-420,-315],[-290,-330],[480,-255],[380,-262],[395,180],[270,185],[-150,275],[-515,55],[-400,55],[20,-378]],
  extras:[[90,70,'rede'],[-95,60,'ancora'],[395,300,'rede']],exits:[[585,60],[-585,-90]]},
 {room:21,style:'copa',name:'Arborália',theme:'Cidade-árvore · passarelas na copa',square:'Coração do Carvalho',gate:'Raízes',
  districts:['Ateliê das Folhas','Feira das Sementes','Oco do Tesouro','Ninho das Montarias','Guarda-Espinho','Ramos Altos'],
  sites:[[-400,0],[-200,-247],[200,-247],[400,0],[200,247],[-200,247]],
  pads:[[0,0,150],[-400,0,92],[-200,-247,88],[200,-247,88],[400,0,92],[200,247,88],[-200,247,88],[0,-385,46],[0,385,46]],
  lanes:[...loop(oak).map(l=>[...l,17]),[0,0,-400,0,15],[0,0,200,-247,15],[0,0,200,247,15],[0,-285,0,-385,15],[0,285,0,385,15]],
  hall:[0,-70],houses:[[-452,-42],[-350,-46],[-250,-292],[-148,-296],[252,-292],[148,-296],[452,-42],[350,-46],[252,200],[-252,200],[-148,204],[148,204]],
  extras:[[-95,55,'lumen'],[95,60,'lumen'],[-70,100,'cogumelo'],[80,-60,'cogumelo']],exits:[[0,-395],[0,395]]},
 {room:22,style:'ceu',name:'Nimbária',theme:'Capital suspensa · astrônomos e ventos',square:'Terraço do Planetário',gate:'Nuvens',
  districts:['Observatório dos Ventos','Bazar das Penas','Cofre das Alturas','Pouso das Rocas','Vigia do Horizonte','Jardins de Orvalho'],
  sites:[[-480,-300],[-230,-120],[60,-300],[470,-130],[230,140],[-160,310]],
  pads:[[0,0,120,74],[-480,-305,112,76],[-240,-130,96,66],[60,-310,124,68],[470,-135,110,78],[240,145,112,70],[-160,310,124,76],[480,310,96,66],[-480,120,84,60]],
  lanes:[[-480,-300,-240,-130,18],[-240,-130,0,0,18],[60,0,60,-310,18],[0,0,240,145,18],[240,145,470,-135,18],[240,145,480,310,18],[0,0,-160,310,18],[-240,-130,-480,120,18],[-480,120,-160,310,18],[60,-310,470,-135,18]],
  hall:[-34,-34],houses:[[-545,-350],[-420,-352],[-300,-172],[5,-350],[130,-345],[525,-180],[415,-184],[160,190],[-220,262],[-95,264],[530,268],[-525,84]],
  extras:[[85,40,'orbe'],[-90,42,'orbe'],[440,-90,'cata'],[-430,-265,'cata'],[-440,150,'cata']],exits:[[510,335],[-520,150]]}
)
for(const cap of rules.capitals.slice(2)){
 const blocks=[[cap.hall[0],cap.hall[1]-8,cap.style==='copa'?50:44,18],...cap.houses.map(([x,y])=>[x,y-8,27,14]),...cap.extras.map(([x,y])=>[x,y-3,11,7])]
 const inside=(x,y,m)=>cap.pads.some(([a,b,w,h])=>h==null?(x-a)**2+(y-b)**2<=(w-m)**2:Math.abs(x-a)<=w-m&&Math.abs(y-b)<=h-m)||
  cap.lanes.some(([a,b,u,v,w])=>{
   const dx=u-a,dy=v-b,k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
   return (x-a-dx*k)**2+(y-b-dy*k)**2<=(w-2)**2
  })
 cap.open=(x,y)=>Math.abs(x)<618&&Math.abs(y)<438&&inside(x,y,5)&&!blocks.some(([a,b,w,h])=>Math.abs(x-a)<=w&&Math.abs(y-b)<=h)
}
function connect(id,kind,from,x,y,to,u,v){rules.routes.push({id,kind,from,x,y,to,u,v},{id:id+'-back',kind,from:to,x:u,y:v,to:from,u:x,v:y})}
const gates=[[37,35],[19,14],[13,10],[64,66]]
rules.capitals.slice(2).forEach((cap,n)=>{
 const kind=['cave','boat','gate','gate'][n]
 gates[n].forEach((j,k)=>{const z=lands[j];connect(cap.style+'-'+k,kind,cap.room,...cap.exits[k],0,z.x,z.y)})
})
}
