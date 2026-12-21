# Códice de Éldor · Atualizações do jogador

Este registro acompanha a branch compartilhada do Valdora. Ao mudar uma regra que o jogador vê (interface, conteúdo, balanceamento ou progressão), atualize a seção correspondente no Códice e registre aqui a alteração no mesmo PR/commit. No PDF, mantenha a distinção entre o que passou no playtest e o que foi publicado.

## 20/12/2026 · Ações por toque

O botão **Ações** aparece no navegador quando a entrada principal é por toque, depois que você entra com um personagem. Não muda a barra de habilidades, a movimentação ao tocar no mapa nem os atalhos do teclado.

| Botão | O que faz |
| --- | --- |
| Alternar alvo | Seleciona/cicla inimigos próximos da mesma área, como Tab. |
| Atacar alvo | Avança e inicia o ataque automático contra o alvo atual, como Espaço. |
| Travessia | Usa a passagem se você estiver perto; do contrário, abre o mapa, como P. |
| Montaria | Chama/dispensa a favorita; abre o estábulo se não houver favorita, como Shift + R. |
| Missões | Abre os capítulos e a expedição, como K. |
| Diário | Abre as diárias, o bestiário e os dados da sessão, como L. |

Ao tocar em uma magia de mira, toque no chão para confirmar ou use **Cancelar magia**. O botão também interrompe uma conjuração em andamento, como Esc. As permissões de combate, montaria e passagem continuam sendo conferidas pelo jogo.

É uma melhoria do cliente web, não um aplicativo nativo. O comportamento em celulares físicos ainda precisa de playtest próprio.

## 21/12/2026 · Grimório de Ofício

**Como aprender.** Entregue a Maia os capítulos **Sinais na trilha (I)** e **Marcos de Éldor (II)** para revelar, respectivamente, o primeiro e o segundo tomo da sua classe. Não há sorte, nível de ofício mínimo nem ponto de talento. O marco de capítulo é pessoal; os demais ingredientes são materiais existentes, negociáveis quando aceitos pela Casa de Leilões. No Cedro ou no Porto, abra **C → Oficina → Grimório de Ofício**. Fabricar consome materiais e ouro e ensina o tomo permanentemente, sem deixar um item comerciável na bolsa.

**Como usar.** O primeiro tomo aprendido equipa automaticamente. Depois você pode alternar os dois em uma cidade, fora da fila. Há **uma única vaga de playtest**, numa faixa acima da barra original. Pressione **;** ou toque a faixa, depois aponte para o chão. **Esc** ou **Cancelar magia** aborta a mira/conjuração. A classe conserva todas as habilidades iniciais. O Grimório funciona fora da arena e de zonas de PvP; não há bônus aplicável exclusivamente a partidas. Caídos não podem conjurar.

**Balanceamento.** A tabela exibe o custo e a recarga nominais do catálogo. A ficha mostra custo, alcance, dano/cura/guarda, tempo de conjuração, impacto e escalas do herói. Tomos físicos usam Força, mágicos usam Intelecto; Agilidade afeta tempo e recarga, Foco o custo, Expansão a área e Domínio a conjuração e alguns efeitos. A guarda do tomo dura 4 s e só protege do próximo golpe de monstro, limitada a 65% desse golpe. Imobilizações não prendem chefes nomeados nem a Sentinela do Farol. As habilidades de Raio podem participar das reações normais, mas não substituem a Fenda elétrica e não acionam sua Maestria. Selos de mira não se aplicam a tomos. Números desta fase são de playtest.

| Classe | Cap. | Tomo | Reagentes + ouro | PM / recarga | Efeito |
| --- | --- | --- | --- | --- | --- |
| Guardião | 1 | Juramento de Aço | 8× Minério, 4× Essência, 2× Lingote + 35 ouro | 17 / 10.5 s | Protege o aliado mais próximo do centro, ou você se estiver na área. Absorve parte do próximo dano de monstro em até 4 s. |
| Guardião | 2 | Fenda de Ferro | 12× Minério, 8× Essência, 3× Lingote + 55 ouro | 20 / 8.8 s | Golpe físico em linha que prende os monstros atingidos. |
| Arcanista | 1 | Brasa Contida | 8× Erva, 4× Essência, 2× Tinta + 35 ouro | 22 / 9.5 s | Explosão de Fogo com atraso para acertar grupos reunidos. |
| Arcanista | 2 | Fio Ígneo | 12× Erva, 8× Essência, 3× Tinta + 55 ouro | 17 / 7.8 s | Risca uma linha de Fogo e devolve 20% do dano como vida. |
| Patrulheiro | 1 | Armadilha de Âmbar | 6× Minério, 6× Erva, 2× Pedra lisa + 35 ouro | 15 / 9.3 s | Coloca uma armadilha que dispara após o atraso e imobiliza quem estiver na área. |
| Patrulheiro | 2 | Flecha de Cerco | 10× Minério, 9× Erva, 4× Pedra lisa + 55 ouro | 21 / 9.3 s | Disparo estreito de Gelo de alcance longo que atravessa a linha. |
| Assassino | 1 | Corte Fantasma | 5× Erva, 6× Essência, 2× Tinta + 35 ouro | 16 / 8.5 s | Corte de Sombra em linha que devolve 24% do dano como vida. |
| Assassino | 2 | Selo de Emboscada | 8× Erva, 10× Essência, 3× Tinta + 55 ouro | 19 / 9.7 s | Corta em área curta e impede brevemente que os inimigos se movam. |
| Templário | 1 | Abrigo da Alvorada | 9× Erva, 4× Essência, 2× Pedra lisa + 35 ouro | 24 / 11.2 s | Cura você e aliados na área. |
| Templário | 2 | Martelo da Vigília | 13× Erva, 8× Essência, 4× Pedra lisa + 55 ouro | 21 / 9.8 s | Golpe de Luz em linha e fonte de marca para reações elementais. |
| Ocultista | 1 | Oferenda da Noite | 7× Erva, 6× Essência, 2× Tinta + 35 ouro | 20 / 10.4 s | Dano de Sombra em área com dreno de 20%. |
| Ocultista | 2 | Pacto de Seda | 10× Erva, 10× Essência, 3× Tinta + 55 ouro | 19 / 10.8 s | Protege o aliado mais próximo do centro, ou você se estiver na área. A proteção vale contra o próximo golpe de monstro em até 4 s. |
| Necromante | 1 | Corrente de Ossos | 7× Minério, 6× Essência, 2× Pedra lisa + 35 ouro | 18 / 10 s | Linha de Sombra que imobiliza os monstros por um curto período. |
| Necromante | 2 | Colheita dos Ossos | 10× Minério, 10× Essência, 4× Pedra lisa + 55 ouro | 23 / 11.5 s | Explosão de Sombra com dreno de 18%. Não invoca um servo. |
| Tempestário | 1 | Condutor de Raios | 8× Minério, 5× Essência, 2× Lingote + 35 ouro | 22 / 10.4 s | Coloca um condutor no chão que pulsa uma vez em Raio e pode deixar marca. Não ativa a Maestria da Fenda elétrica. |
| Tempestário | 2 | Corte Boreal | 11× Minério, 9× Essência, 3× Lingote + 55 ouro | 19 / 10 s | Disparo de Gelo em linha que imobiliza e prepara reações. Não conta como assinatura. |

