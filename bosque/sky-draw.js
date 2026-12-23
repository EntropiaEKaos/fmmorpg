// Céu de Éldor durante o jogo: nuvens, ilhas soltas, anéis de vento, baleias-nuvem, balões e a Torre Sem Topo.
// Dados em sky.js, peças em sky-art.js. O desenho das asas em voo fica em wings-ui.js.
{const S=rules.sky;rooms[S.room]=S.name;for(const z of S.islands)z.art={...z,i:800+z.i};for(const k of ['furacao','roca'])tallBosses.add(k)
Object.assign(seaText,{ceu:{home:'“Desce devagar. O chão está sempre mais perto do que parece.”',out:['O vento sobe em espiral de dentro do círculo de pedras. Lá em cima, bem pequena, uma ilha faz sombra na nuvem.'],none:'Você é Filho do Vento. Até a Roca abre caminho.',rest:'Descansar na casa de nuvem',digs:'Estrelas recolhidas: ',trader:'Bazar dos Ventos',away:'Solto por aí. Ele volta de tempos em tempos.'}})
seaGates.torreceu={name:'Torre Sem Topo',kind:'Desafio · 1 herói · andares sem fim',text:'Ninguém sabe quem construiu. Quem subiu bastante jura que ela ainda está sendo construída.'}}
const skyCliffs=new Map()
function skyCliff(z){
 // Cada ilha termina em ponta: a borda encolhe enquanto desce. Pintada uma vez.
 if(!skyCliffs.has(z.i)){const D=132,w=z.rx*2.5+D*2,h=z.ry*2.5+D*2.6,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d'),path=islePath(z,1);g.translate(w/2-z.x-D*.5,h/2-z.y-D*.7)
  for(let i=D;i>0;i-=3){const k=i/D,s=1-.8*k**1.7+.03*Math.sin(i*.31+z.i);g.save();g.translate(z.x+i*.72,z.y+i*1.12);g.scale(s,s);g.translate(-z.x,-z.y);g.fillStyle=landArt.dark(landArt.mix(z.base,'#7a6a60',.45),.08+k*.55);g.fill(path);g.restore()}
  g.globalCompositeOperation='source-atop';const X=z.x-w/2+D*.5,Y=z.y-h/2+D*.7;for(let i=0;i<230;i++){g.fillStyle=i%3?'#1c1a3055':landArt.pale(z.base,.3)+'55';g.fillRect(X+i*97.3%w,Y+i*61.7%h,3+i%6,11+i%23)}
  skyCliffs.set(z.i,{cv,x:X,y:Y})}
 return skyCliffs.get(z.i)
}
const skyTone=t=>{const n=seaNight(t),m=(a,b)=>landArt.mix(a,b,n);return [m('#5aa4dc','#10163a'),m('#a8d8f4','#2c3a70'),m('#ffffff','#8a98d0')]}
function skyVault(t,cx=p.x,cy=p.y){
 const [a,b,w]=skyTone(t),g=c.createRadialGradient(cx,cy,90,cx,cy,900);g.addColorStop(0,b);g.addColorStop(1,a);c.fillStyle=g;c.fillRect(cx-960,cy-860,1920,1720)
 // Duas camadas de nuvem: a de baixo anda menos que o herói e dá a altura.
 for(const [n,far,size,alpha] of [[17,.55,1,.3],[13,.22,1.5,.42]])for(let i=0;i<n;i++){const W=1900,H=1700,x=((i*431+t*(.006+i%3*.003)*(2-far)-cx*(1-far))%W+W)%W-W/2+cx,y=((i*277-cy*(1-far))%H+H)%H-H/2+cy;if(Math.abs(x-cx)>880||Math.abs(y-cy)>800)continue
  c.globalAlpha=alpha;c.fillStyle=w;for(let j=0;j<4;j++){c.beginPath();c.ellipse(x+(j-1.5)*52*size,y+Math.sin(j*2+i)*17,(47+i%4*8)*size,(23+j%2*9)*size,0,0,7);c.fill()}}
 c.globalAlpha=1
}
function skyFloor(t){
 const S=rules.sky;skyVault(t);c.lineJoin='round'
 const near=S.islands.filter(z=>Math.abs(z.x-p.x)<z.rx+800&&Math.abs(z.y-p.y)<z.ry+760)
 // Sombra macia na nuvem de baixo.
 c.globalAlpha=.13;c.fillStyle='#0c1c40';for(const z of near){c.save();c.translate(170,250);c.fill(islePath(z,.8));c.restore()}c.globalAlpha=1
 for(const z of near){const q=skyCliff(z);c.drawImage(q.cv,q.x,q.y)}
 for(const z of near){
  c.fillStyle=seaPattern({...z,base:landArt.dark(z.base,.15),light:z.base},1820+z.i);c.fill(islePath(z,.995));c.fillStyle=seaPattern(z,1800+z.i);c.fill(islePath(z,.95));c.strokeStyle=z.light+'cc';c.lineWidth=4;c.stroke(islePath(z,.95))
  if(z.i===5){c.save();c.clip(islePath(z,.95));c.strokeStyle='#e8ffff88';c.lineWidth=3;for(let i=0;i<9;i++){const k=(t/2600+i/9)%1;c.globalAlpha=.7*Math.sin(k*3.14);c.beginPath();c.moveTo(z.x-150+i*31,z.y-90+k*230);c.lineTo(z.x-136+i*31,z.y-64+k*230);c.stroke()}c.restore();c.globalAlpha=1}
  if(z.i===8){c.fillStyle='#ffffff18';for(let i=0;i<4;i++){c.beginPath();c.arc(z.x,z.y,40+i*46+7*Math.sin(t/900+i),0,7);c.fill()}}
  // Franja de nuvem presa à borda.
  c.fillStyle='#ffffff';for(let i=0;i<13;i++){const a=i*.483+z.seed,[x,y]=S.shore(z,a,1.03);c.globalAlpha=.34+.16*Math.sin(t/1500+i);c.beginPath();c.ellipse(x+6*Math.sin(t/1900+i),y,31+i%3*11,15+i%2*6,0,0,7);c.fill()}c.globalAlpha=1
 }
 if(near.includes(S.islands[0])){c.lineWidth=27;c.lineCap='round';c.strokeStyle=seaPattern({ground:'laje',base:'#a8a08c',light:'#d8d0b8',accent:'#ffe9a0',props:[]},1840);c.beginPath();for(const [x,y] of [[0,-90],[-130,-8],[190,66],[-150,155],[140,158],[S.dock.x,S.dock.y]]){c.moveTo(0,60);c.lineTo(x,y)}c.stroke();c.strokeStyle='#ffe9a066';c.lineWidth=3;for(const r of [31,43]){c.beginPath();c.arc(0,60,r,0,7);c.stroke()}}
}
const skyProps=new Map()
function skyPropsOf(z){
 if(skyProps.has(z.i))return skyProps.get(z.i)
 const S=rules.sky,random=(()=>{let s=z.i*6151+41;return()=>(s=s*16807%2147483647)/2147483647})(),list=[],busy=[...Object.values(S.gates),...S.treasures,...S.ferries.flatMap(f=>[f.from,f.to].map(([x,y])=>({x,y}))),{x:S.dock.x,y:S.dock.y}]
 for(let k=0;k<700&&list.length<(z.i?17:9);k++){const [x,y]=S.shore(z,random()*6.283,.2+random()*.66);if(!S.solid(x,y)||busy.some(q=>Math.hypot(q.x-x,q.y-y)<78)||list.some(q=>Math.hypot(q.x-x,q.y-y)<66)||z.colossus&&Math.hypot(z.x-x,z.y-y)<125)continue;if(!z.i&&(Math.hypot(x,y-60)<100||S.folk.some(n=>[...n.day,...n.night].some(q=>Math.hypot(q[0]-x,q[1]-y)<46))||S.buildings.some(b=>Math.hypot(b[1]-x,b[2]-y)<88)))continue;list.push({x,y,k:list.length})}
 const lit={parraios:1,obsidiana:1,cristal:1,lumen:1,obelisco:1,cratera:1,girassolalto:1},sway={flor:1,outono:1,cerejeira:1,junco:1,girassolalto:1,estandarte:1,bandeira:1,parreira:1,carvalho:1}
 const out=list.map(q=>{const name=z.props[q.k%z.props.length];return {x:q.x,y:q.y,paint(x,y){const t=state.now;c.save();c.translate(x,y);if(sway[name]&&!calmMotion.matches)c.transform(1,0,Math.sin(t/700+q.x*.02)*.05,1,0,0);landScene.paint(landScene.prop(z.art,name,q.k),0,0,8);c.restore();if(lit[name])glow(x,y-30,27+4*Math.sin(t/420+q.k),z.accent+'44')}}})
 skyProps.set(z.i,out);return out
}
const skyWhale=(u,v,t,k=1,left=true)=>{const {image,foot}=skyArt.whale();c.save();c.translate(u,v+Math.sin(t/900+u*.01)*4);c.scale(left?1:-1,1);c.rotate(Math.sin(t/1300)*.03);landScene.paint(image,0,0,foot,k);c.restore()}
function skyLife(t,far){
 const S=rules.sky,list=[],add=(x,y,paint,o)=>{if(!far(x,y,860))list.push({x,y,service:true,paint,...o})},seen=n=>{const z=S.islands[n];return !far(z.x,z.y,1000)&&z};let z
 // Balões atravessam o reino devagar; baleias passam em família.
 for(let i=0;i<7;i++){const k=((t*.011*(1+i%3*.3)+i*611)%3900)-1950,y=-1150+i*370+40*Math.sin(t/5000+i),x=i%2?k:-k;add(x,y,(u,v)=>{const {image,foot}=skyArt.balloon(i%3);landScene.paint(image,u,v-60+5*Math.sin(t/900+i),foot,1.1);if(seaNight(t)>.1)glow(u,v-88,34,'#ffb84a66')},{wide:90})}
 for(let i=0;i<3;i++){const k=((t*.016+i*1500)%4400)-2200,y=-560+i*640;for(let n=0;n<3;n++)add(k-n*105,y+n*53+17*Math.sin(t/1700+n),(u,v)=>skyWhale(u,v-30,t+n*700,n?.55:1,false),{wide:140})}
 // Bandos de pássaros em V.
 const X=Math.round(p.x/700),Y=Math.round(p.y/700);for(let i=X-1;i<=X+1;i++)for(let j=Y-1;j<=Y+1;j++){const s=Math.abs(Math.sin(i*91.7+j*37.3)*9173.1)%1;if(s>.55)continue;const a=t/(5200+s*4000)+s*20,x=i*700+260*Math.cos(a),y=j*700+190*Math.sin(a),dx=-Math.sin(a)*.84-Math.cos(a)*.54>0?1:-1;add(x,y,(u,v)=>{for(let n=0;n<7;n++){const q=n-3,b=u-dx*Math.abs(q)*11,w=v-88+q*8,f=Math.round(Math.sin(t/95+n)*4);c.strokeStyle='#ffffff';c.lineWidth=2;c.beginPath();c.moveTo(b-7,w-f);c.lineTo(b,w);c.lineTo(b+7,w-f);c.stroke()}})}
 if(z=seen(3))for(let i=0;i<9;i++){const [x,y]=S.shore(z,i*.7+.3,.35+.45*(i*.37%1));add(x,y,(u,v)=>{const h=115+13*Math.sin(t/800+i),w=27*Math.sin(t/1100+i*2),f=['#e8583a','#4ab0c8','#ffd86a','#c86ac8'][i%4];c.strokeStyle='#ffffffaa';c.lineWidth=1;c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+w*.2,v-h*.6,u+w,v-h);c.stroke();c.fillStyle=f;c.beginPath();c.moveTo(u+w,v-h-13);c.lineTo(u+w+9,v-h);c.lineTo(u+w,v-h+13);c.lineTo(u+w-9,v-h);c.fill();for(let j=0;j<5;j++)box(u+w-j*3+Math.sin(t/150+j+i)*4,v-h+15+j*6,4,3,j%2?f:'#fff')})}
 // A cachoeira que despenca da borda e vira chuva antes de achar o chão.
 if(z=seen(5)){const [x,y]=S.shore(z,1.45,.97);add(x,y,(u,v)=>{for(let i=0;i<36;i++){const k=(t/1700+i/36)%1,q=(i*37%60)-30;c.globalAlpha=.85*(1-k);box(u+q*(1+k*.5),v+k*k*230,3+i%3,17+k*13,i%3?'#d8f8ff':'#8ad8f0')}c.globalAlpha=.5;for(let i=0;i<5;i++)oval(u-30+i*15,v+210+Math.sin(t/300+i)*5,19,8,'#ffffff');c.globalAlpha=1;const a=c.createLinearGradient(u-60,v+90,u+60,v+90);for(const [k,f] of [[0,'#ff6a6a'],[.25,'#ffd86a'],[.5,'#6aff9a'],[.75,'#6ab8ff'],[1,'#c86aff']])a.addColorStop(k,f+'55');c.strokeStyle=a;c.lineWidth=11;c.beginPath();c.arc(u,v+170,74,Math.PI,0);c.stroke()},{wide:120,low:40})}
 if(z=seen(7))for(let i=0;i<4;i++){const [x,y]=S.shore(z,i*1.57+.5,.62),k=(t+i*1700)%5200;add(x,y,(u,v)=>{if(k<260){c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();let a=u,b=v-210;c.moveTo(a,b);for(let j=1;j<8;j++)c.lineTo(u+Math.sin(j*9+i+Math.floor(t/60))*15*(1-j/8),v-210+j*26);c.stroke();glow(u,v-7,75,'#fff07a99')}else if(k<900)for(let j=0;j<5;j++)box(u-13+j*6+Math.sin(t/50+j)*3,v-6-j%2*7,2,4,'#fff07a')})}
 if(z=seen(8))add(z.x,z.y-130,(u,v)=>{const h=160+6*Math.sin(t/1500);glow(u,v-h,120,'#e8e8ff66');oval(u,v-h,33,33,'#f4f4ff');oval(u+13,v-h-5,27,28,landArt.mix('#5aa4dc','#10163a',seaNight(t)))},{wide:160})
 if(z=seen(10))for(let i=0;i<7;i++){const [x,y]=S.shore(z,i*.9,.5);add(x,y,(u,v)=>{c.globalAlpha=.18+.1*Math.sin(t/900+i);c.fillStyle='#fff4a0';c.beginPath();c.moveTo(u-7,v);c.lineTo(u+27,v-230);c.lineTo(u+67,v-230);c.lineTo(u+13,v);c.fill();c.globalAlpha=1})}
 // O olho do furacão gira em volta da ilha.
 if(z=seen(11))for(let i=0;i<34;i++){const a=t/1500+i*.37,r=1.18+(i%5)*.09,x=z.x+z.rx*r*Math.cos(a),y=z.y+z.ry*r*Math.sin(a);add(x,y,(u,v)=>{c.globalAlpha=.5;oval(u,v-20-i%4*17,23+i%3*9,7,i%4?'#c8dcf0':'#7a94b8');c.globalAlpha=1})}
 return list
}
function skyObjects(t,npcTime=t){
 const S=rules.sky,list=[],far=(x,y,n=760)=>Math.abs(x-p.x)>n||Math.abs(y-p.y)>n,e=state.isle?.event,night=seaNight(t)
 list.push(...skyLife(t,far));for(const z of S.islands)if(!far(z.x,z.y,1050))for(const o of skyPropsOf(z))if(!far(o.x,o.y))list.push(o)
 // Anéis de vento: aros de pé, que se abrem quando alguém passa voando.
 for(const r of S.rings)if(!far(r.x,r.y,900)){const n=Math.hypot(r.x-p.x,r.y-p.y),hot=p.aloft&&n<150;list.push({x:r.x,y:r.y,service:true,paint:(u,v)=>{const y=v-58;c.globalAlpha=.18;oval(u,v,29,8,'#0c1c40');c.globalAlpha=1;for(let i=0;i<3;i++){const k=(t/1300+i/3)%1;c.strokeStyle=i%2?'#ffffff':'#ffe9a0';c.globalAlpha=(hot?1:.75)*(1-k*.7);c.lineWidth=5-i;c.beginPath();c.ellipse(u,y,27+k*(hot?17:9),39+k*(hot?17:9),.15,t/400+i,t/400+i+4.9);c.stroke()}c.globalAlpha=1;glow(u,y,hot?62:42,'#ffe9a033');for(let i=0;i<5;i++){const k=(t/700+i/5)%1;box(u-21+i*9,y+27-k*55,2,5,'#ffffffbb')}}})}
 for(const f of S.ferries)for(const [q,to] of [[f.from,f.b],[f.to,f.a]])if(!far(...q)){const near=Math.hypot(q[0]-p.x,q[1]-p.y)<=42;list.push({x:q[0],y:q[1],ferry:f.i,wide:90,service:true,paint:(u,v)=>{oval(u,v,45,11,'#0c1c4055');skyWhale(u,v+3,t,.8);title(u,v-62,(near?'[P] ':'☁ ')+S.islands[to].name,near?'#89ffbf':'#ffffff')}})}
 for(const s of S.treasures)if(!far(s.x,s.y)&&!state.isle?.digs.includes(s.i)){const near=Math.hypot(s.x-p.x,s.y-p.y)<=34;list.push({x:s.x,y:s.y,paint:(u,v)=>{const {image,foot}=skyArt.star();landScene.paint(image,u,v,foot);glow(u,v-16,36+7*Math.sin(t/240+s.i),'#ffe07a88');if(near)title(u,v-43,'[P] Recolher','#89ffbf')}})}
 for(const q of seaLights())if(!far(q.x,q.y)){const near=Math.hypot(q.x-p.x,q.y-p.y)<=40;list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{const {image,foot}=skyArt.star();landScene.paint(image,u,v,foot,.8);glow(u,v-13,42+9*Math.sin(t/160+q.i),'#ffffffaa');title(u,v-38,near?'[P] Recolher':'✦',near?'#89ffbf':'#ffe9a0')}})}
 if(!far(0,40,1100)){
  for(const [name,x,y,w,h] of S.buildings)list.push({x,y:y+h,wide:90,paint:(u,v)=>{oval(u,v,w+5,11,'#08101f55');const {image,foot}=skyArt.building(name);landScene.paint(image,u,v,foot);if(name==='torredosventos'&&!calmMotion.matches){c.save();c.translate(u,v-79);c.rotate(t/900);c.strokeStyle='#fffaeccc';c.lineWidth=5;for(let i=0;i<4;i++){c.rotate(1.571);c.beginPath();c.moveTo(0,0);c.lineTo(0,-49);c.stroke()}c.restore()}if(night>.05)glow(u,v-22,46*night+4,'#ffd88a88')}})
  // A torre some nas nuvens: um pé de pedra e um risco de luz sem fim.
  const g=S.gates.torreceu;list.push({x:g.x,y:g.y,wide:120,low:420,paint:(u,v)=>{const near=Math.hypot(g.x-p.x,g.y-p.y)<=95,{image,foot}=skyArt.tower();for(let i=0;i<13;i++){const y=v-137-i*31;c.globalAlpha=Math.max(0,.95-i*.075);box(u-31+i*.8,y-31,62-i*1.6,32,i%2?'#ccd2e6':'#d8dcec');box(u-31+i*.8,y-31,5,32,'#f4f6ff');box(u-4,y-23,8,13,'#a8d8ff')}c.globalAlpha=1;oval(u,v,57,13,'#08101f66');landScene.paint(image,u,v,foot);glow(u,v-30,51+6*Math.sin(t/500),'#a8d8ff77');for(let i=0;i<5;i++){c.globalAlpha=.75;oval(u-50+((t/70+i*31)%130),v-250-i*31,31,9,'#ffffff')}c.globalAlpha=1;title(u,v+20,(near?'[P] ':'')+'Torre Sem Topo',near?'#89ffbf':'#e8f4ff')}})
  if(e?.kind==='bazar')for(let i=0;i<3;i++)list.push({x:60+i*48,y:14+i%2*22,service:true,paint:(u,v)=>{const {image,foot}=skyArt.balloon(i);landScene.paint(image,u,v,foot,.9);box(u-15,v-6,31,7,['#c8583a','#4a7a8a','#c8a04a'][i])}})
  list.push(...islesFolk(npcTime))
 }
 return list
}
function skyMini(ctx,big){
 const S=rules.sky;if(big){ctx.fillStyle='#ffffff55';for(const z of S.islands){ctx.save();ctx.translate(22,40);ctx.fill(islePath(z,1.05));ctx.restore()}ctx.strokeStyle='#5a7ab088';ctx.lineWidth=10;ctx.setLineDash([26,26]);for(const f of S.ferries){ctx.beginPath();ctx.moveTo(...f.from);ctx.quadraticCurveTo((f.from[0]+f.to[0])/2,(f.from[1]+f.to[1])/2-70,...f.to);ctx.stroke()}ctx.setLineDash([])}
 ctx.strokeStyle='#fff4c0';ctx.lineWidth=big?9:11;for(const r of S.rings){ctx.beginPath();ctx.arc(r.x,r.y,big?17:24,0,7);ctx.stroke()}
 for(const z of S.islands){ctx.fillStyle=landArt.dark(z.base,.15);ctx.fill(islePath(z,1.02));ctx.fillStyle=z.light;ctx.fill(islePath(z,.93))}
}
// ---- Torre por dentro: cada faixa de andares usa a cara de uma ilha.
const skyHallZone=()=>rules.sky.islands[1+Math.floor(((state.isle?.run?.extra?.floor||1)-1)/5)%11]
realmDraw.ceu={floor:skyFloor,objects:skyObjects,mini:skyMini,marks:'✦',hop:'☁',back:'#5a9ad0',
 hallFloor(t){const r=state.isle?.run,h=r?.hall??0,z=skyHallZone(),path=roomPath('ceu'+h,rules.sky.halls[h].open);skyVault(t,0,0);for(let i=0;i<14;i++){const a=i*.449+t/40000;c.globalAlpha=.7;c.fillStyle='#fff';c.beginPath();c.ellipse(360*Math.cos(a),250*Math.sin(a),61+i%3*17,27,0,0,7);c.fill()}c.globalAlpha=1
  planked(path,seaPattern(z,1800+z.i),landArt.dark(landArt.mix(z.base,'#8890b0',.5),.25),'#f0f4ff',50);c.save();c.clip(path);c.strokeStyle='#ffffff44';c.lineWidth=3;for(let i=1;i<4;i++){c.beginPath();c.arc(0,0,i*47+4*Math.sin(t/800+i),0,7);c.stroke()}c.restore();seaHazards(r,t,path)},
 hallObjects(t){const r=state.isle?.run,h=r?.hall??0,z=skyHallZone(),list=[],seats=[[[-190,-72],[0,-128],[190,-72],[-190,72],[190,72]],[[-205,-88],[-70,-108],[80,-104],[205,-84],[-200,90],[205,88]],[[-150,-86],[150,-86],[-214,0],[214,0],[-150,86],[150,86]],[[-215,-66],[-110,-130],[110,-130],[215,-66],[-190,92],[190,92]]][h]
  seats.forEach(([x,y],i)=>list.push({x,y,service:true,paint:(u,v)=>landScene.paint(landScene.prop(z.art,z.props[i%z.props.length],i),u,v,8,.8)}))
  for(const q of r?.props||[])if(q.kind==='lume')list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{oval(u,v,15,5,'#08101f66');box(u-3,v-37,6,37,'#7a84a8');box(u-9,v-53,18,18,ink);box(u-7,v-51,14,14,q.on?'#fff0a0':'#4a5478');if(q.on)glow(u,v-44,58+6*Math.sin(t/200),'#ffe9a088');else{c.strokeStyle='#ffe9a088';c.lineWidth=2;c.beginPath();c.ellipse(u,v,30,12,0,0,7);c.stroke()}}})
  if(r?.extra?.kind==='corrida')list.push({x:0,y:-96,service:true,paint:(u,v)=>{box(u-17,v-52,4,52,'#7a84a8');box(u+13,v-52,4,52,'#7a84a8');box(u-19,v-56,38,5,'#a8b0cc');oval(u,v-38,11,13,'#ffd86a');box(u-13,v-31,26,5,'#e8b840');glow(u,v-38,30,'#ffd86a66')}})
  return list},
 sky(w,h,t){const S=rules.sky;if(p.room>=S.expedition)return landSky(w,h,t,{accent:'#ffffff',weather:state.isle?.run?.extra?.kind==='corrida'?'areia':'pena'});const z=S.at(p.x,p.y);landSky(w,h,t,z||{accent:'#ffffff',weather:'pena'})
  // Riscos de vento quando o herói voa.
  if(p.aloft&&!calmMotion.matches){c.globalAlpha=.4;for(let i=0;i<13;i++){const k=(t/(520+i*31)+i*.37)%1;box(w*(1-k),h*((i*61%100)/100),31+i%4*17,1,'#ffffff')}c.globalAlpha=1}},
 shape:()=>inIsles()?null:roomPath('ceu'+(state.isle?.run?.hall??0),rules.sky.halls[state.isle?.run?.hall??0].open),
 gate(u,v,t){const {image,foot}=skyArt.column();oval(u,v,51,13,'#08101f55');landScene.paint(image,u,v,foot);for(let i=0;i<23;i++){const k=(t/1900+i/23)%1,a=k*9+i*.8;c.globalAlpha=.85*(1-k);box(u+(27-k*9)*Math.cos(a),v-9-k*175+8*Math.sin(a),3,9,i%3?'#e8fbff':'#ffe9a0')}c.globalAlpha=1;glow(u,v-14,53+6*Math.sin(t/500),'#a8f0ff77')},
 map:{k:.172,cy:252,height:510,paper:'#bcdcf0',lore(g){g.fillStyle='#ffffff66';for(let i=0;i<30;i++){g.beginPath();g.ellipse(i*197%640,i*131%510,41+i%5*13,11+i%3*4,0,0,7);g.fill()}g.font='italic 15px Georgia';g.textAlign='center';g.fillStyle='#2a4a7a';g.fillText('Aros dourados enchem o fôlego · a Roca plana no sudeste',330,500)}}}
