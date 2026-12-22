# Caderno do Caçador

Gerado por `bosque/hunt-codice.mjs`. Não edite à mão: mude `bosque/hunt.js` e rode `node hunt-codice.mjs`.

Fica em **Diário (L) → Caderno**. Nada daqui vale em área PvP.

![Caderno, baú e caçada difícil](imagens/caderno.jpg)

## Estudo

Cada uma das 296 espécies da [fauna viva](BESTIARIO.md) tem três etapas. Abates antigos contam.

| Etapa | Abates | Pontos |
| --- | --- | --- |
| 1 | 10 | 1 |
| 2 | 30 | 2 |
| 3 | 60 | 3 |

Abater presas demais esvazia a região. Veja [Mundo que reage](MUNDO-QUE-REAGE.md).

## Marcas

Uma marca se aprende com pontos e fica presa a uma espécie com estudo completo. Cada espécie aceita duas. A primeira vez é grátis; trocar custa 80 moedas.

| Marca | Pontos | Efeito |
| --- | --- | --- |
| Gume do Rastro | 6 | +12% de dano na espécie marcada. |
| Couro Curtido | 6 | −15% de dano dos golpes da espécie marcada. |
| Olho Treinado | 10 | +30% de XP da espécie marcada. |
| Bolsa Funda | 10 | +40% de ouro da espécie marcada. |
| Golpe Certeiro | 16 | Cada quinto golpe na espécie marcada causa 60% a mais. |

## Presa do dia

Todo dia, à 00h UTC, três espécies ao alcance do seu nível aparecem com um bônus cada. Escolha uma e abata 8. Regiões escassas ou em colapso não entram na lista.

| Bônus | Efeito |
| --- | --- |
| Fúria | +18% de dano nela |
| Cautela | −18% de dano dos golpes dela |
| Estudo | +50% de XP dela |
| Colheita | +60% de ouro dela |

Somados, marca e bônus do dia não passam de 30% de dano nem de 30% de defesa.

**Caçada difícil:** o prêmio dobra e rende 2 pontos, mas um alfa aparece na região e vai atrás de você. É preciso vencê-lo. Se ele perder o rastro, volta depois de 70 s.

## Baú da semana

Vira na quinta-feira, à 00h UTC. Os três caminhos contam ao mesmo tempo, e você escolhe **um** prêmio. O que não for aberto fica guardado por mais uma semana.

| Caminho | Etapa 1 | Etapa 2 | Etapa 3 |
| --- | --- | --- | --- |
| Caça (abates) | 40: 150 ouro e 4 essências | 120: 320 ouro e 8 essências | 250: 600 ouro e 14 essências |
| Expedições (vitórias) | 1: 1 peça boa | 3: 1 peça ótima | 6: 2 peças ótimas |
| Ofício (coletas e fabricações) | 30: 8 minérios, 8 madeiras e 1 runa | 90: 16 minérios, 16 madeiras e 2 runas | 180: 28 minérios, 28 madeiras e 4 runas |

Contam como expedição: masmorras e raids dos reinos, raids das Crônicas, Cripta e Farol.

## Para quem mexe no código

- `hunt.js`: números e textos. `hunt.mjs`: servidor. `hunt-ui.js`: tela.
- Campos do herói, todos privados: `hunter` (marcas e pontos extras), `quarry` (presa do dia), `weekly` (baú) e `runs` (vitórias). Herói antigo recebe os campos ao entrar.
- O estudo usa `book`, que conta pelo nome. Não repita nomes de espécies.
- O alfa em curso não é salvo: ele volta depois.
