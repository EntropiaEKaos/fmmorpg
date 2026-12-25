// Força interior (centelhas) e espírito guardião. Regras compartilhadas entre servidor e navegador.
// Carregue depois de wings.js, rifts.js, riddles.js e hunt.js. Efeitos em inner.mjs, tela em inner-ui.js.
// Nada daqui vale contra outros heróis nem em área PvP.
{
const SPARK=100,FULL=300
// Uma explosão por classe, na ordem de rules.classes.
// at: 'eu' ou 'alvo'. power: % do ataque por onda. waves/every: ondas e intervalo. heal/mana: % recuperado.
// group: vale para o grupo por perto. guard: % a menos de dano. boost: % a mais de dano. ms: duração.
const bursts=[
 {name:'Muralha Viva',at:'eu',radius:120,power:190,group:true,guard:45,ms:7000,text:'190% do ataque em volta de você. Você e o grupo recebem −45% de dano por 7 s.'},
 {name:'Nova Primordial',at:'alvo',radius:140,power:430,text:'430% do ataque em uma área enorme no alvo.'},
 {name:'Chuva Sem Fim',at:'alvo',radius:105,power:135,waves:4,every:600,text:'Quatro chuvas de flechas de 135% onde o alvo estava.'},
 {name:'Mil Cortes',at:'alvo',radius:42,power:150,waves:5,every:220,chase:true,text:'Cinco golpes de 150% que perseguem o alvo.'},
 {name:'Juízo Final',at:'eu',radius:130,power:230,group:true,heal:25,text:'230% do ataque em volta de você. O grupo recupera 25% da vida.'},
 {name:'Eclipse Total',at:'alvo',radius:110,power:290,heal:20,mana:30,rootMs:1500,text:'290% do ataque no alvo e em volta, prende por 1,5 s. Você recupera 20% da vida e 30% da mana.'},
 {name:'Marcha dos Mortos',at:'eu',radius:115,power:105,waves:5,every:900,heal:4,text:'Cinco marchas de 105% em volta de você. Cada uma devolve 4% da vida.'},
 {name:'Coração da Tempestade',at:'alvo',radius:120,power:320,rootMs:2000,text:'320% do ataque em raio em volta do alvo e prende por 2 s.'},
 {name:'Primavera Eterna',at:'eu',radius:130,power:140,group:true,heal:40,text:'O grupo recupera 40% da vida. 140% do ataque em volta de você.'},
 {name:'Fúria Ancestral',at:'eu',radius:105,power:210,heal:20,boost:40,ms:8000,text:'210% do ataque em volta de você, recupera 20% da vida e causa +40% de dano por 8 s.'},
 {name:'Sobrecarga',at:'eu',radius:110,power:100,waves:6,every:650,text:'Seis descargas de 100% em volta de você, que andam junto.'},
 {name:'Alinhamento dos Astros',at:'eu',radius:125,power:170,group:true,boost:25,mana:40,ms:9000,text:'170% do ataque em volta de você. O grupo causa +25% de dano por 9 s e recupera 40% da mana.'},
 {name:'Horizonte Rasgado',at:'alvo',radius:85,power:115,waves:4,every:350,rootMs:800,text:'Quatro ondas de 115% no alvo e ao redor; imobilização breve em PvE.'},
 {name:'Mandala dos Ventos',at:'eu',radius:110,power:125,waves:4,every:400,heal:5,text:'Quatro ondas de 125% em volta de você; cada onda recupera 5% da vida.'},
 {name:'Aurora Purificadora',at:'alvo',radius:115,power:340,rootMs:1200,text:'340% do ataque no alvo e ao redor; prende monstros por 1,2 s.'}
]
// ---- Espíritos. Cada um empresta uma habilidade de fora da sua classe.
const spirits=[
 {key:'brasa',name:'Brasa',color:'#ff8a3a',light:'#ffe08a',skill:'Cuspe de Fogo',at:'alvo',radius:80,power:200,element:1,grow:35,text:q=>q+'% do ataque em fogo em volta do alvo.',for:'Para quem cura e quer bater.'},
 {key:'orvalho',name:'Orvalho',color:'#6ad0ff',light:'#e8fbff',skill:'Sereno',group:true,radius:170,heal:16,grow:4,text:q=>'Você e o grupo por perto recuperam '+q+'% da vida.',for:'Para quem bate e quer curar.'},
 {key:'musgo',name:'Musgo',color:'#8ac05a',light:'#e8ffb0',skill:'Abraço de Raiz',guard:24,ms:6000,grow:5,text:q=>'Você recebe −'+q+'% de dano de monstros por 6 s.',for:'Para quem é frágil.'},
 {key:'faisca',name:'Faísca',color:'#ffe04a',light:'#ffffff',skill:'Estalo',at:'alvo',radius:95,power:90,element:3,rootMs:2000,grow:20,text:q=>q+'% do ataque em raio em volta do alvo e prende por 2 s.',for:'Para quem precisa de distância.',need:p=>[Math.max(0,Math.floor(p.riftBest)||0),3],how:'Vença o grau 3 da Fenda Sem Fundo.'},
 {key:'breu',name:'Breuzinho',color:'#8a6ac8',light:'#e8d0ff',skill:'Gole de Sombra',at:'alvo',radius:70,power:120,element:4,mana:25,grow:20,text:q=>q+'% do ataque em sombra no alvo e recupera 25% da mana.',for:'Para quem vive sem mana.',need:p=>[rules.riddles?rules.riddles.done(p).length:0,1],how:'Resolva um mistério das Terras do Sul.'},
 {key:'brisa',name:'Brisa',color:'#c8f0ff',light:'#ffffff',skill:'Segundo Fôlego',spark:70,grow:20,free:true,text:q=>'Solta suas amarras e dá '+q+' de força interior.',for:'Para quem quer explodir mais vezes.',need:p=>[Math.max(0,Math.floor(p.tower?.best)||0),5],how:'Vença o andar 5 da Torre Sem Topo.'}
]
const steps=[0,120,500,1400],names=['Faísca de vida','Desperto','Radiante','Ancestral']
const I=rules.inner={SPARK,FULL,level:6,bursts,rest:9000,fade:4,
 strike:{boost:90,ms:6000,text:'Seu próximo golpe em monstro causa +90%. Vale por 6 s.'},
 gain:{hit:7,more:3,cap:22,hurt:5},
 on:p=>p.level>=I.level,
 now:p=>Math.max(0,Math.min(FULL,Math.floor(p.inner)||0)),
 sparks:p=>Math.floor(I.now(p)/SPARK),
 burst:p=>bursts[p.job]}
const G=rules.spirits={list:spirits,steps,names,level:10,cooldown:30000,
 get:key=>spirits.find(q=>q.key===key),
 on:p=>p.level>=G.level,
 // Os três primeiros vêm no nível 10. Os outros pedem um feito.
 open(p,q){if(!G.on(p))return false;if(!q.need)return true;const [n,m]=q.need(p);return n>=m},
 xp:(p,key)=>Math.max(0,Math.floor(p.spirit?.xp?.[key])||0),
 stage:(p,key)=>steps.findLastIndex(n=>G.xp(p,key)>=n),
 active(p){const q=G.get(p.spirit?.use);return q&&G.open(p,q)?q:null},
 // Força da habilidade na fase atual.
 force:(p,q)=>(q.power??q.heal??q.guard??q.spark)+q.grow*G.stage(p,q.key)}
}
