# Companheiros

Gerado por `bosque/taming-codice.mjs`. Não edite à mão: mude `bosque/taming.js` e rode `node taming-codice.mjs`.

Todo animal adulto da [fauna viva](BESTIARIO.md) pode ser domado. Chegue perto e use o botão **Domar** ou a tecla vírgula (**,**). Os seus ficam em **Diário (L) → Companheiros**, até 12.

![Companheiro, montaria e abrigo](imagens/companheiros.jpg)

## Como domar

- **Mansos e curiosos:** leve 6 ervas e fique parado por 7,5 s. Se você andar ou lutar, ele se assusta.
- **Os outros:** enfraqueça até 35% da vida e aguente 5 s por perto, com ele ainda atacando.
- Cada espécie pede o nível de entrada do lugar onde vive. Filhotes não podem ser domados.
- Depois de domado, outro nasce no lugar em um minuto.

## Habilidades

Vêm do comportamento da espécie e melhoram nos níveis 5, 15 e 25 do companheiro. Só mansos e curiosos não lutam. Nada vale no PvP.

| Comportamento | Habilidade | Nível 5 | Nível 15 | Nível 25 |
| --- | --- | --- | --- | --- |
| Manso | Fartura | +15% de chance de um recurso a mais ao coletar. | +25% de chance de um recurso a mais ao coletar. | +35% de chance de um recurso a mais ao coletar. |
| Curioso | Faro | +4% de ouro dos abates e aviso quando há um animal raro por perto. | +7% de ouro dos abates e aviso quando há um animal raro por perto. | +10% de ouro dos abates e aviso quando há um animal raro por perto. |
| Bravo | Escudo | −4% de dano recebido de monstros. | −7% de dano recebido de monstros. | −10% de dano recebido de monstros. |
| Caçador | Caçada | O golpe dele causa +40% de dano. | O golpe dele causa +70% de dano. | O golpe dele causa +100% de dano. |
| De tocaia | Bote | O primeiro golpe em cada alvo causa +100% de dano. | O primeiro golpe em cada alvo causa +150% de dano. | O primeiro golpe em cada alvo causa +200% de dano. |
| Territorial | Rugido | Prende o alvo comum por 1,5 s a cada 20 s. | Prende o alvo comum por 1,5 s a cada 16 s. | Prende o alvo comum por 1,5 s a cada 12 s. |

## Crescer

O ativo ganha 6 de experiência por abate seu, e qualquer um ganha 15 por 3 ervas. O nível máximo é 30. Ele também cresce de tamanho.

## Raros

Cerca de 1 em cada 60 animais nasce raro: outra cor, brilho e 60% mais vida. Domado, continua raro, bate um pouco mais e corre um pouco mais.

## Montar

As 42 espécies grandes carregam gente a partir do nível 10 delas, só ao ar livre e longe do PvP.

| Espécie | Onde vive | Nível do herói |
| --- | --- | --- |
| Alce-turfeiro | Turfeira dos Salgueiros | 10 |
| Urso-meleiro | Colmeia Real | 10 |
| Bisão-menir | Planície dos Menires | 10 |
| Íbex-cinza | Savana das Acácias | 10 |
| Cervo-em-flor | Jardim das Cerejeiras | 10 |
| Crocodilo do oásis | Oásis de Safira | 15 |
| Mastim da Coroa | Arquipélago Corsário | 15 |
| Condor-rubro | Praia das Conchas | 15 |
| Leão-do-estio | Deserto Rubro | 15 |
| Boi-almiscarado | Campos de Geada | 20 |
| Alce-prateado | Taiga Silenciosa | 20 |
| Morsa-azul | Geleira Azul | 20 |
| Urso-glacial | Geleira Azul | 20 |
| Iaque-do-vento | Picos do Vento | 20 |
| Lobo-de-gelo-velho | Lago Congelado | 20 |
| Lobo-de-bigorna | Céu de Éldor | 20 |
| Gavião-do-olho | Céu de Éldor | 20 |
| Búfalo-do-piche | Pântano de Piche | 25 |
| Elefante de pelúcia | Cidade de Brinquedo | 25 |
| Crocodilo-alcaçuz | Terra dos Doces | 25 |
| Drake-basáltico | Cavernas Luminosas | 25 |
| Corcel de guerra vazio | Campo das Espadas | 30 |
| Tigre de nanquim | Mar de Tinta | 30 |
| Baleote do céu | Ilhas Flutuantes | 30 |
| Camelo-constelação | Deserto Estelar | 30 |
| Cervo-primordial | Coração do Mundo | 30 |
| Búfalo d'água | Império de Jade | 30 |
| Tigre-do-bambu | Império de Jade | 30 |
| Boi-de-barro | Império de Jade | 30 |
| Bagre-do-terremoto | Império de Jade | 30 |
| Crocodilo-de-piche | Profundezas | 35 |
| Dentes-de-sabre | Terra Partida | 45 |
| Anquilo-termal | Terra Partida | 45 |
| Mamute-lanudo-anão | Terra Partida | 45 |
| Ave-do-terror | Terra Partida | 45 |
| Dodô-dourado | Profundezas | 45 |
| Tigre-de-samambaia | Profundezas | 45 |
| Basilisco-de-cristal | Profundezas | 45 |
| Cabra-de-basalto | Profundezas | 45 |
| Crocodilo-de-lápides | Submundo | 60 |
| Corcel-enferrujado | Submundo | 60 |
| Baleia-do-nada | Submundo | 60 |

## Para quem mexe no código

- `taming.js`: regras e textos. `taming.mjs`: servidor. `taming-ui.js`: tela.
- O herói guarda `beasts` (`key`, `lv`, `xp`, `rare`) e `beast` (posição do ativo). Os outros jogadores só recebem `pal` e `palHit`.
- Quem segue é movido pelo navegador. O servidor não guarda a posição do companheiro.
- Espécie nova já nasce domável: o comportamento em `wild.js` decide como.
