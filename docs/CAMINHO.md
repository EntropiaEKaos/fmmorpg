# Caminho: segunda classe e padrinho

Gerado por `bosque/calling-codice.mjs`. Não edite à mão: mude `bosque/calling.js` e rode `node calling-codice.mjs`.

Tudo fica em **Agenda → Caminho**.

![Escolha da segunda classe, as duas classes do herói e a página do padrinho](imagens/caminho.jpg)

## Segunda classe

- Abre no nível 30 e custa 800 de ouro. A escolha não muda depois.
- Começa no nível 10. A classe que estiver 5 níveis ou mais atrás ganha +50% de XP.
- A troca é feita em cidade, vila ou em casa, 8 segundos depois do último combate, com 5 minutos entre uma e outra. A tela recarrega para montar a barra da nova classe.
- A troca não cura e não zera recargas.

| De cada classe | Do herói |
| --- | --- |
| Nível, XP, talentos, atributos, especialização, técnica, evolução, prova de classe, grimório e peças vestidas | Ouro, bolsa, casa, ofício, coleção, missões, títulos, treino de armas, companheiros e guilda |

## Padrinho

- Padrinho: nível 40 ou mais, até 3 aprendizes. Aprendiz: nível 20 ou menos, uma vez por herói. Vale o nível da classe mais alta.
- O aprendiz ganha +20% de XP até o nível 30, e +10% a mais com o padrinho a até 900 passos.
- Os dois ficam perto um do outro, um pede e o outro aceita. Contas iguais não formam par.
- Se o padrinho não estiver no jogo, o presente espera por ele.

| Nível do aprendiz | Padrinho ganha | Aprendiz ganha |
| --- | --- | --- |
| 10 | 100 ouro e 1 Claro | 60 ouro e 2 Opaco |
| 15 | 160 ouro e 1 Rubro | 90 ouro e 1 Claro |
| 20 | 240 ouro e 1 Âmbar | 130 ouro e 2 Claro |
| 25 | 340 ouro e 1 Safira | 180 ouro e 1 Rubro |
| 30 | 600 ouro e 2 Violeta | 300 ouro e 2 Âmbar |

Títulos: Amigo dos novatos (0), Padrinho (1), Mestre-escola (3), Guia do Reino (10).

## Para quem mexe no código

- `calling.js`: regras. `calling.mjs`: servidor. `calling-ui.js`: tela.
- **Campo novo que pertence à classe precisa entrar em `rules.second.fields`.** Sem isso, ele passa de uma classe para a outra.
- Herói, tudo privado: `classes` (a classe guardada), `jobAt`, `tutor`, `taught`, `tutored`.
- `world.data.tutors` guarda os pares e os presentes a entregar.
