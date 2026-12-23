# Comando do reino — operação do alpha
Acesse /admin com uma conta Valdora já autorizada. No primeiro acesso, a chave de instalação é lida do servidor e usada uma vez. A conta comum nunca recebe o painel, dados de administração, senhas, tokens ou códigos de recuperação. GMs podem moderar jogadores conectados, atender chamados, observar, anunciar, iniciar/suspender chefes e consultar o histórico. Configuração global, catálogo, economia, busca offline e ajustes patrimoniais são exclusivos do administrador.

## Painel geral
Contadores de contas, personagens, jogadores conectados recentemente, criaturas estáticas por região, guildas e leilões. O total de criaturas não inclui todas as entidades temporárias de raids ou eventos. **Mundo e equilíbrio** dispõe dos seguintes parâmetros validados, aplicados no servidor e persistidos no banco:

| Controle | Padrão | Intervalo |
|---|---:|---:|
| XP de novos ganhos | 100% | 25–250% |
| Tempo de respawn | 100% | 50–300% |
| Clareiras extras ativas | 100% | 0–100% |
| Dano de monstros em caça PvE | 120% | 100–200% |
| Regeneração de mana durante caça | 3/s | 0–5/s |
| Regeneração de vida em repouso durante caça | 2/s | 0–4/s |
| Perda de XP na morte a partir do nível 10 | 5% | 0–10% |

O XP mantém a curva infinita; o multiplicador altera apenas o ganho daqui em diante. O respawn afeta novos temporizadores de criaturas comuns, fauna, colossos e chefes sem tempo manual. Não reinicia temporizadores já em curso, chefes configurados individualmente ou eventos roteirizados. Proteção do início do jogo, PvP, instâncias e cidades não são removidas. O botão Restaurar padrões repõe todos os valores e remove as exceções de densidade regional.

O mapa de distribuição mostra posições de criaturas por sala ou região, com cores para comuns, elites, clareiras extras e inativas. A densidade regional atua apenas nas novas clareiras; pode suspender ou reativar de 0 a 100% sem tocar nas criaturas originais. A retirada administrativa não concede saque.

## Personagens e economia
Pesquise por nome de herói ou conta, online ou offline, 50 registros por página; consulte nível, XP, ouro, classe e estado. Ajustes individuais de ouro (até 100.000 por ação), materiais não equipáveis (até 1.000) e XP (concessão até 100.000) exigem motivo, limites e confirmação visual. Não são permitidos saldo negativo ou ajuste em conta da equipe. Advertência e banimento temporário funcionam também offline; revogação fica em Atendimento.

A administração pode cancelar um anúncio do leilão devolvendo o lote ao vendedor e o lance reservado ao licitante, sem criar ouro ou realizar venda; devoluções chegam ao personagem pela rotina normal. Pode abrir/fechar inscrições de guildas. Não exclui guildas nem personagens. Registro de ações guarda os últimos 100 eventos, com autor, data, tipo e motivo; conteúdo do painel é restrito à equipe.

## Premium
Na aba Personagens, o administrador concede ou retira dias de premium por conta, com motivo, ou soma dias a todas as contas. Não há pagamento. Regras em [Conta premium](PREMIUM.md).

## Editor já existente
Classes (vida/mana/alcance/ataque), selos, equipamentos especiais, criaturas personalizadas, mistérios, eventos/agendas, raids e skillshots; chefes mundiais e de instâncias antigas, avisos, atendimento e equipe. Mapas/arte, código de combate, missões roteirizadas, condições específicas de sistemas como talentos, montarias, guerras e profissões continuam definidos pelo motor. Esta edição amplia a gestão operacional, não transforma todo script ou regra interna em campo editável.