## 21/12/2026 · Ficha de equipamento e bolsa flutuante

**Ficha do herói (B).** O retrato usa o mesmo pixel art do jogo e mostra o equipamento de verdade. Os seis encaixes são Elmo, Peitoral, Luvas, Arma, Botas e Anel; cores indicam raridade e os espaços vazios continuam visíveis. A ficha resume ataque, vida, mana, armadura e peças dos conjuntos ativos. Clique em **Atributos e talentos** para abrir a ficha de progressão; **Forja de conjuntos** leva ao Arsenal da Jornada, que continua permitindo forjar, refinar, encantar, gravar runas e reciclar.

**Bolsa (F2 ou botão Bolsa).** É uma janela separada que não fecha ao clicar no mapa. Arraste a barra do título com mouse ou toque. Para mover pelo teclado, dê foco ao botão de arraste e use as setas. **Fixar** mantém a bolsa aberta ao pressionar Esc ou recarregar a página; **×** fecha, e **↺** restaura a posição. A posição é lembrada neste navegador. A bolsa tem abas de equipamentos e materiais/consumíveis. A capacidade de 36 peças conta tanto as guardadas quanto as equipadas; materiais empilháveis ficam à parte.

**Equipar ou comparar.** Selecione uma peça e clique em **Equipar**. No desktop, também dá para arrastar uma peça da bolsa até o encaixe correto da ficha. Passe o cursor sobre a peça para ver a comparação de atributos; no celular, selecione e expanda **Comparar atributos**. Para remover uma peça, selecione-a na ficha e clique em **Desequipar**. A troca continua sendo validada pelo servidor.

## 21/12/2026 · Passada do Corcel

**O Corcel é o primeiro teste de movimentação visual mais fluida.** Entre respostas do servidor, o cliente interpola a posição confirmada do Corcel sem prever passos extras. Cavaleiro, sela, seleção, sombra e câmera acompanham a mesma pose. A cadência vem da distância percorrida: há uma transição curta ao ganhar ritmo e a passada assenta ao parar, em vez de galopar parado. As curvas acompanham a direção do movimento desenhado, com uma zona neutra para evitar viradas falsas perto do eixo vertical.

Velocidade, caminho, colisões e combate permanecem no servidor. Imobilização, queda, teleporte e troca de mapa descartam a transição e usam a posição confirmada. Não muda como montar ou desmontar (**Shift + R**). Nesta primeira fase, a mudança valia só para o Corcel. Veja a atualização abaixo para as outras montarias.

**Ajuste de virada do Corcel.** Na diagonal quase vertical, mantenha o perfil anterior: correções curtas para esquerda ou direita não espelham mais a montaria. Uma inversão lateral sustentada vira o conjunto uma vez; ao parar, o Corcel conserva a orientação. A troca entre as passadas de caminhada e galope também não oscila no limiar. O retrato continua usando dois perfis laterais, com o cavaleiro preso à sela, sem adicionar ângulos fictícios nem mudar a simulação.

## 21/12/2026 · Vínculo e habilidades das montarias

A suavização de passada, posição e virada lateral agora vale para **Corcel, Alce, Lobo de Geada e Draco de Cinzas**. O cavaleiro acompanha a sela, pequenas correções na diagonal não espelham o conjunto e o perfil permanece ao parar. Isso não altera as colisões nem cria novos ângulos de arte. Raposa e Coruja continuam sendo pets, com os efeitos anteriores.

### Evolução por montaria

Cada montaria começa no **Vínculo 1**. Cavalgar em regiões PvE soma a distância efetivamente percorrida no servidor àquela montaria, sem contar teleporte, montaria parada ou passos bloqueados. O Vínculo é salvo por personagem e independente para cada espécie. Abra **Cidades → Estábulo** para consultar a velocidade atual, a barra de progresso e a habilidade.

| Vínculo | Distância total | Bônus sobre a velocidade-base da montaria |
|---|---:|---:|
| 1 | 0 | 0% |
| 2 | 800 | +4% |
| 3 | 2.400 | +8% |
| 4 | 4.800 | +12% |

Não custa ouro nem muda os requisitos de aquisição. O bônus do Vínculo e as novas passivas de deslocamento não valem na fronteira PvP; as velocidades-base continuam lá. Arena não recebe bônus nem progresso.

### Passivas

