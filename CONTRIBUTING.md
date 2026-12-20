# Desenvolvendo o Valdora

Use Node.js 24 ou mais recente. As instruções para entrar no mundo estão no [README](README.md).

## Onde mexer

- `bosque/server.mjs`: servidor e loop do jogo.
- `bosque/game.js`, `bosque/index.html` e folhas CSS: simulação visual e HUD.
- `bosque/rules.js`: regras compartilhadas entre servidor e cliente.
- `bosque/story.mjs` e `bosque/story.js`: Capítulo I e painel de missões.
- `bosque/campaign.mjs` e `bosque/content.mjs`: grupos, raids, mistérios e catálogo.

## Antes de abrir uma alteração

1. Crie uma branch a partir de `main`; não inclua dados reais nem credenciais.
2. Execute `npm test` de `bosque/` com Node.js 24, fora do banco usado por jogadores.
3. Se mudou a interface, teste pelo menos em desktop e em janela estreita. Anexe capturas reais usando heróis de teste.
4. Descreva como reproduzir a mudança e, se ela alterar dados salvos, como atualizar sem perder progresso.

O servidor local grava dados no diretório de execução. Bancos SQLite, arquivos `.env` e chaves de administração não entram no Git.
