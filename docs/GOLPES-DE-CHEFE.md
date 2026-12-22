# Golpes de chefe e Caminhar Junto

Gerado por `bosque/captures-codice.mjs`. Não edite à mão: mude `bosque/captures.js` e rode `node captures-codice.mjs`.

Nada daqui vale contra outros heróis nem em área PvP.

![Aba Golpes, essência no ar e efeito](imagens/golpes.jpg)

## Golpes de chefe

Lute contra um colosso ou chefe de reino. Quando ele cai, a essência fica no ar por 45 s para quem participou e está por perto. Capture com a tecla barra (**/**) ou no botão. Custa 4 essências da bolsa.

- Um golpe por vez, escolhido em **Jornada (I) → Golpes**. Recarga de 40 s.
- O mesmo golpe capturado de chefes diferentes sobe de grau, até 3. Cada grau acima do primeiro dá +15% de efeito.
- Em masmorras e nas [Fendas](FENDAS-E-ALIADOS.md), a essência do último chefe aparece para o grupo todo.
- As quatro raids finais não dão golpe: elas já despertam os [poderes dos reinos](EVOLUCAO.md).

| Golpe | Efeito | Chefes que ensinam |
| --- | --- | --- |
| Pisada de Titã | 190% do ataque em volta de você e prende por 1,2 s. | Vó Cucúrbita, Leão de Âmbar Velho, Sentinela dos Menires, Verme das Dunas, Mamute da Primeira Neve, Senhor do Magma, Colosso de Sucata, Tambú, o Gorila-Rei, Shuten, o Rei Oni, Leão de Jade, Três-Montanhas, o Avô, Tirano-Rei, Martelo-Mor, o Rei de Pedra, Bocarra, a Minhoca-Mãe, Titã da Montanha |
| Sopro de Dragão | 270% do ataque em fogo em volta do alvo. | Basilisco Petrificado, Hidra de Gelo, Salamandra Imperial, Dragão de Ametista, Hidra de Ossos, O Primeiro Dragão, Vulkar, o Magma Antigo, Serpentário, a Hidra de Ossos, Cérbero, Guardiã do Zênite |
| Abraço da Maré | 200% do ataque em gelo em volta do alvo e prende por 1,5 s. | Tian, a serpente de jade, Kraken do Naufrágio, Leviatã da Tormenta, Mãe Luminosa, A Grande Onda, A Carpideira, Koi, Senhora do Lago, Morana, a Viúva do Gelo, Leviatã Cego |
| Ferroada da Rainha | 360% do ataque em uma área pequena no alvo. | Rainha Dourada, Escorpião de Cornalina, A Tecelã, Mestre das Sombras, Rainha Escavadora, Ferrão, o Acorrentado, Teceloa, a Rainha das Teias, Rainha Quitina |
| Asa de Fênix | 130% do ataque em volta de você e recupera 25% da sua vida. | Imperatriz das Asas, Roca dos Picos, Fênix das Cinzas, Yang, o Sol, Raposa de Nove Caudas, Roca, a Ave-Montanha |
| Seiva Antiga | Você e o grupo por perto recuperam 20% da vida. | Sapo-Imperador, Baco Retorcido, Avô Raiz, Patriarca Fúngico, Pai-Bambu, o Ancião, Bocarra, a Flor Faminta, Velho Nó, a Árvore-Boca, Vovó Micélia |
| Olhar do Lich | 210% do ataque em volta do alvo e recupera 25% da mana. | O Espantalho-Rei, Faraó sem Nome, O Olho na Névoa, O Arquivista, Capitão Vazio, Yin, a Lua, Arauto da Fenda, O Cobrador, O Ceifador |
| Carapaça | −35% de dano de monstros por 6 s. | Carapaça do Recife, Tartaruga-Mundo, Ignar, o Caranguejo de Lava, Breu |
| Brado do Senhor | Você e o grupo por perto causam +15% de dano em monstros por 7 s. | Rei do Tabuleiro, Guerreiro de Nanquim, Barba de Cobre, Contramestre Sem Rosto, General de Terracota, Minos, o Juiz, Barão Kobold, Almirante Sem Chão |
| Coração de Cristal | Seus próximos 3 golpes em monstros causam +60%. Dura até 10 s. | Guardião de Atlan, Prisma, a Tecelã, Coração Cantante, Drusa, o Coração do Geodo, Furacão, o Primeiro Vento |

São 82 essências ao todo.

## Caminhar Junto

Ligue em **Crônicas (N) → Grupo**. Quando alguém do grupo está a até 900 passos e 8 níveis ou mais abaixo, a força e a resistência do veterano ficam parecidas com as dele.

- O veterano recebe XP a mais, conforme a diferença de nível.
- Quem está sendo ajudado recebe +25% do XP do abate.
- Volta ao normal ao se afastar, sair do grupo ou desligar.

## Para quem mexe no código

- `captures.js`: golpes, chefes e regras. `captures.mjs` e `together.mjs`: servidor. `captures-ui.js`: tela.
- Chefe novo de reino entra em `giants`; corpo novo de colosso, em `bodies`. `node captures.test.mjs` acusa se faltar.
- Campos do herói: `essences` (coleção), `strike`, `strikeAt` e `walk`. `essence` e `walking` são passageiros.
- Todo dano de monstro no herói passa por `walkIn` e `strikeGuard`, em `wardDamage`.
