# Voo e Torre Sem Topo

Gerado por `bosque/sky-codice.mjs`. Não edite à mão: mude `bosque/wings.js` ou `bosque/tower-boss.mjs` e rode `node sky-codice.mjs`.

![Voo sobre a serra, ilhas e Torre Sem Topo](imagens/ceu.jpg)

## Voar

No nível 20, suba pela coluna de vento em Campos de Centeio (-400, 960). O planador vem na chegada. **Shift + Espaço** ou o botão **Voar** decola e pousa.

- O fôlego cheio dura o tempo da tabela e volta em 9 s no chão. Sem fôlego, você plana até o chão mais perto.
- **Mundo aberto:** rios e serras não seguram quem voa. Quem está no ar não ataca nem é atacado. Clicar em um bicho ou recurso faz você ir até lá e pousar. Depois de uma briga, espere 5 s para decolar. Áreas PvP são fechadas ao voo.
- **Céu de Éldor:** há luta no ar, só entre quem voa. Cada golpe certeiro devolve fôlego. Pousar no vazio custa 18% da vida, e nunca mata.
- **Aros dourados** enchem o fôlego e dão um empurrão.
- Pouse antes de conversar, recolher estrelas, embarcar nas baleias-nuvem ou entrar na torre. Curas e proteção de aliados respeitam a camada.

## Asas

| Asa | Velocidade | Tempo no ar | Vantagem | Como conseguir |
| --- | --- | --- | --- | --- |
| Planador de pano | 7,2 | 12 s | Leve e honesto. | Alísia dá o seu na chegada ao Porto das Nuvens. |
| Vela corsária | 8,4 | 11 s | A mais rápida entre as primeiras. | Entregar 3 missões de Arquipélago Corsário |
| Asas de grou | 7,4 | 18 s | A que fica mais tempo no ar. | Entregar 3 missões de Império de Jade |
| Asa de pterossauro | 8,8 | 12 s | Rápida e pesada. | Entregar 3 missões de Terra Partida |
| Manto de corvo | 7,8 | 14 s | Decola até no meio de uma briga. | Entregar 3 missões de Submundo |
| Casco de besouro | 7,4 | 14 s | −20% de dano recebido no ar. | Entregar 3 missões de Profundezas |
| Asas de Éldor | 9 | 18 s | Tecidas com o Primeiro Vento. | Entregar 6 missões de Céu de Éldor |
| Plumas da Roca | 8,2 | 15 s | O fôlego volta duas vezes mais rápido no chão. | Visitar os 10 ninhos das serras |

O Corcel anda a 6. Escolha a asa em **Jornada (I) → Asas**.

## Ninhos das serras

Passe voando por cima do pico. Cada ninho dá 90 ouro e 350 XP, uma vez.

| Serra | Posição |
| --- | --- |
| Serra do Chá | -3320, 1810 |
| Serra dos Menires | -5040, 1730 |
| Serra Rubra | -2360, 3650 |
| Serra do Vento | -6120, 4430 |
| Serra do Gelo Azul | -3120, 5330 |
| Serra de Fogo | -1360, 6250 |
| Serra dos Olhos | -5120, 7230 |
| Serra de Ametista | -3240, 7250 |
| Serra dos Ossos | -5120, 8930 |
| Serra do Céu Partido | -2280, 9070 |

## Torre Sem Topo

No Porto das Nuvens, para um herói, a partir do nível 20. Sem aliados. Cada andar tem até 4 minutos, é pago e salvo na hora. Você recomeça depois do último guardião vencido. A torre troca toda quinta-feira, à 00h UTC, e é igual para todos.

| Andar | Tarefa |
| --- | --- |
| A cada cinco | Guardião |
| Os outros, em rodízio | Vencer todas as criaturas |
| Os outros, em rodízio | Encostar em três lanternas enquanto a névoa persegue você |
| Os outros, em rodízio | Quebrar três cristais que pulsam |
| Os outros, em rodízio | Aguentar 22 s de ventania até o sino |

| Andar | Vida da criatura | Vida do guardião | Ouro | XP |
| --- | --- | --- | --- | --- |
| 1 | 190 | — | 31 | 124 |
| 5 | 294 | 5255 | 55 | 260 |
| 10 | 506 | 9056 | 85 | 430 |
| 20 | 1503 | 26897 | 145 | 770 |
| 30 | 4464 | 79882 | 205 | 1110 |
| 40 | 13258 | 237246 | 265 | 1450 |

Andar já vencido antes paga 20%. Cada guardião novo dá uma peça e pode ensinar um [golpe](GOLPES-DE-CHEFE.md). O painel da porta mostra os dez primeiros da semana, o pódio da anterior e o recorde do reino. Cair no mesmo instante em que o sino toca não conta como vitória.

## Para quem mexe no código

- Campos do herói: `wings` {use, air, nests} e `tower` {best} são privados. `aloft` e `gustAt` são públicos.
- `rules.wings.reach(p,a)` diz se dois lados estão na mesma camada. Toda escolha de alvo e todo golpe passam por ela.
- O ranking fica em `world.data.tower`: semana atual, pódio anterior e recorde.
