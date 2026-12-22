# Laços

Gerado por `bosque/ties-codice.mjs`. Não edite à mão: mude `bosque/ties.js` e rode `node ties-codice.mjs`.

![Casamento, valsa e corrida](imagens/lacos.jpg)

Tudo fica no botão **♥ Laços**. Nenhum laço dá vantagem de combate.

## Casamento

- Dois amigos de nível 10 vão ao **Altar das Cerejeiras** (-4560, 1360). Quem pede paga 500 de ouro, só no fim da cerimônia.
- A cerimônia dura 30 s. Se alguém sair do altar, ela para e nada é cobrado. Monstros não atacam noivos nem convidados.
- Quem assiste até o fim ganha 2 ervas e 30 XP, uma vez por dia.
- Qualquer um dos dois pode terminar. As bodas se perdem, e há 3 dias de espera para casar de novo.

Cada dia (UTC) tem uma tarefa. Ela vale 60 de ouro e 12 XP por nível para cada um.

| Dia | Tarefa | O que fazer |
| --- | --- | --- |
| Domingo | Descanso a dois | Sentem juntos por 60 segundos. |
| Segunda | Caçada | Vençam 20 monstros perto um do outro. |
| Terça | Colheita | Colham 10 recursos perto um do outro. |
| Quarta | Passeio | Andem 1.500 passos montados e juntos. Carona vale. |
| Quinta | Mãos dadas no perigo | Vençam 2 elites perto um do outro. |
| Sexta | Viagem | Visitem juntos 4 regiões diferentes das Terras do Sul. |
| Sábado | Baile | Dancem juntos por 45 segundos. |

| Bodas | Tarefas | Aparência |
| --- | --- | --- |
| Recém-casados | 0 | Um coração ao lado do nome. |
| Bodas de Pétala | 3 | Pétalas quando estão perto. |
| Bodas de Prata | 10 | A valsa, no painel de gestos. |
| Bodas de Ouro | 25 | Um elo de luz entre os dois. |
| Bodas de Estrela | 60 | Uma coroa de estrelas quando estão perto. |

## Irmandade

Juramento entre 2 e 6 amigos de nível 10. Cada um só pode ter uma. Toda vitória com um irmão a até 300 passos conta.

| Marca | Vitórias juntas |
| --- | --- |
| ◦ | 0 |
| ❂ | 100 |
| ✪ | 500 |
| ✺ | 2000 |

## Carona

Para amigos e companheiros de grupo, com um dos dois montado. Quem vai na garupa desce ao andar ou lutar. A carona também termina em voo, em barco, em área PvP ou quando quem leva muda de lugar.

## Corrida

A pista muda com a estação. São 2 voltas com 12 arcos. Na linha de largada, montado, aperte **P**. A largada sai em 12 s com até 8 corredores.

| Estação | Pista | Região | Largada |
| --- | --- | --- | --- |
| Floração | Volta das Borboletas | Prado das Borboletas | -1040, 2260 |
| Estio | Volta das Acácias | Savana das Acácias | -4103, 2260 |
| Colheita | Volta das Abóboras | Vale das Abóboras | -984, 1360 |
| Geada | Volta dos Espelhos | Salinas Espelhadas | -3040, 3160 |

- Todas as montarias correm igual. Passar a até 30 passos do centro do arco dá um galope de 1.3 s. A até 78, o arco conta, sem galope.
- As 3 primeiras chegadas do dia valem 70 de ouro e 15 XP por nível.
- Vencer contra rivais dá 1 medalha, até 5 por semana. No fim da semana, os três melhores tempos ganham 5, 3, 2.
- Medalhas compram Tinta Poeira de Pista (3) e Tinta Faixa do Vencedor (8).
- Durante a corrida ninguém luta, e monstros comuns não ferem quem corre.

## Gestos e foto

Tecla **]**: sentar, dançar, acenar, reverência, aplaudir, rir, chorar, festejar, valsa. A foto salva a cena com moldura e os nomes de quem está perto.

## Correio

Cartas de até 240 letras entre amigos, com um presente se quiser. A caixa guarda 30 cartas, até 5 da mesma pessoa. Presente não retirado em 14 dias volta. Carta sem presente some em 30 dias.

| Presente | Máximo por carta |
| --- | --- |
| Ouro | 500 |
| Minério | 20 |
| Erva | 20 |
| Essência | 20 |
| Lingote | 10 |
| Tinta | 10 |
| Poção | 10 |
| Peixe | 20 |
| Madeira | 20 |

## Para quem mexe no código

- `ties.js`: números. `ties.mjs`: regras. `ties-ui.js`: painel e desenho.
- `world.data.ties` guarda casais, irmandades, cartas e corrida. Convites, carona e corrida em andamento ficam na memória.
- Campos do herói: `lift`, `emote`, `knot` e `vow` são públicos. `tieNote`, `medals`, `turfGot`, `turfDay`, `turfWins` e `guestDay` são privados.
- `p.bonds` já existia: conta vitórias com heróis contratados. Não tem relação com este sistema.
- O presente sai de quem envia no envio e só entra em quem recebe ao ser retirado. Mundo e heróis são gravados juntos.
