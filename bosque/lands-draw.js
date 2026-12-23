// Desenho das Terras do Sul durante o jogo: bichos, vilas, clima, impactos e capitais.
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)')
const landTiles=new Map()
function landTile(z){
 if(!landTiles.has(z.i)){
  if(landTiles.size>24)landTiles.delete(landTiles.keys().next().value)
  landTiles.set(z.i,landScene.tile(z))
 }
 return landTiles.get(z.i)
}
// Rio ou poças, só onde o bioma pede.
function landGround(z){
 if(!z.fluid)return
 c.save();c.clip(regionShape(z));c.translate(z.x,z.y);c.beginPath()
 const hot=z.ground==='cinza'||z.ground==='veia'
 for(let i=-650;i<=650;i+=12)c.lineTo((z.i%2?235:-235)+Math.sin(i/85+z.i)*58+Math.sin(i/40)*18,i)
 for(const [width,color] of [[112,landArt.dark(z.base,.4)+'88'],[96,z.accent+'88'],[86,z.fluid],[58,landArt.dark(z.fluid,.25)]]){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 for(let i=-460;i<460;i+=17){c.fillStyle=(hot?'#ffd05a':'#e0fff8')+'99';c.fillRect((z.i%2?230:-230)+Math.sin(i/85+z.i)*58+Math.sin(i/40)*18+24*Math.cos(i),i+(state.now/90)%17,13,2)}
 c.restore()
}
function landProp(x,y,z,k,t){
 if(z.village&&Math.hypot(...inverse(x,y).map((n,i)=>n-(i?z.y:z.x)))<170)return
 const name=z.props[k%z.props.length]
 landScene.paint(landScene.prop(z,name,k),x,y,8)
 if(['lumen','cristal','ametista','runa','braseiro','vulcao','lampiao','estrela','olho','obsidiana'].includes(name))glow(x,y-26,30+4*Math.sin(t/420+k),z.accent+'55')
}
function landBeast(a,x,y,t){
 const z=rules.provinces[a.atlas],hurt=t-a.flash<130,target=a.id===p.target
 const face=p.x*.84-p.y*.54>a.x*.84-a.y*.54?-1:1
 if(a.colossus){
  const n=rules.colossi[a.hourly?.look??z.colossus],{image,foot}=landArt.colossus(n,t+a.x),big=a.hourly?1.2:1
  oval(x,y,62,15,'#08101f77');glow(x,y-50,80+5*Math.sin(t/500),n.colors[2]+(a.h<a.max*.35?'66':'30'))
  c.save();c.translate(x,y);c.scale(face*big,big)
  if(hurt)c.filter='brightness(1.8)'
  landScene.paint(image,0,0,foot);c.restore()
  title(x,y-146,(a.hourly?'⏰ ':'♛ ')+a.label,n.colors[2]);box(x-46,y-141,92,6,ink);box(x-45,y-140,90*a.h/a.max,4,a.h<a.max*.35?'#ff5a4a':n.colors[2])
  return
 }
 const n=z.fauna[a.variant],{image,foot}=landArt.native(n,t+a.x*7)
 oval(x,y,15,5,'#08101f77')
 c.save();c.translate(x,y);c.scale(face,1)
 if(hurt)c.filter='brightness(1.8)'
 landScene.paint(image,0,0,foot);c.restore()
 if(a.h<a.max||target){title(x,y-50,a.label,z.accent);box(x-18,y-47,36,4,ink);box(x-17,y-46,34*a.h/a.max,2,z.accent)}
}

// ---- Clima. Poucas partículas, sempre atrás da interface.
const weather={
 folha:[34,.022,.03,28,(x,y,i,t,f)=>{const s=Math.sin(t/260+i);box(x,y,3+2*Math.abs(s),2,i%2?f:'#d8743a');box(x+1,y+2,2,1,'#7a4a2a')}],
 petala:[42,.018,.024,34,(x,y,i,t,f)=>{box(x,y,3,2,i%3?f:'#fff0f6');box(x+2,y+1,2,2,f)}],
 vagalume:[30,.004,-.006,40,(x,y,i,t,f)=>{c.globalAlpha=.3+.7*Math.max(0,Math.sin(t/480+i*2));glow(x,y,9,f+'cc');box(x,y,2,2,'#fffbd0')}],
 esporo:[40,.005,-.012,26,(x,y,i,t,f)=>{glow(x,y,5,f+'77');oval(x,y,1,1,i%2?f:'#fff')}],
 borboleta:[12,.014,-.004,60,(x,y,i,t,f)=>{const w=2+3*Math.abs(Math.sin(t/110+i)),g=[f,'#ffd05a','#8ac8ff'][i%3];box(x-w,y-2,w,4,g);box(x+1,y-2,w,4,g);box(x,y-2,1,5,ink)}],
 areia:[60,.16,.014,6,(x,y,i,t,f)=>{c.globalAlpha=.35;box(x,y,10+i%14,1,f)}],
 bolha:[26,.003,-.03,18,(x,y,i)=>{const r=2+i%4;c.strokeStyle='#dffcffcc';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,7);c.stroke();box(x-1,y-r+1,2,1,'#fff')}],
 pena:[18,.03,.016,44,(x,y,i,t)=>{const q=Math.sin(t/500+i)*3;for(let j=0;j<7;j++)box(x+j,y+q*j/7,2,2,j%2?'#ffffff':'#dbe6f4')}],
 chuva:[90,-.05,.42,0,(x,y,i)=>{c.globalAlpha=.4;box(x,y,1,8+i%5,'#b8e4f4')}],
 estrela:[34,0,.004,8,(x,y,i,t,f)=>{const a=Math.max(0,Math.sin(t/600+i*1.7));c.globalAlpha=a;box(x-3,y,7,1,f);box(x,y-3,1,7,f);box(x-1,y-1,3,3,'#fff')}],
 poeira:[36,.012,-.005,30,(x,y,i,t,f)=>{c.globalAlpha=.3+.2*Math.sin(t/700+i);box(x,y,2,2,f)}],
 neve:[95,.012,.045,16,(x,y,i)=>{box(x,y,i%4?2:3,i%4?2:3,'#ffffff')}],
 brasa:[44,.01,-.045,20,(x,y,i,t,f)=>{if(i%4===0)glow(x,y,7,'#ff6a2499');box(x,y,2,2,i%2?'#ffb04a':'#ff6a2c')}],
 fumaca:[16,.02,-.022,30,(x,y,i)=>{c.globalAlpha=.13;oval(x,y,13+i%9,6+i%4,'#d8d4cc')}],
 nota:[14,.012,-.02,36,(x,y,i,t,f)=>{oval(x,y,3,2,f);box(x+3,y-9,1,9,f);box(x+3,y-9,4,2,f)}],
 balao:[9,.008,-.018,30,(x,y,i)=>{const g=['#e0483a','#3a8ad0','#f0c03a','#5ab86a'][i%4];oval(x,y,5,6,g);box(x-2,y-4,2,2,'#fff');box(x,y+7,1,8,'#fff8')}],
 confete:[46,.012,.036,24,(x,y,i,t)=>box(x,y,2+2*Math.abs(Math.sin(t/200+i)),2,['#ff6a9a','#6ad0ff','#ffe06a','#8ae08a','#fff'][i%5])],
 tinta:[18,.006,.014,12,(x,y,i)=>{c.globalAlpha=.5;oval(x,y,2+i%3,1+i%2,'#14161e');box(x,y-5,1,5,'#14161e')}]
}
function landSky(w,h,t,z){
 const f=z.accent,kind=z.weather
 c.save()
 if(kind==='nevoa')for(let i=0;i<9;i++){
  const x=((i*211+t*(.006+i%3*.004))%(w+260))-130,y=h*(.12+i*.1)
  const g=c.createRadialGradient(x,y,4,x,y,120);g.addColorStop(0,'#e8f4f03c');g.addColorStop(1,'#e8f4f000')
  c.fillStyle=g;c.save();c.translate(0,y);c.scale(1,.38);c.translate(0,-y);c.fillRect(x-120,y-120,240,240);c.restore()
 }
 if(kind==='aurora'){
  c.globalCompositeOperation='screen'
  for(let i=0;i<w;i+=6){
   const u=i/110+t/4300,y=h*(.2+.06*Math.cos(u)+.08*Math.sin(u*.47)),g=c.createLinearGradient(i,0,i,y+35)
   g.addColorStop(0,'#5945ff05');g.addColorStop(.7,f+'30');g.addColorStop(.88,f+'60');g.addColorStop(1,f+'00')
   c.fillStyle=g;c.fillRect(i,0,6,y+35)
  }
  c.globalCompositeOperation='source-over'
 }
 if(kind==='raio'&&!calmMotion.matches){
  const beat=t%7300,n=Math.floor(t/7300)
  if(beat<260){
   let x=w*(.15+(n*37%70)/100),y=0
   c.globalAlpha=(1-beat/260)*.16;box(0,0,w,h,'#dfe8ff');c.globalAlpha=1-beat/260
   while(y<h*.62){const u=x+((n*13+y*7)%31)-15,v=y+16;c.strokeStyle=f;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();x=u;y=v}
  }
 }
 const key={nevoa:'vagalume',aurora:'neve',raio:'chuva'}[kind]||kind,rule=weather[key]
 if(rule){
  const [count,vx,vy,sway,paint]=rule,total=calmMotion.matches?count/3:count
  for(let i=0;i<total;i++){
   const speed=1+i%4*.25
   const x=(((i*143.7+t*vx*speed+Math.sin(t/900+i)*sway+ox*.3)%(w+40))+w+40)%(w+40)-20
   const y=(((i*91.3+t*vy*speed+oy*.3)%(h+40))+h+40)%(h+40)-20
   c.globalAlpha=.8;paint(x,y,i,t,f)
  }
 }
 c.restore()
}

