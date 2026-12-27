// Guarda-roupa: aparências descobertas, tintas e conjuntos salvos. Só aparência, nenhum atributo.
// Compartilhado entre servidor e navegador. Carregue depois de captures.js. Efeitos em wardrobe.mjs, tela em wardrobe-ui.js.
{
const kinds=[0,1,2,4],seen=p=>[...(typeof p.fauna==='string'?p.fauna:'')].reduce((n,c)=>n+[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4][parseInt(c,16)||0],0)
// Medidas usadas para liberar tintas e móveis. Todas saem de registros que o jogo já guarda.
const measure={
 fortaleza:{text:(_,k)=>'Vença a Fortaleza pela rota '+(k==='ferro'?'Lâminas de Ferro':'Lamentos do Véu'),of:(p,k)=>Array.isArray(p.sea?.fortalezaRoutes)&&p.sea.fortalezaRoutes.includes(k)?1:0},
 rastros:{text:n=>'Vença '+n+' feras lendárias distintas',of:p=>rules.legendHunts?.found(p).length??0},
 especies:{text:n=>'Aviste '+n+' espécies',of:seen},
 estudo:{text:n=>'Complete '+n+' estudos no Caderno',of:p=>rules.wild.all.filter(q=>rules.hunt.stage(p,q)===3).length},
 mitica:{text:n=>'Vença o grau mítico '+n,of:p=>Math.floor(Number(p.sea?.mythicBest))||0},
 fenda:{text:n=>'Vença o grau '+n+' da Fenda',of:p=>rules.rifts.best(p)},
 golpes:{text:n=>'Capture '+n+' essências de chefe',of:p=>rules.captures.taken(p).length},
 visuais:{text:n=>'Descubra '+n+' aparências',of:p=>rules.wardrobe.owned(p).length},
 raid:{text:(_,k)=>'Vença '+({trono:'o Rei dos Mares',tianlong:'Tianlong',gaia:'Gaia',nihil:'Nihil'})[k],of:(p,k)=>Number(p.sea?.[k])||0},
 estacao:{text:(_,k)=>'Troque lembranças no festival da '+rules.seasons.list[rules.seasons.shop.find(q=>q.id===k).season].name,of:(p,k)=>rules.seasons.got(p).includes(k)?1:0},
 pista:{text:n=>'Troque '+n+' medalhas de corrida',of:(p,k)=>rules.turf.got(p).includes(k)?rules.turf.shop.find(q=>q.id===k).price:0},
 guerra:{text:n=>'Troque '+n+' marcas de guerra',of:(p,k)=>rules.feud.got(p).includes(k)?rules.feud.shop.find(q=>q.id===k).price:0},
 ceu:{text:n=>'Acenda '+n+' estrelas',of:p=>rules.zodiac.sum(p)},
 coliseu:{text:n=>'Troque '+n+' louros do Coliseu',of:(p,k)=>rules.bella.got(p).includes(k)?rules.bella.shop.find(q=>q.id===k).price:0},
 povo:{text:(n,k)=>'Alcance '+n+' de reputação como '+rules.raceInfo(k).name,of:(p,k)=>rules.racialRep?.points(p,k)??0},
 casas:{text:n=>'Troque '+n+' selos da sua casa',of:(p,k)=>rules.folk.got(p).includes(k)?rules.folk.shop.find(q=>q.id===k).price:0},
 exploracao:{text:n=>'Recupere '+n+' relicário(s) das expedições',of:p=>['amber','atlas','crown'].filter(k=>p.exploration?.[k]?.claimed===true).length},
 enigmas:{text:n=>'Resolva '+n+' mistérios',of:p=>rules.riddles.done(p).length},
 nivel:{text:n=>'Chegue ao nível '+n,of:p=>p.level}
}
const tints=[
 ['Rubi','#da5340'],['Ametista','#9871ff'],['Jade','#36c591'],['Safira','#4694ec'],['Ouro velho','#efa93f'],['Rosa','#e855a1'],['Linho','#d8ccb0'],['Carvão','#3a3a48'],
 ['Musgo','#6a8a3c','especies',25],['Terracota','#b8603a','especies',60],['Ferrugem','#8a4020','especies',120],['Aurora','#7af0d0','especies',200],
 ['Couro','#7a5030','estudo',1],['Pelagem de lobo','#a8b0bc','estudo',10],['Lume','#c8ff6a','fenda',3],['Magma','#ff5a1e','fenda',7],['Cristal','#e0b8ff','fenda',12],
 ['Bruma','#b8c8d8','golpes',3],['Sangue de dragão','#8a1020','golpes',15],['Tecelã','#5a2a6a','visuais',30],['Seda real','#fff0c8','visuais',80],
 ['Fundo do mar','#0a5a7a','raid',1,'trono'],['Céu de jade','#9af0a0','raid',1,'tianlong'],['Coração de Gaia','#ffc85a','raid',1,'gaia'],['Vazio','#1a1030','raid',1,'nihil'],['Ascendente','#fffaf0','nivel',61],
 ['Pétala','#ff8ac0','estacao',1,'petala'],['Vagalume','#d0ff5a','estacao',1,'vagalume'],['Abóbora','#ff7a1a','estacao',1,'abobora'],['Primeira Neve','#e8f6ff','estacao',1,'primeiraneve'],['Segredo','#4a3a8a','enigmas',3],['Poeira de Pista','#c8a878','pista',3,'poeira'],['Faixa do Vencedor','#ff3a5a','pista',8,'faixa'],['Estandarte','#7a1a3a','guerra',12,'estandarte'],['Aço de Cerco','#9ab0c8','guerra',25,'cerco'],['Poeira de Estrela','#c8d4ff','ceu',20],['Meia-Noite Acesa','#2a3a9a','ceu',40],['Areia do Coliseu','#d8b070','coliseu',10,'areia'],['Louro','#6a9a3a','coliseu',25,'louro'],['Cobre da Têmpera','#d87a3a','casas',15,'cobre'],['Véu do Luar','#8ad8f0','casas',15,'lunar'],
 ['Âmbar dos Caminhos','#d5a35d','povo',20,0],['Aço da Aliança','#b7c9d3','povo',60,0],['Folha Lunar','#87cba7','povo',20,1],['Esmeralda do Círculo','#188567','povo',60,1],['Bronze dos Túneis','#b87342','povo',20,2],['Oliva da Oficina','#667d32','povo',60,2],['Bruma do Véu','#9bcbef','povo',20,3],['Luz Espectral','#bb94df','povo',60,3],
 ['Cinza da Cripta','#858477','povo',20,4],['Verde do Ossuário','#65795b','povo',60,4],['Cobre Engenhoso','#bf854d','povo',20,5],['Turquesa Mecânica','#55a9a3','povo',60,5],['Violeta do Horizonte','#916bc1','povo',20,6],['Ônix Celeste','#4a4168','povo',60,6]
,
 ['Íris Mítica','#d682fb','mitica',3],['Bronze Astral','#ea9854','mitica',6],['Prisma do Abismo','#91f4ef','mitica',10],
 ['Âmbar Arqueológico','#d4a66b','exploracao',1],['Coroa de Malaquita','#2fbfa2','exploracao',3],['Vigília das Feras','#60ceb0','rastros',3],
 ['Ferro dos Condenados','#a97448','fortaleza',1,'ferro'],['Véu dos Condenados','#8572bc','fortaleza',1,'veu']
].map(([name,hex,need,n,k])=>({name,hex,need,n,k}))
const parts=[{key:'a',name:'Manto'},{key:'g',name:'Detalhes'},{key:'h',name:'Cabelo'}]
const code=o=>[o.slot,o.rank,o.set,o.slot?0:o.kind].join('.')
const all=[];for(let s=0;s<6;s++)for(let r=0;r<6;r++)for(let t=0;t<3;t++)for(const k of s?[0]:kinds)all.push([s,r,t,k].join('.'))
const valid=new Set(all)
rules.unlock={measure,ok:(p,q)=>!q.need||measure[q.need].of(p,q.k)>=q.n,text:q=>q.need?measure[q.need].text(q.n,q.k):''}
const W=rules.wardrobe={tints,parts,code,all,outfits:4,
 valid:key=>valid.has(key),
 owned:p=>Array.isArray(p.looks)?p.looks:[],
 parse(key){const [slot,rank,set,kind]=key.split('.').map(Number);return {slot,rank,set,kind}},
 name(key){const o=W.parse(key);return rules.rarity[o.rank]+' · '+rules.sets[o.set]+(o.slot?'':' · '+rules.skills[o.kind])},
 open:(p,i)=>!!tints[i]&&rules.unlock.ok(p,tints[i]),
 hue:(a,part)=>tints[a.tint?.[part]]?.hex||null
}
}
