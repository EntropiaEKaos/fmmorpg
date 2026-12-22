// Primeira hora guiada. Os passos olham registros que o jogo já guarda, então nada é contado duas vezes.
// Compartilhado entre servidor e navegador. Carregue depois de home.js. Servidor em primer.mjs, tela em primer-ui.js.
// Só heróis criados depois desta versão têm p.primer. Os outros continuam com tudo aberto.
{
const far=(p,x,y,r)=>!p.room&&!p.match&&Math.hypot(p.x-x,p.y-y)<=r
const steps=[
 {key:'luz',title:'Uma luz na mata',say:'Ei! Você também viu a fumaça cinzenta no sul? Venha cá, perto de mim.',hint:'Clique no chão para andar até Maia.',done:p=>far(p,-37,35,30)},
 {key:'golpe',title:'Mãos firmes',say:'Os limos estão agitados. Alguma coisa os empurra para cá. Mostre como você se defende.',hint:'Clique em um limo verde.',goal:1,count:p=>p.kills||0},
 {key:'magia',title:'O seu dom',say:'Bom golpe. Agora use o que só você sabe fazer. Está nos dedos.',hint:'Com um limo por perto, toque na habilidade 2, 3 ou 4.',goal:1,count:p=>[1,2,3].some(k=>p.cd?.[k]>0)?1:0},
 {key:'colheita',title:'A mata cuida',say:'Cristal vira lâmina, erva vira remédio. Pegue um pouco, a mata deixa.',hint:'Clique em cristais ou ervas.',goal:2,count:p=>p.gathers||0,gift:{text:'Maia divide a bolsa com você: 3 minérios, 3 ervas e 2 essências.',bag:{0:3,1:3,2:2}}},
 {key:'oficina',title:'Fogo e paciência',say:'Meu avô dizia: quem sabe fazer, não precisa pedir. Acenda a forja.',hint:'Abra a Oficina (C) e fabrique um lingote ou uma poção.',goal:1,count:p=>p.crafts||0,open:'oficina'},
 {key:'peca',title:'Herança de batedora',say:'Era do meu irmão. Ele seguiu a fumaça no inverno passado. Use, por favor.',hint:'Receba o presente e equipe a peça no Personagem (B).',goal:1,count:p=>(p.worn||[]).filter(Boolean).length,early:true,gift:{text:'Uma arma leve, para a sua mão.',piece:true}},
 {key:'maia',title:'Sinais na trilha',say:'Termine a patrulha e volte até mim. Quero que você leve um recado meu.',hint:'Derrote 3 limos verdes e entregue o capítulo a Maia (K).',done:p=>!!p.storyEldor?.completedAt},
 {key:'vila',title:'O recado',say:'Procure Lia, na Vila do Cedro. Diga que a fumaça voltou. Ela vai entender.',hint:'Siga o portão a oeste e chegue à Vila do Cedro.',done:p=>p.room===3||p.completed>0||!!p.quest},
 {key:'contrato',title:'A capitã',say:'Então é verdade. O General Cinzento está de pé outra vez. Preciso de gente como você.',who:'Capitã Lia',hint:'Fale com Lia e aceite um contrato.',done:p=>p.completed>0||!!p.quest},
 {key:'montaria',title:'Quatro patas',say:'A pé você não chega a tempo. No nível 3 a vila empresta um Corcel. Ganhe experiência e venha buscar.',who:'Capitã Lia',hint:'Chegue ao nível 3. Depois monte: Shift + R ou Ações → Montaria.',goal:3,count:p=>p.level,gift:{text:'Provisões para a estrada: 5 poções e 60 moedas.',bag:{6:5},gold:60}},
 {key:'sul',title:'Além do rio',say:'Espiga Alta fica na estrada do sul. Foi lá que viram a fumaça. Cumprimente Dona Firmina por mim.',who:'Capitã Lia',hint:'Vá a Espiga Alta e fale com moradores. Corcel: Shift + R ou Ações → Montaria.',done:p=>(p.villages||[]).length>0},
 {key:'bichos',title:'O que os bichos sabem',say:'Repare nos bichos. Quando o General se aproxima, eles somem antes de todo mundo.',who:'Dona Firmina',hint:'Chegue perto de 3 espécies diferentes, sem lutar.',goal:3,count:p=>[...(typeof p.fauna==='string'?p.fauna:'')].reduce((n,c)=>n+[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4][parseInt(c,16)||0],0)},
 {key:'caderno',title:'Caderno em branco',say:'Meu marido caçava. Este caderno era dele. Escreva a sua primeira página.',who:'Dona Firmina',hint:'Abra o Diário (L), aba Caderno, e escolha a presa do dia.',done:p=>Number.isInteger(p.quarry?.pick)||!!p.quarry?.paid}
]
// O que aparece na tela a partir de cada passo. Os comandos nunca são bloqueados, só ficam fora da vista.
const reveals={oficina:4,personagem:5,diario:3,mapa:1,cidades:7,jornada:8,cronicas:9,mercado:9,guildas:10,expedicoes:10,social:2,abas:11,reino:10}
const paths=[
 {key:'cacador',name:'Caçar',text:'Estude espécies, aprenda marcas e dome um companheiro. Tudo no Diário (L).',bag:{1:12},gold:80},
 {key:'artesao',name:'Criar',text:'Escolha um ofício na cidade, venda no leilão e arrume a sua casa.',bag:{0:10,1:6,2:6},gold:80},
 {key:'andarilho',name:'Explorar',text:'Siga as estradas do sul, visite vilas e procure o que ninguém marcou no mapa.',bag:{6:6},gold:120}
]
// Estrada do sul: contorna limos fortes, vespas e o rio. Quem anda nela quase não encontra briga.
const road=[[-24,36],[-72,-12],[-264,24],[-324,72],[-468,96],[-528,132],[-756,24],[-1008,24],[-1040,72],[-1048,552],[-1032,588],[-984,636],[-492,684],[-432,744],[-420,864],[-312,972]]
// Próximo ponto da estrada, a partir do trecho mais perto do herói.
function onward(p){
 let best=0,d=1e9;for(let i=0;i<road.length-1;i++){const [x,y]=road[i],[u,v]=road[i+1],k=Math.max(0,Math.min(1,((p.x-x)*(u-x)+(p.y-y)*(v-y))/((u-x)**2+(v-y)**2))),n=Math.hypot(x+(u-x)*k-p.x,y+(v-y)*k-p.y);if(n<d-.01){d=n;best=i}}
 let i=best+1;if(Math.hypot(road[i][0]-p.x,road[i][1]-p.y)<22)i++;return road[i]?{x:road[i][0],y:road[i][1]}:null
}
const G=rules.primer={road,onward,steps,reveals,paths,
 on:p=>!!p.primer&&Number.isInteger(p.primer.n)&&!p.primer.end,
 step:p=>G.on(p)?steps[p.primer.n]||null:null,
 progress:(p,s)=>s.count?Math.max(0,Math.min(s.goal,Math.floor(s.count(p))||0)):s.done(p)?1:0,
 ready:(p,s)=>s.count?G.progress(p,s)>=s.goal:!!s.done(p),
 // Presente pendente do passo atual ou de um anterior.
 gift(p){if(!p.primer)return null;const i=steps.findIndex((s,i)=>s.gift&&!(p.primer.got||[]).includes(s.key)&&(i<p.primer.n||i===p.primer.n&&s.early));return i<0?null:steps[i]},
 shows:(p,key)=>!G.on(p)||p.primer.n>=(reveals[key]??0),
 choosing:p=>G.on(p)&&p.primer.n>=steps.length
}
}
