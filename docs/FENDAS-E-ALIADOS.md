# Fendas e aliados

Gerado por `bosque/rifts-codice.mjs`. Não edite à mão: mude `bosque/rifts.js` e rode `node rifts-codice.mjs`.

![Entrada, painel de graus e luta](imagens/fendas.jpg)

## Fenda Sem Fundo

Uma caverna curta para 1 a 5 heróis. A entrada fica na Vila Candeia, nas [Profundezas](PROFUNDEZAS.md), a partir do nível 8. São três salas em até 12 minutos: duas levas de criaturas, uma tarefa e um chefe.

- **Resgate:** fique ao lado de três mineiros até soltar as pedras.
- **Núcleos:** quebre três cristais que pulsam.
- Vencer um grau abre o próximo, até o 12. Se alguém do grupo já abriu o grau, todos podem entrar.
- Um grau novo sempre paga inteiro. Na repetição, vale a regra das outras expedições: o primeiro do dia é integral e os seguintes pagam 35%, sem peça.
- Cada vitória conta no [Baú da semana](CADERNO-DO-CACADOR.md).

## Graus

| Grau | Ouro | XP | Mudanças |
| --- | --- | --- | --- |
| 1 | 70 | 210 | — |
| 2 | 106 | 275 | — |
| 3 | 142 | 360 | 1 |
| 4 | 178 | 472 | 1 |
| 5 | 214 | 618 | 1 |
| 6 | 250 | 810 | 2 |
| 7 | 286 | 1061 | 2 |
| 8 | 322 | 1390 | 2 |
| 9 | 358 | 1821 | 3 |
| 10 | 394 | 2386 | 3 |
| 11 | 430 | 3126 | 3 |
| 12 | 466 | 4095 | 3 |

## Mudanças

A combinação troca toda quinta-feira, à 00h UTC.

| Mudança | Efeito |
| --- | --- |
| Eco | Todo golpe do chefe se repete, mais fraco, logo depois. |
| Esporos | Cada criatura vencida deixa uma nuvem que estoura. |
| Fúria | Abaixo de metade da vida, o chefe ataca mais rápido. |

## Lugares

O lugar troca todo dia e é diferente em graus vizinhos.

| Lugar | Criaturas | Chefe | Golpes |
| --- | --- | --- | --- |
| Bolor | Cogumelante e Gosma-esporo | Vovó Micélia | chuva de golpes, anéis, chama reforço |
| Lago Negro | Caranguejo-cego e Peixe-lume andarilho | Leviatã Cego | ondas com brecha, chuva de golpes, investida |
| Teia | Tecelã-pálida e Casulo vivo | Teceloa, a Rainha das Teias | cruz que gira, chama reforço, chuva de golpes |
| Favo | Soldado de quitina e Operária ácida | Rainha Quitina | chama reforço, investida, chuva de golpes |
| Geodo | Golem-geodo e Ametistino | Drusa, o Coração do Geodo | cruz que gira, anéis, chuva de golpes |
| Forja Anã | Sentinela de pedra e Autômato a vapor | Martelo-Mor, o Rei de Pedra | anéis, investida, ondas com brecha |
| Toca | Minhoca-broca e Minhoca-cuspideira | Bocarra, a Minhoca-Mãe | investida, chuva de golpes, anéis |
| Raiz | Magmante e Punho de basalto | Titã da Montanha | anéis, ondas com brecha, cruz que gira |

## Aliados

São personagens do jogo que completam o grupo nas masmorras e raids dos reinos, exceto na Prova da Concórdia. Escolha até dois no painel da entrada. Eles entram enquanto o time tiver menos de 3, contam para o mínimo de heróis e pedem salário na entrada: 20 moedas mais 2 por nível do líder, cada um.

| Aliado | Papel | Classe | Jeito |
| --- | --- | --- | --- |
| Brasa | Escudo | Guardião | Vai na frente e chama a atenção dos inimigos. |
| Irmão Pedro | Escudo | Templário | Reza baixo e segura firme. |
| Nina Seta | Dano | Patrulheiro | Ataca de longe e reclama de perto. |
| Corvo | Dano | Assassino | Fala pouco. Acerta muito. |
| Áurea | Cura | Druida | Cura quem estiver pior no grupo. |
| Mestre Tomo | Cura | Oráculo | Já viu esta caverna em sonho. Trouxe remédio. |

- O **escudo** vai na frente e segura os inimigos. O **dano** ataca de longe ou de perto. A **cura** cuida de quem está pior.
- Eles desviam dos golpes marcados no chão, mas não de todos. Quem cai volta em 15 s.
- Cada vitória juntos aumenta o laço do líder com eles. Com 3, 8, 16, 30, 50 vitórias o laço sobe um ponto, e cada ponto dá +6% de força.
- Eles não resolvem tarefas nem mecânicas de chefe por você, e a expedição acaba se todos os jogadores caírem.
- Cada aliado aumenta a vida dos inimigos em 12%. Um jogador a mais aumenta em 60%.

## Prova da Concórdia

Veja [Expedições cooperativas](EXPEDICOES-COOPERATIVAS.md). Entrada compartilhada com a Fenda em Vila Candeia; apenas 2–3 heróis reais do grupo, sem aliados contratados.

## Para quem mexe no código

- `rifts.js`: números, lugares e aliados. `rift-boss.mjs`: roteiro das salas. `allies.mjs`: comportamento. `rifts-ui.js`: painel e desenho.
- Campos do herói, privados: `riftBest`, `hired` e `bonds`.
- Os aliados vivem só na sala. Eles não entram em `players` e não são salvos.
- As salas dos quatro primeiros reinos mantêm a numeração antiga. As das Profundezas usam uma faixa própria (`rules.realmTools.runRoom`).
