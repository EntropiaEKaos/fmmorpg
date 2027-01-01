# Os Ecos que Restam — playtest

Esta expansão dá continuidade à Biblioteca Viva de Éldor sem alterar classes, povos, habilidades, mercado de jogadores ou progressão de nível.

## 1. Arquivo Velado

A Estante dos Três Selos e a leitura de O livro que morde abrem uma cadeia de busca: uma inscrição nas ruínas revela a senha de uma passagem a oeste. A palavra depende do mundo. O diário anuncia a etapa, não publica a resposta nem a localização no atlas.

A câmara secreta é compartilhada entre leitores que já abriram sua passagem, sem entrada direta pelo mapa. O acesso, descoberta e coleção persistem por herói; os selos acesos expiram em 20 segundos e não sobrevivem a reinício. A saída leva de volta às ruínas.

- Lanterna das Memórias: relíquia colecionável única por herói, 300 ouro e 750 XP-base.
- Selo da Concórdia: dois leitores com a Lanterna devem tocar selos opostos em 20 segundos e continuar vivos, ativos e próximos. 450 ouro e 1.000 XP-base por herói elegível, apenas uma vez; quem já ganhou pode ajudar outra pessoa. Contas autenticadas devem ser distintas; no playtest de convidados, são exigidas sessões/personagens distintos. Não se pode completar de uma posição só.

Estas relíquias são insígnias no diário, não equipamento ou poder de combate. Interagir com P ou toque junto aos objetos. Consulte L → Biblioteca Viva e preserve os mistérios dos outros.

## 2. Dungeons mutáveis — Fendas Míticas

As Fendas Míticas existentes continuam exigindo nível 20, Fenda grau 3 e 1–5 heróis reais. Em vez de sortear o salão do meio por segundo ou dia, cada grau fica com uma rota determinística da segunda-feira UTC até a próxima: galeria estreita/circular e salvamento/núcleos pulsantes. O chefe e os modificadores são os temas semanais existentes. A primeira vitória elegível ganha o prêmio normal escalado pelo bônus semanal de 0%, 10% ou 20%; uma peça quando houver vaga. O limite segue 12 minutos, intervalo de 2 minutos e 10 graus progressivos; sem repetir o prêmio da semana. Durante uma expedição, não há alteração na virada semanal.

## 3. Invasões e caravanas

A Vigília Viva gira por Vila do Cedro, Porto da Lua, Aurévia, Lunargenta, Karn-Dhur, Ondália, Arborália e Nimbária. Nível 5+, suprimentos acumulados por caça e escolta, mínimo dois heróis e 12 pontos, janela sem sobreposição com a invasão legada. Derrote os invasores e o Comandante da Cinza; os defensores que contribuíram continuam recebendo o prêmio único.

Resultado da defesa afeta a loja local por 15 minutos: vitória -10%, derrota +15%. Caravana de Âmbar afeta apenas o Cedro: entrega -15%, saque/falha +15%, resgate -5%. Efeitos de origens distintas se combinam, limitados a -20%/+20%, e persistem após reinício até expirarem. O valor unitário é arredondado no servidor e exibido no cliente; compras de mercadorias comuns, consumíveis e kits regionais são afetadas. Não afeta a casa de leilão, relíquias equipáveis, armazéns, bancos, tarifas externas ou dinheiro real.

## Verificação técnica

`node world-depth.test.mjs`, `node mythic.test.mjs`, `node living-world.test.mjs`, `node living-world-http.test.cjs`, `node caravan.test.mjs` e `npm test`. A senha reside somente no servidor; dados de progressão, posição, sessão, compras e resultados são validados pelo servidor. A persistência usa os dados de herói e mundo existentes. Não requer banco ou infraestrutura adicional.

Estado: PLAYTEST; depende do PR #47 da Biblioteca Viva. Não publicado na AWS.
