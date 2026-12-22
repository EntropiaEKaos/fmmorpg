# Desempenho do servidor

Como o `/sync` gasta menos e como medir. Vale para `bosque/server.mjs`, `delta.js`, `hero-view.mjs`, `encounters.mjs` e `storage.mjs`.

## O que o servidor faz para gastar menos

- **Patch pronto em texto.** `stateDelta.encode` escreve a resposta por pedaços. O que mudou em um herói ou bicho é escrito uma vez e reaproveitado por todos que estão olhando.
- **Casas decimais.** Para os outros, a posição de um herói vai com um décimo de passo e o destino, inteiro. O próprio herói continua exato.
- **Fora da tela.** Quem está a mais de 640 passos (`FAR`) atualiza uma vez a cada quatro respostas. Alvo, grupo e golpe marcado não esperam.
- **Painéis lentos.** Diário, histórias, coleções e frente de guerra valem por meio segundo (`SETTLE`) se o jogador não deu nenhum comando. Em raid e arena, não.
- **Salas vazias.** Bicho em sala sem herói não procura alvo. A fauna só pensa em região com gente.
- **Dono do herói.** Fica guardado em memória em vez de ir ao banco a cada pedido.

## Medição

80 ou 120 heróis juntos, andando, com o gerador de carga na mesma máquina de dois núcleos. Média de duas rodadas com 80; uma rodada com 120.

| Cena | Pedidos por segundo, cada | Resposta | CPU de um núcleo | 95% respondidos em |
| --- | --- | --- | --- | --- |
| Sul, 80, antes | 9,5 | 12,6 KB | 101% | 96 ms |
| Sul, 80, agora | 14,4 | 6,8 KB | 87% | 37 ms |
| Última Vela, 80, antes | 12,4 | 11,0 KB | 94% | 62 ms |
| Última Vela, 80, agora | 15,5 | 5,6 KB | 69% | 25 ms |
| Bosque, 80, antes | 10,7 | 10,8 KB | 100% | 82 ms |
| Bosque, 80, agora | 15,0 | 5,3 KB | 78% | 31 ms |
| Bosque, 120, antes | 5,9 | 16,7 KB | 101% | 198 ms |
| Bosque, 120, agora | 9,6 | 7,7 KB | 91% | 111 ms |

Evolução, companheiros e mundo que reage somam cerca de 7% no Sul com 80 heróis. Média de duas rodadas no mesmo dia, com a máquina mais lenta que na tabela acima:

| Versão | Pedidos por segundo, cada | Resposta | 95% respondidos em |
| --- | --- | --- | --- |
| Só o servidor leve | 12,4 | 7,0 KB | 61 ms |
| Com os três sistemas | 11,5 | 7,1 KB | 74 ms |

Os números variam alguns pontos entre rodadas e mudam com a máquina. O servidor continua usando um núcleo só: o próximo salto é dividir o mundo em processos, por continente.

## Cuidados

- Campo novo em `players`, `mobs` ou `nodes` multiplica por todos que olham. Prefira número curto e nada que mude sozinho a cada ciclo.
- `keep` só pode entrar em resposta incremental. Quem perdeu a base recebe tudo de novo.
- `rede.test.mjs` garante que aplicar o patch reproduz a resposta completa.
