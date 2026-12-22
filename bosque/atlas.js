// Small cached textures and depth-sorted props keep distant provinces off canvas.
const atlasTiles=new Map()
const valleyPalette={i:36,base:'#233f3d',light:'#537054',accent:'#ffd477'}
function atlasHero(a,art,f){
 const id=a.job-8
 const crowns=[
 ['g         g','gg   a   gg',' gg aaa gg','  ggaagga','  kaagaak',' kkaaiaakk'],
 [' w       w',' wv     vw','  wvgggvw','  gddaddg','  ggagagg','   kvvvk'],
 ['    gggg','  ggdddgg',' kddgggddk',' ggwwggwwgg',' ggvvggvvgg','  kdggggdk'],
 ['     w','    waw','   vagav','g vaagaav g',' ggawwwagg','  gggaggg']
 ]
 glow(0,-19,14,f+'66')
 art(crowns[id],-5,-27)
 if(id===3){oval(0,-28,2,2,f);box(-1,-29,2,2,'#ffffff')}
 for(const s of [-1,1]){
  box(s*7-2,-12,5,4,ink);box(s*7-2,-13,5,3,f);box(s*7-1,-13,3,1,'#ffefb8')
 }
 if(a.worn?.[0])return
 if(id===2)art(['  g   g',' gglglgg',' wwgwgww','   ggg','    g','    g','    g'],4,-15)
 else{
  box(9,-19,2,20,'#664533');box(9,-19,1,19,gold)
  if(id===1)art(['ww   ww','wvvggvvw','wvvggvvw','ww   ww'],6,-22)
  else{oval(10,-20,4,5,ink);oval(10,-21,3,4,f);box(9,-23,2,3,'white')}
 }
}
function atlasTile(z){
 if(z.wild)return landTile(z)
 if(atlasTiles.has(z.i))return atlasTiles.get(z.i)
 const tile=document.createElement('canvas')
 tile.width=tile.height=256
 const g=tile.getContext('2d')
 let n=5347+z.i
 const rand=k=>Math.floor((n=n*16807%2147483647)/2147483647*k)
 g.fillStyle=z.base;g.fillRect(0,0,256,256)
 for(let i=0;i<120;i++){
  const x=rand(256),y=rand(256)
  g.fillStyle=i%2?z.light+'45':'#09173123'
  for(let j=0;j<5;j++)g.fillRect(x+rand(18),y+rand(16),10+rand(22),4+rand(8))
 }
 for(let i=0;i<1600;i++){
  g.fillStyle=[z.light+'99','#04192355',z.accent+'33'][i%3]
  g.fillRect(rand(256),rand(256),2+rand(6),2)
 }
 atlasTiles.set(z.i,tile)
 return tile
}
function atlasFloor(){
 if(p.room)return
 const war=rules.inWar(p)
 const regions=war?[{...valleyPalette,x:-8500,y:-850}]:rules.provinces
 c.save();c.transform(.84,.42,-.54,.65,0,0)
 if(!war&&p.y<500&&p.x> -2400){
  c.fillStyle=c.createPattern(atlasTile(rules.provinces[2]),'repeat')
  c.fillRect(-1060,-2690,1220,2285)
 }
 for(const z of regions){
  if(Math.abs(p.x-z.x)>1500||Math.abs(p.y-z.y)>1400)continue
  c.fillStyle=c.createPattern(atlasTile(z),'repeat')
  if(war)c.fillRect(z.x-1000,z.y-900,2000,1800)
  else{
   const path=regionShape(z)
   c.strokeStyle=z.base;c.lineWidth=4;c.stroke(path);c.fill(path)
   z.wild?landGround(z):biomeGround(z)
  }
 }
 for(const z of regions){
  if(Math.abs(p.x-z.x)>1500||Math.abs(p.y-z.y)>1400)continue
  const route=(x,y,u,v)=>{
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+(u-x)*.35+38,y+(v-y)*.25+46,u-(u-x)*.4-38,v-(v-y)*.25-46,u,v)
   for(const [width,color] of [[42,'#14213155'],[34,'#dba66644'],[21,'#ffdf9222']]){
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
  }
  if(war){
   for(const camp of rules.camps)for(const keep of rules.keeps)route(...camp,...keep)
  }else{
   atlasRoads(z)
   c.save();c.strokeStyle=z.accent+"b0";c.lineWidth=4;c.setLineDash([7,10]);c.beginPath();c.moveTo(z.x,z.y);c.lineTo(z.monument.x,z.monument.y);c.stroke();c.restore()
   const aura=c.createRadialGradient(z.x,z.y,2,z.x,z.y,113)
   aura.addColorStop(0,z.accent+'52');aura.addColorStop(1,z.accent+'00')
   c.fillStyle=aura;c.fillRect(z.x-113,z.y-113,226,226)
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12
    c.save();c.translate(z.x+Math.cos(a)*60,z.y+Math.sin(a)*60);c.rotate(a)
    c.fillStyle=z.accent
    c.fillRect(0,-1,j%3?4:12,2)
    if(j%3===0){c.translate(12,0);c.rotate(Math.PI/4);c.fillRect(-3,-3,6,6)}
    c.restore()
   }
   c.strokeStyle=z.accent+'aa';c.lineWidth=2
   for(const r of [42,50]){c.beginPath();c.arc(z.x,z.y,r,0,Math.PI*2);c.stroke()}
  }
 }
 c.restore()
}
function atlasGrove(x,y,z,i,t){
 if(z.wild)return landProp(x,y,z,i,t)
 const hue=z.accent,base=z.base,light=z.light
 oval(x,y,24,8,'#07132566')
 if(z.biome!=null&&biomeProp(x,y,z,i,t))return
 if(i%5===0||i%3&&[1,7,13,22].includes(z.i)){
  glow(x,y-17,32,hue+'47')
  for(const s of [-1,1,0]){
   const h=s?17+i%12:41+i%15
   for(let j=0;j<h;j+=3){
    const w=Math.ceil(Math.min(8,(h-j)/2))
    box(x+s*10-w,y-j,w,3,light);box(x+s*10,y-j,w,3,hue)
   }
   box(x+s*10,y-h+3,2,5,'#ffffff')
  }
 }else if([2,6,9,15,18,21,23].includes(z.i)){
  const h=3+i%5
  for(let j=0;j<h;j++){
   box(x-10,y-9*j-9,21,9,'#15172a');box(x-9,y-9*j-9,16,8,light);box(x-9,y-9*j-9,3,8,hue+'85')
  }
  box(x-15,y-9*h-5,30,6,base);box(x-14,y-9*h-6,27,2,hue)
  glow(x,y-9*h-10,15,hue+'88')
 }else{
  box(x-6,y-40,13,41,'#291e29');box(x-4,y-40,4,37,'#70453e')
  for(let j=0;j<5;j++){
   const w=31-j*4,dy=y-30-j*10
   oval(x,dy,w,13,'#102634');oval(x-1,dy-4,w-1,12,base)
   oval(x-4,dy-8,w-5,9,light)
   for(let k=0;k<4;k++)box(x-w+3+k*w*.4,dy-11+(k*7+i)%9,5,3,hue+'99')
  }
 }
 const v=(t/28+i*83)%101
 box(x+Math.sin(v/20+i)*22,y-v,2,2,hue)
}
function atlasFort(x,y,a,i,t){
 const f=rules.factionColors[a.owner]||'#e0e2ef',height=[22,53,80][i]
 const stone='#68778b'
 oval(x,y,92,25,'#08172599')
 function turret(dx,h){
  box(dx-15,y-h,30,h,ink);box(dx-13,y-h,25,h-3,stone)
  box(dx+4,y-h,8,h-3,'#39425a')
  for(let b=0;b<h-8;b+=9)box(dx-12,y-h+b,23,1,'#313956')
  for(let b=0;b<18;b+=3)box(dx-17+b,y-h-b,34-2*b,4,b%2?f:'#344059')
  box(dx-3,y-h+8,6,11,ink);box(dx-1,y-h+9,2,8,gold)
 }
 turret(x,height+25)
 for(const s of [-1,1]){
  for(let k=0;k<4;k++){
   const u=x+s*(22+k*12)
   box(u-6,y-30,13,30,stone);box(u-5,y-36,9,7,'#aeb1af')
   for(let b=0;b<4;b++)box(u-5,y-26+b*7,11,2,'#37405b')
  }
  turret(x+s*70,height)
  glow(x+s*24,y-18,16,'#ffad4288')
 }
 box(x-16,y-32,32,32,ink)
 for(let b=0;b<(a.breach>t?0:a.h);b++)box(x-12+b*2,y-28,2,27,b%2?'#734533':'#c29054')
 box(x,y-height-76,2,37,gold)
 for(let j=0;j<33;j++)box(x+j,y-height-76+3*Math.sin(j/7+t/250),1,16-j%4,f)
 if(t-a.impact<1200)glow(x,y-13,60,'#ff733dba')
 title(x,y-height-83,a.name+' · '+(a.breach>t?'Brecha':a.h+'/12'),f)
}
function atlasColumn(m,x,y,t){
 const f=rules.factionColors[m.side]
 for(let i=0;i<6;i++){
  const u=x+(i%3-1)*21,v=y+(i<3?-19:19)
  oval(u,v,8,3,'#0006');box(u-4,v-11,9,10,f);box(u-5,v-17,11,7,'#94a9b8')
  box(u-4,v-14,9,2,ink);box(u+6,v-24,2,23,gold);box(u-3,v-2+(i+Math.floor(t/140))%2,4,3,ink)
 }
 box(x-19,y-9,38,8,'#ac7847')
 for(const s of [-1,1]){oval(x+s*12,y,6,6,ink);oval(x+s*12,y,3,3,gold)}
 if(m.engine){for(let j=0;j<24;j++)box(x+j/2,y-6-j,4,3,'#c39259');oval(x+14,y-30,6,6,ink)}
 else box(x-23,y-14,46,6,'#dbbd8d')
 title(x,y-51,(m.engine?'Catapulta':'Aríete')+' · '+m.h,f)
}
function atlasObjects(){
 if(p.room)return []
 const out=[],t=state.now
 for(let i=Math.floor(p.x/135)-8;i<=Math.floor(p.x/135)+8;i++)for(let j=Math.floor(p.y/135)-7;j<=Math.floor(p.y/135)+7;j++){
  const k=Math.abs(i*83+j*157+i*j*13),x=i*135+k%91,y=j*135+(k*41)%103
  const z=rules.inWar(p)?valleyPalette:rules.province(x,y)
  if(!z||Math.abs(x-z.x)<38||Math.abs(y-z.y)<38||rules.peakAt(x,y,34))continue
  if(state.war&&[...rules.camps,...rules.keeps].some(([u,v])=>Math.hypot(u-x,v-y)<155))continue
  out.push({x,y,paint:(u,v)=>{c.globalAlpha*=Math.max(.13,Math.min(1,(Math.hypot(p.x-x,p.y-y)-36)/60));atlasGrove(u,v,z,k,t)}})
 }
 if(!state.war)for(const z of rules.provinces){
  const {x,y,name}=z.monument
  if(Math.hypot(x-p.x,y-p.y)>1150)continue
  const done=p.monuments?.includes(z.i)
  out.push({x,y,paint:(u,v)=>{
   const hue=done?'#8fffd3':'#ffcb65'
   oval(u,v,34,11,'#0c1930bb')
   for(let j=0;j<3;j++){
    oval(u,v-5*j,30-4*j,9,'#152034');oval(u,v-5*j-3,29-4*j,8,z.light)
   }
   for(const d of [-1,1]){
    box(u+15*d-5,v-51,11,38,ink);box(u+15*d-4,v-51,6,36,'#95a695')
    box(u+15*d-7,v-53,15,5,hue)
   }
   const dy=v-47+Math.sin(t/560)*4
   glow(u,dy,39,hue+'88')
   for(let j=-14;j<=14;j++){const w=9-Math.abs(j)*.6;box(u-w,dy+j,w,1,hue);box(u,dy+j,w,1,'#fff9cf')}
   title(u,v-80,(done?'✓ ':'◇ ')+name,hue)
  }})
 }
 if(state.war){
  for(const m of state.war.armies)if(t-m.start<m.duration){
   const [x,y]=rules.keeps[m.index]
   const [ax,ay]=project(m.x,m.y),[bx,by]=project(x,y)
   c.save();c.setLineDash([5,10]);c.lineDashOffset=-t/50
   c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.strokeStyle=rules.factionColors[m.side]+'99';c.stroke();c.restore()
  }
  for(const m of state.war.armies)if(m.volley)castZone(m.volley.x,m.volley.y,42,'#ff6562',.36)
  rules.camps.forEach(([x,y],i)=>out.push({x:x-72,y:y-28,paint:(u,v)=>{
   const f=rules.factionColors[i]
   for(const dx of [-47,47]){
    oval(u+dx,v,34,10,'#0b1c2580')
    for(let j=0;j<34;j+=2){
     box(u+dx-j,v-34+j,2*j+1,2,f)
     box(u+dx,v-34+j,j,2,'#0b233474')
     if(j>17)box(u+dx-j+17,v-34+j,2*(j-17),2,ink)
    }
   }
   box(u,v-57,3,57,gold);box(u,v-57,28,16,f)
   title(u,v-65,['Althar','Sylvar','Varkhan'][i],f)
  }}))
  state.war.points.forEach((a,i)=>out.push({x:rules.keeps[i][0],y:rules.keeps[i][1],paint:(u,v)=>atlasFort(u,v,a,i,t)}))
  for(const a of state.war.armies)if(a.side===p.banner)out.push({...a,paint:(u,v)=>atlasColumn(a,u,v,t)})
 }
 return out
}
function atlasBeast(a,x,y,t){
 const z=rules.provinces[a.atlas],f=z.accent
 if(z.wild)return landBeast(a,x,y,t)
 const flap=Math.round(Math.sin(t/175+a.x)*4)
 c.save();c.translate(x,y)
 if(a.elite)c.scale(1.4,1.4)
 else if(a.variant===1)c.scale(.82,.82)
 const kind=z.forms[a.variant]
 const fur=[z.light,z.accent,z.light,'#efad5a'][a.variant],hi=[z.accent,'#fff7bf','#ffc0aa','#fffbc2'][a.variant]
 const pulse=Math.sin(t/360+a.y)
 if(a.elite)glow(0,-12,40,hi+'77')
 oval(0,0,19,5,'#0a192766')
 if(kind===0||kind===1){
  // Quadrupeds with raised tails or branching antlers.
  for(let j=0;j<13;j++)box(9+j,-15-j*.9+pulse*2,5,7,j>9?hi:fur)
  for(const d of [-1,1]){
   box(d*8-3,-13,5,13,ink);box(d*8-2,-11,3,10,fur)
   if(kind===1)for(let j=0;j<15;j++){
    box(-7+d*(4+j*.5),-20-j,2,3,hi)
    if(j>6&&j<12)box(-7+d*8,-22-j,2,3,'#c9ffff')
   }
  }
  oval(0,-13,15,8,ink);oval(0,-14,14,6,fur)
  for(let d of [-1,1])for(let j=0;j<7;j++)box(-9+d*6-j/2,-26+j,1+j,2,fur)
  oval(-8,-16,10,7,ink);oval(-8,-17,9,5,fur)
  for(const d of [-1,1])box(-10+d*4,-18,3,2,hi)
  box(-12,-14,6,3,'#d8e3ce');box(-10,-14,3,2,ink)
 }else if(kind===2){
  for(const s of [-1,1]){
   box(s*8-4,-11,8,11,ink);box(s*8-3,-10,6,8,fur)
   box(s*17-6,-26+flap,12,17,ink);box(s*17-5,-25+flap,10,9,fur)
   box(s*17-4,-16+flap,8,2,hi)
  }
  box(-12,-31,24,23,ink);box(-10,-28,20,12,fur)
  box(-6,-35,12,12,ink);box(-4,-31,8,2,hi)
  glow(0,-17,10,hi);box(-2,-19,5,5,'#fff')
 }else if(kind===3||kind===6){
  for(let j=0;j<16;j++){
   const u=Math.round(Math.cos(j/4+t/430)*(16-j/2))
   oval(u,-j*1.7,3+j*.28,3,j%3?fur:hi)
  }
  oval(0,-27,10,8,ink);oval(0,-28,8,6,fur)
  for(const d of [-1,1])box(d*4-1,-28,3,3,hi)
  if(kind===3)glow(0,-27,21,hi+'99')
 }else if(kind===5){
  for(const d of [-1,1]){
   for(let j=0;j<4;j++)box(d*13-4,-9+j*3,9,2,hi)
   oval(d*13,-16+flap,6,5,fur)
  }
  oval(0,-9,12,9,ink);oval(0,-11,10,7,fur)
  for(const d of [-1,1])oval(d*6,-14,3,3,hi)
 }else{
  for(const d of [-1,1])for(let j=0;j<20;j++){
   const y=-12-j+flap
   box(d*(7+j),y,2,19-j*.75,fur)
   box(d*(7+j),y,2,j%6+2,hi)
  }
  oval(0,-13,10,12,ink);oval(0,-15,8,9,fur)
  for(const d of [-1,1])box(d*4-1,-17,3,2,hi)
  box(-2,-12,5,4,gold)
 }
 if(a.h<a.max||a.elite||p.target===a.id){
  title(0,-40,a.label,f);box(-22,-37,44,4,ink);box(-21,-36,42*a.h/a.max,2,f)
 }
 c.restore()
}
function atlasMini(ctx,w,h,x,y,z){
 const rect=(u,v,r,s,color)=>{
  ctx.fillStyle=color
  ctx.fillRect(w/2+(u-x)/z,h/2+(v-y)/z,r/z,s/z)
 }
 if(!state.war){
  ctx.save()
  ctx.translate(w/2-x/z,h/2-y/z);ctx.scale(1/z,1/z)
  for(const a of rules.provinces){
   if(Math.abs(x-a.x)>w*z/2+700||Math.abs(y-a.y)>h*z/2+600)continue
   ctx.fillStyle=a.light;ctx.fill(regionShape(a))
   ctx.fillStyle=p.monuments?.includes(a.i)?'#91ffda':'#ffdb77'
   const m=a.monument
   ctx.beginPath();ctx.arc(m.x,m.y,z*4,0,7);ctx.fill()
   if(a.village){ctx.fillStyle='#ff9a5a';ctx.fillRect(a.x-z*4,a.y-z*4,z*8,z*8)}
  }
  ctx.restore()
 }
 if(state.war){
  rect(-9500,-1750,2000,1800,valleyPalette.base)
  rules.camps.forEach(([u,v],i)=>rect(u-32,v-32,64,64,rules.factionColors[i]))
  state.war.points.forEach((a,i)=>{
   const [u,v]=rules.keeps[i]
   rect(u-44,v-44,88,88,rules.factionColors[a.owner]||gold)
  })
  for(const m of state.war.armies)rect(m.x-18,m.y-18,36,36,rules.factionColors[m.side])
 }
}
function atlasMenu(){
 const block=node(popup,'div',null,'voyage')
 popup.insertBefore(block,popup.children[2])
 function travelButton(label,i){
  const b=node(block,'button',label)
  b.onclick=()=>{send('atlas',{i});closePanel()}
  return b
 }
 node(block,'h3',state.war?'Guerra dos Três Reinos':'Atlas de Valdora')
 node(block,'p','Viagem após 8 s sem combate. Pare o ataque automático antes de partir.')
 travelButton('⌂ Cedro',-1)
 if(!state.war)for(const cap of rules.capitals){
  const b=node(block,'button','Viajar para '+cap.name)
  b.onclick=()=>{send('visit',{item:cap.room});closePanel()}
 }
 if(state.war){
  node(block,'p','Clique em um objetivo para caminhar. As tropas inimigas podem ser atacadas. Evite os círculos vermelhos.')
  node(block,'p','Pontuação · '+state.war.scores.join(' / '))
  state.war.points.forEach((a,i)=>{
   const b=node(block,'button',a.name+' · '+a.h+'/12')
   b.style.color=rules.factionColors[a.owner]||gold
   b.onclick=()=>{closePanel();const [x,y]=rules.keeps[i];Object.assign(cmd,{x,y:y+(p.y<y?-55:55),auto:null})}
  })
 }else travelButton('⚔ Entrar em PvP',-2)
 const b=node(block,'button','Bandeiras e cerco')
 b.onclick=()=>{ecoTab='Reinos';panel(22)}
 if(state.war)return
 drawWorldBook(block,travelButton)
 const list=node(block,'details')
 node(list,'summary','Lista de destinos por dificuldade')
 const grid=node(list,'div',null,'huntGrid')
 for(const a of rules.provinces){
  const b=travelButton(a.name,a.i)
  b.style.setProperty('--gem',a.accent);b.style.setProperty('--land',a.base)
  node(b,'small','◆ '+a.tier+' · '+a.beast)
  grid.append(b)
 }
}

