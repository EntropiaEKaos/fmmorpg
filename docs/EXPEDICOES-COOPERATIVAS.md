# Prova da Concórdia

Expedição cooperativa de dois a três heróis reais, nível 8+, com uma sala privada para o grupo. Entrada na **Fenda Sem Fundo**, em Vila Candeia nas Profundezas. No painel do portal (P ou toque), selecione a aba **Prova cooperativa**. O Mural de Grupos tem anúncio próprio para facilitar recrutamento. O líder inicia com todos os participantes vivos, ativos, fora da fila PvP e a até 95 unidades da entrada. Não precisa vencer graus da Fenda, nem contratar aliados.

## A prova

- **Primeira sala:** derrotar três sentinelas e, depois, quatro reforços.
- **Segunda sala:** uma das duas tarefas em rotação. Selos em sintonia: todos os 2–3 heróis originais precisam ocupar um selo diferente por três segundos, simultaneamente; sair de um selo reinicia o progresso. Núcleos instáveis: destruir três núcleos pulsantes antes de sincronizar os selos. Os círculos dourados indicam o local e verdes indicam ocupação. Os golpes são anunciados no chão.
- **Terceira sala:** um dos oito chefes dos temas da Fenda. Cada chefe reutiliza o repertório próprio de golpes, com um modificador diário: Eco (repete golpes), Esporos (explosão após derrotar criaturas) ou Fúria (boss acelera abaixo de 50% de vida).

Tema e modificador trocam às 00h UTC; tipo da segunda tarefa alterna a cada quatro dias UTC. Duração máxima de 12 minutos. Vida dos inimigos cresce com o tamanho do grupo (+60% por herói adicional). O sistema tolera 15 segundos com apenas um herói ativo, mas exige dois para avançar; sem nenhum ativo, encerra. Em caso de derrota, tempo esgotado, desistência ou reinício do servidor, os heróis voltam à entrada; a prova não continua após reinício.

## Prêmio, segurança e persistência

- Uma entrada por herói a cada cinco minutos, persistente mesmo após desistir/desconectar/reiniciar.
- Na primeira vitória diária (data UTC da vitória), cada participante que ocupou seu selo, esteja vivo e ativo na sala e próximo ao chefe (até 240 unidades) recebe 180 de ouro, 520 XP e uma peça de equipamento seguindo a tabela normal de saque (se a mochila estiver cheia, compensação normal de ouro).
- Repetições no mesmo dia permitem ajudar o grupo e contam vitórias, mas não repetem a recompensa diária nem avançam a contagem do Baú da Semana. Criaturas da prova não concedem espólio, XP, mortes, recursos ou crédito de outras missões por abate. Não há recompensa para espectadores, aliados ou quem saiu da sala.
- Recompensa e marcador de data são escritos juntos no estado do herói. O servidor determina tema, tarefas, avanço, participantes, valores e cooldown; o navegador só solicita entrada e desenha o estado recebido.

## Código e testes

bosque/rifts.js (contratos diários), bosque/coop-boss.mjs (roteiro), bosque/expeditions.mjs (sala, participação e prêmio), bosque/rifts-ui.js (seleção e desenho), bosque/group-board.mjs (recrutamento), bosque/coop-expedition.test.mjs (rotação, cooperação, elegibilidade, isolamento, persistência e rota HTTP).
