# Legado de Éldor — armas lendárias evolutivas

**Evolução de jogo (playtest, ainda não publicada).** Uma arma de raridade Lendária ou Mítica, refinada em +9 ou acima e equipada no slot da arma, pode ser vinculada ao herói na aba ✦ Legado do painel Pedras, acessível pelo painel do personagem (B), pela Oficina e pela seleção na bolsa.

| Etapa | Caça necessária depois do vínculo | Bônus total PvE | Aura da arma |
|---|---|---|---|
| Adormecida | vincular arma elegível | 0% | — |
| Centelha | 12 criaturas comuns grau 3+ | +2% | ciano |
| Ressonância | 6 elites grau 3+ | +4% | violeta |
| Desperta | 3 colossos ou gigantes naturais grau 3+ | +6% | dourada |

O avanço só ocorre na morte processada pelo servidor, quando a arma vinculada está equipada e refinada a +9 ou mais, em caça aberta. Alvos de treino, PvP, eventos, invocações especiais/instâncias e monstros abaixo do grau exigido não rendem progresso. O bônus é aditivo ao sistema de Pedras e não aumenta o dano em PvP. Não há ouro, XP ou itens extras pelo legado. Só um vínculo por herói, e o progresso não acompanha a peça ao ser negociada. Guardar a arma ou perder o +9 suspende a evolução e o efeito, sem perder o estágio; a perda definitiva da arma remove o vínculo. Cada fase aumenta a cor/intensidade do brilho aplicado à arma pixel-art, visível também por outros jogadores (somente o estágio visual é divulgado). Tooltip da comparação, painel e detalhes de inventário mostram o estágio, bônus e objetivo.

## Testes

- `node bosque/legendary.test.mjs`: testes de três fases, requisitos da peça, tentativa de forjar payload, abates rejeitados, repetição, bônus +2/4/6%, PvP sem bônus, arma guardada/refinamento abaixo de +9, visibilidade pública apenas do estágio, abate real HTTP e persistência após reinício.
- `node bosque/geodes.test.mjs`: regressão completa de geodos, refino, misturas, orbe e reinício.
- Capturas de demonstração usam personagem isolado de teste, equipado com cajado lendário +9 e 11/12 abates preparados para mostrar a transição por abate real. Não usa dados de produção.
- Chromium desktop 1280×800: entrada real com personagem de teste, painel B → Legado, seleção via Tab e ataque via Espaço; abate de Fagulha errante (west1), -523 PV, desbloqueio Centelha com +2%, aura ciano e mensagem no chat, reabertura do painel com 12/12 concluído e próxima meta elite 0/6. 1266 quadros capturados sem erro JS, vídeo explicativo de aproximadamente 23 segundos. O estágio anterior foi preparado no banco isolado apenas para encurtar a demonstração. Testado desktop emulado; celular físico e balanceamento humano de longo prazo não validados.
