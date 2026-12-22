# Evolução do herói

Gerado por `bosque/evolution-codice.mjs`. Não edite à mão: mude `bosque/evolution.js` e rode `node evolution-codice.mjs`.

Fica em **Jornada (I) → Evolução**. Nada daqui vale contra outros heróis nem dentro de área PvP (fronteira, Caldeira, arena e guerra).

![Painel e Maré Cheia](imagens/evolucao.jpg)

## Marcos

Uma escolha em cada nível. O efeito é igual para todas as classes; o nome muda.

| Nível | Esquerda | Direita |
| --- | --- | --- |
| 20 · Fundamento | −8% de dano recebido de monstros. | +6% de dano em monstros. |
| 30 · Técnica | A habilidade 2 recarrega 18% mais rápido. | A habilidade 3 ganha 20% de raio e 10% de dano. |
| 40 · Instinto | Abaixo de 30% de vida, recupera 25% uma vez por minuto. | +18% de dano em monstros com menos de 35% de vida. |
| 50 · Domínio | Cada abate devolve 4% da vida e 6% da mana. | Depois de um abate, +15% de dano em monstros por 5 s. |
| 60 · Ápice | Um golpe fatal de monstro deixa você com 1 de vida e 2 s de guarda. Uma vez a cada 3 minutos. | A cada 8 golpes em monstros, uma onda causa 90% do seu ataque em até 12 deles à sua volta. |

## Nomes por classe

| Classe | Nível 20 | Nível 30 | Nível 40 | Nível 50 | Nível 60 |
| --- | --- | --- | --- | --- | --- |
| Guardião | Pele de ferro ou Peso do aço | Impacto ágil ou Tornado largo | Teimosia ou Sentença | Saque de batalha ou Avanço | Último muro ou Terremoto |
| Arcanista | Véu de mana ou Brasa viva | Meteoro duplo ou Céu partido | Reserva astral ou Cinza final | Absorver centelha ou Combustão | Retorno da fênix ou Nova arcana |
| Patrulheiro | Couro curtido ou Ponta fina | Mão leve ou Chuva larga | Raiz funda ou Tiro de misericórdia | Troféu ou Trilha quente | Sombra da mata ou Rajada total |
| Assassino | Passo oco ou Fio serrado | Reflexo ou Leque de lâminas | Sangue frio ou Golpe final | Bolso alheio ou Sequência | Morte adiada ou Dança da lua |
| Templário | Fé inabalável ou Martelo pesado | Juízo pronto ou Luz ampla | Graça ou Penitência | Oferenda ou Cruzada | Milagre ou Aurora |
| Ocultista | Pacto de pele ou Praga funda | Dreno veloz ou Eclipse longo | Dívida de sangue ou Colapso | Alma por alma ou Frenesi sombrio | Contrato eterno ou Maré negra |
| Necromante | Ossos duros ou Mão gelada | Chamado breve ou Cova aberta | Segunda morte ou Ceifa | Banquete ou Marcha fúnebre | Não hoje ou Legião |
| Tempestário | Pele de chuva ou Carga | Relâmpago breve ou Olho largo | Calmaria ou Para-raios | Terra molhada ou Frente fria | Olho do furacão ou Tormenta |
| Druida | Casca antiga ou Espinho | Broto rápido ou Bosque largo | Seiva ou Poda | Adubo ou Primavera | Raiz-mãe ou Floresta em fúria |
| Berserker | Cicatriz ou Machado bruto | Fúria curta ou Giro amplo | Não caio ou Abate | Festim ou Embalo | Raiva imortal ou Cataclismo |
| Artífice | Placa rebitada ou Pólvora fina | Engate rápido ou Carga ampla | Válvula de emergência ou Desmonte | Sucata útil ou Linha de montagem | Caixa-preta ou Reação em cadeia |
| Oráculo | Manto de estrelas ou Presságio | Visão breve ou Constelação | Destino adiado ou Fim escrito | Eco do cosmo ou Alinhamento | Outra linha do tempo ou Queda dos astros |

## Poderes dos reinos

Um por vez, na tecla ponto (**.**) ou no botão. Recarga de 75 s.

| Poder | Vença | Efeito |
| --- | --- | --- |
| Maré Cheia | Rei dos Mares | Uma onda causa 260% do ataque em gelo e prende por 1,5 s os monstros a 160 passos. |
| Sopro de Tianlong | Tianlong, o Dragão Celeste | Um raio em volta de você causa 330% do ataque em monstros a 210 passos. |
| Casca de Gaia | Gaia, a Titã Partida | Você e o grupo a 160 passos absorvem até 30% da vida em dano de monstros por 8 s. |
| Véu do Fim | Nihil, o Senhor do Fim | Por 6 s, você recebe 60% menos dano de monstros e causa 25% mais. |

## Ascensão

Cada nível acima do 60 dá um ponto, até 100. Cada estrela aceita 20. Heróis acima do 60 têm ✹ no nome.

| Estrela | Efeito |
| --- | --- |
| Fortuna | +1% de ouro dos abates por ponto. |
| Memória | +1% de XP dos abates por ponto. |
| Ímpeto | +0,5% de dano em monstros por ponto. |
| Casca | −0,5% de dano recebido de monstros por ponto. |
| Colheita | +2% de chance de um recurso a mais por ponto. |

## Refazer

Refazer tudo custa 200 moedas por escolha ou ponto usado, fora de combate.

## Para quem mexe no código

- `evolution.js`: regras e textos. `evolution.mjs`: efeitos no servidor. `evolution-ui.js`: painel, botão e desenho.
- Todo dano de monstro passa por `shelter`, chamado em `wardDamage`. Todo dano em monstro passa por `strikeBonus`, em `act`.
- Campos do herói: `evolve` (escolhas), `stars`, `power`, `powerAt`, `breathAt`, `undyingAt`. A posição em `evolve` é o marco: não reordene `marks` nem as duas opções.