function atlasSky(w,h,t){
 if(p.room)return
 const z=rules.province(p.x,p.y)
 if(!z&&!state.war)return
 if(z?.wild)return landSky(w,h,t,z)
 const f=z?.accent||rules.factionColors[p.banner]||gold
 c.save()
 c.globalCompositeOperation='screen'
 const cold=z&&[1,5,7,11,13,17,19,22].includes(z.i)
 if(cold){
  for(let i=0;i<w;i+=6){
   const u=i/110+t/4300
   const y=h*(.19+.05*Math.cos(u)+.09*Math.sin(u*.47)+.03*Math.sin(u*2.1))
   const g=c.createLinearGradient(i,0,i,y+35)
   g.addColorStop(0,'#5945ff04');g.addColorStop(.65,f+'25');g.addColorStop(.85,f+'52');g.addColorStop(1,'#4080d000')
   c.fillStyle=g;c.globalAlpha=.56+.25*Math.sin(i*1.3+t/1500)
   c.fillRect(i,0,6,y+35)
  }
 }
 for(let j=0;j<32;j++){
  const x=(j*317.4+Math.sin(t/1800+j)*35+w)%w
  const y=h-((t/35+j*117.8)%h)
  c.globalAlpha=.45+.4*Math.sin(t/640+j)
  glow(x,y,6,f+'bd');box(x,y,2,2,'#fff8cb')
 }
 c.restore()
}

