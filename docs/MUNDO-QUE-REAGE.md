# Mundo que reage

Gerado por `bosque/nature-codice.mjs`. Não edite à mão: mude `bosque/nature.js` e rode `node nature-codice.mjs`.

Cada uma das 138 regiões da [fauna viva](BESTIARIO.md) tem uma população de 0 a 100, dividida por todos os jogadores. O estado aparece no topo da tela, no mapa e em **Diário (L) → Fauna viva**.

![Ataque à vila, fartura, colapso e feira fechada](imagens/mundo-reage.jpg)

## O que muda a população

- Abater uma presa (mansos, curiosos e bravos) tira 1. Um filhote tira 2.
- Abater um predador ou criatura nativa devolve 1.
- Domar não muda nada, nem a caça entre os próprios animais.
- Sem ninguém mexer, a região volta 1 ponto por minuto em direção a 80.

## Estados

| População | Estado | O que acontece |
| --- | --- | --- |
| 0 a 19 | Em colapso | As presas sumiram daqui. Só voltam quando a região descansar. |
| 20 a 49 | Escassa | As presas demoram o dobro para voltar e os caçadores, com fome, atacam de mais longe. |
| 50 a 89 | Equilibrada | Caça e caçadores em equilíbrio. |
| 90 a 100 | Farta | Bandos seguros. Continue contendo os predadores e um animal raro aparece. |

Quem entrou em colapso só sai ao chegar a 30.

## Ataque à vila

Se a região em colapso tem vila, um bando faminto avança sobre ela.

- São 5 predadores, mais 2 por herói extra na região, até 13. Metade vem na hora e metade 45 s depois.
- Eles comem os estoques. A defesa dura até 4 minutos.
- **Defendeu:** a população sobe 40. Quem abateu pelo menos um predador do bando ganha 40 de ouro e 60 de XP por grau da região, e 4 ervas.
- **Estoques zerados:** a feira da vila fecha por 10 minutos.
- A mesma vila só é atacada de novo depois de 30 minutos.

Vilas que podem ser atacadas: Espiga Alta (Campos de Centeio), Nó-de-Bambu (Floresta de Bambu), Vila-Lótus (Lago dos Nenúfares), Tambor Velho (Savana das Acácias), Concha Rosada (Praia das Conchas), Porto Esmeralda (Atol Esmeralda), Sete Palmas (Oásis de Safira), Lareira do Norte (Taiga Silenciosa), Ninho Alto (Picos do Vento), Rebite (Ferro-Velho de Vulkar), Chapéu-Manso (Reino dos Cogumelos), Marca-Página (Biblioteca Perdida), Açúcar-Cândi (Terra dos Doces), Âncora do Céu (Ilhas Flutuantes).

## Animal raro

Quando a população chega a 100, um animal raro aparece na região. Acontece no máximo uma vez a cada 20 minutos por região. Ele pode ser [domado](COMPANHEIROS.md) ou abatido: rende 4 vezes o XP e 6 vezes o ouro de um comum.

## Para quem mexe no código

- `nature.js`: números e textos. `nature.mjs`: servidor. `nature-ui.js`: tela.
- O estado fica no registro do reino (`world.data.fauna`), só para regiões fora do normal. Banco antigo começa com tudo em 80.
- Um ataque em curso não é salvo: se o servidor reiniciar, ele termina sem prêmio e sem perda.
- `wild.mjs` lê `g.scarce` (0, 1 ou 2) para decidir a volta das presas e a fome dos caçadores.
