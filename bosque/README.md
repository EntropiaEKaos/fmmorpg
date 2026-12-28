# Valdora • O Despertar

Versão alpha para testes. No diretório bosque, execute `node server.mjs` com Node.js 24 e abra http://localhost:3000. O modo local usa SQLite e funciona sem instalar dependências. Os dados do jogo ficam fora do ZIP.

## Capítulo II • Marcos de Éldor

Conclua **Sinais na trilha** e abra **K → II**. Visite o Marco do Cedro, a Clareira da Bruma e a Cabeceira da Ponte. Não é preciso cruzar a ponte nem entrar em área PvP. A descoberta é registrada ao se aproximar do marco.

Escolha **Marcar no mapa** para acompanhar outro destino. O losango do destino aparece no minimapa (na borda, se estiver distante), e o mapa completo (**M**) mostra todos os marcos. Depois dos três, volte a Maia para receber **120 moedas, 105 XP e o título Cartógrafo de Éldor**. Visitas e recompensa são salvas por herói. Os personagens que já concluíram o Capítulo I não precisam refazê-lo.

## Visão do jogador

- Passe a roda do mouse sobre o cenário para alternar entre 85%, 100% e 120%. Em **I → HUD**, os botões funcionam também sem mouse. A preferência fica salva no navegador.
- O cartão do inimigo mostra PV, distância, escudo ativo e se o ataque básico está ao alcance. As demais habilidades têm alcances próprios.
- Quando monstros ou recursos se sobrepõem, o clique escolhe o mais próximo do ponto apertado. Tab continua alternando alvos próximos.

## Maestria de Especialização · Tempestário

A partir do nível 2, escolha **Fulminante** ou **Tecelão dos ventos** em **I → Treino**. Em **B → Atributos de combate**, invista até 10 pontos em **Maestria de Especialização**, usando o saldo normal de atributos. Heróis antigos começam com zero Maestria e mantêm seus atributos e talentos.

A Maestria altera **Fenda elétrica (O)** apenas contra criaturas:

- **Fulminante:** +2% de dano por ponto, até +20%, se a criatura já tiver uma marca ativa de Raio. Um golpe do próprio herói, como a Runa de Raio, ou de um aliado pode preparar a marca.
- **Tecelão dos ventos:** a partir do primeiro ponto, a Fenda salta do primeiro monstro atingido para mais um, fora da linha do disparo. Alcance 52 no primeiro ponto, +4 por ponto seguinte (até 88). O salto causa 35% do dano como Raio, sem crítico nem reação elemental. Alvos já atingidos pela Fenda não recebem o salto.

O detalhe com o valor atual aparece na tooltip da Fenda e em **N → Mira**. A Maestria não altera a conjuração, a recarga nem o PvP nesta primeira versão.

## Versão 0.8 • Sinais na trilha

**K** abre Missões de Éldor. O Capítulo I aparece também no painel lateral. Derrote três limos verdes, faça duas coletas e fabrique um item. Os objetivos podem ser feitos em qualquer ordem e o rastreador mostra o que falta.

Quando terminar, procure **Maia, batedora de Éldor**, no bosque. O losango dourado no minimapa marca a posição dela. Aproxime-se e clique nela ou abra K para entregar o capítulo. A recompensa é de 75 moedas e 70 XP, uma única vez por herói.

Heróis existentes aproveitam abates que já constam no bestiário e totais já salvos de coleta e fabricação. O equipamento e os contratos repetíveis de Lia não mudam. Faça uma cópia do banco antes de atualizar seu servidor. Esta versão foi preparada para teste local.

## Versão 0.7 • Crônicas de Valdora

Pressione **N** para abrir as Crônicas.

- Em Grupo, crie uma equipe e convide jogadores. Na caça comum, aliados ativos a menos de 240 unidades dividem o ouro e a experiência, com bônus de 15% na experiência total por aliado adicional. O saque alterna entre participantes próximos. Grupos duram enquanto os jogadores estão conectados.
- Em Raids, o líder pode abrir uma sala de 10 ou 20 lugares por até 15 minutos. Há uma sala por capacidade e o mínimo inicial é de dois heróis. Reúnam-se em uma área segura. A 70% de vida, eliminem os dois guardiões para quebrar o escudo. A 35%, o chefe entra em fúria.
- Em Mistérios, leia rumores, visite a cidade, diga a palavra-chave ao NPC pela aba e explore o destino. A relíquia aparece a 55 unidades. Aproxime-se a 40 para responder. Cada personagem recebe o prêmio uma vez. Se a mochila estiver cheia, o equipamento vira seis moedas.
- Y e U preparam as duas primeiras magias de mira. Clique para disparar, Esc ou botão direito para cancelar. Outras magias podem ser escolhidas em Mira. O servidor calcula o acerto na hora do impacto.
- Ajuda recebe chamados, denúncias, respostas e advertências.

