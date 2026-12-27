# Fortaleza dos Condenados — As Fronteiras de Éldor

A fortaleza é uma expedição PvE cooperativa independente da Fenda Sem Fundo, da Concórdia e da Fortaleza da Coroa. Seu portão de pedra fica no sudoeste da Vila Candeia (Profundezas), coordenadas -155,-1060. A caverna de acesso às Profundezas abre no nível 8; a Fortaleza exige nível 12.

## Como jogar

1. Reúna 2–3 heróis reais, vivos e fora das filas, junto ao portão. O líder pode recrutar pelo Mural → Fortaleza dos Condenados. Não há contratação de aliados.
2. Pressione P ou toque/clique no portão. Entre com o grupo. A sala é privada, com dez minutos.
3. Na Bifurcação dos Condenados, os dois percursos têm geometria própria. Caminhe pela passagem superior até o portal **Lâminas de Ferro** ou pela inferior até **Lamentos do Véu**. Todos os heróis vivos e conectados devem se reunir no mesmo portal por um segundo para confirmar a rota. O muro central é sólido.
4. No corredor, as áreas de perigo são marcadas antes de disparar. A rota de ferro possui três linhas de lâminas (1,45 s de aviso; dano-base 21); a rota do Véu possui círculos de fissuras (1,6 s; dano-base 19). Um herói mantém a alavanca ocidental pressionada pela sua presença; outro chega ao guincho oriental e os dois sustentam a posição simultaneamente por 1,8 s. A alavanca cancela as armadilhas enquanto ocupada. O guincho desativa-as permanentemente.
5. O guardião da rota aparece: Carrasco de Ferro (forma anã) ou Arauto dos Lamentos (criatura sombria), PV-base 335, multiplicado por 1+0,6 por herói adicional. Desvie dos pulsos anunciados.
6. O Trono Acorrentado contém o Regente Acorrentado (forma titânica), PV-base 580 com a mesma escala; círculos, anéis e linhas alternados sinalizam os golpes, mais frequentes abaixo de 45% de PV.
7. Cada herói que escolheu a rota, causou dano real ao Regente e permanece vivo/conectado e próximo ao chefe na vitória recebe seu registro. A primeira vitória UTC do dia concede 230 ouro, 660 XP e uma peça de equipamento (se houver espaço). As recompensas não se repetem no mesmo dia. As rotas liberam tintas cosméticas permanentes no Guarda-roupa: **Ferro dos Condenados** e **Véu dos Condenados**, mesmo em dias sem prêmio de XP/ouro. Não há espólio normal de abates.

## Segurança e persistência

O servidor mantém posição, instância, marcadores, armadilhas, tempo, presença dos personagens, PvE e prêmio. O jogador não pode escolher a rota por argumento da API. O progresso requer a presença de heróis distintos no mecanismo, e a luta pausa quando menos de dois heróis estão vivos/conectados. Se isso persistir por quinze segundos, a expedição é encerrada; o mesmo vale para o tempo esgotado. Após saída ou reinício, o herói volta à área de descanso da Vila Candeia e o intervalo de entrada de três minutos é mantido. Os registros de rota, dia do prêmio, ouro, XP e item são salvos junto ao herói. A operação não exige novo serviço, nova infraestrutura ou alteração de esquema de banco.

## Testes

`node bosque/fortaleza.test.mjs`: ambos os percursos, geometria, mecanismos, chefes, participação, bloqueio de prêmio duplicado, tintas, cooldown, tempo esgotado e abandono.

`node bosque/fortaleza-http.test.mjs`: dupla real nível 12 em servidor local, Mural, caminhada pelas passagens, alavanca, guincho, combates, prêmio e restauração após reinício com SQLite.
