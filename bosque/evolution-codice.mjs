// Gera docs/EVOLUCAO.md. Rode depois de mudar evolution.js.
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','evolution'])await import('./'+f+'.js')
const {kinds}=await import('./expeditions.mjs')
import {writeFileSync} from 'node:fs'
const E=rules.evolution,line=(...c)=>'| '+c.join(' | ')+' |',head=(...n)=>[line(...n),line(...n.map(()=>'---'))]
const out=['# Evolução do herói','','Gerado por `bosque/evolution-codice.mjs`. Não edite à mão: mude `bosque/evolution.js` e rode `node evolution-codice.mjs`.','',
 'Fica em **Jornada (I) → Evolução**. Nada daqui vale contra outros heróis nem dentro de área PvP (fronteira, Caldeira, arena e guerra).','','![Painel e Maré Cheia](imagens/evolucao.jpg)','',
 '## Marcos','','Uma escolha em cada nível. O efeito é igual para todas as classes; o nome muda.','',...head('Nível','Esquerda','Direita'),...E.marks.map(m=>line(m.level+' · '+m.title,...m.options.map(o=>o.text))),'',
 '## Nomes por classe','',...head('Classe',...E.marks.map(m=>'Nível '+m.level)),...E.names.map((l,j)=>line(rules.classes[j][0],...l.map(a=>a.join(' ou ')))),'',
 '## Poderes dos reinos','','Um por vez, na tecla ponto (**.**) ou no botão. Recarga de '+E.cooldown/1000+' s.','',...head('Poder','Vença','Efeito'),...E.powers.map(q=>line(q.name,kinds[q.boss].name,q.text)),'',
 '## Ascensão','','Cada nível acima do 60 dá um ponto, até '+E.cap*E.stars.length+'. Cada estrela aceita '+E.cap+'. Heróis acima do 60 têm ✹ no nome.','',...head('Estrela','Efeito'),...E.stars.map(s=>line(s.name,s.text)),'',
 '## Refazer','','Refazer tudo custa '+E.resetCost+' moedas por escolha ou ponto usado, fora de combate.','',
 '## Para quem mexe no código','','- `evolution.js`: regras e textos. `evolution.mjs`: efeitos no servidor. `evolution-ui.js`: painel, botão e desenho.','- Todo dano de monstro passa por `shelter`, chamado em `wardDamage`. Todo dano em monstro passa por `strikeBonus`, em `act`.','- Campos do herói: `evolve` (escolhas), `stars`, `power`, `powerAt`, `breathAt`, `undyingAt`. A posição em `evolve` é o marco: não reordene `marks` nem as duas opções.','']
writeFileSync(new URL('../docs/EVOLUCAO.md',import.meta.url),out.join('\n'))
