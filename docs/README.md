# Documentação do Valdora

## Para jogar

| Guia | Assunto | Nível |
| --- | --- | --- |
| [Mapa-múndi de Éldor](MAPA-MUNDI.md) | Carta unificada, zoom, busca, marcas e estradas | 1 |
| [Controles mobile](CONTROLES-MOBILE.md) | Paisagem, joystick e interface touch | 1 |
| [Os Ecos que Restam](ARQUIVO-FENDAS-VIGILIA.md) | Arquivo secreto cooperativo, Fendas semanais e Vigília com comércio local | 1–20 |
| [Códice de Éldor](CODICE.md) | Tudo o que mudou, do mais novo ao mais antigo | |
| [Nhal’Veth — reino submarino](NHAL-VETH.md) | Língua Nhar-Ssil, quatro regiões, cinco habitantes e mistério | 25 |
| [Arquipélago Perdido](ARQUIPELAGO-PERDIDO.md) | Três ilhas, naufrágios e mergulho | 15–21 |
| [Fortaleza dos Condenados](FORTALEZA_DOS_CONDENADOS.md) | Dupla ou trio, caminhos e armadilhas | 12 |
| [Ordens de Ofício](ORDENS_DE_OFICIO.md) | Encomendas profissionais, reputação e peças raras | 5 |
| [Os Segredos de Éldor: campanha](SEGREDOS_CAMPANHA.md) | Três capítulos, juramentos e dois guardiões | 5 |
| [Expedições de exploração](EXPEDICOES_DE_ELDOR.md) | Três sítios arqueológicos e relicários | 8–25 |
| [Caçadas lendárias](cacadas-lendarias.md) | Feras diárias, rastros e troféus | 12–18 |
| [Primeira hora](PRIMEIRA-HORA.md) | Os primeiros passos de um herói novo | 1 |
| [Terras do Sul](TERRAS-DO-SUL.md) | 70 biomas, 14 vilas, 4 capitais e 35 colossos | 1 |
| [Arquipélago Corsário](ARQUIPELAGO.md) | Navios, 15 ilhas, masmorra e raid | 15 |
| [Império de Jade](IMPERIO-DE-JADE.md) | Grande Muralha, torre e raid de Tianlong | 30 |
| [Terra Partida](TERRA-PARTIDA.md) | Pedaços sobre o abismo, dinossauros e raid de Gaia | 45 |
| [Submundo](SUBMUNDO.md) | Escuridão, braseiros e raid de Nihil | 60 |
| [Montanhas e Profundezas](PROFUNDEZAS.md) | 10 serras, 11 bocas de caverna e 24 biomas subterrâneos | 8 |
| [Céu de Éldor](CEU-DE-ELDOR.md) | 12 ilhas soltas, bandos do ar e a Roca | 20 |
| [Voo e Torre Sem Topo](VOO-E-TORRE.md) | 8 asas, 10 ninhos e o desafio solo com ranking | 20 |
| [Fauna viva](BESTIARIO.md) | 332 espécies e seus hábitos | 1 |
| [Companheiros](COMPANHEIROS.md) | Domar, criar e montar os animais | 1 |
| [Mundo que reage](MUNDO-QUE-REAGE.md) | População por região, ataque às vilas e raros | 1 |
| [Caderno do Caçador](CADERNO-DO-CACADOR.md) | Estudo das espécies, marcas, presa do dia e baú da semana | 1 |
| [Fendas e aliados](FENDAS-E-ALIADOS.md) | Cavernas curtas com 12 graus e aliados para completar o grupo | 8 |
| [Golpes de chefe e Caminhar Junto](GOLPES-DE-CHEFE.md) | Golpes capturados de 82 chefes e nível ajustado para jogar com novatos | 1 |
| [Casa, bairro e guarda-roupa](CASA-E-VISUAL.md) | Móveis, vizinhos, mutirão, aparências e tintas | 1 |
| [Mundo vivo](MUNDO-VIVO.md) | Estações, General Cinzento e obras do reino | 1 |
| [Vigília Viva](vigilia-viva-cedro.md) | Defesa comunitária e suprimentos da caravana | 5 |
| [Fendas Míticas](FENDAS_MITICAS.md) | Dez graus, modificadores semanais e tintas exclusivas | 20 |
| [Legado de Éldor](legado-de-eldor.md) | Evolução PvE de armas lendárias e míticas +9 | |
| [Ofícios e mistérios](OFICIOS-E-MISTERIOS.md) | Seis ofícios que dependem uns dos outros, Praça e enigmas | 1 |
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

- [Biblioteca Viva de Éldor](BIBLIOTECA-VIVA.md) — livros físicos, diário, manuscritos e relicários.

- [Aurora de Éldor — chamas semanais de exploração](AURORA-DE-ELDOR.md)
