# Coliseu de Bellara e relógio dos chefes

Gerado por `bosque/bellara-codice.mjs`. Não edite à mão: mude `bosque/bellara.js` e rode `node bellara-codice.mjs`.

![Coliseu, chefe do relógio e calendário](imagens/coliseu.jpg)

## Coliseu de Bellara

Fica em **Reino → Coliseu** e pede nível 10. Há uma partida por hora, aos 15 minutos. As inscrições abrem 5 minutos antes, de qualquer lugar seguro. Quando acaba, você volta para onde estava.

1. São quatro salas de até 4 heróis. Quem está em grupo fica junto; quem veio só é reunido com outros. Equipes do reino ocupam as salas vazias.
2. **Etapa 1**: três rodadas de 45 s. As duas salas com mais pontos ficam.
3. **Etapa 2**: mais três rodadas, com criaturas mais fortes. Uma sala fica.
4. **Final**: duas rodadas para fechar o placar.

Ninguém fere ninguém. Quem cai volta na rodada seguinte, e se todos caem a rodada daquela sala acaba. A vida das criaturas acompanha o ataque e o tamanho da sala, então equipe pequena também disputa.

| Criatura | Pontos |
| --- | --- |
| Leve | 10 |
| Média | 15 |
| Pesada | 25 |
| Campeão da rodada, aos 22 s | 150 |

Cada morte até 3,5 s depois da anterior soma 5% aos pontos, até o dobro.

| Saiu em | Ouro | XP por nível | Louros |
| --- | --- | --- | --- |
| Etapa 1 | 50 | 8 | 1 |
| Etapa 2 | 110 | 18 | 3 |
| Final | 220 | 32 | 6 |

Só as 4 primeiras partidas do dia pagam.

| Troca | Louros |
| --- | --- |
| Tinta Areia do Coliseu | 10 |
| Tinta Louro | 25 |
| 3 geodos Violeta | 5 |
| 2 geodos Solar | 12 |
| 1 geodo Estelar | 20 |

**Coroa da semana.** A equipe do melhor placar ganha 10 louros por herói. A melhor guilda com ao menos 2 membros na sala leva a coroa ◈, e o líder escolhe as criaturas das três etapas entre: Colmeia, Recife, Deserto Rubro, Geada, Rio de Lava, Cogumelos, Tabuleiro, Mar de Tinta.

## Relógio dos chefes

Fica em **Reino → Chefes**. Um chefe chega a cada 30 minutos, na hora cheia e na meia, e fica 15 minutos. O chat avisa 5 minutos antes, e o mapa mostra ☠. Cada chefe volta a cada 4 horas.

| Chefe | Região | Perto de | Nível sugerido | Ouro | Geodos |
| --- | --- | --- | --- | --- | --- |
| Zanguruna, a Rainha Errante | Colinas do Chá | -2628, 1536 | 10+ | 140 | Rubro e Âmbar |
| Moedor de Trilhas | Floresta de Raízes | -6390, 2136 | 15+ | 140 | Rubro e Âmbar |
| Nhá Tinta | Recife Exposto | -619, 3338 | 22+ | 180 | Âmbar e Safira |
| Goela das Areias | Deserto Rubro | -544, 4244 | 28+ | 180 | Âmbar e Safira |
| Cinzalva | Geleira Azul | -2554, 4776 | 36+ | 220 | Safira e Violeta |
| Dom Ferrugem | Planície de Obsidiana | -2510, 5680 | 42+ | 220 | Safira e Violeta |
| O Vigia sem Pálpebra | Abismo dos Olhos | -4632, 6935 | 50+ | 260 | Violeta e Solar |
| A Juíza Ossária | Vale dos Ossos Reais | -4786, 8527 | 60+ | 300 | Solar e Estelar |

- Cada herói que entra na luta aumenta a vida do chefe em 60%, até 12 heróis.
- Ganha quem causou ao menos 1% da vida do chefe e ainda está por perto. O maior dano leva um geodo a mais.
- Esses chefes não ensinam golpes: isso continua com os colossos e chefes de reino.

## Para quem mexe no código

- `bellara.js`: números. `bellara.mjs`: coliseu. `hourly.mjs`: chefes. `bellara-ui.js`: desenho e páginas.
- O coliseu usa a sala da arena com um `match` por sala. Partida em andamento fica na memória: se o servidor reinicia, ela some sem perda.
- `world.data.bella` guarda placar, coroa e criaturas; `world.data.hourly`, a última janela e quem venceu cada chefe.
- `B.par` é a pontuação que uma equipe do reino mira por rodada. Se os jogadores passarem fácil, suba esse número.
- Herói, tudo privado: `laurels`, `bellaGot`, `bellaDay`, `bellaBest`, `bossWins`.
