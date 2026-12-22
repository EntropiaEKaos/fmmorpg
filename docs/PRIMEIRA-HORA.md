# Primeira hora

Gerado por `bosque/primer-codice.mjs`. Não edite à mão: mude `bosque/primer.js` e rode `node primer-codice.mjs`.

Um herói novo não vê mais todos os botões de uma vez. Maia, a Capitã Lia e Dona Firmina contam uma história curta em 13 passos. Uma trilha de luz mostra o caminho, e as partes da tela aparecem quando fazem sentido.

![Os primeiros passos com Maia](imagens/primeira-hora.jpg)

- Os passos avançam sozinhos. Quem já fez algo passa direto.
- **Já sei jogar** abre tudo na hora. Presentes já conquistados continuam disponíveis.
- Nada é bloqueado: o que está escondido ainda funciona pelo atalho do teclado.
- Heróis criados antes desta versão continuam como estavam.

## Passos

|  | Passo | O que fazer | Presente | Aparece na tela |
| --- | --- | --- | --- | --- |
| 1 | Uma luz na mata | Clique no chão para andar até Maia. | — | — |
| 2 | Mãos firmes | Clique em um limo verde. | — | Mapa |
| 3 | O seu dom | Com um limo por perto, toque na habilidade 2, 3 ou 4. | — | Chat |
| 4 | A mata cuida | Clique em cristais ou ervas. | Maia divide a bolsa com você: 3 minérios, 3 ervas e 2 essências. | Diário |
| 5 | Fogo e paciência | Abra a Oficina (C) e fabrique um lingote ou uma poção. | — | Oficina |
| 6 | Herança de batedora | Receba o presente e equipe a peça no Personagem (B). | Uma arma leve, para a sua mão. | Personagem |
| 7 | Sinais na trilha | Derrote 3 limos verdes e entregue o capítulo a Maia (K). | — | — |
| 8 | O recado | Siga o portão a oeste e chegue à Vila do Cedro. | — | Cidades |
| 9 | A capitã | Fale com Lia e aceite um contrato. | — | Jornada |
| 10 | Quatro patas | Chegue ao nível 3. Depois monte: Shift + R ou Ações → Montaria. | Provisões para a estrada: 5 poções e 60 moedas. | Crônicas, Casa de Leilões |
| 11 | Além do rio | Vá a Espiga Alta e fale com moradores. Corcel: Shift + R ou Ações → Montaria. | — | Guildas, Expedições,  |
| 12 | O que os bichos sabem | Chegue perto de 3 espécies diferentes, sem lutar. | — | Abas avançadas do Diário e da Jornada |
| 13 | Caderno em branco | Abra o Diário (L), aba Caderno, e escolha a presa do dia. | — | — |

## No fim

O herói escolhe por onde começar. A escolha só dá um presente e não fecha os outros caminhos.

| Caminho | Sugestão |
| --- | --- |
| Caçar | Estude espécies, aprenda marcas e dome um companheiro. Tudo no Diário (L). |
| Criar | Escolha um ofício na cidade, venda no leilão e arrume a sua casa. |
| Explorar | Siga as estradas do sul, visite vilas e procure o que ninguém marcou no mapa. |

## Para quem mexe no código

- `primer.js`: passos e regras. `primer.mjs`: servidor. `primer-ui.js`: fala, trilha e botões.
- Campo do herói: `primer` (`n`, `got`, `end`), privado. Só existe em heróis novos.
- `primer.n` é a posição salva: passo novo no meio desloca quem está jogando. Prefira o fim da lista.
- A estrada do sul (`road`) foi traçada para fugir dos bichos fortes. Se mudar criaturas do bosque, confira de novo.
