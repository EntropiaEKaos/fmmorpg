# Povos

Gerado por `bosque/folk-codice.mjs`. Não edite à mão: mude `bosque/folk.js` e rode `node folk-codice.mjs`.

![Loja na praça, mantos e duelo com o mestre](imagens/povos.jpg)

## As duas casas

Ficam em **Reino → Casas**, a partir do nível 8. Trocar de casa pede 30 dias, e os pontos da semana não vão junto.

- ⚒ **Casa da Têmpera**: “O que quebra, a gente conserta. O que não quebra, a gente melhora.”
- ❀ **Casa do Luar**: “A noite ensina quem sabe ouvir.”

| O que rende pontos | Pontos |
| --- | --- |
| Abate comum | 1 |
| Elite | 4 |
| Colosso ou chefe | 15 |
| Entregar 1 minério, em uma cidade | 1 |
| Entregar 1 erva, em uma cidade | 1 |
| Entregar 1 madeira, em uma cidade | 1 |
| Entregar 1 peixe, em uma cidade | 1 |
| Entregar 1 lingote, em uma cidade | 4 |
| Entregar 1 tinta, em uma cidade | 4 |

- As entregas valem até 200 pontos por dia.
- **Placar justo**: cada herói conta até 2000 pontos; os cinco primeiros têm peso igual e os seguintes têm peso progressivamente menor. Nenhum participante derruba a pontuação de sua casa.
- Na virada da semana, quem fez 100 pontos ganha selos: 12 na casa vencedora, 5 na outra.
- A casa vencedora ganha +5% de ouro dos abates na semana seguinte.

| Troca | Selos | Quem pode |
| --- | --- | --- |
| Tinta Cobre da Têmpera | 15 | Casa da Têmpera |
| Tinta Véu do Luar | 15 | Casa do Luar |
| 4 geodos Rubro | 4 | Todos |
| 3 geodos Safira | 8 | Todos |

## Prova de classe

Fica em **Jornada → Prova**. Há três graus, nos níveis 20, 40 e 60. Em cada um você faz as tarefas, chama o mestre e luta sozinho contra ele por até 2 minutos. Perder não custa nada: espere 45 s e tente de novo.

| Classe | Mestre | Tarefa da função | Veterano | Mestre | Lenda |
| --- | --- | --- | --- | --- | --- |
| Guardião | Brás do Portão | Vença monstros com menos da metade da vida | 15 | 30 | 50 |
| Arcanista | Ísis Centelha | Vença 3 monstros em 6 segundos | 8 | 16 | 28 |
| Patrulheiro | Ayla Mil-Setas | Vença monstros a mais de 90 passos | 20 | 40 | 70 |
| Assassino | Nuno Sem-Rosto | Vença monstros sem levar golpe por 6 segundos | 20 | 40 | 70 |
| Templário | Frei Damião | Use sua cura logo depois de levar um golpe | 10 | 20 | 35 |
| Ocultista | Velha Morgana | Vença 3 monstros em 6 segundos | 8 | 16 | 28 |
| Necromante | Dona Cova | Vença 3 monstros em 6 segundos | 8 | 16 | 28 |
| Tempestário | Rosa Trovão | Vença 3 monstros em 6 segundos | 8 | 16 | 28 |
| Druida | Mãe Jurema | Use sua cura logo depois de levar um golpe | 10 | 20 | 35 |
| Berserker | Olaf Quebra-Osso | Vença monstros com menos da metade da vida | 15 | 30 | 50 |
| Artífice | Mestre Tobias | Vença monstros a mais de 90 passos | 20 | 40 | 70 |
| Oráculo | Clara dos Véus | Use sua cura logo depois de levar um golpe | 10 | 20 | 35 |

Além disso, vença 5, 10 e 18 elites ou chefes. A contagem começa quando você alcança o nível.

O prêmio é o título, o manto da classe, +2% de dano em monstros por grau e geodos: 3 Âmbar, 3 Violeta, 2 Estelar. O manto pode ser guardado.

## Loja na praça

Em **Bolsa ou Equipamento → Minha loja**, dentro da Vila do Cedro, do Porto da Lua ou de uma capital.

1. Escreva a placa e ponha até 8 itens: peças que você não está usando, materiais ou geodos.
2. Dê o preço de cada um. Não há taxa.
3. Fique ali. Quem passar aperta **P** ou toca em você para comprar.

Nada sai da sua bolsa antes da venda, e cada compra confere tudo de novo. Andar, lutar ou sair fecha a loja. Para vender desconectado, use a Casa de Leilões.

## Para quem mexe no código

- `folk.js`: números. `folk.mjs`: casas e prova. `stands.mjs`: loja. `folk-ui.js`: desenho e páginas.
- `world.data.folk` guarda pontos, casa vencedora e selos a receber. Duelos e lojas abertas ficam na memória.
- Herói, público: `kin`, `grade`, `cloakOff`, `stand`. Privado: `folk`, `folkSeals`, `folkGot`, `folkDay`, `gradeTask`, `duelAt`.
- `stands.mjs` move item e ouro no mesmo passo e grava os dois heróis juntos.
