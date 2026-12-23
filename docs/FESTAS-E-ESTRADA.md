# Festas e estrada

Gerado por `bosque/fair-codice.mjs`. Não edite à mão: mude `bosque/fair.js` e rode `node fair-codice.mjs`.

Tudo fica em **Agenda → Festas e estrada**.

![Último de pé, esconde-esconde e a mula do mercador](imagens/festas.jpg)

## Festas

Uma por hora, aos 45 minutos, em rodízio. As duas primeiras pedem inscrição (abre 5 minutos antes) e nível 5. Até 3 prêmios por dia.

### ☗ Último de Pé

- 12 encapuzados iguais. Os que faltam são criaturas do reino, e ninguém sabe quem é quem.
- Todos têm 5 corações e o mesmo golpe curto. Nível, classe e equipamento não contam.
- O chão encolhe até 20%. Fora do círculo você perde um coração a cada 2.5 s.
- Quanto mais longe você chega, maior o prêmio. O último ganha também um geodo.

### ❦ Esconde-esconde

- Você vira barril, arbusto, pedra, caixote, vaso ou cogumelo, no meio de 30 objetos de verdade. Pode mudar de forma a cada 3 s.
- Há 15 s para se esconder e 100 s de busca. A cada 25 s os escondidos espirram, e um sinal mostra mais ou menos onde.
- Quem procura toca em um objeto por perto. Errar custa 2.5 s.
- Quem é achado passa a procurar. Faltou gente? Moradores completam os dois lados.

### ◆ Pedras Malignas

- 6 pedras caem em uma região das Terras do Sul e ficam 12 minutos. Sem inscrição.
- Cada pedra solta 3 feras quando a vida cai para 75%, 50% e 25%.
- Quem causou pelo menos 3% do dano ganha ouro, XP e um geodo. Cada pedra vale 25 pontos para a sua casa, e a casa que quebrar mais ganha 60 por herói que ajudou.

## Estrada

Pede nível 10. O papel é escolhido em uma cidade ou vila e pode mudar a cada 10 minutos. **Quem não escolhe um papel nunca é atacado.**

| Papel | O que faz |
| --- | --- |
| ⚖ Mercador | Compre em uma vila e venda em outra. A estrada segura paga menos. A perigosa paga mais, e pode ter bandidos e ladrões. |
| ⚔ Caçador | Ofereça escolta a um mercador na estrada perigosa. Se a carga chegar, o reino paga você. Derrube ladrões no caminho. |
| ☠ Ladrão | Assalte mercadores que escolheram a estrada perigosa e venda a carga em uma vila distante. Caçadores podem atacar você. |

| Carga | Nível | Custo | Lucro seguro | Lucro perigoso |
| --- | --- | --- | --- | --- |
| Fardo | 10 | 120 | 10 a 47 | 16 a 107 |
| Carroção leve | 25 | 320 | 25 a 125 | 43 a 285 |
| Carga nobre | 45 | 750 | 60 a 293 | 102 a 668 |

- O lucro sobe com a distância entre as 14 vilas. São 6 viagens por dia.
- A mula anda devagar e não usa portais, barcos nem asas. Se você sair do caminho sem estar em combate, a feira devolve o que você pagou.
- Na estrada perigosa há duas emboscadas de bandidos do reino. Cair perde a carga.
- **Assalto:** o ladrão só alcança quem escolheu a estrada perigosa e está até 15 níveis abaixo dele. Ele ganha 60% do custo, menos do que o mercador perdeu, em uma vila a mais de 1400 passos.
- **Escolta:** até 2 caçadores por carga. Se ela chegar com o caçador por perto, o reino paga, até 4 vezes por dia. Derrubar o ladrão devolve ao mercador o que ele pagou.
- Perto das vilas (menos de 330 passos) ninguém briga. Cair para outro jogador na estrada não tira XP.

## Para quem mexe no código

- `fair.js`: números. `fair.mjs`: festas. `road.mjs`: estrada. `fair-ui.js`: tela.
- Encapuzado: `publicHero` troca tudo por um retrato igual. Escondido: não entra em `players` da resposta; vira um objeto com id sorteado.
- `rules.hostile` ganhou `rules.road.foes`. Briga na estrada não passa por `justice`.
- Herói, público: `guise`, `cargo`, `seeker`. Privado: `haul`, `loot`, `roads`, `roadDay`, `guiseAt`, `fairDay`, `fairWins`.
- `instance-return.mjs` devolve ao mundo quem estava em uma festa quando o servidor parou.