// Both the field and the atlas use these same provincial contours.
const provincePaths=new Map()
function regionShape(z){
 if(provincePaths.has(z.i))return provincePaths.get(z.i)
 const path=new Path2D(),point=z.wild?rules.southPoint:rules.worldPoint
 const u=z.wild?(rules.south.east-500-z.x)/1000:(-1560-z.x)/1000,v=z.wild?(z.y-rules.south.north-450)/900:(460-z.y)/900
 for(const [a,b,dx,dy] of [[u,v,1,0],[u+1,v,0,1],[u+1,v+1,-1,0],[u,v+1,0,-1]]){
  for(let k=0;k<=32;k++)path.lineTo(...point(a+dx*k/32,b+dy*k/32))
 }
 path.closePath();provincePaths.set(z.i,path);return path
}
const trailLinks=[]
for(const z of rules.provinces){
 for(const [dx,dy] of [[1000,0],[0,900]]){
  const other=rules.province(z.x+dx,z.y+dy)
  if(!other)continue
  // Connect every province by a winding spine with a few alternate passes.
  if(dy&&z.i%3===0&&z.x!==-1560&&z.x!==-6560)continue
  const path=new Path2D(),s=z.i%2?1:-1
  path.moveTo(z.x,z.y)
  path.bezierCurveTo(z.x+dx*.32+dy*.23*s,z.y+dy*.32-dx*.24*s,other.x-dx*.31+dy*.19*s,other.y-dy*.31-dx*.17*s,other.x,other.y)
  trailLinks.push({z,path})
 }
}
function atlasRoads(z){
 for(const link of trailLinks){
  if(link.z!==z)continue
  c.save()
  for(const [width,color] of [[39,'#0b1e2a60'],[33,'#dfba7d59'],[20,'#eadaab39'],[3,'#6c533740']]){
   c.lineWidth=width;c.strokeStyle=color;c.stroke(link.path)
  }
  c.restore()
 }
}
function biomeGround(z){
 const b=z.biome
 c.save();c.clip(regionShape(z));c.translate(z.x,z.y)
 const fluid=[3,5,7,8,11].includes(b)
 if(fluid){
  const f=b===7?'#ff681d':b===3?'#18464b':b===5?'#8ec4dc':'#177792'
  c.beginPath()
  for(let i=-650;i<=650;i+=12)c.lineTo(238+Math.sin(i/85+z.i)*68+Math.sin(i/40)*21,i)
  for(const [width,color] of [[132,'#08172745'],[108,z.accent+'77'],[94,f],[72,b===7?'#bc341e':'#081d4244']]){
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  for(let i=-460;i<460;i+=13){
   c.fillStyle=z.accent+'aa'
   c.fillRect(224+Math.sin(i/85+z.i)*68+Math.sin(i/40)*21+27*Math.cos(i),i,15,2)
  }
 }else{
  for(let j=0;j<13;j++){
   const x=360*Math.sin(j*73+z.i),y=335*Math.cos(j*2+z.i)
   c.beginPath();c.ellipse(x,y,72,36,j*.2,0,7)
   c.fillStyle=z.light+'62';c.fill()
   c.strokeStyle=z.accent+'40';c.lineWidth=3;c.stroke()
  }
 }
 c.restore()
}
function biomeProp(x,y,z,k,t){
 const b=z.biome,f=z.accent
 if(b===9||b===4&&k%2){
  for(const s of [-1,1,0]){
   const u=x+s*18,h=s?12+k%15:46+k%24
   box(u-4,y-h,9,h,'#d2bc9e');box(u+1,y-h,5,h,'#8a6a84')
   glow(u,y-h,h*.7,f+'70')
   oval(u,y-h,h*.51,h*.25,'#37234d')
   oval(u,y-h-4,h*.52,h*.25,f)
   oval(u-4,y-h-8,h*.35,h*.18,z.light)
   for(let i=-1;i<=1;i++)box(u+i*h*.22,y-h-9+3*Math.cos(i*3),4,3,'#fffbdc')
  }
 }else if(b===6){
  if(k%3===0)return false
  for(const s of [-1,1,0]){
   const h=s?15+k%16:48+k%24
   box(x+s*13-4,y-h,9,h-12,'#224739')
   box(x+s*13-3,y-h,3,h-13,'#8bac60')
   box(x-17,y-18,35,7,'#386044');box(x-5,y-17,11,17,'#3b6947')
   oval(x+s*13,y-h,4,3,'#ff7162')
  }
 }else if(b===8){
  for(let i=0;i<34;i++)box(x+Math.round(i*i/96),y-i*2,7,2,i%4?'#83553b':'#b8895c')
  for(const d of [-1,1])for(let j=0;j<32;j++){
   box(x+12+d*j,y-70+Math.pow(j-13,2)*.05,3,9,'#18574c')
   box(x+12+d*j*.65,y-83+j*.4,3,8,'#60af70')
  }
  oval(x+12,y-60,6,5,'#bf8049')
 }else if([5,10,11].includes(b)&&k%3){
  for(let j=0;j<5;j++){
   const u=y-19-j*14,w=38-j*5
   for(let r=0;r<25;r+=3){
    box(x-w+r*w/25,u-r,2*w*(1-r/25)+1,4,r>12?'#b2e0e3':'#17394a')
    box(x-w+r*w/25,u-r,w*(1-r/25)+1,4,r>12?'#ebfbf6':z.light)
   }
  }
 }else if(b===7){
  for(let i=0;i<30;i++)box(x-30+i*.67,y-i,61-i*1.34,2,i%6?'#3e2633':'#702f32')
  oval(x,y-30,13,5,'#ff632f');glow(x,y-32,32,'#ff5621bf')
  for(let i=0;i<7;i++)box(x+Math.sin(i*31+t/580)*12,y-34-(t/26+i*11)%44,3,3,'#ffdc79')
 }else if(b===0&&k%3){
  for(let j=0;j<13;j++){
   const u=x+Math.sin(j*17)*28,v=y+Math.cos(j*13)*12
   box(u,v-6,2,7,'#79b652');box(u-2,v-10,6,5,j%2?f:'#fff2c9')
  }
 }else return false
 return true
}

const mapAbbreviations=['Pomar','Safiras','Vitra','Almas','Orquídeas','Nacre','Mirra','Chuva','Eclipse','Bronze','Jardins','Estrelas','Carmesim','Zênite','Sinos','Ossos','Coral','Prata','Cinzas','Relâmpago','Catedral','Sal','Auroras','Crepúsculo','Lanternas','Albatroz','Titãs','Vidro','Sussurros','Gigantes','Forjas','Dragão','Esporos','Ossário','Meia-Noite','Polar']
const worldCharts=[
 {name:'Atlas do Poente',crown:'✦   T E R R A S   B O R E A I S   ✦',foot:'Mar dos Navegantes',list:()=>rules.provinces.slice(0,36),w:1120,h:1008,k:.16,x:7560,y:4940,cell:148},
 {name:'Terras do Sul',crown:'✦   T E R R A S   D O   S U L   ✦',foot:'Fim do Mundo Conhecido',list:()=>rules.lands,w:1180,h:1440,k:.142,x:7715,y:-355,cell:128}
]
let chartIndex=null
function drawWorldBook(block,travelButton,initial){
 const here=!p.room&&rules.province(p.x,p.y),seen=new Set(p.explored||[])
 const chart=worldCharts[chartIndex??(here?.wild?1:0)],regions=chart.list(),{w:W,h:H,k:K}=chart
 let selected=regions.includes(initial)?initial:here&&regions.includes(here)?here:regions[0],zoom=1
 const book=node(block,'div',null,'worldBook')
 block.insertBefore(book,block.children[1])
 const left=node(book,'div'),tools=node(left,'div',null,'seaTools')
 node(tools,'strong',regions.filter(z=>seen.has(z.i)).length+'/'+regions.length+' áreas · '+regions.filter(z=>p.monuments?.includes(z.i)).length+'/'+regions.length+' marcos')
 const shelf=node(left,'div',null,'seaTools');left.prepend(shelf)
 worldCharts.forEach((a,i)=>{const b=node(shelf,'button',a.name,a===chart?'on':'');b.onclick=()=>{chartIndex=i;book.remove();drawWorldBook(block,travelButton)}})
 for(const R of rules.realms)node(shelf,'button',R.name).onclick=()=>seaMap(true,R)
 const frame=node(left,'div',null,'seaFrame'),paper=node(frame,'canvas')
 paper.width=W;paper.height=H;frame.style.aspectRatio=W+'/'+H
 paper.setAttribute('aria-label','Mapa das províncias. Toque para consultar ou use a lista de destinos.')
 const g=paper.getContext('2d'),info=node(book,'div',null,'seaInfo')
 const world=(x,y)=>[(x+chart.x)*K,(y+chart.y)*K]
 for(const [s,step] of [['−',-.5],['+',.5]]){
  const b=node(tools,'button',s)
  b.setAttribute('aria-label',step>0?'Ampliar mapa':'Reduzir mapa')
  b.onclick=()=>{
   zoom=Math.min(3,Math.max(1,zoom+step));paper.style.width=zoom*100+'%'
   const [x,y]=world(selected.x,selected.y)
   frame.scrollTo(x*paper.clientWidth/W-frame.clientWidth/2,y*paper.clientHeight/H-frame.clientHeight/2)
  }
 }
 const choose=node(tools,'button','Localizar')
 choose.onclick=()=>{selected=here&&regions.includes(here)?here:regions[0];zoom=1;paper.style.width='100%';draw()}
 const search=node(info,'input')
 search.placeholder='Buscar lugar ou criatura'
 search.setAttribute('aria-label',search.placeholder)
 const hits=node(info,'div'),card=node(info,'div')
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 search.oninput=()=>{
  hits.replaceChildren()
  const q=norm(search.value.trim())
  if(!q)return
  const options=rules.provinces.filter(z=>norm([z.name,z.monument.name,rules.biomes[z.biome],...z.species].join(' ')).includes(q))
  if(!options.length)node(hits,'p','Nenhuma região encontrada.')
  for(const z of options){
   const b=node(hits,'button',z.name)
   b.onclick=()=>{
    if(!regions.includes(z)){chartIndex=z.wild?1:0;book.remove();return drawWorldBook(block,travelButton,z)}
    search.value='';hits.replaceChildren();selected=z;zoom=1;paper.style.width='100%';draw()
   }
  }
 }
 function draw(){
  const sea=g.createLinearGradient(0,0,0,H)
  sea.addColorStop(0,'#123541');sea.addColorStop(1,'#061c2d')
  g.fillStyle=sea;g.fillRect(0,0,W,H)
  for(let i=0;i<3000;i++){
   g.fillStyle=i%3?'#86d8d621':'#85e7e732'
   g.fillRect((i*913)%W,(i*577)%H,i%15+3,1)
  }
  g.save()
  g.scale(K,K);g.translate(chart.x,chart.y)
  for(const z of regions){
   g.lineWidth=62;g.strokeStyle='#65babc77';g.stroke(regionShape(z))
  }
  for(const z of regions){
   const gradient=g.createRadialGradient(z.x,z.y,5,z.x,z.y,620)
   gradient.addColorStop(0,z.light);gradient.addColorStop(1,z.base)
   g.fillStyle=gradient;g.fill(regionShape(z))
   g.strokeStyle='#eac88688';g.lineWidth=6;g.stroke(regionShape(z))
  }
  g.setLineDash([16,20])
  for(const z of regions)if([3,5,7,8,11].includes(z.biome)){
   g.save();g.clip(regionShape(z));g.beginPath()
   for(let j=-650;j<=650;j+=14)g.lineTo(z.x+238+Math.sin(j/85+z.i)*68+Math.sin(j/40)*21,z.y+j)
   g.setLineDash([]);g.strokeStyle=z.biome===7?'#ff7b44bb':'#72d5e6aa';g.lineWidth=38;g.stroke();g.restore()
  }
  for(const link of trailLinks)if(regions.includes(link.z)){g.strokeStyle='#ffe6af99';g.lineWidth=8;g.stroke(link.path)}
  mountainChart(g,regions);g.restore()
  g.textAlign='center'
  for(const z of regions){
   const [x,y]=world(z.x,z.y),active=z===selected,b=z.biome
   g.save();g.translate(x,y)
   for(let j=0;j<24;j++){
    const u=Math.sin(j*64+z.i)*60,v=Math.cos(j*38)*54
    g.fillStyle='#ffe7b044';g.fillRect(u,v,3,2)
   }
   if(z.wild){g.imageSmoothingEnabled=false;z.props.forEach((name,i)=>g.drawImage(landScene.prop(z,name,i),[-60,8,-26][i],[-72,-72,-80][i],52,56));if(z.village){g.fillStyle='#ffce7a';g.font='bold 20px Arial';g.fillText('⌂',-38,9)}}
   else for(let i=-2;i<=2;i++){
    const u=i*17,h=18+(2-Math.abs(i))*9
    g.fillStyle='#11223199'
    if([5,10,6,7,11].includes(b)){
     g.beginPath();g.moveTo(u-18,-10);g.lineTo(u,-10-h);g.lineTo(u+18,-10);g.fill()
     g.fillStyle=b===7?'#ff773e':b===6?'#ffcb77':'#e6ffff'
     g.beginPath();g.moveTo(u-7,-h*.64-10);g.lineTo(u,-10-h);g.lineTo(u+7,-h*.64-10);g.lineTo(u,-h*.8-10);g.fill()
    }else if([1,2].includes(b)){
     g.fillRect(u-6,-10-h,13,h);g.fillStyle=z.accent;g.fillRect(u-6,-10-h,13,3)
    }else if([3,8].includes(b)){
     g.strokeStyle=z.accent;g.lineWidth=3;g.beginPath();g.arc(u,-38+Math.abs(i)*4,9,.3,Math.PI-.3);g.stroke()
    }else{
     g.fillRect(u-2,-h-6,5,h)
     g.beginPath();g.arc(u,-h-8,11,0,Math.PI*2);g.fill()
     g.fillStyle=z.accent+'99';g.beginPath();g.arc(u-2,-h-11,8,0,Math.PI*2);g.fill()
    }
   }
   if(!seen.has(z.i)&&!active){g.fillStyle='#10213940';g.fill(regionShapeLocal(z,x,y))}
   if(p.monuments?.includes(z.i)){
    g.fillStyle='#ffe496';g.font='bold 21px Arial';g.fillText('◆',40,9)
   }
   g.fillStyle='#061521';g.strokeStyle=active?'#ffe597':seen.has(z.i)?'#91f2cf':'#c9c5ad'
   g.lineWidth=active?5:2;g.beginPath();g.arc(0,0,active?19:15,0,7);g.fill();g.stroke()
   g.font='bold 18px Arial';g.fillStyle=g.strokeStyle;g.fillText(z===here?'★':z.tier,0,6)
   g.font='bold 20px Georgia';g.lineWidth=5;g.strokeStyle='#101e29'
   g.strokeText(z.short||mapAbbreviations[z.i],0,38,chart.cell)
   g.fillStyle=active?'#ffe183':'#fff8df';g.fillText(z.short||mapAbbreviations[z.i],0,38,chart.cell)
   g.restore()
  }
  g.strokeStyle='#dfbb7980';g.lineWidth=2;g.strokeRect(12,12,W-24,H-24)
  g.font='bold 22px Georgia';g.fillStyle='#efd397';g.fillText(chart.crown,W/2,51)
  g.font='italic 21px Georgia';g.fillText(chart.foot,W/2,H-39)
  g.fillText('↑ N',W-70,51)
  card.replaceChildren()
  const z=selected
  node(card,'small',rules.biomes[z.biome].toUpperCase()+'  ·  GRAU '+z.tier)
  node(card,'h3',z.name)
  node(card,'p',(here===z?'★ Você está aqui':seen.has(z.i)?'✓ Descoberta':'◇ Inexplorada')+' · '+z.x+', '+z.y)
  const go=travelButton('Viajar para '+z.name,z.i)
  card.append(go)
  const m=z.monument,done=p.monuments?.includes(z.i)
  node(card,'p',(done?'✓ ':'◇ ')+m.name+' · '+m.x+', '+m.y+' · '+(done?'Registrado':(10*z.tier)+' ouro'))
  if(here===z){
   const follow=node(card,'button','Caminhar ao marco')
   follow.onclick=()=>{closePanel();Object.assign(cmd,{x:m.x,y:m.y,auto:null})}
  }
  const supply=rules.atlasGathering(z)
  node(card,'p','Coleta · '+rules.gatherNames.flatMap((name,i)=>{
   const count=supply.filter(t=>t===i).length
   return count?[count+' × '+name]:[]
  }).join(' · '))
  node(card,'h4','Bestiário · '+rules.elementNames[z.affinity])
  for(const s of mountainNotes(z))node(card,'p',s)
  if(z.village)node(card,'p','⌂ Vila '+z.village.name+' · descanso e feira no centro da região')
  z.species.forEach((s,i)=>{
   const row=node(card,'div',null,'faunaRow')
   node(row,'small',['Nativa','Patrulha','Ataque em área',z.wild?'Colosso':'Guardião'][i])
   node(row,'div',s+' · '+(p.book?.[s]||0)+' abates')
  })
  if(z.wildlife)node(card,'p',natureText('sul:'+z.i))
  for(const key of z.wildlife||[]){const q=rules.wild.get(key),row=node(card,'div',null,'faunaRow');node(row,'small',rules.wild.ways[q.way].name);node(row,'div',q.name+(rules.wild.seen(p,rules.wild.index(key))?' · avistado':''))}
  node(card,'p','Os números indicam o grau. O contorno verde marca as regiões visitadas.')
 }
 function regionShapeLocal(z,x,y){
  const path=new Path2D()
  path.addPath(regionShape(z),new DOMMatrix([K,0,0,K,chart.x*K-x,chart.y*K-y]))
  return path
 }
 paper.onclick=e=>{
  const rect=paper.getBoundingClientRect()
  const z=rules.province((e.clientX-rect.left)*W/K/rect.width-chart.x,(e.clientY-rect.top)*H/K/rect.height-chart.y)
  if(regions.includes(z)){selected=z;draw()}
 }
 draw()
}
