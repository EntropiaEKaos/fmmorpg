# As Fronteiras de Éldor: Arquipélago Perdido

A extensão sul do Arquipélago Corsário acrescenta três ilhas navegáveis (15 no total). Não modifica as rotas originais, seus tesouros nem os índices já salvos.

## Viagem

Embarque pelo Porto da Lua ou por Ondália, no nível 15+, e siga o bote já existente da Baía dos Corsários às Ruínas de Atlan. Um novo bote nas Ruínas leva à Ilha da Âncora Verde; outros dois ligam o Atol de Vidro e a Ilha do Farol Partido. Os botes são gratuitos, de ida e volta, e atravessam a água com tempo real de viagem. No mapa, os destinos e naufrágios são marcados.

| Ilha | Grau | Criaturas hostis | Fauna viva |
| --- | --- | --- | --- |
| Ilha da Âncora Verde | 3 | Caranguejo-jade, Marulho do recife | Gaivota-verde, Iguana-esmeralda |
| Atol de Vidro | 4 | Moreia de vidro, Ouriço coralino | Peixe-vidrilho, Polvo-cristal |
| Ilha do Farol Partido | 5 | Vigia do Farol Partido, Enguia do breu | Rato-do-farol, Coruja-neblina |

São seis novos monstros costeiros e seis novas espécies ecológicas. As espécies são anexadas ao fim do bestiário (332 espécies, 152 ecossistemas); índices de descobertas anteriores não mudam. A pixel-art utiliza as famílias de corpos originais com novas paletas. Os destroços estão perto dos cais; a fauna patrulha principalmente o interior das ilhas, sem uma barreira de invulnerabilidade.

## Exploração dos naufrágios

| Naufrágio | Nível | Relíquia | Ouro | XP |
| --- | --- | --- | --- | --- |
| Destroços da Estrela | 15 | Estrela de âmbar | 150 | 340 |
| Casco do Navegante | 18 | Astrolábio de vidro | 220 | 520 |
| Nau da Vigília | 21 | Sino da última vigília | 320 | 780 |

1. Aproxime-se do destroço (42 unidades), pressione **P** ou toque no próprio objeto e escolha **Examinar**.
2. Fora de combate por 6 segundos e desmontado, escolha **Mergulhar**.
3. A lagoa fica azul mais escura, o personagem ganha bolhas e o indicador de ar mostra o limite de 25 segundos. Caminhe até a relíquia (distância até 28 unidades) e pressione **P** ou toque no baú.
4. O tesouro emergirá automaticamente, com aviso e recompensa. A relíquia fica registrada para o personagem. Inês Compasso e o mapa mostram as relíquias encontradas.

Não há perda de XP por falta de ar: sair do alcance da lagoa, ser atingido, montar, cair ou expirar o prazo cancela o mergulho, que pode ser refeito após o combate. O progresso de inspeção permanece. A relíquia só é paga uma vez por herói (no total 690 ouro e 1.640 XP, sem itens negociáveis); ela é individual, não um baú compartilhado entre jogadores. Reiniciar/desconectar cancela apenas o mergulho, nunca as relíquias salvas.

## Verificação

`node arquipelago-perdido.test.mjs`: geometria, três botes e relíquias, níveis, posição, oxigênio, isolamento, combate e recompensa única; sessão real HTTP ao nível 15 com rota, caminhada e reinício. `node isles.test.mjs`, `node wild.test.mjs` e `node habitat.test.mjs` cobrem a estrutura existente.
