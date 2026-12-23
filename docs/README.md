# Documentação do Valdora

## Para jogar

| Guia | Assunto | Nível |
| --- | --- | --- |
| [Códice de Éldor](CODICE.md) | Tudo o que mudou, do mais novo ao mais antigo | |
| [Primeira hora](PRIMEIRA-HORA.md) | Os primeiros passos de um herói novo | 1 |
| [Terras do Sul](TERRAS-DO-SUL.md) | 70 biomas, 14 vilas, 4 capitais e 35 colossos | 1 |
| [Arquipélago Corsário](ARQUIPELAGO.md) | Navios, 12 ilhas, masmorra e raid | 15 |
| [Império de Jade](IMPERIO-DE-JADE.md) | Grande Muralha, torre e raid de Tianlong | 30 |
| [Terra Partida](TERRA-PARTIDA.md) | Pedaços sobre o abismo, dinossauros e raid de Gaia | 45 |
| [Submundo](SUBMUNDO.md) | Escuridão, braseiros e raid de Nihil | 60 |
| [Montanhas e Profundezas](PROFUNDEZAS.md) | 10 serras, 11 bocas de caverna e 24 biomas subterrâneos | 8 |
| [Céu de Éldor](CEU-DE-ELDOR.md) | 12 ilhas soltas, bandos do ar e a Roca | 20 |
| [Voo e Torre Sem Topo](VOO-E-TORRE.md) | 8 asas, 10 ninhos e o desafio solo com ranking | 20 |
| [Fauna viva](BESTIARIO.md) | 326 espécies e seus hábitos | 1 |
| [Companheiros](COMPANHEIROS.md) | Domar, criar e montar os animais | 1 |
| [Mundo que reage](MUNDO-QUE-REAGE.md) | População por região, ataque às vilas e raros | 1 |
| [Caderno do Caçador](CADERNO-DO-CACADOR.md) | Estudo das espécies, marcas, presa do dia e baú da semana | 1 |
| [Fendas e aliados](FENDAS-E-ALIADOS.md) | Cavernas curtas com 12 graus e aliados para completar o grupo | 8 |
| [Golpes de chefe e Caminhar Junto](GOLPES-DE-CHEFE.md) | Golpes capturados de 82 chefes e nível ajustado para jogar com novatos | 1 |
| [Casa, bairro e guarda-roupa](CASA-E-VISUAL.md) | Móveis, vizinhos, mutirão, aparências e tintas | 1 |
| [Mundo vivo](MUNDO-VIVO.md) | Estações, General Cinzento e obras do reino | 1 |
| [Ofícios e mistérios](OFICIOS-E-MISTERIOS.md) | Seis ofícios que dependem uns dos outros, Praça e enigmas | 1 |
| [Agenda e coleção](COLECAO.md) | Agenda do dia, cartas de monstro, caça ao tesouro e diário | 1 |
| [Campo](CAMPO.md) | Horta, cozinha, banquetes e pesca com placar | 1 |
| [Festas e estrada](FESTAS-E-ESTRADA.md) | Último de pé, esconde-esconde, pedras malignas e comércio entre vilas | 5 e 10 |
| [Caminho](CAMINHO.md) | Segunda classe e padrinho | 1 e 30 |
| [Conta premium](PREMIUM.md) | O que muda, presente do mês e como a equipe concede | 1 |
| [Povos](POVOS.md) | Casas, prova de classe e loja na praça | 8 e 20 |
| [Coliseu e chefes](COLISEU-E-CHEFES.md) | Placar entre quatro salas e um chefe a cada 30 minutos | 10 |
| [Pedras](PEDRAS.md) | Geodos, refino com risco, misturas e orbe de força | 1 |
| [Destino](DESTINO.md) | Luz ou Sombra e mapa das estrelas | 1 e 40 |
| [Disputas](DISPUTAS.md) | Guerra pelo mapa, baú na arena e bonecos de treino | 10 |
| [Laços](LACOS.md) | Casamento, irmandade, carona, corrida, gestos e correio | 1 |
| [Força interior e espírito guardião](FORCA-INTERIOR.md) | Centelhas, 12 explosões de classe e 6 espíritos que crescem | 6 |
| [Evolução do herói](EVOLUCAO.md) | Marcos do 20 ao 60, poderes dos reinos e ascensão | 20 |

## Para desenvolver

| Guia | Assunto |
| --- | --- |
| [Como trabalhar no repositório](../CONTRIBUTING.md) | Onde fica cada sistema e o que fazer antes de um PR |
| [Rede e operação](REDE-E-OPERACAO.md) | `/sync`, privacidade, proxy e desligamento |
| [Desempenho](DESEMPENHO.md) | Medidas de carga e cuidados ao mexer no caminho quente |
| [Servidor dedicado](../bosque/README.md#servidor-dedicado) | Docker e PostgreSQL |

## Guias gerados

Estes arquivos saem do próprio código do jogo. Não edite à mão: mude os dados e rode o gerador em `bosque/`.

| Gerador | Arquivos |
| --- | --- |
| `node terras-codice.mjs` | TERRAS-DO-SUL.md |
| `node isles-codice.mjs` | ARQUIPELAGO.md, IMPERIO-DE-JADE.md, TERRA-PARTIDA.md, SUBMUNDO.md, PROFUNDEZAS.md e CEU-DE-ELDOR.md |
| `node trove-codice.mjs` | COLECAO.md |
| `node field-codice.mjs` | CAMPO.md |
| `node fair-codice.mjs` | FESTAS-E-ESTRADA.md |
| `node calling-codice.mjs` | CAMINHO.md |
| `node premium-codice.mjs` | PREMIUM.md |
| `node folk-codice.mjs` | POVOS.md |
| `node bellara-codice.mjs` | COLISEU-E-CHEFES.md |
| `node geodes-codice.mjs` | PEDRAS.md |
| `node destiny-codice.mjs` | DESTINO.md |
| `node feud-codice.mjs` | DISPUTAS.md |
| `node ties-codice.mjs` | LACOS.md |
| `node inner-codice.mjs` | FORCA-INTERIOR.md |
| `node sky-codice.mjs` | VOO-E-TORRE.md |
| `node wild-codice.mjs` | BESTIARIO.md |
| `node atlas-codice.mjs` e `node supplies-codice.mjs` | Partes marcadas do CODICE.md |
| `node evolution-codice.mjs` | EVOLUCAO.md |
| `node taming-codice.mjs` | COMPANHEIROS.md |
| `node nature-codice.mjs` | MUNDO-QUE-REAGE.md |
| `node hunt-codice.mjs` | CADERNO-DO-CACADOR.md |
| `node rifts-codice.mjs` | FENDAS-E-ALIADOS.md |
| `node captures-codice.mjs` | GOLPES-DE-CHEFE.md |
| `node home-codice.mjs` | CASA-E-VISUAL.md |
| `node primer-codice.mjs` | PRIMEIRA-HORA.md |
| `node realmlife-codice.mjs` | MUNDO-VIVO.md |
| `node masters-codice.mjs` | OFICIOS-E-MISTERIOS.md |