Em **/admin → Editor**, ajuste atributos das quinze classes ou crie, edite e remova equipamentos, criaturas, mistérios, raids, eventos e skillshots. Crie o equipamento antes de escolher o prêmio. Agende eventos em UTC com uma ocorrência ou repetição diária ou semanal. Alterar uma criatura reinicia seu encontro. As peças já entregues mantêm os atributos. O editor não altera terrenos, scripts ou habilidades básicas das classes.

GMs podem observar posições, ir até jogadores em áreas permitidas com um herói próprio online, responder chamados e enviar advertências. Só o administrador edita o catálogo e aplica ou remove suspensões de 1 hora, 24 horas, 7 ou 30 dias.

### Necromancia e suporte

O Necromante é a sétima classe. Crie um herói novo para escolhê-la. Seu segundo ataque drena 30% do dano base e seu servo ataca monstros próximos. No nível 2, escolha Guardião das almas ou Senhor dos mortos. A classe usa cajado por padrão. Templários e Ocultistas são as duas classes de suporte.

| Tecla | Habilidade | Efeito |
|---|---|---|
| Q | Ataque de área da classe | Dano a até 12 inimigos em um raio de 125 unidades |
| E | Cura maior ou primeiros socorros | Suportes curam a si ou a um aliado. Outras classes recuperam 18 PV próprios |
| R | Renovação | Só suportes. Seis pulsos de cura, um por segundo. Reaplicar renova a duração |
| F | Santuário | Só suportes. Cura o grupo em um raio de 120 unidades |
| X | Ressurreição | Só o Necromante reanima um aliado caído com 70% da vida (85% com Guardião das almas) |
| Z | Servo espectral | Exclusivo do Necromante. Por 12 segundos, ataca monstros a cada 1,5 segundo (1,2 segundo com Senhor dos mortos) e devolve 25% do dano como vida |

Clique em um aliado ou no nome dele na lista lateral. Selecione seu próprio personagem para voltar à autocura. Fora do PvP, todos os jogadores na mesma área são aliados. No PvP aberto, a cura entre jogadores exige o mesmo grupo ou guilda. Na arena, exige a mesma equipe. A lista lateral inclui quem está a até 155 unidades. A tecla X prioriza o aliado caído selecionado e depois o mais próximo.

Ao cair, o personagem não pode lutar ou se deslocar. Fora das arenas, espere até 30 segundos por ajuda ou escolha voltar imediatamente ao bosque. O aliado reanimado recebe 3 segundos de proteção parcial. As perdas da Caldeira e as consequências de PvP são aplicadas na queda. Não há invocação nem ressurreição na arena.

Chefes, elites, invasores e algumas criaturas de níveis superiores marcam o chão antes de atacar. Saia do círculo vermelho para evitar o dano. Abaixo de 35% da vida, o ataque passa a causar 50% mais dano e o intervalo entre ataques diminui. A imobilização cancela a preparação do golpe.

### Atributos de combate

Em **Personagem (B)**, o herói recebe **2 pontos por nível acima do primeiro**, até 20 pontos por atributo. Personagens antigos recebem o saldo dos níveis já conquistados. A distribuição é separada dos talentos, técnicas e subclasses; cada ponto aplicado fica salvo.

| Atributo | Efeito por ponto |
| --- | --- |
| **Força** | +1% de dano físico no ataque básico e +1,5% nas habilidades físicas de dano |
| **Intelecto** | +1,2% em ataques mágicos simples, +1,6% em magias fortes e +1,4% em curas que escalam |
| **Agilidade** | −0,85% no tempo de conjuração e −0,75% na recarga (não afeta a poção) |
| **Domínio** | −0,4% no tempo de conjuração. Dependendo da habilidade, prolonga imobilização e proteção ou aumenta a cura ao acertar e o dreno |
| **Foco** | Reduz em 1% o custo de mana. Com pelo menos 5 pontos de Foco e 5 de Intelecto, Sintonia arcana acrescenta 5% ao dano mágico já calculado |
| **Expansão** | Aumenta em 1% o raio das áreas e a largura dos disparos em linha |
| **Vitalidade** | +4 PV máximos e +40 ms de proteção na habilidade 4 |

Os bônus dos atributos são aplicados sobre o valor atual da habilidade, que já considera equipamento, técnica, subclasse e sinergias aplicáveis **antes** de efeitos situacionais, resistência do alvo e redução de PvP. O painel de detalhes da habilidade mostra o valor antes e depois dos atributos, a origem do bônus, o custo e o que muda entre PvE e PvP. Passe o mouse ou use o foco do teclado nos ícones das habilidades, magias e magias de mira.

A magia Q, Ressurreição, magias de mira e algumas habilidades de classe têm uma **barra de conjuração**. Mover-se, usar Esc, ficar imobilizado, trocar de área ou cair interrompe o lançamento. Mana e recarga são aplicadas ao concluir a conjuração com sucesso. Nas magias de mira, o tempo até o impacto é separado da conjuração.

