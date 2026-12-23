// Povos: duas casas em disputa semanal, prova de classe e loja na praça. Regras compartilhadas entre servidor e navegador.
// Carregue depois de ties.js, geodes.js e feud.js. Servidor em folk.mjs, duel.mjs e stands.mjs. Tela em folk-ui.js.
{
const DAY=86400000
// ---- Casas.
const houses=[{key:'tempera',name:'Casa da Têmpera',icon:'⚒',color:'#e0884a',say:'O que quebra, a gente conserta. O que não quebra, a gente melhora.'},{key:'luar',name:'Casa do Luar',icon:'❀',color:'#7ac8e8',say:'A noite ensina quem sabe ouvir.'}]
const goods={minerio:1,erva:1,madeira:1,peixe:1,lingote:4,tinta:4}
const F=rules.folk={houses,goods,level:8,rest:30*DAY,get:k=>houses.find(q=>q.key===k)||null,of:p=>F.get(p.folk?.side),
 week:t=>rules.seasons.week(t),kill:1,elite:4,boss:15,cap:2000,gifts:200,least:100,
 // Contribuições adicionais valem progressivamente menos, sem reduzir o placar.
 score:q=>Math.round([...q.scores].sort((a,b)=>b-a).reduce((sum,n,i)=>sum+n/Math.sqrt(Math.max(5,i+1)),0)),
 seals:p=>Math.max(0,Math.floor(p.folkSeals)||0),won:12,lost:5,bonus:5,
 got:p=>Array.isArray(p.folkGot)?p.folkGot:[],
 shop:[{id:'cobre',side:'tempera',price:15,name:'Tinta Cobre da Têmpera',tint:true},{id:'lunar',side:'luar',price:15,name:'Tinta Véu do Luar',tint:true},{id:'pacote',price:4,name:'4 geodos Rubro',geo:[2,4]},{id:'safiras',price:8,name:'3 geodos Safira',geo:[4,3]}]}
// ---- Prova de classe: tarefas da função e um duelo com o mestre, nos níveis 20, 40 e 60.
const roles={
 escudo:{name:'Escudo',task:'Vença monstros com menos da metade da vida',need:[15,30,50]},
 magia:{name:'Magia',task:'Vença 3 monstros em 6 segundos',need:[8,16,28]},
 mira:{name:'Mira',task:'Vença monstros a mais de 90 passos',need:[20,40,70]},
 sombra:{name:'Sombra',task:'Vença monstros sem levar golpe por 6 segundos',need:[20,40,70]},
 cura:{name:'Cura',task:'Use sua cura logo depois de levar um golpe',need:[10,20,35]}
}
const masters=['Brás do Portão','Ísis Centelha','Ayla Mil-Setas','Nuno Sem-Rosto','Frei Damião','Velha Morgana','Dona Cova','Rosa Trovão','Mãe Jurema','Olaf Quebra-Osso','Mestre Tobias','Clara dos Véus']
const byJob=['escudo','magia','mira','sombra','cura','magia','magia','magia','cura','escudo','mira','cura'],hues=['#5a8ad8','#a05ae0','#5ab85a','#5a5a78','#e8c860','#7a3a9a','#5ac08a','#4ac0c8','#6a9a3a','#c8463a','#c88a3a','#c8d8f0']
rules.grades={roles,masters,levels:[20,40,60],titles:['','Veterano','Mestre','Lenda'],elites:[5,10,18],bonus:2,role:p=>roles[byJob[p.job]]||roles.escudo,kind:p=>byJob[p.job]||'escudo',hue:job=>hues[job]||hues[0],
 of:p=>Math.max(0,Math.min(3,Math.floor(p.grade)||0)),next:p=>{const n=rules.grades.of(p);return n<3?n:null},
 ready:p=>{const n=rules.grades.next(p),q=p.gradeTask;return n!=null&&p.level>=rules.grades.levels[n]&&(q?.role||0)>=rules.grades.role(p).need[n]&&(q?.elite||0)>=rules.grades.elites[n]},
 duel:{ms:120000,rest:45000,hp:[48,62,78],hit:[.026,.032,.038],blast:[.18,.21,.24],every:[3400,3000,2600],wind:[1300,1150,1000],speed:3.2},
 gift:[[3,3],[5,3],[7,2]]}
// ---- Loja na praça: só em cidade, com o dono sentado.
rules.stands={most:8,room:p=>p.premium?14:8,title:26,gold:999999,range:120,
 place:p=>!p.match&&(p.room===3||p.room===4||rules.isCapital(p.room)),
 goods:Object.fromEntries(Object.entries(rules.post.goods).filter(([,q])=>!q.gold)),
 clean:s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/g,' ').trim().slice(0,26):'',
 has(p,q){if(q.kind==='piece')return p.pack.some(o=>o.id===q.ref)&&!p.worn.includes(q.ref)?1:0;if(q.kind==='geo')return rules.geo.have(p)[q.ref]||0;if(q.kind==='card')return Math.max(0,rules.cards.count(p,q.ref)-(rules.cards.inDeck(p).includes(q.ref)?1:0));const g=rules.stands.goods[q.ref];return g?rules.works.has(p,g):0}}
}
