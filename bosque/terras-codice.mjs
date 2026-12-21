// Gera docs/TERRAS-DO-SUL.md. Rode depois de mudar regiões, criaturas, vilas ou capitais.
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './lands.js'
import {writeFileSync} from 'node:fs'
const line=(...cells)=>'| '+cells.join(' | ')+' |',head=(...names)=>[line(...names),line(...names.map(()=>'---'))]
const out=['# Terras do Sul','','Gerado por `bosque/terras-codice.mjs`. Não edite à mão: mude `bosque/lands.js` e rode `node terras-codice.mjs`.','',
 '## Regiões e biomas','','Cada região tem quatro bandos: o nativo, dois vizinhos em visita e o colosso.','',
 ...head('Região','Bioma','Grau','Centro','Afinidade · fraqueza','Nativo','Colosso','Marco'),
 ...rules.lands.map(z=>{const {type,weak}=rules.defenses({atlas:z.i,tier:1});return line(z.name+(z.village?' ⌂':''),rules.biomes[z.biome],z.tier,z.x+', '+z.y,type?rules.elementNames[type]+' · '+rules.elementNames[weak]:'Nenhuma',z.native.name,rules.colossi[z.colossus].name,z.monument.x+', '+z.monument.y)}),
 '','## Colossos','','![Os 35 colossos](imagens/sul-galeria-colossos.jpg)','',...head('Colosso','Onde encontrar'),
 ...rules.colossi.map(n=>line(n.name,rules.lands.filter(z=>z.colossus===n.n).map(z=>z.name).join(' · '))),
 '','## Nativos','','![Os 70 nativos](imagens/sul-nativos.jpg)',
 '','## Vilas','',...head('Vila','Região','Anfitrião','Contador de histórias'),...rules.villages.map(v=>line(v.name,rules.provinces[v.i].name,v.host,v.teller)),
 '','## Capitais','',...head('Capital','Tema','Distritos','Passagens'),
 ...rules.capitals.slice(2).map(cap=>line(cap.name,cap.theme,cap.districts.join(' · '),rules.routes.filter(r=>r.from===cap.room).map(r=>rules.province(r.u,r.v).name).join(' · '))),
 '','## Criar uma região nova','','1. Troque uma linha da tabela `rows` em `lands.js`. A ordem define a posição e o índice salvo nos heróis, então não reordene nem insira linhas no meio.','2. Chão, objetos, clima e corpo da criatura precisam existir na arte. `node terras.test.mjs` aponta o que faltar.','3. Rode `node terras-codice.mjs`.','']
writeFileSync(new URL('../docs/TERRAS-DO-SUL.md',import.meta.url),out.join('\n'))
