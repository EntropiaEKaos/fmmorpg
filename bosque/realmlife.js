// Mundo vivo: estações do ano, General Cinzento e obras do reino. Regras compartilhadas entre servidor e navegador.
// Carregue depois de nature.js. Servidor em seasons.mjs, legion.mjs e works.mjs. Tela em realmlife-ui.js.
{
const DAY=86400000,WEEK=604800000,MIN=60000
// ---- Estações: uma por semana real, na ordem. type é o recurso que rende mais.
const seasons=[
 {key:'floracao',name:'Floração',icon:'❀',color:'#ffb8dc',type:1,text:'Ervas rendem 1 a mais.',festival:'Festa das Pétalas'},
 {key:'estio',name:'Estio',icon:'☀',color:'#ffd86a',type:2,text:'Pescarias rendem 1 a mais.',festival:'Noite dos Vagalumes'},
 {key:'colheita',name:'Colheita',icon:'❧',color:'#ff9a4a',type:3,text:'Madeira rende 1 a mais.',festival:'Feira da Colheita'},
 {key:'geada',name:'Geada',icon:'❄',color:'#c0ecff',type:0,text:'Minérios rendem 1 a mais.',festival:'Vigília da Geada'}
]
const S=rules.seasons={list:seasons,every:4,cap:120,tree:60,boon:30*MIN,xp:10,x:180,y:-62,room:3,
 week:t=>Math.floor(t/WEEK),at:t=>((Math.floor(t/WEEK)%4)+4)%4,now:t=>seasons[S.at(t)],ends:t=>(Math.floor(t/WEEK)+1)*WEEK,
 deeds:p=>(p.kills||0)+(p.gathers||0)+(p.crafts||0),coins:p=>Math.max(0,Math.floor(p.fest?.coins)||0),
 got:p=>Array.isArray(p.fest?.got)?p.fest.got:[],
 // Barraca do festival: só vende na própria estação. k: tinta (índice em wardrobe.tints), móvel ou item da bolsa.
 shop:[
  {id:'petala',season:0,price:60,name:'Tinta Pétala',tint:1},{id:'arco-flores',season:0,price:90,name:'Arco de flores',home:'arcoflores'},
  {id:'vagalume',season:1,price:60,name:'Tinta Vagalume',tint:1},{id:'pote-luzes',season:1,price:90,name:'Pote de vagalumes',home:'potevagalume'},
  {id:'abobora',season:2,price:60,name:'Tinta Abóbora',tint:1},{id:'mesa-colheita',season:2,price:90,name:'Mesa da colheita',home:'mesacolheita'},
  {id:'primeiraneve',season:3,price:60,name:'Tinta Primeira Neve',tint:1},{id:'boneco',season:3,price:90,name:'Boneco de neve',home:'boneconeve'},
  {id:'cesta',price:15,name:'Cesta de viagem · 4 poções e 4 ervas',bag:{6:4,1:4}},{id:'sopro',price:25,name:'Embrulho de festa · 5 essências e 60 moedas',bag:{2:5},gold:60}
 ]}
// ---- General Cinzento.
const L=rules.legion={name:'Varruk, o General Cinzento',short:'Varruk',march:30*MIN,exile:120*MIN,siege:12*MIN,warn:5*MIN,most:5,reach:900,near:470,camp:180,
 hp:5500,each:.6,crowd:8,hold:.08,power:22,learn:30,soldier:{hp:110,power:9,many:5,wave:40000,waves:3},guard:{captain:520,many:5},
 prize:{gold:70,xp:220,coins:15},free:{gold:35,xp:110,coins:8},
 villages:()=>rules.lands.filter(z=>z.village),
 // Onde fica o estandarte de uma vila tomada.
 post:z=>L.spot(z,150,.9),
 spot(z,r,a){for(let i=0;i<16;i++){const w=a+i*.39,x=Math.round(z.village.x+r*Math.cos(w)),y=Math.round(z.village.y+r*.85*Math.sin(w));if(!rules.peakAt?.(x,y,24)&&rules.province(x,y)===z)return {x,y}}return {x:z.village.x,y:z.village.y+120}}
}
// ---- Obras: materiais contam pontos; cada fase tem a sua lista.
const goods={
 minerio:{name:'Minério',bag:0,xp:2},erva:{name:'Erva',bag:1,xp:2},madeira:{name:'Madeira',stock:1,xp:2},essencia:{name:'Essência',bag:2,xp:3},
 lingote:{name:'Lingote',bag:3,xp:6},tinta:{name:'Tinta',bag:4,xp:6},pedra:{name:'Pedra lisa',bag:5,xp:6},ouro:{name:'Ouro',gold:true,xp:.1}
}
const works=[
 {key:'estalagem',name:'Estalagem dos Três Ventos',x:-1100,y:1800,icon:'⌂',text:'Descanso completo no meio da estrada do sul.',done:'A lareira está acesa. Entre e descanse.',phases:[{madeira:80,erva:40},{lingote:20,pedra:20,ouro:800},{tinta:12,essencia:40,ouro:1200}]},
 {key:'torres',name:'Torres de Vigia',x:-1960,y:1740,icon:'♜',text:'O reino vê o General chegar 5 minutos antes, e as vilas resistem 4 minutos a mais.',done:'Os vigias acendem o fogo quando a legião se move.',phases:[{madeira:100,minerio:60},{lingote:35,pedra:30},{essencia:60,ouro:2000}]},
 {key:'arcos',name:'Arcos da Estrada Real',x:-620,y:920,icon:'∩',text:'Três arcos ligados: norte, meio e fim das Terras do Sul.',done:'Atravesse o arco para viajar por 10 moedas.',gates:[{name:'Arco do Norte',x:-620,y:920},{name:'Arco Soterrado',x:-3020,y:4520},{name:'Arco dos Espelhos',x:-3120,y:8080}],toll:10,phases:[{minerio:120,madeira:60},{pedra:50,lingote:30},{essencia:100,tinta:20,ouro:3000}]},
 {key:'jardim',name:'Jardim das Quatro Estações',x:-1080,y:2660,icon:'❀',text:'Um jardim com os quatro recursos, que renascem na metade do tempo.',done:'Colha à vontade. O jardim se cuida.',phases:[{erva:120,madeira:40},{pedra:30,tinta:20},{essencia:80,ouro:1600}]}
]
rules.works={goods,list:works,range:92,most:50,get:key=>works.find(w=>w.key===key),
 has:(p,g)=>g.gold?p.gold:g.stock!=null?p.stock?.[g.stock]||0:p.bag[g.bag]||0,
 take(p,g,n){if(g.gold)p.gold-=n;else if(g.stock!=null)p.stock[g.stock]-=n;else p.bag[g.bag]-=n},
 near:(p,w)=>!p.room&&!p.match&&(w.gates?.some(g=>Math.hypot(p.x-g.x,p.y-g.y)<=rules.works.range)||Math.hypot(p.x-w.x,p.y-w.y)<=rules.works.range),
 // O portão em que o herói está, entre os arcos.
 gate:(p,w)=>p.room||p.match?-1:(w.gates||[]).findIndex(g=>Math.hypot(p.x-g.x,p.y-g.y)<=rules.works.range)}
}
