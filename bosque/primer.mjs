// Primeira hora no servidor: avança sozinho quando o passo se cumpre, entrega presentes uma vez e aceita pular.
import './rules.js'
import './primer.js'
import {randomUUID} from 'node:crypto'
export function primer({save,earn}){
 const G=rules.primer,checked=new WeakSet()
 function prepare(p){
  if(checked.has(p))return;checked.add(p);const q=p.primer;if(q===undefined)return
  if(!q||typeof q!=='object'||!Number.isInteger(q.n)||q.n<0){delete p.primer;return}
  p.primer={n:Math.min(G.steps.length,q.n),got:G.steps.filter(s=>Array.isArray(q.got)&&q.got.includes(s.key)).map(s=>s.key),...(q.end?{end:String(q.end)}:{})}
 }
 // Quem já fez algo antes da hora passa direto pelo passo.
 function step(p){
  if(!G.on(p))return null;const was=p.primer.n;let s
  while((s=G.steps[p.primer.n])&&G.ready(p,s))p.primer.n++
  if(p.primer.n===was)return null
  save(p);return G.steps[p.primer.n]?'Novo passo: '+G.steps[p.primer.n].title:'A estrada agora é sua. Escolha um caminho.'
 }
 function give(p,q){for(const [i,n] of Object.entries(q.bag||{}))p.bag[i]=(p.bag[i]||0)+n;p.gold+=q.gold||0}
 function action(p,{op,id}){
  if(!p.primer)return 'Você já conhece o caminho.'
  if(op==='primerGift'){
   const s=G.gift(p);if(!s)return 'Nenhum presente por enquanto.'
   if(s.gift.piece){
    if(p.pack.length>=rules.packRoom(p))return 'Libere espaço na mochila.'
    p.pack.push({id:randomUUID(),slot:0,rank:1,set:0,kind:{1:4,2:2,5:4,6:4,7:4,8:4,9:1,11:4}[p.job]??0,plus:1,affix:0,roll:2,sockets:[]})
   }
   give(p,s.gift);p.primer.got.push(s.key);save(p);return s.gift.text
  }
  if(!G.on(p))return 'Você já terminou a primeira jornada.'
  if(op==='primerSkip'){p.primer.end='pulou';save(p);return 'Tudo aberto. Boa viagem!'}
  if(op==='primerPath'){
   if(!G.choosing(p))return 'Termine os passos antes de escolher.'
   const q=G.paths.find(q=>q.key===id);if(!q)return 'Caminho desconhecido.'
   p.primer.end=q.key;give(p,q);earn(p,150);save(p);return 'Caminho escolhido: '+q.name+'. +'+q.gold+' ouro e +150 XP'
  }
 }
 return {prepare,step,action,fresh:p=>{p.primer={n:0,got:[]}}}
}
export const isPrimer=op=>['primerGift','primerSkip','primerPath'].includes(op)
