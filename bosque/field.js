// Campo: horta, cozinha e pesca. Regras compartilhadas entre servidor e navegador.
// Carregue depois de trove.js e agenda.js. Servidor em field.mjs, tela em field-ui.js.
{
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},own=(o,k)=>Object.hasOwn(obj(o),k)?num(o[k]):0,MIN=60000
// ---- Horta. Estação certa: chance dobrada de gigante e uma unidade a mais.
const crops=`
trigo|Trigo|4|20|4|1|#d8b04a|#f4dc8a|2
cenoura|Cenoura|6|30|4|1|#e07a28|#ffb060|3
tomate|Tomate|8|45|4|5|#d83a2c|#ff8a70|1
morango|Morango|12|60|4|8|#e0304a|#ff90a0|0
milho|Milho|12|75|5|10|#e8c030|#fff0a0|1
pimenta|Pimenta|16|90|4|15|#c81e1e|#ff6a3a|1
abobora|Abóbora|22|150|3|18|#d8741e|#ffb84a|2
cogumelo|Cogumelo-lume|26|200|4|22|#7a5ac8|#c8a8ff|3
uva|Uva|30|300|5|26|#6a2a8a|#b46ae0|2
sonho|Flor-do-sonho|60|480|2|35|#3a6ad8|#a8d0ff|0
`.trim().split('\n').map(l=>{const [key,name,price,mins,crop,level,color,light,season]=l.split('|');return {key,name,price:+price,ms:mins*MIN,crop:+crop,level:+level,color,light,season:+season}})
const F=rules.farm={crops,get:k=>crops.find(q=>q.key===k)||null,most:10,extra:4,water:.25,help:.1,helpGold:15,helps:5,giant:.08,town:2,
 plots:p=>p.house?Math.min(F.most,4+Math.floor(p.level/8))+(p.premium?F.extra:0):F.town,
 // Com casa, a horta fica nela. Sem casa, há dois canteiros comuns em qualquer cidade ou vila.
 place:p=>!p.match&&(p.house?p.room===5&&!p.visiting:rules.isTown(p.room)||!p.room&&!!rules.villageAt?.(p)),
 beds:p=>Array.isArray(p.farm)?p.farm:[],ripe:(q,t)=>!!q&&t>=q.end,stage:(q,t)=>!q?0:t>=q.end?3:t>=q.at+(q.end-q.at)*.55?2:1,
 sell:q=>Math.max(1,Math.round(q.price*.32))}
