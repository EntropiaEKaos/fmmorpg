// Pedras: geodos, refino com risco, misturas e orbe de força. Regras compartilhadas entre servidor e navegador.
// Carregue depois de awakening.js e evolution.js. Servidor em geodes.mjs, tela em geodes-ui.js.
// As receitas perdidas são sorteadas por mundo e só existem no servidor.
{
const kinds=[['Opaco','#9aa4b0'],['Claro','#e8f4ff'],['Rubro','#ff5a5a'],['Âmbar','#ffb03a'],['Safira','#4a9aff'],['Violeta','#b46aff'],['Solar','#fff07a'],['Estelar','#ff8ae0']].map(([name,color],i)=>({i,name,color}))
const mixes=[
 {key:'gume',name:'Gume Vivo',bonus:'dano',value:2,text:'+2% de dano em monstros',cost:{1:3,2:2}},
 {key:'casca',name:'Casca Dura',bonus:'vida',value:2,text:'+2% de vida',cost:{0:4,2:2}},
 {key:'fonte',name:'Fonte Clara',bonus:'mana',value:4,text:'+4% de mana',cost:{1:4,3:1}},
 {key:'couro',name:'Couro Quieto',bonus:'guarda',value:1.5,text:'−1,5% de dano de monstros',cost:{0:3,3:2}},
 {key:'faro',name:'Faro de Pedra',bonus:'faro',value:8,text:'+8% na chance de achar geodos',cost:{0:3,1:3,4:1}},
 {key:'bolsa',name:'Bolsa Cheia',bonus:'ouro',value:3,text:'+3% de ouro dos abates',cost:{2:3,3:1}},
 {key:'perdida1',name:'Mistura do Lobo',bonus:'dano',value:3.5,text:'+3,5% de dano em monstros',lost:true},
 {key:'perdida2',name:'Mistura do Urso',bonus:'vida',value:3.5,text:'+3,5% de vida',lost:true},
 {key:'perdida3',name:'Mistura da Coruja',bonus:'guarda',value:2.5,text:'−2,5% de dano de monstros',lost:true},
 {key:'perdida4',name:'Mistura da Víbora',bonus:'sede',value:.6,text:'Golpes devolvem 0,6% em vida',lost:true},
 {key:'perdida5',name:'Mistura do Falcão',bonus:'chefe',value:4,text:'+4% de dano em elites e chefes',lost:true},
 {key:'perdida6',name:'Mistura da Raposa',bonus:'xp',value:2,text:'+2% de XP dos abates',lost:true}
]
const G=rules.geo={kinds,mixes,get:k=>mixes.find(q=>q.key===k),lost:mixes.filter(q=>q.lost),
 have:p=>Array.isArray(p.geo)?p.geo:Array(8).fill(0),
 // Chance de achar, e qual: monstro mais forte alcança pedra melhor, mas a comum segue a mais provável.
 find:{common:9,elite:35,merge:3},
 pick:(tier,r)=>Math.min(7,Math.floor(r**1.6*(1+Math.min(10,tier)*.8))),
 // ---- Refino. Até +9 é certo, como sempre foi. Daí em diante pode falhar e descer um nível, nunca abaixo de +9. A peça não quebra.
 safe:9,top:18,chance:[80,70,60,50,42,35,28,22,16],stones:[2,2,3,3,4,5,5,6,7],patience:5,perfect:4,
 age(o){const n=o.plus-9;if(o.plus<9||o.plus>=18)return null;const k=G.stones[n];return {to:o.plus+1,chance:Math.min(95,G.chance[n]+G.patience*(o.luck||0)),kind:k,n:2,gold:120*(o.plus+1),seal:Math.min(7,k+1)}},
 // Do +10 em diante cada nível vale o dobro.
 weight:n=>n+Math.max(0,n-9),
 glow:n=>n>=18?['#ff5a9a',4]:n>=15?['#ffb03a',3]:n>=12?['#b87aff',2]:n>=10?['#7ae0ff',1]:null,
 // ---- Misturas: uma por peça.
 slots:5,first:2,span:5,
 known:p=>Array.isArray(p.mixes)?p.mixes:[],
 sum(list){const s={};for(const o of list){const q=o.mix&&G.get(o.mix);if(q)s[q.bonus]=(s[q.bonus]||0)+q.value}return s},
 fold(s,list){let hp=0,mp=0;for(const o of list)if(o.mix){const q=G.get(o.mix);if(q?.bonus==='vida')hp+=q.value;else if(q?.bonus==='mana')mp+=q.value}if(hp)s.hp=Math.round(s.hp*(1+hp/100));if(mp)s.mp=Math.round(s.mp*(1+mp/100))},
 pays:(p,cost)=>Object.entries(cost).every(([k,n])=>G.have(p)[k]>=n),
 // ---- Orbe de força.
 orb:{ms:5*60000,power:k=>4+2*k,on:(p,t)=>p.orb&&p.orb.until>t?p.orb:null}
}
}

// Legado da arma: vínculo individual com a peça equipada, progressão PvE.
{
const L=rules.legend={
 names:['Adormecida','Centelha','Ressonância','Desperta'],
 need:[12,6,3],
 powers:[0,2,4,6],
 colors:['#b18b65','#79eaff','#b58bff','#ffe36b'],
 goals:['12 criaturas comuns de grau 3+','6 criaturas elite de grau 3+','3 colossos ou gigantes naturais de grau 3+'],
 eligible:o=>!!o&&o.slot===0&&o.rank>=4&&o.plus>=9,
 worn:p=>p.pack?.find(o=>o.slot===0&&p.worn?.[0]===o.id),
 stage:q=>q&&Number.isInteger(q.stage)&&q.stage>=0&&q.stage<=3?q.stage:0,
 active(p){const q=p.legend;if(!q||p.worn?.[0]!==q.id)return null;const o=L.worn(p);return L.eligible(o)?q:null},
 text(p,o){if(!L.eligible(o))return '';const q=p.legend?.id===o.id?p.legend:null,stage=L.stage(q);return 'Legado: '+L.names[stage]+' · +'+L.powers[stage]+'% dano PvE'+(stage<3?' · '+(q?.count||0)+'/'+L.need[stage]+' · '+L.goals[stage]:' · desafio completo')},
 aura(p){const q=L.active(p);return L.stage(q)||0}
}
}
