// Run after changing regions, landmarks or the bestiary.
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {readFileSync,writeFileSync} from 'node:fs'
const file=new URL('../docs/CODICE.md',import.meta.url)
const start='<!-- atlas:inicio -->',end='<!-- atlas:fim -->'
const previous=readFileSync(file,'utf8')
const lines=[start]
for(const [i,biome] of rules.biomes.entries()){
 const regions=rules.provinces.filter(z=>z.biome===i)
 const {type,weak}=rules.defenses({atlas:regions[0].i,tier:1})
 lines.push('', '#### '+biome,'',type?
  'Resistência a '+rules.elementNames[type]+' (−25% de dano recebido). Fraqueza a '+rules.elementNames[weak]+' (+20%).':
  'Sem afinidade elemental. A armadura reduz o dano físico.',
  '','| Região e grau | Centro | Nativa | Patrulha | Ataque em área | Guardião | Marco e coordenadas |',
  '| --- | --- | --- | --- | --- | --- | --- |')
 for(const z of regions){
  const m=z.monument
  lines.push('| '+[z.name+' · '+z.tier,z.x+', '+z.y,...z.species,m.name+' · '+m.x+', '+m.y].join(' | ')+' |')
 }
}
lines.push('',end)
if(!previous.includes(start)||!previous.includes(end))throw Error('Faltam delimitadores do atlas.')
writeFileSync(file,previous.slice(0,previous.indexOf(start))+lines.join('\n')+previous.slice(previous.indexOf(end)+end.length))