### Especialidades das subclasses

A aba **Jornada (I) → Treino** mostra a especialidade de cada caminho antes da escolha no nível 2. Personagens antigos mantêm suas escolhas, técnicas e graus; recebem o novo efeito sem reaprender nada. Os bônus de atributos e as técnicas do nível 3 continuam valendo.

| Classe | Primeiro caminho | Segundo caminho |
| --- | --- | --- |
| Guardião | **Bastião** divide um golpe contra um aliado próximo após erguer a guarda | **Gladiador** fortalece o próximo Impacto ao sofrer dano enquanto se defende |
| Arcanista | **Oráculo** recupera mana ao acertar mais de um inimigo com a Chuva de brasas | **Piromante** prepara um Meteoro mais forte com a Chuva de brasas |
| Patrulheiro | **Batedor** corre mais rápido após prender um alvo com Perfuração | **Atirador** ganha dano na Flecha a longa distância |
| Assassino | **Fantasma** desfaz imobilização e acelera com Evasão, sem ficar invisível | **Duelista** combina Estocada e Emboscada no mesmo alvo |
| Templário | **Hospitalário** protege um aliado ferido ao usar Cura maior | **Inquisidor** adianta a próxima Cura maior ao acertar Juízo |
| Ocultista | **Médium** antecipa o primeiro pulso de Renovação | **Ceifador** recupera mais vida com Drenagem |
| Necromante | **Guardião das almas** reforça vida e proteção na ressurreição | **Senhor dos mortos** faz o servo atacar mais depressa |

O servo e a ressurreição continuam indisponíveis na arena. As cargas de combate das subclasses são temporárias e não fazem parte do save.

### Primeiro acesso da equipe

1. Inicie o jogo e cadastre sua conta em Minha conta. Guarde o código de recuperação. A conta de administrador precisa ser uma conta registrada.
2. Abra o link Equipe ou acesse `/admin` no mesmo servidor e navegador. Entre com a sua conta. Confira se é a conta que receberá a administração antes de ativar.
3. No modo local padrão, leia o arquivo privado `valdora.sqlite.admin-key` na pasta de execução do servidor. Se usar Docker Compose, o operador pode consultar a chave com `docker compose exec game cat /tmp/valdora.admin-key`. A variável ADMIN_FILE permite definir outro caminho privado. Não publique o arquivo nem compartilhe a chave com jogadores.
4. Informe a chave apenas no painel. Ela é de uso único e o arquivo é removido após a ativação. Ao reiniciar, o cargo é recuperado do banco. A versão atual aceita um administrador inicial. Não há conta ou senha padrão.
5. Na aba Equipe, informe o nome de usuário de uma conta existente, não o nome de um herói. Conceda ou revogue o cargo de GM. A revogação vale para os próximos pedidos mesmo em uma sessão já aberta.

### Comando do reino

O painel opera os quatro chefes já existentes. Administradores e GMs podem reiniciar ou invocar um chefe com vida cheia, suspender o encontro sem saque, anunciar eventos, consultar os jogadores online, silenciar personagens por cinco minutos, liberar o chat e consultar as últimas 100 ações. Apenas o administrador gerencia GMs e altera vida máxima, dano em área e intervalo de reaparecimento.

Ao salvar parâmetros, a proporção de vida atual é mantida. O intervalo de retorno vale a partir da próxima derrota. Reiniciar uma masmorra também restaura seus sentinelas. Configurações e suspensões persistem, mas o progresso de uma luta em curso é reiniciado junto com o servidor. Os avisos mostram o usuário da equipe. A suspensão do chat vale para o personagem selecionado.


## Versão 0.5 • Diário de aventura

- Com o cenário em foco, pressione Tab para alternar entre alvos em até 235 unidades. Espaço inicia o ataque automático ao selecionado. Clique no chão ou use WASD para interromper a perseguição. A barra do alvo mostra a vida restante. Os números flutuantes mostram dano e variações de vida.
- Pressione L para consultar o bestiário e o desempenho da sessão. Os abates anteriores à atualização não têm identificação de espécie e ficam fora do bestiário. O ritmo de XP aparece após um minuto. Os registros da sessão reiniciam ao recarregar o jogo. Os registros do bestiário são permanentes.
- Cada personagem pode resgatar prêmios por 8 abates, 6 coletas e 4 fabricações. Eles concedem respectivamente 70, 45 e 35 moedas e a mesma quantidade de XP. O dia vira à meia-noite UTC. Resgate os prêmios antes da virada.
- Um novo abate em menos de 15 segundos mantém a sequência. Cada etapa acrescenta 2 moedas ao bônus por abate, até 18. Elites têm uma coroa, vida dobrada, 15 moedas extras e uma peça de equipamento. Se a bolsa estiver cheia, vale a conversão habitual em moedas.
- O botão Som ativa efeitos sintetizados no navegador. A preferência fica salva no dispositivo. O som começa desligado.
- Os monstros comuns dos biomas reaparecem após 18 segundos e os das grutas após 90 segundos. A regra dos sentinelas das masmorras continua vinculada ao reaparecimento do chefe.

