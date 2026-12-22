// Gera docs/COMPANHEIROS.md. Rode depois de mudar taming.js ou de acrescentar espécies.
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','evolution','taming'])await import('./'+f+'.js')
import {writeFileSync} from 'node:fs'
const T=rules.tame,W=rules.wild,line=(...c)=>'| '+c.join(' | ')+' |',head=(...n)=>[line(...n),line(...n.map(()=>'---'))]
const home=q=>q.home==='sul'?rules.provinces[q.place].name:rules.realms.find(r=>r.key===q.home).name,level=q=>T.level({sea:q.key})
const riders=W.all.filter(q=>T.rideable(q.key)).sort((a,b)=>level(a)-level(b))
const out=['# Companheiros','','Gerado por `bosque/taming-codice.mjs`. Não edite à mão: mude `bosque/taming.js` e rode `node taming-codice.mjs`.','',
 'Todo animal adulto da [fauna viva](BESTIARIO.md) pode ser domado. Chegue perto e use o botão **Domar** ou a tecla vírgula (**,**). Os seus ficam em **Diário (L) → Companheiros**, até '+T.stable+'.','','![Companheiro, montaria e abrigo](imagens/companheiros.jpg)','',
 '## Como domar','','- **Mansos e curiosos:** leve '+T.herbs*3+' ervas e fique parado por 7,5 s. Se você andar ou lutar, ele se assusta.','- **Os outros:** enfraqueça até 35% da vida e aguente 5 s por perto, com ele ainda atacando.','- Cada espécie pede o nível de entrada do lugar onde vive. Filhotes não podem ser domados.','- Depois de domado, outro nasce no lugar em um minuto.','',
 '## Habilidades','','Vêm do comportamento da espécie e melhoram nos níveis 5, 15 e 25 do companheiro. Só mansos e curiosos não lutam. Nada vale no PvP.','',...head('Comportamento','Habilidade','Nível 5','Nível 15','Nível 25'),...Object.entries(T.skills).map(([w,s])=>line(W.ways[w].name,s.name,...s.rank.map(s.text))),'',
 '## Crescer','','O ativo ganha '+T.killXp+' de experiência por abate seu, e qualquer um ganha '+T.feed.xp+' por '+T.feed.herbs+' ervas. O nível máximo é '+T.levels+'. Ele também cresce de tamanho.','',
 '## Raros','','Cerca de 1 em cada '+T.rareEach+' animais nasce raro: outra cor, brilho e 60% mais vida. Domado, continua raro, bate um pouco mais e corre um pouco mais.','',
 '## Montar','','As '+riders.length+' espécies grandes carregam gente a partir do nível '+T.rideLevel+' delas, só ao ar livre e longe do PvP.','',...head('Espécie','Onde vive','Nível do herói'),...riders.map(q=>line(q.name,home(q),level(q))),'',
 '## Para quem mexe no código','','- `taming.js`: regras e textos. `taming.mjs`: servidor. `taming-ui.js`: tela.','- O herói guarda `beasts` (`key`, `lv`, `xp`, `rare`) e `beast` (posição do ativo). Os outros jogadores só recebem `pal` e `palHit`.','- Quem segue é movido pelo navegador. O servidor não guarda a posição do companheiro.','- Espécie nova já nasce domável: o comportamento em `wild.js` decide como.','']
writeFileSync(new URL('../docs/COMPANHEIROS.md',import.meta.url),out.join('\n'))
