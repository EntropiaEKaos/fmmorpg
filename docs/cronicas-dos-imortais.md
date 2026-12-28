# Valdora — As Crônicas dos Imortais

## A Ruptura
Há séculos, sete guardiões firmaram um pacto para fechar uma ferida que
ligava os reinos de Éldor. Os testemunhos discordam quanto à origem da
ruptura, e a nova geração precisa reconstruir a verdade. A campanha é
independente de Os Segredos de Éldor, cuja progressão anterior permanece
intacta.

Acesso: **Missões (K) → Crônicas dos Imortais**, **Crônicas (N)**, rumores
nas cidades ou clique/toque no personagem. Os símbolos estrelados no
minimapa indicam NPCs da região. Os trajetos são sincronizados pelo relógio
do servidor, incluem pausas e alternam regiões; não são nove cópias do
mesmo NPC. A posição aproximada consta do painel. A mudança de região
representa uma viagem fora da tela, não um NPC caminhando em tempo real
por todas as travessias do mapa.

| Imortal | Localização | Nível | Conteúdo | Ouro / XP base |
|---|---|---:|---|---:|
| Kael, o Sem Destino | Trilha dos carvalhos / Vila do Cedro | 5 | Duelo privado com Eco da Lâmina | 55 / 90 |
| Nyx, Mercadora dos Ecos | Porto da Lua / Vila do Cedro | 5 | 3 coletas naturais; fórmula opcional | 50 / 75 |
| Aelwyn, Última Oráculo | Ruínas do Bosque / Lunargenta | 5 | Enigma do juramento | 45 / 80 |
| Tharok, Caçador de Titãs | Trilha sudoeste / Porto da Lua | 10 | 3 abates naturais, Colosso do Eco e auxílio de Tharok | 100 / 170 |
| Seraphine, Rainha de Cinzas | Aurévia | 10 | Pacto do Povo ou da Coroa | 70 / 110 |
| Durgan, Ferreiro Eterno | Karn-Dhur | 10 | 2 receitas da Oficina; Marca da Forja | 80 / 120 |
| Morrigan, Senhora do Véu | Vila Candeia, Profundezas | 12 | Libertar almas ou preservar lembranças | 90 / 150 |
| Ilyon, Astrônomo Celestial | Porto das Nuvens, Céu de Éldor | 20 | Enigma do pacto | 120 / 200 |
| Vaelkor, Primeiro Guardião | Selo Partido no Bosque | 20 | Desfecho e batalha privada | 350 / 650 |

- Capítulo I: as quatro testemunhas errantes. Capítulo II: quatro
  testemunhas fixas, liberadas após registrar todas do Capítulo I.
  Capítulo III: Vaelkor aparece inicialmente como aliado. Após os oito
  testemunhos, revela ter enfraquecido o selo para governar os reinos.
- Cada crônica registra reputação individual 0/1/2/5 e recompensa única.
  Total base: 960 ouro e 1.645 XP, além do título narrativo final. XP
  passa pelos modificadores normais do servidor. As escolhas de
  Seraphine e Morrigan mudam o desfecho pessoal e o título (Povo/Coroa),
  não o estado político global compartilhado entre jogadores.
- Após concluir Nyx, compre por 30 ouro uma fórmula permanente, que
  combina 1 Erva e 1 Essência em 2 Poções junto à mercadora. Durgan
  desperta uma marca cosmética no equipamento (aura visível aos demais,
  desativável com ele, sem bônus de combate).
- Desafios isolados por personagem: 170, 500 e 850 PV respectivamente;
  círculos de dano telegrafados em 1,45 s, limite de três minutos,
  recomeçáveis. Tharok contribui com 22 pontos após golpe real a cada
  quatro segundos, sem finalizar o inimigo sozinho. Sem loot geral,
  crédito de abate comum ou invasão de outro jogador. Afastar-se,
  morrer ou desconectar abandona a tentativa; progresso já registrado
  persiste. Os NPCs não são alvos de combate livre.

## Engenharia e testes
A progressão e recompensas são autoritativas por herói, salvas no SQLite;
não é necessária alteração de esquema, nem reinício dos personagens.
O cliente usa o renderizador pixel-art e movimento direcional já existente,
com emblemas próprios, retratos e marcadores. O diário privado não é
exposto na visão dos demais jogadores, exceto a aura cosmética.
Testes unitários e HTTP reais: caminhos, distância, níveis, 3 confrontos,
combate, coleta e fabricação, isolamento, escolhas, persistência e
anti-replay. Playtest HTTP acelerado com herói de nível 200 para verificar
os sistemas, não para certificar balanceamento de nível mínimo.
