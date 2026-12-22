// Gera docs/ARQUIPELAGO.md e os guias dos outros reinos. Rode depois de mudar os dados de um reino ou as expedições.
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra'])await import('./'+f+'.js')
import {writeFileSync} from 'node:fs'
const {kinds}=await import('./expeditions.mjs')
const line=(...cells)=>'| '+cells.join(' | ')+' |',head=(...names)=>[line(...names),line(...names.map(()=>'---'))]
const books=[
 {file:'ARQUIPELAGO',img:'ilhas',data:'isles.js',art:'isles-art.js',test:'isles.test.mjs',place:'Ilha',
  how:['1. Acrescente uma linha **no fim** da tabela `islands` em `isles.js`. O índice identifica criaturas, botes e tesouros.','2. Ligue a ilha com uma linha em `ferries` ou `bars`.']},
 {file:'IMPERIO-DE-JADE',img:'jade',data:'jade.js',art:'jade-art.js',test:'jade.test.mjs',place:'Região',
  how:['1. Acrescente uma linha **no fim** da tabela `islands` em `jade.js`. O índice identifica criaturas e sinos.','2. Confira se ela fica dentro da costa (`coast`) e tem passagem pelo rio e pela Muralha. As estradas desenhadas ficam em `jadeWays`, em `jade-draw.js`.']},
 {file:'TERRA-PARTIDA',img:'terra',data:'terra.js',art:'terra-art.js',test:'terra.test.mjs',place:'Pedaço',
  how:['1. Acrescente uma linha **no fim** da tabela `islands` em `terra.js`. O índice identifica criaturas, pontes e totens.','2. Ligue o pedaço com uma linha em `stone` (ponte fixa). `living` (ponte que cai) e `ferries` (vento) são só atalhos.']}
]
for(const [n,b] of books.entries()){
 const S=rules.realms[n],bars=[[1,2],[2,3],[4,5],[5,9],[6,7]]
 const links=z=>[...S.ferries.filter(f=>f.a===z.i||f.b===z.i).map(f=>S.islands[f.a===z.i?f.b:f.a].name+' (bote)'),...(n?[]:bars).filter(q=>q.includes(z.i)).map(q=>S.islands[q[0]===z.i?q[1]:q[0]].name+' (a pé)')].join(' · ')
 const event=key=>{const e=S.events.find(e=>e.spawn===key||e.boss===key);return e&&'Evento: '+e.label.toLowerCase()}
 const home=key=>S.islands.filter(z=>z.fauna.includes(key)).map(z=>z.name).join(' · ')||event(key)||'Expedições'
 const boss=key=>S.islands.find(z=>z.colossus===key)?.name||event(key)||({rei:'Rei dos Mares (raid)',tianlong:'Tianlong (raid)',gaia:'Gaia (raid)',punho:'Gaia (raid)'}[key]??Object.values(kinds).find(a=>a.realm===n).name)
 const total=Object.keys(S.giants).length
 const out=['# '+S.name,'','Gerado por `bosque/isles-codice.mjs`. Não edite à mão: mude `bosque/'+b.data+'` e rode `node isles-codice.mjs`.','','![Mapa](imagens/'+b.img+'-mapa.jpg)','',
  ...(S.passage?['## Como chegar','','A pé, pela passagem em '+S.passage.outside+' ('+S.passage.x+', '+S.passage.y+'). Pede nível '+S.level+'.','']:['## Navios','',...head('Navio','Porto','Passagem','Capitania'),...S.ships.map(s=>line(s.name,s.port,s.price+' moedas',s.captain)),'','A travessia dura '+S.crossing/1000+' s e pede nível '+S.level+'.','']),
  '## '+(n?'Regiões':'Ilhas'),'',...head(b.place,'Grau','Elemento','Criaturas','Colosso',...(n?[]:['Ligações'])),...S.islands.map(z=>line(z.name,z.i?z.tier:'—',rules.elementNames[z.element],z.fauna.map(k=>S.creatures[k][0]).join(' · ')||(S.passage?'Lugar seguro':'Porto seguro'),z.colossus?S.giants[z.colossus][0]:'—',...(n?[]:[links(z)]))),'',
  ...(S.living?['## Pontes e vento','',...head('Ligação','Tipo'),...S.stone.map(b=>line(S.islands[b.a].name+' ↔ '+S.islands[b.b].name,'Ponte de pedra, sempre firme')),...S.living.map(b=>line(S.islands[b.a].name+' ↔ '+S.islands[b.b].name,'Ponte viva: '+S.STAND/1000+' s firme, '+(S.CYCLE-S.STAND)/1000+' s caída')),...S.ferries.map(b=>line(S.islands[b.a].name+' ↔ '+S.islands[b.b].name,'Corrente de vento')),'']:[]),
  ...(S.bridges?['O rio tem '+S.bridges.length+' pontes. A Grande Muralha separa as regiões do norte e só abre em três portões: '+S.portals.map(g=>g.name).join(', ')+'.','']:[]),
  '## Criaturas','','![As 25 criaturas](imagens/'+b.img+'-criaturas.jpg)','','Repouso, preparo e golpe de cada uma.','',...head('Criatura','Onde','Golpe'),...Object.entries(S.creatures).map(([k,a])=>line(a[0],home(k),a[4]>100?'À distância':'De perto')),'',
  '## Chefes','','![Os '+total+' chefes](imagens/'+b.img+'-chefes.jpg)','',...head('Chefe','Onde'),...Object.entries(S.giants).map(([k,a])=>line(a[0],boss(k))),'',
  '## Eventos','','Um por vez, a cada 8 minutos, com até 4 de duração.','',...head('Evento','Onde','Prêmio'),...S.events.map(e=>line(e.label[0]+e.label.slice(1).toLowerCase(),e.isles.map(i=>S.islands[i].name).join(' · '),e.prize?e.prize.gold+' ouro, '+e.prize.xp+' XP e uma peça':S.trades.map(a=>a.name+' ('+a.price+' moedas)').join(' · '))),'',
  '## Expedições','',...head('Expedição','Heróis','Ouro','XP','Entrada'),...Object.entries(kinds).filter(([,a])=>a.realm===n).map(([k,a])=>line(a.name,a.min+' a '+a.max,a.gold,a.xp,S.islands[S.gates[k].isle].name)),'',
  '## Missões','',...head('Missão','Objetivo','Ouro','XP'),...S.quests.map(q=>line(q.title,q.text,q.gold,q.xp)),'',
  '## Criar '+(n?'uma região nova':'uma ilha nova'),'',...b.how,'3. Se a criatura for nova, desenhe o corpo em `'+b.art+'` com os três momentos: repouso (`act` 0), preparo (1) e golpe (2).','4. Rode `node '+b.test+'`. Ele acusa lugar isolado, ponto fora da terra e peça sem desenho.','']
 writeFileSync(new URL('../docs/'+b.file+'.md',import.meta.url),out.join('\n'))
}