// ---- Impactos. Cada elemento quebra o chão de um jeito.
function elementBurst(x,y,r,type,f){
 const up=Math.sin(Math.PI*Math.min(1,f*1.15)),fade=Math.max(0,1-f),rx=r*.95,ry=r*.52,hue=rules.elementColors[type]
 c.save();c.globalAlpha=Math.min(1,fade*2)
 glow(x,y-10,r*1.3,hue+'66')
 const spot=(i,n,k=.7)=>[x+Math.cos(i*6.283/n)*rx*k,y+Math.sin(i*6.283/n)*ry*k]
 if(type===1)for(let i=0;i<11;i++){const [u,v]=spot(i,11,.25+i%3*.32),h=(16+i%4*8)*up;for(let j=0;j<h;j+=3)box(u-(1-j/h)*5,v-j,(1-j/h)*10+1,3,j<h*.35?'#fff0a0':j<h*.7?'#ffa034':'#ff5a26')}
 else if(type===2)for(let i=0;i<10;i++){const [u,v]=spot(i,10,.3+i%2*.5),h=(18+i%3*11)*Math.min(1,f*5);for(let j=0;j<h;j+=2){const n=(1-j/h)*5;box(u-n,v-j,n,2,'#e8fcff');box(u,v-j,n+1,2,'#6ac4ec')}}
 else if(type===3)for(let i=0;i<4;i++){if((Math.floor(f*14)+i)%3===0)continue;let [u,v]=spot(i,4,.55),a=u,b=v,n=i*3+Math.floor(f*9);while(b>v-95){const q=u+[9,-7,12,-11,4,-13,8][n++%7];c.strokeStyle=n%2?'#fff':hue;c.lineWidth=2.5;c.beginPath();c.moveTo(a,b);c.lineTo(q,b-13);c.stroke();a=q;b-=13}glow(u,v,15,'#fff8a0')}
 else if(type===4)for(let i=0;i<9;i++){const [u,v]=spot(i,9,.35+i%2*.45),h=(26+i%3*9)*up;for(let j=0;j<h;j+=2)box(u+Math.sin(j/7+f*9+i)*4,v-j,5-4*j/h,3,j>h*.7?hue:'#2c1840')}
 else if(type===5){
  for(let i=0;i<9;i++){
   const [u,v]=spot(i,9,.2+i%3*.33),w=(5-i%3)*(1-f*.6),g=c.createLinearGradient(0,v-120,0,v)
   g.addColorStop(0,'#fff6b000');g.addColorStop(1,'#fff6b0dd');c.fillStyle=g;c.fillRect(u-w,v-120,w*2,120)
   oval(u,v,Math.round(w+3),2,'#fffbd8')
  }
  for(let i=0;i<14;i++){const [u,v]=spot(i,14,.8);box(u,v-f*70-i*3%20,2,5,'#fffbd8')}
 }
 else{for(let i=0;i<13;i++){const [u,v]=spot(i,13,.3+f*.9),h=34*Math.sin(Math.PI*Math.min(1,f*1.3))*(1+i%3*.3);box(u-3,v-h,6-i%3,5,i%2?'#9a8468':'#6a584c');box(u-3,v-h,3,2,'#d0b890')}c.globalAlpha=fade*.45;oval(x,y,rx*(.6+f*.7),ry*(.6+f*.7),'#c8b498')}
 for(let k=0;k<2;k++){c.globalAlpha=fade*.8;c.strokeStyle=k?'#ffffff':hue;c.lineWidth=3-k*2;c.beginPath();c.ellipse(x,y,rx*(.3+f*.8)+k*4,ry*(.3+f*.8)+k*2,0,0,7);c.stroke()}
 c.restore()
}
function landImpacts(t){
 for(const m of state.mobs){
  if(m.impact&&t-m.impact.at<720){const [x,y]=project(m.impact.x,m.impact.y);elementBurst(x,y,m.impact.radius,rules.affinity(m),(t-m.impact.at)/720)}
  // O aviso dos colossos é um círculo de runas que gira e fecha.
  if(m.colossus&&m.blast&&m.h>0){
   const {x,y,radius,at}=m.blast,k=Math.max(0,(at-t)/1900),hue=rules.elementColors[rules.affinity(m)]
   c.save();c.translate(...project(x,y));c.transform(.84,.42,-.54,.65,0,0);c.rotate(t/900%6.2832)
   c.strokeStyle=hue;c.lineWidth=2;for(const r of [radius,radius*.82,radius*k]){c.beginPath();c.arc(0,0,Math.max(1,r),0,7);c.stroke()}
   for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.strokeRect(radius*.86,-4,8,8);c.beginPath();c.moveTo(radius*.2,0);c.lineTo(radius*.78,0);c.stroke()}
   c.restore()
  }
 }
}
// Tremor curto quando um colosso bate perto. Desligado para quem pede menos movimento.
function landQuake(t){
 if(calmMotion.matches)return [0,0]
 let k=0
 for(const m of state.mobs)if(m.colossus&&m.impact&&t-m.impact.at<380)k=Math.max(k,(1-(t-m.impact.at)/380)*Math.max(0,1-Math.hypot(m.x-p.x,m.y-p.y)/420))
 return [Math.round(Math.sin(performance.now()/17)*4*k),Math.round(Math.cos(performance.now()/13)*3*k)]
}
function hitSpark(x,y,type,t,crit){
 if(t>.42)return
 const k=t/.42,hue=rules.elementColors[type]||'#ffe5c5',n=crit?11:7
 c.save();c.globalAlpha=1-k
 for(let i=0;i<n;i++){
  const a=i*6.283/n+.4,r=6+k*(crit?34:22),u=x+Math.cos(a)*r,v=y+Math.sin(a)*r*.7
  if(type===1)box(u,v-k*12,3,4,i%2?'#ffd04a':hue)
  else if(type===2){box(u-1,v-3,2,7,'#fff');box(u-3,v-1,7,2,hue)}
  else if(type===3){box(u,v,2,5,'#fff');box(u+2,v+4,2,5,hue)}
  else if(type===4)oval(u,v,3*(1-k)+1,3*(1-k)+1,i%2?hue:'#2c1840')
  else if(type===5){box(u-3,v,7,1,'#fff');box(u,v-3,1,7,hue)}
  else box(u,v,4-3*k,2,i%2?'#fff':hue)
 }
 c.restore()
}
function deathBurst(x,y,type,t){
 const hue=rules.elementColors[type]||'#ffe5c5'
 for(let i=0;i<8;i++){const a=i*.785+t*2,r=8+t*24;c.globalAlpha=Math.max(0,1-t);glow(x+Math.cos(a)*r,y-14-t*46-i%3*5,6,hue+'aa');box(x+Math.cos(a)*r,y-14-t*46-i%3*5,2,3,'#fff')}
 c.globalAlpha=1
}

