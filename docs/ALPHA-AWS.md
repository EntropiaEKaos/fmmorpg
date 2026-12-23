# Valdora · publicação alpha isolada na AWS

Destino solicitado: **mmorpg.forgedconvergence.com.br**. Esta é uma versão de teste online, não certificação de lançamento comercial.

Pré-checagem de DNS (22/12/2026): a zona raiz é servida pelo Route 53; o subdomínio herda um CNAME wildcard antigo para Vercel e responde 404 DEPLOYMENT_NOT_FOUND. Criar um registro A exato para mmorpg depois de validar o host de destino; preservar wildcard, raiz e www. Em rollback, remover apenas o A exato criado para retornar à resolução anterior.

## Perfil de dados

A configuração antiga com PostgreSQL em memória continua disponível para desenvolvimento. Não usá-la para o primeiro alpha público: durante queda da conexão, a confirmação poderia chegar antes da gravação durável. O perfil `compose.alpha.yaml` inicia um reino novo com SQLite em volume persistente separado, WAL, synchronous=FULL e transação do reino antes de confirmar ações; mudanças autônomas são gravadas antes da próxima resposta de jogo (e periodicamente). Uma falha ao gravar o checkpoint faz a instância recusar novos pedidos e reiniciar. O teste `alpha-storage.test.mjs` confirma conta, personagem e investimento de atributo após SIGKILL e verifica backup durante execução e restaura uma cópia separada, fazendo login e recuperando o atributo investido.

- **Uma instância, um volume, um escritor.** Não replicar com múltiplos servidores; não conectar a um banco existente.
- Cookies HTTPS, contas obrigatórias, porta interna publicada somente para loopback.
- `/ready` faz checkpoint local e retorna 200 se pronto. `/version` expõe a revisão configurada.
- O alpha ainda precisa de backup externo agendado e restore testado, monitoramento de disco, CPU e latência, teste real de carga e celulares físicos. A persistência local não protege da perda física do disco sem backup.

## Deploy em host isolado

Com Docker Compose v2 e DNS apontando para o IP público estático do host:

```sh
git clone --branch recurso/montarias-e-galerias https://github.com/EntropiaEKaos/fmmorpg.git valdora
cd valdora/bosque
export VALDORA_RELEASE_SHA=$(git rev-parse HEAD)
export VALDORA_DOMAIN=mmorpg.forgedconvergence.com.br
docker compose -p valdora-alpha -f compose.alpha.yaml -f compose.alpha.public.yaml config -q
docker compose -p valdora-alpha -f compose.alpha.yaml -f compose.alpha.public.yaml up -d --build
docker compose -p valdora-alpha -f compose.alpha.yaml -f compose.alpha.public.yaml ps
```

Em host compartilhado, limite o container a 1 vCPU e 1 GiB de RAM inicialmente. **Não** inicie outro Caddy nas portas 80/443. Use somente `compose.alpha.yaml`; acrescente um virtual host exato ao proxy HTTPS existente apontando para 127.0.0.1:3012 (ou para o container em rede privada, dependendo da topologia). Ajuste o cabeçalho X-Forwarded-For no proxy confiável. Não altere os virtual hosts do Forged ou de outros projetos. Exponha apenas TCP 80 e 443 para jogadores; acesso administrativo restrito.

Verificar DNS na zona autoritativa e TLS. Testar páginas, /ready, /version, cadastro, login, criação de herói, deslocamento, combate e reconexão. Não usar credenciais reais em testes. Chave de bootstrap em /data/valdora.admin-key, somente acessível a operador autorizado.

## Backup e atualização

```sh
umask 077
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
docker compose -p valdora-alpha -f compose.alpha.yaml exec -T game node backup.mjs /data/backup-$STAMP.sqlite
docker compose -p valdora-alpha -f compose.alpha.yaml cp game:/data/backup-$STAMP.sqlite ./backup-$STAMP.sqlite
```

Copiar o backup íntegro para armazenamento externo criptografado, sem acesso público, e instalar rotação conforme política confirmada. Testar restauração em outro volume, sem substituir o volume original. Não apagar o volume. Backup contém dados privados de contas e heróis; nunca publicar no GitHub. Configure snapshots da instância ou EBS/Lightsail e retenção conforme orçamento.

Antes de atualizar: fazer backup, guardar SHA saudável, parar/atualizar somente o serviço Valdora, observar /ready e /version, testar login e reconexão. Em caso de falha, voltar ao SHA anterior, mantendo volume; se houver incompatibilidade de dados, restaurar em volume novo após aprovação, sem sobrescrever o original.

## Validação local

- Uma rodada sintética em disco local, 40 heróis andando, 2.801 solicitações em 7 segundos, sem erro HTTP; p50 5 ms, p95 32 ms, p99 130 ms. Não é medição AWS, nem prova de capacidade com combate intenso.

## Limites do alpha
- Não habilitar transações com dinheiro real. Não validar capacidade de centenas de jogadores pela suíte local.
- PostgreSQL durável multi-instância, separação de regiões, WebSocket, testes de carga e balanceamento real permanecem trabalho de produção.

## Publicação confirmada

O alpha está online em [mmorpg.forgedconvergence.com.br](https://mmorpg.forgedconvergence.com.br/). DNS exato e HTTPS verificados. Contas e personagens do Valdora são **independentes do FORGED**: na primeira visita cadastre uma conta (usuário 3–24 caracteres, senha mínima 10); guarde o código de recuperação e crie o herói. Na próxima visita use Entrar e selecione o herói salvo.

O formulário de conta abre automaticamente quando o servidor exige login; sair e voltar foi testado em Chromium desktop (1366 × 768) e mobile emulado (420 × 840). O primeiro teste externo HTTPS confirmou criação de conta, cookie seguro, herói, movimento, logout e retorno.

O serviço roda com volume próprio; a cópia local é diária, a primeira cópia externa em S3 privado criptografado foi confirmada e a cópia externa diária foi programada. O FORGED oficial respondeu normalmente antes e depois da alteração isolada do proxy. A capacidade real de raids e guildas em carga ainda não foi certificada.