## Primeiros passos

1. Clique em Minha conta para cadastrar um usuário. Guarde o código de recuperação fora do navegador. A redefinição de senha exige esse código e gera outro. No modo local também é possível jogar como convidado. Para vincular um convidado, entre na conta no mesmo navegador, abra Minha conta novamente e escolha Vincular. Para trocar de personagem, pressione B e escolha Trocar herói. Sessões de conta expiram em 24 horas.
2. Pressione **I** ou clique em Jornada. No Arsenal, selecione uma peça ou arraste-a para o espaço correspondente. A comparação mostra ganhos e perdas, considerando os conjuntos. As melhorias antigas do inventário continuam automáticas. As peças do Arsenal são pessoais e ficam em uma mochila separada com 36 espaços. Quando cheia, o saque adicional vira seis moedas.
3. Há seis raridades, de comum a mítica, e três conjuntos. Duas peças iguais em conjunto dão +25 PV, quatro acrescentam +10 de ataque e seis dão ainda +50 PM. O refino consome 1 minério e 5 × o próximo nível em moedas. O limite é +15. Um encanto substitui o anterior. Os espaços de runas são permanentes. Reciclar destrói a peça e devolve minério.
4. Na aba Treino, escolha uma das duas subclasses no nível 2 e uma técnica de classe no nível 3. As escolhas são permanentes. Novos graus são liberados nos níveis 4, 6 e 8. O treino de espadas, machados, arcos e magia aumenta o ataque conforme a arma usada. Escudos aumentam vida e mitigação contra monstros. Mineração, pesca e corte de madeira melhoram o rendimento. Preparar tinta e poções treina alquimia para melhorar a cura das poções.
5. No Atlas, explore os cinco biomas. Clique em peixes e troncos para obter materiais da forja. Durante a noite, novos monstros dão experiência extra. A cada dez minutos, as cidades passam por dois minutos de invasão. Os três andares da gruta são compartilhados. Limpe os inimigos para liberar a descida antes do reaparecimento.
6. A Caldeira Rubra tem PvP aberto. Na derrota, perde-se um quarto da essência da bolsa, arredondado para cima. Atravesse a borda oeste até x < −190 e use Atlas → Voltar ao bosque. A aba Guerras permite declarar guerra e disputar castelos. Conquistar exige 12 segundos sem rivais. As vendas pagam 5% de imposto, arredondado para baixo, quando há castelo ocupado. O tipo de item define o castelo beneficiado. A receita vai ao primeiro membro da guilda controladora.
7. Na aba Arena, entre em uma fila de 1×1, 2×2 ou 5×5. As equipes são preenchidas por ordem de entrada. A partida termina por eliminação ou em três minutos pelo número de sobreviventes. Após seis segundos sem comunicação o participante deixa de contar como sobrevivente. O placar reinicia mensalmente, em UTC. Não há perda de essência na arena. A aba HUD salva preferências no navegador.

## Servidor dedicado

- Com Docker Compose, defina uma senha longa e aleatória na variável VALDORA_DB_PASSWORD e execute `docker compose up --build -d`. O serviço ouve em 127.0.0.1 na porta 3000 por padrão. É possível definir VALDORA_PORT para mudar a porta. O arquivo Compose habilita contas obrigatórias e persiste o PostgreSQL em volume. Use `docker compose down` sem a opção de apagar volumes. Para disponibilizar fora do computador, configure um proxy HTTPS, SECURE_COOKIE=1 e TRUST_PROXY=1 antes de expor o serviço. Veja [Rede e operação](../docs/REDE-E-OPERACAO.md).
- Sem Docker, execute `npm ci` para instalar pg. Defina DATABASE_URL ou as variáveis PGHOST, PGUSER, PGPASSWORD e PGDATABASE antes de iniciar o servidor. Use uma base dedicada. A aplicação mantém as tabelas de jogo em SQLite em memória e grava uma cópia JSONB do estado no PostgreSQL a cada dois segundos e ao encerrar com SIGTERM ou Ctrl+C. Se o banco cair, o jogo continua em memória e volta a gravar quando a conexão retorna. Uma trava impede dois processos de controlarem o mesmo reino. O modo PostgreSQL começa com um reino independente. Não importa automaticamente a base SQLite.
- Faça backup do arquivo SQLite com o processo parado ou use pg_dump no modo PostgreSQL. Restaure o backup com o servidor parado. As credenciais usam scrypt com salt individual. O servidor valida movimento, recarga, recursos, compras, equipamentos, alvos e frequência de ações. A proteção é básica e não detecta automação sofisticada. O servidor é de processo único. Não foi dimensionado para milhares de conexões.
- Para testes locais, sem variáveis de conexão com produção, execute `npm test`. Os scripts usam as portas 3397 e 3398. Os testes não devem apontar para o banco dos jogadores.