// ---- Vilas.
function villageObjects(t=state.now){
 if(p.room||state.war)return []
 const list=[]
 for(const z of rules.lands){
  const v=z.village
  if(!v||Math.hypot(v.x-p.x,v.y-p.y)>900)continue
  const home=landScene.home(v.house)
  v.houses.forEach(([a,b],i)=>list.push({x:v.x+a,y:v.y+b,paint:(x,y)=>{oval(x,y,36,9,'#08101f66');landScene.paint(home,x,y,8);if(Math.sin(state.now/90000)<0)glow(x+12,y-20,22,'#ffc85a88')}}))
  list.push({x:v.x+44,y:v.y+26,paint:(x,y)=>{
   oval(x,y,19,7,ink);oval(x,y-3,16,6,'#8a7a6c');oval(x,y-4,11,4,'#3a2420')
   for(let j=0;j<7;j++){const h=8+7*Math.abs(Math.sin(state.now/170+j*2));box(x-8+j*2.4,y-5-h,3,h,j%2?'#ffc84a':'#ff6a2c')}
   glow(x,y-12,38,'#ff9a3c88')
  }})
  for(const [i,[a,b]] of v.people.entries())list.push({x:v.x+a,y:v.y+b,service:true,paint:(x,y)=>{
   oval(x,y,11,4,'#08101f77');landScene.paint(landScene.person(v.folk,i),x,y-(Math.sin(state.now/520+i*2)>.6?1:0),6,1.25)
   title(x,y-49,[v.host,i===1&&state.nature?.shut&&state.nature.key==='sul:'+v.i?'Feira fechada':'Feira',v.teller][i],i===1?'#9af0d8':gold)
  }})
  // Dois moradores passeiam em volta da fogueira.
  for(let i=0;i<2;i++){
   const k=t/9000+i*Math.PI,x=v.x+82*Math.cos(k),y=v.y+48*Math.sin(k)
   list.push({x,y,service:true,paint:(u,w)=>{oval(u,w,10,4,'#08101f66');landScene.walkPerson(v.folk,i+1,x,y,u,w,t,'village:'+v.i+':'+i,1.1)}})
  }
  list.push({x:v.x+64,y:v.y+112,paint:(x,y)=>{box(x-2,y-24,4,24,'#6a4630');box(x-28,y-34,57,14,ink);box(x-26,y-32,53,10,'#a8784a');title(x,y-38,v.name,'#ffe9b0')}})
 }
 return list
}
function pickVillager(u,v){
 const town=!p.room&&rules.province(p.x,p.y)?.village
 if(!town)return false
 for(const [i,[a,b]] of town.people.entries()){
  const [x,y]=project(town.x+a,town.y+b)
  if(Math.hypot(u-x,v-y+20)>24)continue
  if(rules.villageAt(p)){villageTab=i;panel(24)}
  else{Object.assign(cmd,{x:town.x+a,y:town.y+b+18,auto:null});tell('Aproxime-se para conversar.')}
  return true
 }
 return false
}
let villageTab=0
function villagePanel(){
 const v=rules.villageAt(p)
 popup.replaceChildren()
 const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar vila')
 if(!v){node(popup,'b','Vila');node(popup,'p','Volte à vila para conversar.');return}
 const z=rules.provinces[v.i],n=rules.colossi[z.colossus]
 node(popup,'b',v.name);node(popup,'p',z.name+' · '+rules.biomes[z.biome]+' · '+p.gold+' moedas')
 const tabs=node(popup,'div',null,'villageTabs');[v.host,'Feira',v.teller].forEach((label,i)=>{const b=node(tabs,'button',label,villageTab===i?'on':'');b.onclick=()=>{villageTab=i;villagePanel()}})
 node(popup,'hr')
 const action=(label,detail,button,run,off)=>{const r=node(popup,'div',null,'row'),d=node(r,'div',label);node(d,'small',detail);const b=node(node(r,'div'),'button',button);b.disabled=!!off;b.onclick=run}
 if(villageTab===0){
  node(popup,'p','“'+v.hello+'”')
  action('Descansar à fogueira','Recupera toda a vida e a mana. Exige 8 s sem combate.','Descansar',()=>send('vilaRest'))
  const met=p.villages?.includes(v.i)
  action('Boas-vindas',met?'Você já é de casa.':'Primeira visita · 25 moedas e 40 XP',met?'✓ Recebido':'Apresentar-se',()=>send('vilaGreet'),met)
  action('Voltar a Cedro','Viagem após 8 s sem combate','Viajar',()=>{send('atlas',{i:-1});closePanel()})
 }else if(villageTab===1){
  const shut=state.nature?.shut>state.now;if(shut)node(popup,'p','Sem estoque: o bando faminto comeu tudo. Reabre em '+Math.ceil((state.nature.shut-state.now)/60000)+' min.')
  node(popup,'em','Suprimentos')
  for(const [j,cost] of rules.shop)action(items[j]+' · você tem '+(p.bag[j]||0),cost+' moedas','Comprar',()=>lifeAction('shop',j,1),shut||p.gold<cost)
  node(popup,'em','Produtos de '+z.short)
  for(const r of rules.sundries.filter(r=>r.region===v.i)){const has=p.supplies?.[r.id]||0;action(r.name.split(' · ')[0]+(has?' × '+has:''),r.type+' · '+r.text,rules.fate.price(p,r.price,state.now)+' moedas',()=>lifeAction('supplyBuy',r.id),shut||p.gold<rules.fate.price(p,r.price,state.now)||r.atk&&has)}
 }else{
  node(popup,'p','“'+v.rumor+'”')
  node(popup,'em','Colosso da região');node(popup,'p',n.name+' · afinidade '+rules.elementNames[z.affinity]+' · fraqueza '+rules.elementNames[rules.defenses({atlas:z.i,tier:1}).weak]+' · '+(p.book?.[n.name]||0)+' abates')
  action(z.monument.name,'Marco da região · '+z.monument.x+', '+z.monument.y,'Caminhar',()=>{closePanel();Object.assign(cmd,{x:z.monument.x,y:z.monument.y,auto:null})})
 }
}
let landHere=null
function landArrival(request){
 const z=!p.room&&rules.province(p.x,p.y)
 if(z?.wild&&landHere!==z.i&&!state.note)tell('◇ '+z.name+' · '+rules.biomes[z.biome]+' · Grau '+z.tier+(z.village?' · Vila '+z.village.name:''))
 landHere=z?z.i:null
 if(current===24&&(request.action||!rules.villageAt(p))){const top=popup.scrollTop;villagePanel();popup.scrollTop=top}
}

