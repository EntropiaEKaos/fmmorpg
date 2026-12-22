// Império de Jade durante o jogo: terra, rio, Muralha, cidade viva, torre e céu do dragão.
{const S=rules.jade;rooms[S.room]=S.name;S.ships.forEach((s,i)=>{rooms[S.deck+i*2]=rooms[S.deck+i*2+1]=s.name});for(const z of S.islands)z.art={...z,i:300+z.i}}
const jadeGrass={ground:'grama',base:'#4a7248',light:'#7ca060',accent:'#d8f0a0',props:[]},jadeRoad={ground:'laje',base:'#8a8272',light:'#b0a690',accent:'#ffe0a0',props:[]},jadeWood={ground:'tabua',base:'#8a4a34',light:'#b87050',accent:'#ffd86a',props:[]}
const jadeFloors=[{ground:'placa',base:'#5a4438',light:'#8a6a50',accent:'#ffc08a'},{ground:'laje',base:'#2a4a58',light:'#4a7a88',accent:'#c8f0ff'},{ground:'tabua',base:'#8a6a48',light:'#b89468',accent:'#ffe0a0'},{ground:'petala',base:'#6a2c40',light:'#94485a',accent:'#ffb8d8'},{ground:'nuvem',base:'#6a90b8',light:'#a8cce8',accent:'#ffffff'}].map(z=>({...z,props:[]}))
const jadeEvent=()=>{const e=state.isle?.event;return e&&!e.done?e.kind:null}
const jadeFestive=t=>jadeEvent()==='festival'||seaNight(t)>.25
const linePath=pts=>{const q=new Path2D();pts.forEach(([x,y])=>q.lineTo(x,y));return q}
const jadeWays=[[[47,1170],[20,980],[0,800],[0,560],[0,330],[0,70],[-60,-120],[-330,-330]],[[0,880],[-330,850],[-680,790],[-690,540],[-640,290],[-700,20],[-1010,-320]],[[20,880],[340,850],[690,760],[640,490],[690,230],[700,-25],[880,-200],[960,-480]],[[0,330],[330,300],[690,230],[950,300],[1180,330]],[[-640,290],[-900,300],[-1080,340]],[[-60,-120],[140,-240],[330,-400]]]
const jadePaths=jadeWays.map(linePath)
let jadeRiver=null
function jadeFloor(t){
 const S=rules.jade,R=jadeRiver??={line:linePath(S.river),wall:linePath(S.wall)}
 c.fillStyle=seaPattern(seaWater,1200);c.fillRect(p.x-760,p.y-700,1520,1400);seaWaves(t,'#c8fbff',50)
 const tide=Math.sin(t/2600);c.lineJoin=c.lineCap='round'
 c.fillStyle='#3ab0b83c';c.fill(islePath(S.coast,1.045));c.fillStyle='#62d0cc4c';c.fill(islePath(S.coast,1.02))
 c.strokeStyle='#f0fffccc';c.lineWidth=7+3*tide;c.stroke(islePath(S.coast,1));c.fillStyle=seaPattern(seaSand,1201);c.fill(islePath(S.coast,.995));c.fillStyle=seaPattern(jadeGrass,1300);c.fill(islePath(S.coast,.965))
 c.save();c.clip(islePath(S.coast,.965))
 const near=S.islands.filter(z=>Math.abs(z.x-p.x)<z.rx+720&&Math.abs(z.y-p.y)<z.ry+680)
 // Cada região é uma mancha de borda macia sobre a mesma terra.
 for(const z of near){c.fillStyle=seaPattern(z,1310+z.i);c.globalAlpha=.4;c.fill(islePath(z,1.09));c.globalAlpha=.65;c.fill(islePath(z,1.03));c.globalAlpha=1;c.fill(islePath(z,.97))}
 c.strokeStyle='#4a3a2433';c.lineWidth=36;for(const q of jadePaths)c.stroke(q);c.strokeStyle=seaPattern(jadeRoad,1330);c.lineWidth=28;for(const q of jadePaths)c.stroke(q)
 // Rio e lago, com correnteza.
 const flow=(w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.stroke(R.line)},pool=(k,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(S.lake.x,S.lake.y,S.lake.rx*k,S.lake.ry*k,0,0,7);c.fill()}
 flow(S.RIVER*2+14,'#5a4a3488');pool(1.08,'#5a4a3488');flow(S.RIVER*2+4,'#c8f0e0aa');pool(1.03,'#c8f0e0aa');const water=seaPattern({...seaWater,base:'#2a6a7a',light:'#4a9aa4'},1331);flow(S.RIVER*2-2,water);pool(1,water)
 c.strokeStyle='#e8fffa77';c.lineWidth=2;c.setLineDash([22,46]);c.lineCap='butt';for(let i=0;i<3;i++){c.lineDashOffset=-((t*.03+i*23)%68);c.save();c.translate(0,-15+i*15);c.stroke(R.line);c.restore()}c.setLineDash([]);c.lineCap='round'
 if(near.includes(S.islands[1])||near.includes(S.islands[7])||near.includes(S.islands[3]))for(let i=0;i<18;i++){const a=i*2.4,x=S.lake.x+S.lake.rx*.75*Math.cos(a)*(i%3+1)/3,y=S.lake.y+S.lake.ry*.75*Math.sin(a)*(i%3+1)/3;c.fillStyle='#5aa06a';c.beginPath();c.arc(x,y,8,.5,6);c.fill();if(i%4===0){c.fillStyle='#ffc0dc';c.beginPath();c.arc(x,y,4,0,7);c.fill()}}
 for(const b of S.bridges){const [x,y,u,v,w]=b.line;c.lineCap='butt';c.strokeStyle='#3a1c1888';c.lineWidth=w*2+16;c.beginPath();c.moveTo(x+5,y+7);c.lineTo(u+5,v+7);c.stroke();c.strokeStyle='#c8402c';c.lineWidth=w*2+8;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.strokeStyle=seaPattern(jadeWood,1332);c.lineWidth=w*2-2;c.stroke();c.lineCap='round'}
 c.strokeStyle='#2a262055';c.lineWidth=S.WALL*2+18;c.stroke(R.wall);c.strokeStyle='#6a655a';c.lineWidth=S.WALL*2+4;c.stroke(R.wall)
 for(const g of S.portals){c.lineCap='butt';const [x,y,u,v,w]=g.line;c.strokeStyle=seaPattern(jadeRoad,1330);c.lineWidth=w*2;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.lineCap='round'}
 if(near.includes(S.islands[0])){c.fillStyle=seaPattern(jadeRoad,1330);c.beginPath();c.arc(0,850,86,0,7);c.fill();c.strokeStyle='#c8402c88';c.lineWidth=4;for(const r of [80,54]){c.beginPath();c.arc(0,850,r,0,7);c.stroke()}}
 c.restore()
 {const [x,y,,v,w]=S.pier;c.fillStyle='#0a263466';c.fillRect(x-w+7,y+9,w*2,v-y+22);c.fillStyle='#4a2018';c.fillRect(x-w-3,y,w*2+6,v-y+20);c.fillStyle=seaPattern(jadeWood,1332);c.fillRect(x-w,y,w*2,v-y+17)}
}
// ---- Vida: animais, gente, barcas, pipas e o dragão que atravessa o céu.
const jadeWind=t=>Math.sin(t/900)*.025
function jadeLife(t,far){
 const S=rules.jade,list=[],night=seaNight(t),bird=(x,y,h,paint)=>list.push({x,y,service:true,paint:(u,v)=>paint(u,v-h,u,v)})
 // Garças de papel de verdade: grous cruzam o céu em V.
 const X=Math.round(p.x/520),Y=Math.round(p.y/520)
 for(let i=X-1;i<=X+1;i++)for(let j=Y-1;j<=Y+1;j++){
  const seed=Math.abs(Math.sin(i*91.7+j*213.1)*31547.3)%1,cx=i*520,cy=j*520,k=(t/9000+seed*7)%4-1
  if(seed<.6)for(let n=0;n<5;n++){const q=Math.abs(n-2);bird(cx-300+k*380-q*26,cy+(n-2)*34,118,(u,v,a,b)=>{c.globalAlpha=.18;oval(a,b,8,2,'#04141c');c.globalAlpha=1;const f=Math.round(Math.sin(t/190+n)*6);for(const s of [-1,1])for(let m=0;m<10;m++)box(u+s*m,v-Math.round(f*m/9),2,2,m>7?'#2a2a34':'#fff');box(u-3,v,9,3,'#fff');box(u+6,v-1,6,2,'#e8e8e8');box(u+10,v-2,3,2,'#d8403c')})}
  if(seed>.35&&night>.1&&S.land(cx,cy)&&!far(cx,cy))for(let n=0;n<4;n++){const x=cx+120*Math.sin(t/2700+n*2+seed*9),y=cy+90*Math.cos(t/3300+n*3);list.push({x,y,service:true,paint:(u,v)=>{const a=Math.max(0,Math.sin(t/430+n*2));if(a>.1){c.globalAlpha=a;glow(u,v-18,11,'#d8ff7acc');box(u,v-18,2,2,'#fff');c.globalAlpha=1}}})}
 }
 // Carpas sobem o rio e saltam.
 for(let i=0;i<16;i++){
  const total=S.river.length-1.02,k=total-((t*.00003+i*.41)%total),n=Math.floor(k),f=k-n,a=S.river[n],b=S.river[n+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f+(i%3-1)*13;if(far(x,y)||S.bridges.some(q=>Math.hypot(q.x-x,q.y-y)<45))continue
  const jump=(t+i*2300)%9000<900?((t+i*2300)%9000)/900:0,hue=['#ff8a4a','#fff4e8','#ffd86a'][i%3]
  list.push({x,y,floor:!jump,service:true,paint:(u,v)=>{const h=Math.sin(jump*Math.PI)*24,w=Math.sin(t/140+i)*3;c.globalAlpha=jump?1:.75;oval(u,v-h,8,3,hue);oval(u-2,v-h,3,2,i%2?'#fff':'#ff7a3a');box(u+7,v-h-3+w,5,5,hue);c.globalAlpha=1;if(jump>.8||jump&&jump<.2)for(let m=0;m<5;m++)box(u-10+m*5,v-Math.abs(Math.sin(m+jump*20))*8,2,3,'#e8ffff')}})
 }
 // Barcas de carga descem o rio com lanterna.
 for(let i=0;i<3;i++){const k=1+((t*.000012+i*1.7)%5.4),n=Math.floor(k),f=k-n,a=S.river[n],b=S.river[Math.min(n+1,S.river.length-1)];if(!b)continue;const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;if(!far(x,y))list.push({x,y,wide:60,service:true,paint:(u,v)=>{const {image,foot}=isleArt.boat();landScene.paint(image,u,v+6+Math.round(Math.sin(t/600+i)),foot,1.5);landScene.paint(landScene.person('barqueiro',i%2),u-9,v-1,6,1.05);box(u+7,v-13,15,9,'#a87a4a');jadeLantern(u+27,v-17,t,4)}})}
 // Búfalos nos arrozais, pandas no bambu, cervos nas cerejeiras: pastam e se afastam de quem chega.
 const graze=(z,n,paint)=>{if(far(z.x,z.y,1050))return;for(let i=0;i<n;i++){const a=i*2.1+z.seed,r=.35+i%3*.17;let x=z.x+z.rx*r*Math.cos(a)+26*Math.sin(t/5200+i*2),y=z.y+z.ry*r*Math.sin(a)+16*Math.cos(t/6100+i);const d=Math.hypot(x-p.x,y-p.y),s=Math.max(0,1-d/110);if(s){x+=(x-p.x)/(d||1)*s*70;y+=(y-p.y)/(d||1)*s*70}if(!S.open(x,y)||far(x,y))continue;const dir=Math.cos(t/5200+i*2)>0?1:-1;list.push({x,y,service:true,paint:(u,v)=>{oval(u,v,15,4,'#08101f55');c.save();c.translate(u,v);c.scale(dir,1);paint(i,s,Math.round(Math.sin(t/(s?70:420)+i)*2));c.restore()}})}}
 graze(S.islands[1],5,(i,s,k)=>{box(-14,-15,27,11,'#4a4450');for(const x of [-12,-6,5,10])box(x+(x%4?k:-k)*.5,-5,4,5,'#3a3440');box(11,-18,9,8,'#4a4450');box(18,-14,4,4,'#6a6270');box(9,-22,3,5,'#e8dcc4');box(17,-22,3,5,'#e8dcc4');if(i%2){box(-3,-24,6,9,'#fff');box(0,-27,5,4,'#fff');box(5,-26,4,1,'#f0a83c')}})
 graze(S.islands[2],5,(i,s,k)=>{oval(0,-8,11,8,'#f4f0e8');oval(8,-14,7,6,'#f4f0e8');for(const x of [3,12])oval(x,-20,2,2,'#24242c');for(const x of [6,11])oval(x,-14,2,2,'#24242c');oval(-5,-3,4,3,'#24242c');oval(6,-3,4,3,'#24242c');if(!s){box(12,-12+k*.5,9,2,'#6ab04a');box(19,-15+k*.5,3,4,'#8ad05a')}})
 graze(S.islands[3],6,(i,s,k)=>{box(-10,-17,19,8,'#c08a54');for(const x of [-9,-5,3,7])box(x+(x%2?k:-k)*.5,-9,2,9,'#8a5c34');box(8,-26,4,11,'#c08a54');box(9,-29,8,6,'#c08a54');for(const x of [-6,-1,4])box(x,-15,2,2,'#fff0d0');if(i%2){box(10,-37,2,8,'#e8d0a0');box(7,-36,2,4,'#e8d0a0');box(14,-36,2,4,'#e8d0a0')}box(-12,-17,3,4,'#fff')})
 // O dragão celeste passa de tempos em tempos: um corpo longo que ondula e a sombra no chão.
 const pass=t%95000;if(pass<17000){const k=pass/17000,bx=-1500+k*3000,by=(Math.floor(t/95000)%2?-250:350)+260*Math.sin(k*4);for(let i=0;i<64;i++){const x=bx-i*9,y=by+58*Math.sin(k*14-i*.17);if(far(x,y,900))continue;list.push({x,y,wide:180,service:true,paint:(u,v)=>{c.globalAlpha=.13;oval(u,v,18-i*.2,6,'#04141c');c.globalAlpha=1;const h=205,r=15-i*.19;if(!i){for(const q of [-1,1]){box(u+q*9,v-h-25,3,15,'#ffe9b0');box(u+q*13,v-h-29,3,9,'#ffe9b0')}oval(u,v-h,17,13,'#2f9a9a');oval(u+15,v-h+4,11,7,'#2f9a9a');box(u+3,v-h-6,5,4,'#ffe07a');for(let m=0;m<5;m++)box(u-17-m*4,v-h-9+m*5,11,4,'#f0c860')}else{oval(u,v-h,r,r*.85,i%4<2?'#2f9a9a':'#288888');oval(u,v-h+r*.45,r*.65,r*.35,'#f0c860');if(i%5===0)box(u-2,v-h-r-5,5,6,'#f0c860')}}})}}
 return list
}
function jadeLantern(x,y,t,r=5,f='#ff7a3a'){const k=seaNight(t);glow(x,y,r*(3+k*3),f+(k>.1?'99':'44'));oval(x,y,r,r*1.15,'#e8483a');box(x-r*.4,y-r-1,r,2,'#ffd86a');box(x-r*.4,y+r,r,2,'#ffd86a');box(x-1,y-r*.5,2,r,'#fff0b0')}
const jadeProps=new Map()
function jadePropsOf(z){
 if(jadeProps.has(z.i))return jadeProps.get(z.i)
 const S=rules.jade,random=(()=>{let s=z.i*6151+11;return()=>(s=s*16807%2147483647)/2147483647})(),list=[],busy=[...Object.values(S.gates),...S.treasures,...S.bridges,...S.portals,S.dock]
 const road=(x,y)=>jadeWays.some(w=>w.some(([a,b],i)=>i+1<w.length&&rules.realmTools.segment(x,y,[a,b,...w[i+1],34])))
 for(let k=0;k<700&&list.length<(z.i?24:15);k++){const a=random()*6.283,r=.12+random()*.88,x=Math.round(z.x+z.rx*r*Math.cos(a)),y=Math.round(z.y+z.ry*r*Math.sin(a));if(!S.open(x,y)||!S.open(x,y-14)||S.near(x,y)!==z||road(x,y)||busy.some(q=>Math.hypot(q.x-x,q.y-y)<72)||list.some(q=>Math.hypot(q.x-x,q.y-y)<58)||z.colossus&&Math.hypot(z.x-x,z.y-y)<130)continue;if(!z.i&&(Math.hypot(x,y-850)<120||S.folk.some(n=>[...n.day,...n.night].some(q=>Math.hypot(q[0]-x,q[1]-y)<48))||S.buildings.some(b=>Math.hypot(b[1]-x,b[2]-y)<96)))continue;list.push({x,y,k:list.length})}
 const out=list.map(q=>{const name=z.props[q.k%z.props.length];return {x:q.x,y:q.y,paint(x,y){const t=state.now,sway=['cerejeira','bambu','junco','salgueiro','estandarte','trigo'].includes(name)&&!calmMotion.matches;c.save();c.translate(x,y);if(sway)c.transform(1,0,jadeWind(t+q.x*9)*(1+2*seaStorm(t)),1,0,0);landScene.paint(landScene.prop(z.art,name,q.k),0,0,8);c.restore();if(name==='lanterna'){const k=seaNight(t);glow(x,y-36,18+k*26,'#ffc85a'+(k>.1?'99':'44'))}if(name==='torii'&&seaNight(t)>.1)glow(x,y-50,34,'#ff6a3a44')}}})
 jadeProps.set(z.i,out);return out
}
const jadeStones=[]
function jadeWall(t,far,list){
 const S=rules.jade
 if(!jadeStones.length)for(let i=0;i+1<S.wall.length;i++){const [a,b]=S.wall[i],[u,v]=S.wall[i+1],n=Math.hypot(u-a,v-b),m=Math.floor(n/42);for(let k=0;k<m;k++){const x=a+(u-a)*k/m,y=b+(v-b)*k/m;if(S.land(x,y))jadeStones.push({x,y,gate:S.portals.some(g=>Math.hypot(g.x-x,g.y-y)<50),tower:k%6===3})}}
 for(const q of jadeStones)if(!q.gate&&!far(q.x,q.y))list.push({x:q.x,y:q.y+4,paint:(u,v)=>{const {image,foot}=q.tower&&!S.portals.some(g=>Math.hypot(g.x-q.x,g.y-q.y)<120)?jadeArt.torreao():jadeArt.muro();landScene.paint(image,u,v,foot);if(q.tower&&seaNight(t)>.1)glow(u,v-80,42,'#ffb04a77')}})
 for(const g of S.portals)for(const s of [-1,1]){const x=g.x+g.py*s*56*(g.py?1:0)-0,y=g.y;const X=g.x+s*58,Y=g.y+s*(-g.px/(g.py||1))*58;if(far(X,Y))continue;list.push({x:X,y:Y+5,paint:(u,v)=>{const {image,foot}=jadeArt.torreao();oval(u,v,33,8,'#08101f55');landScene.paint(image,u,v,foot);jadeLantern(u-s*22,v-52+Math.sin(t/700+s)*2,t,5);if(s>0)title(...(()=>{const [a,b]=project(g.x,g.y);return [a,b-88]})(),g.name,'#ffe9b0')}})}
}
function jadeObjects(t){
 const S=rules.jade,list=[],e=state.isle?.event,far=(x,y,n=760)=>Math.abs(x-p.x)>n||Math.abs(y-p.y)>n
 list.push(...jadeLife(t,far));for(const z of S.islands)if(!far(z.x,z.y,1150))for(const o of jadePropsOf(z))if(!far(o.x,o.y))list.push(o)
 jadeWall(t,far,list)
 for(const b of S.bridges)if(!far(b.x,b.y))for(const s of [-1,1])for(const q of [-1,1])list.push({x:b.x+b.px*q*52+b.py*-s*27,y:b.y+b.py*q*52+b.px*s*27,service:true,paint:(u,v)=>{box(u-3,v-25,6,25,'#c8402c');box(u-4,v-28,8,4,'#ffd86a');if(q*s>0)jadeLantern(u,v-35,t,4)}})
 for(const s of S.treasures)if(!far(s.x,s.y)){const done=state.isle?.digs.includes(s.i),near=Math.hypot(s.x-p.x,s.y-p.y)<=34;list.push({x:s.x,y:s.y-6,paint:(u,v)=>{const {image,foot}=jadeArt.bell();oval(u,v,20,6,'#08101f66');landScene.paint(image,u,v,foot);if(done)glow(u,v-26,24+3*Math.sin(t/500),'#ffe89a55');else if(Math.sin(t/300+s.i)>.75)glow(u+8,v-40,8,'#ffe07a');if(near&&!done)title(u,v-66,'[P] Tocar o sino','#89ffbf')}})}
 for(const [id,g] of Object.entries(S.gates))if(!far(g.x,g.y,900))list.push({x:g.x,y:g.y,wide:120,paint:(u,v)=>{const {image,foot}=id==='torre'?jadeArt.tower():jadeArt.altar(),near=Math.hypot(g.x-p.x,g.y-p.y)<=95;oval(u,v,64,14,'#08101f66');landScene.paint(image,u,v,foot);glow(u,v-(id==='torre'?80:34),80+8*Math.sin(t/600),'#8affd833');title(u,v+20,(near?'[P] ':'')+(id==='torre'?'Torre de Jade':'Altar de Tianlong'),near?'#89ffbf':gold)}})
 if(!far(0,860,1100)){
  for(const [name,x,y,w,h] of S.buildings)list.push({x,y:y+h,wide:90,paint:(u,v)=>{oval(u,v,w+8,12,'#08101f66');const {image,foot}=jadeArt.building(name);landScene.paint(image,u,v,foot);const k=seaNight(t);if(k>.05)for(const q of [-w*.6,0,w*.6])glow(u+q,v-24,26*k+8,'#ffb84a77');if(name==='templo')for(let i=0;i<3;i++){const q=(t/3000+i/3)%1;c.globalAlpha=.35*(1-q);oval(u+Math.sin(q*6+i)*6,v-22-q*60,4+q*7,3+q*4,'#e8e0f0');c.globalAlpha=1}if(name==='sedas'&&e?.kind==='caravana')title(u,v-66,'❖ Caravana da Seda','#9affea')}})
  // Portal, varais de lanternas, barracas e fogueira de chá.
  list.push({x:18,y:1050,wide:60,service:true,paint:(u,v)=>landScene.paint(landScene.prop(S.islands[9].art,'torii',0),u,v,8,1.5)})
  for(const [x,y,u,v] of [[-190,800,-20,800],[20,800,170,790],[-230,930,-60,960],[80,960,258,930]])list.push({x:(x+u)/2,y:(y+v)/2+18,service:true,paint:()=>{const [a,b]=project(x,y),[m,n]=project(u,v);c.strokeStyle='#5a3424';c.lineWidth=1;c.beginPath();c.moveTo(a,b-72);c.quadraticCurveTo((a+m)/2,(b+n)/2-50,m,n-72);c.stroke();for(let i=1;i<6;i++){const k=i/6,o=4*k*(1-k)*11;jadeLantern(a+(m-a)*k,b+(n-b)*k-68+o+Math.sin(t/800+i)*2,t,4,['#ff7a3a','#ffb84a','#ff5a7a'][i%3])}}})
  const {x,y}=S.dock;list.push({x:x+95,y:y+85,wide:140,service:true,paint:(u,v)=>paintJunk('dourado',u+70,v+8,t)})
  if(e?.kind==='caravana')for(let i=0;i<4;i++)list.push({x:-300+i*34,y:985+i%2*9,service:true,paint:(u,v)=>{const k=Math.round(Math.sin(t/500+i));oval(u,v,17,5,'#08101f66');box(u-13,v-19,25,11,'#c8a068');for(const q of [-11,-6,5,9])box(u+q,v-8,3,8,'#a07a48');oval(u-3,v-22,7,6,'#c8a068');box(u+10,v-32+k,5,15,'#c8a068');box(u+10,v-36+k,11,6,'#c8a068');box(u-10,v-25,17,8,['#c8487a','#4a6ab0','#e0a83c','#5a9a6a'][i])}})
  // Dança do dragão no festival e nas noites de lanternas; de dia, treino do dojo.
  if(jadeFestive(t))for(let i=0;i<13;i++){const a=t/1500-i*.23,x=104*Math.cos(a),y=850+58*Math.sin(a*2)*.8;list.push({x,y,service:true,paint:(u,v)=>{const h=24+Math.sin(t/160-i*.7)*6;oval(u,v,8,3,'#08101f55');if(i%2===0){box(u-3,v-11,7,11,'#e8e0d0');box(u-2,v-15,5,5,'#d89a70');box(u,v-h-2,2,h-10,'#8a5c3c')}if(!i){oval(u,v-h-5,12,10,'#e8483a');box(u-9,v-h-19,4,8,'#ffd86a');box(u+6,v-h-19,4,8,'#ffd86a');box(u-6,v-h-9,4,4,'#fff');box(u+3,v-h-9,4,4,'#fff');box(u-7,v-h,14,5,'#ffd86a');glow(u,v-h,26,'#ff7a3a66')}else{oval(u,v-h-3,10,8,i%2?'#e8483a':'#ffb03a');box(u-2,v-h-14,4,5,'#ffd86a')}}})}
  else for(let i=0;i<4;i++)list.push({x:208+i*27,y:972+i%2*15,service:true,paint:(u,v)=>{const k=(t+i*60)%2400,cut=k<300;oval(u,v,10,3,'#08101f66');landScene.paint(landScene.person('mestre',0),u,v-(cut?2:0),6,1.05);if(cut)for(let j=0;j<8;j++)box(u-18+j*2,v-22+j*2,3,2,'#fff')}})
  // Pipas presas à mão de Yun e de outras crianças.
  if(seaNight(t)<.3)for(let i=0;i<3;i++){const base=i?{x:[0,-70,90][i],y:[0,960,990][i]}:S.folkAt(S.folk.find(n=>n.id==='yun'),t),kx=base.x+85+22*Math.sin(t/1500+i*2),ky=base.y-46+15*Math.cos(t/1900+i);if(i)list.push({x:base.x,y:base.y,service:true,paint:(u,v)=>{oval(u,v,7,3,'#08101f55');landScene.paint(landScene.person('crianca',0),u,v,6,1.05)}});list.push({x:kx,y:ky+90,wide:60,service:true,paint:()=>{const [a,b]=project(base.x,base.y),[m,n]=project(kx,ky),q=n-108+Math.sin(t/420+i)*5;c.strokeStyle='#ffffff99';c.lineWidth=1;c.beginPath();c.moveTo(a+6,b-14);c.quadraticCurveTo((a+m)/2,(b+q)/2+20,m,q);c.stroke();const {image,foot}=jadeArt.kite();c.save();c.translate(m,q);c.rotate(Math.sin(t/600+i)*.25);landScene.paint(image,0,14,foot);for(let j=0;j<6;j++)box(Math.sin(t/200-j)*4-1,17+j*5,4,3,j%2?'#ffd86a':'#e8483a');c.restore()}})}
  list.push(...islesFolk(t))
 }
 // Lanternas do festival esperam no chão; as soltas sobem.
 if(e?.kind==='festival')for(const q of S.lightsAt(e.slot)){const got=state.isle.lights.includes(q.i),near=Math.hypot(q.x-p.x,q.y-p.y)<=40;if(!far(q.x,q.y))list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{if(got)return;oval(u,v,11,4,'#08101f55');glow(u,v-13,34+4*Math.sin(t/300+q.i),'#ffb84a99');box(u-8,v-23,16,19,'#ffd88a');box(u-8,v-23,16,3,'#e8903a');box(u-8,v-7,16,3,'#e8903a');box(u-2,v-12,4,6,'#ff7a3a');if(near)title(u,v-32,'[P] Soltar','#89ffbf')}})}
 return list
}
function paintJunk(name,x,y,t,{left=false,moving=false,k=1}={}){
 const {image,foot}=jadeArt.junk(name,k),bob=Math.round(Math.sin(t/800+x*.01)*2)
 c.save();c.globalAlpha=.4;oval(x,y+3,86*k,12*k,'#06202e');c.globalAlpha=.4;for(let i=0;i<(moving?8:4);i++)oval(x-(left?-1:1)*(56+i*11)*k,y+Math.sin(i*2+t/300)*4,(8-i*.6)*k,2,'#e8ffff');c.restore()
 c.save();c.translate(x,y+bob+4);c.scale(left?-1:1,1);if(!calmMotion.matches)c.rotate(Math.sin(t/1200+x*.004)*.012);landScene.paint(image,0,0,foot);c.restore()
 for(const q of [-1,1])glow(x+q*80*k,y-63*k+bob,(12+seaNight(t)*16)*k,'#ffb03a88')
}
// ---- Convés do junco.
function jadeDeckFloor(t){
 c.fillStyle=seaPattern(seaWater,1200);c.save();c.translate(-(t*.045)%128,0);c.fillRect(-900,-800,1800,1600);c.restore();seaWaves(t,'#d8ffff',110,.07)
 c.globalAlpha=.5;for(let i=0;i<24;i++){const k=(i/24+t/2800)%1;c.fillStyle='#e8ffff';c.beginPath();c.ellipse(-205-k*400,(i%2?1:-1)*(24+k*62)+Math.sin(i*3)*12,16+k*24,6+k*7,0,0,7);c.fill()}c.globalAlpha=1
 const gold2=(p.room-rules.jade.deck)>>1;planked(roomPath('junco',(x,y)=>Math.abs(x)<195&&Math.abs(y)<62-Math.max(0,Math.abs(x)-110)*.35-4),seaPattern(jadeWood,1332),gold2?'#4a5a6a':'#5a2a1c',gold2?'#f0e8d8':'#e8b84a',36)
 c.fillStyle='#c8402c';c.fillRect(-60,-22,70,44);c.strokeStyle='#ffd86a';c.lineWidth=3;c.strokeRect(-56,-18,62,36);c.beginPath();c.arc(-25,0,11,0,7);c.stroke()
}
function jadeDeckObjects(t){
 const i0=(p.room-rules.jade.deck)>>1,v=state.isle?.voyage,k=v?(t-v.start)/(v.end-v.start):0,list=[],sail=i0?'#f8f4ec':'#d04a3a'
 // Montanhas de pedra saem da névoa, como em pintura de nanquim; barcos de pesca cruzam.
 for(let i=0;i<4;i++){const x=640-((t*.04+i*390)%1500),y=(i%2?1:-1)*(225+i*30);list.push({x,y,wide:120,service:true,paint:(u,w)=>{if(i===2){const {image,foot}=isleArt.boat();landScene.paint(image,u,w,foot,1.4);landScene.paint(landScene.person('pescador',0),u,w-7,6,1.1);return jadeLantern(u+24,w-22,t,4)}oval(u,w,48,12,'#e8fffa66');for(const [dx,h,q] of [[-17,74,15],[7,109,19],[27,57,12]]){for(let j=0;j<h;j+=3){const r=q*(1-.35*j/h)+Math.sin(j*.21+i+dx)*3;box(u+dx-r,w-j,r*2,3,j%9?'#5a7a78':'#6a8a86')}oval(u+dx,w-h,q*.8,6,'#4a8a54');oval(u+dx-5,w-h*.55,8,3,'#4a8a54')}c.globalAlpha=.5;for(let j=0;j<4;j++)oval(u-34+j*22+Math.sin(t/2000+j)*6,w-13-j%2*17,20,5,'#e8f4f4');c.globalAlpha=1}})}
 for(const [x,h,w] of [[10,168,58],[-104,121,41]])list.push({x,y:0,service:true,paint:(u,y)=>{const puff=5*Math.sin(t/900+x);box(u-3,y-h-14,7,h+14,'#5a3c28');c.save();c.globalAlpha=.5;c.fillStyle=sail;c.beginPath();c.moveTo(u-w*.6,y-h);c.lineTo(u+w*.7,y-h-9);c.quadraticCurveTo(u+w+18+puff,y-h*.6,u+w,y-52);c.lineTo(u-w*.75,y-47);c.quadraticCurveTo(u-w*.5+puff,y-h*.6,u-w*.6,y-h);c.fill();c.restore();for(let j=0;j<5;j++){const q=j/5;c.strokeStyle='#5a3c28';c.lineWidth=2;c.beginPath();c.moveTo(u-w*(.6+.12*q),y-h+q*(h-50));c.lineTo(u+w*(.75+.25*q)+puff,y-h-7+q*(h-50));c.stroke()}}})
 for(const [x,y] of [[-184,-20],[-184,24],[182,-18],[182,18]])list.push({x,y,service:true,paint:(u,w)=>{box(u-1,w-34,3,34,'#5a3424');jadeLantern(u,w-38+Math.sin(t/600+x+y)*2,t,6)}})
 list.push({x:-36,y:3,service:true,paint:(u,w)=>{box(u-13,w-10,27,7,'#8a4a34');box(u-13,w-10,27,2,'#b87050');oval(u-4,w-13,4,3,'#4a8a7a');for(let j=0;j<3;j++){const q=(t/1500+j/3)%1;c.globalAlpha=.5*(1-q);oval(u-4+Math.sin(q*7)*3,w-17-q*18,2+q*2,2,'#fff')}c.globalAlpha=1}})
 const crew=[['barqueiro',i0,-160,2,0,0],['gueixa',2,-62,14,0,0],['pescador',0,96,-42,0,0],['mestre',1,74,24,66,9]],says=['O chá está servido.','Olhe as montanhas!','Silêncio… o peixe ouve.','Vento leste!']
 crew.forEach(([kind,n,x,y,rx,ry],i)=>{const a=t/2700+i*2;list.push({x:x+rx*Math.sin(a),y:y+ry*Math.cos(a),service:true,paint:(u,w)=>{oval(u,w,11,4,'#08101f66');c.save();c.translate(u,w-(rx?Math.abs(Math.round(Math.sin(t/110)*2)):0));c.scale(rx&&Math.cos(a)<0?-1:1,1);landScene.paint(landScene.person(kind,n),0,0,6,1.2);c.restore();if((t+i*4100)%16000<3200)speech(u,w-48,k>.8&&!i?'O Império de Jade!':says[(i+Math.floor(t/16000))%4])}})})
 return list
}
// ---- Torre e Céu do Dragão.
function jadeHallFloor(t){
 const r=state.isle?.run,h=r?.hall??0,S=rules.jade
 if(h===4){const g=c.createRadialGradient(0,0,60,0,0,800);g.addColorStop(0,'#5a86b8');g.addColorStop(1,'#1c3054');c.fillStyle=g;c.fillRect(-900,-800,1800,1600);for(let i=0;i<26;i++){const x=((i*173+t*(.02+i%3*.01))%1700)-850,y=(i*97%1200)-600;c.globalAlpha=.3;c.fillStyle='#e8f4ff';c.beginPath();c.ellipse(x,y,80+i%4*22,26+i%3*9,0,0,7);c.fill()}c.globalAlpha=1}
 else{c.fillStyle='#0c1c1a';c.fillRect(-900,-800,1800,1600);for(let i=0;i<40;i++){c.globalAlpha=.25+.2*Math.sin(t/700+i);c.fillStyle='#5ad0a8';c.fillRect((i*211%1500)-750,(i*137%1100)-550,3,3)}c.globalAlpha=1}
 planked(roomPath('torre'+h,S.halls[h].open),seaPattern(jadeFloors[h],1340+h),['#3a2a24','#1a3038','#5a3c24','#401a28','#4a6a94'][h],['#e0a83c','#8ad0e0','#c8402c','#ffd86a','#ffffff'][h],h===4?46:30)
 if(h===0){c.strokeStyle='#e0a83c66';c.lineWidth=3;for(const x of [-160,0,160]){c.strokeRect(x-62,-104,124,208)}}
 if(h===1){c.globalAlpha=.3;for(let i=0;i<5;i++){c.fillStyle='#e8ffff';c.beginPath();c.ellipse(-150+i*75,Math.sin(t/1600+i)*7,26,70,.3,0,7);c.fill()}c.globalAlpha=1}
 if(h===2){// Yin-yang no tatame, girando devagar.
  c.save();c.rotate(t/9000%6.2832);const R=74;c.globalAlpha=.75;c.fillStyle='#f4ead0';c.beginPath();c.arc(0,0,R,0,7);c.fill();c.fillStyle='#28283c';c.beginPath();c.arc(0,0,R,Math.PI/2,Math.PI*1.5);c.arc(0,-R/2,R/2,-Math.PI/2,Math.PI/2);c.arc(0,R/2,R/2,-Math.PI/2,Math.PI/2,true);c.fill();c.fillStyle='#28283c';c.beginPath();c.arc(0,-R/2,0,0,7);c.fill();c.beginPath();c.arc(0,R/2,R/8,0,7);c.fill();c.fillStyle='#f4ead0';c.beginPath();c.arc(0,-R/2,R/8,0,7);c.fill();c.restore()}
 if(h===3){c.strokeStyle='#ffd86a88';c.lineWidth=3;for(const q of [50,84,118]){c.beginPath();c.ellipse(0,0,q*1.5,q,0,0,7);c.stroke()}}
 if(h===4){c.strokeStyle='#ffffff77';c.lineWidth=4;for(const q of [70,130,185]){c.setLineDash([34,20]);c.lineDashOffset=-(t/60%54);c.beginPath();c.ellipse(0,0,q*1.6,q,0,0,7);c.stroke()}c.setLineDash([])}
 if(r?.lamps){const n=r.show?Math.floor((t-r.show.start)/r.show.step):-1,f=r.show?(t-r.show.start)/r.show.step-n:1;r.lamps.forEach((q,i)=>{const on=r.show?t>=r.show.start&&n<r.show.order.length&&r.show.order[n]===i&&f<.72:q.on;c.globalAlpha=on?.85:.25;c.fillStyle=q.hue;c.beginPath();c.arc(q.x,q.y,30,0,7);c.fill();c.globalAlpha=1;c.strokeStyle=q.hue;c.lineWidth=3;c.stroke()})}
 seaHazards(r,t,roomPath('torre'+h,S.halls[h].open))
}
function jadeHallObjects(t){
 const r=state.isle?.run,h=r?.hall??0,list=[],Z=rules.jade.islands,put=(z,n,x,y,k=.9)=>list.push({x,y,service:true,paint:(u,v)=>landScene.paint(landScene.prop(z.art,n,Math.abs(x)%3),u,v,8,k)})
 if(h===0)for(let i=0;i<7;i++){put(Z[6],'terracota',-210+i*70,-108);if(i%2===0)put(Z[6],'estandarte',-175+i*70,112)}
 if(h===1){for(const [x,y] of [[-200,0],[200,0]])put(Z[3],'cerejeira',x,y,1);for(const x of [-60,60])list.push({x,y:-118,service:true,paint:(u,v)=>{box(u-17,v-70,34,64,'#8a6a3a');box(u-14,v-67,28,58,'#a8d8e8');c.globalAlpha=.5;for(let j=0;j<4;j++)box(u-11+j*7,v-64+((t/40+j*14)%40),3,14,'#fff');c.globalAlpha=1}})}
 if(h===2)for(const [x,y] of [[-150,-98],[150,-98],[-150,98],[150,98]])put(Z[0],'lanterna',x,y)
 if(h===3){for(const [x,y] of [[-190,-90],[190,-90],[-190,90],[190,90]])put(Z[0],'vaso',x,y);list.push({x:0,y:-122,service:true,paint:(u,v)=>{box(u-50,v-60,100,54,'#5a1a2c');for(let j=0;j<6;j++)box(u-48+j*17,v-60,8,54,'#7a2a40');oval(u,v-34,16,16,'#ffd86a');box(u-3,v-42,6,16,'#c8402c')}})}
 if(h===4)for(const q of [-1,1])for(const x of [150,260])list.push({x:q*x,y:-105+(x-150)*.55,service:true,paint:(u,v)=>{box(u-8,v-82,16,82,'#c8402c');for(let j=0;j<9;j++)oval(u+8*Math.sin(j*.9+t/900),v-10-j*8,6,4,'#f0c860');oval(u,v-88,11,9,'#f0c860');glow(u,v-88,24,'#c8fff466')}})
 if(r?.lamps)r.lamps.forEach((q,i)=>list.push({x:q.x,y:q.y-14,service:true,paint:(u,v)=>{const n=r.show?Math.floor((t-r.show.start)/r.show.step):-1,on=r.show?t>=r.show.start&&r.show.order[n]===i&&((t-r.show.start)/r.show.step-n)<.72:q.on;landScene.paint(landScene.prop(Z[0].art,'lanterna',i),u,v,8,.95);oval(u,v-34,5,5,q.hue);if(on)glow(u,v-34,58,q.hue+'cc')}}))
 return list
}
function jadeSky(w,h,t){
 const S=rules.jade,main=p.room===S.room
 if(p.room>=rules.realmTools.EXPEDITION){const r=state.isle?.run;landSky(w,h,t,{accent:r?.hall===4?'#e8f4ff':['#ffc08a','#c8f0ff','#ffe0a0','#ffb8d8'][r?.hall??0],weather:r?.hall===4?(r.fly?'raio':'neve'):['poeira','vagalume','poeira','petala'][r?.hall??0]});return}
 const storm=seaStorm(t),z=main?S.near(p.x,p.y):null
 if(z&&S.land(p.x,p.y)&&!(storm&&z.weather!=='neve'))landSky(w,h,t,z)
 if(storm){c.save();c.globalAlpha=storm;box(0,0,w,h,'#0a1c3030');landSky(w,h,t,{accent:'#dfe8ff',weather:'chuva'});c.restore()}
 if(!main)return
 const city=Math.hypot(p.x,p.y-860)<700
 // Lanternas voadoras e fogos sobre o porto, nas noites e no festival.
 if(city&&jadeFestive(t)){
  for(let i=0;i<14;i++){const k=((t*.00005*(1+i%3*.3)+i*.137)%1),x=((i*173+Math.sin(t/2400+i)*30+ox*.25)%(w+40)+w+40)%(w+40)-20,y=h*(1.05-k*1.15);c.globalAlpha=Math.min(1,k*5,(1-k)*4)*.9;glow(x,y,19,'#ffb04a88');box(x-4,y-6,8,11,'#ffd88a');box(x-4,y+3,8,2,'#e8783a')}
  c.globalAlpha=1
  if(!calmMotion.matches)for(let i=0;i<3;i++){const cycle=4300+i*900,k=(t+i*1500)%cycle/1700,n=Math.floor((t+i*1500)/cycle);if(k>1)continue;const x=w*(.2+(n*37+i*31)%60/100),y=h*(.14+(n*17+i*11)%18/100),hue=['#ff7a9a','#ffd86a','#8affd8','#a8b8ff'][(n+i)%4];if(k<.3){box(x,h*.7-(h*.7-y)*k/.3,2,9,'#ffe9b0');continue}const f=(k-.3)/.7;c.globalAlpha=1-f;for(let j=0;j<26;j++){const a=j*.2417*Math.PI/3.04*3.1,q=(j%2?44:29)*Math.sqrt(f);box(x+Math.cos(a)*q,y+Math.sin(a)*q+f*f*19,2,3,j%3?hue:'#fff')}glow(x,y,64*f,hue+'44');c.globalAlpha=1}
 }
 if(z?.i===11){const beat=t%6100;c.globalAlpha=.25;for(let i=0;i<4;i++){const x=((i*260+t*.02)%(w+300))-150;oval(x,h*(.2+i*.2),120,18,'#e8f4ff')}c.globalAlpha=1;if(beat<120&&!calmMotion.matches){c.globalAlpha=.1;box(0,0,w,h,'#dff4ff');c.globalAlpha=1}}
}
function jadeMini(ctx){const S=rules.jade;ctx.fillStyle='#e8d09c';ctx.fill(islePath(S.coast,.995));ctx.fillStyle='#6a9458';ctx.fill(islePath(S.coast,.965));ctx.save();ctx.clip(islePath(S.coast,.965));for(const z of S.islands){ctx.globalAlpha=.85;ctx.fillStyle=z.light;ctx.fill(islePath(z,.97))}ctx.globalAlpha=1;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#d8ccb0';ctx.lineWidth=20;for(const q of jadePaths)ctx.stroke(q);const R=jadeRiver??={line:linePath(S.river),wall:linePath(S.wall)};ctx.strokeStyle=ctx.fillStyle='#2f8aa0';ctx.lineWidth=60;ctx.stroke(R.line);ctx.beginPath();ctx.ellipse(S.lake.x,S.lake.y,S.lake.rx,S.lake.ry,0,0,7);ctx.fill();ctx.strokeStyle='#4a4640';ctx.lineWidth=28;ctx.stroke(R.wall);ctx.lineCap='butt';for(const [q,f] of [...S.bridges.map(b=>[b,'#c8402c']),...S.portals.map(b=>[b,'#ffd86a'])]){const [x,y,u,v,w]=q.line;ctx.strokeStyle=f;ctx.lineWidth=w*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}ctx.restore()}
realmDraw.jade={floor:jadeFloor,deckFloor:jadeDeckFloor,hallFloor:jadeHallFloor,objects:jadeObjects,deckObjects:jadeDeckObjects,hallObjects:jadeHallObjects,sky:jadeSky,mini:jadeMini,
 shape:()=>onDeck()?roomPath('junco',(x,y)=>Math.abs(x)<195&&Math.abs(y)<62-Math.max(0,Math.abs(x)-110)*.35-4):inIsles()?null:roomPath('torre'+(state.isle?.run?.hall??0),rules.jade.halls[state.isle?.run?.hall??0].open),
 map:{k:.19,cy:196,paper:'#dfe4d4',ink:'#4a5a50',lore(g){g.strokeStyle='#5a7a8a44';g.lineWidth=1;for(let j=0;j<15;j++)for(let i=0;i<17;i++){const x=i*42+(j%2)*21,y=j*33+8;for(const r of [15,10,5]){g.beginPath();g.arc(x,y,r,Math.PI,0);g.stroke()}}}},marks:'♪'}
