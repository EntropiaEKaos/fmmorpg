// Destino: Luz ou Sombra e mapa das estrelas. Regras compartilhadas entre servidor e navegador.
// Carregue depois de riddles.js, wings.js e evolution.js. Servidor em destiny.mjs, tela em destiny-ui.js.
{
const DAY=86400000,pvp=p=>rules.evolution.pvp(p),night=t=>rules.wild.night(t)
// ---- Mapa das estrelas. Cada estrela acende com um feito que o jogo já guarda; nada aqui é escolhido.
const seen=p=>{let n=0;for(const c of typeof p.fauna==='string'?p.fauna:'')for(let v=parseInt(c,16)||0;v;v>>=1)n+=v&1;return n},raids=p=>['trono','tianlong','gaia','nihil'].filter(k=>p.sea?.[k]>0).length
const many=(of,text,...steps)=>steps.map(n=>({need:n,of,text:text(n)}))
const list=[
 {key:'cervo',name:'O Cervo',bonus:'coleta',value:6,effect:'+6% de chance de um recurso a mais ao coletar',at:[[50,60],[46,40],[30,26],[16,8],[62,24],[78,6]],lines:[[0,1],[1,2],[2,3],[1,4],[4,5]],stars:many(seen,n=>'Aviste '+n+' espécies',20,50,100,160,230,300)},
 {key:'chave',name:'A Chave',bonus:'xp',value:3,effect:'+3% de XP dos abates',at:[[14,14],[30,24],[46,36],[62,48],[74,40]],lines:[[0,1],[1,2],[2,3],[3,4]],stars:many(p=>rules.riddles.done(p).length,n=>n>1?'Resolva '+n+' mistérios':'Resolva um mistério',1,2,3,4,5)},
 {key:'coroa',name:'A Coroa',bonus:'dano',value:3,effect:'+3% de dano em monstros',at:[[10,50],[18,18],[36,38],[50,8],[64,38],[82,18],[90,50]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0]],stars:many(p=>rules.captures.taken(p).length,n=>n>1?'Capture '+n+' essências de chefe':'Capture uma essência de chefe',1,3,6,10,15,20,25)},
 {key:'andarilho',name:'O Andarilho',bonus:'passo',value:6,effect:'+6% de velocidade a pé',at:[[48,6],[46,28],[28,40],[66,34],[36,62],[62,60]],lines:[[0,1],[1,2],[1,3],[1,4],[1,5]],stars:many(p=>new Set(Array.isArray(p.explored)?p.explored:[]).size,n=>'Pise em '+n+' regiões',5,15,30,50,75,100)},
 {key:'torre',name:'A Torre',bonus:'guarda',value:3,effect:'−3% de dano recebido de monstros',at:[[34,64],[34,40],[34,16],[50,4],[66,16],[66,64]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]],stars:many(p=>Math.max(0,Math.floor(Number(p.tower?.best))||0),n=>'Vença o andar '+n+' da Torre Sem Topo',3,5,10,15,20,30)},
 {key:'abismo',name:'O Abismo',bonus:'chefe',value:5,effect:'+5% de dano em elites e chefes',at:[[50,6],[74,18],[80,44],[54,62],[28,48],[44,34]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5]],stars:many(p=>rules.rifts.best(p),n=>'Vença o grau '+n+' da Fenda',1,3,5,7,9,12)},
 {key:'barca',name:'A Barca',bonus:'ouro',value:6,effect:'+6% de ouro dos abates',at:[[8,42],[28,58],[70,58],[92,40],[50,42],[50,6]],lines:[[0,1],[1,2],[2,3],[3,0],[4,5],[5,3]],stars:[...many(p=>Math.floor(Number(p.runs)||0),n=>n>1?'Vença '+n+' expedições':'Vença uma expedição',1,10,30),...many(raids,n=>n>1?'Vença as raids de '+n+' reinos':'Vença a raid de um reino',1,2,4)]},
 {key:'pena',name:'A Pena',bonus:'folego',value:2,effect:'Cada vitória devolve 2% da vida',at:[[16,62],[30,46],[44,32],[60,18],[80,6]],lines:[[0,1],[1,2],[2,3],[3,4]],stars:many(p=>rules.wings.found(p).length,n=>n>1?'Visite '+n+' ninhos das serras':'Visite um ninho das serras',1,3,5,8,10)}
]
const Z=rules.zodiac={list,get:key=>list.find(q=>q.key===key),
 on:(p,s)=>s.of(p)>=s.need,count:(p,q)=>q.stars.filter(s=>Z.on(p,s)).length,whole:(p,q)=>Z.count(p,q)===q.stars.length,
 total:list.reduce((n,q)=>n+q.stars.length,0),sum:p=>list.reduce((n,q)=>n+Z.count(p,q),0),
 // p.lit é a lista de constelações completas, refeita pelo servidor.
 bonus:(p,key)=>{if(!p.lit?.length||pvp(p))return 0;let n=0;for(const q of list)if(q.bonus===key&&p.lit.includes(q.key))n+=q.value;return n}
}
// ---- Luz ou Sombra.
const sides={
 luz:{key:'luz',name:'Luz',icon:'☀',color:'#ffe08a',hour:'de dia',proof:'à noite',say:'Quem protege também conquista.',active:'Alvorada',
  world:'Bichos mansos não fogem de você. De dia, a feira cobra 15% menos.',
  passive:r=>'−'+(4+r)+'% de dano de monstros. Suas curas valem +'+(10+3*r)+'%. '+'A quarta habilidade recarrega 12% mais rápido.',
  text:r=>'Você e o grupo perto recuperam '+(20+3*r)+'% da vida e recebem −20% de dano por 6 s.'},
 sombra:{key:'sombra',name:'Sombra',icon:'☾',color:'#a88aff',hour:'à noite',proof:'de dia',say:'O medo também abre caminho.',active:'Crepúsculo',
  world:'Predadores só notam você de muito perto. À noite, a feira cobra 15% menos.',
  passive:r=>'+'+(4+r)+'% de dano em monstros. Seus golpes devolvem '+String(1+.5*r).replace('.',',')+'% em vida. '+'A segunda habilidade causa +8% de dano.',
  text:r=>'Por 8 s, você causa +'+(28+3*r)+'% de dano e seus golpes devolvem 10% a mais em vida.'}
}
const F=rules.fate={sides,level:40,steps:[0,150,600,1800,4500],names:['Iniciado','Devoto','Guardião','Arauto','Avatar'],
 mirror:{x:-3560,y:7660,name:'Espelho do Crepúsculo',range:95},proof:40,again:{proof:120,gold:3000,rest:7*DAY},cooldown:90000,radius:170,
 side:p=>Object.hasOwn(sides,p.fate?.side??'')?sides[p.fate.side]:null,
 rank:p=>F.steps.findLastIndex(n=>(p.fate?.dev||0)>=n),
 near:p=>!p.room&&!p.match&&!p.aloft&&Math.hypot(p.x-F.mirror.x,p.y-F.mirror.y)<=F.mirror.range,
 // Hora boa de cada lado, e hora da prova, que é a oposta.
 good:(key,t)=>(key==='luz')!==night(t),trying:(key,t)=>(key==='luz')===night(t),
 price:(p,n,t)=>{const s=F.side(p);return s&&F.good(s.key,t)?Math.max(1,Math.round(n*.85)):n},
 // Quanto da distância normal um bicho precisa para reagir: mansos com a Luz, predadores com a Sombra.
 tread:(a,gentle)=>a?.omen?.k===(gentle?'luz':'sombra')?gentle?.4:.55:1
}
const skill=rules.skill
rules.skill=function(p,k,t,details=false){
 const s=skill.call(this,p,k,t,details),side=F.side(p);if(!side||pvp(p))return s
 const change=(field,label,v,unit)=>{if(!s[field]||v===s[field])return;const from=s[field];s[field]=v;if(details)s.scaling?.push({label,from,value:v,unit,source:side.name})}
 if(side.key==='luz'){if(k===3)change('cd','Recarga',Math.round(s.cd*.88),' ms');if(k===3||k===4||k===7)change('heal','Cura',Math.round(s.heal*(1.1+.03*F.rank(p))),'')}
 else if(k===1)change('damage','Dano',Math.round(s.damage*1.08),'')
 return s
}
}
