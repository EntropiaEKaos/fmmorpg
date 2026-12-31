// Fendas (cavernas com graus) e aliados contratados. Dados compartilhados entre servidor e navegador.
// Carregue depois de deep.js. A sala é de expeditions.mjs, o roteiro de rift-boss.mjs, os aliados de allies.mjs e a tela de rifts-ui.js.
{
const DAY=86400000,WEEK=604800000,TOP=12
// Salão do continente que dá a arte, dupla de criaturas, chefe, elemento e golpes do chefe.
const themes=[
 {name:'Bolor',isle:4,crew:['cogumelante','gosmaesporo'],boss:'micelia',moves:['chuva','aneis','chamado']},
 {name:'Lago Negro',isle:7,crew:['caranguejocego','peixelume'],boss:'leviata',moves:['ondas','chuva','investida']},
 {name:'Teia',isle:9,crew:['teceloapalida','casulovivo'],boss:'teceloa',moves:['cruz','chamado','chuva']},
 {name:'Favo',isle:15,crew:['soldadoquitina','operariaacida'],boss:'quitina',moves:['chamado','investida','chuva']},
 {name:'Geodo',isle:17,crew:['golemgeodo','ametistino'],boss:'drusa',moves:['cruz','aneis','chuva']},
 {name:'Forja Anã',isle:18,crew:['sentinela','automato'],boss:'martelo',moves:['aneis','investida','ondas']},
 {name:'Toca',isle:20,crew:['broca','cuspideira'],boss:'minhocamae',moves:['investida','chuva','aneis']},
 {name:'Raiz',isle:24,crew:['magmante','bloco'],boss:'tita',moves:['aneis','ondas','cruz']}
]
const twists=[
 {key:'eco',name:'Eco',text:'Todo golpe do chefe se repete, mais fraco, logo depois.'},
 {key:'esporo',name:'Esporos',text:'Cada criatura vencida deixa uma nuvem que estoura.'},
 {key:'furia',name:'Fúria',text:'Abaixo de metade da vida, o chefe ataca mais rápido.'}
]
const R=rules.rifts={top:TOP,themes,twists,limit:12*60000,
 // O tema muda por dia e por grau; as mudanças, por semana.
 theme:(grade,t)=>themes[(Math.floor(t/DAY)+grade*3)%themes.length],
 count:grade=>grade>=9?3:grade>=6?2:grade>=3?1:0,
 twist(grade,t){const w=Math.floor(t/WEEK);return Array.from({length:R.count(grade)},(_,i)=>twists[(w+i)%twists.length])},
 best:p=>Math.max(0,Math.min(TOP,Math.floor(p.riftBest)||0)),
 open:p=>Math.min(TOP,R.best(p)+1),
 foe:g=>({hp:Math.round(220*1.2**(g-1)),boss:Math.round(5200*1.23**(g-1)),power:Math.round(15+4.4*(g-1)),hit:Math.round(22+5*(g-1))}),
 prize:g=>({gold:70+36*(g-1),xp:Math.round(210*1.31**(g-1)),rank:Math.min(8,2+Math.floor(g/2))})
}
// Fendas Míticas: escalonamento independente, rotação semanal UTC (segunda-feira).
const M=rules.mythic={
 name:'Fendas Míticas',top:10,minLevel:20,requiredRift:3,limit:12*60000,cooldown:120000,
 week:t=>Math.floor((t+3*DAY)/WEEK),
 best:p=>Math.max(0,Math.min(10,Math.floor(Number(p.sea?.mythicBest))||0)),
 open:p=>Math.min(M.top,M.best(p)+1),
 next:p=>Math.max(0,Number(p.sea?.mythicNext)||0),
 rewarded:(p,t)=>p.sea?.mythicWeek===M.week(t),
 theme:(grade,t)=>themes[(M.week(t)+grade-1)%themes.length],
 twist:(grade,t)=>Array.from({length:grade>=7?3:grade>=4?2:1},(_,i)=>twists[(M.week(t)+i)%twists.length]),
 foe:g=>({hp:Math.round(360*1.22**(g-1)),boss:Math.round(7600*1.23**(g-1)),power:Math.round(19+4.5*(g-1)),hit:Math.round(27+5*(g-1))}),
 route(g,t){const w=M.week(t)+g-1,hall=1+(w%2),task=Math.floor(w/2)%2?'resgate':'nucleo';return {hall,task,name:(hall===1?'Galeria estreita':'Galeria circular')+' · '+(task==='resgate'?'Salvamento':'Núcleos pulsantes')}},
 prize(g,t=Date.now()){const bonus=[0,10,20][M.week(t)%3],scale=1+bonus/100;return {gold:Math.round((240+50*(g-1))*scale),xp:Math.round(850*1.26**(g-1)*scale),rank:Math.min(8,4+Math.floor(g/2)),bonus}},
 tints:[{grade:3,name:'Íris Mítica',hex:'#d682fb'},{grade:6,name:'Bronze Astral',hex:'#ea9854'},{grade:10,name:'Prisma do Abismo',hex:'#91f4ef'}]
}
// Prova da Concórdia: um contrato por dia, sem depender de grau da Fenda.
const coopTasks=[
 {key:'selos',name:'Selos em sintonia',text:'Mantenham um herói diferente em cada selo por 3 segundos, ao mesmo tempo.'},
 {key:'nucleos',name:'Núcleos instáveis',text:'Quebrem os três núcleos pulsantes; depois sincronizem os selos.'}
]
const C=rules.coopExpedition={
 name:'Prova da Concórdia',minLevel:8,limit:12*60000,cooldown:5*60000,hold:3000,prize:{gold:180,xp:520,rank:4},
 next:p=>Math.max(0,Number(p.sea?.concordiaNext)||0),
 rewarded:(p,t)=>p.sea?.concordiaDay===Math.floor(t/DAY),
 day(t){const n=Math.floor(t/DAY);return {theme:themes[n%themes.length],task:coopTasks[Math.floor(n/4)%coopTasks.length],twist:twists[n%twists.length]}}
}
// ---- Aliados. O nível é o do líder; o laço cresce com vitórias juntos.
const list=[
 {key:'brasa',name:'Brasa',role:'escudo',job:0,race:0,skin:1,hair:3,color:1,text:'Vai na frente e chama a atenção dos inimigos.'},
 {key:'pedro',name:'Irmão Pedro',role:'escudo',job:4,race:0,skin:2,hair:0,color:4,text:'Reza baixo e segura firme.'},
 {key:'nina',name:'Nina Seta',role:'dano',job:2,race:1,skin:0,hair:1,color:2,text:'Ataca de longe e reclama de perto.'},
 {key:'corvo',name:'Corvo',role:'dano',job:3,race:1,skin:3,hair:0,color:0,text:'Fala pouco. Acerta muito.'},
 {key:'aurea',name:'Áurea',role:'cura',job:8,race:0,skin:2,hair:2,color:3,text:'Cura quem estiver pior no grupo.'},
 {key:'tomo',name:'Mestre Tomo',role:'cura',job:11,race:1,skin:0,hair:2,color:5,text:'Já viu esta caverna em sonho. Trouxe remédio.'}
]
const steps=[3,8,16,30,50],A=rules.allies={list,steps,team:3,
 roles:{escudo:'Escudo',dano:'Dano',cura:'Cura'},
 get:key=>list.find(a=>a.key===key),
 hired:p=>(Array.isArray(p.hired)?p.hired:[]).filter((k,i,a)=>A.get(k)&&a.indexOf(k)===i).slice(0,2),
 wins:(p,key)=>Math.max(0,Math.floor(p.bonds?.[key])||0),
 bond:(p,key)=>steps.filter(n=>A.wins(p,key)>=n).length,
 wage:p=>20+2*p.level,
 power:(p,key)=>1+.06*A.bond(p,key)
}
}
