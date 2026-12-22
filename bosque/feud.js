// Disputas: guerra pelo mapa entre guildas, baú na arena e bonecos de treino. Regras compartilhadas entre servidor e navegador.
// Carregue depois de ties.js. Servidor em feud.mjs (guerra) e yard.mjs (baú e bonecos). Tela em feud-ui.js.
{
const DAY=86400000,MIN=60000
// ---- Domínios: um por vila do sul. Cada região pertence à vila mais próxima.
const domains=rules.lands.filter(z=>z.village).map((z,i)=>({i,place:z.i,name:z.village.name,tier:z.tier,x:z.village.x,y:z.village.y}))
const F=rules.feud={domains,size:5,most:5,post:210,level:10,
 // Domínio neutro se ataca a qualquer hora. Domínio com dono, só das 19h às 22h de Brasília.
 open:[22,25],muster:{free:45000,held:120000},rest:20*3600000,limit:10*MIN,back:9000,
 inWindow:t=>{const h=new Date(t).getUTCHours();return h>=22||h<1},
 week:t=>rules.seasons.week(t),
 of(p){if(p.room||p.match||!rules.inSouth(p.x,p.y))return null;let best=null,near=1e9;for(const q of domains){const n=Math.hypot(q.x-p.x,q.y-p.y);if(n<near){near=n;best=q}}return best},
 near:(p,q)=>!p.room&&!p.match&&!p.aloft&&Math.hypot(q.x-p.x,q.y-p.y)<=F.post,
 // Tributo por dia, para cada membro: soma dos domínios da guilda.
 tribute:list=>({gold:list.reduce((n,q)=>n+20+15*q.tier,0),essence:list.reduce((n,q)=>n+Math.ceil(q.tier/2),0)}),
 prize:{win:{gold:120,xp:20,marks:5},loss:{gold:40,xp:8,marks:2},paid:3,week:15},
 marks:p=>Math.max(0,Math.floor(p.warMarks)||0),got:p=>Array.isArray(p.warGot)?p.warGot:[],
 shop:[{id:'estandarte',price:12,name:'Tinta Estandarte',tint:true},{id:'cerco',price:25,name:'Tinta Aço de Cerco',tint:true},{id:'provisao',price:3,name:'Provisão de campanha · 5 poções e 5 essências',bag:{6:5,2:5}}],
 free:p=>!p.match&&!p.down&&!p.out&&!p.aloft&&!p.rowing&&!p.lift&&!rules.zone(p)&&(!p.room||p.room>=3&&p.room<=9&&p.room!==5||rules.isCapital(p.room))
}
// ---- Campo. Azul (0) ataca pela esquerda; rubro (1) defende à direita. Os dois lados são iguais.
const S=rules.siege={room:14,w:560,h:225,wall:340,gap:62,forge:{r:62,hold:12000,every:38000},
 // Vida em golpes: multiplica o ataque médio de quem luta.
 hp:{torre:55,portao:80,vigia:55,cristal:90,soldado:8,catapulta:16},blunt:.6,
 shot:{range:172,every:1700,hero:.085},grunt:{range:34,sight:120,every:1200,hero:.04,hit:1.2,wall:.35,speed:3.4,back:12000},
 cat:{range:150,every:2600,hit:6,speed:1.7},
 forts:side=>{const d=side?1:-1;return [{k:'torre',x:190*d,y:0},{k:'portao',x:340*d,y:0},{k:'vigia',x:425*d,y:-125},{k:'vigia',x:425*d,y:125},{k:'cristal',x:500*d,y:0}]},
 base:side=>[(side?1:-1)*532,0],
 names:{torre:'Torre',portao:'Portão',vigia:'Vigia',cristal:'Cristal',soldado:'Recruta',catapulta:'Catapulta'},
 // gates: vida dos dois portões. O próprio time sempre passa.
 pass(team,x,y,gates){
  if(Math.abs(x)>S.w||Math.abs(y)>S.h)return false
  for(const s of [0,1])if(Math.abs(x-(s?1:-1)*S.wall)<11&&(Math.abs(y)>S.gap||s!==team&&gates[s]))return false
  return true
 }}
// ---- Baú da arena: quem abre fica exposto.
rules.chest={first:20000,every:35000,ms:3000,range:34,harm:1.35,luck:[['vida',.4],['mana',.2],['monstro',.4]],heal:.4,mimic:{ms:14000,hit:.09,every:1100,hp:5}}
// ---- Bonecos de treino da Vila do Cedro.
rules.dummy={room:3,ms:30000,board:10,spots:[{x:92,y:-82},{x:128,y:-92}],near:p=>p.room===3&&!p.match&&rules.dummy.spots.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<=60)}
}
