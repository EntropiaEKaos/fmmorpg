# Progressão infinita, ritmo de caça e respawn

O nível do herói continua sem teto de jogo. Os marcos de classe até 60 e os pontos de Ascensão até preencher as cinco estrelas (20 pontos cada) permanecem intactos. O personagem continua evoluindo, inclusive vida e ataque básicos e talentos; nenhum nível, atributo investido, item ou XP salvo é zerado. Os pontos de ascensão permanecem limitados por estrela, para não criar bônus percentuais descontrolados. Passe de dez em dez níveis depois do 60 para aumentar seu grau de Legado (Jornada → Evolução).

## Experiência para o próximo nível

Até o nível 10 inclusive, são 100 × nível em XP, como antes. A partir de 11, a experiência exigida é `100 × nível + 2 × máx(0, nível − 10)² + 3 × máx(0, nível − 60)²`. O crescimento acelera acima de 60. O servidor e a interface usam a mesma função.

| Nível atual | XP para o próximo |
|---:|---:|
| 1 | 100 |
| 20 | 2.200 |
| 60 | 11.000 |
| 61 | 11.305 |
| 100 | 31.000 |
| 160 | 91.000 |
| 200 | 151.000 |
| 500 | 1.111.000 |
| 1.000 | 4.711.000 |

A curva é progressiva, não impõe limite de nível. As recompensas e o combate continuam sujeitos ao balanceamento do mundo. Os números altos acima são exemplos de fórmula, não níveis já alcançados por jogadores. O Legado é reconhecimento visual no painel e não concede bônus de poder adicionais.

## Repovoamento de criaturas

| Categoria | Antes | Agora |
|---|---:|---:|
| Monstro comum do bosque e fronteira | 8,5 s | 30 s |
| Elite do bosque e fronteira | 8,5 s | 60 s |
| Criatura regional fixa | 18 s | 60 s |
| Elite regional fixa | 18 s | 120 s |
| Mob fixo das antigas zonas/mundos 11+ | 90 s | 180 s |
| Criaturas dos reinos (mar, Jade, Terra, Submundo, Profundezas e Céu) | 26 s | 75 s |
| Colossos desses reinos | 150 s | 300 s |
| Fauna do Atlas | 20 s | 60 s |
| Fauna dos outros reinos | 26 s | 75 s |
| Presa abatida por predador | 45 s | 90 s |
| Criatura domada | 60 s | 120 s |
| Chefe mundial padrão | 90 s | 240 s |
| Chefe de sala padrão | 45 s | 120 s |

Chefes configurados manualmente pela equipe mantêm o intervalo escolhido. Criaturas de eventos, raids, expedições, Torre Sem Topo, baús, cerco e demais encontros roteirizados preservam seus próprios tempos de retorno e não passam a reaparecer indefinidamente. A escassez pode multiplicar a reposição da fauna ou impedir seu retorno até o ecossistema se recuperar; a mudança de estação e a recuperação do colapso mantêm regras próprias. Nós de coleta não foram modificados.

Objetivo: caça menos repetitiva, maior incentivo à exploração, instâncias e grupos. A quantidade de jogadores por área ainda precisa ser observada no alpha; os tempos poderão ser reajustados com dados reais de jogo.

## Caça old-school e proteção inicial

- A partir do nível 5 no mundo PvE aberto, monstros comuns causam 20% a mais de dano antes das reduções; a regeneração natural de mana passa de 5 para 3 por segundo e de vida em repouso de 4 para 2. Habilidades de cura, poções, passivas e descanso nas cidades continuam disponíveis. As primeiras etapas do tutorial e desafios roteirizados permanecem protegidos desse multiplicador.
- A partir do nível 10, cair no PvE aberto desconta 5% do XP necessário para o próximo nível. Se o XP atual não bastar, pode perder um nível, nunca abaixo do 10. Não se perdem equipamentos nem talentos já investidos; não há perda adicional em PvP, arena ou instâncias. A tela de queda informa a perda. O valor é um ajuste inicial de alpha, a ser validado com jogadores.
- Criação visual e eficiente: galeria das 12 classes com os sprites reais do jogo, retratos de raça e aparência, prévia ampliada, setas para alternar classes, três medidores de atributos e quatro habilidades iniciais. Escolha a classe e entre com o nome sugerido pelo botão de criação rápida, ou personalize nome e aparência. Sorteie o visual sem mudar a classe. Usuários existentes escolhem um herói pelo seletor; autenticação continua obrigatória.