## Guia dos sistemas anteriores


## Primeira jornada

Escolha sua raça, classe e aparência. Humanos recebem 15 de vida e elfos recebem 20 de mana. Os atributos da criação já incluem os bônus. Para escolher outro personagem, abra B e use Trocar herói.

- Caminhe com WASD ou clique no chão. Clique nos inimigos para se aproximar e atacar. As teclas 1 a 4 usam habilidades da classe. A tecla 5 consome uma poção. Use 6, 7, 8, 9, 0 e - para as runas.
- Clique em cristais e flores para colher minério e ervas. Derrote limos para obter essência. Em C, crie tinta e pedras lisas, depois fabrique runas de fogo. A cada cinco fabricações o ofício sobe um nível. Melhorias de equipamento são permanentes e cumulativas.
- Use B para distribuir pontos após subir de nível. As escolhas são permanentes. O treino com ataques aumenta o dano e a coleta repetida aumenta o rendimento.
- Abra M para consultar a região, H para o guia e Enter para conversar. O minimapa segue os eixos do mapa. No cenário inclinado, siga a estrada para baixo e à direita para chegar à ponte.
- Os limos azuis oferecem o dobro de experiência. Depois da faixa vermelha na margem leste, há limos vermelhos com o triplo de experiência e PvP livre. Ataques em área podem acertar outros jogadores nessa região. A derrota devolve você ao bosque sem perda de itens.

## Salvamento e limitações

O servidor grava valdora.sqlite na pasta de execução a cada dois segundos e ao desconectar. Personagens convidados dependem das chaves locais. Contas cadastradas permitem recuperar os personagens vinculados. Não compartilhe as chaves nem o banco de dados.

Protótipo para testes locais em ambiente confiável. O modo convidado usa identificadores locais. A moderação da equipe é básica e o servidor não foi dimensionado para grandes populações. Os limos do bosque permanecem em posições fixas e atacam por proximidade. A movimentação por clique segue uma linha direta. Para contornar obstáculos, use WASD ou clique em pontos intermediários.

## Expansão • Fronteiras

- **V — Mercado**. Escolha o item, a quantidade e o preço total do lote. O mercado reserva o estoque até a venda ou retirada. Cada personagem pode manter dez lotes. O vendedor recebe as moedas mesmo que esteja desconectado. As melhorias básicas de equipamento ficam vinculadas ao herói.
- **G — Guildas**. Funde uma guilda ou entre em uma das guildas abertas. Só o líder, marcado com ♛, declara guerra, fecha a entrada, expulsa e passa a liderança. Membros da mesma guilda não causam dano entre si. O Forte do Sol fica a leste da ponte. Mantenha apenas a sua guilda no círculo por 12 segundos para ganhar 5 moedas extras por monstro enquanto controlar o território. A entrada de outra guilda interrompe a captura.
- **J — Expedições**. As duas masmorras são salas cooperativas compartilhadas. Derrote os três sentinelas antes de atacar o chefe. O intervalo padrão de retorno dos inimigos é de 45 segundos e pode ser alterado pelo administrador. Use J para retornar ao bosque.
- **Chefes mundiais**. Procure os losangos dourados no mapa. Tharos vive a noroeste da cabana e Vesper a sudeste do forte, em área PvP. O intervalo padrão de reaparecimento é de 90 segundos e pode ser alterado pelo administrador. Para participar da recompensa, cause dano nos últimos 25 segundos e permaneça a até 240 unidades na mesma região.
- **Equipamento raro**. Cada chefe concede um núcleo ancestral e tem 25% de chance de conceder uma peça por participante elegível. Com dois núcleos e ofício 3, fabrique uma Lâmina da aurora (+12 ataque), Manto abissal (+40 vida) ou Selo de âmbar (+40 mana). Os bônus são automáticos e não se acumulam entre cópias iguais. Você pode negociar cópias extras.
- Heróis antigos mantêm o progresso usando o mesmo arquivo valdora.sqlite e o mesmo endereço no navegador. Pare o servidor e faça uma cópia do banco antes de atualizar. Ofertas, guildas e posse do forte persistem. A vida dos inimigos e os temporizadores de captura reiniciam junto com o servidor.

Execute `node test.mjs` na pasta do jogo para testar com dois heróis em uma base temporária na porta 3397. O teste aumenta os níveis diretamente nessa base para validar os encontros em pouco tempo.

## Cidades e sinergias