// ---- Pesca.
const waters={rio:'Rios do norte',lago:'Lagos do sul',frio:'Águas frias',ilhas:'Arquipélago Corsário',jade:'Império de Jade',terra:'Terra Partida',umbra:'Submundo',fundo:'Profundezas',ceu:'Céu de Éldor'}
const fish=`
rio|lambari|Lambari-prata|1|6|14|||#b8c8d8;rio|truta|Truta do Bosque|1|20|46|||#7a9a5a;rio|bagre|Bagre-bigodudo|2|35|92|n||#5a4a3a;rio|dourado|Dourado de Éldor|3|50|112||1|#f0b830
lago|tilapia|Tilápia-lótus|1|15|38|||#d8a0b8;lago|piranha|Piranha-rubi|2|14|34|d||#d83a3a;lago|traira|Traíra-espinho|1|25|58|||#4a6a4a;lago|carpa|Carpa-pétala|3|40|96||0|#ffa8c8
frio|perca|Perca-geada|1|18|42|||#a8d8f0;frio|esturjao|Esturjão-cinza|2|70|190|||#8a94a0;frio|lucio|Lúcio-fantasma|2|45|118|n||#c8d8e0;frio|salmao|Salmão de cristal|3|50|108||3|#ff9a8a
ilhas|sardinha|Sardinha-corsária|1|10|24|||#8ab8d8;ilhas|atum|Atum-azul|2|80|230|d||#2a5a9a;ilhas|balao|Peixe-balão|1|12|40|||#f0d070;ilhas|espadarte|Espadarte-rei|3|140|390|||#4a6aa8
jade|koi|Koi-nanquim|1|25|70|||#f0f0f0;jade|enguia|Enguia-lanterna|2|50|130|n||#ffd86a;jade|leque|Peixe-leque|1|14|36|||#e86a8a;jade|dragao|Dragãozinho-d'água|3|60|150|||#4ad09a
terra|celacanto|Celacanto|2|90|200|||#4a5a8a;terra|pedra|Peixe-pedra|1|20|52|||#8a7a68;terra|trilobita|Trilobita|1|6|22|||#b89868;terra|tita|Bagre-titã|3|150|420|||#6a4a3a
umbra|cego|Olho-cego|1|15|44|||#c8b8d8;umbra|vela|Peixe-vela|1|18|50|||#ffb04a;umbra|lamento|Enguia-lamento|2|70|170|||#6a4a9a;umbra|mortos|Carpa dos mortos|3|45|120|||#a8ffd0
fundo|cascudo|Cascudo-cristal|1|14|38|||#9ae0f0;fundo|tetra|Tetra-lume|1|4|12|||#4affc8;fundo|salamandra|Salamandra-d'água|2|30|84|||#ff8a5a;fundo|abissal|Bagre-abissal|3|80|240|||#2a2a4a
ceu|nuvem|Peixe-nuvem|1|20|60|||#f0f6ff;ceu|brisa|Arraia-brisa|2|60|180|d||#8ac8f0;ceu|vidro|Voador-de-vidro|1|10|30|||#d8fff8;ceu|baleote|Baleote-estrela|3|200|520|n||#5a5ac8
`.trim().split(/[\n;]/).map(l=>{const [water,key,name,rank,min,max,hour,season,color]=l.split('|');return {water,key:'p_'+key,name,rank:+rank,min:+min,max:+max,hour:hour||null,season:season===''?null:+season,color}})
const A=rules.angle={fish,waters,get:k=>fish.find(q=>q.key===k)||null,range:62,wait:[2200,6500],window:2000,gap:700,odds:[0,62,28,8],price:[0,4,13,55],
 spots:[{id:'pesca-bosque',x:221,y:78,name:'Pesqueiro do Bosque'},{id:'pesca-ambar',x:221,y:600,name:'Pesqueiro dos Campos'}],
 near(p,nodes){let best=null,n=A.range;for(const q of [...(p.room?[]:A.spots),...nodes]){if(q.type!=null&&q.type!==2||(q.room||0)!==(p.room||0))continue;const v=Math.hypot(q.x-p.x,q.y-p.y);if(v<n){n=v;best=q}}return best},
 water(p){const r=p.room&&rules.realm(p.room);if(r)return waters[r.key]?r.key:'lago';if(p.room)return 'lago';const z=rules.province(p.x,p.y);return !z||z.i<36?'rio':z.tier>=4?'frio':'lago'},
 bites:(w,t)=>fish.filter(q=>q.water===w&&(q.season==null||rules.seasons.at(t)===q.season)&&(!q.hour||(q.hour==='n')===rules.wild.night(t))),
 best:(p,k)=>own(p.angler,k),cm:n=>n>=100?(n/100).toFixed(2).replace('.',',')+' m':n+' cm',
 // Peixe da semana: um que todo mundo alcança.
 week:t=>rules.seasons.week(t),star:w=>{const l=fish.filter(q=>['rio','lago'].includes(q.water)&&!q.season&&q.season!==0&&q.rank<3);return l[w%l.length]},prize:[600,350,200]}
