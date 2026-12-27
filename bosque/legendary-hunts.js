/* Caçadas lendárias — definições abertas e registro de troféus, compartilhados.
 * A rotação e as posições são fixas; coleta e combate só avançam no servidor. */
{
const hunts=[
 {id:'cervobruma',name:'Cervo da Bruma',region:'Bosque de Éldor',level:12,hp:520,power:22,tint:'#80e8bd',dark:'#33645e',reward:[160,260],clues:['Ao norte da clareira de entrada, procure um rastro verde entre os pinheiros.','Mais ao norte, ao lado da estrada, pedaços de galhada brilham.'],traces:[{x:-60,y:-240},{x:-40,y:-350}],lair:{x:-30,y:-375}},
 {id:'grifoazul',name:'Grifo do Relâmpago',region:'Vale dos Raios',level:15,hp:640,power:25,tint:'#a6d9ff',dark:'#3b557b',reward:[190,320],clues:['O vento traz penas azuis à entrada leste do Vale dos Raios.','Siga para oeste, junto à estrada, até a pedra queimada pelo relâmpago.'],traces:[{x:-660,y:20},{x:-740,y:-30}],lair:{x:-760,y:-30}},
 {id:'escorpiaoambar',name:'Escorpião de Obsidiana',region:'Campos de Âmbar',level:18,hp:760,power:29,tint:'#ffc56b',dark:'#745037',reward:[220,380],clues:['Após o caminho para os Campos de Âmbar, procure a carapaça junto às ervas altas.','Perto da estrada transversal, há marcas de garras na terra.'],traces:[{x:-40,y:630},{x:-170,y:690}],lair:{x:-180,y:680}}
]
const day=t=>Math.floor(t/86400000),npc={x:48,y:-76,name:'Maera · Rastreadora'}
rules.legendHunts={hunts,npc,day,offer:t=>hunts[day(t)%hunts.length],get:id=>hunts.find(q=>q.id===id),found:p=>hunts.filter(q=>Array.isArray(p.rareHunt?.trophies)&&p.rareHunt.trophies.includes(q.id)),range:52,retry:45000,limit:150000}
}