Pressione T ou clique em Cidades. Viaje para a Vila do Cedro ou o Porto da Lua e clique nos NPCs ou selecione o serviço pelo menu. As duas cidades oferecem os mesmos serviços. Feche os painéis com Esc.

- Yara ensina Ferreiro, Alquimista ou Runista. A primeira escolha é gratuita e cada troca custa 30 moedas. A profissão aumenta a produção de lingotes, poções ou runas, respectivamente.
- Ivo vende ingredientes e consumíveis em lotes de uma ou cinco unidades. Lia oferece contratos repetíveis de combate, coleta e fabricação por 55 moedas e 65 XP. Apenas ações após a aceitação contam.
- Use o banco para guardar ouro e itens. O baú é individual e também pode ser acessado na sua casa. Melhorias básicas são vinculadas. Guardar um equipamento raro retira seus bônus se não houver outra cópia na bolsa.
- O Corcel é concedido automaticamente no nível 3. O Alce exige nível 5, dois contratos concluídos com Lia e 45 moedas. A raposa e a coruja custam 45 moedas cada. Ative uma montaria e um pet ao mesmo tempo. O corcel aumenta a velocidade em 50%. O alce aumenta a velocidade em 37,5% e regenera 2 PV extras por segundo quando não há dano de monstros. Use Shift + R para chamar ou dispensar a última montaria escolhida. Montarias funcionam no bosque, na selva, nas dunas, na tundra e no pântano. O Lobo de geada exige nível 8, 180 moedas e doze lobos glaciais no bestiário. O Draco de cinzas exige nível 12, dois mistérios resolvidos, 300 moedas e dois núcleos ancestrais. A raposa dá um recurso extra por coleta. A coruja recupera 2 PM extras por segundo.
- O serviço de imóveis vende uma casa por personagem, por 120 moedas. Visite-a pelo menu de cidades para acessar o baú e descansar. A casa começa privada. Clique em um dos seis pedestais para expor ou retirar uma peça da mochila. A peça precisa estar desequipada e ocupa o pedestal até a retirada. Para retirar, deixe uma vaga livre na mochila. Em Imóveis, escolha Abrir visitas para mostrar a coleção enquanto estiver online. Outros personagens encontram a casa em T → Cidades nos centros urbanos. Cada visitante explora uma cópia individual da galeria sem acesso ao baú. Magias de apoio e disparos não atravessam para outras cópias, inclusive quando os personagens visitam a mesma coleção.
- Em Procurados, consulte os alvos online. Abater um jogador sem recompensa fora de legítima defesa aumenta a recompensa pela sua cabeça em 50 moedas. O jogador atacado pode revidar contra o agressor por 30 segundos. Abater um procurado limpa a marca e transfere a recompensa, paga com o ouro da bolsa e do banco dele. Vencer o mesmo rival em menos de 10 minutos não rende ouro, XP nem honra. O valor da recompensa persiste fora da sessão.
- Passe o mouse ou use Tab na barra de habilidades ou sobre os equipamentos em B e C. Um losango preenchido indica efeito ativo e um círculo vazio indica requisito pendente. Cada tooltip mostra os efeitos usando os atributos atuais. O dano exibido é anterior à redução de PvP e à proteção do defensor. Os bônus percentuais de dano são somados antes do arredondamento final.
- Para experimentar, aprenda Ferreiro, fabrique duas vezes lingotes, uma vez pedras lisas e duas vezes poções. Com ofício 2, fabrique a arma. A segunda habilidade recebe +10% por Têmpera. Acertar a runa de gelo (tecla 7) adiciona 35% à próxima segunda habilidade (tecla 2) por até quatro segundos.

Testes adicionais: execute `node life.test.mjs` para conferir serviços, progressão, justiça e efeitos temporários. O teste `node test.mjs` também confere o dano calculado para as tooltips contra a vida perdida no servidor.

## Dependências da imagem

O Dockerfile instala o driver PostgreSQL e suas dependências com `npm ci --omit=dev --ignore-scripts`, a partir de `package-lock.json`. A construção precisa de acesso ao registro npm. O modo local com SQLite não usa esse driver.

## Versão 0.8 • Forja de Selos

Abra N → Forja. O primeiro desbloqueio desconta materiais e rende 10 XP. Trocar ou remover um selo é grátis. Apenas um fica ativo por personagem e afeta todos os disparos de mira, inclusive os criados no editor. O efeito é calculado ao disparar. Passe o mouse sobre Y ou U para conferir os valores finais.

- Brasa viva usa uma runa de fogo e duas essências. Aumenta o dano em 15%, ou 20% com uma peça de Brasa equipada.
- Lua glacial usa duas runas de gelo e quatro essências. Exige três lobos glaciais no bestiário. Amplia o raio ou a largura em 30%, ou 40% com Orvalho.
- Véu do vazio usa uma runa do vazio e duas essências. Economiza 20% da mana, ou 30% com Eclipse.

