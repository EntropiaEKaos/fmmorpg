# Fendas Míticas — playtest
Encontre o poço Fenda Sem Fundo nas Profundezas (perto de Vila Candeia), interaja com P e escolha **Fendas Míticas**. Exige nível 20 e pelo menos a Fenda normal de grau 3 vencida. A modalidade normal de 12 graus e a Prova da Concórdia continuam intactas.

- M1–M10: progressão independente, um grau por vitória elegível. Todos os integrantes devem possuir os pré-requisitos e acesso ao grau. Um a cinco heróis reais, instância privada, 12 minutos, sem mercenários, intervalo individual de 2 minutos entre entradas.
- A cada segunda-feira UTC, o tema de cada grau e seus modificadores são renovados. M1–M3: um modificador; M4–M6: dois; M7–M10: os três. Eco repete golpes; Esporos deixa pulsos após mortes; Fúria acelera o chefe com vida baixa. O contrato é congelado na entrada.
- Duas levas, resgate de mineiros ou destruição de núcleos, e fase final. O chefe nasce protegido por duas Âncoras Míticas, que pulsam com área marcada. Destruí-las remove o escudo e libera os golpes próprios de cada um dos oito chefes.
- Inimigos internos não geram ouro, XP, crédito de abate ou espólio avulso. Só a primeira vitória semanal elegível rende ouro, XP e equipamento se houver vaga. O grau escolhido determina valor: M1, 240 ouro e 850 XP; M10, 690 ouro e 6804 XP (arredondamento conforme cálculo no servidor). Repetir permite avançar recorde e ajudar amigos, sem duplicar prêmio semanal.
- Para ganhar o prêmio/recorde, o herói precisa estar vivo, ativo e próximo (até 240 unidades) do chefe no encerramento, e causar ao menos um dano real a uma âncora ou ao chefe (suportes podem fazer um ataque básico). Heróis desconectados, caídos ou distantes não ganham a vitória. A vitória, recorde e marca semanal são gravados junto ao herói.
- Tintas permanentes e cosméticas exclusivas: Íris Mítica (M3), Bronze Astral (M6) e Prisma do Abismo (M10). Equipáveis nas partes do visual e sem bônus de atributo; IDs antigos preservados.

## Validação
`node mythic.test.mjs`: 10 graus, escala, modificadores, âncoras, recusa de entrada inválida, bloqueio semanal, recorde separado da Fenda normal, tintas, desconectados, instância e reinício HTTP real. `rifts.test.mjs`, `coop-expedition.test.mjs` e `home.test.mjs` passaram (12 graus normais e Prova da Concórdia intactos, 58 tintas). Equilíbrio em grupos humanos ainda precisa de playtest.