**Na fronteira PvP**, você mantém os bônus de velocidade da montaria enquanto o próximo passo terminar na área segura, mesmo ao cavalgar em diagonal rumo à zona de combate. Se o passo com bônus cruzaria a fronteira, a montaria usa a velocidade-base nesse passo.

- **Corcel · Galope de Estrada:** +8% sobre a velocidade-base após 120 unidades cavalgadas sem parar no Bosque, fora da fronteira. Perde o embalo ao parar ou trocar de mapa.
- **Alce · Repouso Silvestre:** mantém a recuperação de +2 PV/s de antes enquanto montado, sem inimigos próximos.
- **Lobo de Geada · Passo Boreal:** +12% sobre a velocidade-base na Tundra Azul.
- **Draco de Cinzas · Escamas de Cinza:** reduz em 25% o dano de proximidade dos monstros na Selva de Jade, Dunas de Sol, Tundra Azul e Pântano Violeta, antes das outras defesas. Não protege de golpes, magia ou dano de outros jogadores.

Vínculo e passivas de velocidade somam seus percentuais sobre a mesma base; por exemplo, um Lobo no Vínculo 4 recebe +24% sobre sua própria velocidade-base quando cavalga na Tundra.

## 21/12/2026 · Estradas vivas e novos desafios

### Moradores e Cael, o andarilho

**Bento, guarda**, e **Nara, mensageira**, circulam pela Vila do Cedro. **Ina, pescadora**, e **Rui, carregador**, percorrem o Porto da Lua. Toque ou clique em um deles: se estiver longe, o herói se aproxima; o diálogo aparece enquanto estiver ao alcance. Os serviços fixos, como Banco, Estábulo e Lia, não mudam de lugar.

**Cael** anda entre Vila do Cedro, Bosque de Éldor e Porto da Lua. Abra **Missões (K) → Cael, andarilho** para ler a pista do trecho atual. Se estiver na mesma área, procure o losango vazado no mapa. Aceite e entregue cada uma das três missões perto dele. A contagem inicia na aceitação, e a recompensa fica registrada por herói.

| Missão | Objetivo | Recompensa única |
| --- | --- | --- |
| Rastros na estrada | Derrotar 3 monstros | 35 ouro + 45 XP |
| O herbário de Cael | Completar 3 coletas | 45 ouro + 55 XP |
| Suprimentos de viagem | Fabricar 2 receitas na Oficina | 55 ouro + 65 XP |

### Farol em modo Desafio

Em **Missões (K) → Expedição ao Farol**, após concluir a expedição normal, fale com Lia na Vila do Cedro. Pode entrar sozinho ou com um grupo de até três heróis elegíveis. O desafio ocorre em uma instância separada, com limite de **12 minutos**. A variação alterna às segundas-feiras (UTC):

- **Tempestade de Aster:** alterne Gelo e Raio até 6,5 s entre aplicações. Use suas habilidades ou as lentes disponíveis no painel.
- **Focos da Vigília:** ocupe os círculos azuis em dois pulsos consecutivos. Fuja dos círculos vermelhos.
- A defesa do chefe retorna a 55% de vida. Cada variação guarda o melhor tempo pessoal. Concluir libera **Guardião do Farol** e uma insígnia ✦ opcional, sem bônus de combate nem de ouro.

### Mural de Encomendas

Em **Casa de Leilões (V) → Mural de Encomendas**, escolha um item fabricável, quantidade (1–20) e recompensa total em ouro. O ouro é reservado por até 24 h, com até cinco pedidos abertos por herói. Arma, Armadura e Amuleto de aprimoramento pessoal não são opções. Lotes e lances normais continuam separados no mesmo painel.

O artesão pode reservar um pedido por vez por até 15 min. **Produzir e entregar** usa os materiais e o nível de Ofício do artesão; o rendimento de profissão continua valendo e a sobra fica com quem fabricou. O artesão recebe o ouro imediatamente, e a mochila do comprador recebe os itens na próxima conexão se ele estiver offline. Cancelar um pedido sem reserva ou deixá-lo vencer restitui o ouro integralmente.

### Caravanas de Âmbar

A partir do **nível 3**, abra **Cidades → Caravana de Âmbar** e procure a carroça no portão oeste da Vila do Cedro. O primeiro inscrito abre uma espera de 20 s. Escolte sozinho ou com outros heróis; quem encontrar a caravana no caminho pode se juntar a ela. A rota passa pelo Bosque e chega aos Campos de Âmbar.

Durante a **emboscada**, derrote as vespas. Na **avaria**, aproxime-se da carroça e escolha **Reparar**: o trabalho leva 2,6 s e pode ser interrompido. Siga com o comboio, participe de pelo menos um incidente e esteja perto na chegada; é preciso ter acompanhado a carroça em movimento por pelo menos 9 s. A viagem tem limite de 3 min e os embarques reabrem 3 min após o desfecho.

Enquanto você está inscrito e perto da carroça em campo, o batedor limita o dano periódico por contato de monstros a **3 PV por pulso**. Isso não reduz ataques marcados, dano à carroça ou PvP.

A conclusão elegível dá **3 Resinas de Âmbar, 65 ouro e 95 XP**. A resina é negociável. Na Oficina, combine **3 resinas e 1 Tinta** para criar o **Estandarte de Âmbar**, cosmético equipado pelo Estábulo na cidade. Nos primeiros tomos de cada classe, uma receita alternativa usa duas resinas no lugar de duas unidades do ingrediente principal; as receitas originais continuam disponíveis.

## 21/12/2026 · Vigília Viva

Abra **Cidades (T) → Vigília Viva** para acessar a caravana, a guerra da torre ou o desafio do Farol. Os atalhos antigos continuam funcionando. Este pacote está na branch de playtest, não em produção.

### Âmbar: abastecimento ou resgate

