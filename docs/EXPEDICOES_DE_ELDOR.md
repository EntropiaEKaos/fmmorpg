# Segredos de Éldor — Expedições de exploração

Três sítios arqueológicos, gerados de forma determinística a partir da semente persistente de cada reino. O mapa não exibe o relicário, nem revela coordenadas secretas: em **Reino → Enigmas**, o diário mostra a região e uma direção aproximada de cada arco. Viaje, explore a pé e pressione **P** ou toque nos objetos ao chegar. Cada expedição requer um nível mínimo, indicado no diário. A campanha, os seis enigmas antigos e as Fendas Míticas permanecem independentes.

| Expedição | Nível | Jornada | Relicário (uma vez por herói) |
|---|---:|---|---|
| Ruínas dos Três Ecos | 8 | Leia a ordem da inscrição no arco. Ache os pilares Raiz, Rio e Estrela e acenda-os nessa ordem. Erro de ordem apaga os ecos; repetir um eco já aceso não reinicia. | 180 ouro + 520 XP |
| Sepulcro do Cartógrafo | 15 | Leia três fragmentos espalhados. Eles aparecem no diário na ordem correta; volte ao arco e selecione a palavra formada. | 300 ouro + 880 XP |
| Trilha da Coroa Perdida | 25 | Siga a direção indicada no arco, localize as três marcas sucessivas: cada descoberta revela a próxima pista e o próximo objeto. | 440 ouro + 1.300 XP |

Após solucionar o desafio, um relicário iluminado aparece nas proximidades. Ele precisa ser encontrado e recuperado fisicamente. As tintas cosméticas **Âmbar Arqueológico** (1 relicário) e **Coroa de Malaquita** (3 relicários) são liberadas no Guarda-roupa, sem atributos. Total das três primeiras vitórias: 920 ouro e 2.700 XP. Nenhum prêmio pode ser repetido, vendido ou transferido a outro herói como desbloqueio.

## Segurança e persistência

- O servidor valida objeto existente, posição real (46 unidades), mundo aberto, personagem vivo, a pé e fora de guerra/partida. Solicitações de item ou ação não alteram posição nem progressão.
- Ordem, palavras, coordenadas completas e relicários não resolvidos são mantidos no servidor e não enviados ao navegador. A posição inicial de cada sítio fica estável após reinício; três regiões de graus 2, 3 e 4, fora dos monumentos, portas, outros enigmas e alcance inicial de colossos.
- Progresso, inscrições lidas, resolução, prêmio e cosméticos são salvos no registro do próprio herói; não há temporizador ou reset diário.
- Se um mapa futuro impossibilitar a colocação de um sítio, ele é omitido em vez de derrubar o servidor.
- A renderização reutiliza a lógica de interação com os enigmas, mas adiciona tipos de arte exclusivos (arco, pilar, fragmento, marco e relicário).
- Teste: `node bosque/exploration.test.mjs` (120 sementes, todos os três desafios, estados inválidos, distâncias e recompensas, duas sessões HTTP reais, com deslocamento autoritativo e persistência pós-reinício).
