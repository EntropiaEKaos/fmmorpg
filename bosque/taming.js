// Companheiros: regras de domar, criar e montar as espécies de wild.js.
// Compartilhado entre servidor e navegador. Carregue depois de wild.js. Lógica em taming.mjs, tela em taming-ui.js.
{
const skills={
 m:{name:'Fartura',text:n=>'+'+n+'% de chance de um recurso a mais ao coletar.',rank:[15,25,35]},
 c:{name:'Faro',text:n=>'+'+n+'% de ouro dos abates e aviso quando há um animal raro por perto.',rank:[4,7,10]},
 b:{name:'Escudo',text:n=>'−'+n+'% de dano recebido de monstros.',rank:[4,7,10]},
 h:{name:'Caçada',text:n=>'O golpe dele causa +'+n+'% de dano.',rank:[40,70,100]},
 t:{name:'Bote',text:n=>'O primeiro golpe em cada alvo causa +'+n+'% de dano.',rank:[100,150,200]},
 r:{name:'Rugido',text:n=>'Prende o alvo comum por 1,5 s a cada '+n+' s.',rank:[20,16,12]}
}
const RIDERS=['quad','dino','lagarto','ave','peixe','foca'],T=rules.tame={
 skills,stable:12,levels:30,range:150,herbs:2,feed:{herbs:3,xp:15},rideLevel:10,killXp:6,rareEach:60,
 gentle:way=>way==='m'||way==='c',
 need:lv=>20+12*lv,
 // Nível do herói para domar: o de entrada do reino ou cinco por grau no sul.
 level(m){const q=rules.wild.get(m.sea);return q.home==='sul'?5*rules.provinces[q.place].tier:rules.wild.zone(q).level??rules.realms.find(r=>r.key===q.home).level},
 rank:b=>b.lv>=25?3:b.lv>=15?2:b.lv>=5?1:0,
 value:b=>{const q=rules.wild.get(b.key),n=T.rank(b);return q&&n?skills[q.way].rank[n-1]:0},
 size:b=>Math.min(1.1,.55+b.lv*.035),
 rideable(key){const [plan,...parts]=rules.wild.get(key).spec.split(' ');return RIDERS.includes(plan)&&parts.includes('grande')},
 canRide:b=>!!b&&b.lv>=T.rideLevel&&T.rideable(b.key),
 // Montar só ao ar livre e longe do PvP.
 rideArea:p=>!rules.realm?.(p.room)?.underwater&&!p.match&&!p.down&&!p.out&&!p.rowing&&!p.aloft&&(rules.inRealm(p.room)||!p.room&&!rules.zone(p)),
 riding:p=>!!p.pal?.ride&&T.rideArea(p),
 speed:b=>6+Math.min(1.5,b.lv*.05)+(b.rare?.25:0),
 damage:b=>.18+b.lv*.008+(b.rare?.04:0),
 active:p=>Number.isInteger(p.beast)?p.beasts?.[p.beast]||null:null,
 // Bônus do companheiro ativo. Fora do PvP, como a evolução.
 bonus(p,way){const b=T.active(p);return b&&!rules.evolution.pvp(p)&&rules.wild.get(b.key)?.way===way?T.value(b):0}
}
}