- **Entrega:** as recompensas da escolta continuam **3 Resinas de Âmbar, 65 ouro e 95 XP**. Por **6 min**, qualquer herói na Vila do Cedro pode usar as duas receitas novas em **Oficina (C)**: **Provisões do Cedro** (1 Resina + 2 Ervas → 4 Poções) e **Kit de vigília** (1 Resina + 1 Pedra lisa → 5 Runas vitais).
- **Perda da caravana:** por **2 min**, procure o losango do acampamento nos Campos de Âmbar. Aproxime-se, entre no resgate, vença as **três Vespas vigias** e recupere a carga ficando parado por **2,2 s**. Os participantes elegíveis que estiverem próximos recebem **2 Resinas, 40 ouro e 65 XP** uma vez.
- **Contribuição:** causar pelo menos 10 de dano efetivo aos inimigos do evento, restaurar pelo menos 8 PV a outros participantes durante um incidente, reparar a roda ou recuperar a carga. Autocura e sobrecura não contam. Quem entrar a partir da emboscada pode contribuir e receber o prêmio sem cumprir os 9 s iniciais de escolta. Ainda é preciso estar por perto na conclusão. Escolta e resgate continuam PvE e não exigem guilda.

### Torre da Vigília: duas rotas e guerra opcional

Abra **Jornada (I) → Guerras**. Os postos **Rota da Guarita** (431, 494) e **Rota do Banhado** (495, 825) ficam na fronteira PvP já existente, sinalizados no minimapa e no mapa do jogo. Um herói de guilda pode retirar uma carga por vez e tem **75 s** para entregá-la no círculo da torre (450, 655). Cada entrega rende **2 pontos** à guilda mesmo sem controlar a torre; cada posto repõe a carga em **90 s** após uma entrega. Rivais em guerra nas proximidades podem impedir a retirada ou a entrega. Cair, desconectar ou deixar a área PvP cancela a carga.

Capturar a torre exige **15 s** sem rivais; para tomá-la de outra guilda é preciso estar em guerra com ela. O domínio sem disputa rende **1 ponto por 30 s**. Ao fim do ciclo de **30 min**, vence a guilda com mais pontos; empates não elegem novo vencedor. A última vencedora aparece no estandarte da torre, sem bônus de dano, coleta ou economia desta campanha. A Caldeira Rubra conserva suas próprias regras. O percurso PvE da Caravana de Âmbar fica separado.

O troféu de guilda fica no histórico: o painel mostra o total de vitórias e os membros das guildas campeãs têm um pequeno **⚑** junto ao nome. Já o estandarte do cenário mostra a vencedora mais recente. Nenhum dos dois dá bônus.

### Farol Veterano e tomos Eco

Em **Missões (K) → Expedição ao Farol**, fale com Lia na Vila do Cedro. Conclua a expedição e vença o Desafio normal antes de entrar no Veterano. Em grupo, todos precisam ter vencido. O limite continua **12 min** e **1 a 3 participantes**; a barreira volta aos **55%** de vida do Sentinela.

- **Ritual da Centelha:** alterne Gelo e Raio para quebrar a barreira. Ao aparecer o ritual, aproxime-se do Sentinela (até 60 unidades) e use **Interromper ritual** no HUD ou no painel de Missões antes da pulsação de **3,8 s**. Se falhar, saia do anel dourado: o pulso causa dano por perto e, sem barreira, pode recuperar até 6% da vida máxima do chefe, limitado à fase atual.
- **Focos Errantes:** acompanhe o círculo azul em movimento até o pulso de **5,5 s**. Proteja dois focos seguidos para abrir a barreira. Desvie das áreas vermelhas normalmente.
- A rotação muda às **segundas-feiras, 00h UTC**. Os tempos do modo Veterano são separados. A primeira vitória revela a insígnia **✷** e a receita **Eco** da sua classe em **Oficina → Grimório de Ofício**. São oito receitas novas (uma por classe), sem remover os 16 tomos anteriores.
- O Eco é uma opção **PvE** para a mesma vaga do Grimório: aumenta em cerca de 32% o raio ou a largura do primeiro tomo, mas perde cerca de um terço da potência por alvo, custa +3 PM e recarrega 1,7 s mais devagar. A receita custa **65 ouro** e **mais duas unidades de cada ingrediente** que o tomo base.

## 21/12/2026 · Companhias de Éldor

Reúna as três novidades em **Cidades (T) → Companhias de Éldor**. Isso não remove os atalhos de Crônicas, Missões ou Diário. Este pacote está na branch compartilhada de playtest.

### Mural de Grupos

Abra **Companhias de Éldor → Mural de Grupos** ou **Crônicas (N) → Grupo → Abrir Mural de Grupos**. Escolha Cripta das Raízes (nível 3), Farol em modo Desafio (expedição normal concluída) ou Farol Veterano (Desafio normal vencido). Você pode marcar **Primeira vez é bem-vinda** e indicar preferência por Vanguarda, Cura, Dano ou Qualquer papel. Nenhum papel é necessário para entrar.

O anúncio dura até **10 min** e recebe pedidos de vaga por até **2 min**. O líder decide quem convidar; quem recebe o convite tem **1 min** para aceitar. O Mural usa o grupo normal do jogo, com no máximo três heróis por anúncio. **Conferir se todos estão prontos** abre uma checagem de **45 s** que informa quem está pronto, quem ainda não está e quem não respondeu. A troca de integrantes invalida a checagem. Ela não teleporta nem muda as regras da expedição.

### Cripta das Raízes

Em **Missões (K) → Cripta das Raízes**, reúna-se com Lia na Vila do Cedro a partir do **nível 3**. A instância dura até **12 min** e aceita um herói no modo de aprendizado ou um grupo de **2 a 3 aventureiros**.

1. **Nó Ancestral:** aproxime-se das raízes e contenha as duas para desfazer a barreira. Solo, você tem **12 s** para alcançar a outra. Em grupo, **dois heróis diferentes** seguram as raízes dentro de **3,7 s**. Quando abrir, ataque o Nó e evite as marcas vermelhas.
2. **Sentinela das Lanternas:** fique no círculo quando vier o pulso. Solo, a lanterna ativa alterna de lado; em grupo, ocupe os **dois círculos ao mesmo tempo**. Se a proteção falhar, a Sentinela volta a usar a barreira.

