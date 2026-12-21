# Rede, privacidade e operação

Guia para quem desenvolve ou hospeda o Valdora.

## Atualização incremental do `/sync`

O cliente continua consultando o servidor por HTTP. O que mudou é o tamanho da resposta: a primeira traz o estado completo e as seguintes trazem só as diferenças.

1. O cliente envia `seen`, a última revisão que recebeu. O valor inicial é `0`.
2. Se `seen` é a última revisão enviada a esse herói, o servidor responde com `{id, rev, patch}`.
3. Se não é (resposta perdida, reinício do servidor, duas abas), o servidor reenvia tudo. Não é preciso tratar o erro.
4. Um pedido sem `seen` recebe sempre o estado completo. Os testes usam esse modo.

A regra que não pode quebrar: **aplicar o patch reproduz a resposta completa, na mesma ordem**. A ordem decide empates na escolha de alvo. Quando ela muda, o patch leva a lista de `id` em `order`. O código fica em `bosque/delta.js` e roda nos dois lados.

- `players`, `mobs` e `nodes` são comparados linha a linha, por `id`. Se faltar `id` ou houver repetição, o servidor envia tudo.
- `note`, `community` e `ecos` valem só para a resposta em que aparecem. Um campo novo desse tipo precisa entrar em `transient`.
- O cliente não deve alterar os objetos de `state`, porque eles são a base do próximo patch.

### Medição

Heróis de nível 20 andando juntos no bosque, tudo na mesma máquina de 2 núcleos, sem compressão. Servem para comparar as versões, não para prever a capacidade em produção.

| Heróis na mesma área | Tráfego total antes | Depois | CPU antes | Depois |
| --- | --- | --- | --- | --- |
| 10 | 45 Mbit/s | 2 Mbit/s | 14% | 16% |
| 40 | 370 Mbit/s | 31 Mbit/s | 64% | 47% |
| 80 | 661 Mbit/s | 109 Mbit/s | 91% | 91% |

Com 80 heróis, a versão anterior já estava no limite e atendia 8,6 pedidos por segundo de cada um. Agora atende de 14 a 16, conforme a rodada. Um núcleo ainda é o teto. O próximo passo natural é trocar as consultas por WebSocket.

## O que um jogador vê sobre outro

`bosque/hero-view.mjs` tem a lista do que é público. **Um campo novo no herói é privado até ser incluído nela.** Ouro, banco, XP, atributos, talentos, missões, recargas e itens guardados não saem do servidor.

Como o cliente não recebe mais a ficha dos outros, o servidor envia prontos `maxHp`, `reach` e `defense`. Não chame `rules.stats` para outro herói no cliente.

No mundo aberto, só aparecem heróis a até 1000 unidades, além dos membros do seu grupo.

## Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `TRUST_PROXY=1` | Os limites de login e criação usam o último endereço de `X-Forwarded-For`. Ative somente atrás de um proxy que controle esse cabeçalho. `compose.public.yaml` já ativa. |
| `SECURE_COOKIE=1` | Exige HTTPS para o cookie de sessão. |

Com `TRUST_PROXY=1` e a porta do jogo exposta diretamente, qualquer um poderia inventar o próprio IP e escapar dos limites.

## Queda do PostgreSQL

- O jogo continua em memória e tenta reconectar a cada 1 a 10 segundos. Ao voltar, grava tudo.
- **O que acontece durante a queda só existe em memória.** Se o processo também cair, esse trecho se perde.
- Se outro servidor assumir o reino ou gravar durante a queda, este processo encerra com código 1 em vez de sobrescrever o progresso.

## Desligamento

Ao receber SIGTERM ou Ctrl+C, o servidor:

1. responde 503 a todo pedido novo, inclusive `/version`, e para o mundo;
2. espera os pedidos que já tinha aceitado;
3. grava a cópia final e sai com código 0.

O prazo é de **8 segundos a partir do sinal**, mesmo com uma consulta presa no banco. Passado o prazo, sai com código 1 e avisa no log que as últimas alterações podem não ter sido gravadas. O `docker compose stop` espera 10 segundos por padrão. Não reduza esse valor para menos de 9.

Se a saída for com código 1, o banco pode manter a trava do reino até cancelar a consulta presa, em até 14 segundos. Nesse intervalo, um servidor novo se recusa a iniciar. O Compose tenta de novo sozinho.

## Erros

Falhas inesperadas em `/sync`, `/account`, `/staff` e no ciclo do mundo agora vão para o log, no máximo uma vez a cada 10 segundos por mensagem, e devolvem 500. Pedidos malformados devolvem 400 e não são registrados. Um herói com dados inválidos não interrompe mais os outros.

## Atualizar um servidor existente

Faça uma cópia do banco antes. Não há migração: os campos novos (`duels` no herói; `names`, `closed` e `barred` na guilda) são criados conforme o uso. Os nomes dos membros antigos aparecem como "Herói ausente" até o próximo login de cada um. Recarregue as abas abertas do jogo depois de atualizar.

## Testes

`npm test` inclui `rede.test.mjs` e `guildas.test.mjs`. O teste de queda do banco e de desligamento com gravação presa precisa de um PostgreSQL vazio e descartável:

```bash
VALDORA_TEST_PG=postgres://usuario@127.0.0.1:5432/teste node postgres.test.mjs
```
