# Nhal’Veth — O Reino da Maré Muda

Uma civilização anterior às primeiras rotas dos corsários habita uma enorme fenda sob as Ruínas de Atlan. As conchas preservam lembranças por gerações; os habitantes não usam a língua de Éldor. Sua escrita, **Nhar-Ssil**, combina formas geométricas e números, com palavras recorrentes, e não reproduz alfabetos de outros jogos.

## Como chegar

Nível 25+, pelo Arquipélago Corsário. Nas Ruínas de Atlan, procure a Fenda de Sal (102, 763). Desmonte e pressione P ou toque no portal. A Fenda concede proteção mágica contra a pressão e a falta de ar durante a estadia. Retorne pelo arco no Santuário da Maré Muda (0, −125). A travessia não custa moedas. Não há montarias terrestres ou domadas dentro do reino. O mergulho de 25 segundos dos naufrágios continua independente.

## Quatro regiões

| Região | Grau | Habitantes/ameaças |
| --- | --- | --- |
| Santuário da Maré Muda | Seguro | Uth-Vel e Nhaari; ponto de retorno |
| Jardim das Vozes | 6 | Ssil-Ka, Raia dos Ecos, Caranguejo de Marfim |
| Biblioteca das Conchas | 7 | Orr-Meth, Escriba afogado, Enguia Ocular |
| Fossa do Último Suspiro | 9 | Vael-Ssur, Sentinela de Nácar, Tubarão do Silêncio, Urr-Nhal (colosso) |

Caminhe por quatro corredores de pedra sob a água. As regiões têm corais, luz filtrada, bolhas, ruínas e habitantes anfíbios; as seis criaturas e o colosso utilizam o motor de combate, com as regras de respawn existentes. Algumas criaturas hostis emitem frases Nhar-Ssil durante o combate. O Atlas de Éldor mostra o novo encarte, sete reinos e 198 áreas totais (106 superfície + 92 demais reinos).

## Língua, investigação e recompensa

Ouça os cinco habitantes. Cada um demonstra uma palavra por um gesto ou pelo contexto, e o léxico individual vai registrando os glifos. Pequenos círculos de ressonância mantêm as patrulhas afastadas dos interlocutores; o restante das regiões hostis permanece perigoso. Os diálogos exibem leitura parcial com `???` para vocabulário desconhecido. Não há tradução universal inicial. A inscrição na Voz das Pérolas obedece à ordem agente, verbo, objeto; escolha sua interpretação depois de ouvir todos. A resposta incorreta não remove os signos e impõe 5 segundos de espera. A resposta correta concede uma única recompensa de 350 ouro, 900 XP e o título Intérprete das Marés. O servidor valida a proximidade, aprendizado, tentativa e prêmio; desconectar não apaga o léxico. Não existe nova raça ou classe jogável.

## Validação

`node abyss.test.mjs` cobre mapa, portal/nível, posição, montaria, criaturas, cinco signos, cooldown e prêmio não repetível. `node abyss-http.test.mjs` verifica servidor real, SQLite isolado, entrada/retorno por portal, aprendizado, reinício e isolamento entre heróis. O mapa e as imagens são nativos do cliente; esta edição fica em playtest até publicação autorizada.
