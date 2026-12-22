# Força interior e espírito guardião

Gerado por `bosque/inner-codice.mjs`. Não edite à mão: mude `bosque/inner.js` e rode `node inner-codice.mjs`.

![Explosão de classe, espírito em combate e aba Espírito](imagens/forca.jpg)

Nada daqui vale contra outros heróis.

## Força interior

Desperta no nível 6. São três centelhas de 100.

- **Enche** com golpe certeiro em monstro: 7 pelo primeiro acertado e 3 por cada outro, até 22. Dano sofrido dá 5.
- **Esvazia** aos poucos depois de 9 s de calma.
- **Tecla =** ou o botão das centelhas. Com uma ou duas, gasta uma: seu próximo golpe em monstro causa +90%. Vale por 6 s.
- Com **três**, solta a explosão da sua classe e gasta tudo.

| Classe | Explosão | Efeito |
| --- | --- | --- |
| Guardião | Muralha Viva | 190% do ataque em volta de você. Você e o grupo recebem −45% de dano por 7 s. |
| Arcanista | Nova Primordial | 430% do ataque em uma área enorme no alvo. |
| Patrulheiro | Chuva Sem Fim | Quatro chuvas de flechas de 135% onde o alvo estava. |
| Assassino | Mil Cortes | Cinco golpes de 150% que perseguem o alvo. |
| Templário | Juízo Final | 230% do ataque em volta de você. O grupo recupera 25% da vida. |
| Ocultista | Eclipse Total | 290% do ataque no alvo e em volta, prende por 1,5 s. Você recupera 20% da vida e 30% da mana. |
| Necromante | Marcha dos Mortos | Cinco marchas de 105% em volta de você. Cada uma devolve 4% da vida. |
| Tempestário | Coração da Tempestade | 320% do ataque em raio em volta do alvo e prende por 2 s. |
| Druida | Primavera Eterna | O grupo recupera 40% da vida. 140% do ataque em volta de você. |
| Berserker | Fúria Ancestral | 210% do ataque em volta de você, recupera 20% da vida e causa +40% de dano por 8 s. |
| Artífice | Sobrecarga | Seis descargas de 100% em volta de você, que andam junto. |
| Oráculo | Alinhamento dos Astros | 170% do ataque em volta de você. O grupo causa +25% de dano por 9 s e recupera 40% da mana. |

## Espírito guardião

Aparece no nível 10. Escolha em **Jornada (I) → Espírito** e use com a tecla **[** ou o botão. A recarga é de 30 s.

| Espírito | Habilidade | No começo | No fim | Como conseguir |
| --- | --- | --- | --- | --- |
| Brasa | Cuspe de Fogo | 200% do ataque em fogo em volta do alvo. | 305% do ataque em fogo em volta do alvo. | Nível 10 |
| Orvalho | Sereno | Você e o grupo por perto recuperam 16% da vida. | Você e o grupo por perto recuperam 28% da vida. | Nível 10 |
| Musgo | Abraço de Raiz | Você recebe −24% de dano de monstros por 6 s. | Você recebe −39% de dano de monstros por 6 s. | Nível 10 |
| Faísca | Estalo | 90% do ataque em raio em volta do alvo e prende por 2 s. | 150% do ataque em raio em volta do alvo e prende por 2 s. | Vença o grau 3 da Fenda Sem Fundo. |
| Breuzinho | Gole de Sombra | 120% do ataque em sombra no alvo e recupera 25% da mana. | 180% do ataque em sombra no alvo e recupera 25% da mana. | Resolva um mistério das Terras do Sul. |
| Brisa | Segundo Fôlego | Solta suas amarras e dá 70 de força interior. | Solta suas amarras e dá 130 de força interior. | Vença o andar 5 da Torre Sem Topo. |

Só o espírito ao seu lado cresce. Cada vitória vale 1, elite vale 4 e chefe vale 25.

| Fase | Vitórias |
| --- | --- |
| Faísca de vida | 0 |
| Desperto | 120 |
| Radiante | 500 |
| Ancestral | 1400 |

## Para quem mexe no código

- `inner.js`: números e textos. `inner.mjs`: medidor, ondas e efeitos. `inner-ui.js`: botões, desenho e aba.
- Campos do herói: `inner`, `spirit` e `spiritAt` são privados. `lume`, `innerFx` e `spiritFx` são públicos.
- O dano passa por `innerStrike` e `innerGuard`, junto dos golpes de chefe. Explosões usam `act(p,13,…)`, como o grimório.
- Classe nova precisa de uma linha em `bursts`, na mesma ordem de `rules.classes`.
