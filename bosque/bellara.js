// Coliseu de Bellara e relógio dos chefes. Regras compartilhadas entre servidor e navegador.
// Carregue depois de feud.js e geodes.js. Servidor em bellara.mjs (coliseu) e hourly.mjs (chefes). Tela em bellara-ui.js.
{
const MIN=60000
// ---- Relógio: um chefe a cada 30 minutos, na hora cheia e na meia. Cada um volta a cada quatro horas.
const bosses=[
 {key:'zanga',name:'Zanguruna, a Rainha Errante',place:38,look:4,level:10},
 {key:'moedor',name:'Moedor de Trilhas',place:49,look:8,level:15},
 {key:'tinta',name:'Nhá Tinta',place:50,look:11,level:22},
 {key:'goela',name:'Goela das Areias',place:57,look:16,level:28},
 {key:'cinzalva',name:'Cinzalva',place:66,look:17,level:36},
 {key:'ferrugem',name:'Dom Ferrugem',place:73,look:31,level:42},
 {key:'vigia',name:'O Vigia sem Pálpebra',place:82,look:20,level:50},
 {key:'juiza',name:'A Juíza Ossária',place:96,look:30,level:60}
].map((b,i)=>({...b,i,tier:rules.provinces[b.place].tier}))
// Lugar firme, longe do colosso da região, do marco e da vila.
const spot=z=>{const [king]=rules.landSpawns(z);for(let r=230;r<430;r+=40)for(let a=0;a<12;a++){const x=Math.round(z.x+r*Math.cos(a*.524+z.i)),y=Math.round(z.y+r*.8*Math.sin(a*.524+z.i));if(rules.province(x,y)?.i===z.i&&!rules.peakAt?.(x,y,110)&&Math.hypot(x-king[0],y-king[1])>260&&Math.hypot(x-z.monument.x,y-z.monument.y)>120&&(!z.village||Math.hypot(x-z.village.x,y-z.village.y)>260))return {x,y}}return {x:z.x,y:z.y}}
for(const b of bosses)Object.assign(b,spot(rules.provinces[b.place]))
const H=rules.hourly={bosses,every:30*MIN,warn:5*MIN,stay:15*MIN,hp:1600,each:.6,most:12,range:700,
 slot:t=>Math.floor(t/H.every),of:slot=>bosses[((slot%bosses.length)+bosses.length)%bosses.length],
 next:(b,t)=>{const s=H.slot(t),k=((b.i-s)%8+8)%8;return (k?s+k:s+8)*H.every},
 prize:b=>({gold:60+40*b.tier,xp:18,geo:[Math.min(7,b.tier),Math.min(7,b.tier+1)]})}
// ---- Coliseu: quatro salas ao mesmo tempo. Três rodadas, ficam duas salas; mais três, fica uma; e duas finais.
const themes=[
 {key:'colmeia',name:'Colmeia',z:43},{key:'recife',name:'Recife',z:50},{key:'deserto',name:'Deserto Rubro',z:57},{key:'geada',name:'Geada',z:64},
 {key:'lava',name:'Rio de Lava',z:71},{key:'fungo',name:'Cogumelos',z:79},{key:'tabuleiro',name:'Tabuleiro',z:87},{key:'tinta',name:'Mar de Tinta',z:97}
]
const B=rules.bella={themes,theme:k=>themes.find(q=>q.key===k),usual:['colmeia','deserto','lava'],
 every:60*MIN,minute:15,warn:5*MIN,halls:4,size:4,level:10,room:14,
 stages:[{rounds:3,keep:2,hp:1,hit:1,gap:1100},{rounds:3,keep:1,hp:1.35,hit:1.25,gap:1000},{rounds:2,keep:1,hp:1.8,hit:1.5,gap:900}],
 round:45000,rest:7000,bossAt:22000,
 // Vida em golpes de quem está na sala; pontos por criatura.
 kinds:[{hp:2,points:10,speed:4.2,hit:.03},{hp:2.8,points:15,speed:3.4,hit:.04},{hp:4,points:25,speed:2.6,hit:.055}],boss:{hp:26,points:150,speed:2.2,hit:.04,wind:1500,every:4200,radius:52,blast:.24},
 crowd:n=>4+2*n,share:n=>n**.85,combo:{ms:3500,step:.05,most:20},
 par:420,
 start:t=>{const h=Math.floor((t-B.minute*MIN)/B.every)*B.every+B.minute*MIN;return h+B.every},
 open:t=>B.start(t)-t<=B.warn,
 names:['Filhos do Barro','Lâminas de Cobre','Coro do Abismo','Os Três Irmãos','Guarda do Coliseu'],
 prize:[{gold:50,xp:8,laurels:1},{gold:110,xp:18,laurels:3},{gold:220,xp:32,laurels:6}],paid:4,crown:10,crownSize:2,
 laurels:p=>Math.max(0,Math.floor(p.laurels)||0),got:p=>Array.isArray(p.bellaGot)?p.bellaGot:[],
 shop:[{id:'areia',price:10,name:'Tinta Areia do Coliseu',tint:true},{id:'louro',price:25,name:'Tinta Louro',tint:true},{id:'violetas',price:5,name:'3 geodos Violeta',geo:[5,3]},{id:'solar',price:12,name:'2 geodos Solar',geo:[6,2]},{id:'estelar',price:20,name:'1 geodo Estelar',geo:[7,1]}]}
}
