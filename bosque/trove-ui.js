// Coleção na tela: álbum de cartas, pista de tesouro e diário de coleção.
let cardHome='sul',cardOnly=false,troveToast=0
const cardKey=()=>JSON.stringify([p.cards,p.deck,cardHome,cardOnly])
// Carta: moldura pela raridade, retrato do bicho e efeito.
function drawCard(cv,q,n){
 const C=rules.cards,r=C.rank(q),hue=['','#9ab0c0','#6bbcff','#ffb94d'][r],pic=document.createElement('canvas');cv.width=132;cv.height=168;const g=cv.getContext('2d');g.imageSmoothingEnabled=false
 g.fillStyle='#0a121c';g.fillRect(0,0,132,168);g.fillStyle=n?hue:'#2a3a48';g.fillRect(3,3,126,162);g.fillStyle='#101c2a';g.fillRect(7,7,118,154)
 const sky=g.createLinearGradient(0,22,0,104);sky.addColorStop(0,n?q.colors[0]+'88':'#182634');sky.addColorStop(1,'#0c1622');g.fillStyle=sky;g.fillRect(10,24,112,82);wildPortrait(pic,q,!!n);g.drawImage(pic,8,28)
 g.textAlign='center';g.fillStyle=n?'#fff0c8':'#8a9aa8';g.font='bold 11px Georgia';const name=n?q.name:'? ? ?';g.fillText(name.length>19?name.slice(0,18)+'…':name,66,19);g.fillStyle=hue;g.font='12px Arial';g.fillText('★'.repeat(r),66,121);g.fillStyle=n?'#d8e4ec':'#6a7a88';g.font='11px Arial'
 const text=C.kinds[C.kind(q)].text(r),words=text.split(' ');let line='',y=136;for(const w of words){if(g.measureText(line+w).width>108){g.fillText(line.trim(),66,y);y+=13;line=''}line+=w+' '}g.fillText(line.trim(),66,y)
 if(n>1){g.fillStyle='#ffd86a';g.fillRect(100,88,24,16);g.fillStyle='#1a1208';g.font='bold 11px Arial';g.fillText('×'+n,112,100)}
}
function cardsPage(area){
 const C=rules.cards,{add,button,actions,head}=pageKit(area),have=C.kept(p),sum=C.sum(p),full=C.full(p),spare=C.spares(p)
 add('p',have.length+' de '+rules.wild.all.length+' cartas · '+full.length+' de '+C.sets.length+' conjuntos. Cada espécie da fauna guarda uma carta. Depois de '+C.sure+' abates sem achar, ela vem com certeza.')
 head('Baralho · '+C.inDeck(p).length+'/'+C.deck);const deck=add('div',null,'cardGrid');for(const k of C.inDeck(p)){const q=rules.wild.get(k),d=node(deck,'div'),cv=node(d,'canvas');drawCard(cv,q,1);button(d,'Tirar',()=>send('cardDeck',{list:C.inDeck(p).filter(v=>v!==k)}))}if(!C.inDeck(p).length)node(deck,'p','Vazio. Ponha até três cartas para receber o efeito delas.')
 add('p',Object.keys(sum).length?'Efeito total: '+Object.entries(sum).filter(([,n])=>n).map(([k,n])=>C.kinds[k].text(n)).join(' · ')+'.':'Sem efeito ainda.');add('p','Duas cartas da mesma região no baralho somam mais 1. A cada '+C.every+' conjuntos completos do mesmo tipo, +1 permanente. Teto de '+C.cap+' por tipo. Não vale em PvP.')
 head('Álbum');const tabs=actions();for(const [k,name] of wildPlaces()){const b=button(tabs,name,()=>{cardHome=k;agendaRedraw()});if(k===cardHome)b.className='on'}const only=button(tabs,cardOnly?'Ver todas':'Só as minhas',()=>{cardOnly=!cardOnly;agendaRedraw()});only.setAttribute('aria-pressed',cardOnly)
 add('p','Você tem '+spare+' repetidas. Troque '+C.swap+' por uma que falta em um conjunto já começado, ou venda na sua loja da praça.')
 let shown=0;for(const s of C.sets.filter(s=>s.home===cardHome)){const mine=s.cards.filter(k=>C.count(p,k)).length;if(cardOnly&&!mine)continue;shown++;const box=add('div',null,'cardSet'+(mine===s.cards.length?' on':'')),t=node(box,'div',null,'cardTop');node(t,'strong',s.name+' · '+mine+'/'+s.cards.length);node(t,'span',C.kinds[s.kind].name);if(mine&&mine<s.cards.length)button(t,'Trocar '+C.swap,()=>send('cardSwap',{id:s.key}),spare<C.swap)
  const grid=node(box,'div',null,'cardGrid');for(const k of s.cards){const q=rules.wild.get(k),n=C.count(p,k),d=node(grid,'div'),cv=node(d,'canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',n?q.name:'Carta que falta');drawCard(cv,q,n);if(n){const on=C.inDeck(p).includes(k);button(d,on?'No baralho':'Usar',()=>send('cardDeck',{list:[...C.inDeck(p),k]}),on||C.inDeck(p).length>=C.deck)}}}
 if(!shown)add('p','Nenhuma carta daqui ainda.')
}
function trailPage(area){
 const T=rules.trail,q=state.trail,{add,button,actions,head,bar}=pageKit(area);add('p','Pistas aparecem ao vencer monstros ou coletar. Cada uma leva à próxima, e a última é o tesouro. Você já abriu '+T.done(p)+'.')
 if(!q){add('p','Você não tem uma pista agora.')}else{
  head('✕ Tesouro '+T.grades[q.tier].name+' · etapa '+(q.n+1)+' de '+q.total);bar(q.total,q.n,'Etapas');add('p',q.text,'oddText');if(q.left)add('p','Faltam '+q.left+'.');if(q.heat)add('p','Última farejada: '+q.heat);const a=actions();if(q.smell)button(a,'Farejar',()=>send('trailSmell'),!!p.room);if(q.dig)button(a,'Cavar aqui',()=>send('trailDig'),!!p.room);const drop=button(a,'Jogar fora',()=>{if(drop.dataset.sure)send('trailDrop');else{drop.dataset.sure=1;drop.textContent='Jogar fora mesmo?'}});if(!q.dig&&!q.left)add('p','Os gestos ficam em ♥ Laços.')
 }
 head('Os seis graus');for(const g of T.grades)add('p',(p.level>=g.level?'◆ ':'◇ ')+g.name+' · nível '+g.level+' · '+g.steps+' etapas · '+g.gold+' ouro, '+g.geo.map(([k,n])=>n+' geodo '+rules.geo.kinds[k].name).join(', ')+(g.cards?', '+g.cards+(g.cards>1?' cartas':' carta'):''))
}
function ledgerPage(area){
 const L=rules.ledger,{add,button,head,bar}=pageKit(area),n=L.score(p),i=L.got(p),m=L.marks[i];add('p','Tudo o que você já achou, em um lugar só: '+n+' de '+L.total()+' registros.')
 if(m){head('Próximo prêmio');bar(m.n,Math.min(m.n,n),'Registros');add('p',Math.min(n,m.n)+' de '+m.n+' · '+m.gold+' ouro e '+m.geo[1]+' geodos '+rules.geo.kinds[m.geo[0]].name);button(add('div',null,'palActions'),'Receber',()=>send('ledgerClaim',{i}),n<m.n)}else add('p','Todos os prêmios recebidos. O reino não esquece colecionadores.')
 head('Páginas');for(const q of L.pages){const v=Math.min(q.total,q.of(p)||0);add('p',(v>=q.total?'★ ':'')+q.icon+' '+q.name+' · '+v+' de '+q.total);bar(q.total,v,q.name)}
}
agendaBooks.push({key:'colecao',name:'Coleção',pages:[{name:'Cartas',draw:cardsPage,sig:cardKey},{name:'Tesouro',draw:trailPage,sig:()=>JSON.stringify([state.trail,p.trails,!!p.room])},{name:'Diário',draw:ledgerPage,sig:()=>rules.ledger.score(p)+':'+rules.ledger.got(p)}]})
function syncTrove(old){const n=p.troveNote;if(n&&n.at!==troveToast){if(old&&state.now-n.at<8000)tell(n.text);troveToast=n.at}}
