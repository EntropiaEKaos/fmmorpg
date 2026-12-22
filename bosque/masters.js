// Ofícios de mestre: cada um faz uma parte que os outros precisam. Obras-primas saem assinadas.
// Compartilhado entre servidor e navegador. Carregue depois de realmlife.js. Servidor em masters.mjs, tela em masters-ui.js.
{
const bag=(i,n)=>({bag:i,n}),wood=n=>({stock:1,n})
// raw: o que se junta sozinho. part: o que sai. work: peças assinadas, sempre com partes de outros dois ofícios.
const jobs=[
 {key:'cacador',name:'Caçador',icon:'➶',part:'couro',raw:[{good:'pele',n:3},bag(1,1)],text:'Trabalha o couro. As peles vêm dos animais da fauna viva que você abate.',works:[{key:'luvas',name:'Luvas de rastreio',slot:3,needs:{couro:2,fio:1,oleo:1}},{key:'botas',name:'Botas de trilha',slot:4,needs:{couro:2,liga:1,oleo:1}}]},
 {key:'ferreiro',name:'Ferreiro',icon:'⚒',part:'liga',raw:[bag(3,2),bag(2,1)],text:'Funde ligas. Precisa de lingotes da Oficina.',works:[{key:'espada',name:'Espada',slot:0,kind:0,needs:{liga:3,couro:1,lapidada:1}},{key:'machado',name:'Machado',slot:0,kind:1,needs:{liga:3,couro:1,viga:1}}]},
 {key:'alquimista',name:'Alquimista',icon:'⚗',part:'oleo',raw:[bag(1,5),bag(2,1)],text:'Destila óleos e o elixir dourado.',works:[{key:'elixir',name:'3 elixires dourados',good:'elixir',many:3,needs:{oleo:2,lapidada:1,fio:1}}]},
 {key:'marceneiro',name:'Marceneiro',icon:'⌇',part:'viga',raw:[wood(5),bag(5,1)],text:'Corta vigas e entalha arcos e cajados.',works:[{key:'arco',name:'Arco',slot:0,kind:2,needs:{viga:3,fio:1,couro:1}},{key:'cajado',name:'Cajado',slot:0,kind:4,needs:{viga:3,lapidada:1,oleo:1}}]},
 {key:'tecelao',name:'Tecelão',icon:'✂',part:'fio',raw:[bag(1,4),bag(4,1)],text:'Fia e tinge. Veste cabeça e peito.',works:[{key:'elmo',name:'Capuz forrado',slot:1,needs:{fio:2,couro:1,liga:1}},{key:'peitoral',name:'Gibão reforçado',slot:2,needs:{fio:3,liga:1,viga:1}}]},
 {key:'joalheiro',name:'Joalheiro',icon:'◈',part:'lapidada',raw:[bag(5,2),bag(2,1)],text:'Lapida pedras e fecha anéis.',works:[{key:'anel',name:'Anel lapidado',slot:5,needs:{lapidada:3,liga:1,oleo:1}}]}
]
const goods={pele:{name:'Pele',raw:true},couro:{name:'Couro curtido'},liga:{name:'Liga temperada'},oleo:{name:'Óleo de essência'},viga:{name:'Viga entalhada'},fio:{name:'Fio tingido'},lapidada:{name:'Pedra lapidada'},elixir:{name:'Elixir dourado'}}
const steps=[0,40,130,320,700],M=rules.masters={jobs,goods,steps,swap:100,partXp:4,workXp:25,most:99,ranks:[2,3,3,4,5],
 names:['Aprendiz','Artesão','Oficial','Mestre','Grão-mestre'],
 // Praça: venda entre jogadores, com o ouro e a mercadoria guardados pelo reino.
 plaza:{most:8,all:200,days:3,tax:0,lot:20,max:999999},
 // Dona Cota vende e compra partes, caro e em pouca quantidade, para ninguém travar sozinho.
 cota:{sell:90,buy:25,day:6},elixir:60000,near:170,
 get:key=>jobs.find(j=>j.key===key),
 job:p=>jobs.find(j=>j.key===p.master?.job)||null,
 xp:(p,key=p.master?.job)=>Math.max(0,Math.floor(p.master?.xp?.[key])||0),
 grade:(p,key)=>steps.filter(n=>M.xp(p,key)>=n).length,
 stock:(p,key)=>Math.max(0,Math.floor(p.master?.goods?.[key])||0),
 fame:p=>Math.max(0,Math.floor(p.master?.fame)||0),
 have:(p,r)=>r.good?M.stock(p,r.good):r.stock!=null?p.stock?.[r.stock]||0:p.bag[r.bag]||0,
 label:r=>r.good?goods[r.good].name:r.stock!=null?'Madeira':rules.items[r.bag],
 maker:key=>jobs.find(j=>j.part===key||j.works.some(w=>w.good===key)),
 // Obra-prima: a qualidade depende do grau de quem faz.
 quality:g=>({rank:M.ranks[g-1],plus:g,roll:[4,5,6,7,8][g-1]})
}
}
