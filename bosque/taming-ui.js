// Companheiros na tela: quem segue, quem carrega, o botão de domar e o abrigo no Diário.
const palFrames=b=>isleArt.frames(b.key+(b.rare?'*':''))
const palTracks=new Map()
// Cada navegador move os companheiros sozinho: o servidor só diz qual é e onde golpeou.
function palObjects(t){
 const list=[];if(palTracks.size>120)palTracks.clear()
 for(const a of state.players){
  const b=a.pal;if(!b||a.out||a.down||rules.tame.riding(a)||a.rowing||a.aloft||a.match)continue
  let s=palTracks.get(a.id);if(!s||s.room!==a.room||Math.hypot(s.x-a.x,s.y-a.y)>260)palTracks.set(a.id,s={room:a.room,x:a.x-26,y:a.y+18,face:1,at:t,step:0})
  const hit=a.palHit&&t-a.palHit.at<620&&t>=a.palHit.at?a.palHit:null,dt=Math.min(100,Math.max(0,t-s.at));s.at=t
  const back=Math.cos(a.facing||0)<0?-1:1,goal=hit&&t-hit.at<330?[hit.x,hit.y,16]:[a.x-24*back,a.y+20,s.moving?6:20],dx=goal[0]-s.x,dy=goal[1]-s.y,n=Math.hypot(dx,dy)
  s.moving=n>goal[2]
  if(s.moving){const v=Math.min(n,dt*(hit?.34:Math.max(.1,n/520)));s.x+=dx/n*v;s.y+=dy/n*v;s.step+=v;const side=.84*dx-.54*dy;if(Math.abs(side)>3)s.face=side>0?-1:1}
  list.push({x:s.x,y:s.y,service:true,paint:(x,y)=>{
   const f=palFrames(b),act=hit?t-hit.at<200?4:5:Math.floor((s.moving?s.step/9:t/320))%4,k=rules.tame.size(b)*.85,{image,foot}=f[act]
   oval(x,y,13*k,4*k,'#08101f77');c.save();c.translate(x,y-(s.moving?Math.abs(Math.sin(s.step/7))*2:0));c.scale(s.face*k,k);landScene.paint(image,0,0,foot);c.restore()
   if(b.rare)palSpark(x,y,t,k)
  }})
 }
 return list
}
function palSpark(x,y,t,k=1){for(let i=0;i<4;i++){const q=(t/1300+i/4)%1,a=i*1.9;c.globalAlpha=Math.sin(q*Math.PI);box(x+Math.cos(a)*20*k-1,y-14*k-q*26,3,1,'#fff6b0');box(x+Math.cos(a)*20*k,y-14*k-q*26-1,1,3,'#fff6b0')}c.globalAlpha=1}
// Desenha o companheiro embaixo do herói e devolve a altura da sela.
function paintRide(a,x,y,t,walking,pose=null){
 const b=a.pal,f=palFrames(b),k=rules.tame.size(b)*1.12,{image,foot}=f[walking?Math.floor((pose?.phase??t/380)*4)%4:0],face=-(pose?.side??(Math.cos(a.facing||0)<0?-1:1)),bob=walking?Math.abs(Math.sin((pose?.phase??t/690)*Math.PI*2))*1.5*(pose?.energy??1):0
 oval(x,y,26*k,8*k,'#08101f88');c.save();c.translate(x,y-bob);c.scale(face*k,k);landScene.paint(image,0,0,foot);c.restore();if(b.rare)palSpark(x,y,t,k)
 return Math.round((/perna/.test(rules.wild.get(b.key).spec)?31:24)*k*1.05+bob)
}
// ---- Domar.
let tameButton=null,tameSeen=0
function tameTarget(){
 const ok=m=>m.way&&!m.pack&&!m.cub&&m.h>0&&m.mood!=='oculto'&&Math.hypot(m.x-p.x,m.y-p.y)<=rules.tame.range,able=m=>rules.tame.gentle(m.way)||m.h<=m.max*.35
 const pick=state.mobs.find(m=>m.id===p.target&&ok(m)&&able(m));if(pick)return pick
 return state.mobs.filter(m=>ok(m)&&able(m)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]
}
function tame(){const m=tameTarget();if(m)send('tame',{id:m.id});else tell('Nenhum animal pronto para domar por perto.')}
function syncTaming(old,request){
 if(!tameButton){tameButton=node(document.body,'button');tameButton.id='tameButton';tameButton.type='button';tameButton.onclick=tame;tameButton.hidden=true}
 const m=p.taming||p.down?null:tameTarget();tameButton.hidden=!m
 if(m){const text='♥ Domar '+m.label+(m.rare?' raro':'')+' [,]';if(tameButton.textContent!==text)tameButton.textContent=text}
 if(p.tameNote&&p.tameNote.at!==old?.tameNote?.at&&old)tell(p.tameNote.text)
 // Faro avisa de raro por perto, uma vez por animal.
 if(old&&rules.tame.bonus(p,'c')){const r=state.mobs.find(m=>m.rare&&m.h>0);if(r&&tameSeen!==r.id){tameSeen=r.id;tell('Seu companheiro farejou um animal raro: '+r.label+'!')}}
 if(current===10&&journalTab===4&&old&&(request.action||p.beasts?.length!==old.beasts?.length||rules.tame.active(p)?.lv!==rules.tame.active(old)?.lv)){const top=popup.scrollTop;journal(4);popup.scrollTop=top}
}
function drawTaming(a,x,y,t){
 if(a.rare)palSpark(x,y,t)
 const s=p.taming;if(!s||s.id!==a.id)return
 const k=Math.max(0,Math.min(1,(t-s.start)/(s.end-s.start)));c.save();c.lineWidth=4;c.strokeStyle='#1a1424aa';c.beginPath();c.arc(x,y-62,11,0,7);c.stroke();c.strokeStyle=s.gentle?'#ff9ac8':'#ffb84a';c.beginPath();c.arc(x,y-62,11,-Math.PI/2,-Math.PI/2+k*6.283);c.stroke();c.restore();title(x,y-57,'♥',s.gentle?'#ff9ac8':'#ffb84a')
}
function stablePages(root){
 const T=rules.tame,list=p.beasts||[]
 node(root,'p','Mansos e curiosos aceitam ervas: fique parado por 7 s. Os outros só depois de perderem 65% da vida: aguente 5 s por perto. Use o botão Domar ou a tecla vírgula (,).')
 node(root,'h3',list.length+' / '+T.stable+' companheiros · '+p.bag[1]+' ervas','story-title')
 if(!list.length)node(root,'p','Seu abrigo está vazio.')
 list.forEach((b,i)=>{
  const q=rules.wild.get(b.key),active=p.beast===i,s=T.skills[q.way],n=T.rank(b),card=node(root,'div',null,'palCard'+(active?' active':'')),pic=node(card,'canvas');pic.setAttribute('aria-hidden','true');wildPortrait(pic,{key:b.key+(b.rare?'*':'')},true)
  const d=node(card,'div');node(d,'b',(b.rare?'✦ ':'')+q.name+' · nível '+b.lv+(active?' · com você':''));const bar=node(d,'progress');bar.max=T.need(b.lv);bar.value=b.lv>=T.levels?bar.max:b.xp;bar.setAttribute('aria-label','Experiência')
  node(d,'small',s.name+': '+(n?s.text(s.rank[n-1]):'desperta no nível 5.')+(T.gentle(q.way)?' Não luta.':''));node(d,'small',T.rideable(b.key)?b.lv>=T.rideLevel?'Pode ser montado.':'Carrega gente a partir do nível '+T.rideLevel+'.':'')
  const row=node(d,'div',null,'palActions'),add=(text,run,off)=>{const x=node(row,'button',text);x.type='button';x.disabled=!!off;x.onclick=()=>run(x);return x}
  add(active?'Descansar':'Chamar',()=>send('palCall',{i:active?-1:i}));add('Alimentar · '+T.feed.herbs+' ervas',()=>send('palFeed',{i}),b.lv>=T.levels||p.bag[1]<T.feed.herbs)
  if(active&&T.rideable(b.key))add(p.pal?.ride?'Desmontar':'Montar',()=>send('palRide'),b.lv<T.rideLevel)
  add('Soltar',x=>{if(x.dataset.sure)send('palFree',{i});else{x.dataset.sure=1;x.textContent='Soltar para sempre?'}})
 })
}
