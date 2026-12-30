// M opens the world map in every realm. Only the existing server travel action can change rooms.
let mapSelected=null,mapPin=null,mapSurfaceView={zoom:1,x:0,y:0}
function worldMap(){
 if(!p)return
 current=2;popup.hidden=false;popup.dataset.view='world-map';aim=null;popup.replaceChildren()
 const head=node(popup,'div',null,'wm-head'),titles=node(head,'div')
 node(titles,'b','Atlas de Éldor');node(titles,'small','MAPA-MÚNDI  •  '+(106+rules.realms.reduce((n,r)=>n+r.islands.length,0))+' ÁREAS')
 const close=node(head,'button','✕');close.setAttribute('aria-label','Fechar mapa');close.onclick=closePanel
 const tools=node(popup,'div',null,'wm-tools'),btn=(parent,label,fn,aria=label)=>{const b=node(parent,'button',label);b.type='button';b.setAttribute('aria-label',aria);b.onclick=fn;return b}
 btn(tools,'Mapa local',()=>panel(2,true))
 btn(tools,'Superfície',()=>worldMap())
 btn(tools,'Boreais',()=>provinceChart(0))
 btn(tools,'Sul',()=>provinceChart(1))
 for(const realm of [...rules.realms].sort((a,b)=>a.level-b.level))btn(tools,realm.name,()=>seaMap(true,realm))
 const layout=node(popup,'div',null,'wm-layout'),left=node(layout,'div',null,'wm-left'),controls=node(left,'div',null,'wm-tools')
 const zoomLabel=node(controls,'span','100%','wm-zoom')
 const frame=node(left,'div',null,'wm-viewport')
 const canvas=node(frame,'canvas');const MAP_W=1120,MAP_H=1340;canvas.width=MAP_W;canvas.height=MAP_H;canvas.setAttribute('aria-label','Mapa da superfície. Arraste, amplie ou toque em uma província. Use a busca para navegação por teclado.')
 const g=canvas.getContext('2d'),side=node(layout,'div',null,'wm-side')
 const search=node(side,'input');search.type='search';search.placeholder='Buscar lugar, vila ou criatura';search.setAttribute('aria-label','Buscar local no mapa')
 const hits=node(side,'div',null,'wm-results'),card=node(side,'div',null,'wm-card'),legend=node(side,'div',null,'wm-legend')
 const here=!p.room&&!state.war?rules.province(p.x,p.y):null,seen=new Set(p.explored||[]),mark=new Set(p.monuments||[]),hubs=rules.cartography.hubs,project=rules.cartography.project
 const key='valdoraWorldPin:'+p.id
 try{mapPin=JSON.parse(localStorage.getItem(key)||'null')}catch{mapPin=null}
 if(!Number.isInteger(mapPin)||!rules.provinces[mapPin])mapPin=null
 let selected=rules.provinces[mapSelected]||here||rules.provinces[mapPin]||rules.provinces[0]
 const coast=[]
 // Each shared region contour is projected continuously. This is a stylized chart, not a collision map.
 for(const z of rules.provinces){
  const pt=z.wild?rules.southPoint:rules.worldPoint
  const u=z.wild?(rules.south.east-500-z.x)/1000:(-1560-z.x)/1000,v=z.wild?(z.y-rules.south.north-450)/900:(460-z.y)/900
  const path=new Path2D()
  for(const [a,b,dx,dy] of [[u,v,1,0],[u+1,v,0,1],[u+1,v+1,-1,0],[u,v+1,0,-1]])for(let i=0;i<=16;i++){const q=project(...pt(a+dx*i/16,b+dy*i/16));if(a===u&&b===v&&dx===1&&i===0)path.moveTo(...q);else path.lineTo(...q)}
  path.closePath();coast.push({z,path})
 }
 const land=new Path2D();for(const {path} of coast)land.addPath(path)
 const starter=new Path2D()
 const border=[[-1060,-2690],[160,-2690],[160,-405],[580,-405],[580,910],[-1060,910]]
 border.forEach((point,i)=>{const next=border[(i+1)%border.length];for(let j=0;j<30;j++){const n=j/30,edge=i===1||i===3?45*Math.sin(n*Math.PI)*Math.sin(n*Math.PI*5):0;const q=project(point[0]+(next[0]-point[0])*n+edge,point[1]+(next[1]-point[1])*n);if(!i&&!j)starter.moveTo(...q);else starter.lineTo(...q)}})
 starter.closePath();land.addPath(starter)
 const realmCards=[...rules.realms].sort((a,b)=>a.level-b.level).map((realm,i)=>({realm,x:780+(i%2)*160,y:100+Math.floor(i/2)*292,w:148,h:270}))

 const mapRoute=()=>here?rules.cartography.route(here.i,selected.i):null
 const line=(pts,color,w,dash=[])=>{if(!pts.length)return;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 const text=(s,x,y,size=12,color='#f7e4b8')=>{g.font='bold '+size+'px Georgia';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#14242c';g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y)}
 function draw(){
  const bg=g.createLinearGradient(0,0,MAP_W,MAP_H);bg.addColorStop(0,'#173a48');bg.addColorStop(1,'#071925');g.fillStyle=bg;g.fillRect(0,0,MAP_W,MAP_H)
  for(let i=0;i<1200;i++){g.fillStyle=i%2?'#61b2c01b':'#b1dada15';g.fillRect((i*197)%MAP_W,(i*157)%1050,4+i%11,1)}
  g.save();g.shadowColor='#020f20';g.shadowBlur=20;g.fillStyle='#b29d68';g.fill(land);g.restore()
  for(const {path,z} of coast){const [x,y]=project(z.x,z.y),grad=g.createRadialGradient(x,y,4,x,y,65);grad.addColorStop(0,z.light);grad.addColorStop(1,z.base);g.fillStyle=grad;g.fill(path);g.strokeStyle=z.base;g.lineWidth=1.4;g.stroke(path)}
  const starterGradient=g.createLinearGradient(500,140,650,620);starterGradient.addColorStop(0,'#527354');starterGradient.addColorStop(1,'#365e42');g.fillStyle=starterGradient;g.fill(starter);g.strokeStyle='#759a72';g.lineWidth=1.5;g.stroke(starter)
  g.save();g.clip(starter);for(let i=0;i<200;i++){const x=505+i*61%215,y=185+i*47%420;g.fillStyle=i%2?'#19332655':'#94b66a44';g.fillRect(x,y,3,2)}g.restore()
  // Soft contour and relief keep the world organic, rather than showing an administrative grid.
  g.save();g.clip(land)
  for(const {z,path} of coast){
   const [x,y]=project(z.x,z.y);g.save();g.clip(path)
   for(let i=0;i<24;i++){const xx=x+Math.sin(i*47+z.i)*48,yy=y+Math.cos(i*33+z.i)*32;g.fillStyle=i%2?'#f1d49d22':'#15261e22';g.fillRect(xx,yy,3,2)}
   if([3,5,7,8,11].includes(z.biome)){const pts=[];for(let n=-500;n<=500;n+=35)pts.push(project(z.x+238+Math.sin(n/85+z.i)*68+Math.sin(n/40)*21,z.y+n));line(pts,z.biome===7?'#ff8759aa':'#82c8d3a6',2.8)}
   g.restore()
  }
  for(const road of rules.cartography.roads)line(road.points.map(q=>project(...q)),road.commercial?'#f2ce83bd':'#cfbb8c60',road.commercial?2.5:1)
  for(const r of mapRoute()||[])line(r.edge.points.map(q=>project(...q)),'#8dffe8',3.5,[6,4])
  for(const q of rules.peaks){const [x,y]=project(q.x,q.y);g.fillStyle='#322f35';g.beginPath();g.moveTo(x-9,y+5);g.lineTo(x,y-11);g.lineTo(x+9,y+5);g.closePath();g.fill();g.fillStyle=rules.mountains[q.range].accent;g.beginPath();g.moveTo(x-4,y-4);g.lineTo(x,y-11);g.lineTo(x+4,y-4);g.fill()}
  g.restore()
  for(const z of rules.provinces){const [x,y]=project(z.x,z.y);const s=z===selected,hub=hubs.has(z.i)
   g.beginPath();g.arc(x,y,s?7:hub?4:2.5,0,Math.PI*2);g.fillStyle=s?'#ffe1a0':seen.has(z.i)?'#8ee4b6':'#17252e';g.fill();g.strokeStyle=s?'#fff9c3':hub?'#ffcb75':'#efdab270';g.lineWidth=s?2:1;g.stroke()
   if(mark.has(z.i)){g.fillStyle='#fff0b8';g.fillRect(x-1,y-1,3,3)}
   if(hub)text(hubs.get(z.i)[0],x,y-9,10,'#ffe6b4')
   if(z.i===mapPin)text('⚑',x+9,y-5,16,'#7dffff')
   if(s)text(z.short||z.name,x,y+17,13)
  }
  const [sx,sy]=project(-350,130);text('Bosque de Éldor',sx,sy-23,12,'#f7e4b8')
  text('Cedro / Porto da Lua',sx,sy+13,10,'#e5d2a8')
  if(!p.room&&!state.war){const [x,y]=project(p.x,p.y);text('▼',x,y-11,17,'#9efff4');g.fillStyle='#b3fff7';g.beginPath();g.arc(x,y,4,0,7);g.fill()}
  text('TERRAS BOREAIS',350,40,21);text('TERRAS DO SUL',355,1020,21)
  text('MAR DOS NAVEGANTES',91,490,12,'#87b5c3')
  g.strokeStyle='#8eaa9a80';g.lineWidth=1;g.strokeRect(10,10,MAP_W-20,1030)
  text('N ↑',715,34,16);text('REINOS E CAMADAS',940,40,19)
  for(const {realm:r,x,y,w,h} of realmCards){
   g.fillStyle='#112c38';g.fillRect(x,y,w,h);g.lineWidth=1;g.strokeStyle='#9ea878';g.strokeRect(x,y,w,h)
   text(r.name,x+w/2,y+24,12);text(r.islands.length+' áreas • Nv. '+r.level,x+w/2,y+43,10,'#b5d9d5')
   const xs=r.islands.map(z=>z.x),ys=r.islands.map(z=>z.y),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys)
   const k=Math.min((w-24)/Math.max(hiX-loX,1),130/Math.max(hiY-loY,1)),cx=(loX+hiX)/2,cy=(loY+hiY)/2,pt=(a,b)=>[x+w/2+(a-cx)*k,y+129+(b-cy)*k]
   for(const z of r.ferries||[])line([pt(...z.from),pt(...z.to)],'#d6c59080',1,[3,2])
   for(const z of r.islands){const [u,v]=pt(z.x,z.y);g.beginPath();g.ellipse(u,v,Math.max(3,Math.min(19,(z.rx||130)*k)),Math.max(3,Math.min(16,(z.ry||100)*k)),0,0,Math.PI*2);g.fillStyle=z.light||'#b09e72';g.fill();g.strokeStyle='#e0c68b';g.lineWidth=.6;g.stroke()}
   const travel=r.mouths?'Bocas de caverna':r.ships?.length?'Navio':r.key==='ceu'?'Coluna de vento':'Portal / passagem'
   text(travel,x+w/2,y+214,11,'#cce4dc');text('Abrir carta →',x+w/2,y+246,11,'#ffe4a6')
  }
  text('Carta estilizada • reinos em encartes sem escala geográfica',560,1331,11,'#a9c7cb')
 }
 function details(){
  card.replaceChildren();node(card,'small',(selected.wild?'Terras do Sul':'Terras Boreais')+' • Grau '+selected.tier);node(card,'h3',selected.name)
  node(card,'p',(seen.has(selected.i)?'✓ Região visitada':'◇ Região inexplorada')+(mark.has(selected.i)?' • Marco registrado':''))
  node(card,'p',rules.biomes[selected.biome]+' • '+(hubs.get(selected.i)||[]).join(' · '))
  node(card,'p','Criaturas: '+selected.species.join(' · '))
  const route=mapRoute();if(route?.length)node(card,'p','Rota terrestre: '+route.length+' etapas • '+Math.round(route.reduce((n,q)=>n+q.edge.length,0))+' unidades. Estradas não são zonas seguras.')
  const pin=btn(card,mapPin===selected.i?'Remover marca':'⚑ Marcar destino',()=>{mapPin=mapPin===selected.i?null:selected.i;try{localStorage.setItem(key,JSON.stringify(mapPin))}catch{}draw();details()})
  pin.setAttribute('aria-pressed',String(mapPin===selected.i))
  btn(card,'Abrir carta regional',()=>provinceChart(selected.wild?1:0,selected))
  if(!p.room&&!state.war)btn(card,'Viajar para '+selected.name,()=>{send('atlas',{i:selected.i});closePanel()})
 }
 function choose(z){selected=z;mapSelected=z.i;draw();details()}
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 search.oninput=()=>{hits.replaceChildren();const q=normalize(search.value.trim());if(!q)return;const matches=rules.provinces.filter(z=>normalize([z.name,z.short,...z.species,...(hubs.get(z.i)||[])].join(' ')).includes(q));for(const z of matches)btn(hits,z.name,()=>{choose(z);hits.replaceChildren();search.value='';focus(z)});if(!matches.length)node(hits,'p','Nenhuma província encontrada.')}
 const stateView=mapSurfaceView
 function apply(){canvas.style.width=Math.min(frame.clientWidth,frame.clientHeight*MAP_W/MAP_H)*stateView.zoom+'px';zoomLabel.textContent=Math.round(stateView.zoom*100)+'%';frame.scrollLeft=stateView.x;frame.scrollTop=stateView.y}
 function focus(z){const [x,y]=project(z.x,z.y);stateView.x=x*canvas.clientWidth/MAP_W-frame.clientWidth/2;stateView.y=y*canvas.clientHeight/MAP_H-frame.clientHeight/2;apply()}
 function zoom(delta){const x=(frame.scrollLeft+frame.clientWidth/2)/canvas.clientWidth,y=(frame.scrollTop+frame.clientHeight/2)/canvas.clientHeight;stateView.zoom=Math.max(1,Math.min(4,stateView.zoom+delta));apply();stateView.x=x*canvas.clientWidth-frame.clientWidth/2;stateView.y=y*canvas.clientHeight-frame.clientHeight/2;apply()}
 btn(controls,'−',()=>zoom(-.5),'Reduzir mapa-múndi');btn(controls,'+',()=>zoom(.5),'Ampliar mapa-múndi');btn(controls,'Localizar',()=>{if(here){choose(here);focus(here)}else if(!p.room){const [x,y]=project(p.x,p.y);stateView.x=x*canvas.clientWidth/MAP_W-frame.clientWidth/2;stateView.y=y*canvas.clientHeight/MAP_H-frame.clientHeight/2;apply()}else panel(2,true)})
 btn(controls,'Restaurar',()=>{stateView.zoom=1;stateView.x=stateView.y=0;apply()})
 frame.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY>0?-.5:.5)}},{passive:false})
 let drag
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:frame.scrollLeft,t:frame.scrollTop,moved:false};canvas.setPointerCapture(e.pointerId)})
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){frame.scrollLeft=drag.l-dx;frame.scrollTop=drag.t-dy}})
 canvas.addEventListener('pointercancel',()=>{drag=null})
 canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;stateView.x=frame.scrollLeft;stateView.y=frame.scrollTop;if(moved)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*MAP_W/r.width,y=(e.clientY-r.top)*MAP_H/r.height;const realm=realmCards.find(c=>x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h);if(realm)return seaMap(true,realm.realm);const hit=coast.find(({path})=>g.isPointInPath(path,x,y));if(hit)choose(hit.z)})
 node(legend,'b','Mapa e viagens');node(legend,'p','● visitada · ◇ inexplorada · ⚑ marca pessoal · dourado: rota comercial · turquesa: rota selecionada.')
 node(legend,'p','Os reinos abaixo têm suas próprias cartas. Portos, cavernas e portais mantêm os requisitos originais.')
 const realms=node(legend,'div',null,'wm-realms')
 for(const r of [...rules.realms].sort((a,b)=>a.level-b.level)){
  const b=node(realms,'button');b.type='button';node(b,'b',r.mark+' '+r.name);node(b,'small',r.islands.length+' áreas • Nv. '+r.level)
  b.onclick=()=>seaMap(true,r)
 }
 draw();details();apply()
 const observer=new ResizeObserver(()=>{if(!canvas.isConnected){observer.disconnect();return}apply()});observer.observe(frame);const cleanup=new MutationObserver(()=>{if(!canvas.isConnected){observer.disconnect();cleanup.disconnect()}});cleanup.observe(popup,{childList:true,subtree:true})
}
function provinceChart(index,initial){
 if(!p)return
 current=2;popup.hidden=false;popup.dataset.view=2;popup.replaceChildren()
 const close=node(popup,'button','✕');close.onclick=closePanel
 node(popup,'b','Cartas da superfície')
 const back=node(popup,'button','← Mapa-múndi');back.onclick=worldMap
 const block=node(popup,'div',null,'voyage');node(block,'p','Dourado: corredor comercial. Trilhas finas ligam as áreas selvagens.')
 chartIndex=index;drawWorldBook(block,(label,i)=>{const b=document.createElement('button');b.textContent=label;b.disabled=!!p.room||!!state.war;b.onclick=()=>{send('atlas',{i});closePanel()};return b},initial)
}
