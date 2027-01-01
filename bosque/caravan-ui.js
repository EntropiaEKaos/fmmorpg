const caravanLabels={
 staging:'Concentração na Vila do Cedro',
 travel:'Em marcha · acompanhe a carroça',
 ambush:'Emboscada · derrote as vespas',
 repair:'Roda quebrada · ajude no reparo',
 success:'Caravana chegou aos Campos de Âmbar',
 rescue:'Resgate de Âmbar · recupere a carga no acampamento',
 rescued:'Os suprimentos foram recuperados',
 failed:'A caravana não conseguiu chegar'
}
let caravanHeaderKey='',wagonMotion=null
function updateWagon(next,room,t){
 if(!next||wagonMotion?.room!==room||!wagonMotion){
  wagonMotion=next?{room,a:next,b:next,t}:null
 }else if(next.x!==wagonMotion.b.x||next.y!==wagonMotion.b.y){
  wagonMotion={room,a:smoothWagon(t),b:next,t}
 }
}
function smoothWagon(t){
 if(!wagonMotion)return null
 const {a,b,t:start}=wagonMotion,s=Math.max(0,Math.min(1,(t-start)/85))
 return {x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s,dir:b.dir}
}
function caravanPanel(){
 const v=state.caravan
 if(!v)return
 current=16;popup.hidden=false;popup.dataset.view='16'
 const pos=popup.scrollTop
 popup.innerHTML='<button onclick="closePanel()" aria-label="Fechar">✕</button><b>Caravanas de Âmbar</b><hr>'
 livingWorldPanel(popup)
 node(popup,'p',caravanLabels[v.phase])
 const seconds=v.ends?Math.max(0,Math.ceil((v.ends-state.now)/1000)):0
 if(seconds&&v.phase==='staging')node(popup,'p','Partida em '+seconds+' s. Cruze o portão oeste para encontrar a carroça no Bosque.')
 if(seconds&&v.phase==='rescue')node(popup,'p','Campos de Âmbar · procure o losango no mapa. Tempo restante: '+seconds+' s.')
 if(seconds&&['failed','success','rescued'].includes(v.phase))node(popup,'p','Nova escolta em '+seconds+' s.')
 if(v.repairs)node(popup,'p',v.phase==='rescue'?'Recuperando a carga. Fique parado.':'Roda sendo reparada. O responsável precisa ficar parado.')
 if(v.wagon&&!['staging','rescue'].includes(v.phase)){
  node(popup,'p','Integridade da carroça: '+v.integrity+' / '+v.maxIntegrity)
  const bar=node(popup,'progress');bar.value=v.integrity;bar.max=v.maxIntegrity;bar.setAttribute('aria-label','Integridade da carroça')
 }
 const rescue=['rescue','rescued'].includes(v.phase)
 if(v.phase==='rescue')node(popup,'p',v.rescueLeft?'Vespas restantes: '+v.rescueLeft+'.':'Acampamento seguro. Aproxime-se para recuperar a carga.')
 if(v.joined)node(popup,'p',v.rewarded?(rescue?'Carga recuperada: +2 Resinas · +40 ouro · +65 XP.':'Carga entregue: +3 Resinas · +65 ouro · +95 XP.'):(rescue?'Resgate: ':v.late?'Reforço da escolta: ':'Sua escolta: '+Math.min(9,v.travel)+'/9 s em marcha · ')+(v.contributed?'contribuição registrada':'contribua para a missão')+'.')
 if(v.phase==='staging'&&!v.wagon)node(popup,'p','Procure a carroça perto do portão oeste da Vila do Cedro.')
 if(!v.eligible)node(popup,'p','Escolta liberada no nível 3.')
 if(v.wagon&&v.eligible&&!v.joined){
  const b=node(popup,'button',v.phase==='rescue'?'Entrar no resgate':'Entrar na escolta');b.disabled=!v.near;b.onclick=()=>{send('joinCaravan');b.disabled=true}
 }
 if(v.phase==='repair'&&v.joined&&!v.repairs){
  const b=node(popup,'button','Reparar a roda');b.disabled=!v.canRepair;b.onclick=()=>{send('repairCaravan');b.disabled=true;closePanel()}
 }
 if(v.phase==='rescue'&&v.joined&&!v.repairs){
  const b=node(popup,'button','Recuperar a carga');b.disabled=!v.canRecover;b.onclick=()=>{send('recoverCaravan');b.disabled=true;closePanel()}
 }
 if(v.recipes)cedarWorkshop(popup,v)
 node(popup,'p','Perto da carroça, o batedor limita os ferimentos por contato de monstros a 3 PV por pulso. Desvie normalmente de ataques marcados.')
 node(popup,'p','Dano efetivo nas vespas, cura de outro participante ferido ou reparo contam como contribuição. Reforços podem entrar durante o trajeto. No resgate, recuperar a carga também conta.')
 popup.scrollTop=pos
}
function cedarWorkshop(parent,v){
 if(!v?.recipes)return
 const card=node(parent,'div');card.className='tome-entry'
 node(card,'b','Receitas da entrega · Vila do Cedro')
 for(const [id,r] of Object.entries(v.recipes)){
  const row=node(card,'div');row.className='row'
  const label=node(row,'div',r.label+' · '+r.quantity+' '+rules.items[r.item])
  node(label,'small',Object.entries(r.cost).map(([i,n])=>rules.items[i]+' × '+n).join(' + '))
  const b=node(row,'button','Criar');b.onclick=()=>send('cedarRecipe',{id})
 }
}
let cedarOpen=false,lastTradeKey=''
function syncCaravan(action){
 const v=state.caravan
 if(!v)return
 updateWagon(v.wagon,p.room,performance.now())
 const hasStock=!!v.recipes
 if(current===0&&(hasStock!==cedarOpen||action?.op==='cedarRecipe')){const top=popup.scrollTop;panel(0);popup.scrollTop=top}
 cedarOpen=hasStock
 const tradeKey=JSON.stringify(state.cityTrade);if(current===8&&tradeKey!==lastTradeKey){const top=popup.scrollTop;city(tab);popup.scrollTop=top}lastTradeKey=tradeKey
 const key=JSON.stringify([tradeKey,state.livingWorld&&[state.livingWorld.phase,state.livingWorld.points,state.livingWorld.contributors,state.livingWorld.remaining,state.livingWorld.near,state.livingWorld.joined,state.livingWorld.rewarded,state.livingWorld.contribution,state.livingWorld.result],v.phase,v.near,v.canRepair,v.canRecover,v.rescueLeft,v.late,hasStock,v.joined,v.eligible,v.integrity,v.travel,v.rewarded,v.contributed,!!v.wagon,!!v.repairs,v.ends?Math.floor((v.ends-state.now)/1000):0])
 if(v.rewarded&&p.amberCaravan?.id!==lastCaravanReward){
  lastCaravanReward=p.amberCaravan?.id
  tell(p.amberCaravan?.rescue?'Carga recuperada · +2 Resinas · +40 ouro · +65 XP':'Caravana entregue · +3 Resinas · +65 ouro · +95 XP')
 }
 if(current===16&&(key!==caravanHeaderKey||['joinCaravan','repairCaravan','recoverCaravan','cedarRecipe'].includes(action?.op)))caravanPanel()
 caravanHeaderKey=key
}
let lastCaravanReward=null
function caravanMap(ctx,w,h,x,y,z){
 const danger=state.livingWorld?.mark
 if(danger){ctx.font='bold 16px Arial';ctx.lineWidth=4;ctx.strokeStyle='#151015';ctx.fillStyle='#ff7967';const dx=w/2+(danger.x-x)/z-5,dy=h/2+(danger.y-y)/z-8;ctx.strokeText('⚔',dx,dy);ctx.fillText('⚔',dx,dy)}
 const mark=state.caravan?.wagon||state.caravan?.entrance
 if(!mark)return
 ctx.strokeStyle='#131019';ctx.lineWidth=3;ctx.fillStyle='#ffe8aa';ctx.font='bold 14px Arial'
 const u=w/2+(mark.x-x)/z-5,v=h/2+(mark.y-y)/z+5
 ctx.strokeText('◆',u,v);ctx.fillText('◆',u,v)
}
function pickCaravan(u,v){
 const wagon=smoothWagon(performance.now())
 if(!wagon)return false
 const [x,y]=project(wagon.x,wagon.y)
 if(Math.hypot(x-u,y-v-12)>30)return false
 const stateV=state.caravan
 if(['ambush','rescue'].includes(stateV.phase)&&state.mobs.some(m=>{
  if(!m.caravan||!(m.h>0))return false
  const [mx,my]=project(m.x,m.y)
  return Math.hypot(mx-u,my-v-13)<25
 }))return false
 if(stateV.canRecover){send('recoverCaravan');return true}
 if(stateV.canRepair){send('repairCaravan');return true}
 panel(16);return true
}
function caravanObjects(t){
 const wagon=smoothWagon(t)
 return wagon?[{...wagon,paint:(x,y)=>state.caravan?.phase==='rescue'?paintRescue(x,y):paintWagon(x,y,wagon.dir),service:true}]:[]
}
function paintRescue(x,y){
 oval(x,y+1,25,7,'#20163188')
 for(const [dx,dy] of [[-15,-4],[1,-9],[10,1]]){
  box(x+dx,y+dy-10,13,11,'#362722');box(x+dx+1,y+dy-9,11,8,'#84563b')
  box(x+dx+2,y+dy-8,9,2,'#c48b55');box(x+dx+5,y+dy-9,2,8,'#b1733c')
 }
 title(x,y-26,'◆ Carga saqueada','#ffdd87')
}
function paintWagon(x,y,dir){
 c.save();c.translate(x,y);c.scale(dir,1)
 oval(0,1,23,7,'#102a20aa')
 // Wood silhouette, sideboards, cargo sacks and a cedar banner.
 box(-24,-9,42,6,'#201d21');box(-26,-14,37,9,'#4d2d24')
 box(-25,-13,34,3,'#b07041');box(-24,-7,32,2,'#694032')
 for(let j=0;j<3;j++){
  oval(-19+j*10,-14,6,5,'#261920');oval(-19+j*10,-15,5,4,j===1?'#d7a764':'#a88052')
  box(-21+j*10,-19,4,2,'#e9c17b')
 }
 for(const wheel of [-16,5]){
  oval(wheel,0,7,7,'#221c22');oval(wheel,0,5,5,'#75472d');box(wheel-1,-5,2,10,'#ad7750');box(wheel-5,-1,10,2,'#ad7750');box(wheel-1,-1,3,3,'#d1a268')
 }
 box(9,-17,2,10,'#654335');box(10,-17,10,2,'#d8a36b')
 // Ochre mule with dark mane and ivory harness.
 box(16,-19,17,10,'#603d2d');box(19,-20,12,9,'#a06e49');box(27,-26,8,12,'#4d3127')
 box(31,-23,7,6,'#c69460');box(37,-20,4,3,'#413028');box(32,-22,2,2,'#211c25')
 box(30,-28,2,4,'#523528');box(35,-27,2,4,'#523528');box(16,-17,2,6,'#382829')
 box(22,-19,3,8,'#dd994b');box(29,-21,2,7,'#f4c266')
 const step=state.caravan?.phase==='travel'?Math.round(Math.sin(state.now/80)*2):0
 box(19+step,-11,3,10,'#4a322b');box(30-step,-10,3,9,'#4a322b')
 box(-19,-35,2,21,'#2c2425');box(-18,-34,12,11,'#712c27');box(-18,-32,11,2,'#e3a050');box(-15,-31,4,4,'#ffd471')
 c.restore()
 title(x,y-42,state.caravan?.phase==='repair'?'⚒ Roda quebrada':'◆ Caravana de Âmbar','#ffdd87')
}
function paintAmberBanner(a,x,y){
 const side=Math.cos(a.facing||0)<0?-1:1
 c.save();c.translate(x-side*14,y-8);c.scale(side,1)
 box(0,-17,2,17,'#221921');box(2,-17,11,9,'#753026');box(2,-16,10,2,'#e9a438');box(4,-13,3,3,'#ffdc71')
 c.restore()
}

