// Shared recipe and skill catalogue; server owns learning, loadout and casting.
rules.grimoire = [
 [
  ['juramento','Juramento de Aço','◇',0,1,17,10500,250,58,104,0,'ward',26,'Protege o aliado mais próximo do centro, ou você se estiver na área. Absorve parte do próximo dano de monstro em até 4 s.',{0:8,2:4,3:2}],
  ['fenda-ferro','Fenda de Ferro','⚔',0,0,20,8800,500,22,150,150,'root',1100,'Golpe físico em linha que prende os monstros atingidos.',{0:12,2:8,3:3}]
 ],[
  ['brasa-contida','Brasa Contida','✦',1,1,22,9500,1050,56,170,175,'',0,'Explosão de Fogo com atraso para acertar grupos reunidos.',{1:8,2:4,4:2}],
  ['fio-ígneo','Fio Ígneo','✧',1,0,17,7800,320,13,220,145,'leech',20,'Risca uma linha de Fogo e devolve 20% do dano como vida.',{1:12,2:8,4:3}]
 ],[
  ['armadilha','Armadilha de Âmbar','◇',0,1,15,9300,1050,42,163,105,'root',1600,'Coloca uma armadilha que dispara após o atraso e imobiliza quem estiver na área.',{0:6,1:6,5:2}],
  ['flecha-cerco','Flecha de Cerco','➶',2,0,21,9300,480,11,265,170,'',0,'Disparo estreito de Gelo de alcance longo que atravessa a linha.',{0:10,1:9,5:4}]
 ],[
  ['corte-fantasma','Corte Fantasma','✧',4,0,16,8500,230,16,143,155,'leech',24,'Corte de Sombra em linha que devolve 24% do dano como vida.',{1:5,2:6,4:2}],
  ['selo-emboscada','Selo de Emboscada','✷',0,1,19,9700,650,50,105,155,'root',850,'Corta em área curta e impede brevemente que os inimigos se movam.',{1:8,2:10,4:3}]
 ],[
  ['abrigo-alvorada','Abrigo da Alvorada','✚',5,1,24,11200,310,65,122,0,'heal',38,'Cura você e aliados na área.',{1:9,2:4,5:2}],
  ['martelo-vigilia','Martelo da Vigília','✦',5,0,21,9800,550,25,150,169,'',0,'Golpe de Luz em linha e fonte de marca para reações elementais.',{1:13,2:8,5:4}]
 ],[
  ['oferenda-noite','Oferenda da Noite','☾',4,1,20,10400,690,53,155,135,'leech',20,'Dano de Sombra em área com dreno de 20%.',{1:7,2:6,4:2}],
  ['pacto-seda','Pacto de Seda','◇',4,1,19,10800,390,60,134,0,'ward',24,'Protege o aliado mais próximo do centro, ou você se estiver na área. A proteção vale contra o próximo golpe de monstro em até 4 s.',{1:10,2:10,4:3}]
 ],[
  ['corrente-ossos','Corrente de Ossos','✧',4,0,18,10000,460,22,177,118,'root',1400,'Linha de Sombra que imobiliza os monstros por um curto período.',{0:7,2:6,5:2}],
  ['colheita-ossos','Colheita dos Ossos','✷',4,1,23,11500,870,59,156,162,'leech',18,'Explosão de Sombra com dreno de 18%. Não invoca um servo.',{0:10,2:10,5:4}]
 ],[
  ['condutor','Condutor de Raios','ϟ',3,1,22,10400,960,53,179,135,'',0,'Coloca um condutor no chão que pulsa uma vez em Raio e pode deixar marca. Não ativa a Maestria da Fenda elétrica.',{0:8,2:5,3:2}],
  ['corte-boreal','Corte Boreal','❄',2,0,19,10000,410,17,215,125,'root',1000,'Disparo de Gelo em linha que imobiliza e prepara reações. Não conta como assinatura.',{0:11,2:9,3:3}]
 ]
,[
  ['hera-lunar','Hera lunar','❧',2,0,18,8500,410,18,205,114,'root',1800,'Cipós de gelo detêm criaturas em linha.',{1:8,2:5,4:2}],
  ['clareira','Clareira vital','✚',5,1,25,12200,820,66,165,112,'heal',25,'Restaura vida aliada na clareira.',{1:12,2:8,5:4}]
 ],[
  ['presa-rubra','Presa rubra','◆',0,0,14,8200,350,25,140,174,'leech',22,'Recupera vida ao rasgar uma linha.',{0:8,2:5,3:2}],
  ['fornalha-aco','Forja de guerra','✹',1,1,21,11000,730,58,140,160,'ward',15,'Escudo entre as brasas.',{0:12,2:7,3:4}]
 ],[
  ['rede-cobre','Rede de cobre','ϟ',3,1,19,9800,780,52,190,120,'root',1300,'Prende criaturas na descarga.',{0:8,2:5,3:2}],
  ['bala-sol','Projétil solar','☀',1,0,23,10000,430,15,245,192,'',0,'Perfura uma linha de fogo.',{0:14,2:6,4:3}]
 ],[
  ['signo-aurora','Signo da aurora','✦',5,1,21,9900,800,60,161,110,'heal',22,'Cura aliados no círculo de luz.',{1:8,2:5,4:2}],
  ['lua-negra','Lua negra','☾',4,1,24,11800,870,70,170,148,'leech',16,'Absorve vida na sombra.',{1:10,2:8,5:4}]
 ],[
  ['agulha-vento','Agulha do Vento','ϟ',3,0,16,8200,280,15,185,150,'root',850,'Linha de raio que imobiliza criaturas.',{0:7,2:6,5:2}],
  ['bruma-selada','Bruma Selada','◇',4,1,22,10400,550,55,150,155,'leech',15,'Pulso de sombra em área, com dreno limitado.',{1:10,2:8,4:3}]
 ],[
  ['palma-jade','Palma de Jade','❖',0,0,18,9000,340,23,130,163,'root',900,'Palma física em linha que prende monstros brevemente.',{0:8,2:6,5:2}],
  ['lotus-vital','Lótus Vital','✿',5,1,23,11200,650,58,145,110,'heal',28,'Luz do lótus cura aliados no círculo.',{1:12,2:8,4:3}]
 ],[
  ['virote-alvorada','Virote da Alvorada','☀',5,0,19,9200,380,15,236,172,'root',900,'Linha de luz prende criaturas atingidas.',{0:10,2:5,5:2}],
  ['circulo-prata','Círculo de Prata','◇',5,1,24,11600,790,63,160,155,'ward',20,'Luz que fere monstros e protege um aliado próximo.',{1:10,2:9,4:3}]
 ]
].map(list=>{
 const entries=list.map((r,i)=>{
 const [key,name,icon,element,shape,cost,cd,delay,radius,reach,power,effect,value,description,materials]=r
 return Object.freeze({id:'tome-'+key,name,icon,element,shape,cost,cd,delay,radius,reach,power,effect,value,description,materials:Object.freeze(materials),chapter:i+1,gold:i?55:35,grimoire:true,color:rules.elementColors[element]})
 })
 // Horizontal alternative: give up point strength (and cast frequency) for a wider footprint.
 const base=entries[0],radius=Math.round(base.radius*1.32)
 const materials=Object.fromEntries(Object.entries(base.materials).map(([id,n])=>[id,n+2]))
 const echo=Object.freeze({...base,id:base.id+'-eco',name:'Eco · '+base.name,icon:'✷',chapter:3,gold:65,
  radius,cd:base.cd+1700,cost:base.cost+3,power:Math.round(base.power*.64),value:Math.round(base.value*.65),materials:Object.freeze(materials),
  description:'Variante PvE do Farol Veterano: maior '+(base.shape?'raio':'largura')+' que o tomo original, mas menor força por alvo, mais mana e mais recarga.'})
 return Object.freeze([...entries,echo])
})
rules.tomeProfile=(p,s,details=false)=>{
 const a=rules.aimedSkill(p,s,details)
 const [,int]=rules.attributeRanks(p)
 const dom=rules.attributeRanks(p)[3]
 if(s.effect==='heal')a.heal=Math.round(s.value*(1+int*.014))
 if(s.effect==='ward')a.ward=Math.round(s.value*(1+dom*.01))
 if(s.effect==='root')a.rootMs=s.value+dom*25
 if(s.effect==='leech')a.leechPct=s.value
 return a
}
