// Reputação dos sete povos. Catálogo e apresentação compartilhados;
// somente o servidor registra progresso de ações reais e entrega recompensas.
{
 const dayMs=86400000,max=120,level=5,rep=5,gold=12
 const peoples=[
  {race:0,name:'Aliança dos Caminhos',icon:'⚑',motto:'Abrimos as rotas e defendemos quem as percorre.',missions:[{name:'Patrulha do Cedro',text:'Derrote 8 criaturas naturais em áreas de caça PvE.',need:8,kind:'kill'},{name:'Madeira para as pontes',text:'Faça 4 coletas de madeira em troncos do mundo aberto.',need:4,kind:'gather',type:3}],dyes:[{name:'Âmbar dos Caminhos',hex:'#d5a35d',at:20},{name:'Aço da Aliança',hex:'#b7c9d3',at:60}]},
  {race:1,name:'Círculo das Folhas',icon:'❧',motto:'Guardamos a magia que respira sob as árvores.',missions:[{name:'Guardião das trilhas',text:'Derrote 8 criaturas naturais em áreas de caça PvE.',need:8,kind:'kill'},{name:'Herbário da Lua',text:'Faça 4 coletas de ervas em pontos naturais do mundo aberto.',need:4,kind:'gather',type:1}],dyes:[{name:'Folha Lunar',hex:'#87cba7',at:20},{name:'Esmeralda do Círculo',hex:'#188567',at:60}]},
  {race:2,name:'Clã dos Túneis',icon:'⚒',motto:'Astúcia e trabalho transformam pedra em prosperidade.',missions:[{name:'Provisões do clã',text:'Derrote 8 criaturas naturais em áreas de caça PvE.',need:8,kind:'kill'},{name:'Minério das profundezas',text:'Faça 4 coletas de minério em veios naturais do mundo aberto.',need:4,kind:'gather',type:0}],dyes:[{name:'Bronze dos Túneis',hex:'#b87342',at:20},{name:'Oliva da Oficina',hex:'#667d32',at:60}]},
  {race:3,name:'Conclave do Véu',icon:'☾',motto:'A memória atravessa a fronteira entre os mundos.',missions:[{name:'Ecos inquietos',text:'Derrote 8 criaturas naturais em áreas de caça PvE.',need:8,kind:'kill'},{name:'Oferendas do rio',text:'Faça 4 pescarias em pontos naturais do mundo aberto para a vigília.',need:4,kind:'gather',type:2}],dyes:[{name:'Bruma do Véu',hex:'#9bcbef',at:20},{name:'Luz Espectral',hex:'#bb94df',at:60}]},
  {race:4,name:'Irmandade dos Despertos',icon:'☠',motto:'A morte não desfez nossa vontade.',missions:[{name:'Promessa dos despertos',text:'Derrote 8 criaturas naturais em áreas de caça PvE.',need:8,kind:'kill'},{name:'Ervas para a vigília',text:'Faça 4 coletas de ervas em pontos naturais do mundo aberto.',need:4,kind:'gather',type:1}],dyes:[{name:'Cinza da Cripta',hex:'#858477',at:20},{name:'Verde do Ossuário',hex:'#65795b',at:60}]},
  {race:5,name:'Liga das Engrenagens',icon:'⚙',motto:'Do grão de metal à invenção do impossível.',missions:[{name:'Campo de provas',text:'Derrote 8 criaturas naturais em áreas de caça PvE.',need:8,kind:'kill'},{name:'Metal para mecanismos',text:'Faça 4 coletas de minério em veios naturais do mundo aberto.',need:4,kind:'gather',type:0}],dyes:[{name:'Cobre Engenhoso',hex:'#bf854d',at:20},{name:'Turquesa Mecânica',hex:'#55a9a3',at:60}]},
  {race:6,name:'Círculo do Horizonte Vazio',icon:'✧',motto:'Entre as estrelas, trilhamos o silêncio.',missions:[{name:'Vigia do horizonte',text:'Derrote 8 criaturas naturais em áreas de caça PvE.',need:8,kind:'kill'},{name:'Oferendas ao silêncio',text:'Faça 4 pescarias em pontos naturais do mundo aberto para a vigília.',need:4,kind:'gather',type:2}],dyes:[{name:'Violeta do Horizonte',hex:'#916bc1',at:20},{name:'Ônix Celeste',hex:'#4a4168',at:60}]}
 ]
 const ranks=[{at:0,name:'Forasteiro'},{at:20,name:'Conhecido'},{at:60,name:'Respeitado'},{at:120,name:'Exaltado'}]
 const count=(value,cap)=>Number.isSafeInteger(value)?Math.min(cap,Math.max(0,value)):0
 const of=p=>Number.isInteger(p.race)?peoples[p.race]||null:null
 const points=(p,race=p.race)=>p.race===race&&of(p)&&p.racialRep?.race===race?count(p.racialRep.points,max):0
 const day=t=>Math.floor(t/dayMs)
 const progress=(p,t)=>{const q=of(p),r=p.racialRep,valid=q&&r?.race===q.race&&r.day===day(t);return q?q.missions.map((m,i)=>({n:valid?count(r.progress?.[i],m.need):0,claimed:!!(valid&&r.claimed?.[i]===true)})):[]}
 const rank=n=>ranks.findLast(q=>n>=q.at)||ranks[0],next=n=>ranks.find(q=>n<q.at)||null
 const town=p=>!p.match&&!p.down&&!p.out&&!p.rowing&&(rules.isTown(p.room)||!!rules.villageAt?.(p))
 rules.racialRep=Object.freeze({dayMs,max,level,rep,gold,peoples,ranks,count,of,points,day,progress,rank,next,town})
}