A vitória concede o título **Vigia das Raízes**, registra o tempo separadamente para solo e grupo e revela a receita **Lanterna de Raiz**. Em uma cidade, use o painel da Cripta para fabricar uma única lanterna com **3 Minérios, 2 Essências e 1 Tinta** e para equipar ou guardar o efeito visual. A receita não altera os atributos de combate.

### Coleções e conquistas

Abra **Diário (L) → Coleções**. O álbum usa seus registros existentes de missões, bestiário e desafios. Não precisa repetir um marco já registrado no herói.

- **Cartógrafo de Éldor:** entregue **Marcos de Éldor** à Maia e registre pelo menos **3 abates de cada** Limo verde, azul e rubro. Com o Corcel obtido, vá ao **Estábulo** do Cedro ou do Porto para equipar ou guardar o **Manto do Cartógrafo**. Ele muda o visual do Corcel, não a velocidade nem sua passiva.
- **Luzes do Farol:** vença **Tempestade de Aster** e **Focos da Vigília** no **Desafio normal**. Em **Imóveis → Galeria**, selecione um pedestal livre e use **Expor lanterna**. A **Lanterna Azul do Farol** é um troféu único e pode ser retirada, não ocupa a bolsa e pode aparecer para visitantes da galeria.
- **Diário de desafio:** acompanha as duas rotações do Farol Veterano, o Vínculo do Corcel e o título **Vigia das Raízes**. Completar essas marcas não dá poder adicional.

## Ecos dos Ancestrais · versão de teste

Abra **Cidades (T) → Ecos dos Ancestrais**. Os botões funcionam por toque. As coordenadas da aba Mundo ajudam a encontrar os encontros. Feche o painel para andar e lutar normalmente. Para trocar conjuntos, pare o ataque automático e fique fora de combate por oito segundos em campo seguro.

### Mundo e Herói

A cada dez minutos um batedor invade o posto a oeste da vila. Derrote-o em quatro minutos para abrir o Cerco em **−310, 110**. Se o prazo acabar, o Senhor das Tempestades ocupa o posto em **−100, 95**. A vitória em qualquer um dos desfechos liberta o posto até o próximo ciclo. A vila continua acessível. O Lobo Alfa aparece separadamente em **−280, 180**.

Neblina, tempestade e nevasca alternam o alcance do pulso entre 84, 115 e 98 unidades. A tempestade também aumenta o dano. Saia da área ou interrompa a conjuração a menos de 40 unidades pela aba Mundo. A interrupção recarrega em 18 segundos.

Cause dano nos últimos 30 segundos e permaneça vivo a até 230 unidades para ganhar ouro, fragmentos e uma essência. O Lobo concede um fragmento e os outros encontros, dois. Em **Herói → Selo de Absorção**, absorva a essência antes de vencer outro encontro. Apenas a última fica guardada.

| Criatura | Elite | Efeito no próximo acerto de evento |
| --- | --- | --- |
| Aranha Matriarca | Prisão de Teias | Imobilização por 5 s |
| Rei dos Mortos | Legião Espectral | 8 de dano e 8 de cura |
| Dragão Ancestral | Sopro Infernal | Marca por 6 s, mais forte para quem atacar em conjunto |
| Guardião da Floresta | Raízes Protetoras | Cura em área |
| Lobo Alfa | Chamado da Alcateia | Aliados próximos causam mais dano por 8 s |
| Senhor das Tempestades | Tempestade Elétrica | Interrupção e 20 de dano |

Equipe uma elite e prepare-a até 12 segundos antes de acertar. A recarga compartilhada é de 30 s. Escolha Batedor ou Curandeiro como disciplina secundária. Os dois conjuntos guardam equipamento da mochila, aparência, disciplina e elite. O Grimório mantém suas próprias regras. Visite o ateliê com peças na mochila para registrar seus visuais. Equipe uma peça do mesmo tipo para trocar sua aparência.

**Aurora de Éldor** é uma evolução vinculada ao herói que aplica brilho à arma e +2 de dano por etapa no PvE em campo seguro. Fabrique uma receita e entregue 2 fragmentos, restaure a relíquia e entregue 4, depois vença o chefe do Cerco e entregue 6.

### Trilhas e Companhia

- Escave nos três marcadores dourados em sequência. Procure as lajes a oeste e escolha a runa indicada para abrir o baú.
- Monte e marque os portões em **0, 0 → −280, 180 → 30, 160 → 0, 0** em até três minutos. Desmontar ou retornar pelo atalho cancela a tentativa. Fora da corrida, salte o rio perto de 180, 0.
- Para domesticar, aproxime-se de uma criatura de evento com metade da vida ou menos. Escolha o acompanhante em Companhia. Na arena contra o rival automático, golpe vence finta, finta vence guarda e guarda vence golpe.
- A partir do nível 3, ative mentoria e lute ao lado de um iniciante. O dano básico do mentor é limitado antes dos bônus. Ambos recebem 10 moedas extras por vitória conjunta.
- Deposite ouro na sede. O primeiro membro da guilda administra o cofre e as relações. Alianças exigem reciprocidade e rendem 5 moedas extras em vitórias conjuntas. Rivalidade é uma declaração diplomática. Cinco vitórias pessoais na semana rendem uma insígnia e 50 moedas para a sede.
- Cada melhoria custa 100 moedas. Desbloqueie ferreiro, treino temporário, partida montada, portal e depósito de fragmentos. A sede funciona pelo painel.
- Na Oficina, escolha entre oito especializações e converta fragmentos em itens da bolsa. Em casa, plante ervas e colha após dois minutos. Galinhas aumentam a produção. Visitantes podem ver o quintal.

