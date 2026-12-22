# Ofícios e mistérios

Gerado por `bosque/masters-codice.mjs`. Não edite à mão: mude `bosque/masters.js` ou `riddles.js` e rode `node masters-codice.mjs`.

![Ofício, Praça e algo estranho no sul](imagens/oficios.jpg)

## Ofícios de mestre

Em **✸ Reino → Ofícios**. Cada herói tem um ofício por vez. Mudar custa 100 moedas, e o que você aprendeu em cada um fica guardado. Nenhum ofício faz uma obra-prima só com o que produz.

| Ofício | Parte que só ele faz | Materiais |
| --- | --- | --- |
| ➶ Caçador | Couro curtido | 3 Pele, 1 Erva |
| ⚒ Ferreiro | Liga temperada | 2 Lingote, 1 Essência |
| ⚗ Alquimista | Óleo de essência | 5 Erva, 1 Essência |
| ⌇ Marceneiro | Viga entalhada | 5 Madeira, 1 Pedra lisa |
| ✂ Tecelão | Fio tingido | 4 Erva, 1 Tinta |
| ◈ Joalheiro | Pedra lapidada | 2 Pedra lisa, 1 Essência |

A pele vem dos animais da [fauna viva](BESTIARIO.md), e só o Caçador sabe tirar.

### Obras-primas

A peça sai com o nome de quem fez. Você pode fazer direto para um colega do grupo que esteja por perto.

| Obra | Ofício | Partes |
| --- | --- | --- |
| Luvas de rastreio | Caçador | 2 Couro curtido, 1 Fio tingido, 1 Óleo de essência |
| Botas de trilha | Caçador | 2 Couro curtido, 1 Liga temperada, 1 Óleo de essência |
| Espada | Ferreiro | 3 Liga temperada, 1 Couro curtido, 1 Pedra lapidada |
| Machado | Ferreiro | 3 Liga temperada, 1 Couro curtido, 1 Viga entalhada |
| 3 elixires dourados | Alquimista | 2 Óleo de essência, 1 Pedra lapidada, 1 Fio tingido |
| Arco | Marceneiro | 3 Viga entalhada, 1 Fio tingido, 1 Couro curtido |
| Cajado | Marceneiro | 3 Viga entalhada, 1 Pedra lapidada, 1 Óleo de essência |
| Capuz forrado | Tecelão | 2 Fio tingido, 1 Couro curtido, 1 Liga temperada |
| Gibão reforçado | Tecelão | 3 Fio tingido, 1 Liga temperada, 1 Viga entalhada |
| Anel lapidado | Joalheiro | 3 Pedra lapidada, 1 Liga temperada, 1 Óleo de essência |

| Grau | Experiência | Qualidade |
| --- | --- | --- |
| Aprendiz | 0 | Raro +1 |
| Artesão | 40 | Épico +2 |
| Oficial | 130 | Épico +3 |
| Mestre | 320 | Lendário +4 |
| Grão-mestre | 700 | Mítico +5 |

Cada parte rende 4 de experiência, e cada obra 25. O elixir dourado enche vida e mana, uma vez por minuto, fora do PvP.

### Praça dos Ofícios

- Venda partes, elixires e peças assinadas por 3 dias. Cada herói tem até 8 anúncios.
- O vendedor recebe mesmo fora do jogo. O que não couber na mochila espera na Praça.
- Vender uma peça sua ou fazer para um colega dá **fama**. Os dez nomes mais conhecidos aparecem no painel.
- Dona Cota vende até 6 partes por dia, a 90 moedas, e compra a 25. Serve para quem joga sozinho não ficar travado.

## Mistérios

Há 6 coisas nas Terras do Sul que ninguém explica. Elas não aparecem no mapa e nenhuma missão fala delas.

- Olhe em volta, leia o que está gravado, converse com outros jogadores.
- O livro em **✸ Reino → Enigmas** mostra quantos já foram resolvidos, por quem primeiro, e um rumor por semana.
- Cada um rende 350 ouro e 900 XP. Três liberam uma tinta; os seis, um móvel.
- **As respostas são diferentes em cada reino.** Elas nascem de um sorteio na primeira vez que o servidor liga.

## Para quem mexe no código

- Ofícios: `masters.js`, `masters.mjs` e `masters-ui.js`. Herói: `master` e `masterNote`, privados. Reino: `plaza` e `masters`.
- O que está à venda fica guardado em `world.data.plaza`. Compra, retirada e vencimento passam por `due`, para nada sumir com a mochila cheia.
- Mistérios: `riddles.js` só tem nomes. A lógica está em `riddles.mjs`, que não é servido ao navegador.
- A semente fica em `world.data.riddles.seed`. **Não registre a semente nem respostas em issue, PR ou captura.**
- Mudar regiões, vilas ou obras pode deslocar os mistérios de reinos que já existem.
