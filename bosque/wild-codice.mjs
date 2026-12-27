// Gera docs/BESTIARIO.md. Rode depois de mudar wild.js.
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild'])await import('./'+f+'.js')
import {writeFileSync} from 'node:fs'
const line=(...cells)=>'| '+cells.join(' | ')+' |',head=(...names)=>[line(...names),line(...names.map(()=>'---'))],W=rules.wild
const hour={n:'Noturno',d:'Diurno'},places=[['sul','Terras do Sul',i=>rules.provinces[i]],...rules.realms.map(R=>[R.key,R.name,i=>R.islands[i]])]
const out=['# Fauna viva','','Gerado por `bosque/wild-codice.mjs`. Não edite à mão: mude `bosque/wild.js` e rode `node wild-codice.mjs`.','',
 W.all.length+' espécies, duas por região selvagem. Todas têm repouso, preparo e golpe desenhados.','','![Espécies da galeria anterior](imagens/fauna-1.jpg)','',
 '## Hábitos','',...head('Hábito','Como vive','Espécies'),...Object.entries(W.ways).map(([k,w])=>line(w.name,w.note,W.all.filter(q=>q.way===k).length)),'',
 'Noturnos dormem de dia e diurnos dormem à noite. Chegar perto demais (58) ou bater acorda. No Submundo não há dia, então ninguém segue horário.','',
 'Mansos, curiosos e bravos têm filhotes. Presa abatida por um caçador não rende prêmio a ninguém e renasce depois de 45 s.','',
 'A tabela atualizada inclui seis espécies novas nas ilhas do sul do Arquipélago Corsário; as imagens são galerias ilustrativas anteriores à expansão.','','## Bestiário','','Diário (**L**) → **Fauna viva**. Chegar perto (140) de um bicho visível registra a espécie e rende XP uma vez. Não é preciso lutar.','',
 ...places.flatMap(([key,name,zone])=>['## '+name,'',...head('Espécie','Região','Hábito','Horário'),...W.all.filter(q=>q.home===key).map(q=>line(q.name,zone(q.place).name,W.ways[q.way].name,hour[q.hour]||'Qualquer')),'']),
 '![Mais espécies da galeria anterior](imagens/fauna-2.jpg)','','## Criar uma espécie','','1. Acrescente uma linha **no fim** da lista `later` em `wild.js`: `jade:2;Nome,corpo peça peça,#cor,#detalhe,hábito`. A posição é o que fica salvo no bestiário dos heróis, então não insira linhas nas tabelas antigas.','2. O corpo e as peças vêm de `wild-art.js`. Corpos: '+[...new Set(W.all.map(q=>q.spec.split(' ')[0]))].sort().map(k=>'`'+k+'`').join(', ')+'.','3. Rode `node wild.test.mjs`, que aponta peça sem desenho, nome repetido e região sem espaço. Ajuste nele a contagem de espécies. Depois rode `node wild-codice.mjs`.','']
writeFileSync(new URL('../docs/BESTIARIO.md',import.meta.url),out.join('\n'))