// ---- Cozinha.
const effects={dano:n=>'+'+n+'% de dano em monstros',guarda:n=>'−'+n+'% de dano recebido',xp:n=>'+'+n+'% de XP dos abates',ouro:n=>'+'+n+'% de ouro dos abates',coleta:n=>'+'+n+'% de recurso extra',pesca:n=>'peixes raros '+n+'% mais comuns'}
const dishes=[
 {key:'pao',name:'Pão de trigo',need:{trigo:2},gain:{xp:6},ms:20,chef:0},{key:'grelhado',name:'Peixe grelhado',need:{peixe:2},gain:{dano:4},ms:20,chef:0},{key:'sopa',name:'Sopa de cenoura',need:{cenoura:2,peixe:1},gain:{guarda:5},ms:20,chef:2},
 {key:'geleia',name:'Geleia de morango',need:{morango:2},gain:{coleta:10},ms:30,chef:5},{key:'suco',name:'Suco de uva',need:{uva:2},gain:{pesca:25},ms:30,chef:8},{key:'curry',name:'Curry ardido',need:{pimenta:2,cenoura:2},gain:{dano:6},ms:30,chef:12},
 {key:'torta',name:'Torta de abóbora',need:{abobora:1,trigo:2},gain:{ouro:12},ms:30,chef:16},{key:'ensopado',name:'Ensopado da serra',need:{tomate:2,cogumelo:1,peixe:1},gain:{guarda:7},ms:30,chef:22},{key:'bolo',name:'Bolo de festa',need:{trigo:3,morango:2,milho:1},gain:{xp:12},ms:40,chef:30},{key:'cha',name:'Chá do sonho',need:{sonho:1},gain:{xp:8,ouro:8},ms:60,chef:40},
 {key:'colheita',name:'Banquete da Colheita',need:{trigo:6,tomate:4,abobora:2,peixe:4},gain:{dano:6,guarda:5},ms:40,chef:25,feast:true},{key:'caldeirada',name:'Caldeirada dos Mares',need:{peixe:8,pimenta:3,milho:3},gain:{dano:6,xp:8},ms:40,chef:35,feast:true},{key:'reino',name:'Festa do Reino',need:{trigo:6,morango:4,uva:4,sonho:1},gain:{xp:12,ouro:12,coleta:10},ms:60,chef:50,feast:true}
]
const K=rules.kitchen={dishes,effects,range:160,get:k=>dishes.find(q=>q.key===k)||null,chef:p=>num(p.chef),
 fishes:p=>fish.filter(q=>own(p.pantry,q.key)),have:(p,k)=>k==='peixe'?fish.reduce((n,q)=>n+own(p.pantry,q.key),0):own(p.pantry,k),
 can:(p,q)=>K.chef(p)>=q.chef&&Object.entries(q.need).every(([k,n])=>K.have(p,k)>=n),
 label:k=>k==='peixe'?'peixe':(F.get(k)?.name||A.get(k)?.name||k).toLowerCase(),
 plate:(p,k)=>own(p.larder,k),
 // Efeito do prato que está valendo.
 fed(p,t){const q=p.fed&&p.fed.until>t&&K.get(p.fed.k);return q?q.gain:null},text:q=>Object.entries(q.gain).map(([k,n])=>effects[k](n)).join(' · '),
 stock:(p,k)=>own(p.pantry,k)}
rules.ledger.pages.push({key:'peixes',name:'Peixes pescados',icon:'≈',of:p=>fish.filter(q=>A.best(p,q.key)).length,total:fish.length},{key:'pratos',name:'Pratos preparados',icon:'♨',of:p=>dishes.filter(q=>Array.isArray(p.dishes)&&p.dishes.includes(q.key)).length,total:dishes.length})
rules.agenda.add((p,s,t)=>{
 const beds=F.beds(p),live=beds.filter(Boolean),ripe=live.filter(q=>F.ripe(q,t)).length,dry=live.filter(q=>!q.w&&!F.ripe(q,t)).length,next=live.filter(q=>!F.ripe(q,t)).sort((a,b)=>a.end-b.end)[0],go={book:['campo',0]}
 if(ripe)return [{when:'hoje',icon:'❧',name:'Horta pronta para colher',text:ripe+(ripe>1?' canteiros maduros.':' canteiro maduro.'),ready:true,go}]
 if(dry)return [{when:'hoje',icon:'❧',name:'Regue a horta',text:dry+(dry>1?' canteiros secos.':' canteiro seco.'),go}]
 return [next?{when:'breve',icon:'❧',name:'Horta',text:F.get(next.k).name+' fica pronto em '+rules.agenda.mins(next.end-t)+'.',at:next.end,go}:{when:'hoje',icon:'❧',name:'Horta vazia',text:'Plante algo e volte mais tarde.',go}]
})
rules.agenda.add((p,s,t)=>{const v=s.angle;return v?[{when:'hoje',icon:'≈',name:'Peixe da semana: '+A.get(v.key).name,text:v.mine?'Seu maior: '+A.cm(v.mine)+'.':'Pesque um e entre no placar.',go:{book:['campo',2]}}]:null})
}
