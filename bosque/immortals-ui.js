// Portraits and world sprites use the same pixel renderer, with bespoke insignia.
const IMMORTALS=new Map(immortalLore.map(a=>[a.id,a]))
let immortalSelected=null,immortalSignature=''
const immortalName=a=>a.name+' · '+a.epithet
function immortalCrest(a,x,y,z=1){
 c.save();c.translate(x,y);c.scale(z,z)
 const k='#171525',g=a.color,w='#fff1cb'
 // Each character's personal emblem: tiny hand-drawn pixel icon.
 const arts={
 sword:['       gg','      gwg','     gwg','    gwg','g  gwg',' ggvg','  gg',' gg g','gg'],
 bottle:['   ggg','   www','   ggg','   gwg','  gwwwg',' ggggggg',' gwvvvwg',' gwvvvwg','  ggggg'],
 eye:['   ggggg','  gwwwwwg',' gwgwgw wg','  gwwwwwg','   ggggg'],
 horn:['      gg','    gggw','  gggww',' ggwwg','gwwg','gwg',' gg'],
 crown:['g   g   g','gw g w gw','gggwggggg',' gwwwwwg',' ggggggg'],
 hammer:['gggggg','gwwwgg','gggggg','   gg','   gg','   gg','   wg'],
 moon:['   gggg','  gwwg',' gwwg','gwwg','gwwg',' gwwgggg','  ggggg'],
 star:['    g','    g','g  gwg  g',' gggwggg','  gwwwg',' gggwggg','g  gwg  g','    g','    g'],
 seal:['  ggggg',' gwwwwwg','gwgggggwg','gwgwgwgwg','gwgggggwg',' gwwwwwg','  ggggg']
 }
 const rows=arts[a.crest]||arts.seal
 oval(0,0,7,7,k);rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')box(i-4,j-4,1,1,v==='g'?g:v==='w'?w:'#704b93')}));c.restore()
}
function paintImmortal(a,x,y,pose=null,z=1.75){
 const n=IMMORTALS.get(a.immortal)||a,look={...n.look,x:a.x,y:a.y,gx:a.x,gy:a.y,facing:a.facing,bag:[],pack:[],worn:[],talents:[0,0,0]}
 oval(x,y,17,5,'#101b2999')
 glow(x,y-16,28,n.color+'45')
 for(const q of [-1,1])box(x+q*13-1,y-7,3,2,n.color)
 sprite(look,x,y,z,false,pose)
 immortalCrest(n,x,y-52,1.18)
}
function immortalObject(a,pose){
 const n=IMMORTALS.get(a.immortal)
 return {...a,x:pose?.x??a.x,y:pose?.y??a.y,service:true,paint(x,y){
  paintImmortal(a,x,y,pose)
  title(x,y-67,n.name,n.color)
  title(x,y-79,n.epithet,'#fff1ce')
 }}
}
function immortalPortrait(parent,n){
 const el=document.createElement('canvas');el.width=140;el.height=112;el.style.cssText='width:104px;height:84px;image-rendering:pixelated;float:left;margin:0 12px 8px 0;background:#121e27;border:1px solid '+n.color+';border-radius:7px'
 el.setAttribute('aria-label','Retrato de '+n.name);parent.append(el)
 const prev=c;c=el.getContext('2d');try{
  c.fillStyle='#152630';c.fillRect(0,0,140,112)
  glow(70,61,54,n.color+'66');paintImmortal({...n,x:0,y:0,facing:0},70,96,null,3.2)
 }finally{c=prev}
}
function openImmortals(id=null){immortalSelected=IMMORTALS.has(id)?id:null;renderImmortals(true)}
function renderImmortals(force=false){
 if(current!==37||!state.immortals)return
 const v=state.immortals
 const sig=JSON.stringify([immortalSelected,v.roster.map(a=>[a.id,a.room,a.near,a.available,a.step,a.count]),v.choices,v.complete,v.recipe,v.aura,v.active?.hp,!!v.active])
 if(!force&&sig===immortalSignature)return
 immortalSignature=sig;const scroll=popup.scrollTop;popup.replaceChildren()
 const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar Crônicas')
 node(popup,'strong','CRÔNICAS DOS IMORTAIS')
 node(popup,'p',['','I · As vozes esquecidas','II · O pacto dos reinos','III · O selo partido'][v.chapter]+' · '+v.testimonies+'/8 testemunhos')
 if(v.complete)node(popup,'p','✦ '+v.title+' · Crônica concluída')
 const back=node(popup,'button',immortalSelected?'← Todos os Imortais':'← Missões','story-action');back.onclick=()=>immortalSelected?openImmortals():panel(4)
 if(!immortalSelected){
  node(popup,'p','Sete guardiões selaram a ferida. Oito testemunhas podem revelar a verdade. Procure os Imortais pelos relatos de localização abaixo.')
  for(const n of immortalLore){
   const q=v.roster.find(a=>a.id===n.id),row=node(popup,'div',null,'story-step')
   const b=node(row,'button',(q.step===3?'✓ ':'✦ ')+immortalName(n),'story-action');b.onclick=()=>openImmortals(n.id);b.style.color=n.color
   node(row,'small',q.where+' · Nível '+n.level+' · Reputação '+q.rep+'/5')
  }
 }else{
  const n=IMMORTALS.get(immortalSelected),q=v.roster.find(a=>a.id===n.id)
  immortalPortrait(popup,n)
  node(popup,'h3',immortalName(n),'story-title');node(popup,'p',n.bio)
  const clear=node(popup,'div');clear.style.clear='both'
  node(popup,'small',q.where+' · Nível '+n.level+' · Reputação '+q.rep+'/5')
  node(popup,'hr');node(popup,'p',n.line);node(popup,'h3',n.title,'story-title')
  node(popup,'p',n.goal)
  if(!q.available)node(popup,'p','Ainda não disponível: alcance o nível '+n.level+' e conclua o capítulo anterior.')
  if(!q.near){
   node(popup,'small','Aproxime-se do personagem para conversar. NPCs errantes mudam de posição.')
   if(q.room===p.room){const walk=node(popup,'button','Caminhar até '+n.name,'story-action');walk.onclick=()=>{const pos=state.immortals.roster.find(a=>a.id===n.id);Object.assign(cmd,{x:pos.x,y:pos.y,auto:null});closePanel()}}
  }
  const act=(label,op,fields={})=>{const b=node(popup,'button',label,'story-action');b.disabled=!q.available||!q.near||!!p.down;b.onclick=()=>{send(op,{id:n.id,...fields});if(op==='immortalTrial')closePanel()};return b}
  if(q.step===0){
   if(n.id==='vaelkor'&&q.available)node(popup,'p','“Vocês trouxeram as oito verdades. Eu próprio enfraqueci o selo para governar todos os reinos. Agora vejam o poder que escondi.”')
   act('Iniciar crônica','immortalStart')
  }
  if(q.step===1){
   if(n.count){const m=node(popup,'progress');m.max=n.count;m.value=q.count;node(popup,'p',q.count+' / '+n.count)}
   if(n.choices)for(const [id,label] of n.choices)act(label,'immortalAnswer',{answer:id})
   if((n.kind==='trial'||n.kind==='hunt'&&q.count>=n.count)&&!v.active)act('Iniciar desafio','immortalTrial')
  }
  if(v.active?.id===n.id){node(popup,'b',v.active.name+' · '+Math.ceil(v.active.hp)+'/'+v.active.max+' PV');const b=node(popup,'button','Abandonar desafio','story-action');b.onclick=()=>send('immortalLeave')}
  if(q.step===2)act('Registrar testemunho','immortalClaim')
  if(q.step===3){
   node(popup,'p','✓ Testemunho registrado. Reputação máxima.')
   if(n.id==='nyx'){if(!v.recipe)act('Comprar fórmula · 30 ouro','immortalRecipe');else{node(popup,'p','Infusão dos Ecos: 1 Erva + 1 Essência → 2 Poções.');act('Preparar infusão','immortalBrew')}}
   if(n.id==='durgan')act(v.aura?'Recolher Marca da Forja':'Acender Marca da Forja','immortalAura')
   if(n.id==='vaelkor')node(popup,'p','A Ordem dos Imortais foi desfeita. '+(v.choices.seraphine==='povo'?'Seraphine abre os portões aos refugiados.':'Seraphine reconstrói a Ordem sob novo juramento.')+' '+(v.choices.morrigan==='libertar'?'Morrigan liberta as almas do selo.':'Morrigan preserva os nomes dos mortos no memorial.'))
   if(v.choices[n.id])node(popup,'p','Pacto: '+n.choices.find(a=>a[0]===v.choices[n.id])?.[1])
  }else node(popup,'p',n.reward[0]+' ouro · '+n.reward[1]+' XP · testemunho único')
 }
 popup.scrollTop=force?0:scroll
}
function immortalMap(ctx,w,h,x,y,z,minimap){
 const v=state.immortals;if(!v)return
 for(const a of v.roster.filter(a=>a.room===p.room)){
  const n=IMMORTALS.get(a.id),dx=(a.x-x)/z,dy=(a.y-y)/z,d=Math.hypot(dx,dy),r=Math.min(w,h)/2-15
  if(!Number.isFinite(d))continue
  // Distant markers stay inside the minimap. Full map clips naturally.
  const f=minimap&&d>r?r/d:1
  ctx.save();ctx.font='bold 15px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#201627';ctx.lineWidth=3;ctx.fillStyle=n.color
  ctx.strokeText('✦',w/2+dx*f,h/2+dy*f);ctx.fillText('✦',w/2+dx*f,h/2+dy*f);ctx.restore()
 }
}
function drawImmortalTrial(t){
 const v=state.immortals?.active;if(!v)return
 if(v.pulse){const a=v.pulse;castZone(a.x,a.y,a.radius,'#f35271',.29+.08*Math.sin(t/100));const [u,w]=project(a.x,a.y);title(u,w+19,'Eco · '+(Math.max(0,a.at-t)/1000).toFixed(1)+' s','#ffd8df')}
 if(v.aid&&t-v.aid<1100){const [u,w]=project(p.x,p.y);title(u,w-65,'▲ Tharok atacou junto!','#ffbd7a')}
}
function paintImmortalBoss(a,x,y,t){
 const n=IMMORTALS.get(a.immortalBoss)
 if(a.immortalBoss==='tharok'){c.save();c.translate(x,y);c.scale(1.55,1.55);westSpirit(a,0,0,t);c.restore();glow(x,y-22,26,'#ff945b77')}
 else paintImmortal({...a,immortal:n.id,facing:p.x<a.x?Math.PI:0},x,y,null,2.15)
 title(x,y-84,a.label,'#ffc5ca')
 box(x-40,y-75,80,5,'#201625');box(x-39,y-74,78*Math.max(0,a.h)/a.max,3,'#f36f80')
}
function paintForgeMark(x,y,t){
 glow(x,y-6,21,'#f8bd5544');for(let i=0;i<4;i++){const a=t/850+i*Math.PI/2;box(x+Math.cos(a)*16-1,y+Math.sin(a)*5-2,2,3,'#ffda89')}
}
