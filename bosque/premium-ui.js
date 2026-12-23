// Premium na tela: situação da conta, tabela honesta do que muda e pelagens.
let premiumToast=0
const coatCache=new Map()
// Tinge a folha da montaria mantendo luz e sombra.
function coatFrame(art,coat){
 const q=rules.premium.coats[coat];if(!q)return art;let set=coatCache.get(art);if(!set)coatCache.set(art,set=new Map());if(set.has(coat))return set.get(coat)
 const image=document.createElement('canvas');image.width=art.image.width;image.height=art.image.height;const g=image.getContext('2d');g.drawImage(art.image,0,0);g.globalCompositeOperation='color';g.globalAlpha=.82;g.fillStyle=q.hex;g.fillRect(0,0,image.width,image.height);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(art.image,0,0)
 const out={...art,image};if(mountSheet.naturalWidth)set.set(coat,out);return out
}
function premiumPage(area){
 const P=rules.premium,t=state.now,left=P.left(p,t),got=P.got(p),{add,button,actions,head}=pageKit(area),box=add('div',null,'geoAge');node(box,'strong',p.premium?'❂ Premium até '+new Date(p.premium).toLocaleDateString('pt-BR'):'Conta grátis');node(box,'small',p.premium?'Vale para todos os heróis desta conta. '+(left<P.day?'Termina hoje.':'Faltam '+Math.ceil(left/P.day)+' dias.'):'Você joga tudo e pode vencer qualquer um.')
 add('p','Nesta fase de testes não há venda. A equipe dá dias de premium a quem participa do alpha.')
 const table=add('table',null,'perkTable'),top=node(table,'tr');for(const s of ['','Grátis','Premium'])node(top,'th',s);for(const [name,a,b] of P.perks){const r=node(table,'tr');node(r,'td',name);node(r,'td',String(a));node(r,'td',String(b),String(a)===String(b)?'':'plus')}
 add('p','Premium não dá dano, peças, geodos, vantagem em PvP nem sorteio. Quando acaba, nada some: o que passou do limite fica guardado, só não dá para acrescentar mais.')
 if(p.premium){const r=P.rested(p,t);add('p',r?'XP de descanso: ainda '+untilText(r)+' de caça com +'+P.rest.xp+'% hoje.':'XP de descanso de hoje já usado.');if(!rules.masters.job(p))add('p','Escolha um ofício em Reino → Ofícios para aprender enquanto está fora.')}
 head('Presentes do mês');add('p',got.length?'A tinta fica em Jornada → Visual, e o móvel, no painel de decorar a casa. A pelagem vale para as montarias clássicas.':'Cada mês com premium guarda para sempre uma tinta, um móvel e uma pelagem.')
 const g=add('div',null,'bedGrid seeds'),old=c,one=(i,name,small,on,off)=>{const b=node(g,'button',null,on?'on':'');b.type='button';b.disabled=off;const cv=node(b,'canvas');cv.width=92;cv.height=74;c=cv.getContext('2d');c.imageSmoothingEnabled=false;try{paintMount({mount:0,facing:0,coat:i??undefined},46,66,0,false)}finally{c=old}node(b,'b',name);node(b,'small',small);b.onclick=()=>send('coatSet',{i})}
 one(null,'Original','',p.coat==null,p.coat==null);for(const q of P.coats){const mine=got.includes(q.i);one(q.i,q.name,mine?'Sua':'Presente de '+P.months[q.i],p.coat===q.i,!mine||p.coat===q.i)}
}
agendaBooks.push({key:'premium',name:'Premium',pages:[{name:'Premium',draw:premiumPage,sig:()=>JSON.stringify([p.premium,p.patron,p.coat,p.master?.job,mountSheet.naturalWidth>0,Math.ceil(rules.premium.rested(p,state.now)/60000)])}]})
function syncPremium(old){const n=p.premiumNote;if(n&&n.at!==premiumToast){if(state.now-n.at<8000)tell(n.text);premiumToast=n.at}}