function livingWorldPanel(parent){
 const w=state.livingWorld;if(!w)return
 const card=node(parent,'div');card.className='tome-entry'
 node(card,'b','⚔ Vigília viva · '+w.city)
 node(card,'p','Suprimentos da comunidade: '+w.points+'/'+w.threshold+' · '+w.contributors+' heróis')
 const bar=node(card,'progress');bar.value=w.points;bar.max=w.threshold
 const trade=state.cityTrade
 if(trade?.cities.length){node(card,'small','Comércio temporário (15 min): '+trade.cities.map(z=>(rooms[z.room]||'Cidade')+' '+(z.pct>0?'+':'')+z.pct+'%').join(' · ')+' · apenas compras de consumíveis comuns e kits.')}
 node(card,'small','Caça natural +1 · entrega da caravana +4 · até '+w.cap+' por herói, nível 5. Dois heróis ou mais para abrir a vigília.')
 if(w.phase!=='gather'){
  node(card,'p',(w.phase==='boss'?'Comandante da Cinza':'Invasão na cidade')+' · '+w.remaining+' inimigo(s) · '+Math.max(0,Math.ceil((w.ends-state.now)/1000))+' s')
  if(!w.joined){const b=node(card,'button','Defender a cidade');b.disabled=!w.near;b.onclick=()=>send('joinCedroDefense')}
  else node(card,'p','Contribuição: '+w.contribution+' dano · mínimo 30 para receber 90 ouro e 140 XP na vitória.')
 }else if(w.result)node(card,'p','Resultado: '+w.result+(w.rewarded?' · recompensa recebida.':'')+' · nova vigília amanhã.')
 else if(w.points>=w.threshold&&w.contributors>=2)node(card,'p','Suprimentos completos! Aguardando a próxima janela segura, sem acumular a invasão antiga (até 10 minutos).')
}
function paintCedroInvader(a,x,y,t){
 const boss=a.elite,sz=boss?1.5:1,alive=a.h>0
 c.save();c.translate(x,y);c.scale(sz,sz)
 oval(0,0,19,6,'#211a28aa')
 if(alive){
 const pulse=Math.round(Math.sin(t/180)*2)
 box(-13,-22,26,16,'#2e2130');box(-10,-25,20,16,'#69404e')
 box(-15,-20,7,12,'#bc7959');box(8,-20,7,12,'#bc7959')
 box(-9,-37+pulse,18,14,'#342638');box(-7,-34+pulse,14,10,'#ad6348')
 box(-5,-30+pulse,3,2,'#ffd283');box(3,-30+pulse,3,2,'#ffd283')
 box(-8,-10,6,10,'#332d38');box(2,-10,6,10,'#332d38')
 box(-7,-20,14,2,'#d29563');box(12,-23,4,22,'#493332')
 box(10,-25,8,5,'#dca680');box(13,-32,2,9,'#f5cda2')
 if(boss){box(-14,-39+pulse,7,5,'#d8a579');box(7,-39+pulse,7,5,'#d8a579');box(-3,-43+pulse,6,7,'#dd9a6e')}
 box(-16,-44,32,4,'#211821');box(-15,-43,Math.ceil(Math.max(0,a.h)/a.max*30),2,'#ff7558')
 }
 c.restore()
 if(alive)title(x,y-(boss?75:52),a.label,'#ff9180')
}
