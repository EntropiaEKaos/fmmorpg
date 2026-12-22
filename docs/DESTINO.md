# Destino

Gerado por `bosque/destiny-codice.mjs`. Não edite à mão: mude `bosque/destiny.js` e rode `node destiny-codice.mjs`.

![Espelho do Crepúsculo, mapa das estrelas e os dois caminhos](imagens/destino.jpg)

Nada daqui vale contra outros heróis.

## Mapa das estrelas

Fica em **Jornada (I) → Estrelas**. São 47 estrelas em 8 constelações. Cada uma acende sozinha com um feito, inclusive os que você já tinha. Constelação inteira dá o bônus dela.

| Constelação | Bônus | Estrelas |
| --- | --- | --- |
| O Cervo | +6% de chance de um recurso a mais ao coletar | Aviste 20 espécies; Aviste 50 espécies; Aviste 100 espécies; Aviste 160 espécies; Aviste 230 espécies; Aviste 300 espécies |
| A Chave | +3% de XP dos abates | Resolva um mistério; Resolva 2 mistérios; Resolva 3 mistérios; Resolva 4 mistérios; Resolva 5 mistérios |
| A Coroa | +3% de dano em monstros | Capture uma essência de chefe; Capture 3 essências de chefe; Capture 6 essências de chefe; Capture 10 essências de chefe; Capture 15 essências de chefe; Capture 20 essências de chefe; Capture 25 essências de chefe |
| O Andarilho | +6% de velocidade a pé | Pise em 5 regiões; Pise em 15 regiões; Pise em 30 regiões; Pise em 50 regiões; Pise em 75 regiões; Pise em 100 regiões |
| A Torre | −3% de dano recebido de monstros | Vença o andar 3 da Torre Sem Topo; Vença o andar 5 da Torre Sem Topo; Vença o andar 10 da Torre Sem Topo; Vença o andar 15 da Torre Sem Topo; Vença o andar 20 da Torre Sem Topo; Vença o andar 30 da Torre Sem Topo |
| O Abismo | +5% de dano em elites e chefes | Vença o grau 1 da Fenda; Vença o grau 3 da Fenda; Vença o grau 5 da Fenda; Vença o grau 7 da Fenda; Vença o grau 9 da Fenda; Vença o grau 12 da Fenda |
| A Barca | +6% de ouro dos abates | Vença uma expedição; Vença 10 expedições; Vença 30 expedições; Vença a raid de um reino; Vença as raids de 2 reinos; Vença as raids de 4 reinos |
| A Pena | Cada vitória devolve 2% da vida | Visite um ninho das serras; Visite 3 ninhos das serras; Visite 5 ninhos das serras; Visite 8 ninhos das serras; Visite 10 ninhos das serras |

Com 20 e 40 estrelas abrem duas tintas. Quem acende o céu inteiro ganha ✧ ao lado do nome.

## Luz ou Sombra

1. No nível 40, vá ao **Espelho do Crepúsculo**, no Vale dos Espelhos (-3560, 7660).
2. Escolha uma prova: vencer 40 monstros de grau 3 ou mais. A da Luz só conta à noite; a da Sombra, de dia.
3. Volte ao espelho e aceite o caminho.

Trocar pede 7 dias desde a última escolha, 120 vitórias e 3000 de ouro. A devoção recomeça.

|  | Luz | Sombra |
| --- | --- | --- |
| Sempre, no começo | −4% de dano de monstros. Suas curas valem +10%. A quarta habilidade recarrega 12% mais rápido. | +4% de dano em monstros. Seus golpes devolvem 1% em vida. A segunda habilidade causa +8% de dano. |
| Sempre, no fim | −8% de dano de monstros. Suas curas valem +22%. A quarta habilidade recarrega 12% mais rápido. | +8% de dano em monstros. Seus golpes devolvem 3% em vida. A segunda habilidade causa +8% de dano. |
| Habilidade (tecla **'**, 90 s) | Alvorada. Você e o grupo perto recuperam 20% da vida e recebem −20% de dano por 6 s. | Crepúsculo. Por 8 s, você causa +28% de dano e seus golpes devolvem 10% a mais em vida. |
| Habilidade no fim | Você e o grupo perto recuperam 32% da vida e recebem −20% de dano por 6 s. | Por 8 s, você causa +40% de dano e seus golpes devolvem 10% a mais em vida. |
| O mundo | Bichos mansos não fogem de você. De dia, a feira cobra 15% menos. | Predadores só notam você de muito perto. À noite, a feira cobra 15% menos. |
| Devoção cresce | de dia | à noite |

| Devoção | Pontos |
| --- | --- |
| Iniciado | 0 |
| Devoto | 150 |
| Guardião | 600 |
| Arauto | 1800 |
| Avatar | 4500 |

Vitória vale 1, elite 3 e colosso 8.

## Para quem mexe no código

- `destiny.js`: números e medidas. `destiny.mjs`: provas, dano e bônus. `destiny-ui.js`: espelho, aura e abas.
- As estrelas não são salvas: saem de `fauna`, `riddles`, `explored`, `tower`, `riftBest`, `runs`, `sea`, `wings` e das essências. `lit` guarda só quais constelações já foram avisadas e é refeito a cada entrada.
- Campos do herói: `fate`, `fateAt` e `lit` são privados. `omen`, `astral` e `fateFx` são públicos.
- `p.stars` já existia: são os pontos de ascensão. Não tem relação com este sistema.
- O dano passa por `fateStrike` e `fateGuard`. Os bichos consultam `rules.fate.tread`, e a feira, `rules.fate.price`.
