// Terra Partida durante o jogo: abismo, pedaços de terra, pontes vivas, vento, manadas e expedições.
{const S=rules.terra;rooms[S.room]=S.name;for(const z of S.islands)z.art={...z,i:400+z.i};tallBosses.add('gaia')
Object.assign(seaText,{terra:{home:'“Depois da passagem o chão é inteiro de novo. Você vai estranhar.”',out:['Um sopro quente sobe da rachadura. Do outro lado, a terra se partiu em doze pedaços, e ainda há quem more neles.'],none:'Você é Filho da Fogueira. Há sempre um lugar guardado para você.',rest:'Descansar junto ao fogo',digs:'Totens despertos: ',trader:'Caravana nômade',away:'Na trilha. Ela volta de tempos em tempos.'}})
Object.assign(seaGates,{
 espinha:{name:'Espinha do Mundo',kind:'Masmorra · 1 a 5 heróis · quatro andares',text:'Uma goela de osso desce até onde a luz desiste. O teto cai, um tirano investe, um cristal canta e alguma coisa cava.'},
 gaia:{name:'Palma de Gaia',kind:'Raid · 2 a 12 heróis · chefe Gaia',text:'A mão de pedra está aberta, esperando. Três fases: dois punhos, o núcleo exposto e a fúria que puxa tudo para o centro.',need:['espinha','Alguém do grupo precisa ter vencido a Espinha do Mundo.']}
})}
const terraFloors=[{ground:'cratera',base:'#4a4048',light:'#76666a',accent:'#c8a88a'},{ground:'osso',base:'#5a4a3c',light:'#8a7458',accent:'#fff0d0'},{ground:'cristais',base:'#3c3464',light:'#6a5a9c',accent:'#ffb8f0'},{ground:'raiz',base:'#3a2440',light:'#5e3c60',accent:'#ff8ae0'},{ground:'musgo',base:'#5a5a40',light:'#8a8a60',accent:'#ffc85a'}].map(z=>({...z,props:[]}))
const terraStone={ground:'placa',base:'#7a6652',light:'#a08a70',accent:'#ffe0b0',props:[]},terraLive={ground:'raiz',base:'#5a6a3c',light:'#8a9c58',accent:'#ffb84a',props:[]}
// Abismo: névoa em camadas, brilho de magma lá embaixo e pedras que giram devagar.
function terraAbyss(t,cx=p.x,cy=p.y){
 const g=c.createRadialGradient(cx,cy,80,cx,cy,860);g.addColorStop(0,'#4a3048');g.addColorStop(.6,'#2a1c34');g.addColorStop(1,'#140e20');c.fillStyle=g;c.fillRect(cx-900,cy-800,1800,1600)
 for(let i=0;i<9;i++){const x=Math.floor(cx/700)*700+((i*331)%1400)-350,y=Math.floor(cy/600)*600+((i*257)%1200)-300,k=.5+.5*Math.sin(t/1700+i*2);c.globalAlpha=.1+.12*k;c.fillStyle='#ff6a2c';c.beginPath();c.ellipse(x,y,120+i%3*40,60+i%4*13,.4,0,7);c.fill()}
 for(let i=0;i<14;i++){const x=Math.floor((cx-700)/1400)*1400+((i*413+t*(.008+i%3*.004))%1400),y=Math.floor((cy-600)/1200)*1200+((i*277)%1200);for(const [a,b] of [[0,0],[1400,0],[0,1200],[1400,1200]]){if(Math.abs(x+a-cx)>860||Math.abs(y+b-cy)>760)continue;c.globalAlpha=.1;c.fillStyle='#d8b8e0';c.beginPath();c.ellipse(x+a,y+b,130+i%4*26,38+i%3*12,0,0,7);c.fill()}}
 c.globalAlpha=1
}
const terraCliffs=new Map()
function terraCliff(z){
 // Paredão pré-desenhado: a mesma borda, cada vez mais funda e escura.
 if(!terraCliffs.has(z.i)){const w=z.rx*2.5+90,h=z.ry*2.5+130,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.translate(w/2-z.x-20,h/2-z.y-34);for(let i=66;i>0;i-=3){g.save();g.translate(i*.72,i);g.fillStyle=landArt.dark(z.base,.12+i/66*.62);g.fill(islePath(z,1-(i>40?(i-40)*.004:0)));g.restore()}g.globalCompositeOperation='source-atop';for(let i=0;i<150;i++){g.fillStyle=i%3?landArt.dark(z.base,.55)+'66':landArt.pale(z.base,.12)+'55';const x=z.x-w/2+i*97.3%w,y=z.y-h/2+i*61.7%h;g.fillRect(x,y,3+i%5,15+i%21)}terraCliffs.set(z.i,{cv,x:z.x+20-w/2,y:z.y+34-h/2})}
 return terraCliffs.get(z.i)
}
function terraGap(b){// trecho da ponte fora dos dois pedaços
 const S=rules.terra;if(b.ends)return b.ends
 const [x,y,u,v]=b.line,n=Math.hypot(u-x,v-y);let a=0,z=1;for(let k=0;k<1;k+=.004)if(!S.on(S.islands[b.a],x+(u-x)*k,y+(v-y)*k,.93)){a=k;break}for(let k=1;k>0;k-=.004)if(!S.on(S.islands[b.b],x+(u-x)*k,y+(v-y)*k,.93)){z=k;break}
 return b.ends={a,z,n,at:k=>[x+(u-x)*k,y+(v-y)*k],px:-(v-y)/n,py:(u-x)/n}
}
function terraFloor(t){
 const S=rules.terra;terraAbyss(t);c.lineJoin='round'
 const near=S.islands.filter(z=>Math.abs(z.x-p.x)<z.rx+760&&Math.abs(z.y-p.y)<z.ry+720)
 // Pedras soltas em volta dos pedaços.
 for(const z of near)for(let i=0;i<13;i++){const a=i*.483+z.seed+t/60000,q=1.22+i%4*.09,[x,y]=S.shore(z,a,q),r=7+i%4*5,b=Math.sin(t/900+i)*5;c.fillStyle=landArt.dark(z.base,.5);c.beginPath();c.ellipse(x+5,y+b+8,r,r*.8,i,0,7);c.fill();c.fillStyle=landArt.dark(z.base,.1);c.beginPath();c.ellipse(x,y+b,r,r*.75,i,0,7);c.fill();c.fillStyle=z.light+'99';c.beginPath();c.ellipse(x-2,y+b-3,r*.55,r*.3,i,0,7);c.fill()}
 for(const z of near){const q=terraCliff(z);c.drawImage(q.cv,q.x,q.y)}
 for(const b of S.stone)terraBridge(b,t,{up:true,k:1})
 for(const b of S.living)terraBridge(b,t,S.bridgeAt(b.i,t),true)
 for(const z of near){
  c.fillStyle=seaPattern({...z,base:landArt.dark(z.base,.18),light:z.base},1420+z.i);c.fill(islePath(z,.995));c.fillStyle=seaPattern(z,1400+z.i);c.fill(islePath(z,.95));c.strokeStyle=z.light+'aa';c.lineWidth=4;c.stroke(islePath(z,.95));c.strokeStyle=landArt.dark(z.base,.4)+'88';c.lineWidth=5;c.stroke(islePath(z,.995))
  // Rachaduras que respiram luz.
  c.save();c.clip(islePath(z,.95));for(let i=0;i<4;i++){let a=i*1.7+z.seed,x=z.x+z.rx*.2*Math.cos(a),y=z.y+z.ry*.2*Math.sin(a);c.strokeStyle=landArt.dark(z.base,.55);c.lineWidth=5;c.beginPath();c.moveTo(x,y);const pts=[[x,y]];for(let j=0;j<8;j++){a+=Math.sin(j*2.3+i)*.5;x+=Math.cos(a)*34;y+=Math.sin(a)*27;pts.push([x,y]);c.lineTo(x,y)}c.stroke();c.strokeStyle=z.accent;c.globalAlpha=.25+.3*Math.max(0,Math.sin(t/1100+i*2+z.i));c.lineWidth=2;c.beginPath();for(const q of pts)c.lineTo(...q);c.stroke();c.globalAlpha=1}c.restore()
 }
 if(near.includes(S.islands[0])){c.fillStyle='#4a342466';c.beginPath();c.arc(0,730,64,0,7);c.fill();c.strokeStyle='#f0e0c055';c.lineWidth=3;c.setLineDash([9,9]);for(const r of [52,78]){c.beginPath();c.arc(0,730,r,0,7);c.stroke()}c.setLineDash([])}
 // Círculos de vento.
 for(const f of S.ferries)for(const q of [f.from,f.to])if(Math.abs(q[0]-p.x)<760&&Math.abs(q[1]-p.y)<700)for(let i=0;i<3;i++){const k=(t/1500+i/3)%1,a=t/330+i*2;c.strokeStyle='#dff8ff';c.globalAlpha=.75*(1-k);c.lineWidth=3;c.beginPath();c.arc(q[0],q[1],8+k*32,a%6.283,a%6.283+4.4);c.stroke();c.globalAlpha=1}
}
function terraBridge(b,t,state,live){
 const e=terraGap(b),[mx,my]=e.at(.5);if(Math.abs(mx-p.x)>900||Math.abs(my-p.y)>820)return
 const w=b.line[4],steps=Math.max(3,Math.round(e.n*(e.z-e.a)/30)),pat=seaPattern(live?terraLive:terraStone,live?1441:1440)
 for(let i=0;i<=steps;i++){
  const k=e.a+(e.z-e.a)*i/steps;let [x,y]=e.at(k),fall=0,alpha=1,size=1
  if(live){
   if(!state.up){const q=Math.max(0,Math.min(1,(28000-state.back)/1400-Math.abs(i-steps/2)/steps*.6));fall=q*150;alpha=1-q;if(state.back<2200)alpha=Math.max(alpha,1-state.back/2200),size=.5+.5*alpha,fall=0}
   else if(state.shake&&!calmMotion.matches){x+=Math.sin(t/31+i*2)*3;y+=Math.cos(t/27+i)*3}
   else y+=Math.sin(t/700+i*.8)*3
  }
  if(alpha<=.02)continue
  c.save();c.globalAlpha=alpha;c.translate(x+fall*.3,y+fall);c.rotate(Math.atan2(-e.px,e.py)-Math.PI/2+(i%2?.05:-.05)+fall*.01);c.scale(size,size);c.fillStyle='#1c1420';c.fillRect(-w+9,-13+12,w*2,28);c.fillStyle=live?'#4a3c28':'#5a4a3c';c.fillRect(-w+4,-13+6,w*2,28);c.fillStyle=pat;c.fillRect(-w,-14,w*2,28);c.strokeStyle=live?(state.shake?'#ff5a3a':'#c8e07a'):'#e8d8bc66';c.lineWidth=2;c.strokeRect(-w,-14,w*2,28);c.restore()
 }
 c.globalAlpha=1
}
// ---- Vida.
const terraDino=(kind,x,y,t,dir,scale=1,run=true)=>{const f=isleArt.frames(kind)[run?Math.floor(t/100+x*.02)%4:Math.floor(t/300+x)%4];oval(x,y,13*scale,4*scale,'#08101f55');c.save();c.translate(x,y-(run?Math.abs(Math.sin(t/90+x*.03))*3:0));c.scale(dir,1);landScene.paint(f.image,0,0,f.foot,scale);c.restore()}
function terraLife(t,far){
 const S=rules.terra,list=[]
 // Manadas dão a volta na savana e nas samambaias; quem chega perto faz todo mundo correr.
 for(const [n,kind,count] of [[1,'trice',7],[2,'estego',5],[9,'trice',4]]){
  const z=S.islands[n];if(far(z.x,z.y,1100))continue
  for(let i=0;i<count;i++){
   const a=t/(17000+n*900)+i*.17+(i%2)*.05,k=.62+(i%3)*.1;let x=z.x+z.rx*k*Math.cos(a),y=z.y+z.ry*k*Math.sin(a);const d=Math.hypot(x-p.x,y-p.y),s=Math.max(0,1-d/130);if(s){x+=(x-p.x)/(d||1)*s*60;y+=(y-p.y)/(d||1)*s*60}
   if(far(x,y)||!S.solid(x,y))continue;const dx=-Math.sin(a)*z.rx*.84-Math.cos(a)*z.ry*.54;list.push({x,y,service:true,paint:(u,v)=>{terraDino(kind,u,v,t,dx>0?-1:1,i%3===2?.5:.8);if(s||i%2===0)for(let j=0;j<3;j++){const q=(t/500+j/3+i)%1;c.globalAlpha=.35*(1-q);oval(u+(dx>0?-1:1)*(13+q*17),v-q*9,4+q*5,3+q*3,'#d8c8a0');c.globalAlpha=1}}})
  }
 }
 // Pterossauros em círculos altos, com sombra no chão.
 const X=Math.round(p.x/640),Y=Math.round(p.y/640)
 for(let i=X-1;i<=X+1;i++)for(let j=Y-1;j<=Y+1;j++){const seed=Math.abs(Math.sin(i*71.3+j*193.7)*24137.1)%1;if(seed>.6)continue;for(let n=0;n<2;n++){const k=t/(3900+seed*2500)*(n?-1:1)+seed*9+n*3,x=i*640+(190+n*50)*Math.cos(k),y=j*640+(140+n*40)*Math.sin(k),dir=(n?1:-1)*Math.sin(k)>0?-1:1;list.push({x,y,service:true,paint:(u,v)=>{c.globalAlpha=.2;oval(u,v,19,5,'#04101c');c.globalAlpha=1;const h=128+n*24,w=Math.sin(t/210+seed*30+n)*11,f=n?'#8a5a4a':'#a0684a';for(const q of [-1,1])for(let m=0;m<26;m++)box(u+q*m,v-h-Math.round(w*Math.sin(m/26*1.9))-(m>18?0:2),2,Math.max(2,9-m*.3),m%7?f:'#6a3c30');box(u-4,v-h-3,8,8,f);box(u+dir*-13-4,v-h-6,11,4,f);box(u+dir*-21-3,v-h-5,8,2,'#ffe0a0');box(u+dir*-5-3,v-h-10,8,3,'#d8603c')}})}}
 // Gêiseres, em turnos.
 {const z=S.islands[5];if(!far(z.x,z.y,1050))for(let i=0;i<6;i++){const a=i*1.05+z.seed,x=z.x+z.rx*(.35+i%2*.33)*Math.cos(a),y=z.y+z.ry*(.35+i%2*.33)*Math.sin(a),k=(t+i*2300)%9000;list.push({x,y,service:true,paint:(u,v)=>{oval(u,v,15,6,'#3a4a50');oval(u,v-1,10,4,'#8ae0e8');if(k<2600){const f=Math.sin(Math.min(1,k/2600)*Math.PI),h=95*f;for(let j=0;j<h;j+=4)box(u-4-j*.05+Math.sin(j/8+t/90)*2,v-j,8+j*.1,4,j%12?'#c8f8ffcc':'#ffffff');for(let j=0;j<9;j++){const q=(t/600+j/9)%1;c.globalAlpha=.5*(1-q)*f;oval(u+Math.sin(j*2)*19*q,v-h-9+q*31,7+q*9,5+q*6,'#f0ffff');c.globalAlpha=1}}else if(k>8200)for(let j=0;j<4;j++)oval(u-7+j*5,v-2-Math.random()*4,2,2,'#e8ffff')}})}}
 // Vulcão no Coração de Magma: fumaça sempre, erupção de vez em quando.
 {const z=S.islands[8],x=z.x-120,y=z.y-130;if(!far(x,y,1000))list.push({x,y,wide:140,service:true,paint:(u,v)=>{for(let j=0;j<105;j+=3){const w=95-j*.68;box(u-w,v-j,w*2,3,j%9?'#3c2a2e':'#4a3438')}for(let j=0;j<74;j+=3)box(u-6+Math.sin(j/11+t/900)*7,v-104+j,9,3,j%2?'#ff7a2c':'#ffb03a');oval(u,v-104,24,7,'#ff8a2c');oval(u,v-105,15,4,'#ffe07a');glow(u,v-104,95,'#ff6a2466');for(let j=0;j<7;j++){const q=(t/4200+j/7)%1;c.globalAlpha=.4*(1-q);oval(u+Math.sin(q*4+j)*17+q*42,v-113-q*95,11+q*25,8+q*15,'#5a4a50');c.globalAlpha=1}const e=t%23000;if(e<3600)for(let j=0;j<16;j++){const q=((e+j*190)%1500)/1500,vx=(j%2?1:-1)*(17+j*9%67);box(u+vx*q,v-108-Math.sin(q*Math.PI)*(65+j%5*15)+q*45,5,5,j%2?'#ffb03a':'#ff5a2c')}}})}
 // Cristais que cantam: anéis de som.
 {const z=S.islands[6];if(!far(z.x,z.y,1000))for(let i=0;i<4;i++){const a=i*1.57+z.seed,x=z.x+z.rx*.5*Math.cos(a),y=z.y+z.ry*.5*Math.sin(a);list.push({x,y,service:true,paint:(u,v)=>{const hue=['#ffb8f0','#b8e8ff','#fff0a8','#c8ffd8'][i];for(let j=0;j<3;j++){const q=(t/2100+j/3+i*.2)%1;c.globalAlpha=.6*(1-q);c.strokeStyle=hue;c.lineWidth=2;c.beginPath();c.ellipse(u,v-21,8+q*45,4+q*23,0,0,7);c.stroke()}c.globalAlpha=1;landScene.paint(landScene.prop(z.art,'cristal',i),u,v,8,.8+.03*Math.sin(t/300+i))}})}}
 // Pescoçudo gigante atravessa ao longe, atrás do acampamento.
 {const k=(t/52000)%1.3;if(k<1){const x=-1250+k*2500,y=395+Math.sin(k*9)*13;if(!far(x,y,1000))list.push({x,y,wide:180,service:true,paint:(u,v)=>{const s=Math.sin(t/420)*4;c.globalAlpha=.9;v+=74;for(const q of [-33,-13,23,41])box(u+q+(q%2?s:-s),v-55,14,55,'#4a5a5a');oval(u+4,v-67,62,27,'#5a6c6a');oval(u+4,v-56,49,15,'#7a8c84');for(let j=0;j<30;j++)oval(u+58+j*1.7,v-75-j*3.1+Math.sin(j*.13)*9,11-j*.2,9-j*.17,'#5a6c6a');oval(u+117,v-172,16,9,'#5a6c6a');box(u+121,v-176,3,3,'#ffe07a');for(let j=0;j<20;j++)oval(u-55-j*4,v-66+j*1.6+s*j*.1,13-j*.55,10-j*.45,'#5a6c6a');c.globalAlpha=1}})}}
 return list
}
const terraProps=new Map()
function terraPropsOf(z){
 if(terraProps.has(z.i))return terraProps.get(z.i)
 const S=rules.terra,random=(()=>{let s=z.i*5381+29;return()=>(s=s*16807%2147483647)/2147483647})(),list=[],busy=[...Object.values(S.gates),...S.treasures,...S.ferries.flatMap(f=>[f.from,f.to].map(([x,y])=>({x,y}))),{x:S.passage.exit[0],y:S.passage.exit[1]}],roads=[...S.stone,...S.living]
 for(let k=0;k<700&&list.length<(z.i?20:12);k++){const a=random()*6.283,r=.18+random()*.68,x=Math.round(z.x+z.rx*r*Math.cos(a)),y=Math.round(z.y+z.ry*r*Math.sin(a));if(!S.solid(x,y)||roads.some(b=>rules.realmTools.segment(x,y,[...b.line.slice(0,4),40]))&&r>.5||busy.some(q=>Math.hypot(q.x-x,q.y-y)<78)||list.some(q=>Math.hypot(q.x-x,q.y-y)<62)||z.colossus&&Math.hypot(z.x-x,z.y-y)<125)continue;if(!z.i&&(Math.hypot(x,y-730)<115||S.folk.some(n=>[...n.day,...n.night].some(q=>Math.hypot(q[0]-x,q[1]-y)<48))||S.buildings.some(b=>Math.hypot(b[1]-x,b[2]-y)<92)))continue;list.push({x,y,k:list.length})}
 const out=list.map(q=>{const name=z.props[q.k%z.props.length];return {x:q.x,y:q.y,paint(x,y){const t=state.now,sway=['samambaia','palma','acacia','toro','flor'].includes(name)&&!calmMotion.matches;c.save();c.translate(x,y);if(sway)c.transform(1,0,Math.sin(t/900+q.x*.02)*.03,1,0,0);landScene.paint(landScene.prop(z.art,name,q.k),0,0,8);c.restore();if(['vulcao','braseiro','cristal','ametista','runa','presas','cogumelo'].includes(name))glow(x,y-24,26+4*Math.sin(t/420+q.k),z.accent+'44')}}})
 terraProps.set(z.i,out);return out
}
function terraObjects(t){
 const S=rules.terra,list=[],far=(x,y,n=760)=>Math.abs(x-p.x)>n||Math.abs(y-p.y)>n,night=seaNight(t),e=state.isle?.event
 list.push(...terraLife(t,far));for(const z of S.islands)if(!far(z.x,z.y,1150))for(const o of terraPropsOf(z))if(!far(o.x,o.y))list.push(o)
 // Aviso na cabeça das pontes vivas.
 for(const b of S.living){const q=S.bridgeAt(b.i,t),g=terraGap(b);for(const k of [g.a-.03,g.z+.03]){const [x,y]=g.at(k);if(far(x,y))continue;list.push({x,y,service:true,paint:(u,v)=>{const f=q.up?q.shake?'#ff5a3a':'#a8e07a':'#8a8a9a';for(const s of [-1,1]){box(u+s*25-3,v-29,6,29,'#5a4a3c');glow(u+s*25,v-33,12+3*Math.sin(t/200),f+'88');oval(u+s*25,v-33,4,4,f)}if(Math.hypot(x-p.x,y-p.y)<150)title(u,v-44,q.up?q.shake?'A ponte vai cair!':'Ponte firme · '+Math.ceil(q.left/1000)+' s':'Refaz em '+Math.ceil(q.back/1000)+' s',f)}})}}
 for(const f of S.ferries)for(const [q,to] of [[f.from,f.b],[f.to,f.a]])if(!far(...q)){const near=Math.hypot(q[0]-p.x,q[1]-p.y)<=42;list.push({x:q[0],y:q[1],service:true,paint:(u,v)=>{for(let i=0;i<11;i++){const k=(t/900+i/11)%1,a=i*2.4+t/260;c.globalAlpha=.7*(1-k);box(u+Math.cos(a)*(17-k*5),v-k*78+Math.sin(a)*6,2,7,'#e8fbff')}c.globalAlpha=1;title(u,v-52,(near?'[P] ':'≋ ')+S.islands[to].name,near?'#89ffbf':'#dff6ff')}})}
 for(const s of S.treasures)if(!far(s.x,s.y)){const done=state.isle?.digs.includes(s.i),near=Math.hypot(s.x-p.x,s.y-p.y)<=34;list.push({x:s.x,y:s.y-6,paint:(u,v)=>{const {image,foot}=terraArt.totem();oval(u,v,22,6,'#08101f66');landScene.paint(image,u,v,foot);if(done){for(let i=0;i<3;i++)for(const q of [-1,1])box(u+q*6-2,v-24-i*21,4,3,'#8affd8');glow(u,v-42,46+5*Math.sin(t/500),'#8affd855')}if(near&&!done)title(u,v-92,'[P] Despertar','#89ffbf')}})}
 for(const [id,g] of Object.entries(S.gates))if(!far(g.x,g.y,900))list.push({x:g.x,y:g.y,wide:120,paint:(u,v)=>{const {image,foot}=id==='espinha'?terraArt.maw():terraArt.hand(),near=Math.hypot(g.x-p.x,g.y-p.y)<=95;oval(u,v,64,14,'#08101f66');landScene.paint(image,u,v,foot);glow(u,v-(id==='espinha'?20:42),66+8*Math.sin(t/600),id==='espinha'?'#c85ac855':'#ffc85a66');title(u,v+20,(near?'[P] ':'')+seaGates[id].name,near?'#89ffbf':gold)}})
 if(!far(0,690,1100)){
  for(const [name,x,y,w,h] of S.buildings)list.push({x,y:y+h,wide:90,paint:(u,v)=>{oval(u,v,w+6,12,'#08101f66');const {image,foot}=terraArt.building(name);landScene.paint(image,u,v,foot);if(name==='forjaosso'){glow(u-17,v-14,34+7*Math.sin(t/140),'#ff8a2c88');if((t/90|0)%7===0)for(let i=0;i<5;i++)box(u+21+Math.sin(i*9+t)*13,v-26-i*5,2,2,'#ffe07a')}if(night>.05)glow(u,v-22,44*night,'#ffb84a77')}})
  // A fogueira, a roda de tambores e a dança.
  list.push({x:0,y:730,service:true,paint:(u,v)=>{oval(u,v,31,11,'#3a2a24');for(let i=0;i<9;i++){const a=i*.7;oval(u+27*Math.cos(a),v+9*Math.sin(a),6,4,'#8a7a6a')}for(let i=0;i<13;i++){const h=21+17*Math.abs(Math.sin(t/160+i*1.9))+(i===6?17:0)-Math.abs(i-6)*3;box(u-19+i*3,v-3-h,4,h,i%3?'#ff6a2c':'#ffb03a');if(i>3&&i<9)box(u-18+i*3,v-3-h*.55,3,h*.55,'#fff0a0')}glow(u,v-19,95+15*Math.sin(t/170)+night*45,'#ff9a3c77');for(let i=0;i<8;i++){const q=(t/1500+i/8)%1;c.globalAlpha=1-q;box(u+Math.sin(q*7+i*2)*17,v-35-q*85,2,2,'#ffd86a')}c.globalAlpha=1}})
  for(let i=0;i<4;i++){const a=2.2+i*.42,x=92*Math.cos(a),y=730+74*Math.sin(a);list.push({x,y,service:true,paint:(u,v)=>{const k=Math.sin(t/170+i*1.6);oval(u,v,10,3,'#08101f66');landScene.paint(landScene.person('chefe',(i%2)+1),u,v-(k>.4?1:0),6,1.05);box(u+7,v-13,13,13,'#a8583a');oval(u+13,v-13,7,3,'#f0e0c0');box(u+6+(k>0?2:7),v-19-(k>0?0:4),2,7,'#8a5c38');if(k>.93){c.globalAlpha=.6;c.strokeStyle='#ffe0a0';c.beginPath();c.ellipse(u+13,v-15,13,6,0,0,7);c.stroke();c.globalAlpha=1}}})}
  const dancers=night>.15||e?.kind==='nomade'?6:2;for(let i=0;i<dancers;i++){const a=t/1700+i*6.283/dancers,x=66*Math.cos(a),y=730+54*Math.sin(a);list.push({x,y,service:true,paint:(u,v)=>{const h=Math.abs(Math.sin(t/150+i))*6;oval(u,v,9,3,'#08101f55');c.save();c.translate(u,v-h);c.rotate(Math.sin(t/220+i)*.12);landScene.paint(landScene.person(i%3?'chefe':'xama',i%3),0,0,6,1.1);c.restore()}})}
  // Filhotes brincam de pega com as crianças.
  for(let i=0;i<3;i++){const k=t/(2100+i*200)+i*2.1,x=-60+70*Math.cos(k),y=815+27*Math.sin(k*1.3);list.push({x,y,service:true,paint:(u,v)=>{if(i===1){oval(u,v,7,3,'#08101f55');landScene.paint(landScene.person('crianca',0),u,v-Math.abs(Math.round(Math.sin(t/90)*3)),6,1.05)}else terraDino(i?'trice':'raptor',u,v,t,-Math.sin(k)>0?-1:1,.42)}})}
  if(e?.kind==='nomade')for(let i=0;i<3;i++)list.push({x:235+i*9,y:735+i*31,service:true,paint:(u,v)=>{terraDino('trice',u,v,t,1,1,false);box(u-3,v-39,21,11,['#c8583a','#4a7a8a','#c8a04a'][i]);box(u,v-45,15,7,'#e8d8b0')}})
  list.push(...islesFolk(t))
 }
 for(const q of seaLights())if(!far(q.x,q.y)){const near=Math.hypot(q.x-p.x,q.y-p.y)<=40;list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{const {image,foot}=terraArt.meteor();landScene.paint(image,u,v,foot);glow(u,v-13,36+5*Math.sin(t/200+q.i),'#ff8a3c88');for(let i=0;i<3;i++){const k=(t/1300+i/3+q.i*.1)%1;c.globalAlpha=.4*(1-k);oval(u+Math.sin(k*5+i)*5,v-21-k*31,4+k*6,3+k*4,'#8a7a80');c.globalAlpha=1}if(near)title(u,v-34,'[P] Recolher','#89ffbf')}})}
 return list
}
// ---- Expedições.
function terraHallFloor(t){
 const r=state.isle?.run,h=r?.hall??0,S=rules.terra;terraAbyss(t,0,0)
 for(let i=0;i<16;i++){const a=i*.393+t/50000,x=430*Math.cos(a),y=290*Math.sin(a)+Math.sin(t/900+i)*7;c.fillStyle='#2a2030';c.beginPath();c.ellipse(x+6,y+9,17+i%4*7,12+i%3*5,i,0,7);c.fill();c.fillStyle='#5a4a54';c.beginPath();c.ellipse(x,y,17+i%4*7,12+i%3*5,i,0,7);c.fill()}
 planked(roomPath('terra'+h,S.halls[h].open),seaPattern(terraFloors[h],1450+h),['#3a3038','#4a3a2c','#2a2448','#2a1830','#4a4434'][h],['#9a8078','#f0e0c0','#ffb8f0','#ff8ae0','#ffc85a'][h],h===4?54:36)
 if(h===0){c.strokeStyle='#1a141c88';c.lineWidth=2;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-240+i*80,-117);c.lineTo(-240+i*80,117);c.stroke()}for(let j=0;j<4;j++){c.beginPath();c.moveTo(-240,-117+j*78);c.lineTo(240,-117+j*78);c.stroke()}}
 if(h===2){c.globalAlpha=.4;c.strokeStyle='#ffb8f0';c.lineWidth=3;for(let i=0;i<3;i++){const k=(t/1800+i/3)%1;c.beginPath();c.arc(0,0,30+k*120,0,7);c.stroke()}c.globalAlpha=1}
 if(h===3){c.globalAlpha=.5;for(let i=0;i<9;i++){c.fillStyle='#1a0c1c';c.beginPath();c.ellipse(150*Math.cos(i*.7),88*Math.sin(i*.7),17,9,0,0,7);c.fill()}c.globalAlpha=1}
 if(h===4){c.strokeStyle='#ffc85a';for(let i=0;i<7;i++){const a=.3+i*.42;c.globalAlpha=.25+.25*Math.max(0,Math.sin(t/800+i));c.lineWidth=5;c.beginPath();c.moveTo(0,-90);c.quadraticCurveTo(150*Math.cos(a),60*Math.sin(a),300*Math.cos(a),190*Math.sin(a));c.stroke()}c.globalAlpha=1;if(r?.phase===4)for(let i=0;i<8;i++){const a=(t/420+i*.785)%6.283;c.globalAlpha=.5;c.strokeStyle='#ffe0a0';c.lineWidth=4;c.beginPath();c.arc(0,20,30+i*17,a,a+2.2);c.stroke();c.globalAlpha=1}}
 seaHazards(r,t,roomPath('terra'+h,S.halls[h].open))
}
function terraHallObjects(t){
 const r=state.isle?.run,h=r?.hall??0,list=[],Z=rules.terra.islands,put=(z,n,x,y,k=.9)=>list.push({x,y,service:true,paint:(u,v)=>landScene.paint(landScene.prop(z.art,n,Math.abs(x)%3),u,v,8,k)})
 if(h===0)for(const [x,y] of [[-215,-108],[215,-108],[-215,108],[215,108]])put(Z[7],'costela',x,y)
 if(h===1)for(const [x,y] of [[-190,-92],[190,-92],[-190,92],[190,92]])put(Z[7],'ossotita',x,y,.8)
 if(h===2)for(const [x,y] of [[-190,-60],[190,-60],[-190,60],[190,60]])put(Z[6],'ametista',x,y)
 if(h===3)for(const [x,y] of [[-185,-88],[185,-88],[-185,88],[185,88],[0,-128]])put(Z[11],'presas',x,y)
 if(h===4)for(const q of [-1,1])for(const x of [175,275])put(Z[9],'menir',q*x,-98+(x-175)*.7,1)
 for(const q of r?.props||[])if(q.kind==='pilar')list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{oval(u,v,25,9,'#08101f77');if(q.on){for(let j=0;j<78;j+=6)box(u-17+j%12*.3,v-j-6,34,6,j%12?'#8a7a64':'#a08c72');oval(u,v-80,21,7,'#b8a488');glow(u,v-44,34,'#ffe0a033')}else for(let j=0;j<7;j++)oval(u-19+j*6,v-3-j%3*4,7,5,j%2?'#8a7a64':'#6a5c4a')}})
 return list
}
function terraSky(w,h,t){
 const S=rules.terra
 if(p.room>=rules.realmTools.EXPEDITION){const q=state.isle?.run?.hall??0;return landSky(w,h,t,{accent:['#c8a88a','#ffe0b0','#ffb8f0','#ff8ae0','#ffc85a'][q],weather:['poeira','poeira','estrela','esporo','brasa'][q]})}
 const z=S.at(p.x,p.y),e=state.isle?.event;if(z)landSky(w,h,t,z);else landSky(w,h,t,{accent:'#d8b8e0',weather:'poeira'})
 // Meteoros riscam o céu durante a chuva; fora dela, só um de vez em quando.
 const rain=e?.kind==='meteoros'&&!e.done,n=rain?7:1;for(let i=0;i<n;i++){const cycle=rain?1900+i*370:11000,k=((t+i*811)%cycle)/1100;if(k>1)continue;const s=Math.floor((t+i*811)/cycle)*37+i*53,x=w*((s%100)/100)+k*150-75,y=-20+k*h*(rain?.95:.5);c.globalAlpha=1-k*.4;for(let j=0;j<12;j++)box(x-j*3,y-j*7,5-j*.35,6,j<3?'#fff0a0':j<7?'#ffb03a':'#ff6a2c');glow(x,y,21,'#ffb03aaa')}
 c.globalAlpha=1
}
function terraMini(ctx,big){
 const S=rules.terra,t=state.now;if(big){ctx.fillStyle='#2a1c34';for(const z of S.islands){ctx.save();ctx.translate(26,46);ctx.fill(islePath(z,1.03));ctx.restore()}}
 ctx.lineCap='butt';for(const b of S.stone){const [x,y,u,v]=b.line;ctx.strokeStyle='#c8b090';ctx.lineWidth=40;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 for(const b of S.living){const [x,y,u,v]=b.line,q=S.bridgeAt(b.i,t);ctx.strokeStyle=q.up?q.shake?'#ff5a3a':'#a8d05a':'#5a4a64';ctx.lineWidth=30;ctx.setLineDash([42,24]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.setLineDash([])}
 if(big)for(const f of S.ferries){const mx=(f.from[0]+f.to[0])/2,my=(f.from[1]+f.to[1])/2-190;ctx.strokeStyle='#4a7a9a88';ctx.lineWidth=11;ctx.setLineDash([24,30]);ctx.beginPath();ctx.moveTo(...f.from);ctx.quadraticCurveTo(mx,my,...f.to);ctx.stroke();ctx.setLineDash([])}
 for(const z of S.islands){ctx.fillStyle=landArt.dark(z.base,.2);ctx.fill(islePath(z,1));ctx.fillStyle=z.light;ctx.fill(islePath(z,.93))}
}
realmDraw.terra={floor:terraFloor,hallFloor:terraHallFloor,objects:terraObjects,hallObjects:terraHallObjects,sky:terraSky,mini:terraMini,marks:'¡',hop:'≋',back:'#2a1c34',
 gate(u,v,t){const {image,foot}=terraArt.rift();oval(u,v,49,12,'#08101f77');landScene.paint(image,u,v,foot);glow(u,v-42,60+7*Math.sin(t/400),'#ff8a3c66');for(let i=0;i<7;i++){const k=(t/1700+i/7)%1;c.globalAlpha=1-k;box(u-13+(i*37%26),v-11-k*80,2,3,'#ffc87a')}c.globalAlpha=1},
 shape:()=>inIsles()?null:roomPath('terra'+(state.isle?.run?.hall??0),rules.terra.halls[state.isle?.run?.hall??0].open),
 map:{k:.186,cy:238,paper:'#d8c0a0',lore(g){g.strokeStyle='#8a5a4a33';g.lineWidth=2;for(let i=0;i<26;i++){let x=i*131%640,y=i*89%460,a=i;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){a+=Math.sin(j*3+i);x+=Math.cos(a)*19;y+=Math.sin(a)*19;g.lineTo(x,y)}g.stroke()}}}}
