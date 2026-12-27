# Os Segredos de Éldor · Caçadas lendárias

Uma caçada solo, diferente do Caderno do Caçador. Maera, rastreadora no Bosque
de Éldor (ao norte da clareira inicial), fornece uma pista regional. Acesse
também Diário → Caçadas lendárias, inclusive por toque. É preciso falar com
Maera a até 52 passos, seguir o primeiro rastro físico e examinar o segundo.
O mapa aponta o próximo vestígio quando o aventureiro está na região. Um novo
alvo é selecionado diariamente, à meia-noite UTC.

| Fera | Região | Nível | PV | Recompensa |
|---|---|---:|---:|---|
| Cervo da Bruma | Bosque de Éldor | 12 | 520 | 160 ouro + 260 XP |
| Grifo do Relâmpago | Vale dos Raios | 15 | 640 | 190 ouro + 320 XP |
| Escorpião de Obsidiana | Campos de Âmbar | 18 | 760 | 220 ouro + 380 XP |

Cada fera tem silhueta, paleta e pistas próprias. Seguindo o segundo rastro,
o jogador desperta a fera. Ela persegue dentro do covil, ataca o proprietário
com círculos vermelhos (1,2 s de aviso) e entra em fúria abaixo de 35% de vida:
maior raio, dano e frequência. Desvie e use as habilidades existentes.
O encontro tem limite de 150 s, é privado ao herói que o despertou e não ataca
outras pessoas. Não existe dano/loot coletivo ou transferência de crédito.
Combate em terra firme e fora de PvP; sair da área, perder a conexão,
desmaiar ou deixar o relógio acabar cancela o encontro. Após 45 s, pode
reexaminar o segundo vestígio. Reiniciar o servidor não recria um chefe ativo.

O prêmio é pago automaticamente uma vez por dia UTC após a vitória real,
com troféu permanente de cada espécie. Vencer as três espécies distintas
libera a tinta **Vigília das Feras**, no Guarda-roupa (Jornada → Visual),
cosmética e não negociável. O prêmio e registro persistem no mesmo herói, sem
loot normal, crédito de abates ou duplicação do Caderno. Não há captura,
dominação, essência de chefe, montaria ou classe nova.

## Validação

`node legendary-hunts.test.mjs`: três rotações, zonas, níveis, ordem/proximidade,
restrições, isolamento de alvo, esquiva, pressão, recompensa, tinta, replay e
retentativa/reinício. `node legendary-hunts-http.test.mjs`: servidor SQLite
durável em porta livre, herói veterano de teste, caminhada real até os dois
rastros, /sync resistente a estado forjado, alvo invisível ao segundo herói,
combate, pagamento e SIGKILL/reinício sem duplicação de prêmio.
