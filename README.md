# Valdora: O Despertar
[Atualizações do Códice de Éldor](docs/CODICE.md) · mudanças de jogo e controles. [Índice de todos os guias](docs/README.md).

MMORPG isométrico em pixel art para navegador. Crie um herói, explore o Bosque de Éldor e avance por uma aventura de combate, coleta e fabricação. **Alpha 0.8 · Sinais na Trilha.**

![Um patrulheiro no Bosque de Éldor, com minimapa e barra de habilidades](docs/imagens/bosque.jpg)

## Comece a jogar · versão em desenvolvimento

Esta é a branch compartilhada de desenvolvimento, `recurso/montarias-e-galerias`. A `main` mantém a versão-base 0.8. Para testar as novidades, clone a branch explicitamente:

No modo local, basta **Node.js 24 ou mais recente**. O jogo usa SQLite e não precisa instalar dependências.

```bash
git clone --branch recurso/montarias-e-galerias https://github.com/EntropiaEKaos/fmmorpg.git
cd fmmorpg/bosque
node server.mjs
```

Abra [localhost:3000](http://localhost:3000), crie seu herói e pressione **K** para abrir **Sinais na Trilha**. Derrote três limos verdes, faça duas coletas e fabrique um item. Depois, procure Maia no bosque para receber a recompensa.

| Atalho | Ação |
| --- | --- |
| WASD ou clique | Mover |
| Tab / Espaço | Selecionar alvo / atacar |
| K / C / M | Missões / Oficina / Mapa |
| L / I / N | Diário / Jornada / Crônicas |
| N → Forja | Forjar e ativar selos para os disparos de Y e U |
| Y / U | Mirar magias |
| Vírgula (,) / Ponto (.) | Domar o animal próximo / usar o poder do reino |

## Capturas do jogo

| Criação do herói | Missões de Éldor |
| --- | --- |
| ![Tela de criação com classes, origem e aparência](docs/imagens/criacao.jpg) | ![Painel da missão Sinais na Trilha com objetivos e recompensas](docs/imagens/missoes.jpg) |

## O que já dá para jogar

- **Cliente mobile**: modo paisagem, joystick de oito direções e interface de combate por toque. [Guia](docs/CONTROLES-MOBILE.md).
- **Atlas de Éldor**: mapa-múndi (M), cartas interativas, busca e 130 segmentos de estradas, incluindo 39 corredores comerciais. [Guia](docs/MAPA-MUNDI.md).
- **Terras do Sul**: 70 biomas, 105 criaturas (35 colossos), 14 vilas e 4 capitais. Veja o [guia](docs/TERRAS-DO-SUL.md).
- **Arquipélago Corsário** (nível 15, só de navio): 15 ilhas, 31 criaturas, eventos, uma masmorra e uma raid em salas por grupo. Veja o [guia](docs/ARQUIPELAGO.md).
- **Arquipélago Perdido**: três novas ilhas marítimas, seis monstros costeiros, naufrágios e relíquias submersas. [Guia de exploração marítima](docs/ARQUIPELAGO-PERDIDO.md).
- **Fortaleza dos Condenados**: dungeon PvE de duas ou três pessoas, rotas alternativas e mecanismos cooperativos. [Guia da Fortaleza](docs/FORTALEZA_DOS_CONDENADOS.md).
- **Ordens de Ofício**: encomendas profissionais, seis ofícios, peças assinadas e reputação. [Guia das Ordens](docs/ORDENS_DE_OFICIO.md).
- **Império de Jade** (nível 30, só de navio): 12 regiões, 25 criaturas, Grande Muralha, eventos, uma torre de quatro andares e a raid de Tianlong. Veja o [guia](docs/IMPERIO-DE-JADE.md).
- **Terra Partida** (nível 45, a pé pelo sul): 12 pedaços sobre o abismo, pontes que caem, correntes de vento, dinossauros, uma masmorra de quatro andares e a raid de Gaia. Veja o [guia](docs/TERRA-PARTIDA.md).
- **Submundo** (nível 60, por um portal no Bosque de Éldor): 12 círculos no escuro, rio dos mortos com barqueiro, braseiros que ampliam a sua visão, uma masmorra de quatro andares e a raid de Nihil. Veja o [guia](docs/SUBMUNDO.md).
- **Montanhas e Profundezas** (nível 8, por onze bocas de caverna): 10 serras nas Terras do Sul e, embaixo delas, 24 biomas subterrâneos, 48 criaturas, 10 chefes e vagonetes. Veja o [guia](docs/PROFUNDEZAS.md).
- **Céu de Éldor**: voe com oito asas sobre rios e serras, lute no ar entre 12 ilhas soltas e suba a Torre Sem Topo, com ranking semanal. Veja [as ilhas](docs/CEU-DE-ELDOR.md) e [o voo e a torre](docs/VOO-E-TORRE.md).
- **Ninja**: teleporte marcado, retorno, ecos de criaturas caídas e dominação temporária. Veja o [guia](docs/NINJA.md).
- **Monge**: artes marciais, Chi e meditação. **Caçador de Criaturas Sombrias**: marcas, purificação e exorcismo. Veja o [guia das classes](docs/MONGE-E-CACADOR.md).
- **Sete povos:** os quatro originais sem restrição, mais Zumbi, Gnomo e Caminhante do Vácuo; compatibilidades e passivas no [guia das origens](docs/NOVOS-POVOS.md).
- **Povos**: duas casas em disputa semanal, prova de classe com duelo contra o mestre e loja pessoal na praça. Veja o [guia](docs/POVOS.md).
- **Coliseu de Bellara e relógio dos chefes**: quatro salas disputam placar a cada hora, e um chefe chega ao mundo a cada 30 minutos. Veja o [guia](docs/COLISEU-E-CHEFES.md).
- **Pedras**: geodos que caem de monstros, refino com risco até +18, misturas, receitas perdidas para descobrir e orbe de força. Veja o [guia](docs/PEDRAS.md).
- **Destino**: escolha Luz ou Sombra no nível 40 e acenda oito constelações com os seus feitos. Veja o [guia](docs/DESTINO.md).
- **Disputas**: guerra semanal entre guildas por 14 domínios, com cerco de 5 contra 5, baú na arena e bonecos de treino com recorde. Veja o [guia](docs/DISPUTAS.md).
- **Laços**: casamento com cerimônia, irmandade, carona na montaria, corrida por estação, gestos, foto e correio. Veja o [guia](docs/LACOS.md).
- **Força interior**: golpes enchem centelhas, e três delas soltam a explosão da sua classe. Um espírito guardião empresta uma habilidade de fora dela. Veja o [guia](docs/FORCA-INTERIOR.md).
- **Fauna viva**: 332 espécies nas Terras do Sul e nos reinos, com presas, caçadores, tocaias, filhotes e um bestiário ilustrado. Veja o [guia](docs/BESTIARIO.md).
- **Companheiros**: dome qualquer animal adulto, faça-o crescer e monte as espécies grandes. Veja o [guia](docs/COMPANHEIROS.md).
- **Mundo que reage**: caçar demais esvazia a região e atrai um ataque à vila; protegê-la traz um animal raro. Veja o [guia](docs/MUNDO-QUE-REAGE.md).
- **Evolução do herói**: escolhas do nível 20 ao 60, poderes dos reinos e ascensão. Veja o [guia](docs/EVOLUCAO.md).
- **Quinze classes**, incluindo o Ninja, Monge, Caçador de Criaturas Sombrias, Druida, Berserker, Artífice e Oráculo, com subclasses, habilidades de suporte e magias de mira.
- **Exploração e progressão** com biomas, coleta, runas, fabricação, equipamento e bestiário.
- **Multijogador** com grupos, raids, chefes mundiais, guildas, canais de chat, amigos, leilões e arenas.
- **Equipe do reino** com painel de administração, editor de conteúdo e moderação por GMs.

- **Vigília Viva** em Cidades: Caravanas de Âmbar com desfechos, rotas de guerra e Farol Veterano. Veja as [regras no Códice](docs/CODICE.md#21122026--vigília-viva).

- **Companhias de Éldor** em Cidades: recrutamento voluntário, Cripta solo ou cooperativa e álbum de troféus. [Controles e regras no Códice](docs/CODICE.md#21122026--companhias-de-éldor).

## Desenvolvimento

A aplicação está em [`bosque/`](bosque). O servidor Node.js comanda a simulação, e o cliente desenha o jogo em Canvas.

- [Guia de jogo e controles](bosque/README.md)
- [Servidor dedicado, Docker e PostgreSQL](bosque/README.md#servidor-dedicado)
- [Rede, privacidade e operação do servidor](docs/REDE-E-OPERACAO.md)
- [Desempenho e medidas de carga](docs/DESEMPENHO.md)
- [Como trabalhar neste repositório](CONTRIBUTING.md)

Da pasta `bosque/`, execute `npm test` em um ambiente local sem conexão ao banco de jogadores. Esta alpha é para testes; a publicação deste repositório não coloca um servidor de jogo no ar.

### Forja de Selos

Use **N → Forja** e escolha Brasa viva para testar com os materiais iniciais. Passe o mouse em Y ou U para conferir o selo e a escala por atributos. O jogo calcula o bônus do selo antes dos atributos e bloqueia a troca durante a conjuração. Personagens antigos recebem a coleção de selos ao entrar no jogo, sem migração manual. Faça uma cópia do banco antes de atualizar o servidor.

### Montarias e galerias

Em **T → Cidades**, viaje para a Vila do Cedro ou o Porto da Lua. Em **Estábulo**, escolha uma montaria e use **Shift + R** para chamar ou dispensar. Em **Imóveis**, compre sua casa por 120 moedas. Clique em cada pedestal para organizar sua coleção. A opção **Abrir visitas** permite que outros jogadores visitem a galeria pelo menu das cidades enquanto você estiver online. Casas e animais existentes são mantidos automaticamente.

No **Estábulo**, selecione uma das quatro montarias para ver como seu herói fica na sela. Use **Galopar** e **Parar** para comparar as poses antes de comprar. Cada prévia é gratuita. As montarias já adquiridas recebem a nova aparência automaticamente.
