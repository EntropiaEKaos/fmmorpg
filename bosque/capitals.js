// Static streets are cached. Buildings, inhabitants and lights follow scene depth.
for(const cap of rules.capitals)rooms[cap.room]=cap.name
const cityTiles=new Map()
const capitalPalette=room=>room===17?
 {stone:'#f3ce91',shade:'#ae6950',roof:'#a53927',tile:'#ed7642',edge:'#ffe3a3',light:'#ffcd5f',dark:'#48273a',water:'#227e94'}:
 {stone:'#aba4df',shade:'#554e91',roof:'#1f4883',tile:'#4298b4',edge:'#9ff2ed',light:'#78edff',dark:'#191b42',water:'#142e58'}
function cityFloor(room){
 if(cityTiles.has(room))return cityTiles.get(room)
 if(rules.capital(room).style){cityTiles.set(room,southFloor(rules.capital(room)));return cityTiles.get(room)}
 const a=document.createElement('canvas'),moon=room===18,f=capitalPalette(room)
 a.width=1600;a.height=1200
 const g=a.getContext('2d')
 let seed=room*271
 const rand=n=>Math.floor(n*(seed=seed*16807%2147483647)/2147483647)
 g.translate(800,600)
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function circle(x,y,r,color,width){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2)
  if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}
 }
 rect(-800,-600,1600,1200,f.water)
 for(let i=0;i<7000;i++)rect(rand(1600)-800,rand(1200)-600,rand(18)+3,2,'#87e5eb44')
 rect(-645,-465,1290,930,f.dark);rect(-635,-455,1270,910,f.stone)
 for(let y=-450;y<450;y+=12)for(let x=-630;x<630;x+=21){
  rect(x,y,20,11,moon?['#344478','#424b79','#3a456b'][rand(3)]:['#aa7758','#b88362','#c48f69'][rand(3)])
 }
 for(const s of [-1,1]){
  if(moon){
   for(const d of [-1,1]){
    const x=s*215,y=d*206
    circle(x,y,145,f.dark);circle(x,y,138,f.tile);circle(x,y,132,f.water)
    for(let j=0;j<220;j++){
     const angle=j*2.4,r=rand(116),u=x+r*Math.cos(angle),v=y+r*Math.sin(angle)
     if(j%7)rect(u,v,rand(10)+2,1,'#63eaff77')
     else{circle(u,v,5,'#39868c');circle(u-1,v-2,2,'#ffd4fb')}
    }
   }
   continue
  }
  const x=s*245
  rect(x-44,-455,88,910,f.dark);rect(x-40,-455,80,910,f.edge);rect(x-36,-456,72,912,f.water)
  for(let i=0;i<470;i++)rect(x+rand(56)-33,rand(890)-445,rand(14)+3,2,'#bff4fa55')
  for(const y of [-315,-150,0,150,315]){
   rect(x-50,y-32,100,64,f.dark)
   for(let j=-47;j<49;j+=8)rect(x+j,y-28,7,56,moon?f.tile:'#cf8957')
  }
 }
 function avenue(x,y,u,v){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
  for(const [w,col] of [[42,f.dark],[38,f.edge],[34,moon?'#566298':'#d59a64'],[4,'#fff0b852']]){
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
  }
 }
 const cap=rules.capital(room)
 for(const [x,y] of [...cap.sites,...rules.routes.filter(r=>r.from===room).map(r=>[r.x,r.y])]){

  circle(x,y,50,f.shade);circle(x,y,45,f.dark);circle(x,y,40,f.tile);circle(x,y,35,f.edge,2)
 }
 for(const road of cap.avenues)avenue(...road)
 circle(0,0,123,f.dark);circle(0,0,119,f.edge);circle(0,0,116,moon?'#3b4979':'#994534')
 if(moon){
  circle(0,0,108,'#21234c')
  for(let j=0;j<48;j++){
   const a=j*Math.PI/24
   circle(Math.cos(a)*101,Math.sin(a)*101,j%6?1.6:5,f.light)
  }
  circle(0,0,90,f.tile,2)
  circle(0,0,79,f.edge);circle(24,-17,71,'#21234c')
  for(let j=0;j<5;j++){
   const u=j*17-12,v=Math.sin(j*1.7)*26-12
   rect(u-1,v-6,2,12,f.light);rect(u-5,v-1,10,2,f.light)
  }
  cityTiles.set(room,a)
  return a
 }
 for(let i=0;i<32;i++){
  g.save();g.rotate(i*Math.PI/16)
  g.beginPath();g.moveTo(-11,60);g.lineTo(0,i%2?90:110);g.lineTo(11,60)
  g.fillStyle=i%2?f.shade:f.edge;g.fill()
  g.restore()
 }
 circle(0,0,71,f.dark);circle(0,0,66,f.edge);circle(0,0,62,moon?'#214470':'#bd703f')
 for(let i=0;i<18;i++)circle(Math.cos(i*.349)*52,Math.sin(i*.349)*52,2,f.edge)
 cityTiles.set(room,a)
 return a
}
function cityBuilding(x,y,moon,f,grand,idx){
 const w=grand?56:36,h=grand?85:48+idx%3*8
 oval(x,y,Math.round(w*1.35),13,'#10122688')
 function tower(u,v,width,height){
  box(u-width-2,v-height-2,2*width+4,height+3,f.dark)
  box(u-width,v-height,2*width,height-2,f.stone)
  box(u+width*.28,v-height,width*.72,height-2,f.shade)
  for(let j=0;j<height-4;j+=10)box(u-width,v-j-5,width*2,2,'#2f273f33')
  for(const s of [-1,1]){
   box(u+s*(width-4)-2,v-height,4,height,f.edge)
   for(let j=height-10;j>17;j-=25){
    const a=u+s*width*.52
    box(a-5,v-j,10,15,f.dark);oval(a,v-j,5,4,f.dark)
    box(a-3,v-j,6,12,f.light);box(a,v-j,1,12,f.dark);box(a-3,v-j+4,6,1,f.dark)
    glow(a,v-j+4,11,f.light+'65')
   }
  }
  oval(u,v-16,8,8,f.dark);box(u-8,v-16,16,16,f.dark)
  for(let i=-5;i<6;i+=3)box(u+i,v-17,2,17,f.shade)
  const top=v-height,roof=moon?width+9:width+14
  for(let k=0;k<roof;k+=2){
   const r=Math.ceil((width+6)*(moon?Math.sqrt(1-(k/roof)**2):1-k/roof))
   box(u-r,top-k,2*r,3,k%8?f.roof:f.dark)
   box(u-r+1,top-k,r,2,k%8?f.tile:f.roof)
   box(u-r,top-k,2,2,f.edge)
  }
  box(u-width-6,top,2*width+12,4,f.edge)
  box(u-1,top-roof-20,3,24,f.edge)
  if(moon){
   glow(u,top-roof-15,16,'#53fafa99')
   oval(u,top-roof-16,6,6,f.light);oval(u+3,top-roof-18,5,5,f.dark)
  }else for(let i=0;i<21;i++)box(u+i,top-roof-21+Math.sin(i/5+state.now/370)*2,1,12-i*.2,i<3?gold:'#d53e39')
 }
 if(grand)for(const s of [-1,1])tower(x+s*53,y-9,20,113)
 tower(x,y,w,h)
 if(grand){
  glow(x,y-42,22,f.light+'88')
  oval(x,y-40,13,13,f.dark);oval(x,y-40,10,10,f.edge);oval(x,y-40,7,7,f.roof)
  box(x-1,y-47,2,8,'white');box(x,y-41,5,2,'white')
 }
}
function cityGarden(x,y,moon,f,i){
 oval(x,y,23,8,'#14203480');box(x-4,y-37,9,37,f.dark)
 for(let j=0;j<7;j++){
  const u=x+Math.sin(j*3.7)*13,v=y-26-j*4
  oval(u,v,15,13,moon?'#473271':'#386144')
  oval(u-3,v-4,13,10,moon?'#9065c7':'#659354')
  for(let k=0;k<4;k++)box(u+(i+7*k)%20-11,v-6+k*2,4,3,moon?'#ffb6ef':'#ffb253')
 }
}
const capitalPedestrians=walkMotion.local()
const capitalStreets=new Map()
function capitalObjects(t=state.now){
 const cap=rules.capital(p.room)
 if(cap.style)return southCapital(cap,t)
 const moon=p.room===18,f=capitalPalette(p.room),list=[]
 const prop=(x,y,paint,service)=>list.push({x,y,paint,service})
 prop(-85,-105,(x,y)=>cityBuilding(x,y,moon,f,true,0))
 for(const s of [-1,1]){
  prop(s*153,0,(x,y)=>{
   if(moon){
    oval(x,y,33,12,f.dark);oval(x,y-5,28,10,f.tile);oval(x,y-7,22,8,f.water)
    const h=y-46+5*Math.sin(state.now/550)
    glow(x,h,48,'#97fff876')
    for(let i=-26;i<=26;i++){
     const w=(26-Math.abs(i))*.58
     box(x-w,h+i,w,1,'#74bedc');box(x,h+i,w,1,'#aafcff')
     box(x+w*.55,h+i,2,1,'white')
    }
    for(let i=0;i<8;i++)box(x+Math.cos(i+state.now/950)*24,h+Math.sin(i+state.now/950)*9,3,3,'#f8f2ff')
    return
   }
   oval(x,y,30,12,f.dark);oval(x,y-5,28,10,f.stone);oval(x,y-7,24,8,f.water)
   for(let j=0;j<32;j++){
    const a=state.now/250+j
    box(x+Math.cos(a)*j*.57,y-12-36*Math.sin(j/11),2,3,'#aafffc')
   }
   glow(x,y-28,21,f.light+'70')
  })
 }
 if(!moon)for(const d of [-1,1])for(const j of [-1,1]){
  prop(169*d,106*j,(x,y)=>bazaar(x,y,d*j>0?'#c43a33':'#287a80'))
 }
 for(const [i,[x,y]] of cap.sites.entries()){
  if(i===1)for(const d of [-1,1])prop(x+d*85,y,(u,v)=>bazaar(u,v,moon?'#6c4e9e':'#bd4330'))
  if(i===3)prop(x+75,y-25,(u,v)=>{
   for(let j=0;j<4;j++)box(u-31+j*20,v-17,5,20,f.shade)
   box(u-31,v-12,65,4,f.edge)
   for(let k=0;k<2;k++){
    const a=u-20+k*30
    oval(a,v-13,14,8,'#8e5840');box(a-11,v-12,3,13,ink);box(a+6,v-12,3,13,ink)
    box(a+6,v-27,8,16,'#8e5840');box(a+8,v-28,12,7,'#d49364');box(a+10,v-27,2,2,ink)
   }
  })
  prop(x-67,y-62,(u,v)=>cityBuilding(u,v,moon,f,false,i))
  prop(x+66,y+68,(u,v)=>cityGarden(u,v,moon,f,i))
  prop(x,y,(u,v)=>{
   oval(u,v,14,5,'#111b35aa')
   sprite({job:[10,3,11,2,0,8][i],color:(i+cap.room)%12,hair:i%5,skin:i%4,race:moon?1:0},u,v,1.55)
   title(u,v-51,(p.citySeals?.[p.room]?.includes(i+1)?'✓ ':'◇ ')+services[i+1],f.edge)
  },i+1)
 }
 for(const [x,y,i] of cap.houses)prop(x,y,(u,v)=>cityBuilding(u,v,moon,f,false,i))
 for(let i=0;i<24;i++){
  const x=(i%2?1:-1)*(i%4<2?310:540),y=-360+Math.floor(i/4)*139
  if(cap.sites.every(([a,b])=>Math.hypot(a-x,b-y)>90))prop(x,y,(u,v)=>cityGarden(u,v,moon,f,i))
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  prop(135*Math.cos(a),135*Math.sin(a),(x,y)=>{
   box(x-2,y-25,4,25,f.dark);box(x-6,y-31,12,10,f.edge);box(x-7,y-34,14,4,f.dark)
   glow(x,y-26,22,f.light+'ac')
  })
 }
 for(let i=0;i<6;i++){
  const [x,y]=cap.sites[i],key=cap.room+':'+i
  if(!capitalStreets.has(key)){
   const low=!moon&&x!==0?.52:.24,high=!moon&&x!==0?.72:.72
   capitalStreets.set(key,walkMotion.street(cap.open,x*low,y*low,x*high,y*high))
  }
  const route=capitalStreets.get(key);if(!route)continue
  const at=walkMotion.stroll(route,t,i*233+cap.room,16+i%3*2)
  const pose=capitalPedestrians.get(key,at.x,at.y,t)
  prop(pose.x,pose.y,(u,v)=>{oval(u,v,11,4,'#08101f66');sprite({job:(i*3+cap.room)%12,color:i,hair:i%5,skin:i%4,race:i%2},u,v,1.2,false,pose)},true)
 }
 return list
}
function walkDistrict(i){
 const [x,y]=rules.capital(p.room).sites[i-1]
 closePanel();Object.assign(cmd,{x,y,auto:null})
 tell('Ao chegar, toque no representante de '+services[i]+'.')
}
function cityMini(ctx,w,h,x,y,z){
 ctx.drawImage(cityFloor(p.room),800+x-w*z/2,600+y-h*z/2,w*z,h*z,0,0,w,h)
 for(const [u,v] of rules.capital(p.room).sites){
  ctx.fillStyle='#fff397';ctx.fillRect(w/2+(u-x)/z-3,h/2+(v-y)/z-3,6,6)
 }
}
function capitalMap(){
 const back=node(popup,'button','← Mapa-múndi');back.onclick=worldMap
 const cap=rules.capital(p.room),stamps=p.citySeals?.[p.room]||[]
 node(popup,'p',cap.name+' · '+stamps.length+'/6 selos. Visite os seis representantes e carimbe o passaporte para ganhar 80 moedas e 100 XP.')
 const chart=node(popup,'canvas')
 chart.width=640;chart.height=460;chart.style.cssText='display:block;width:min(100%,580px);height:auto;margin:auto;cursor:pointer'
 const g=chart.getContext('2d')
 g.drawImage(cityFloor(p.room),160,140,1280,920,0,0,640,460)
 g.textAlign='center';g.font='bold 15px Arial'
 const label=(x,y,name,color)=>{
  g.lineWidth=4;g.strokeStyle=ink;g.strokeText(name,x,y);g.fillStyle=color;g.fillText(name,x,y)
 }
 label(320,216,cap.square,'white')
 label(320+p.x/2,236+p.y/2,'◆','#5affff')
 cap.sites.forEach(([x,y],i)=>{
  const done=stamps.includes(i+1)
  label(320+x/2,236+y/2,(done?'✓ ':'')+services[i+1],done?'#95ffca':gold)
  const b=node(popup,'button',(done?'✓ ':'')+cap.districts[i]+' · '+services[i+1])
  b.onclick=()=>{
   if(Math.hypot(p.x-x,p.y-y)>42)return walkDistrict(i+1)
   panel(8);city(i+1)
  }
 })
 chart.onclick=e=>{
  const r=chart.getBoundingClientRect(),x=1280*(e.clientX-r.left)/r.width-640,y=920*(e.clientY-r.top)/r.height-460
  const i=cap.sites.findIndex(([a,b])=>Math.hypot(a-x,b-y)<110)
  if(i>=0)walkDistrict(i+1)
  else{closePanel();Object.assign(cmd,{x,y,auto:null})}
 }
 node(popup,'h3','Portões e embarques')
 for(const r of rules.routes.filter(r=>r.from===p.room)){
  label(320+r.x/2,234+r.y/2,r.kind==='boat'?'⚓':'⚑',gold)
  const b=node(popup,'button',rooms[r.to]+(r.to===0?' · '+rules.province(r.u,r.v).name:''))
  b.onclick=()=>{closePanel();approach(r)}
 }
}
function bazaar(x,y,color){
 oval(x,y,39,10,'#1b1b2688')
 box(x-30,y-32,61,32,ink)
 box(x-28,y-13,57,12,'#995537')
 for(let i=0;i<7;i++){
  const u=x-35+i*10,tint=i%2?'#fff0be':color
  box(u,y-48,10,22,tint);oval(u+5,y-26,5,4,tint)
  if(i)oval(u,y-15,4,4,['#f5744a','#ffd553','#78c46e'][i%3])
 }
 box(x-34,y-48,69,3,gold);box(x-29,y-11,58,2,'#ffd394')
}
