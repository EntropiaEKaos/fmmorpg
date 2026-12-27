# As Fronteiras de Éldor • Ordens de Ofício

O Mural de Encomendas original passa a ter uma seção de **Ordens de Ofício** dentro da Casa de Leilões (atalho V no desktop; Casa de Leilões no menu por toque). A lista original de encomendas de receitas comuns e suas reservas de ouro continuam funcionando.

## O que muda para o jogador

- Contratos profissionais estão disponíveis a partir do nível 5, com conta registrada. O comprador escolhe o produto, quantidade e pagamento. O servidor retira do comprador o ouro e os insumos exatos, depositando ambos em garantia por 24 h.
- Um artesão de profissão correspondente aceita e tem 15 min para produzir e entregar. Pode desistir sem penalidade; o depósito fica no anúncio para outro profissional. A própria conta não pode aceitar (mesmo com outro herói). Há um máximo de uma reserva ativa por conta, 5 anúncios próprios por conta e 100 no mural.
- Componentes: 1–10 unidades, pagamento mínimo de 5 ouro. O cliente fornece matéria-prima conforme o quadro abaixo. O artesão recebe pagamento e 4 XP da própria profissão por unidade; o comprador recebe os componentes.
- Obras raras: 1 peça assinada, conjunto Orvalho, Brasa ou Eclipse escolhido pelo cliente, pagamento mínimo de 50 ouro, grau **Oficial** (130 XP de profissão) ou superior. A peça tem qualidade correspondente ao grau do artesão, nome e assinatura, sem atributo aleatório selecionável pelo cliente. O artesão ganha 25 XP de profissão. Uma encomenda rara própria ativa por conta; cada conta pode receber e produzir uma obra rara por dia UTC, independentemente do personagem.
- A experiência de profissão é a mesma do sistema de seis Ofícios de Mestre no painel Reino. Não cria classe, raça, moeda, nível novo de personagem ou XP de combate. A produção permite subir Aprendiz (0), Artesão (40), Oficial (130), Mestre (320) e Grão-mestre (700) na profissão ativa. A troca de profissão continua custando 100 ouro.
- O recebimento é automático inclusive offline. As peças aguardam espaço no Arsenal (36), e os componentes aguardam espaço no estoque de Ofício (99 por tipo); **nada é descartado nem transformado em ouro**. O cartão do Mural informa o que está guardado.
- Cancelar é possível pelo herói autor quando a ordem não está reservada. O cancelamento ou vencimento devolve ouro e todos os recursos em garantia, respeitando o mesmo espaço de entrega.

| Profissão | Componente | Insumos por unidade | Obras raras (uma peça, material entregue pelo cliente) |
|---|---|---|---|
| Caçador | Couro curtido | 3 peles, 1 erva | Luvas de rastreio (2 couro, 1 fio, 1 óleo); Botas de trilha (2 couro, 1 liga, 1 óleo) |
| Ferreiro | Liga temperada | 2 lingotes, 1 essência | Espada (3 liga, 1 couro, 1 pedra lapidada); Machado (3 liga, 1 couro, 1 viga) |
| Alquimista | Óleo de essência | 5 ervas, 1 essência | Nenhuma peça assinada; elixir permanece no Ofício de Mestre |
| Marceneiro | Viga entalhada | 5 madeira, 1 pedra lisa | Arco (3 viga, 1 fio, 1 couro); Cajado (3 viga, 1 pedra lapidada, 1 óleo) |
| Tecelão | Fio tingido | 4 ervas, 1 tinta | Capuz forrado (2 fio, 1 couro, 1 liga); Gibão reforçado (3 fio, 1 liga, 1 viga) |
| Joalheiro | Pedra lapidada | 2 pedras lisas, 1 essência | Anel lapidado (3 pedras lapidadas, 1 liga, 1 óleo) |

## Reputação das Ordens

Reputação independente da Fama dos Ofícios de Mestre, compartilhada pelos heróis da mesma conta. Entregar um contrato de componentes vale +2 pontos; obra rara +4. Só recebe pontos na primeira encomenda profissional entregue a cada conta distinta no dia UTC (máximo de três contrapartes creditadas por dia; repetir o contrato é possível, mas sem reputação adicional). Cancelamento, expiração, abandono, autoencomenda ou tentativa repetida de entregar não dão pontos. Teto 200. Perfil e ranking mostram somente nome público do herói, profissão, título e pontos; nomes de login não são expostos. Títulos cosméticos de reconhecimento, sem dano, ouro extra ou itens gratuitos:

- 0 · Aprendiz das Ordens
- 10 · Artífice Credenciado
- 35 · Mestre das Ordens
- 80 · Artífice Eminente

## Servidor, persistência e testes

`work-orders.mjs` continua usando `realm.data.workBoard`. A migração é incremental: ordens originais têm `item` e não possuem `kind`; novos contratos usam `kind=part|piece`, produto, conta proprietária privada, depósito e quantidade. As entregas antigas `gold/items` continuam legíveis; parcelas novas agregam `goods/stock/pieces`. Reputação `renown` é inicializada sem apagar dados anteriores. Autoridade exclusiva do servidor: conta do herói autenticado, material retirado e guardado, catálogo e qualidade definidos pelo servidor, profissão e grau rechecados na conclusão, sem confiar em informações de saída do cliente. Ordem, pagamento, materiais, reputação e jogadores são gravados juntos pela transação SQLite já usada pelo reino. Pedidos concorrentes/replay veem a ordem removida e não recebem nada de novo. O sistema não permite ações em arena/PvP. Limites são reduzidos; contas diferentes podem cooperar repetidamente sem ganhar reputação infinita. Não há detecção de identidade de uma pessoa por trás de várias contas; os limites por conta, parceiros distintos, consumo real de materiais e ausência de prêmio econômico adicional reduzem esse incentivo.

Testes novos:
- `node work-contracts-unit.test.mjs`: UTC, três parceiros creditados, 99 componentes/entrega guardada, teto lógico, título e ranking sanitizado, expiração e devolução de madeira/pedras.
- `node work-contracts.test.mjs`: SQLite durável, quatro contas e cinco heróis, migração legado, bloqueio de mesma conta, profissão/grau, depósito, duas chamadas concorrentes, carteira, experiência, reputação, uma obra rara/dia, assinatura/qualidade definida pelo servidor, entrega offline com Arsenal lotado, desbloqueio após reciclar, cancelamento e expiração exatos em reinício, integridade SQLite.
- `node work-orders.test.mjs`: regressão do Mural original.

Os testes usam bancos descartáveis locais. Não foi alterada infraestrutura nem produção. PostgreSQL não foi certificado por estes testes.
