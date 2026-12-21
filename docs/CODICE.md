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

- **Corcel · Galope de Estrada:** +8% sobre a velocidade-base após 120 unidades cavalgadas sem parar no Bosque, fora da fronteira. Perde o embalo ao parar ou trocar de mapa.
- **Alce · Repouso Silvestre:** mantém a recuperação de +2 PV/s de antes enquanto montado, sem inimigos próximos.
- **Lobo de Geada · Passo Boreal:** +12% sobre a velocidade-base na Tundra Azul.
- **Draco de Cinzas · Escamas de Cinza:** reduz em 25% o dano de proximidade dos monstros na Selva de Jade, Dunas de Sol, Tundra Azul e Pântano Violeta, antes das outras defesas. Não protege de golpes, magia ou dano de outros jogadores.

Vínculo e passivas de velocidade somam seus percentuais sobre a mesma base; por exemplo, um Lobo no Vínculo 4 recebe +24% sobre sua própria velocidade-base quando cavalga na Tundra.
