# Aurora de Éldor — playtest

Um novo ciclo de exploração da Biblioteca Viva, permanente e renovado semanalmente.
Não substitui o festival da Vila do Cedro, nem altera suas moedas ou árvore.

- No Bosque de Éldor procure a Lanterna da Aurora, próxima ao Manual de um viajante. Interaja com P ou toque.
- Abra L → Biblioteca Viva → Aurora de Éldor. O diário indica o nome do local e o livro necessário.
- Três chamas da memória, escolhidas em ordem rotativa dentre Bosque de Éldor, Campos de Centeio, Floresta de Bambu e Lago dos Nenúfares. Cada livro correspondente precisa ter sido descoberto pelo próprio personagem; depois procure a chama próxima ao púlpito.
- A rota vira segunda-feira UTC; progresso parcial da semana anterior expira. Releitura de livros permanece. A próxima chama só aparece quando a anterior foi visitada.
- A terceira chama paga +120 ouro e +250 XP base, somente uma vez por personagem por semana. Três jornadas concluídas em semanas distintas concedem o título permanente Portador da Aurora, também indicado por ✦ no nome.
- As pistas e o progresso estão no diário, não no mapa. Não há limite de nível ou classe específico.
- O estado é separado do cosmético `aurora` preexistente. O servidor valida sessão, distância, posição válida, ordem, livro descoberto e semana. Não há mudanças de banco de dados, novas compras nem inflação ilimitada.
- Sem mudança de regras de combate, classes, raças, equipamentos ou infraestrutura.

Teste: `node aurora.test.mjs && node aurora-http.test.mjs` dentro de bosque.

## Caderneta de Postais

Nova coleção independente: seis postais ilustrados com emblemas, título e microconto de Aurévia, Lunargenta, Karn-Dhur, Ondália, Arborália e Nimbária. Os postos de correio estão fisicamente nas capitais e usam interação P/toque. Cada postal é carimbado uma única vez, não ocupa a mochila, não gera ouro nem experiência, e pode ser relido em L → Biblioteca Viva → Caderneta de Postais, também acessível em Coleções de Éldor. Após seis postais ganha-se o título permanente e cosmético Mensageiro de Éldor (✉). O servidor valida proximidade e estado do personagem; não aceita obtenção remota.
