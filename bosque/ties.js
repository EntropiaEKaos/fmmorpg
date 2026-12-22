// Laços: casamento, irmandade, carona, corrida, gestos e correio. Regras compartilhadas entre servidor e navegador.
// Carregue depois de realmlife.js e wings.js. Servidor em ties.mjs, tela em ties-ui.js.
{
const DAY=86400000
// ---- Tarefa do casal: uma por dia da semana, de domingo a sábado (UTC).
const duties=[
 {key:'descanso',name:'Descanso a dois',text:'Sentem juntos por 60 segundos.',need:60},
 {key:'caca',name:'Caçada',text:'Vençam 20 monstros perto um do outro.',need:20},
 {key:'colheita',name:'Colheita',text:'Colham 10 recursos perto um do outro.',need:10},
 {key:'passeio',name:'Passeio',text:'Andem 1.500 passos montados e juntos. Carona vale.',need:1500},
 {key:'elite',name:'Mãos dadas no perigo',text:'Vençam 2 elites perto um do outro.',need:2},
 {key:'viagem',name:'Viagem',text:'Visitem juntos 4 regiões diferentes das Terras do Sul.',need:4},
 {key:'danca',name:'Baile',text:'Dancem juntos por 45 segundos.',need:45}
]
const T=rules.ties={near:300,ask:60000,level:10,
 altar:{x:-4560,y:1360,name:'Altar das Cerejeiras',range:120,crowd:280},
 wedding:{gold:500,ms:30000,rest:3*DAY,gift:{herb:1,n:2,xp:30}},
 duties,dutyAt:t=>new Date(t).getUTCDay(),day:t=>Math.floor(t/DAY),
 prize:{gold:60,xp:12},
 // Tempo de casamento conta em tarefas cumpridas. Tudo aqui é aparência.
 steps:[0,3,10,25,60],names:['Recém-casados','Bodas de Pétala','Bodas de Prata','Bodas de Ouro','Bodas de Estrela'],
 gifts:['Um coração ao lado do nome.','Pétalas quando estão perto.','A valsa, no painel de gestos.','Um elo de luz entre os dois.','Uma coroa de estrelas quando estão perto.'],
 stage:n=>T.steps.findLastIndex(q=>(n||0)>=q),
 oath:{most:6,marks:[0,100,500,2000],icons:['◦','❂','✪','✺'],stage:n=>T.oath.marks.findLastIndex(q=>(n||0)>=q)},
 name:v=>typeof v==='string'&&/^[-\p{L}0-9 ]{3,22}$/u.test(v.trim())
}
// ---- Carona. Quem leva precisa estar montado; os dois, no chão e fora do PvP.
const old=rules.riding,ride=rules.tame.rideArea
rules.riding=p=>!p.lift&&old(p)
rules.tame.rideArea=p=>!p.lift&&ride(p)
rules.lift={range:110,free:p=>!p.match&&!p.down&&!p.out&&!p.rowing&&!p.aloft&&!rules.inWar(p)&&!rules.evolution.pvp(p),
 drives:p=>rules.lift.free(p)&&(rules.riding(p)||rules.tame.riding(p))}
// ---- Corrida: uma pista por estação. A primeira passagem é também a chegada.
const ring=(i,r,squash,w)=>{const z=rules.provinces[i];return Array.from({length:12},(_,k)=>{const a=k*Math.PI/6,q=1+.16*Math.sin(a*3+w*.8);return [Math.round(z.x+r*q*Math.cos(a)),Math.round(z.y+r*squash*q*Math.sin(a))]})}
const tracks=[
 {key:'petalas',name:'Volta das Borboletas',place:44,gates:ring(44,520,.8,0)},
 {key:'sol',name:'Volta das Acácias',place:47,gates:ring(47,520,.8,5)},
 {key:'abobora',name:'Volta das Abóboras',place:37,gates:ring(37,520,.8,3)},
 {key:'espelho',name:'Volta dos Espelhos',place:53,gates:ring(53,520,.8,0)}
]
const R=rules.turf={tracks,laps:2,gate:78,sweet:30,start:110,wait:12000,most:8,limit:180000,speed:6.4,boost:1.35,boostMs:1300,board:10,
 at:t=>rules.seasons.at(t),track:i=>tracks[i],total:12*2,
 // Os três primeiros da semana e quem vence uma largada com rivais ganham medalhas.
 podium:[5,3,2],win:1,daily:{gold:70,xp:15,most:3},
 medals:p=>Math.max(0,Math.floor(p.medals)||0),
 shop:[{id:'poeira',price:3,name:'Tinta Poeira de Pista'},{id:'faixa',price:8,name:'Tinta Faixa do Vencedor'}],
 got:p=>Array.isArray(p.turfGot)?p.turfGot:[],
 near:(p,i)=>!p.room&&!p.match&&Math.hypot(p.x-tracks[i].gates[0][0],p.y-tracks[i].gates[0][1])<=R.start,
 clock:ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(Math.floor(ms/10)%100).padStart(2,'0')}
// ---- Gestos. hold continua até você andar ou lutar.
rules.gestures={list:[
 {key:'sentar',name:'Sentar',hold:true},{key:'dancar',name:'Dançar',hold:true},{key:'acenar',name:'Acenar',ms:2600},{key:'reverencia',name:'Reverência',ms:2200},
 {key:'aplaudir',name:'Aplaudir',ms:2600},{key:'rir',name:'Rir',ms:2400},{key:'chorar',name:'Chorar',ms:3200},{key:'festejar',name:'Festejar',ms:2800},
 {key:'valsa',name:'Valsa',hold:true,love:2}
],get:key=>rules.gestures.list.find(q=>q.key===key)}
// ---- Correio entre amigos.
const goods={
 ouro:{name:'Ouro',gold:true,most:500},minerio:{name:'Minério',bag:0,most:20},erva:{name:'Erva',bag:1,most:20},essencia:{name:'Essência',bag:2,most:20},
 lingote:{name:'Lingote',bag:3,most:10},tinta:{name:'Tinta',bag:4,most:10},pocao:{name:'Poção',bag:6,most:10},peixe:{name:'Peixe',stock:0,most:20},madeira:{name:'Madeira',stock:1,most:20}
}
rules.post={goods,text:240,box:30,each:5,keep:30*DAY,back:14*DAY,
 get:k=>Object.hasOwn(goods,k)?goods[k]:null,
 has:(p,g)=>rules.works.has(p,g),
 give(p,g,n){if(g.gold)p.gold+=n;else if(g.stock!=null){p.stock??=[0,0];p.stock[g.stock]=(p.stock[g.stock]||0)+n}else p.bag[g.bag]=(p.bag[g.bag]||0)+n}}
}