// ---- As quatro capitais do sul.
const capitalArt={
 forja:{folk:'anao',floor:{ground:'placa',base:'#4a4048',light:'#76666a',accent:'#ffb04a'},abyss:{ground:'cinza',base:'#8a2c18',light:'#d8501e',accent:'#ffd04a'},edge:'#c08a4a',side:'#241a24',light:'#ff9a3c',sky:'brasa'},
 mare:{folk:'marinho',floor:{ground:'duna',base:'#c8a878',light:'#f0d8a8',accent:'#8ff0e6'},abyss:{ground:'agua',base:'#125a78',light:'#2a94a8',accent:'#c0fff8'},edge:'#f4e4c4',side:'#5a4038',light:'#7af0e0',sky:'bolha',lane:{ground:'tabua',base:'#7a5236',light:'#b08458',accent:'#ffe0a0'}},
 copa:{folk:'silvano',floor:{ground:'raiz',base:'#5a4a2c',light:'#8a7444',accent:'#c8f07a'},abyss:{ground:'folhas',base:'#143428',light:'#245c38',accent:'#7ad06a'},edge:'#7ab04c',side:'#2c2018',light:'#c8ff8a',sky:'vagalume',lane:{ground:'tabua',base:'#6a4a2c',light:'#9a7444',accent:'#c8f07a'}},
 ceu:{folk:'aereo',floor:{ground:'laje',base:'#a8b4d8',light:'#dce4f8',accent:'#ffd86a'},abyss:{ground:'nuvem',base:'#5a7cc0',light:'#94b4e4',accent:'#ffffff'},edge:'#ffe9a8',side:'#6a78a8',light:'#fff0b0',sky:'pena',lane:{ground:'estrela',base:'#5a5aa8',light:'#8a8ad8',accent:'#fff0b0'}}
}
function southFloor(cap){
 const f=capitalArt[cap.style],a=document.createElement('canvas');a.width=1600;a.height=1200
 const g=a.getContext('2d'),tile=(z,i)=>g.createPattern(landScene.tile({...z,i}),'repeat')
 g.fillStyle=tile(f.abyss,900+cap.room);g.fillRect(0,0,1600,1200);g.translate(800,600);g.lineCap='round'
 const shape=(grow,pads,lanes)=>{
  if(lanes)for(const [x,y,u,v,w] of cap.lanes){g.lineWidth=(w+grow)*2;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  if(pads)for(const [x,y,w,h] of cap.pads){g.beginPath();if(h==null)g.arc(x,y,w+grow,0,7);else g.roundRect(x-w-grow,y-h-grow,2*(w+grow),2*(h+grow),cap.style==='ceu'?30:6);g.fill()}
 }
 const both=(grow,style)=>{g.strokeStyle=g.fillStyle=style;shape(grow,true,true)}
 // Espessura: a mesma planta deslocada, cada vez mais escura.
 g.save();g.translate(14,18);g.globalAlpha=.35;both(10,'#06081a');g.restore()
 for(let k=11;k>0;k-=2){g.save();g.translate(k*.7,k);both(6,k>6?landArt.dark(f.side,.3):f.side);g.restore()}
 both(6,f.edge);both(3,f.side)
 g.strokeStyle=tile(f.lane||f.floor,910+cap.room);shape(0,false,true)
 g.fillStyle=tile(f.floor,920+cap.room);shape(0,true,false)
 const ring=(x,y,r,color,w)=>{g.beginPath();g.arc(x,y,r,0,7);g.lineWidth=w;g.strokeStyle=color;g.stroke()}
 for(const [x,y] of cap.sites){g.beginPath();g.arc(x,y,34,0,7);g.fillStyle=f.side+'aa';g.fill();ring(x,y,33,f.edge,3);ring(x,y,26,f.light+'aa',2)}
 for(const r of rules.routes.filter(r=>r.from===cap.room)){ring(r.x,r.y,26,f.light,3)}
 // Emblema da praça.
 const R=cap.style==='ceu'?58:cap.style==='forja'?84:92;g.save();g.translate(0,cap.style==='ceu'?20:26)
 g.scale(1,cap.style==='ceu'?.72:.8);ring(0,0,R,f.edge,4);ring(0,0,R-9,f.light+'99',2)
 if(cap.style==='forja'){g.fillStyle=f.edge;for(let i=0;i<12;i++){g.save();g.rotate(i*Math.PI/6);g.fillRect(R-24,-7,18,14);g.restore()}ring(0,0,R-26,f.edge,7);g.fillRect(-26,-10,52,14);g.fillRect(-10,4,20,14);g.fillRect(-20,18,40,9);g.beginPath();g.moveTo(-26,-10);g.lineTo(-44,-4);g.lineTo(-26,2);g.fill()}
 if(cap.style==='mare'){g.strokeStyle=f.light;g.lineWidth=4;for(let k=0;k<3;k++){g.beginPath();for(let i=-60;i<=60;i+=4)g.lineTo(i,-24+k*24+9*Math.sin(i/9));g.stroke()}for(let i=0;i<16;i++){g.fillStyle='#ff9a8a';g.beginPath();g.arc(Math.cos(i*.393)*(R-18),Math.sin(i*.393)*(R-18),4,0,7);g.fill()}}
 if(cap.style==='copa')for(let r=12;r<R-10;r+=9)ring(3,2,r,'#c8a868'+(r%2?'aa':'77'),2)
 if(cap.style==='ceu'){g.fillStyle=f.light;for(let i=0;i<16;i++){g.save();g.rotate(i*Math.PI/8);g.beginPath();g.moveTo(-5,16);g.lineTo(0,i%2?30:46);g.lineTo(5,16);g.fill();g.restore()}g.beginPath();g.arc(0,0,15,0,7);g.fill()}
 g.restore()
 return a
}
const capitalBuildings={
 forja(d,k){const h=[44,56,36][k];d.p([[-31,0],[-26,-h],[26,-h],[31,0]],'#5a4e58');for(let r=0;r<h/9;r++)for(let j=0;j<4;j++)d.b(-26+j*14+r%2*6-2,-8-r*9,12,7,(r+j)%3?'#6c5e68':'#4c424c');d.p([[-32,-h],[-23,-h-15],[23,-h-15],[32,-h]],'#3a3038');d.b(-33,-h-2,67,4,'#c08a4a');d.p([[-9,0],[-9,-17],[0,-25],[9,-17],[9,0]],'#c08a4a');d.p([[-6,0],[-6,-15],[0,-20],[6,-15],[6,0]],'#ff8a2c');d.b(-3,-9,7,9,'#ffd04a');for(const q of [-1,1])d.b(q*18-4,-h+13,9,7,'#ffb04a');d.b([13,-20,15][k],-h-36,10,24,'#4a3e48');d.b([11,-22,13][k],-h-38,14,4,'#c08a4a');for(let j=0;j<4;j++)d.o([18,-15,20][k]+j*3,-h-44-j*6,4+j,4,'#7a7078cc')},
 mare(d,k){if(k===1){d.p([[-35,-15],[-29,-33],[-15,-48],[17,-48],[31,-31],[35,-15]],'#7a4e34');for(let j=0;j<5;j++)d.l(-33+j*2,-18-j*6,33-j*2,-18-j*6,1,'#4a2c20');d.b(-27,-17,55,17,'#c0a078');d.l(0,-47,0,-74,3,'#5a3a2c');d.p([[2,-73],[21,-66],[2,-58]],'#f08a7a')}else{const f=k?['#a0d8d0','#e4fff8']:['#f0b0b8','#ffe4e0'];for(let j=-4;j<=4;j++)d.l(j*4,-3,j*7,-43+Math.abs(j)*4,10,j%2?f[0]:f[1],8);d.b(-26,-8,53,8,f[0]);d.o(0,-53,6,6,'#fdf4ff');d.o(-1,-55,2,2,'#fff')}d.b(-7,-17,15,17,'#2f5a6a');d.o(0,-17,7,6,'#2f5a6a');d.b(3,-9,2,2,'#ffd86a');for(const q of [-1,1])d.o(q*17,-19,5,5,'#2f5a6a'),d.o(q*17,-19,3,3,'#ffe08a')},
 copa(d,k){d.p([[-22,0],[-18,-48],[18,-48],[22,0]],'#7a5a38');for(let j=0;j<6;j++)d.l(-17+j*7,-2,-14+j*6,-46,1,'#4a3420',1,2);for(const q of [-1,1])d.l(q*17,-3,q*33,0,7,'#7a5a38',3);const f=['#4a9a44','#c8803a','#3f9a80'][k];for(let j=0;j<11;j++)d.o(-25+j*5,-50-(5-Math.abs(j-5))*3.4,11,9,j%2?f:landArt.pale(f,.18));for(let j=0;j<8;j++)d.b(-26+j*7,-52-j%3*7,3,2,'#fff2a0');d.o(0,-15,10,14,'#4a3020');d.o(0,-13,7,11,'#ffb84a');d.b(0,-24,1,23,'#4a3020');d.o(-11,-36,4,4,'#ffe08a');d.o(11,-38,4,4,'#ffe08a');for(const q of [-1,1])d.l(q*22,-46,q*25,-29,1,'#c8a868'),d.o(q*25,-26,3,4,'#c8ff8a')},
 ceu(d,k){d.b(-24,-32,49,32,'#eef2ff');for(const x of [-24,-10,7,20])d.b(x,-32,5,32,'#c4d0ee');d.b(-28,-35,57,5,'#e0b850');const f=['#4a6ac0','#a04a8a','#2f9aa0'][k];if(k===2){d.p([[-30,-34],[0,-68],[30,-34]],f);d.l(0,-66,0,-82,2,'#e0b850');for(let j=0;j<4;j++)d.p([[0,-80],[13*Math.cos(j*1.57+.6),-80+13*Math.sin(j*1.57+.6)],[13*Math.cos(j*1.57+1.1),-80+13*Math.sin(j*1.57+1.1)]],'#fff4d0')}else{for(let i=0;i<26;i++){const w=25*Math.sqrt(1-(i/26)**2);d.b(-w,-36-i,2*w,1,f)}d.p([[4,-60],[11,-56],[23,-76],[15,-80]],'#e0b850');for(let j=0;j<5;j++)d.b(-16+j*7,-43-j%2*6,2,2,'#fff4c0');d.o(0,-63,3,3,'#ffe89a')}d.b(-6,-18,13,18,f);d.o(0,-18,6,6,f);d.o(-16,-19,3,6,'#ffe08a');d.o(16,-19,3,6,'#ffe08a')}
}
const capitalHalls={
 forja(d){d.p([[-84,0],[-74,-72],[-50,-98],[50,-98],[74,-72],[84,0]],'#4c424c');for(let r=0;r<8;r++)for(let j=0;j<9;j++)d.b(-76+j*18+r%2*8,-10-r*11,16,9,(r+j)%4?'#5e525e':'#443a44');d.p([[-60,-96],[-38,-128],[38,-128],[60,-96]],'#38303a');d.b(-64,-99,129,6,'#d09a50');for(const q of [-1,1])d.p([[q*13,-88],[q*42,-94],[q*38,-71],[q*17,-70]],'#1c1220'),d.p([[q*17,-85],[q*37,-89],[q*34,-75],[q*20,-74]],'#ffc04a'),d.b(q*28-3,-85,6,10,'#fff0a0');d.p([[-11,-68],[0,-82],[11,-68]],'#6c5e68');d.p([[-45,0],[-45,-44],[-30,-59],[30,-59],[45,-44],[45,0]],'#d09a50');d.p([[-38,0],[-38,-41],[-26,-52],[26,-52],[38,-41],[38,0]],'#7a1e14');for(let j=0;j<9;j++)d.p([[-36+j*8,0],[-32+j*8,-24-(j*7)%17],[-26+j*8,0]],j%2?'#ff8a2c':'#ffd04a');for(let j=0;j<8;j++)d.p([[-36+j*9.4,-52],[-32+j*9.4,-39],[-28+j*9.4,-52]],'#e8dcc4');for(const q of [-1,1]){d.b(q*72-10,-146,20,76,'#4c424c');d.b(q*72-13,-149,26,7,'#d09a50');d.p([[q*72-7,-149],[q*72,-170],[q*72+7,-149]],'#ff8a2c');d.l(q*52,-98,q*70,-124,8,'#d09a50',3,0,-7)}d.b(-11,-152,23,24,'#d09a50');d.b(-6,-147,13,13,'#38303a');d.b(-3,-144,7,7,'#ffc04a')},
 mare(d){d.p([[-70,0],[-60,-15],[-38,-25],[40,-25],[62,-14],[70,0]],'#6a7a8a');d.p([[-29,-22],[-18,-132],[18,-132],[29,-22]],'#fff6ea');for(let j=0;j<4;j++){const y=-34-j*26,w=28-j*2.7;d.p([[-w,y],[w,y-13],[w-1,y-26],[-w+1,y-13]],'#e0645a')}d.b(-25,-137,51,6,'#4a5a70');d.b(-15,-158,31,21,'#ffe89a');for(const x of [-15,-5,5,15])d.b(x-1,-158,2,21,'#4a5a70');d.p([[-23,-157],[0,-181],[23,-157]],'#3a7a9a');d.o(0,-182,4,4,'#ffd86a');for(const q of [-1,1]){for(let j=0;j<6;j++)d.l(q*46,-14,q*(27+j*8),-56+Math.abs(j-2.5)*5,10,j%2?'#f0b0b8':'#ffe4e0',7);landArt.tree(d,q*66,-8,4,12,-1.57+q*.2,6,'#e8607a')}d.b(-10,-46,21,25,'#2f5a6a');d.o(0,-46,10,8,'#2f5a6a');d.o(-1,-78,5,7,'#2f5a6a');d.o(-1,-108,4,6,'#2f5a6a');d.b(4,-33,3,3,'#ffd86a')},
 copa(d){d.p([[-52,0],[-39,-52],[-36,-112],[36,-112],[39,-52],[52,0]],'#7a5836');for(let j=0;j<13;j++)d.l(-45+j*7.5,-3,-32+j*5.4,-110,2,j%3?'#553a22':'#96704a',1,Math.sin(j)*5);for(const q of [-1,1]){d.l(q*41,-9,q*94,0,17,'#7a5836',4,0,-9);d.l(q*28,-102,q*74,-136,17,'#7a5836',8,0,6)}for(let j=0;j<33;j++){const t=j*2.4,r=11+j*2.4;d.o(r*1.12*Math.cos(t),-151+r*.42*Math.sin(t),21-j%5,14-j%4,j%3?'#3f8f44':'#64b454')}for(let j=0;j<18;j++)d.o(-86+j*10,-150+Math.sin(j*1.9)*23,2,2,'#fff0a0');d.o(0,-23,19,25,'#4a3020');d.o(0,-21,15,21,'#d8843a');d.b(0,-43,1,42,'#4a3020');d.o(7,-20,2,2,'#ffe89a');for(const [x,y,r] of [[-23,-62,7],[21,-69,7],[-3,-84,8],[-24,-92,5],[24,-97,5]])d.o(x,y,r+2,r+3,'#4a3020'),d.o(x,y,r,r+1,'#ffc85a'),d.b(x,y-r,1,r*2,'#4a3020');for(const q of [-1,1])for(let j=0;j<3;j++)d.l(q*(50+j*15),-128,q*(50+j*15),-99-j*5,1,'#c8a868'),d.o(q*(50+j*15),-95-j*5,5,6,'#c8ff8a')},
 ceu(d){d.b(-76,-8,153,8,'#c4d0ee');d.b(-68,-15,137,8,'#dfe6fb');d.b(-57,-64,115,50,'#eef2ff');for(let j=0;j<8;j++)d.b(-57+j*15.4,-64,8,50,'#ffffff'),d.b(-51+j*15.4,-64,2,50,'#a8b8e0');d.b(-64,-70,129,7,'#e0b850');for(let i=0;i<52;i++){const w=50*Math.sqrt(1-(i/52)**2);d.b(-w,-71-i,2*w,1,'#3f5cb4')}for(let j=0;j<13;j++)d.b(-38+j*6.5,-80-(j*17)%32,2,2,'#fff4c0');d.p([[9,-112],[23,-104],[52,-150],[36,-159]],'#e0b850');d.p([[33,-157],[54,-146],[57,-152],[37,-163]],'#fff0c0');for(let k=0;k<44;k++){const t=k*.143;d.o(77*Math.cos(t),-92+19*Math.sin(t),3,2,k%2?'#ffe9a8':'#d8a840')}for(const [t,r,f] of [[.5,6,'#ff8a6a'],[2.4,8,'#6ad0f0'],[4.4,5,'#c08af0']])d.o(77*Math.cos(t),-92+19*Math.sin(t),r,r,f);d.b(-10,-42,21,28,'#3f5cb4');d.o(0,-42,10,9,'#3f5cb4');d.b(-1,-46,2,32,'#ffe9a8')}
}
const capitalExtras={
 bigorna(d){d.b(-15,-7,31,7,'#4a424c');d.b(-7,-18,15,12,'#6a6470');d.p([[-26,-24],[16,-24],[16,-17],[-13,-17]],'#8a8a98');d.l(4,-25,19,-42,3,'#8a5c3c');d.b(12,-48,14,9,'#a0a4b0')},
 rede(d){for(const q of [-1,1])d.l(q*23,0,q*20,-39,4,'#7a5236');for(let j=0;j<7;j++)d.l(-20+j*7,-36,-20+j*7,-8+Math.abs(j-3)*3,1,'#e8dcc0'),d.l(-20,-34+j*4,20,-34+j*4,1,'#e8dcc0',1,0,6);for(const [x,y] of [[-8,-19],[7,-24]])d.o(x,y,5,3,'#7ac0e0'),d.p([[x+4,y],[x+9,y-4],[x+9,y+4]],'#7ac0e0')},
 orbe(d){d.b(-9,-5,19,5,'#c4d0ee');d.p([[-5,-5],[-3,-21],[3,-21],[5,-5]],'#e0b850');d.o(0,-31,11,11,'#6ab0f0');d.o(-3,-34,4,3,'#fff');for(let k=0;k<20;k++)d.b(15*Math.cos(k*.314)-1,-31+5*Math.sin(k*.314)-1,3,2,'#ffe9a8')},
 cata(d){d.l(0,0,0,-55,4,'#e8ecfa');for(let k=0;k<4;k++){const t=k*1.571+.5;d.p([[0,-57],[27*Math.cos(t),-57+27*Math.sin(t)],[25*Math.cos(t+.5),-57+25*Math.sin(t+.5)]],k%2?'#ff9a6a':'#fff4d0')}d.o(0,-57,4,4,'#e0b850')}
}
const capitalCache=new Map()
function capitalPiece(key,make,w,h){
 if(!capitalCache.has(key)){const d=landArt.brush(w,h,10);make(d);capitalCache.set(key,landArt.finish(d,w>150?3:2))}
 return capitalCache.get(key)
}
function southCapital(cap,npcTime=state.now){
 const f=capitalArt[cap.style],list=[],t=state.now
 const prop=(x,y,paint,service)=>list.push({x,y,paint,service})
 const piece=(image,shadow)=>(x,y)=>{oval(x,y,shadow,Math.round(shadow*.24),'#08101f66');landScene.paint(image,x,y,10)}
 prop(...cap.hall,(x,y)=>{
  piece(capitalPiece('h'+cap.style,capitalHalls[cap.style],232,214),70)(x,y)
  if(cap.style==='mare'){const a=t/1400;c.save();c.globalAlpha=.24;c.fillStyle='#fff2a0';c.beginPath();c.moveTo(x,y-148);c.lineTo(x+240*Math.cos(a),y-148+90*Math.sin(a)-22);c.lineTo(x+240*Math.cos(a),y-148+90*Math.sin(a)+22);c.fill();c.restore()}
  if(cap.style==='forja')glow(x,y-22,70+6*Math.sin(t/140),'#ff7a2c66')
 })
 cap.houses.forEach(([x,y],i)=>prop(x,y,(u,v)=>{piece(capitalPiece(cap.style+i%3,d=>capitalBuildings[cap.style](d,i%3),104,116),33)(u,v);glow(u,v-14,20,f.light+'44')}))
 cap.extras.forEach(([x,y,name],i)=>prop(x,y,(u,v)=>{
  if(capitalExtras[name])piece(capitalPiece('e'+name,capitalExtras[name],84,96),14)(u,v)
  else{oval(u,v,14,4,'#08101f66');landScene.paint(landScene.prop({...f.floor,i:930+cap.room},name,i),u,v,8,.8)}
 }))
 cap.sites.forEach(([x,y],i)=>prop(x,y,(u,v)=>{
  oval(u,v,13,5,'#08101f88');landScene.paint(landScene.person(f.folk,i),u,v,6,1.45)
  title(u,v-56,(p.citySeals?.[p.room]?.includes(i+1)?'✓ ':'◇ ')+services[i+1],f.edge)
 },i+1))
 // Lanternas nas passarelas e moradores andando por elas.
 cap.lanes.forEach(([x,y,u,v,w],i)=>{
  const len=Math.hypot(u-x,v-y)
  if(len>120)for(const k of [.34,.68]){const q=i%2?1:-1;prop(x+(u-x)*k-(v-y)/len*(w-2)*q,y+(v-y)*k+(u-x)/len*(w-2)*q,(a,b)=>{box(a-1,b-20,3,20,f.side);box(a-4,b-27,8,8,ink);box(a-2,b-25,5,5,f.light);glow(a,b-22,17,f.light+'99')})}
  if(i%2||len<90)return
  const key='south:'+cap.room+':'+i
  if(!capitalStreets.has(key))capitalStreets.set(key,walkMotion.street(cap.open,x+(u-x)*.08,y+(v-y)*.08,x+(u-x)*.92,y+(v-y)*.92))
  const route=capitalStreets.get(key);if(!route)return
  const {x:wx,y:wy}=walkMotion.stroll(route,npcTime,cap.room*79+i*211,14+i%3*2)
  prop(wx,wy,(a,b)=>{oval(a,b,10,4,'#08101f66');landScene.walkPerson(f.folk,i>>1,wx,wy,a,b,npcTime,key,1.15)},true)
 })
 return list
}
// Movimento do vazio em volta da cidade: bolhas de lava, ondas, folhas ou nuvens.
function southAbyss(cap){
 const t=state.now
 for(let i=0;i<34;i++){
  const x=(i*263)%1400-700,y=(i*397)%1040-520
  if(Math.abs(x-p.x)>430||Math.abs(y-p.y)>430||cap.open(x,y)||cap.open(x-14,y-18)||cap.open(x+14,y+18))continue
  const [u,v]=project(x,y),k=((t/1700+i*.37)%1)
  if(cap.style==='forja'){c.globalAlpha=1-k;oval(u,v,3+k*11,2+k*5,'#ffd04a');oval(u,v,2+k*8,1+k*3,'#d8501e');c.globalAlpha=1}
  if(cap.style==='mare'){c.globalAlpha=.6*Math.sin(k*3.14);box(u-9,v,18,1,'#e0fffb');box(u-5,v+3,12,1,'#e0fffb');c.globalAlpha=1}
  if(cap.style==='copa'){oval(u,v,15,7,'#1c4a2c');oval(u-3,v-3,10,5,'#2f7040')}
  if(cap.style==='ceu'){c.globalAlpha=.5;const w=u+((t/60+i*31)%60)-30;oval(w,v,25,8,'#ffffff');oval(w+13,v-5,16,7,'#ffffff');c.globalAlpha=1}
 }
}
function southAir(w,h){
 const cap=rules.capital(p.room)
 if(cap?.style)landSky(w,h,state.now,{accent:capitalArt[cap.style].light,weather:capitalArt[cap.style].sky})
}
