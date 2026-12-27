// Profundezas durante o jogo: salões, paredes, trilhos, escuridão e a vida de cada bioma.
// Dados em deep.js, corpos em deep-art.js. A escuridão usa o véu de umbra-draw.js.
{const S=rules.deep;rooms[S.room]=S.name;for(const z of S.islands)z.art={...z,i:700+z.i};for(const k of ['leviata','martelo','minhocamae','tita','barao','breu'])tallBosses.add(k)
Object.assign(seaText,{fundo:{home:'“Lá fora tem luz de sobra. Leve um pouco de escuro para lembrar da gente.”',out:['O ar que sai é frio e cheira a pedra molhada. Bem no fundo, alguém bate um martelo.'],none:'Você tem o Coração de Pedra. A montanha dorme mais tranquila.',rest:'Descansar no salão do capataz',digs:'Veios raros minerados: ',trader:'Caravana do Fundo',away:'Em algum túnel. Ela chega de tempos em tempos.'}})}
const deepPaths=new Map()
function deepPath(z,k=1){const key=z.i+'/'+k;if(!deepPaths.has(key)){const path=new Path2D();for(let i=0;i<120;i++)path.lineTo(...rules.deep.shore(z,i*Math.PI/60,k));path.closePath();deepPaths.set(key,path)}return deepPaths.get(key)}
const deepTunnel={ground:'placa',base:'#3a3338',light:'#5a5056',accent:'#ffc86a',props:[]}
let deepWalls=null
function deepWall(){
 // Paredes de rocha atrás de cada salão, pintadas uma vez em meio tamanho.
 if(deepWalls)return deepWalls
 const S=rules.deep,pad=110,w=(S.W+pad)*2,h=(S.H+pad)*2,cv=document.createElement('canvas');cv.width=w/2;cv.height=h/2;const g=cv.getContext('2d');g.scale(.5,.5);g.translate(w/2,h/2);g.lineCap='round'
 const HIGH=78,tube=(t,f,k)=>{g.strokeStyle=f;g.lineWidth=t.line[4]*2+k;g.beginPath();g.moveTo(t.line[0],t.line[1]);g.lineTo(t.line[2],t.line[3]);g.stroke()}
 for(let i=HIGH;i>=0;i-=3){
  const k=i/HIGH,tone=k>.93?.1:.34+.4*(1-k)
  g.save();g.translate(-.7*i,-1.088*i)
  for(const t of S.tunnels)tube(t,k>.93?'#6a6068':landArt.dark('#5a5058',tone),k>.93?20:14)
  for(const z of S.islands){g.fillStyle=k>.93?landArt.mix(z.light,'#8a7e84',.45):landArt.dark(landArt.mix(z.base,'#5a5058',.4),tone-.12);g.strokeStyle=g.fillStyle;g.lineWidth=13;const q=deepPath(z);g.fill(q);g.stroke(q)}
  g.restore()
 }
 // Estrias e pedras na parede.
 g.globalCompositeOperation='source-atop';for(let i=0;i<9000;i++){const x=-w/2+(i*7919)%w,y=-h/2+(i*6101)%h;g.fillStyle=i%3?'#14101a40':'#d8ccd01c';g.fillRect(x,y,5+i%9,3+i%4)}
 return deepWalls={cv,x:-w/2,y:-h/2,w,h}
}
function deepFloor(t){
 const S=rules.deep,seen=S.islands.filter(z=>Math.abs(z.x-p.x)<z.rx+820&&Math.abs(z.y-p.y)<z.ry+780),line=([x,y,u,v],w,f,dash)=>{c.strokeStyle=f;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 c.fillStyle='#120e16';c.fillRect(p.x-900,p.y-800,1800,1600);c.lineCap='butt'
 for(let i=0;i<70;i++){const x=Math.floor((p.x-800)/1600)*1600+(i*431)%1600,y=Math.floor((p.y-700)/1400)*1400+(i*277)%1400;c.fillStyle=i%2?'#1c1622':'#0c0910';for(const [a,b] of [[0,0],[1600,0],[0,1400],[1600,1400]])if(Math.abs(x+a-p.x)<860&&Math.abs(y+b-p.y)<760)c.fillRect(x+a,y+b,17+i%23,9+i%13)}
 // Trilhos cavados na rocha.
 for(const f of S.ferries){const q=[...f.from,...f.to];line(q,34,'#07050a');line(q,28,'#231c26')}
 const wall=deepWall();c.drawImage(wall.cv,wall.x,wall.y,wall.w,wall.h);c.lineCap='round'
 const near=S.tunnels.filter(({line:[x,y,u,v]})=>Math.min(x,u)-p.x<860&&p.x-Math.max(x,u)<860&&Math.min(y,v)-p.y<760&&p.y-Math.max(y,v)<760)
 for(const q of near){line(q.line,q.line[4]*2+7,'#1a141c');line(q.line,q.line[4]*2,seaPattern(deepTunnel,1700));line(q.line,q.line[4]*.9,'#7a6c6a22')}
 for(const z of seen){const path=deepPath(z);c.strokeStyle='#17121a';c.lineWidth=9;c.stroke(path);c.fillStyle=seaPattern(z,1701+z.i);c.fill(path)}
 // Encontro de túnel e salão, sem linha dura.
 for(const q of near)for(const [n,x,y,u,v] of [[q.a,...q.line.slice(0,4)],[q.b,q.line[2],q.line[3],q.line[0],q.line[1]]]){const z=S.islands[n],k=.9;let e=0;while(e<1&&S.on(z,x+(u-x)*e,y+(v-y)*e,k))e+=.02;const X=x+(u-x)*e,Y=y+(v-y)*e,g=c.createRadialGradient(X,Y,5,X,Y,q.line[4]*1.5);g.addColorStop(0,z.base+'dd');g.addColorStop(1,z.base+'00');c.fillStyle=g;c.beginPath();c.arc(X,Y,q.line[4]*1.5,0,7);c.fill()}
 for(const z of seen)deepGround(z,t)
 for(const f of S.ferries){const [x,y]=f.from,[u,v]=f.to,n=Math.hypot(u-x,v-y),a=-(v-y)/n,b=(u-x)/n;if(Math.min(x,u)-p.x>860||p.x-Math.max(x,u)>860||Math.min(y,v)-p.y>760||p.y-Math.max(y,v)>760)continue;line([x,y,u,v],25,'#5a402a',[5,13]);for(const q of [-7,7]){line([x+a*q,y+b*q,u+a*q,v+b*q],4,'#2a2630');line([x+a*q,y+b*q-1,u+a*q,v+b*q-1],2,'#a8a8b8')}}
 c.setLineDash([])
}
// Marcas no chão de cada bioma: veios, poças, rachaduras de lava, marcas de batida do coração.
function deepGround(z,t){
 const hot=[14,24].includes(z.i),wet=[7,16,19].includes(z.i),S=rules.deep
 c.save();c.clip(deepPath(z))
 const g=c.createRadialGradient(z.x,z.y,z.ry*.5,z.x,z.y,z.rx*1.08);g.addColorStop(0,'#00000000');g.addColorStop(1,'#08050c88');c.fillStyle=g;c.fillRect(z.x-300,z.y-280,600,560)
 if(wet)for(let i=0;i<7;i++){const [x,y]=S.shore(z,i*.9+z.seed,.28+i%3*.24),f=[null,'#1a6a7a','#0c0810','#c8d8e8'][z.i===7?1:z.i===16?2:3];c.fillStyle=f+'aa';c.beginPath();c.ellipse(x,y,37+i%3*13,25+i%2*9,i,0,7);c.fill();c.strokeStyle=z.accent+'66';c.lineWidth=2;const k=(t/2600+i*.3)%1;c.globalAlpha=1-k;c.beginPath();c.ellipse(x,y,9+k*27,6+k*18,i,0,7);c.stroke();c.globalAlpha=1}
 else for(let i=0;i<8;i++){let [x,y]=S.shore(z,i*.785+z.seed,.24+i%3*.2),d=i*2.3+z.seed;const pts=[[x,y]];for(let j=0;j<6;j++){d+=Math.sin(j*2.1+i)*.7;x+=Math.cos(d)*25;y+=Math.sin(d)*20;pts.push([x,y])}for(const [f,w,k] of [[landArt.dark(z.base,.5),hot?11:5,1],[z.accent,hot?6:2,hot?.85:.16+.26*z.glow*(1+Math.sin(t/1100+i*2+z.i))]]){c.globalAlpha=k;c.strokeStyle=f;c.lineWidth=w;c.beginPath();for(const q of pts)c.lineTo(...q);c.stroke()}c.globalAlpha=1}
 if(z.i===24){const k=(t%1500)/1500;c.globalAlpha=.5*(1-k);c.strokeStyle='#ff5a3a';c.lineWidth=9*(1-k)+1;c.beginPath();c.ellipse(z.x,z.y,k*z.rx,k*z.ry,0,0,7);c.stroke();c.globalAlpha=1}
 if(z.i===0){c.strokeStyle='#ffd88a55';c.lineWidth=3;for(const r of [47,59]){c.beginPath();c.arc(z.x,z.y+16,r,0,7);c.stroke()}}
 c.restore()
}
const deepProps=new Map()
function deepPropsOf(z){
 if(deepProps.has(z.i))return deepProps.get(z.i)
 const S=rules.deep,random=(()=>{let s=z.i*4801+53;return()=>(s=s*16807%2147483647)/2147483647})(),list=[],{segment}=rules.realmTools,busy=[...S.treasures,...S.mouths.flatMap(m=>[m.exit,m.land]).map(([x,y])=>({x,y})),...S.ferries.flatMap(f=>[f.from,f.to].map(([x,y])=>({x,y})))]
 for(let k=0;k<900&&list.length<(z.i?12:8);k++){const a=random()*6.283,r=.3+random()*.6,[x,y]=S.shore(z,a,r);if(!S.solid(x,y)||S.tunnels.some(q=>segment(x,y,[...q.line.slice(0,4),q.line[4]+17]))&&r>.55||S.ferries.some(f=>segment(x,y,[...f.from,...f.to,34]))||busy.some(q=>Math.hypot(q.x-x,q.y-y)<74)||list.some(q=>Math.hypot(q.x-x,q.y-y)<78)||z.colossus&&Math.hypot(z.x-x,z.y-y)<115)continue
  if(!z.i&&(Math.hypot(x-z.x,y-z.y)<100||S.folk.some(n=>[...n.day,...n.night].some(q=>Math.hypot(q[0]-x,q[1]-y)<44))||S.buildings.some(b=>Math.hypot(b[1]-x,b[2]-y)<84)))continue
  list.push({x,y,k:list.length})}
 const glowing={escora:1,lampiaomina:1,cogumelao:1,lumen:1,juncolume:1,cristalao:1,ametista:1,diamante:1,fumarola:1,vulcao:1,forjaana:1,punhobasalto:1,runa:1,colunaana:1,veiocobre:1,totemvento:1}
 const out=list.map(q=>{const name=z.props[q.k%z.props.length],lit=glowing[name];return {x:q.x,y:q.y,lit,z,paint(x,y){const t=state.now;c.save();c.translate(x,y);if(['juncolume','samambaia','flor','palmafossil','raizpendente'].includes(name)&&!calmMotion.matches)c.transform(1,0,Math.sin(t/900+q.x*.02)*.035,1,0,0);landScene.paint(landScene.prop(z.art,name,q.k),0,0,8);c.restore();if(lit)glow(x,y-32,30+4*Math.sin(t/300+q.k),z.accent+'66')}}})
 deepProps.set(z.i,out);return out
}
// ---- Vida: uma cena própria para cada bioma.
function deepLife(t,far){
 const S=rules.deep,list=[],add=(x,y,paint,o)=>{if(!far(x,y))list.push({x,y,service:true,paint,...o})},spot=(z,a,r)=>S.shore(z,a,r),rise=(z,n,f)=>{for(let i=0;i<n;i++){const [x,y]=spot(z,i*2.399+z.seed,.2+.7*((i*37%100)/100));add(x,y,(u,v)=>f(u,v,i))}}
 const seen=n=>{const z=S.islands[n];return !far(z.x,z.y,900)&&z};let z
 // Gotas que caem do teto em todo lugar perto do herói.
 for(let i=0;i<9;i++){const g=Math.floor(t/1900+i*.37),x=Math.round(p.x/160)*160+((g*97+i*311)%900)-450,y=Math.round(p.y/160)*160+((g*61+i*173)%760)-380,k=(t/1900+i*.37)%1;if(!S.solid(x,y))continue;add(x,y,(u,v)=>{if(k<.55)box(u,v-190*(1-k/.55),2,7,'#a8d8f0aa');else{const q=(k-.55)/.45;c.globalAlpha=.6*(1-q);c.strokeStyle='#c8ecff';c.lineWidth=1;c.beginPath();c.ellipse(u,v,3+q*13,1+q*5,0,0,7);c.stroke();c.globalAlpha=1}},{floor:k>=.55})}
 // Vagonetes de carga cruzam os trilhos sem parar.
 for(const f of S.ferries)for(let n=0;n<2;n++){const k=(t/21000+n*.5+f.i*.17)%2,q=k<1?k:2-k,x=f.from[0]+(f.to[0]-f.from[0])*q,y=f.from[1]+(f.to[1]-f.from[1])*q;add(x,y,(u,v)=>{oval(u,v,29,7,'#04030866');landScene.paint(landScene.prop(S.islands[3].art,'vagao',n),u,v+Math.round(Math.sin(t/60)),8,.85);glow(u,v-40,21,'#ffd86a66')});umbraLamp(x,y,110,.7)}
 if(z=seen(2))for(let i=0;i<22;i++){const [x,y]=spot(z,i*2.4,.15+.75*(i*.37%1)),d=Math.hypot(x-p.x,y-p.y),q=Math.max(0,Math.min(1,(170-d)/110)),a=t/260+i;add(x+q*50*Math.cos(a),y+q*40*Math.sin(a),(u,v)=>{const h=130-q*70,w=q?Math.round(Math.sin(t/55+i)*5):0;c.fillStyle='#2a2034';c.beginPath();if(q){c.moveTo(u-11,v-h-w);c.lineTo(u,v-h+2);c.lineTo(u+11,v-h-w);c.lineTo(u,v-h+6)}else{c.ellipse(u,v-h,3,7,0,0,7)}c.fill();if(q)box(u-1,v-h+1,3,1,'#ff6a8a')})}
 if(z=seen(3))for(let i=0;i<3;i++){const [x,y]=spot(z,i*2.1+.5,.62),k=(t/700+i*.3)%1;add(x,y,(u,v)=>{oval(u,v,11,4,'#04030866');landScene.paint(landScene.person('mineira',i%2),u,v-(k<.2?3:0),6,1.2);if(k<.25)for(let j=0;j<5;j++)box(u+15+j*3-k*20,v-19-j*5+k*60,2,2,'#ffe07a');glow(u,v-36,24,'#ffe8a088')});umbraLamp(x,y,140,.8)}
 if(z=seen(4))rise(z,13,(u,v,i)=>{const k=(t/3600+i*.21)%1;c.globalAlpha=1-k;for(let j=0;j<4;j++)glow(u+Math.sin(k*5+j*2)*15,v-15-k*90-j*7,6,'#ff9ae0bb');c.globalAlpha=1})
 if(z=seen(5)){for(let i=0;i<4;i++){const [x,y]=spot(z,i*1.6+.7,.5),k=(t/4200+i*.25)%1;add(x,y,(u,v)=>{c.globalAlpha=(1-k)*.8;c.font='italic '+Math.round(13+k*9)+'px Georgia';c.textAlign='center';c.fillStyle='#d8f0ff';c.fillText(p.name+'…',u+k*40*(i%2?1:-1),v-60-k*50);c.globalAlpha=1})}rise(z,12,(u,v,i)=>{const k=(t/1500+i*.17)%1;c.globalAlpha=.5*Math.sin(k*Math.PI);box(u-60+k*140,v-30-i%5*13,17+i%9,1,'#d8f0ff');c.globalAlpha=1})}
 if(z=seen(6))rise(z,15,(u,v,i)=>{const k=Math.max(0,Math.sin(t/600+i*1.9));glow(u+9*Math.sin(t/900+i),v-31-9*Math.cos(t/700+i),5+7*k,'#b8e070aa')})
 if(z=seen(7))for(let i=0;i<11;i++){const a=t/7000*(i%2?1:-1)+i*.57,[x,y]=spot(z,a,.3+.55*(i*.41%1));add(x,y,(u,v)=>{c.globalAlpha=.6;oval(u,v,13,4,'#0a2a34');oval(u+(i%2?-13:13),v+Math.sin(t/160+i)*2,5,3,'#0a2a34');c.globalAlpha=1;box(u+(i%2?6:-7),v-1,2,2,'#7affea');glow(u,v,13,'#7affea44')},{floor:true})}
 for(const [n,f] of [[8,'#5ae0b8'],[12,'#ffffff'],[13,'#ffe8e0'],[17,'#f0c0ff'],[23,'#ffffff']])if(z=seen(n))rise(z,17,(u,v,i)=>{const k=Math.max(0,Math.sin(t/420+i*2.3));if(k>.3){c.globalAlpha=k;box(u-4*k,v-12,8*k+1,1,f);box(u,v-12-4*k,1,8*k+1,f);c.globalAlpha=1}})
 if(z=seen(9))for(let i=0;i<9;i++){const [x,y]=spot(z,i*2.4+1,.2+.65*(i*.43%1)),near=Math.hypot(x-p.x,y-p.y)<90,h=near?150:55+30*Math.sin(t/1700+i*2);add(x,y,(u,v)=>{box(u,v-190,1,190-h,'#e8e4f088');oval(u,v-h,5,4,'#e0d8e4');for(const q of [-1,1])for(let j=0;j<3;j++)box(u+q*(5+j),v-h-3+j*3,4,1,'#a89ab0');box(u-2,v-h+2,2,2,'#ff5a7a');box(u+1,v-h+2,2,2,'#ff5a7a')})}
 if(z=seen(10))for(let i=0;i<4;i++){const [x,y]=spot(z,i*1.57+.3,.56),k=(t/900+i*.4)%1;add(x,y,(u,v)=>{oval(u,v,29,9,'#4a3c2c');for(let j=0;j<5;j++)box(u-17+j*8,v-5-Math.sin(j)*3,5,3,'#ece2cc');if(k<.4)for(let j=0;j<4;j++)oval(u-9+j*6,v-5-k*30,3+k*6,2+k*4,'#c8b08a66')},{floor:true})}
 if(z=seen(11))for(let i=0;i<16;i++){const [x,y]=spot(z,i*2.4+t/26000,.15+.75*(i*.37%1));add(x,y,(u,v)=>{const h=55+17*Math.sin(t/1100+i*2);oval(u,v,6,2,'#04030855');c.globalAlpha=.8;oval(u,v-h,9+Math.sin(t/300+i)*2,6,'#60ffc8');for(let j=0;j<4;j++)box(u-6+j*4,v-h+5,1,9+Math.sin(t/200+j+i)*4,'#a0ffe0');c.globalAlpha=1;glow(u,v-h,27,'#60ffc877')});if(i%4===0)umbraLamp(x,y,120,.6,50)}
 if(z=seen(14))for(let i=0;i<8;i++){const [x,y]=spot(z,i*.785+.2,.38+.36*(i%2)),k=(t+i*1100)%6600;add(x,y,(u,v)=>{oval(u,v,17,6,'#1c0a0c');oval(u,v,12,4,'#ff7a2c');if(k<1700){const f=Math.sin(k/1700*Math.PI),h=77*f;for(let j=0;j<h;j+=4)box(u-7+Math.sin(j/9+t/70)*3,v-j,15-j*.13,5,j%12?'#ff7a2ccc':'#ffd86a');glow(u,v-h*.5,45*f+8,'#ff6a2c77')}});umbraLamp(x,y,k<1700?140:65,.8)}
 if(z=seen(15))for(let i=0;i<24;i++){const a=t/900*(i%2?1:-1)+i,[X,Y]=spot(z,Math.floor(i/8)*2.1+.6,.45);add(X+52*Math.cos(a),Y+39*Math.sin(a*1.1),(u,v)=>{const h=37+13*Math.sin(a*2.3+i);box(u-2,v-h,5,3,'#ffd84a');box(u,v-h,1,3,'#2a1c0c');box(u-1,v-h-3-(t/50+i)%2,3,2,'#ffffffaa')})}
 if(z=seen(16))rise(z,14,(u,v,i)=>{const k=(t/2600+i*.23)%1;if(k<.8)oval(u,v-2,3+k*9,2+k*7,'#2a2230');else for(let j=0;j<6;j++)box(u-9+j*4,v-9-Math.sin((k-.8)*15)*13-(j%3)*4,3,3,'#4a3c54')})
 if(z=seen(18)){for(let i=0;i<3;i++){const [x,y]=spot(z,i*2.1+.9,.6);add(x,y,(u,v)=>{c.save();c.translate(u,v-37);c.rotate(t/1400*(i%2?1:-1));c.fillStyle='#8a6a3c';for(let j=0;j<8;j++){c.rotate(.785);c.fillRect(-4,-27,8,9)}c.beginPath();c.arc(0,0,21,0,7);c.fill();c.fillStyle='#4a3c2c';c.beginPath();c.arc(0,0,9,0,7);c.fill();c.restore()})}}
 if(z=seen(19))rise(z,17,(u,v,i)=>{const h=25+34*(.5+.5*Math.sin(t/1300+i*1.7)),r=3+i%3*2;oval(u,v,r,2,'#04030855');oval(u,v-h,r,r,'#b8c8d8');oval(u-r*.3,v-h-r*.3,r*.35,r*.35,'#ffffff')})
 if(z=seen(20))for(let i=0;i<3;i++){const a=t/3600*(i%2?1:-1)+i*2.1,[x,y]=spot(z,a,.6);for(let j=0;j<6;j++){const [X,Y]=spot(z,a-j*.07*(i%2?1:-1),.6);add(X,Y,(u,v)=>{oval(u,v,15-j*1.6,6-j*.6,'#5a3e34');oval(u-2,v-3,9-j,3,'#8e6450')},{floor:true})}add(x,y,(u,v)=>{for(let j=0;j<4;j++)box(u-9+j*6,v-8-Math.abs(Math.sin(t/90+j))*9,3,3,'#a87c64')})}
 if(z=seen(21))for(let i=0;i<8;i++){const [x,y]=spot(z,i*.8+t/40000,.3+.5*(i*.41%1));add(x,y,(u,v)=>umbraSoul('alma',u,v,t+i*400,.8,.35+.2*Math.sin(t/900+i),i%2?1:-1))}
 if(z=seen(22)){umbraLamp(z.x,z.y,460,1,0);add(z.x,z.y-8,(u,v)=>{const h=196+5*Math.sin(t/1300);glow(u,v-h,130+8*Math.sin(t/500),'#fff0a0aa');oval(u,v-h,25,25,'#ffe880');oval(u,v-h,19,19,'#fffbe0');for(let i=0;i<9;i++){const a=i*.698+t/3000;c.strokeStyle='#ffe88066';c.lineWidth=5;c.beginPath();c.moveTo(u+31*Math.cos(a),v-h+31*Math.sin(a));c.lineTo(u+52*Math.cos(a),v-h+52*Math.sin(a));c.stroke()}},{wide:220});rise(z,13,(u,v,i)=>{const f=1+Math.abs(Math.sin(t/90+i))*4,x=u+31*Math.sin(t/1500+i),y=v-30+13*Math.cos(t/1100+i*2);box(x-f,y,f,3,['#ff9ac8','#ffd86a','#8ad8ff'][i%3]);box(x+1,y,f,3,['#ff9ac8','#ffd86a','#8ad8ff'][i%3])})}
 return list
}
function deepObjects(t,npcTime=t){
 const S=rules.deep,list=[],far=(x,y,n=760)=>Math.abs(x-p.x)>n||Math.abs(y-p.y)>n,e=state.isle?.event,[vx,vy]=[S.haven.x,S.haven.y];umbraLamps=[]
 list.push(...deepLife(t,far));for(const z of S.islands)if(!far(z.x,z.y,1050)){umbraLamp(z.x,z.y,z.rx*1.5,z.glow*.75,0);for(const o of deepPropsOf(z))if(!far(o.x,o.y)){list.push(o);if(o.lit)umbraLamp(o.x,o.y,115,.8,32)}}
 for(const f of S.ferries)for(const [q,to] of [[f.from,f.b],[f.to,f.a]])if(!far(...q)){const near=Math.hypot(q[0]-p.x,q[1]-p.y)<=42;umbraLamp(...q,150);list.push({x:q[0],y:q[1],ferry:f.i,service:true,paint:(u,v)=>{const {image,foot}=deepArt.cart();oval(u,v+2,33,8,'#04030877');landScene.paint(image,u,v+3,foot,1.15);glow(u-41,v-23,23,'#ffe07a88');title(u,v-48,(near?'[P] ':'⛏ ')+S.islands[to].name,near?'#89ffbf':'#ffe9b0')}})}
 for(const s of S.treasures)if(!far(s.x,s.y)&&!state.isle?.digs.includes(s.i)){const near=Math.hypot(s.x-p.x,s.y-p.y)<=34;umbraLamp(s.x,s.y,90,.8);list.push({x:s.x,y:s.y,paint:(u,v)=>{const {image,foot}=deepArt.vein();oval(u,v,23,6,'#04030877');landScene.paint(image,u,v,foot);glow(u,v-18,34+6*Math.sin(t/260+s.i),'#ffd84a77');if(near)title(u,v-46,'[P] Minerar','#89ffbf')}})}
 for(const m of S.mouths)if(!far(...m.exit,900))umbraLamp(...m.exit,250,1,40),umbraLamp(...m.land,150,.7,10)
 if(!far(vx,vy,1000)){
  umbraLamp(vx,vy,330,.9,10)
  for(const [name,x,y,w,h] of S.buildings)list.push({x,y:y+h,wide:90,paint:(u,v)=>{oval(u,v,w+6,11,'#04030877');const {image,foot}=deepArt.building(name);landScene.paint(image,u,v,foot);glow(u,v-27,52,name==='ferrariafunda'?'#ff8a3c66':'#ffc85a55');if(name==='elevador'){const k=(t/9000)%2,q=(k<1?k:2-k)*47;box(u-1,v-101,2,49,'#c8b890');box(u-15,v-61+q-37,31,3,'#8a8a98')}}})
  // Fogueira do meio da vila e crianças em volta.
  list.push({x:vx,y:vy+16,service:true,paint:(u,v)=>{oval(u,v,21,8,'#2a2028');for(let i=0;i<8;i++)oval(u+19*Math.cos(i*.785),v+7*Math.sin(i*.785),5,3,i%2?'#7a7078':'#5a5058');for(let i=0;i<9;i++){const h=13+15*Math.abs(Math.sin(t/170+i*1.7))-Math.abs(i-4)*3;box(u-13+i*3,v-3-h,4,h,i%3?'#ff7a2c':'#ffb03a');if(i>2&&i<7)box(u-12+i*3,v-3-h*.55,3,h*.55,'#fff0a0')}glow(u,v-17,105+9*Math.sin(t/190),'#ffb04a66')}})
  if(e?.kind==='feira')for(let i=0;i<3;i++)list.push({x:vx-190+i*30,y:vy+34+i%2*24,service:true,paint:(u,v)=>landScene.paint(landScene.prop(S.islands[3].art,'vagao',i),u,v,8,.8)})
  list.push(...islesFolk(npcTime))
 }
 riftGate(list,far,t);fortressGate(list,far,t)
 for(const q of seaLights())if(!far(q.x,q.y)){const near=Math.hypot(q.x-p.x,q.y-p.y)<=40;umbraLamp(q.x,q.y,130);list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{const {image,foot}=deepArt.rubble();oval(u,v,27,7,'#04030877');landScene.paint(image,u,v,foot);title(u,v-46,near?'[P] Resgatar':'Socorro!',near?'#89ffbf':'#ffd86a')}})}
 return list
}
let deepDepth=null
function deepSky(w,h,t){
 // Cada bioma tem a própria luz; a passagem de um para outro é suave.
 const S=rules.deep,z=S.at(p.x,p.y)||S.near(p.x,p.y),goal=p.rowing?.62:.84-z.glow*.62;deepDepth=deepDepth==null?goal:deepDepth+(goal-deepDepth)*.04
 umbraDark(w,h,t,deepDepth,265);landSky(w,h,t,z)
}
function deepMini(ctx,big){
 const S=rules.deep;ctx.lineCap='round';for(const f of S.ferries){ctx.strokeStyle='#c89a5a';ctx.lineWidth=big?11:14;ctx.setLineDash([22,22]);ctx.beginPath();ctx.moveTo(...f.from);ctx.lineTo(...f.to);ctx.stroke()}ctx.setLineDash([])
 for(const [k,f] of [[34,'#1a141c'],[0,'#7a6c68']]){ctx.strokeStyle=f;for(const q of S.tunnels){ctx.lineWidth=q.line[4]*2+k;ctx.beginPath();ctx.moveTo(q.line[0],q.line[1]);ctx.lineTo(q.line[2],q.line[3]);ctx.stroke()}for(const z of S.islands){ctx.fillStyle=k?f:z.light;ctx.fill(deepPath(z));if(k){ctx.lineWidth=k;ctx.stroke(deepPath(z))}}}
}
realmDraw.fundo={floor:deepFloor,objects:deepObjects,sky:deepSky,mini:deepMini,marks:'✦',hop:'⛏',back:'#120e16',boat:deepArt.cart,rail:true,shape:()=>null,
 gate(u,v,t){const inside=inIsles(),{image,foot}=deepArt.maw(inside?1:0);oval(u,v,61,13,'#04030888');landScene.paint(image,u,v,foot);for(const q of [-31,31])glow(u+q,v-52,27+3*Math.sin(t/230+q),'#ffd86a99');if(inside){glow(u,v-31,75,'#fff4cc88')}else for(let i=0;i<5;i++){const k=(t/3100+i/5)%1;c.globalAlpha=.35*(1-k);oval(u-20+i*10+k*22,v-9-k*17,9+k*13,4+k*5,'#c8d8e8');c.globalAlpha=1}},
 map:{k:.212,cy:330,height:660,paper:'#9a8c80',lore(g){g.fillStyle='#4a3e3a22';for(let i=0;i<240;i++)g.fillRect(i*197%640,i*131%660,19+i%31,3+i%4);g.font='italic 17px Georgia';g.textAlign='center';g.fillStyle='#3a2c28';g.fillText('Embaixo das Terras do Sul · quanto mais ao sul, mais fundo',330,651)}}}
