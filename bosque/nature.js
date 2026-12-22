// Mundo que reage: quantos animais sobram em cada região e o que isso muda.
// Compartilhado entre servidor e navegador. Carregue depois de wild.js. Lógica em nature.mjs, tela em nature-ui.js.
{
const N=rules.nature={
 base:80,rich:90,low:50,gone:20,back:30,full:100,
 prey:1,cub:2,hunter:1,           // quanto cada abate tira ou devolve
 minute:60000,                    // a região volta 1 ponto por minuto em direção a 80
 rareEvery:20*60000,
 raid:{every:30*60000,time:240000,food:100,pack:5,each:2,most:13,wave:45000,saved:40,shut:600000,gold:40,xp:60,herbs:4},
 stages:[
  {key:'colapso',name:'em colapso',color:'#ff7a6a',text:'As presas sumiram daqui. Só voltam quando a região descansar.'},
  {key:'escassa',name:'escassa',color:'#ffc06a',text:'As presas demoram o dobro para voltar e os caçadores, com fome, atacam de mais longe.'},
  {key:'equilibrada',name:'equilibrada',color:'#c8e0b0',text:'Caça e caçadores em equilíbrio.'},
  {key:'farta',name:'farta',color:'#8aebc0',text:'Bandos seguros. Continue contendo os predadores e um animal raro aparece.'}
 ],
 isPrey:m=>'mcb'.includes(m.way),
 // Quem entrou em colapso só sai dele ao passar de 30, para não ficar piscando.
 stage:(n,sunk)=>n<(sunk?30:20)?0:n<50?1:n<90?2:3,
 key:g=>g.atlas!=null?'sul:'+g.atlas:g.room+':'+g.isle,
 // Região onde o herói está, ou nada em cidades, no mar, nas salas e no norte.
 at(p){
  if(!p.room){if(p.match||!rules.inSouth(p.x,Math.max(p.y,911)))return null;const z=rules.province(p.x,p.y);return z?.wild?{key:'sul:'+z.i,zone:z}:null}
  const R=rules.inRealm(p.room)&&rules.realms.find(r=>r.room===p.room),z=R&&(R.at?R.at(p.x,p.y):R.near(p.x,p.y));return z?.i?{key:p.room+':'+z.i,zone:z}:null
 }
}
}