O administrador pode ajustar custos, requisitos e efeitos em /admin → Editor → Selos. Mudanças de efeito valem também para personagens que já têm o selo. Excluir um selo remove seu efeito sem reembolso.

### Combate elemental

Use Tab para selecionar um inimigo. O painel mostra armadura, resistência e fraqueza. Uma habilidade ofensiva, runa ou magia de mira deixa uma marca por quatro segundos. Um aliado de outra classe pode consumi-la com o tipo complementar, em qualquer ordem. Golpes básicos e ataques do servo não alteram marcas. Um golpe incompatível substitui a marca. Na arena, a combinação exige a mesma equipe.

| Combinação | Tipos |
| --- | --- |
| Choque térmico | Fogo e gelo |
| Tempestade | Gelo e raio |
| Crepúsculo | Sombra e luz |
| Aço condutor | Físico e raio |

O golpe final ganha 30% contra criaturas e 15% contra jogadores. A magia Q do Arcanista aplica fogo, a do Patrulheiro aplica gelo, a do Guardião aplica físico e a do Templário aplica luz. As demais aplicam sombra. Magias de mira em linha aplicam raio e as circulares aplicam fogo.

Os atributos antigos são preservados. Em B, cada ponto de Precisão adiciona 1% de chance de crítico, cada ponto de Perfuração ignora um ponto percentual de armadura e cada ponto de Égide reduz o dano elemental em 1%. Críticos multiplicam o dano por 1,5 em PvE e 1,25 em PvP antes das defesas. Com duas peças de Brasa, Orvalho ou Eclipse, o personagem recebe respectivamente 5% de crítico, 5% de Égide ou 5 pontos de Perfuração. Peitorais oferecem entre 5% e 15% de armadura. Armadura protege contra dano físico e Égide contra elementos.

Criaturas com afinidade recebem 25% menos dano de seu elemento e 20% mais do elemento indicado como fraqueza. Por exemplo, use fogo na Tundra e gelo nas Dunas. As explosões das criaturas usam o elemento da região. O dano de proximidade é físico.

### Tempestário e a estrada oeste

A oitava classe usa cajado e raio. O Tempestário conjura disparos de mira 20% mais rápido. No nível 2, escolha Fulminante para +20% de dano em linha ou Tecelão dos ventos para +25% de raio nos círculos. As especializações se aplicam também aos disparos configurados no editor. Q ativa Anel do trovão. Combine com gelo ou dano físico de um aliado de outra classe.

Y prepara Lança prismática (14 PM, alcance 208, largura 30, recarga 3 s) e U prepara Chuva estelar (25 PM, alcance 175, raio 61, recarga 6,5 s) no catálogo inicial. N → Mira lista os disparos atuais. Clique para lançar. Esc ou botão direito cancelam a mira. O marcador mostra os alvos no instante da mira. O servidor calcula o acerto de até 12 inimigos após a conjuração e o atraso do impacto. Mover-se durante a conjuração interrompe o disparo.

Siga a estrada a oeste do bosque. O Vale dos Raios começa depois de X −580 e as Ruínas do Farol depois de X −855. O limite ocidental passou a X −1060. Os 20 inimigos e 20 pontos de coleta aparecem no mapa M. Fagulhas e Vigias resistem ao raio. Use sombra ou peça ajuda para combinar ataques.

### Rotas de Éldor

Abra o mapa com **M** e escolha uma rota local para caminhar até a saída. Ao chegar, pressione **P** ou clique na passagem. O percurso entre zonas usa uma transição imediata. Os atalhos antigos continuam disponíveis.

- O Bosque leva à Vila do Cedro e ao Porto da Lua. Há uma estrada entre as cidades. Clique nas fachadas para acessar seu lar ou uma galeria aberta. Cada bairro mostra até três fachadas. O painel de cidades lista as demais galerias abertas de jogadores online.
- Na Vila ou nas Ruínas do Farol, entre na Gruta I. Derrote os guardiões de cada andar para descer.
- No Porto, embarque para a Selva de Jade ou a Tundra Azul. Em terra, siga as passagens entre Selva, Dunas, Tundra e Pântano. Há uma criatura regional em cada uma das oito zonas de caça e grutas.
- Pressione **O** para mirar o disparo exclusivo da classe. Clique para lançar ou use **Esc** para cancelar. **Y** e **U** continuam disponíveis. Consulte a aba de mira em **N** para conferir os detalhes.

O endpoint público de leitura `GET /version` informa a versão, a revisão Git detectada no início do processo (quando disponível), o número de classes e o de rotas de ida e volta.

### Vigília do Sul

No bosque, abra **M** e escolha **Caminhar para o sul**. A estrada segue até os Campos de Âmbar sem mudar de mapa. Se estiver além do rio, volte à margem oeste pela ponte. A ponte do sul leva à zona PvP e à Torre da Vigília (450, 655). As demais regiões continuam usando passagens.

