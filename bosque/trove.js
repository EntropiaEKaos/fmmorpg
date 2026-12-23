// Coleção: cartas de monstro, caça ao tesouro e diário de coleção. Regras compartilhadas entre servidor e navegador.
// Carregue depois de wardrobe.js. Servidor em trove.mjs, tela em trove-ui.js.
{
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
// ---- Cartas: uma por espécie da fauna. O hábito do bicho dá o efeito; a raridade dá a força.
const kinds={dano:{name:'Dano',text:n=>'+'+n+'% de dano em monstros'},guarda:{name:'Guarda',text:n=>'−'+n+'% de dano recebido de monstros'},xp:{name:'Estudo',text:n=>'+'+n+'% de XP dos abates'},ouro:{name:'Ouro',text:n=>'+'+n+'% de ouro dos abates'},coleta:{name:'Coleta',text:n=>'+'+n+'% de chance de recurso extra'},faro:{name:'Faro',text:n=>'+'+n*5+'% de chance de achar cartas e mapas'}}
const byWay={h:'dano',t:'dano',r:'guarda',b:'ouro',m:'coleta',c:'faro'},order=Object.keys(kinds)
const sets=[...Map.groupBy(rules.wild.all,q=>q.home+':'+q.place)].map(([key,list],i)=>({key,name:rules.wild.zone(list[0]).name,home:list[0].home,cards:list.map(q=>q.key),kind:order[i%order.length]}))
const setOf=new Map(sets.flatMap(s=>s.cards.map(k=>[k,s])))
const C=rules.cards={kinds,sets,deck:3,cap:10,every:5,top:5,find:{common:1/70,rare:1/18},sure:120,swap:4,
 set:key=>sets.find(s=>s.key===key),setOf:key=>setOf.get(key),
 rank:q=>q.season!=null||q.way==='r'?3:q.hour||q.way==='h'||q.way==='t'?2:1,
 kind:q=>q.way==='h'&&q.hour?'xp':byWay[q.way],
 own:p=>obj(p.cards),count:(p,key)=>Object.hasOwn(C.own(p),key)?num(p.cards[key]):0,
 kept:p=>Object.keys(C.own(p)).filter(k=>rules.wild.get(k)&&num(p.cards[k])),
 inDeck:p=>(Array.isArray(p.deck)?p.deck:[]).filter(k=>C.count(p,k)),
 full(p){return sets.filter(s=>s.cards.every(k=>C.count(p,k)))},
 spare:(p,key)=>Math.max(0,C.count(p,key)-1),
 spares:p=>C.kept(p).reduce((n,k)=>n+C.spare(p,k),0),
 // Bônus do baralho e dos conjuntos completos. Cada tipo tem teto próprio.
 sum(p){
  const out={};if(!p.cards)return out;const have=C.kept(p);if(!have.length)return out
  const hits=new Map();for(const k of have){const s=setOf.get(k);hits.set(s,(hits.get(s)||0)+1)}
  const done={};for(const [s,n] of hits)if(n===s.cards.length)done[s.kind]=(done[s.kind]||0)+1
  for(const [k,n] of Object.entries(done))out[k]=Math.min(C.top,Math.floor(n/C.every))
  const deck=C.inDeck(p).map(k=>rules.wild.get(k));for(const q of deck){const k=C.kind(q);out[k]=(out[k]||0)+C.rank(q)}
  // Par: duas cartas da mesma região somam mais 1 a cada tipo delas.
  for(const q of deck)if(deck.some(o=>o!==q&&setOf.get(o.key)===setOf.get(q.key)))out[C.kind(q)]++
  for(const k of Object.keys(out))out[k]=Math.min(C.cap,out[k]);return out
 }}
// ---- Caça ao tesouro: pistas em etapas, com seis graus. O texto vem do servidor; a resposta fica nele.
const grades=[
 {name:'Iniciante',level:1,steps:2,tier:2,gold:70,xp:14,geo:[[0,1]],cards:0},{name:'Fácil',level:10,steps:3,tier:3,gold:150,xp:18,geo:[[1,1]],cards:1},{name:'Médio',level:20,steps:3,tier:4,gold:280,xp:22,geo:[[2,2]],cards:1},
 {name:'Difícil',level:35,steps:4,tier:5,gold:460,xp:26,geo:[[3,2]],cards:1},{name:'Elite',level:50,steps:4,tier:6,gold:720,xp:30,geo:[[4,2]],cards:2},{name:'Mestre',level:65,steps:5,tier:6,gold:1100,xp:36,geo:[[5,2]],cards:2}
]
const T=rules.trail={grades,find:1/150,gather:1/120,dig:60,yard:150,rest:2500,kills:3,
 best:p=>grades.findLastIndex(g=>p.level>=g.level),done:p=>num(p.trails),
 heat:n=>n<=T.dig?'Queimando! Cave aqui.':n<160?'Muito quente.':n<320?'Quente.':n<560?'Morno.':n<900?'Frio.':'Gelado.'}
// ---- Diário de coleção: lê registros que o jogo já guarda. Página nova: rules.ledger.pages.push({key,name,icon,of,total}).
const W=rules.wardrobe,all=rules.wild.all
const L=rules.ledger={pages:[
 {key:'cartas',name:'Cartas',icon:'▤',of:p=>C.kept(p).length,total:all.length},
 {key:'conjuntos',name:'Conjuntos de cartas',icon:'❖',of:p=>C.full(p).length,total:sets.length},
 {key:'especies',name:'Espécies avistadas',icon:'◉',of:p=>Math.min(all.length,rules.unlock.measure.especies.of(p)),total:all.length},
 {key:'estudo',name:'Estudos completos',icon:'✎',of:p=>rules.unlock.measure.estudo.of(p),total:all.length},
 {key:'golpes',name:'Essências de chefe',icon:'✹',of:p=>new Set(rules.captures.taken(p)).size,total:rules.captures.list.reduce((n,q)=>n+rules.captures.bosses(q.key).length,0)},
 {key:'visuais',name:'Aparências',icon:'✂',of:p=>W.owned(p).length,total:W.all.length},
 {key:'tintas',name:'Tintas liberadas',icon:'●',of:p=>W.tints.filter((_,i)=>W.open(p,i)).length,total:W.tints.length},
 {key:'enigmas',name:'Mistérios resolvidos',icon:'?',of:p=>rules.riddles.done(p).length,total:rules.riddles.list.length},
 {key:'vilas',name:'Vilas que conhecem você',icon:'⌂',of:p=>Array.isArray(p.villages)?new Set(p.villages).size:0,total:rules.villages.length}
],marks:[{n:25,gold:150,geo:[0,2]},{n:75,gold:300,geo:[1,2]},{n:150,gold:600,geo:[2,3]},{n:300,gold:1000,geo:[3,3]},{n:500,gold:1800,geo:[4,3]},{n:800,gold:3000,geo:[5,3]},{n:1100,gold:5000,geo:[6,2]}],
 score:p=>L.pages.reduce((n,q)=>n+Math.min(q.total,q.of(p)||0),0),total:()=>L.pages.reduce((n,q)=>n+q.total,0),got:p=>Math.min(L.marks.length,num(p.ledger))}
}
