// Gera docs/ARQUIPELAGO.md. Rode depois de mudar ilhas, criaturas, navios, missões ou expedições.
for(const f of ['rules','awakening','rites','attributes','lands','isles'])await import('./'+f+'.js')
import {writeFileSync} from 'node:fs'
const {kinds}=await import('./expeditions.mjs')
const S=rules.isles,line=(...cells)=>'| '+cells.join(' | ')+' |',head=(...names)=>[line(...names),line(...names.map(()=>'---'))]
const links=z=>[...S.ferries.filter(f=>f.a===z.i||f.b===z.i).map(f=>S.islands[f.a===z.i?f.b:f.a].name+' (bote)'),...[[1,2],[2,3],[4,5],[5,9],[6,7]].filter(b=>b.includes(z.i)).map(b=>S.islands[b[0]===z.i?b[1]:b[0]].name+' (a pé)')].join(' · ')
const home=key=>S.islands.filter(z=>z.fauna.includes(key)).map(z=>z.name).join(' · ')||{invasor:'Evento Abordagem',mareante:'Evento Maré viva',tentaculo:'Rei dos Mares, fase 2'}[key]
const boss=key=>S.islands.find(z=>z.colossus===key)?.name||{cobre:'Evento Abordagem',rei:'Raid Trono de Sal'}[key]||'Galeão Fantasma'
const out=['# Arquipélago Corsário','','Gerado por `bosque/isles-codice.mjs`. Não edite à mão: mude `bosque/isles.js` e rode `node isles-codice.mjs`.','','![Carta náutica](imagens/ilhas-mapa.jpg)','',
 '## Navios','',...head('Navio','Porto','Passagem','Capitania'),...S.ships.map(s=>line(s.name,s.port,s.price+' moedas',s.captain)),'','A travessia dura '+S.crossing/1000+' s e pede nível '+S.level+'.','',
 '## Ilhas','',...head('Ilha','Grau','Elemento','Criaturas','Colosso','Ligações'),...S.islands.map(z=>line(z.name,z.i?z.tier:'—',rules.elementNames[z.element],z.fauna.map(k=>S.creatures[k][0]).join(' · ')||'Porto seguro',z.colossus?S.giants[z.colossus][0]:'—',links(z))),'',
 '## Criaturas','','![As 25 criaturas](imagens/ilhas-criaturas.jpg)','','Repouso, preparo e golpe de cada uma.','',...head('Criatura','Onde','Golpe'),...Object.entries(S.creatures).map(([k,a])=>line(a[0],home(k),a[4]>100?'À distância':'De perto')),'',
 '## Chefes','','![Os 9 chefes](imagens/ilhas-chefes.jpg)','',...head('Chefe','Onde'),...Object.entries(S.giants).map(([k,a])=>line(a[0],boss(k))),'',
 '## Expedições','',...head('Expedição','Heróis','Ouro','XP','Entrada'),...Object.entries(kinds).map(([k,a])=>line(k==='trono'?'Trono de Sal · '+a.name:a.name,a.min+' a '+a.max,a.gold,a.xp,S.islands[S.gates[k].isle].name)),'',
 '## Missões','',...head('Missão','Objetivo','Ouro','XP'),...S.quests.map(q=>line(q.title,q.text,q.gold,q.xp)),'',
 '## Criar uma ilha nova','','1. Acrescente uma linha **no fim** da tabela `islands` em `isles.js`. O índice identifica criaturas, botes e tesouros.','2. Ligue a ilha com uma linha em `ferries` ou `bars`.','3. Se a criatura for nova, desenhe o corpo em `isles-art.js` com os três momentos: repouso (`act` 0), preparo (1) e golpe (2).','4. Rode `node isles.test.mjs`. Ele acusa ilha isolada, ponto no mar e peça sem desenho.','']
writeFileSync(new URL('../docs/ARQUIPELAGO.md',import.meta.url),out.join('\n'))
