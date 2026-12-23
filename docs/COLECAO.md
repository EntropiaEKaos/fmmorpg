# Agenda e coleção

Gerado por `bosque/trove-codice.mjs`. Não edite à mão: mude `bosque/trove.js` e rode `node trove-codice.mjs`.

![Agenda do dia, álbum de cartas e diário de coleção](imagens/colecao.jpg)

## Agenda

O botão **☰ Agenda** (tecla **\\**) mostra o que acontece agora, o que falta hoje e o que vem logo. Cada linha tem um botão que abre a tela certa ou leva o herói até o lugar. O número no botão conta prêmios prontos para receber.

## Cartas de monstro

Cada uma das 326 espécies da fauna tem uma carta. Elas formam 149 conjuntos, um por região.

- Chance por abate: 1,4%. Raros e elites: 5,6%.
- Com 120 abates da espécie e nenhuma carta, a primeira vem com certeza.
- O baralho aceita 3 cartas diferentes. Duas da mesma região somam mais 1.
- A cada 5 conjuntos completos do mesmo tipo, +1 permanente, até 5.
- Teto de 10 por tipo. Nada disso vale em PvP.
- Troque 4 repetidas por uma que falta em um conjunto já começado, ou venda na loja da praça.

| Hábito da espécie | Efeito por estrela |
| --- | --- |
| Caçador que só aparece em uma hora do dia | +1% de XP dos abates |
| Caçador ou de tocaia | +1% de dano em monstros |
| Territorial | −1% de dano recebido de monstros |
| Bravo | +1% de ouro dos abates |
| Manso | +1% de chance de recurso extra |
| Curioso | +5% de chance de achar cartas e mapas |

Estrelas: 1 para espécies comuns, 2 para caçadoras, de tocaia ou com hora certa, 3 para territoriais e de estação.

## Caça ao tesouro

Uma pista pode cair de um abate (0,7%) ou de uma coleta (0,8%), uma por vez. Ela leva à próxima até o tesouro.

| Grau | Nível | Etapas | Ouro | Geodos | Cartas |
| --- | --- | --- | --- | --- | --- |
| Iniciante | 1 | 2 | 70 | 1 Opaco | 0 |
| Fácil | 10 | 3 | 150 | 1 Claro | 1 |
| Médio | 20 | 3 | 280 | 2 Rubro | 1 |
| Difícil | 35 | 4 | 460 | 2 Âmbar | 1 |
| Elite | 50 | 4 | 720 | 2 Safira | 2 |
| Mestre | 65 | 5 | 1100 | 2 Violeta | 2 |

As etapas podem ser um mapa com direção e distância, letras fora de ordem, um gesto pedido por moradores, um lugar para farejar (quente ou frio) ou uma caçada descrita em charada.

## Diário de coleção

Junta registros que o jogo já guardava. São 1436 no total.

| Página | Total |
| --- | --- |
| Cartas | 326 |
| Conjuntos de cartas | 149 |
| Espécies avistadas | 326 |
| Estudos completos | 326 |
| Essências de chefe | 82 |
| Aparências | 162 |
| Tintas liberadas | 45 |
| Mistérios resolvidos | 6 |
| Vilas que conhecem você | 14 |

| Registros | Prêmio |
| --- | --- |
| 25 | 150 ouro e 2 geodos Opaco |
| 75 | 300 ouro e 2 geodos Claro |
| 150 | 600 ouro e 3 geodos Rubro |
| 300 | 1000 ouro e 3 geodos Âmbar |
| 500 | 1800 ouro e 3 geodos Safira |
| 800 | 3000 ouro e 3 geodos Violeta |
| 1100 | 5000 ouro e 2 geodos Solar |

## Para quem mexe no código

- `trove.js`: regras. `trove.mjs`: servidor. `trove-ui.js`: tela. `agenda.js`: lista do dia. `agenda-ui.js`: janela.
- Sistema novo entra na agenda com `rules.agenda.add((p,estado,agora)=>[itens])`, ganha página com `agendaBooks.push(...)` e entra no diário com `rules.ledger.pages.push(...)`.
- Herói, tudo privado: `cards`, `deck`, `trails`, `ledger`. Pistas abertas ficam em `world.data.trails`, porque a resposta não pode ir para o navegador.
