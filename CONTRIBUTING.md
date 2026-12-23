# Desenvolvendo o Valdora

Use Node.js 24 ou mais recente. As instruções para entrar no mundo estão no [README](README.md).

## Onde mexer

- `bosque/server.mjs`: servidor e loop do jogo.
- `bosque/game.js`, `bosque/index.html` e folhas CSS: simulação visual e HUD.
- `bosque/delta.js`: atualização incremental do `/sync`. `bosque/hero-view.mjs`: o que um jogador vê sobre outro. Leia [Rede e operação](docs/REDE-E-OPERACAO.md) antes de mudar.
- `bosque/lands.js`: dados das Terras do Sul. A arte fica em `lands-art.js` (criaturas), `lands-scene.js` (chãos, objetos, casas, povos) e `lands-draw.js` (jogo). Depois de mudar os dados, rode `node terras-codice.mjs`.
- Continentes à parte são **reinos** (`rules.realms`), todos com a mesma estrutura de dados: `bosque/isles.js` (Arquipélago), `jade.js` (Império de Jade), `terra.js` (Terra Partida), `umbra.js` (Submundo) `deep.js` (Profundezas) e `sky.js` (Céu). `isles.mjs` cuida de viagens, criaturas, eventos e missões de todos. `expeditions.mjs` cuida das salas privadas; os roteiros dos chefes ficam em `*-boss.mjs`. A arte fica em `*-art.js` e `*-draw.js`, e cada reino registra o próprio desenho em `realmDraw`. Depois de mudar os dados, rode `node isles-codice.mjs` e o `*.test.mjs` do reino.
- Montanhas: `bosque/mountains.js` (maciços e desvio) e `mountains-art.js` (relevo). Todo código que põe ou move algo no mundo aberto deve conferir `rules.peakAt`. Maciço novo não pode cobrir bicho, vila, marco nem estrada: `node deep.test.mjs` acusa.
- Ligações a pé com um reino passam por `rules.doors(R)`: uma `passage` ou várias `mouths`.
- Fauna viva: `bosque/wild.js` (espécies e hábitos), `wild.mjs` (comportamento, só nas regiões com herói por perto), `wild-art.js` (corpos e peças) e `wild-draw.js` (humor e bestiário). A ordem das espécies é o que fica salvo no herói: espécie nova entra no fim da lista `later`. Depois rode `node wild-codice.mjs` e `node wild.test.mjs`.
- Evolução: `bosque/evolution.js` (regras e textos), `evolution.mjs` (efeitos) e `evolution-ui.js`. A posição da escolha é o que fica salvo: não reordene `marks`. Depois rode `node evolution-codice.mjs`.
- Companheiros: `bosque/taming.js`, `taming.mjs` e `taming-ui.js`. Espécie nova já nasce domável. Depois rode `node taming-codice.mjs`.
- Mundo que reage: `bosque/nature.js` (números), `nature.mjs` (população, ataque e raros) e `nature-ui.js`. Depois rode `node nature-codice.mjs`.
- Caderno do Caçador: `bosque/hunt.js` (números e textos), `hunt.mjs` (bônus, alfa e baú) e `hunt-ui.js`. Todo golpe marcado no chão por bicho passa por `huntGuard`. Vitória em conteúdo novo deve somar 1 em `p.runs`. Depois rode `node hunt-codice.mjs`.
- Fendas e aliados: `bosque/rifts.js` (graus, lugares e aliados), `rift-boss.mjs` (roteiro), `allies.mjs` (comportamento) e `rifts-ui.js`. Sala de expedição nova pega o número em `rules.realmTools.runRoom`. Depois rode `node rifts-codice.mjs` e `node rifts.test.mjs`.
- Golpes de chefe e Caminhar Junto: `bosque/captures.js` (golpes, chefes e regras), `captures.mjs`, `together.mjs` e `captures-ui.js`. Chefe novo precisa ensinar um golpe. Depois rode `node captures-codice.mjs` e `node captures.test.mjs`.
- Guarda-roupa, casa e bairro: `bosque/wardrobe.js` e `home.js` (dados), `wardrobe.mjs` e `home.mjs` (servidor), `wardrobe-ui.js` e `home-ui.js`. Tinta nova entra no fim da lista. Depois rode `node home-codice.mjs` e `node home.test.mjs`.
- Primeira hora: `bosque/primer.js` (passos), `primer.mjs` e `primer-ui.js`. Botão novo na tela deve entrar em `reveals`. Depois rode `node primer-codice.mjs` e `node primer.test.mjs`.
- Mundo vivo: `bosque/realmlife.js` (números e textos), `seasons.mjs`, `legion.mjs`, `works.mjs` e `realmlife-ui.js`. Depois rode `node realmlife-codice.mjs` e `node realmlife.test.mjs`.
- Ofícios: `bosque/masters.js`, `masters.mjs` e `masters-ui.js`. Mistérios: `riddles.js` (só nomes) e `riddles.mjs` (só servidor). Não ponha solução em arquivo que o navegador recebe. Depois rode `node masters-codice.mjs`, `node masters.test.mjs` e `node riddles.test.mjs`.
- Céu, voo e torre: `bosque/sky.js` (ilhas e bandos), `wings.js` e `wings.mjs` (asas e voo), `tower-boss.mjs` (andares), `tower.mjs` (prêmio e ranking), `sky-art.js`, `sky-draw.js` e `wings-ui.js`. Quem escolhe alvo ou causa dano deve respeitar `rules.wings.reach`: ar e chão não se alcançam. Depois rode `node isles-codice.mjs`, `node sky-codice.mjs` e `node sky.test.mjs`.
- Agenda e coleção: `bosque/agenda.js`, `agenda-ui.js`, `trove.js`, `trove.mjs` e `trove-ui.js`. Sistema novo deve entrar na agenda com `rules.agenda.add`. Resposta de pista fica só em `trove.mjs`. Depois rode `node trove-codice.mjs` e `node trove.test.mjs`.
- Campo: `bosque/field.js`, `field.mjs` e `field-ui.js`. Depois rode `node field-codice.mjs` e `node field.test.mjs`.
- Festas e estrada: `bosque/fair.js`, `fair.mjs`, `road.mjs` e `fair-ui.js`. Sala privada nova entra na expressão de `instance-return.mjs`. Depois rode `node fair-codice.mjs` e `node fair.test.mjs`.
- Caminho: `bosque/calling.js`, `calling.mjs` e `calling-ui.js`. Campo novo que pertence à classe precisa entrar em `rules.second.fields`. Depois rode `node calling-codice.mjs` e `node calling.test.mjs`.
- Premium: `bosque/premium.js`, `premium.mjs` e `premium-ui.js`. Limite que muda com premium é função, nunca número direto. Benefício não pode mudar combate. Depois rode `node premium-codice.mjs` e `node premium.test.mjs`.
- Povos: `bosque/folk.js`, `folk.mjs` (casas e prova), `stands.mjs` (loja) e `folk-ui.js`. Depois rode `node folk-codice.mjs` e `node folk.test.mjs`.
- Coliseu e relógio dos chefes: `bosque/bellara.js`, `bellara.mjs`, `hourly.mjs` e `bellara-ui.js`. Depois rode `node bellara-codice.mjs` e `node bellara.test.mjs`.
- Pedras: `bosque/geodes.js`, `geodes.mjs` e `geodes-ui.js`. As receitas perdidas são sorteadas por mundo: nunca as envie ao navegador nem as escreva em issue, PR ou captura. Depois rode `node geodes-codice.mjs` e `node geodes.test.mjs`.
- Destino: `bosque/destiny.js`, `destiny.mjs` e `destiny-ui.js`. Depois rode `node destiny-codice.mjs` e `node destiny.test.mjs`.
- Disputas: `bosque/feud.js`, `feud.mjs`, `yard.mjs` e `feud-ui.js`. Depois rode `node feud-codice.mjs` e `node feud.test.mjs`.
- Laços: `bosque/ties.js`, `ties.mjs` e `ties-ui.js`. Depois rode `node ties-codice.mjs` e `node ties.test.mjs`.
- Força interior e espíritos: `bosque/inner.js`, `inner.mjs` e `inner-ui.js`. Depois rode `node inner-codice.mjs` e `node inner.test.mjs`.
- Antes de criar um campo no herói, procure o nome em `life.mjs` e no resto do código. Campo repetido apaga dado de jogador.
- Antes de mexer no que roda a cada passo ou em cada resposta do `/sync`, leia [Desempenho](docs/DESEMPENHO.md).
- `bosque/rules.js`: regras compartilhadas entre servidor e cliente.
- `bosque/story.mjs` e `bosque/story.js`: Capítulo I e painel de missões.
- `bosque/campaign.mjs` e `bosque/content.mjs`: grupos, raids, mistérios e catálogo.

## Antes de abrir uma alteração

1. Sincronize com `origin/recurso/montarias-e-galerias` antes de editar. Se usar uma branch de trabalho, crie-a a partir dessa versão e direcione a integração para ela, não para `main`. Não inclua dados reais nem credenciais.
2. Execute `npm test` de `bosque/` com Node.js 24, fora do banco usado por jogadores.
3. Se mudou a interface, teste pelo menos em desktop e em janela estreita. Anexe capturas reais usando heróis de teste.
4. Descreva como reproduzir a mudança e, se ela alterar dados salvos, como atualizar sem perder progresso. Mudanças que o jogador vê também devem atualizar o [Códice](docs/CODICE.md). Guia novo entra no [índice](docs/README.md). Não promova para `main` nem publique na AWS sem combinar o lançamento.

O servidor local grava dados no diretório de execução. Bancos SQLite, arquivos `.env` e chaves de administração não entram no Git.
