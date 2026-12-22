# Disputas

Gerado por `bosque/feud-codice.mjs`. Não edite à mão: mude `bosque/feud.js` e rode `node feud-codice.mjs`.

![Cerco, mapa dos domínios e baú da arena](imagens/disputas.jpg)

## Guerra pelo mapa

- Fica em **Reino → Guerra**. Pede guilda e nível 10.
- São 14 domínios, um por vila. Cada região do sul pertence à vila mais próxima.
- Para atacar, vá até a vila. Domínio livre se ataca a qualquer hora, com 45 s de convocação. Domínio com dono, só das 19h às 22h de Brasília (22h à 1h UTC), com 120 s para a defesa se juntar de onde estiver.
- Até 5 heróis por lado. Recrutas ocupam as vagas. Ninguém perde itens nem ouro.
- Depois da batalha, o domínio fica 20 h em trégua. Uma guilda governa até 5.
- Na virada da semana (quinta, 0h UTC), a guilda com mais graus de domínio leva a coroa ♛ e o mapa recomeça livre.

| Domínio | Região | Grau | Vila em | Ouro por dia | Essências |
| --- | --- | --- | --- | --- | --- |
| Espiga Alta | Campos de Centeio | 2 | -560, 1360 | 50 | 1 |
| Nó-de-Bambu | Floresta de Bambu | 2 | -3560, 1360 | 50 | 1 |
| Vila-Lótus | Lago dos Nenúfares | 2 | -5560, 1360 | 50 | 1 |
| Tambor Velho | Savana das Acácias | 2 | -4560, 2260 | 50 | 1 |
| Concha Rosada | Praia das Conchas | 3 | -1560, 3160 | 65 | 2 |
| Porto Esmeralda | Atol Esmeralda | 3 | -4560, 3160 | 65 | 2 |
| Sete Palmas | Oásis de Safira | 3 | -1560, 4060 | 65 | 2 |
| Lareira do Norte | Taiga Silenciosa | 4 | -1560, 4960 | 80 | 2 |
| Ninho Alto | Picos do Vento | 4 | -6560, 4960 | 80 | 2 |
| Rebite | Ferro-Velho de Vulkar | 4 | -6560, 5860 | 80 | 2 |
| Chapéu-Manso | Reino dos Cogumelos | 5 | -1560, 6760 | 95 | 3 |
| Marca-Página | Biblioteca Perdida | 5 | -560, 7660 | 95 | 3 |
| Açúcar-Cândi | Terra dos Doces | 5 | -6560, 7660 | 95 | 3 |
| Âncora do Céu | Ilhas Flutuantes | 6 | -560, 9460 | 110 | 3 |

O tributo é por membro, uma vez por dia, somando todos os domínios da guilda.

## O cerco

1. Derrube a **torre**, depois o **portão**, depois o **cristal**. O cristal só é ferido com o portão no chão.
2. Fique na **oficina** do meio por 12 s, sem heróis rivais. Ela passa a mandar uma catapulta a cada 38 s. Recrutas não seguram a oficina.
3. Quem cai volta da base em 9 s.
4. São 10 minutos. No fim, quem ataca só vence se tiver mais construções de pé.

A vida das construções acompanha o ataque médio de quem luta, e cresce a partir do nível 25. Golpes de herói valem 60% contra pedra.

| Resultado | Ouro | XP por nível | Marcas |
| --- | --- | --- | --- |
| Vitória | 120 | 20 | 5 |
| Derrota | 40 | 8 | 2 |

Só as 3 primeiras batalhas do dia pagam. Quem lutou pela guilda campeã da semana ganha mais 15 marcas.

| Troca | Marcas |
| --- | --- |
| Tinta Estandarte | 12 |
| Tinta Aço de Cerco | 25 |
| Provisão de campanha · 5 poções e 5 essências | 3 |

## Baú na arena

Surge no centro aos 20 s de partida e volta 35 s depois de aberto. Tecla **P** para abrir. Leva 3 s; nesse tempo você recebe +35% de dano. Andar ou atacar cancela.

| O que sai | Chance | Efeito |
| --- | --- | --- |
| Poção | 40% | Recupera 40% da vida |
| Elixir | 20% | Mana cheia e recargas zeradas |
| Mímico | 40% | Persegue quem abriu por 14 s |

## Bonecos de treino

Na Vila do Cedro. Tecla **P** abre o quadro. O teste soma o dano por 30 s, e o maior golpe da semana entra sozinho. Bonecos não dão XP, ouro, prática nem força interior.

## Para quem mexe no código

- `feud.js`: números. `feud.mjs`: guerra. `yard.mjs`: baú e bonecos. `feud-ui.js`: desenho e páginas.
- O cerco usa a sala da arena com um `match` próprio. As peças do campo são monstros com `fort`, que não dão recompensa. `open` consulta `clans.passes` para muralha e portão.
- `world.data.feud` guarda donos, tréguas e coroa; `world.data.yard`, os quadros. Batalha em andamento fica na memória: se o servidor reinicia, ela some e ninguém perde nada.
- Campos do herói, privados: `warMarks`, `warGot`, `warDay`, `warPaid`. `opening` é público e não vale entre sessões.
