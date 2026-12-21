let grimoireStamp=''
const tomeSeconds=n=>(n/1000).toLocaleString('pt-BR',{maximumFractionDigits:3})+' s'
const tomeShape=a=>a.shape?'Círculo, raio '+a.radius:'Linha, meia largura '+a.radius
function tomeDetails(a){
 const value=a.heal?'Cura '+a.heal+' PV (até 8 alvos)':a.ward?'Escudo até '+a.ward+' PV (máx. 65% do golpe)':'Dano '+a.damage+' antes de defesas'
 const extra=a.rootMs?' · Imobiliza '+tomeSeconds(a.rootMs):a.leechPct?' · Dreno '+a.leechPct+'%':''
 return value+extra
}
function openGrimoire(){
 const g=state.adventure.grimoire
 current=13;popup.hidden=false;popup.dataset.view='13'
 const pos=popup.scrollTop
 popup.innerHTML='<button onclick="closePanel()" aria-label="Fechar">✕</button><div class="tome-header"><strong>OFICINA DE ÉLDOR</strong><h2>Grimório de Ofício</h2></div>'
 node(popup,'p',classes[p.job][0]+' · '+g.recipes.filter(s=>s.known).length+'/'+g.recipes.length+' aprendidos · '+(g.equipped?'1/1 equipado':'0/1 equipado'))
 node(popup,'p',g.city?'Fabrique aqui na cidade. Equipe um tomo para usar fora das zonas PvP.':'Visite a Vila do Cedro ou o Porto da Lua para fabricar e equipar.')
 for(const s of g.recipes){
  const a=rules.tomeProfile(p,s,true), equipped=g.equipped===s.id
  const card=node(popup,'div');card.className='tome-card';card.style.setProperty('--tome',s.color)
  const title=node(card,'h3',s.icon+' '+s.name);title.className='tome-name'
  const status=node(card,'strong',equipped?'EQUIPADO':s.known?'APRENDIDO':s.chapterDone?'RECEITA DESCOBERTA':'RECEITA BLOQUEADA')
  status.className='tome-status'
  node(card,'p',s.description)
  const stats=node(card,'div');stats.className='tome-stats'
  node(stats,'p',rules.elementNames[a.element]+' · '+tomeShape(a)+' · Alcance '+a.reach)
  node(stats,'p',tomeDetails(a))
  node(stats,'p',a.cost+' PM · Recarga '+tomeSeconds(a.cd)+' · Conjura '+tomeSeconds(a.cast)+' · Impacto '+tomeSeconds(a.delay))
  const explain=node(card,'details');explain.className='tome-scaling'
  node(explain,'summary','Como os atributos mudam este tomo')
  explain.insertAdjacentHTML('beforeend',skillScaling(a))
  if(a.ward||a.rootMs||a.heal||a.leechPct)node(explain,'p',a.ward?'Domínio: +1% de absorção por ponto.':a.rootMs?'Domínio: +25 ms de imobilização por ponto. Chefes nomeados resistem à imobilização do tomo.':a.heal?'Intelecto: +1,4% de cura por ponto.':'O dreno usa uma fração do dano causado.')
  if(!s.known){
   const needs=node(card,'div');needs.className='tome-needs'
   node(needs,'p',(s.chapter===3?'Receita do Farol Veterano':'Receita do Capítulo '+(s.chapter===1?'I':'II'))+(s.chapterDone?' ✓':' · conclua para liberar'))
   for(const [id,n] of Object.entries(s.materials)){
    const tag=node(needs,'span',items[id]+' '+p.bag[id]+'/'+n);tag.className=p.bag[id]>=n?'enough':'missing'
   }
   const gold=node(needs,'span','Ouro '+p.gold+'/'+s.gold);gold.className=p.gold>=s.gold?'enough':'missing'
  }
  if(!equipped){
   const b=node(card,'button',s.known?'Equipar no espaço [;]':'Fabricar e aprender')
   b.className='tome-craft'
   b.disabled=!g.city||(!s.known&&(!s.chapterDone||p.gold<s.gold||Object.entries(s.materials).some(([i,n])=>p.bag[i]<n)))
   b.onclick=()=>{b.disabled=true;send(s.known?'equipTome':'craftTome',{id:s.id})}
   if(!s.known&&s.amber){
    const alt=node(card,'div');alt.className='tome-needs'
    node(alt,'p','Alternativa com Resina de Âmbar · mesmo efeito')
    for(const [id,n] of Object.entries(s.amber)){
     const tag=node(alt,'span',items[id]+' '+p.bag[id]+'/'+n);tag.className=p.bag[id]>=n?'enough':'missing'
    }
    const amber=node(alt,'button','Fabricar com Resina')
    amber.disabled=!g.city||!s.chapterDone||p.gold<s.gold||Object.entries(s.amber).some(([i,n])=>!(p.bag[i]>=n))
    amber.onclick=()=>{amber.disabled=true;send('craftTome',{id:s.id,variant:'amber'})}
   }
  }
 }
 const back=node(popup,'button','Voltar à Oficina');back.className='tome-back';back.onclick=()=>panel(0)
 popup.scrollTop=pos
}
function syncGrimoire(action){
 const g=state.adventure.grimoire,s=g.recipes.find(a=>a.id===g.equipped)
 grimoireBar.hidden=!s||!!p.down||!!p.out
 if(s){
  const a=rules.tomeProfile(p,s),left=Math.max(0,Math.ceil(((p.shotCD[s.id]||0)-state.now)/1000))
  const label=s.icon+' '+s.name+(left?' · '+left+' s':'')
  if(tomeSlot.textContent!==label)tomeSlot.textContent=label
  tomeSlot.title=s.name+' [;] · '+tomeDetails(a)+' · '+a.cost+' PM · '+tomeSeconds(a.cd)+' · apenas PvE'
  tomeSlot.disabled=!g.usable||left>0||p.mp<a.cost
 }
 const key=JSON.stringify([g.city,g.equipped,g.recipes.map(r=>[r.known,r.chapterDone]),p.gold,p.bag,p.attributes])
 if(current===13&&(key!==grimoireStamp||['equipTome','craftTome'].includes(action?.op)))openGrimoire()
 grimoireStamp=key
}
function aimTome(){
 if(!p)return
 const g=state.adventure.grimoire,s=g.recipes.find(a=>a.id===g.equipped)
 if(!s)return panel(13)
 if(!g.usable)return tell('O Grimório está disponível apenas fora das zonas PvP e da arena.')
 const a=rules.tomeProfile(p,s)
 if(p.mp<a.cost)return tell('Mana insuficiente.')
 if(p.shotCD[s.id]>state.now)return tell('Tomo em recarga.')
 if(!castHud.hidden)return tell('Já está conjurando.')
 closePanel(); aim=a
 tell(s.name+' · '+(matchMedia('(pointer: coarse)').matches?'Toque no chão para disparar':'Clique no chão para disparar'))
 syncTouchActions()
}
