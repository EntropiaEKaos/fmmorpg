import './rules.js'
import {readFileSync,writeFileSync} from 'node:fs'
const path=new URL('../docs/CODICE.md',import.meta.url)
const doc=readFileSync(path,'utf8')
const start='<!-- alforje:inicio -->',end='<!-- alforje:fim -->'
const lines=[start,'## Alforje das 36 regiões','',
 'Abra **T → Alforje**. Em **Meus itens**, equipe uma relíquia, consuma uma provisão ou abra um kit. Escolha uma região na lista para consultar seus 20 itens em duas páginas. Em Aurévia, Lunargenta, Vila do Cedro e Porto da Lua, use **Comprar** para pagar em ouro.',
 '',
 'Cada abate comum nas caçadas do Atlas tem 12% de chance de render um item local. Elites dessas caçadas sempre dão um item. Se sair uma relíquia que você já possui, recebe uma provisão da mesma região.',
 '',
 'As 216 relíquias ocupam um único espaço compartilhado. Trocar a relíquia altera os máximos de vida e mana sem restaurá-los. As 216 provisões respeitam esses máximos e compartilham uma espera de 15 segundos. Os 288 kits transferem o conteúdo para a bolsa ao abrir.','']
for(const z of rules.provinces){
 lines.push('### '+z.name,'','| Item | Tipo | Efeito ou conteúdo | Ouro |','| --- | --- | --- | ---: |')
 for(const r of rules.sundries.filter(r=>r.region===z.i))lines.push('| '+[r.name,r.type,r.text,r.price].join(' | ')+' |')
 lines.push('')
}
lines.push(end)
const section=lines.join('\n')
writeFileSync(path,doc.includes(start)?doc.slice(0,doc.indexOf(start))+section+doc.slice(doc.indexOf(end)+end.length):doc.trimEnd()+'\n\n'+section+'\n')
