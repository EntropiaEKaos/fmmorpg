// Loja na praça no servidor. Nada sai da bolsa do dono antes da venda: cada compra confere tudo de novo e grava os dois juntos.
import {randomUUID} from 'node:crypto'
import './rules.js'
export function stands({players,stop,persist}){
 const S=rules.stands,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),open=new Map(),checked=new WeakSet(),note=(p,text)=>{p.standNote={text,at:Date.now()}}
 function prepare(p){if(checked.has(p))return;checked.add(p);delete p.stand;delete p.standNote}
 function shut(p,text){if(!open.has(p))return false;open.delete(p);delete p.stand;if(text)note(p,text);return true}
 function start(p,{title,items},muted){
  if(!S.place(p))return 'A loja só abre nas cidades.';if(muted)return 'Envio suspenso pela equipe.';if(p.down||p.out||p.aloft||p.lift)return 'Agora não dá para abrir a loja.'
  if(!Array.isArray(items)||!items.length||items.length>S.room(p))return 'Ponha de 1 a '+S.room(p)+' itens.'
  const list=[],used=new Set();for(const q of items){
   if(!q||!['piece','good','geo','card'].includes(q.kind)||!Number.isSafeInteger(q.price)||q.price<1||q.price>S.gold)return 'Confira os preços.'
   if(q.kind==='piece'?typeof q.ref!=='string':q.kind==='card'?!(typeof q.ref==='string'&&rules.wild.get(q.ref)):q.kind==='geo'?!(Number.isInteger(q.ref)&&q.ref>=0&&q.ref<8):!(typeof q.ref==='string'&&Object.hasOwn(S.goods,q.ref)))return 'Isso não se vende na praça.'
   const n=q.kind==='piece'?1:q.n;if(!Number.isInteger(n)||n<1||n>9999||S.has(p,q)<n)return 'Você não tem tudo isso para vender.';const key=q.kind+q.ref;if(used.has(key))return 'Não repita o mesmo item.';used.add(key)
   list.push({id:randomUUID(),kind:q.kind,ref:q.ref,n,price:q.price})
  }
  stop(p);p.stand={t:S.clean(title)||'Loja de '+p.name};open.set(p,{list,x:p.x,y:p.y});return 'Loja aberta. Andar ou lutar fecha a loja.'
 }
 function buy(p,{id,item,n},t){
  const a=[...open.keys()].find(q=>q.id===id);if(!a||a===p||t-a.last>6000)return 'Esta loja fechou.';step(a);if(!open.has(a))return 'Esta loja fechou.';if(!rules.sameSpace(p,a)||d(p,a)>S.range)return 'Chegue perto da loja.'
  const o=open.get(a),q=o.list.find(q=>q.id===item);if(!q)return 'Este item já saiu.';const k=q.kind==='piece'?1:n;if(!Number.isInteger(k)||k<1||k>q.n)return 'Quantidade inválida.'
  if(S.has(a,q)<k){o.list=o.list.filter(v=>v!==q);if(!o.list.length)shut(a,'Sua loja fechou.');return 'Este item já saiu.'}
  const cost=q.price*k;if(p.gold<cost)return 'Custa '+cost+' de ouro.';if(q.kind==='piece'&&p.pack.length>=rules.packRoom(p))return 'Sua bolsa está cheia.'
  let name;if(q.kind==='piece'){const i=a.pack.findIndex(v=>v.id===q.ref),[piece]=a.pack.splice(i,1);p.pack.push(piece);name=(piece.name||rules.slots[piece.slot])+' +'+piece.plus}
  else if(q.kind==='geo'){a.geo=rules.geo.have(a);p.geo=rules.geo.have(p);a.geo[q.ref]-=k;p.geo[q.ref]+=k;name=k+' geodo '+rules.geo.kinds[q.ref].name}
  else if(q.kind==='card'){a.cards[q.ref]-=k;if(!a.cards[q.ref])delete a.cards[q.ref];(p.cards??={})[q.ref]=rules.cards.count(p,q.ref)+k;name=k+' carta '+rules.wild.get(q.ref).name}
  else{const g=S.goods[q.ref];rules.works.take(a,g,k);rules.post.give(p,g,k);name=k+' '+g.name.toLowerCase()}
  p.gold-=cost;a.gold+=cost;q.n-=k;if(q.n<1)o.list=o.list.filter(v=>v!==q);note(a,p.name+' comprou '+name+' por '+cost+' de ouro.');if(!o.list.length)shut(a,'Tudo vendido! Sua loja fechou.');persist();return 'Comprado: '+name+'.'
 }
 function action(p,a,t,muted){if(a.op==='standOpen')return start(p,a,muted);if(a.op==='standClose')return shut(p)?'Loja fechada.':'Sua loja não está aberta.';return buy(p,a,t)}
 function step(p){const o=open.get(p);if(o&&(d(p,o)>3||!S.place(p)||p.down||p.out||p.lift||p.aloft))shut(p,'Sua loja fechou.')}
 let next=0
 function tick(t){if(t<next)return;next=t+1000;const active=new Set(players.values());for(const p of open.keys())if(!active.has(p)||t-p.last>12000)shut(p);else step(p)}
 const show=(a,q)=>({id:q.id,kind:q.kind,ref:q.ref,n:q.n,price:q.price,...(q.kind==='piece'?{piece:a.pack.find(o=>o.id===q.ref)}:{})})
 // Só quem está perto recebe a lista de cada loja.
 const view=p=>open.size?[...open].filter(([a,o])=>S.place(a)&&!a.down&&!a.out&&!a.aloft&&!a.lift&&d(a,o)<=3&&(a===p||rules.sameSpace(p,a)&&d(p,a)<=S.range+20)).slice(0,6).map(([a,o])=>({id:a.id,name:a.name,t:a.stand.t,items:o.list.filter(q=>S.has(a,q)).map(q=>show(a,q))})):undefined
 return {prepare,action,step,tick,view,shut,open}
}
export const isStand=op=>['standOpen','standClose','standBuy'].includes(op)
