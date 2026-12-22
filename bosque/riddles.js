// Mistérios: só nomes e o que se vê. As respostas nascem de uma semente sorteada em cada reino e ficam no servidor.
// Não coloque aqui pista de solução: este arquivo chega ao navegador e o repositório é público.
{
const list=[
 {key:'pedras',title:'O Coro de Pedra'},{key:'palavra',title:'O Poço que Escuta'},{key:'sombra',title:'O Relógio sem Ponteiro'},
 {key:'oferta',title:'Três Tigelas Vazias'},{key:'ventos',title:'A Mesa dos Ventos'},{key:'cervo',title:'O Cervo de Névoa'}
]
rules.riddles={list,range:46,sight:460,gold:350,xp:900,
 done:p=>(Array.isArray(p.riddles)?p.riddles:[]).filter((k,i,a)=>list.some(q=>q.key===k)&&a.indexOf(k)===i),
 title:'Leitor de Enigmas'}
}
