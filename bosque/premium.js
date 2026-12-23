// Conta premium: conforto, espaço e aparência. Nunca força. Regras compartilhadas entre servidor e navegador.
// Carregue depois de calling.js. Servidor em premium.mjs, tela em premium-ui.js. Não existe pagamento aqui: a equipe concede dias em /admin.
{
const months=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
// Pelagem de cada mês. A tinta e o móvel do mesmo mês ficam no fim de wardrobe.js e home.js, com a medida 'patrono'.
const coats=[['Aurora Boreal','#58e8c8'],['Carnaval','#e85ad0'],['Outono Vivo','#d8702a'],['Pérola','#d8d0e8'],['Rosa Antiga','#d87a90'],['Fogueira','#f04a1e'],['Geada','#8ac8ff'],['Ipê','#f8d020'],['Primavera','#6ad05a'],['Assombro','#7a3ac8'],['Estrelada','#3a4ad8'],['Dourada','#e0a820']].map(([name,hex],i)=>({name,hex,i}))
const DAY=86400000,P=rules.premium={months,coats,level:1,day:DAY,
 on:p=>!!p.premium,left:(p,t)=>p.premium?Math.max(0,p.premium-t):0,month:t=>new Date(t).getUTCMonth(),
 got:p=>Array.isArray(p.patron)?p.patron:[],
 rest:{xp:20,ms:3600000,idle:60000},study:{perHour:2,day:16,least:300000},
 rested:(p,t)=>p.rested?.day===Math.floor(t/DAY)?Math.max(0,P.rest.ms-(Number(p.rested.used)||0)):P.rest.ms,
 // [nome, sem premium, com premium]. A tela e o guia usam esta lista.
 perks:[['Mapas, chefes, classes e festas','Tudo','Tudo'],['Dano, vida e chance de item','Igual','Igual'],['Bolsa',rules.packRoom({})+' espaços',rules.packRoom({premium:1})+' espaços'],['Canteiros da horta','Até '+rules.farm.most,'Até '+(rules.farm.most+rules.farm.extra)],['Itens na loja da praça',rules.stands.room({}),rules.stands.room({premium:1})],['Conjuntos de roupa',rules.wardrobe.room({}),rules.wardrobe.room({premium:1})],['XP de descanso','—','+20% na primeira hora de caça do dia'],['Ofício enquanto você está fora','—','2 pontos por hora, até 16 por dia'],['Presente do mês','—','Uma tinta, um móvel e uma pelagem de montaria']]}
rules.agenda.add((p,s,t)=>{if(!p.premium)return;const n=P.left(p,t),r=P.rested(p,t),out=[];if(n<3*DAY)out.push({when:'hoje',icon:'❂',name:'Premium perto do fim',text:'Faltam '+(n<DAY?Math.ceil(n/3600000)+' h':Math.ceil(n/DAY)+' dias')+'. Nada do que é seu some.',go:{book:['premium',0]}});if(r)out.push({when:'hoje',icon:'❂',name:'XP de descanso',text:'+'+P.rest.xp+'% por mais '+rules.agenda.mins(r)+' de caça.',n:P.rest.ms-r,of:P.rest.ms,go:{book:['premium',0]}});return out})
}
