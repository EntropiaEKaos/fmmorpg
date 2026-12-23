# Pedras

Gerado por `bosque/geodes-codice.mjs`. Não edite à mão: mude `bosque/geodes.js` e rode `node geodes-codice.mjs`.

![Armas refinadas, geodos e refino](imagens/pedras.jpg)

Tudo fica em **Bolsa ou Equipamento → ◆ Pedras**.

## Como funciona, em ordem

1. **Cace.** Monstros soltam geodos.
2. **Junte.** Três iguais viram um da pedra seguinte.
3. **Escolha onde gastar**: subir uma peça de nível, misturar um bônus nela ou esmagar a pedra em um orbe antes de um chefe.

## Geodos

Monstro comum tem 9% de chance de soltar um, e elite, 35%. Colossos e chefes que usam o saque normal soltam dois; encontros roteirizados e os chefes do relógio têm recompensas próprias. Quanto mais forte o monstro, melhor a pedra que pode sair.

| Geodo | Orbe de força |
| --- | --- |
| Opaco | +4% de dano em monstros |
| Claro | +6% de dano em monstros |
| Rubro | +8% de dano em monstros |
| Âmbar | +10% de dano em monstros |
| Safira | +12% de dano em monstros |
| Violeta | +14% de dano em monstros |
| Solar | +16% de dano em monstros |
| Estelar | +18% de dano em monstros |

O **orbe** gasta uma pedra e dura 5 minutos, contados no relógio. Um orbe fraco não substitui um forte.

## Refino

- **Até +9** nada mudou: ouro e minério na Oficina, sem falha.
- **De +10 a +18** gasta geodos e pode falhar. Cada nível vale o dobro no atributo da peça.
- **Falhou?** A peça desce um nível, nunca abaixo de +9. Ela nunca quebra. A próxima tentativa nela ganha +5%, até acertar.
- **Selo**: some uma pedra a mais e a falha não desce o nível.
- Todo acerto tem 4% de chance de subir dois níveis.
- Peças que já estavam entre +10 e +15 mantêm o nível.

| Tentativa | Chance | Geodos | Ouro | Selo |
| --- | --- | --- | --- | --- |
| +9 → +10 | 80% | 2 Rubro | 1200 | +1 Âmbar |
| +10 → +11 | 70% | 2 Rubro | 1320 | +1 Âmbar |
| +11 → +12 | 60% | 2 Âmbar | 1440 | +1 Safira |
| +12 → +13 | 50% | 2 Âmbar | 1560 | +1 Safira |
| +13 → +14 | 42% | 2 Safira | 1680 | +1 Violeta |
| +14 → +15 | 35% | 2 Violeta | 1800 | +1 Solar |
| +15 → +16 | 28% | 2 Violeta | 1920 | +1 Solar |
| +16 → +17 | 22% | 2 Solar | 2040 | +1 Estelar |
| +17 → +18 | 16% | 2 Estelar | 2160 | +1 Estelar |

A arma brilha em azul a partir de +10, violeta em +12, dourado em +15 e rosa em +18.

## Misturas

Uma por peça. Aplicar outra troca a anterior. Valem só com a peça vestida, e os bônus se somam.

| Mistura | Bônus | Geodos |
| --- | --- | --- |
| Gume Vivo | +2% de dano em monstros | 3 Claro, 2 Rubro |
| Casca Dura | +2% de vida | 4 Opaco, 2 Rubro |
| Fonte Clara | +4% de mana | 4 Claro, 1 Âmbar |
| Couro Quieto | −1,5% de dano de monstros | 3 Opaco, 2 Âmbar |
| Faro de Pedra | +8% na chance de achar geodos | 3 Opaco, 3 Claro, 1 Safira |
| Bolsa Cheia | +3% de ouro dos abates | 3 Rubro, 1 Âmbar |

### Misturas perdidas

Seis receitas que ninguém recebeu pronta. Cada uma usa 5 geodos em ordem, de Rubro a Solar, e pode repetir. A cada tentativa o jogo diz quantos estão no lugar certo e quantos estão certos fora do lugar. O primeiro herói a achar fica com o nome no painel. As receitas são sorteadas em cada mundo.

| Mistura | Bônus |
| --- | --- |
| Mistura do Lobo | +3,5% de dano em monstros |
| Mistura do Urso | +3,5% de vida |
| Mistura da Coruja | −2,5% de dano de monstros |
| Mistura da Víbora | Golpes devolvem 0,6% em vida |
| Mistura do Falcão | +4% de dano em elites e chefes |
| Mistura da Raposa | +2% de XP dos abates |

Bônus de dano, guarda, ouro e XP não valem contra heróis. Vida e mana valem sempre, como o resto do equipamento.

## Para quem mexe no código

- `geodes.js`: números. `geodes.mjs`: servidor. `geodes-ui.js`: painel e brilho.
- `world.data.geo` guarda as receitas perdidas e quem achou primeiro. O navegador só recebe a receita que o próprio herói descobriu.
- Herói: `geo`, `mixes` e `mixTry` são privados; `orb` é público. Peça: `mix` e `luck`.
- O valor de cada nível de refino sai de `rules.geo.weight`.