**B** abre a ficha de talentos. Nos níveis 3, 6 e 10, escolha um bônus permanente para a magia de **O**. O último exige pelo menos uma escolha prévia no mesmo ramo. Os pontos das especializações continuam separados.

Em **I → Guerras**, consulte as campanhas de 30 minutos. Uma guilda precisa ficar 15 segundos sem rivais na torre para capturar. Para tomar a torre de outra guilda, declare guerra. A cada 30 segundos sem disputa, o domínio rende 1 ponto mais 1 por castelo da Caldeira. A guilda da torre ganha 2 unidades extras em cada coleta nos Campos. Em caso de empate, a campanha termina sem vencedor.

### Hospedagem com HTTPS

Em um servidor com Docker Compose v2, configure o DNS de um domínio para o servidor e libere TCP 80 e 443. Crie um arquivo local `.env` com permissão 600 no diretório bosque. Defina VALDORA_DOMAIN com o nome do domínio sem protocolo e VALDORA_DB_PASSWORD com uma senha aleatória longa. Não envie esse arquivo ao GitHub.

```sh
docker compose -f compose.yaml -f compose.public.yaml config -q
docker compose -f compose.yaml -f compose.public.yaml up -d --build
docker compose -f compose.yaml -f compose.public.yaml ps
```

O Caddy solicita certificados automaticamente. O jogo exige contas e usa cookies seguros. A porta 3000 fica restrita ao host. Verifique `/version` pelo domínio e siga o primeiro acesso de administrador. A imagem Docker não contém o histórico Git, então o campo revision pode ficar nulo. Use uma única instância do jogo. O volume PostgreSQL inicia um mundo separado do SQLite da prévia. Antes de atualizar, salve uma cópia externa do banco.

```sh
umask 077
docker compose exec -T postgres pg_dump -U valdora -Fc valdora > "valdora-$(date +%Y%m%d-%H%M%S).dump"
```

### Expedição ao Farol

No nível 3, fale com Lia na Vila do Cedro (**T → Contratos** ou **K → Expedição ao Farol**). Saia para o Bosque e siga a estrela azul na estrada do oeste. Passar pelo Vale dos Raios libera o Sentinela de Aster, nas ruínas. O Corcel é opcional, mas agiliza o percurso.

O guardião é um encontro solo, separado para cada personagem. Saia do círculo vermelho antes da descarga. A barreira reduz o dano recebido e pode ser quebrada acertando dois elementos compatíveis em até 6,5 segundos. Com o catálogo padrão, use a Lança prismática (**Y**) e a Runa de gelo (**7**) para formar Tempestade. Nesta luta a combinação pode ser feita por um único herói; as combinações normais do jogo continuam exigindo dois heróis de classes diferentes.

Ao derrotar o guardião, volte a Lia para receber 140 moedas, 160 XP e o título da expedição, que fica registrado em **K**. As etapas e a entrega são salvas; se abandonar a luta antes de vencer, você pode recomeçá-la sem refazer a viagem ao Vale.

## Chat, amigos e Casa de Leilões

- **Enter** abre o chat. Use **Geral**, **Local** (até 240 unidades no mesmo espaço), **Guilda**, **Comércio** ou **Sussurros**. **Sistema** mostra avisos. O histórico de conversa é temporário, e sussurros só são entregues aos dois amigos conectados. O chat respeita silenciamentos da equipe.
- Abra **Amigos** no chat para procurar heróis online pelo nome, enviar e aceitar pedidos, ver presença e sussurrar. Pedidos duram sete dias. Amizades e bloqueios pertencem ao herói e continuam após reconectar. Bloquear também remove a amizade e oculta mensagens desse herói.
- **V** abre a Casa de Leilões. Anuncie materiais da mochila por preço fixo ou crie um leilão de 12, 24 ou 48 horas. O preço é do lote inteiro em ouro do jogo. Em leilão, pode haver um preço opcional de compra imediata.
- O item anunciado sai da mochila até a venda ou devolução. O maior lance fica reservado, e o ouro de quem foi superado volta à carteira. No vencimento, o vencedor recebe o lote e o vendedor recebe o ouro, respeitando a regra de taxa dos castelos. Sem venda, o lote volta ao vendedor. A entrega funciona mesmo se os jogadores estavam offline. Lotes com lance não podem ser retirados.
- O servidor mantém os anúncios de preço fixo que já existiam, com as condições antigas. As ofertas, reservas, amizades e entregas usam a persistência existente, sem migração manual. Faça backup antes de atualizar. **Não há transações com dinheiro real.**

### Crônicas dos Imortais

Nova campanha de três capítulos: nove NPCs lendários, quatro errantes, oito testemunhos e três confrontos privados. Veja [o guia das Crônicas](../docs/cronicas-dos-imortais.md).
