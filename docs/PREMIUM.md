# Conta premium

Gerado por `bosque/premium-codice.mjs`. Não edite à mão: mude `bosque/premium.js` e rode `node premium-codice.mjs`.

Fica em **Agenda → Premium**. O premium vende conforto, espaço e aparência, nunca força. **Ainda não existe venda:** a equipe concede os dias.

![Situação da conta, tabela do que muda e pelagens](imagens/premium.jpg)

## O que muda

|  | Grátis | Premium |
| --- | --- | --- |
| Mapas, chefes, classes e festas | Tudo | Tudo |
| Dano, vida e chance de item | Igual | Igual |
| Bolsa | 36 espaços | 48 espaços |
| Canteiros da horta | Até 10 | Até 14 |
| Itens na loja da praça | 8 | 14 |
| Conjuntos de roupa | 4 | 10 |
| XP de descanso | — | +20% na primeira hora de caça do dia |
| Ofício enquanto você está fora | — | 2 pontos por hora, até 16 por dia |
| Presente do mês | — | Uma tinta, um móvel e uma pelagem de montaria |

- Vale para todos os heróis da conta.
- Quando acaba, nada some. Peças além do limite, canteiros plantados e conjuntos salvos continuam; só não dá para acrescentar mais.
- O XP de descanso só gasta tempo enquanto o herói está ganhando XP. É por herói.
- O estudo conta o tempo fora do jogo, em um ofício já escolhido, e só o período em que a conta tinha premium.
- Premium não dá dano, vida, peças, geodos, vantagem em PvP nem nada sorteado.

## Presente do mês

Entra sozinho no primeiro login do mês com premium e fica para sempre. O ciclo tem doze meses.

| Mês | Tinta | Móvel | Pelagem das montarias clássicas |
| --- | --- | --- | --- |
| janeiro | Aurora de Janeiro | Vitral da aurora | Aurora Boreal |
| fevereiro | Serpentina | Lanterna de folia | Carnaval |
| março | Folha Seca | Árvore de outono | Outono Vivo |
| abril | Pérola | Estátua de pérola | Pérola |
| maio | Rosa Antiga | Canteiro de rosas | Rosa Antiga |
| junho | Brasa de Junho | Candelabro de junho | Fogueira |
| julho | Geada Azul | Cristal de geada | Geada |
| agosto | Ipê-amarelo | Ipê-amarelo | Ipê |
| setembro | Broto de Setembro | Bambu florido | Primavera |
| outubro | Assombro | Cogumelo assombrado | Assombro |
| novembro | Noite de Novembro | Diamante noturno | Estrelada |
| dezembro | Ouro de Dezembro | Harpa dourada | Dourada |

## Para a equipe

Só o administrador, em **/admin → Personagens**:

- **Aplicar premium** em um herói vale para a conta dele. Use de 1 a 365 dias, ou um número negativo para tirar.
- **Dar dias a todos** soma de 1 a 90 dias em todas as contas cadastradas. Conta criada depois não recebe.
- Os dois pedem motivo e aparecem no Histórico. Contas da equipe também podem receber, para testar.

## Para quem mexe no código

- `premium.js`: regras. `premium.mjs`: servidor. `premium-ui.js`: tela. O painel usa `premiumBook` em `control.mjs`.
- `world.data.premium.accounts` guarda, por conta: `until`, `months` e `log` (as últimas 30 mudanças). Herói sem conta usa a chave `heroi:<id>`.
- Herói: `premium` e `patron` são refeitos pelo servidor a cada resposta, então editar o herói não adianta. `rested`, `study`, `seenAt` são privados; `coat` é público.
- Limite que muda com premium é função: `rules.packRoom(p)`, `rules.stands.room(p)`, `rules.wardrobe.room(p)` e `rules.farm.plots(p)`. Não escreva o número direto.
- `premium.test.mjs` compara os números de combate com e sem premium. Benefício novo não pode quebrar essa comparação.
- **Antes de vender:** faltam pagamento, reembolso, termos de uso e revisão jurídica. Não ligue pagamento direto em `premiumGrant`: o aviso de pagamento pode chegar duas vezes, e cada um precisa valer uma vez só.