### Abismo

**Chave por turnos** custa um fragmento. Ataque, defenda ou salte, observando a próxima ação do adversário. O quadro semanal registra dez resultados por nível e tempo.

**Cripta em tempo real** exige uma vitória normal. Em Missões → Cripta das Raízes, reúna até três aventureiros junto a Lia e escolha a chave. O iniciador paga um fragmento. Cada nível adiciona 10% de vida aos chefes. A partir de +2, afaste-se do Nó quando ele cair. Em +3, evite poças roxas. Em +4, os ataques aceleram. Em +5, a área aumenta. Em +10, enfrente o Oráculo depois da Sentinela. A dificuldade progride nos dois modos.

**Coração de Pedra** é uma incursão pelo painel. Reúna dez heróis a menos de 50 unidades de 0, 0, em campo aberto. Cada um escolhe Reunir. Ataquem a cada três segundos. Abaixo de metade da vida, alternem Sol e Lua conforme a ordem de entrada. O grupo tem cinco minutos para vencer e obter 100 moedas e 5 fragmentos por pessoa.

### Guerra dos Três Reinos

Campanha opcional por ordens no painel Reinos. A semana começa na quinta-feira às 00h UTC. Escolha Althar, Sylvar ou Varkhan até o fim da semana. Converta um fragmento em suprimentos e use aríetes ou catapultas contra portões. O intervalo entre ordens é de 30 segundos. Capture acampamento, torre e castelo por 1, 2 e 3 pontos. O acampamento melhora entregas e a torre fortalece ataques. Repare objetivos aliados. Na virada da semana, resgate o prêmio da vitória antes de escolher a nova bandeira.

## Atlas do Poente · Terras Boreais

**Abra M em campo aberto** ou use **Cidades → Atlas do Poente → Mapa**. Toque em uma região para consultar a fauna e o grau de dificuldade. Use **+** e **−** para ajustar o zoom. Arraste o mapa ampliado no celular ou use a rolagem no computador. Procure por lugar, bioma, marco ou criatura, mesmo sem acentos. A busca por “mamute”, por exemplo, leva ao Glaciar da Meia-Noite.

![Mapa interativo das 36 províncias](imagens/terras-boreais.png)

**Viagem e exploração.** Toque em **Viajar** fora de combate, sem ataque automático e após oito segundos de trégua. Também dá para seguir a pé ou de montaria para oeste pelas Ruínas do Farol. **Cedro** leva você de volta. As 12 regiões novas ficam ao norte das 24 originais. O atlas cobre uma faixa de 6.000 por 5.400 unidades. As fronteiras curvas seguem a posição real do herói.

- A estrela marca a província atual. As regiões inéditas aparecem escurecidas. Ao entrar nelas, você revela a cor e registra a visita. O número de cada destino indica dificuldade de 1 a 5, sem bloqueio de nível.
- Cada região tem um marco fora do círculo de chegada. Siga a linha pontilhada ou selecione **Caminhar ao marco**. Chegue a até 35 unidades para ganhar 10 moedas por grau, uma única vez por herói. Os 36 marcos valem 1.080 moedas ao todo. O losango dourado registra a descoberta.
- Cada província tem seis pontos de coleta e 21 criaturas. São sete nativas, sete em patrulha, seis com ataques de área e um guardião de elite. Os círculos de ataque têm raio de 27 unidades para os atacantes de área e 55 para os guardiões. Saia antes do impacto.
- Os cursos de água, gelo e lava indicam o terreno e podem ser atravessados. As cores e o relevo são visuais. A afinidade da fauna altera o dano em combate.

![Bosque dos Esporos](imagens/bosque-esporos.png)

### Bestiário do Poente · 144 registros

Abra **Diário (L) → Bestiário → Atlas do Poente** para ver as espécies por província e o total de abates. O mapa também exibe os quatro registros da região selecionada. Os nomes dos guardiões substituem a antiga designação de matriarca. Abates anteriores com a designação antiga continuam no salvamento, sem contar para o novo nome.

<!-- atlas:inicio -->

#### Pradaria

