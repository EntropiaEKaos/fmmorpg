// Aba Caderno do Diário (L): presa do dia, estudo, marcas e baú da semana. Também o aviso no topo da tela.
let huntToast=0,huntFind=''
const huntLeft=ms=>{const m=Math.max(0,Math.ceil(ms/60000));return m>=1440?Math.floor(m/1440)+' d '+Math.floor(m%1440/60)+' h':m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min'}
function syncHunt(old){
 const n=p.huntNote;if(n&&n.at!==huntToast){if(old&&state.now-n.at<8000)tell(n.text);huntToast=n.at}
 const H=rules.hunt,q=H.prey(p,state.now),s=q&&!q.paid&&rules.wild.get(H.preyKey(p,state.now)),head=document.querySelector('header div')
 if(s&&!p.match&&rules.nature.at(p)?.key===H.region(s))head.textContent+=' · PRESA '+(H.done(q)?'VENCIDA':q.n+'/'+H.goal+(q.hard?q.alpha?' · ALFA ✓':' · ALFA À SOLTA':''))
}
function huntPages(root){
 const H=rules.hunt,t=state.now,add=(tag,text,cls)=>node(root,tag,text,cls)
 const button=(at,text,op,fields,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=()=>send(op,fields);return b}
 const face=(at,q)=>{const k=node(at,'canvas');k.width=116;k.height=78;k.setAttribute('aria-hidden','true');wildPortrait(k,q,true)}
 // Presa do dia.
 add('h3','Presa do dia','story-title')
 const today=p.quarry?.day===H.day(t)?p.quarry:null,q=H.prey(p,t)
 if(!today)add('p','A lista de hoje está chegando.')
 else if(!q){
  add('p','Escolha uma de três espécies. O bônus vale contra ela até 00h UTC ('+huntLeft(H.dayEnds(t)-t)+'). Na caçada difícil, um alfa procura você e o prêmio dobra.')
  today.offer.forEach((o,i)=>{const s=rules.wild.get(o.key),b=H.boons.find(b=>b.key===o.boon),card=add('div',null,'palCard');face(card,s);const d=node(card,'div');node(d,'b',s.name);node(d,'small',wildWhere(s)+' · nível '+H.level(s));node(d,'small',b.name+': '+b.text);const acts=node(d,'div',null,'palActions');button(acts,'Caçar','preyPick',{i});button(acts,'Difícil','preyPick',{i,hard:true})})
 }else{
  const o=q.offer[q.pick],s=rules.wild.get(o.key),b=H.boons.find(b=>b.key===o.boon),r=H.reward(p,q),card=add('div',null,'palCard active');face(card,s);const d=node(card,'div')
  node(d,'b',s.name+(q.hard?' · difícil':''));node(d,'small',wildWhere(s));node(d,'small',b.name+': '+b.text)
  const m=node(d,'progress');m.max=H.goal;m.value=q.n;m.setAttribute('aria-label','Presas abatidas')
  node(d,'small',q.n+' / '+H.goal+' abates'+(q.hard?q.alpha?' · alfa vencido':' · alfa à solta':''));node(d,'small','Prêmio: '+r.gold+' ouro, '+r.xp+' XP'+(r.points?' e '+r.points+' pontos':''))
  button(node(d,'div',null,'palActions'),q.paid?'Recebido':'Receber','preyClaim',{},q.paid||!H.done(q))
  add('p','Nova escolha em '+huntLeft(H.dayEnds(t)-t)+'.')
 }
 // Baú.
 add('h3','Baú da semana','story-title');add('p','Jogue do seu jeito e escolha um prêmio só. Fecha em '+huntLeft(H.weekEnds(t)-t)+'. O que você não abrir fica guardado por mais uma semana.')
 const v=p.weekly||{},n=H.progress(p),tiers=H.tiers(p)
 H.tracks.forEach((k,i)=>{const row=add('div',null,'row'),d=node(row,'div',k.name+' · '+n[i]+' '+k.unit),nextStep=k.steps[tiers[i]];node(d,'small',(tiers[i]?'Agora: '+k.prize[tiers[i]-1]+'. ':'')+(nextStep?'Com '+nextStep+': '+k.prize[tiers[i]]+'.':'No máximo.'));button(node(row,'div'),v.taken?'Aberto':'Escolher','vaultTake',{i},v.taken||!tiers[i])})
 if(v.kept){add('h4','Da semana passada');const row=add('div',null,'palActions');H.tracks.forEach((k,i)=>{const n=v.kept.tiers[i];if(n)button(row,k.name+' · '+k.prize[n-1],'vaultTake',{i,old:true})})}
 // Marcas.
 const free=H.free(p),done=rules.wild.all.filter(q=>H.stage(p,q)>=3)
 add('h3','Marcas · '+free+(free===1?' ponto':' pontos'),'story-title');add('p','Aprenda uma marca com pontos de estudo e prenda a uma espécie com estudo completo. A primeira vez é grátis; trocar custa '+H.swap+' moedas. Até duas marcas por espécie.')
 for(const m of H.marks){
  const own=H.owned(p).includes(m),row=add('div',null,'row'),d=node(row,'div',m.icon+' '+m.name),on=own&&rules.wild.get(H.on(p,m.key));node(d,'small',m.text);const act=node(row,'div')
  if(!own){button(act,m.cost+' pontos','markBuy',{id:m.key},free<m.cost);continue}
  node(d,'small',on?'Marcada em '+on.name+'.':'Sem espécie.')
  if(!done.length){node(act,'small','Complete um estudo');continue}
  const s=node(act,'select');s.setAttribute('aria-label','Espécie para '+m.name);const none=node(s,'option','Escolher…');none.value=''
  for(const q of done){const o=node(s,'option',q.name);o.value=q.key;o.selected=on===q}
  s.onchange=()=>{if(s.value)send('markSet',{id:m.key,key:s.value})}
 }
 // Estudo.
 const known=rules.wild.all.filter(q=>H.kills(p,q)).sort((a,b)=>H.stage(p,a)-H.stage(p,b)||H.kills(p,b)-H.kills(p,a)).sort((a,b)=>(H.stage(p,a)===3)-(H.stage(p,b)===3))
 add('h3','Estudo · '+done.length+' / '+rules.wild.all.length+' completos','story-title');add('p','Cada espécie tem três etapas: '+H.stages.join(', ')+' abates, que rendem '+H.points.join(', ')+' pontos. Cuidado: caçar demais esvazia a região.')
 if(!known.length)add('p','Abata um animal da fauna viva para começar.')
 for(const q of known.slice(0,40)){const n=H.kills(p,q),i=H.stage(p,q),row=add('div',null,'row'),d=node(row,'div',(i===3?'★ ':'')+q.name);node(d,'small',wildWhere(q));const a=node(row,'div',i===3?n+' abates':n+' / '+H.stages[i]);const m=node(d,'progress');m.max=H.stages[Math.min(2,i)];m.value=Math.min(n,m.max);m.setAttribute('aria-label','Estudo de '+q.name)}
 if(known.length>40)add('p','Mostrando 40 de '+known.length+' espécies.')
}
