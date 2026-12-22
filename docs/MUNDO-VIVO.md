# Mundo vivo

Gerado por `bosque/realmlife-codice.mjs`. Não edite à mão: mude `bosque/realmlife.js` e rode `node realmlife-codice.mjs`.

Tudo aparece no botão **✸ Reino**.

![Neve, torres de vigia, cerco do General e festival](imagens/mundo-vivo.jpg)

## Estações

Cada semana real é uma estação. Ela vira na quinta-feira, à 00h UTC, e muda o chão e o céu do Bosque, das duas primeiras cidades e das Terras do Sul.

| Estação | Coleta | Só aparecem nela | Festival |
| --- | --- | --- | --- |
| ❀ Floração | Ervas rendem 1 a mais. | Cervo-em-flor (Jardim das Cerejeiras), Fada-mariposa (Prado das Borboletas) | Festa das Pétalas |
| ☀ Estio | Pescarias rendem 1 a mais. | Leão-do-estio (Deserto Rubro), Besouro-lanterna (Turfeira dos Salgueiros) | Noite dos Vagalumes |
| ❧ Colheita | Madeira rende 1 a mais. | Porco-abóbora (Vale das Abóboras), Raposa-de-folhas (Vinhedo Antigo) | Feira da Colheita |
| ❄ Geada | Minérios rendem 1 a mais. | Lobo-de-gelo-velho (Lago Congelado), Coelho-das-neves (Campos de Geada) | Vigília da Geada |

### Festival

- A cada 4 abates, coletas ou fabricações você ganha uma **lembrança**, até 120 por semana. Elas não vencem.
- Troque na barraca da Vila do Cedro por tintas, móveis e provisões. Tinta e móvel só estão à venda na própria estação.
- A árvore ao lado é de todos. Com 60 lembranças ela floresce e dá +10% de XP ao reino por 30 minutos.

## Varruk, o General Cinzento

Um inimigo que toma território e lembra de quem o enfrentou.

- **Marcha:** 30 minutos, só com alguém no jogo. Depois ele cerca uma das 14 vilas do sul.
- **Cerco:** 12 minutos. Sem defesa, a vila aguenta perto de 8 minutos. Quando os estoques acabam ou o tempo passa, ela cai e a feira fecha.
- **Vila tomada:** vença o capitão e a guarda ao lado do estandarte para libertar. Prêmio por grau da região: 35 ouro, 110 XP e 8 lembranças no total.
- **Vitória no cerco:** 70 ouro e 220 XP por grau, 15 lembranças, e ele passa 2 horas exilado.
- **Memória:** quem mais o feriu vira o alvo preferido na volta.
- **Aprendizado:** o elemento que mais doeu perde 30% na luta seguinte.
- **Força:** cresce com o número de defensores e em 8% por vila tomada. Ele guarda no máximo 5 vilas.

## Obras do reino

Construções permanentes, feitas por todos. Leve materiais até o canteiro. Quem ajuda ganha XP e o nome na placa.

| Obra | Onde | O que faz | Fase 1 | Fase 2 | Fase 3 |
| --- | --- | --- | --- | --- | --- |
| ⌂ Estalagem dos Três Ventos | Vale das Abóboras (-1100, 1800) | Descanso completo no meio da estrada do sul. | 80 madeira, 40 erva | 20 lingote, 20 pedra lisa, 800 ouro | 12 tinta, 40 essência, 1200 ouro |
| ♜ Torres de Vigia | Vale das Abóboras (-1960, 1740) | O reino vê o General chegar 5 minutos antes, e as vilas resistem 4 minutos a mais. | 100 madeira, 60 minério | 35 lingote, 30 pedra lisa | 60 essência, 2000 ouro |
| ∩ Arcos da Estrada Real | Campos de Centeio (-620, 920) | Três arcos ligados: norte, meio e fim das Terras do Sul. | 120 minério, 60 madeira | 50 pedra lisa, 30 lingote | 100 essência, 20 tinta, 3000 ouro |
| ❀ Jardim das Quatro Estações | Prado das Borboletas (-1080, 2660) | Um jardim com os quatro recursos, que renascem na metade do tempo. | 120 erva, 40 madeira | 30 pedra lisa, 20 tinta | 80 essência, 1600 ouro |

## Para quem mexe no código

- `realmlife.js`: números e textos. `seasons.mjs`, `legion.mjs` e `works.mjs`: servidor. `realmlife-ui.js`: tela.
- Reino: `season`, `legion` e `works`. Herói: `fest`, `legionWins` e `legionNote`, privados.
- Um cerco em curso não é salvo. Se o servidor reinicia, o General recua e volta em 3 minutos.
- Espécie de estação leva o número da estação no fim da linha, em `wild.js`. Fora dela, não entra na Presa do dia.
- Todo dano na legião passa por `legion.strike`.