Resistência a Luz (−25% de dano recebido). Fraqueza a Sombra (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Pomar da Alvorada · 1 | -1560, 460 | Raposa solar | Lebre dourada | Melro do orvalho | Íris, a colhedora | Pedra do Sol · -1269, 567 |

#### Cristal

Resistência a Raio (−25% de dano recebido). Fraqueza a Sombra (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Bosque das Safiras · 1 | -1560, -440 | Cervo celeste | Vespa prismática | Golem de safira | Azel, o lapidador | Prisma Antigo · -1858, -348 |
| Minas do Zênite · 3 | -4560, -440 | Golem de cristal | Morcego do zênite | Aranha de quartzo | Broca profunda | Prisma Antigo · -4249, -390 |

#### Ruínas

Sem afinidade elemental. A armadura reduz o dano físico.

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Ruínas de Vitra · 1 | -1560, -1340 | Autômato de cobre | Chacal de cobre | Corvo de bronze | O relojoeiro | Arco Perdido · -1412, -1584 |
| Templo da Chuva · 2 | -2560, -2240 | Serpente índigo | Rã da chuva | Vigia índigo | Iara dos trovões | Arco Perdido · -2585, -2515 |
| Necrópole de Sal · 4 | -6560, -440 | Cavaleiro vazio | Cão de sal | Espectro das urnas | Regente do vazio | Arco Perdido · -6288, -300 |
| Vila das Forjas · 4 | -4560, -3140 | Sentinela de latão | Rato de latão | Faísca da bigorna | Mestre do fole | Arco Perdido · -4873, -3179 |
| Ossário Esquecido · 5 | -5560, -4040 | Gárgula de sal | Guardião de ossos | Cobra da cripta | A voz das tumbas | Arco Perdido · -5715, -4281 |

#### Mangue

Resistência a Sombra (−25% de dano recebido). Fraqueza a Luz (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Charco das Almas · 1 | -1560, -2240 | Lume errante | Enguia das almas | Aranha do junco | A bruxa da turfa | Totem da Bruma · -1481, -1973 |
| Pântano Carmesim · 3 | -4560, 460 | Sapo de sangue | Víbora de sangue | Mosquito rubro | A viúva escarlate | Totem da Bruma · -4750, 240 |
| Mangue dos Sussurros · 4 | -3560, -3140 | Jacaré musgoso | Sapo sussurrante | Mosca do lodo | Avô do mangue | Totem da Bruma · -3543, -3416 |

#### Selva

Resistência a Luz (−25% de dano recebido). Fraqueza a Sombra (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Vale das Orquídeas · 1 | -2560, 460 | Louva-a-deus real | Gato das orquídeas | Cobra violeta | Rainha das pétalas | Árvore-Mãe · -2825, 310 |
| Jardins Suspensos · 2 | -3560, -1340 | Vespa de jade | Lagarto de jade | Cervo florido | Dama das raízes | Árvore-Mãe · -3325, -1525 |
| Selva dos Sinos · 3 | -4560, -1340 | Javali de âmbar | Macaco sineiro | Papagaio de âmbar | O badalo vivo | Árvore-Mãe · -4828, -1194 |
| Jardim dos Gigantes · 4 | -3560, -4040 | Besouro de pétala | Corça gigante | Borboleta imperial | A jardineira | Árvore-Mãe · -3360, -3827 |

#### Glaciar

Resistência a Gelo (−25% de dano recebido). Fraqueza a Fogo (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Fiorde de Nacre · 1 | -2560, -440 | Urso de pérola | Foca de gelo | Gaivota de nácar | O quebra-gelo | Pilar de Gelo · -2248, -486 |
| Tundra das Estrelas · 2 | -3560, -2240 | Lince de neve | Arminho boreal | Coruja estelar | Koru, o silencioso | Pilar de Gelo · -3590, -1965 |
| Glaciar da Meia-Noite · 5 | -6560, -3140 | Mamute de safira | Leopardo do gelo | Morcego de geada | O marfim eterno | Pilar de Gelo · -6260, -3054 |

#### Deserto

Resistência a Fogo (−25% de dano recebido). Fraqueza a Gelo (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Dunas de Mirra · 2 | -2560, -1340 | Escorpião de vidro | Serpente dourada | Abutre das dunas | Sahir, o escaldante | Obelisco · -2754, -1122 |
| Deserto de Ossos · 3 | -4560, -2240 | Verme de marfim | Hiena de marfim | Escaravelho de osso | Rei da carcaça | Obelisco · -4475, -2506 |
| Mar de Vidro · 3 | -2560, -4040 | Basilisco de sílica | Escorpião de sílica | Chacal espelhado | O prisma vivo | Obelisco · -2786, -3847 |

#### Vulcão

Resistência a Fogo (−25% de dano recebido). Fraqueza a Gelo (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Fornalha de Bronze · 2 | -3560, -440 | Salamandra ígnea | Cão de bronze | Escorpião da forja | O fundidor | Altar de Cinzas · -3876, -442 |
| Coroa das Cinzas · 4 | -5560, -1340 | Draco do ocaso | Gato de fuligem | Salamandra do ocaso | Garra de cinza | Altar de Cinzas · -5267, -1443 |
| Caldeira do Dragão · 4 | -4560, -4040 | Serpe do magma | Besouro de lava | Grifo de carvão | A garganta ardente | Altar de Cinzas · -4299, -4196 |

#### Litoral

Resistência a Gelo (−25% de dano recebido). Fraqueza a Fogo (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Abismo de Coral · 3 | -5560, 460 | Quimera coralina | Caranguejo coral | Arraia de névoa | Dama dos recifes | Farol · -5417, 706 |
| Catedral Submersa · 4 | -6560, 460 | Sentinela das marés | Serpente da maré | Medusa do sino | O bispo afogado | Farol · -6652, 196 |
| Baía das Lanternas · 3 | -1560, -3140 | Lontra de âmbar | Siri da lanterna | Garça de âmbar | Capitã da baía | Farol · -1522, -2866 |
| Ilhas do Albatroz · 3 | -1560, -4040 | Albatroz azul | Tartaruga de espuma | Raia azul | O almirante alado | Farol · -1800, -4220 |

#### Cogumelos

Resistência a Sombra (−25% de dano recebido). Fraqueza a Luz (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Mata do Eclipse · 2 | -3560, 460 | Pantera lunar | Esporo noturno | Mariposa lunar | Umbra, a devoradora | Coroa Fúngica · -3329, 648 |
| Trono do Crepúsculo · 4 | -6560, -2240 | Devorador de sóis | Morcego solar | Aracnídeo do poente | O último monarca | Coroa Fúngica · -6376, -2464 |
| Bosque dos Esporos · 5 | -5560, -3140 | Micélio errante | Lesma de esporos | Aranha fúngica | O enxame branco | Coroa Fúngica · -5632, -2871 |

#### Montanha

Resistência a Raio (−25% de dano recebido). Fraqueza a Sombra (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Pinhal de Prata · 3 | -5560, -440 | Lobo de aço | Alce de prata | Falcão do pinhal | O alfa de ferro | Mirante · -5856, -537 |
| Monte do Relâmpago · 4 | -5560, -2240 | Grifo elétrico | Bode elétrico | Golem do trovão | Tor, o fulminante | Mirante · -5696, -1991 |
| Cânion dos Titãs · 3 | -2560, -3140 | Carneiro de ferro | Águia ferrugem | Colosso de basalto | O titã partido | Mirante · -2244, -3149 |

#### Aurora

Resistência a Raio (−25% de dano recebido). Fraqueza a Sombra (+20%).

| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |
| --- | --- | --- | --- | --- | --- | --- |
| Véu das Auroras · 4 | -6560, -1340 | Fênix boreal | Raposa das luzes | Serpe do véu | O primeiro clarão | Astrolábio · -6869, -1283 |
| Observatório Polar · 5 | -6560, -4040 | Dragão de aurora | Sentinela polar | Lobo das constelações | A estrela caída | Astrolábio · -6848, -3926 |

<!-- atlas:fim -->

![Caldeira do Dragão](imagens/caldeira-dragao.png)

### Quatro novas classes

Os atalhos **1–4** ativam as habilidades de classe, **Q** atinge a área próxima e **O** abre a mira da assinatura. Druida e Oráculo também usam Renovação (R) e Santuário (F).

| Classe | Estilo | Q / O | Subclasses e bônus de mira |
| --- | --- | --- | --- |
| Druida | Imobiliza com Cipó glacial e cura aliados | Bosque súbito / Inverno verde | Silvestre amplia o raio em 25%. Raiz ancestral reduz a conjuração em 30%. |
| Berserker | Usa machado e recupera vida com Mordida | Ruptura vulcânica / Fissura de lava | Predador aumenta o dano em 18%. Colosso reduz o custo em 35%. |
| Artífice | Atua de longe com virotes, Âncora e Mina térmica | Bombardeio / Canhão de indução | Artilheiro aumenta o alcance em 20%. Sabotador reduz a recarga em 20%. |
| Oráculo | Recupera vida ao acertar Constelação e oferece suporte | Chuva de estrelas / Eclipse das luas | Astrólogo aumenta o dano em 15%. Vidente amplia o raio em 30%. |

Em **Jornada → Treino**, escolha a subclasse a partir do nível 2. Em **Personagem → Atributos**, invista até dez pontos em Maestria. Nas quatro classes novas, a primeira especialização concede +2% de dano por ponto à assinatura e a segunda reduz a recarga dela em 1% por ponto. Os talentos de assinatura continuam nos níveis 3, 6 e 10.

No Grimório, complete os capítulos I e II para fabricar os seguintes tomos na cidade. O Farol Veterano libera um Eco do primeiro tomo de cada classe.

| Classe | Capítulo I | Capítulo II |
| --- | --- | --- |
| Druida | Hera lunar | Clareira vital |
| Berserker | Presa rubra | Forja de guerra |
| Artífice | Rede de cobre | Projétil solar |
| Oráculo | Signo da aurora | Lua negra |

![Seleção das doze classes](imagens/atlas-classes.png)

### Guerra dos Três Reinos em tempo real

O painel de ordens agora envia tropas ao campo. Abra **M → Bandeiras e cerco**, escolha uma facção, depois use **M → Entrar em PvP**. O vale é separado das caçadas. Um companheiro da mesma bandeira é aliado. Membros de outras facções podem atacar você, mesmo se fizerem parte da sua guilda. Use **M → Cedro** fora de combate para sair.

- **Mobilização.** Entregue fragmentos no painel Reinos. O aríete custa 1 suprimento e causa 2 de dano. A catapulta custa 3 e causa 7. A torre acrescenta 1 ao dano. O intervalo entre ordens é de 30 segundos.
- **Marcha.** A coluna parte do acampamento da facção. Siga o traçado colorido. A escolta e a máquina compartilham a barra de vida. Os adversários podem selecionar e destruir a coluna antes de ela atingir o portão. Saia do círculo de ataque da escolta em até 1,5 segundo.
- **Conquista.** Um portão tem 12 PV. Ao cair, a bandeira muda e a passagem fica aberta para todos por 15 segundos. Depois, apenas aliados passam pelo centro. É possível contornar as muralhas. O mapa mostra o acampamento, a torre e o castelo. Toque em um objetivo para caminhar até ele.
- **Virada semanal.** Os heróis voltam ao Cedro quando a campanha termina. Escolha uma nova bandeira para voltar à guerra.

![Chegada ao castelo](imagens/atlas-castelo.png)

![Berserker interceptando uma catapulta inimiga](imagens/atlas-cerco.png)

## As duas capitais de Éldor

Abra **T → Cidades**, escolha uma capital e clique em **Viajar**. Dentro da cidade, abra **M** e selecione um bairro para caminhar até o representante local. As duas capitais são áreas seguras e permitem montarias.

### Aurévia, capital do Sol

O relógio do palácio marca o centro da Praça do Sol. Siga para o norte entre as bancas de toldos coloridos para chegar ao Mercado das Especiarias. A passagem oeste leva a Cedro e o portão a sudoeste dá acesso ao Pomar da Alvorada.

![Praça do Sol em Aurévia](imagens/aurevia.png)

### Lunargenta, capital da Lua

Partindo do mosaico lunar, siga ao norte até a Academia de Vidro ou a sudoeste até o Jardim dos Cervos. A embarcação a oeste faz a ligação com o Porto da Lua. A saída a sudeste leva ao Bosque das Safiras.

![Praça da Lua em Lunargenta](imagens/lunargenta.png)

### Bairros e passaporte

A balsa no extremo leste de cada cidade liga as duas capitais. Aproxime-se do ponto de travessia e pressione **P**.

| Serviço | Aurévia | Lunargenta |
| --- | --- | --- |
| Profissões | Bairro dos Ourives | Academia de Vidro |
| Mercado | Mercado das Especiarias | Feira das Estrelas |
| Banco | Tesouro Real | Cofre de Nacre |
| Estábulo | Prado dos Grifos | Jardim dos Cervos |
| Contratos | Bastião da Guarda | Ordem do Eclipse |
| Imóveis | Vila das Pontes | Terraços da Névoa |

Fale com o representante de cada bairro e escolha **Carimbar**. Ao reunir os seis carimbos de uma capital, o herói recebe **80 de ouro e 100 de experiência**. Cada capital paga a recompensa uma vez por herói. Os carimbos ficam salvos entre sessões.
