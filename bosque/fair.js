// Festas e estrada: último de pé, esconde-esconde, pedras malignas e comércio com escolta e assalto.
// Carregue depois de folk.js, trove.js e agenda.js. Servidor em fair.mjs (festas) e road.mjs (estrada). Tela em fair-ui.js.
{
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,HOUR=3600000,MIN=60000
// ---- Uma festa por hora, aos 45 minutos, em rodízio. Coliseu e relógio dos chefes usam os outros horários.
const kinds=[{key:'capuz',name:'Último de Pé',icon:'☗',text:'Doze encapuzados iguais. Alguns são heróis, outros não. O chão encolhe, e vence quem sobrar.'},{key:'esconde',name:'Esconde-esconde',icon:'❦',text:'Vire um barril, um arbusto ou uma pedra. Quem procura tem 100 segundos.'},{key:'pedras',name:'Pedras Malignas',icon:'◆',text:'Seis pedras caem em uma região e soltam feras. As duas casas disputam quem quebra mais.'}]
const F=rules.fair={kinds,minute:45,warn:5*MIN,room:14,level:5,paid:3,
 start:t=>{const h=Math.floor(t/HOUR)*HOUR+45*MIN;return h>t?h:h+HOUR},kind:at=>kinds[Math.floor(at/HOUR)%3],open:t=>F.start(t)-t<=F.warn&&F.kind(F.start(t)).key!=='pedras',
 next:(key,t)=>{let at=F.start(t);while(F.kind(at).key!==key)at+=HOUR;return at},
 // Último de pé: todos têm a mesma vida, em corações, e o mesmo golpe.
 capuz:{total:12,fewest:5,hearts:5,reach:46,every:900,ms:150000,least:.2,burn:2500,speed:4,gold:20,win:200,floor:t=>Math.max(.2,1-Math.max(0,t-10000)/125000)},
 // Esconde-esconde.
 esconde:{hide:15000,seek:100000,seekers:4,hiders:4,decoys:30,touch:42,wrong:2500,change:3000,speed:{hide:2.4,seek:4.6},squeak:25000,win:130,part:50,props:['barril','arbusto','pedra','caixote','vaso','cogumelo']},
 pedras:{n:6,stay:12*MIN,hp:900,each:.5,most:8,waves:[.75,.5,.25],swarm:3,swarmMs:60000,near:560,share:.03,points:25,house:60,places:[37,44,49,56,62,71,74,82,88,95],prize:tier=>({gold:50+30*tier,xp:8,geo:Math.min(5,tier)})}}
// ---- Estrada: mercador compra em uma vila e vende em outra; caçador escolta; ladrão assalta quem aceitou o risco.
const goods=['Farinha de centeio','Cestos de bambu','Óleo de lótus','Tambores','Conchas polidas','Sal de atol','Tâmaras','Peles do norte','Penas raras','Engrenagens','Chapéus de cogumelo','Livros antigos','Caldas doces','Vidro de nuvem']
const posts=rules.villages.map((v,n)=>({n,i:v.i,name:v.name,good:goods[n%goods.length],x:v.x,y:v.y}))
const sizes=[{name:'Fardo',cost:120,level:10},{name:'Carroção leve',cost:320,level:25},{name:'Carga nobre',cost:750,level:45}]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const R=rules.road={posts,sizes,level:10,range:170,rest:10*MIN,speed:3.7,day:t=>Math.floor(t/86400000),trips:6,paid:4,fell:3,gap:15,safe:330,lootMs:10*MIN,far:1400,fence:.6,escort:520,guards:2,
 roles:{mercador:{name:'Mercador',icon:'⚖',text:'Compre em uma vila e venda em outra. A estrada segura paga menos. A perigosa paga mais, e pode ter bandidos e ladrões.'},cacador:{name:'Caçador',icon:'⚔',text:'Ofereça escolta a um mercador na estrada perigosa. Se a carga chegar, o reino paga você. Derrube ladrões no caminho.'},ladrao:{name:'Ladrão',icon:'☠',text:'Assalte mercadores que escolheram a estrada perigosa e venda a carga em uma vila distante. Caçadores podem atacar você.'}},
 post:p=>p.room||p.match?null:posts.find(q=>dist(p,q)<=R.range)||null,
 // Lucro sobe com a distância. Risco vale mais do que o dobro.
 pay:(size,from,to,risk)=>{const n=dist(posts[from],posts[to]);return Math.round(sizes[size].cost*(1+Math.min(1,n/8000)*(risk?.85:.35)+.04))},
 used:(p,t,k)=>p.roadDay?.day===R.day(t)?num(p.roadDay[k]):0,rank:n=>[0,5,20,60,150].findLastIndex(q=>num(n)>=q),ranks:['Novato','Conhecido','Respeitado','Afamado','Lendário'],done:(p,k)=>num(p.roads?.[k]),
 calm:p=>posts.some(q=>dist(p,q)<R.safe),
 // Só briga na estrada quem escolheu: ladrão contra carga de risco, e caçador contra ladrão.
 foes(p,a){
  if(!p.guise||!a.guise||p.room||a.room||p.match||a.match||p.aloft||a.aloft||rules.inWar(p)||rules.inWar(a)||R.calm(p)||R.calm(a))return false
  const one=(x,y)=>x.guise==='ladrao'&&(y.guise==='mercador'&&y.cargo==='risco'&&x.level<=y.level+R.gap||y.guise==='cacador');return one(p,a)||one(a,p)
 }}
const hostile=rules.hostile;rules.hostile=(p,a)=>hostile(p,a)||R.foes(p,a)
rules.agenda.add((p,s,t)=>{if(p.level<F.level)return;const at=F.start(t),k=F.kind(at),open=F.open(t);const v=s.stones;return [v?{when:'agora',icon:'◆',name:'Pedras Malignas',text:rules.provinces[v.place].name+' · '+v.left+' de pé · termina em '+rules.agenda.mins(v.end-t)+'.',go:{xy:[v.x,v.y]}}:null,{when:open?'agora':'breve',icon:k.icon,name:k.name,text:(open?'Inscrições abertas. Começa em ':'Começa em ')+rules.agenda.mins(at-t)+'.',at,go:{book:['festas',0]}}]})
rules.agenda.add((p,s,t)=>{const h=p.haul;if(h){const q=posts[h.to];return [{when:'agora',icon:'⚖',name:'Leve a carga a '+q.name,text:'Vale '+h.pay+' de ouro.',go:{xy:[q.x,q.y+60]}}]}if(p.guise!=='mercador')return;const n=R.trips-R.used(p,t,'trips');return [{when:'hoje',icon:'⚖',name:'Viagens de comércio',text:n?'Ainda dá para fazer '+n+' hoje.':'Completas.',n:R.trips-n,of:R.trips,done:!n,go:{book:['festas',1]}}]})
}
