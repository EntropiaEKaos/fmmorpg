// Evolução do herói depois do nível 10: marcos, poderes dos reinos e ascensão.
// Compartilhado entre servidor e navegador. Carregue depois de attributes.js. Efeitos em evolution.mjs.
// Regra de ouro: nada daqui vale contra outros heróis nem dentro de área PvP.
{
const marks=[
 {level:20,title:'Fundamento',options:[{key:'couro',text:'−8% de dano recebido de monstros.'},{key:'gume',text:'+6% de dano em monstros.'}]},
 {level:30,title:'Técnica',options:[{key:'ritmo',text:'A habilidade 2 recarrega 18% mais rápido.'},{key:'alcance',text:'A habilidade 3 ganha 20% de raio e 10% de dano.'}]},
 {level:40,title:'Instinto',options:[{key:'folego',text:'Abaixo de 30% de vida, recupera 25% uma vez por minuto.'},{key:'algoz',text:'+18% de dano em monstros com menos de 35% de vida.'}]},
 {level:50,title:'Domínio',options:[{key:'colheita',text:'Cada abate devolve 4% da vida e 6% da mana.'},{key:'marcha',text:'Depois de um abate, +15% de dano em monstros por 5 s.'}]},
 {level:60,title:'Ápice',options:[{key:'imortal',text:'Um golpe fatal de monstro deixa você com 1 de vida e 2 s de guarda. Uma vez a cada 3 minutos.'},{key:'tempestade',text:'A cada 8 golpes em monstros, uma onda causa 90% do seu ataque em até 12 deles à sua volta.'}]}
]
// Uma linha por classe, na ordem de rules.classes. Cada marco: escolha da esquerda/escolha da direita.
const names=`
Pele de ferro/Peso do aço|Impacto ágil/Tornado largo|Teimosia/Sentença|Saque de batalha/Avanço|Último muro/Terremoto
Véu de mana/Brasa viva|Meteoro duplo/Céu partido|Reserva astral/Cinza final|Absorver centelha/Combustão|Retorno da fênix/Nova arcana
Couro curtido/Ponta fina|Mão leve/Chuva larga|Raiz funda/Tiro de misericórdia|Troféu/Trilha quente|Sombra da mata/Rajada total
Passo oco/Fio serrado|Reflexo/Leque de lâminas|Sangue frio/Golpe final|Bolso alheio/Sequência|Morte adiada/Dança da lua
Fé inabalável/Martelo pesado|Juízo pronto/Luz ampla|Graça/Penitência|Oferenda/Cruzada|Milagre/Aurora
Pacto de pele/Praga funda|Dreno veloz/Eclipse longo|Dívida de sangue/Colapso|Alma por alma/Frenesi sombrio|Contrato eterno/Maré negra
Ossos duros/Mão gelada|Chamado breve/Cova aberta|Segunda morte/Ceifa|Banquete/Marcha fúnebre|Não hoje/Legião
Pele de chuva/Carga|Relâmpago breve/Olho largo|Calmaria/Para-raios|Terra molhada/Frente fria|Olho do furacão/Tormenta
Casca antiga/Espinho|Broto rápido/Bosque largo|Seiva/Poda|Adubo/Primavera|Raiz-mãe/Floresta em fúria
Cicatriz/Machado bruto|Fúria curta/Giro amplo|Não caio/Abate|Festim/Embalo|Raiva imortal/Cataclismo
Placa rebitada/Pólvora fina|Engate rápido/Carga ampla|Válvula de emergência/Desmonte|Sucata útil/Linha de montagem|Caixa-preta/Reação em cadeia
Manto de estrelas/Presságio|Visão breve/Constelação|Destino adiado/Fim escrito|Eco do cosmo/Alinhamento|Outra linha do tempo/Queda dos astros
Véu resistente/Fio do vento|Punhal ligeiro/Leque amplo|Reserva de selos/Última lâmina|Eco abundante/Marcha veloz|Véu eterno/Tormenta de lâminas
Respiração da pedra/Punho de jade|Passo do vento/Roda aberta|Lótus paciente/Palma final|Chi vital/Marcha serena|Corpo eterno/Ventos reunidos
Manto da vigília/Lâmina solar|Virote ligeiro/Rede radiante|Fé inquebrável/Presa banida|Troféu purificado/Passos noturnos|Sentinela eterna/Aurora final
`.trim().split('\n').map(l=>l.split('|').map(a=>a.split('/')))
if(names.length!==rules.classes.length)throw Error('Faltam nomes de evolução.')
const powers=[
 {key:'mare',realm:'ilhas',boss:'trono',name:'Maré Cheia',icon:'≋',color:'#7ae0ff',text:'Uma onda causa 260% do ataque em gelo e prende por 1,5 s os monstros a 160 passos.',radius:160,power:260,element:2,rootMs:1500},
 {key:'sopro',realm:'jade',boss:'tianlong',name:'Sopro de Tianlong',icon:'❖',color:'#c8f08a',text:'Um raio em volta de você causa 330% do ataque em monstros a 210 passos.',radius:210,power:330,element:3},
 {key:'casca',realm:'terra',boss:'gaia',name:'Casca de Gaia',icon:'◈',color:'#ffc85a',text:'Você e o grupo a 160 passos absorvem até 30% da vida em dano de monstros por 8 s.',radius:160,ms:8000},
 {key:'veu',realm:'umbra',boss:'nihil',name:'Véu do Fim',icon:'☽',color:'#c0a0ff',text:'Por 6 s, você recebe 60% menos dano de monstros e causa 25% mais.',ms:6000}
]
const stars=[
 {name:'Fortuna',text:'+1% de ouro dos abates por ponto.',each:1},{name:'Memória',text:'+1% de XP dos abates por ponto.',each:1},
 {name:'Ímpeto',text:'+0,5% de dano em monstros por ponto.',each:.5},{name:'Casca',text:'−0,5% de dano recebido de monstros por ponto.',each:.5},
 {name:'Colheita',text:'+2% de chance de um recurso a mais por ponto.',each:2}
]
const CAP=20,E=rules.evolution={marks,names,powers,stars,cap:CAP,cooldown:75000,resetCost:200}
// Escolha válida de um marco: 0, 1 ou null. Dado estranho vale como não escolhido.
E.pick=(p,i)=>p.level>=marks[i].level&&(p.evolve?.[i]===0||p.evolve?.[i]===1)?p.evolve[i]:null
E.has=(p,key)=>marks.some((m,i)=>{const n=E.pick(p,i);return n!=null&&m.options[n].key===key})
E.name=(p,i,n)=>names[p.job][i][n]
E.open=p=>marks.filter((m,i)=>p.level>=m.level&&E.pick(p,i)==null).length
// Dentro de área PvP os marcos ficam desligados, para o nível alto não decidir o duelo.
E.pvp=p=>!!(p.match||p.room===10||p.room===14||rules.zone(p))
E.star=(p,i)=>Number.isInteger(p.stars?.[i])?Math.max(0,Math.min(CAP,p.stars[i])):0
E.starTotal=p=>stars.reduce((n,_,i)=>n+E.star(p,i),0)
E.starPoints=p=>Math.max(0,Math.min(CAP*stars.length,p.level-60)-E.starTotal(p))
E.bonus=(p,i)=>p.level>60&&!E.pvp(p)?E.star(p,i)*stars[i].each:0
E.unlocked=(p,q)=>(p.sea?.[q.boss]||0)>0
E.power=p=>{const q=powers.find(q=>q.key===p.power);return q&&E.unlocked(p,q)?q:null}
E.choose=(p,i,n)=>{
 const m=Number.isInteger(i)?marks[i]:null
 if(!m||n!==0&&n!==1)return 'Marco desconhecido.'
 if(p.level<m.level)return 'Este marco abre no nível '+m.level+'.'
 if(E.pick(p,i)!=null)return 'Você já escolheu neste marco. Use Refazer escolhas para trocar.'
 p.evolve=marks.map((_,j)=>j===i?n:p.evolve?.[j]??null)
 return 'Evolução · '+E.name(p,i,n)
}
E.invest=(p,i)=>{
 if(!Number.isInteger(i)||!stars[i])return 'Estrela desconhecida.'
 if(p.level<=60)return 'A ascensão começa no nível 61.'
 if(!E.starPoints(p))return 'Sem pontos de ascensão. Cada nível acima do 60 dá um.'
 if(E.star(p,i)>=CAP)return 'Esta estrela já está completa.'
 p.stars=stars.map((_,j)=>E.star(p,j)+(i===j?1:0))
 return stars[i].name+' +1'
}
E.equip=(p,key)=>{
 const q=powers.find(q=>q.key===key)
 if(!q)return 'Poder desconhecido.'
 if(!E.unlocked(p,q))return 'Vença a raid deste reino para despertar o poder.'
 p.power=key;return q.name+' pronto para usar.'
}
// Marcos que mexem nas habilidades aparecem também na descrição delas.
const skill=rules.skill
rules.skill=function(p,k,t,details=false){
 const s=skill.call(this,p,k,t,details)
 if(!(k===1||k===2)||!p.evolve||E.pvp(p))return s
 const change=(field,label,mult,unit)=>{if(!s[field])return;const from=s[field];s[field]=Math.round(from*mult);if(details)s.scaling.push({label,from,value:s[field],unit,source:'Evolução'})}
 if(k===1&&E.has(p,'ritmo'))change('cd','Recarga',.82,' ms')
 if(k===2&&E.has(p,'alcance')){change('radius','Raio',1.2,'');change('damage','Dano',1.1,'')}
 return s
}
}
