// Submundo durante o jogo: anéis de pedra, rio dos mortos, escuridão com luzes, almas e expedições.
{const S=rules.umbra;rooms[S.room]=S.name;for(const z of S.islands)z.art={...z,i:500+z.i};for(const k of ['nihil','minos','morana','ceifador','velhono','ferrao'])tallBosses.add(k)
Object.assign(seaText,{umbra:{home:'“Quem sai por aqui leva um pouco de escuro no bolso. Faz bem, ajuda a dormir.”',out:['O arco está frio e respira. Do outro lado não há noite nem dia, só velas. Alguém chama o seu nome, sem pressa.'],none:'Você é Aquele que Voltou. As velas se curvam quando você passa.',rest:'Descansar à luz da capela',digs:'Braseiros acesos: ',trader:'Feira das Memórias',away:'Recolhida. Ela abre de tempos em tempos.'}})
Object.assign(seaGates,{
 tribunal:{name:'Tribunal dos Mortos',kind:'Masmorra · 1 a 5 heróis · quatro andares',text:'Três cabeças guardam a porta, uma balança espera, uma foice anda no escuro e um juiz já leu o seu nome.'},
 nihil:{name:'Trono do Fim',kind:'Raid · 2 a 12 heróis · chefe Nihil',text:'O trono está vazio até alguém chegar perto. Quatro fases: a sentença, o céu apagado, o chão que some e o fim que se fecha.',need:['tribunal','Alguém do grupo precisa ter vencido o Tribunal dos Mortos.']}
})}
const umbraFloors=[{ground:'veia',base:'#3a2428',light:'#64403c',accent:'#ff7a2c'},{ground:'laje',base:'#3e3a54',light:'#6a6488',accent:'#8ad0ff'},{ground:'tabua',base:'#221e2c',light:'#383248',accent:'#8affd8'},{ground:'xadrez',base:'#4a3a54',light:'#7a648a',accent:'#ffe9b0'},{ground:'estrela',base:'#150f24',light:'#2c2244',accent:'#ffffff'}].map(z=>({...z,props:[]}))
const umbraRiver={ground:'agua',base:'#123a3c',light:'#1e5a56',accent:'#8affd8',props:[]},umbraPlank={ground:'tabua',base:'#4a4050',light:'#6e6274',accent:'#d8b8ff',props:[]}
// Luzes do quadro: quem ilumina se registra aqui e a escuridão abre em volta.
let umbraLamps=[]
const umbraLamp=(x,y,r,k=1,up=20)=>umbraLamps.push([x,y,r,k,up])
const umbraPaths=new Map()
function umbraRing(r0,r1,A=0,B=6.2832){
 // Fatia de anel. A borda de fora segue o recorte do mundo; as divisas ondulam.
 const S=rules.umbra,key=[r0,r1,A,B].join()
 if(!umbraPaths.has(key)){
  const path=new Path2D(),full=B-A>6.28,n=Math.ceil((B-A)/.035),rr=(r,a)=>r==='rim'?S.rim(a):r,at=(r,a)=>[S.W*r*Math.cos(a),S.H*r*Math.sin(a)],wave=r=>full?0:.028*Math.sin(r*46)
  for(let i=0;i<=n;i++){const a=A+(B-A)*i/n,r=rr(r1,a);path.lineTo(...at(r,a))}
  if(!full){const top=rr(r1,B),low=r0;for(let j=1;j<8;j++){const r=top+(low-top)*j/8;path.lineTo(...at(r,B+wave(r)))}}else path.closePath()
  if(r0>0)for(let i=n;i>=0;i--){const a=A+(B-A)*i/n;path.lineTo(...at(r0,a))}else if(!full)path.lineTo(0,0)
  if(!full){const top=rr(r1,A),low=r0;for(let j=7;j>0;j--){const r=top+(low-top)*j/8;path.lineTo(...at(r,A+wave(r)))}}
  path.closePath();umbraPaths.set(key,path)
 }
 return umbraPaths.get(key)
}
const umbraWedge=z=>umbraRing(z.r0,z.ring?z.r1:'rim',z.A,z.B)
function umbraVoid(t,cx=p.x,cy=p.y){
 const g=c.createRadialGradient(cx,cy,60,cx,cy,860);g.addColorStop(0,'#1c1430');g.addColorStop(.6,'#0e0a1c');g.addColorStop(1,'#06040e');c.fillStyle=g;c.fillRect(cx-900,cy-800,1800,1600)
 for(let i=0;i<80;i++){const x=Math.floor((cx-800)/1600)*1600+(i*397)%1600,y=Math.floor((cy-700)/1400)*1400+(i*283)%1400;for(const [a,b] of [[0,0],[1600,0],[0,1400],[1600,1400]]){if(Math.abs(x+a-cx)>860||Math.abs(y+b-cy)>760)continue;c.globalAlpha=.25+.6*Math.max(0,Math.sin(t/900+i*1.7));c.fillStyle=i%5?'#c8b8ff':'#8affd8';c.fillRect(x+a,y+b,2+i%2,2+i%2)}}
 for(let i=0;i<9;i++){const x=Math.floor(cx/700)*700+((i*331+t*.01)%1400)-350,y=Math.floor(cy/600)*600+((i*257)%1200)-300;c.globalAlpha=.1;c.fillStyle='#6a4ab0';c.beginPath();c.ellipse(x,y,150+i%3*40,55+i%4*13,.4,0,7);c.fill()}
 c.globalAlpha=1
}
let umbraCliff=null
function umbraEdge(){
 // Paredão de fora, desenhado uma vez em tamanho reduzido.
 if(!umbraCliff){const S=rules.umbra,w=S.W*2+200,h=S.H*2+260,cv=document.createElement('canvas');cv.width=w/2;cv.height=h/2;const g=cv.getContext('2d');g.scale(.5,.5);g.translate(w/2-30,h/2-40);const rim=umbraRing(0,'rim');for(let i=78;i>0;i-=4){g.save();g.translate(i*.72,i);g.fillStyle=landArt.dark('#4a3e58',.1+i/78*.68);g.fill(rim);g.restore()}g.globalCompositeOperation='source-atop';for(let i=0;i<620;i++){const a=i*.01013*1.0,r=S.rim(a)*(1+.012*(i%5));g.fillStyle=i%3?'#120c2066':'#8a78a044';g.fillRect(S.W*r*Math.cos(a),S.H*r*Math.sin(a),3+i%5,17+i%29)}umbraCliff={cv,x:30-w/2,y:40-h/2,w,h}}
 return umbraCliff
}
function umbraFloor(t){
 const S=rules.umbra,{r:pr}=S.polar(p.x,p.y),at=(r,a)=>[S.W*r*Math.cos(a),S.H*r*Math.sin(a)];c.lineJoin='round'
 umbraVoid(t)
 if(pr>.45){const q=umbraEdge();c.drawImage(q.cv,q.x,q.y,q.w,q.h)}
 const seen=S.islands.filter(z=>{for(let i=0;i<=6;i++)for(const k of [0,.5,1]){const [x,y]=at(z.r0+(z.r1-z.r0)*k,z.A+(z.B-z.A)*i/6);if(Math.abs(x-p.x)<800&&Math.abs(y-p.y)<760)return true}return S.near(p.x,p.y)===z})
 // Rio dos mortos: água verde que corre em círculo.
 if(pr>.3){
  const river=umbraRing(S.RIVER[0]-.012,S.RIVER[1]+.012);c.fillStyle=seaPattern(umbraRiver,1520);c.fill(river)
  for(let i=0;i<150;i++){const a=(i*.0419+t/90000*(1+i%3*.3))%6.2832,r=S.RIVER[0]+.008+(i*37%64)/1000,[x,y]=at(r,a);if(Math.abs(x-p.x)>700||Math.abs(y-p.y)>650)continue;const [u,v]=at(r,a+.018+.01*(i%3));c.globalAlpha=.25+.35*Math.max(0,Math.sin(t/600+i));c.strokeStyle=i%4?'#5ac8b0':'#d8fff0';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
  c.globalAlpha=1
 }
 for(const z of seen){
  const path=umbraWedge(z);c.fillStyle=seaPattern(z,1500+z.i);c.fill(path);c.strokeStyle=landArt.dark(z.base,.35)+'99';c.lineWidth=7;c.stroke(path)
  c.save();c.clip(path)
  // Veios de luz que respiram.
  for(let i=0;i<9;i++){let a=z.A+(z.B-z.A)*(i+.5)/9,r=z.r0+(z.r1-z.r0)*(.2+.6*((i*5)%7)/7),[x,y]=at(r,a);if(Math.abs(x-p.x)>850||Math.abs(y-p.y)>800)continue;const pts=[[x,y]];let d=i*2.3+z.seed;for(let j=0;j<7;j++){d+=Math.sin(j*2.1+i)*.6;x+=Math.cos(d)*31;y+=Math.sin(d)*24;pts.push([x,y])}for(const [f,w,k] of [[landArt.dark(z.base,.5),5,1],[z.accent,2,.2+.3*Math.max(0,Math.sin(t/1200+i*2+z.i))]]){c.globalAlpha=k;c.strokeStyle=f;c.lineWidth=w;c.beginPath();for(const q of pts)c.lineTo(...q);c.stroke()}c.globalAlpha=1}
  c.restore()
 }
 // Margens do rio e beira do abismo.
 for(const [r,f,g] of [[S.RIVER[1],'#8a7c98','#0a1a1e'],[S.RIVER[0],'#8a7c98','#0a1a1e'],[S.PIT[1],'#7a6a9a','#05030c']]){const path=umbraRing(0,r);c.strokeStyle=g+'aa';c.lineWidth=17;c.stroke(path);c.strokeStyle=f;c.lineWidth=6;c.stroke(path)}
 if(pr<.8){
  const pit=umbraRing(S.PIT[0],S.PIT[1]);c.save();c.clip(pit);const g=c.createRadialGradient(0,0,320,0,0,620);g.addColorStop(0,'#1c1236');g.addColorStop(1,'#05030c');c.fillStyle=g;c.fill(pit)
  for(let i=0;i<110;i++){const a=(i*.0571-t/26000*(1+i%4*.25))%6.2832,r=S.PIT[0]+(i*29%60)/1000,[x,y]=at(r,a);if(Math.abs(x-p.x)>700||Math.abs(y-p.y)>650)continue;c.globalAlpha=.3+.5*Math.max(0,Math.sin(t/500+i));c.fillStyle=i%3?'#a88aff':'#ffffff';c.fillRect(x,y,3,2)}c.restore();c.globalAlpha=1
  c.strokeStyle='#9a86c8';c.lineWidth=6;c.stroke(umbraRing(0,S.PIT[0]))
  for(const b of S.chains){const [x,y,u,v,w]=b.line,n=Math.hypot(u-x,v-y),q=Math.round(n/19),px=-(v-y)/n,py=(u-x)/n;for(let i=0;i<=q;i++){const k=i/q,s=Math.sin(t/700+i*.7)*2.5;c.save();c.translate(x+(u-x)*k,y+(v-y)*k+s);c.rotate(Math.atan2(v-y,u-x));c.fillStyle='#0a0614';c.fillRect(-5,-w+7,16,w*2);c.fillStyle=seaPattern(umbraPlank,1521);c.fillRect(-8,-w,16,w*2);c.restore()}for(const s of [-1,1])for(let i=0;i<=q*2;i++){const k=i/q/2;c.strokeStyle=i%2?'#c8c0d8':'#6a6078';c.lineWidth=3;c.beginPath();c.ellipse(x+(u-x)*k+px*w*s,y+(v-y)*k+py*w*s,i%2?6:4,i%2?4:6,0,0,7);c.stroke()}}
 }
 // Praça da Última Vela, com o círculo de cera.
 const [z]=S.islands;if(seen.includes(z)){c.strokeStyle='#ffd88a66';c.lineWidth=4;for(const r of [58,92]){c.beginPath();c.arc(z.x,z.y,r,0,7);c.stroke()}for(let i=0;i<8;i++){const a=i*.785;c.beginPath();c.moveTo(z.x+58*Math.cos(a),z.y+58*Math.sin(a));c.lineTo(z.x+92*Math.cos(a+.39),z.y+92*Math.sin(a+.39));c.stroke()}}
 // No palácio, o piso acende sob os passos.
 const here=S.near(p.x,p.y);if(here.i>=10)for(let i=0;i<5;i++){const k=(t/1500+i/5)%1;c.globalAlpha=.5*(1-k);c.strokeStyle=here.accent;c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,8+k*62,0,7);c.stroke();c.globalAlpha=1}
}
// ---- Vida.
const umbraSoul=(kind,x,y,t,k=.8,alpha=.7,dir=1)=>{const f=isleArt.frames(kind)[Math.floor(t/210+x)%4];c.save();c.globalAlpha=alpha;c.translate(x,y-3-Math.sin(t/420+x)*3);c.scale(dir,1);landScene.paint(f.image,0,0,f.foot,k);c.restore()}
function umbraLife(t,far){
 const S=rules.umbra,list=[],at=(r,a)=>[S.W*r*Math.cos(a),S.H*r*Math.sin(a)],add=(x,y,paint,o)=>{if(!far(x,y))list.push({x,y,service:true,paint,...o})}
 const inside=(z,r,k)=>at(z.r0+(z.r1-z.r0)*r,z.A+(z.B-z.A)*k),seen=n=>{const z=S.islands[n];return !far(z.x,z.y,1250)&&z}
 // Procissões de encapuzados com velas dão a volta no anel de fora.
 for(let g=0;g<4;g++)for(let i=0;i<8;i++){const a=t/210000+g*1.571-i*.022,[x,y]=at(.775+.008*Math.sin(a*9),a);add(x,y,(u,v)=>{oval(u,v,9,3,'#04060f66');const s=Math.abs(Math.sin(t/260+i))*2;c.globalAlpha=.85;landScene.walkPerson(i?'coveirinho':'lumeira',0,x,y,u,v,t,'umbra-procession:'+g+':'+i,1.05);c.globalAlpha=1;box(u-13,v-15-s,3,8,'#f4ecd8');umbraArt.flame({p:(q,f)=>{c.fillStyle=f;c.beginPath();for(const w of q)c.lineTo(...w);c.fill()}},u-12,v-15-s,8,Math.sin(t/90+i));glow(u-12,v-18,17,'#ffb84a88');if(!i&&t%9000<2600)speech(u,v-46,['Não olhe para trás.','Falta pouco.','Um passo, uma vela.'][Math.floor(t/9000)%3])});if(i%3===0)umbraLamp(x,y,95,.7)}
 // Almas à deriva no rio, e a grande barca do avô de Caronte.
 for(let i=0;i<54;i++){const a=(i*.1164+t/150000*(1+i%3*.25))%6.2832,[x,y]=at(.672+.022*Math.sin(i*2.7),a);add(x,y,(u,v)=>{c.save();c.beginPath();c.rect(u-22,v-42,44,37);c.clip();umbraSoul('alma',u,v+5,t+i*300,.7,.5+.2*Math.sin(t/800+i),i%2?1:-1);c.restore();oval(u,v-4,11,3,'#8affd855')})}
 {const a=(t/170000)%6.2832,[x,y]=at(.675,a);add(x,y,(u,v)=>{const {image,foot}=umbraArt.barge(),b=Math.sin(t/700)*2;for(let i=0;i<4;i++)umbraSoul(i%2?'justa':'alma',u-31+i*19,v-13+b,t+i*500,.75,.8);landScene.paint(landScene.person('coveirinho',1),u+37,v-15+b,6,1.4);landScene.paint(image,u,v+b,foot,1.35);glow(u+66,v-74+b,34,'#8affd888');if(t%14000<3200)speech(u+37,v-66,'Mais espaço no fundo, por favor.')},{wide:120});umbraLamp(x,y,150)}
 let z
 // Asfódelos: vaga-lumes em enxame que abre caminho.
 if(z=seen(1))for(let i=0;i<34;i++){let [x,y]=inside(z,.1+.8*(i*.37%1),.05+.9*(i*.619%1));x+=30*Math.sin(t/1900+i);y+=22*Math.cos(t/1500+i*2);const d=Math.hypot(x-p.x,y-p.y);if(d<90){x+=(x-p.x)/(d||1)*(90-d);y+=(y-p.y)/(d||1)*(90-d)}add(x,y,(u,v)=>{const k=Math.max(0,Math.sin(t/500+i*3));glow(u,v-22,5+9*k,'#e8ffb0aa');box(u-1,v-23,2,2,'#fff')});if(i%5===0)umbraLamp(x,y,60,.6)}
 // Bosque: corvos que levantam voo e árvores que cochicham.
 if(z=seen(2)){for(let i=0;i<14;i++){const [x,y]=inside(z,.15+.7*(i*.41%1),.06+.88*(i*.283%1)),d=Math.hypot(x-p.x,y-p.y),q=Math.max(0,Math.min(1,(190-d)/110));add(x,y,(u,v)=>{const h=q*105,f=isleArt.frames('corvo')[q?Math.floor(t/90+i)%4:0];if(!q||q<1)oval(u,v,6,2,'#04060f66');c.globalAlpha=1-q*.55;landScene.paint(f.image,u+q*70*(i%2?1:-1)+(q?Math.sin(t/200+i)*9:0),v-h,f.foot,.55);c.globalAlpha=1})}
  for(let i=0;i<4;i++){const [x,y]=inside(z,.3+.4*(i%2),.14+i*.24);if((t+i*2900)%11600<2900)add(x,y,(u,v)=>{c.globalAlpha=.75;speech(u,v-70,['psiu…','eu sei o seu nome','fica mais um pouco','ela já passou por aqui'][i]);c.globalAlpha=1})}}
 // Pântano: mãos que sobem do lodo.
 if(z=seen(3))for(let i=0;i<17;i++){const [x,y]=inside(z,.12+.76*(i*.53%1),.05+.9*(i*.347%1)),k=((t+i*910)%5200)/5200,up=k<.5?Math.sin(k*2*Math.PI)*25:0;add(x,y,(u,v)=>{oval(u,v,13,5,'#12262a');if(up>1){c.save();c.beginPath();c.rect(u-20,v-44,40,44);c.clip();const s=Math.sin(t/160+i)*2;box(u-3,v-up,6,up+6,'#6a8a7a');for(let j=0;j<4;j++)box(u-6+j*4+s*.5,v-up-7-(j===1||j===2?3:0),3,9,'#7a9a88');c.restore()}else if(k>.86)for(let j=0;j<3;j++)oval(u-6+j*6,v-(k-.86)*40-j,2,2,'#8affd8aa')})}
 // Necrópole: velas flutuantes.
 if(z=seen(4))for(let i=0;i<20;i++){const [x,y]=inside(z,.1+.8*(i*.47%1),.05+.9*(i*.271%1));add(x,y,(u,v)=>{const h=42+13*Math.sin(t/900+i*2);oval(u,v,4,2,'#ffb84a33');box(u-2,v-h,5,11,'#f4ecd8');box(u-1,v-h-6-Math.abs(Math.sin(t/110+i))*3,3,7,'#ffb84a');box(u,v-h-5,1,4,'#fff8c0');glow(u,v-h-3,26,'#ffb04a77')});if(i%2)umbraLamp(x,y,85,.75,42)}
 // Ferrugem: a batalha que ninguém avisou que acabou.
 if(z=seen(5))for(let i=0;i<4;i++){const [x,y]=inside(z,.22+.5*(i%2),.14+i*.23),k=(t/1300+i*.4)%1;for(const q of [-1,1])add(x+q*(19-7*Math.sin(k*Math.PI)),y,(u,v)=>{const f=isleArt.frames(q<0?'guardafosco':'oco')[k<.4?0:k<.6?4:5];c.save();c.globalAlpha=.5;c.translate(u,v);c.scale(q<0?-1:1,1);landScene.paint(f.image,0,0,f.foot,.9);c.restore();if(q>0&&k>.6&&k<.82)for(let j=0;j<6;j++)box(u-19+Math.sin(j*7+i)*13*(k-.5)*4,v-28+Math.cos(j*5)*13,2,2,'#ffe07a')})}
 // Flegetonte: colunas de fogo, em turnos.
 if(z=seen(6))for(let i=0;i<9;i++){const [x,y]=inside(z,.2+.6*(i*.61%1),.07+.86*(i/9)),k=(t+i*1300)%7800;add(x,y,(u,v)=>{oval(u,v,19,7,'#1c0a0c');oval(u,v,13,4,'#ff6a2c');if(k<2300){const f=Math.sin(k/2300*Math.PI),h=88*f;for(let j=0;j<h;j+=4)box(u-9+j*.06+Math.sin(j/9+t/70)*4,v-j,18-j*.13,5,j%12?'#ff7a2ccc':'#ffd86a');glow(u,v-h*.5,50*f+9,'#ff6a2c88')}else if(k>7000)for(let j=0;j<4;j++)box(u-8+j*5,v-3-((t/40+j*7)%17),2,2,'#ffb03a')});umbraLamp(x,y,k<2300?150:70,.8)}
 // Geleira: olhos que se abrem embaixo do gelo.
 if(z=seen(7))for(let i=0;i<13;i++){const [x,y]=inside(z,.15+.7*(i*.57%1),.05+.9*(i*.389%1)),k=Math.max(0,Math.sin(t/1400+i*2.2));add(x,y,(u,v)=>{c.globalAlpha=.75;oval(u,v,21,10,'#1a3454');for(const q of [-1,1]){oval(u+q*8,v-1,5,5*k,'#dff6ff');if(k>.3)oval(u+q*8+Math.sign(p.x-x)*2,v-1,2,2,'#1a2440')}c.globalAlpha=1;c.strokeStyle='#c8f0ff88';c.lineWidth=1;c.beginPath();c.moveTo(u-25,v-5);c.lineTo(u-3,v+3);c.lineTo(u+19,v-8);c.stroke()},{floor:true})}
 // Biblioteca: livros voam em roda e trocam de estante.
 if(z=seen(8))for(let g=0;g<3;g++){const [X,Y]=inside(z,.5,.2+g*.3);for(let i=0;i<7;i++){const a=t/(2100+g*400)*(g%2?-1:1)+i*.9,x=X+88*Math.cos(a),y=Y+66*Math.sin(a);add(x,y,(u,v)=>{const h=58+13*Math.sin(t/600+i),w=Math.abs(Math.sin(t/130+i))*9+2,f=['#a83a34','#3a6a9a','#5a8a4a','#c8a04a'][i%4];oval(u,v,6,2,'#04060f55');for(const q of [-1,1]){c.fillStyle=f;c.beginPath();c.moveTo(u,v-h);c.lineTo(u+q*w,v-h-7);c.lineTo(u+q*w,v-h+3);c.lineTo(u,v-h+9);c.fill();c.fillStyle='#f4e8cc';c.fillRect(u+(q<0?-w*.8:1),v-h-4,w*.7,5)}})}umbraLamp(X,Y,120,.6)}
 // Jardim de ossos: a banda e quem dança para ela.
 if(z=seen(9)){const [X,Y]=inside(z,.42,.36);for(let i=0;i<3;i++)add(X-34+i*31,Y,(u,v)=>{oval(u,v,9,3,'#04060f66');landScene.paint(landScene.person('musico',i),u,v-Math.abs(Math.sin(t/170+i))*3,6,1.3);const k=(t/1400+i/3)%1;c.globalAlpha=1-k;c.font='13px Arial';c.fillStyle='#c8ff8a';c.fillText(i%2?'♪':'♫',u+13+Math.sin(k*7)*6,v-40-k*30);c.globalAlpha=1});for(let i=0;i<6;i++){const a=t/1900+i*1.047;add(X+82*Math.cos(a),Y+20+58*Math.sin(a),(u,v)=>{c.save();c.translate(u,v-Math.abs(Math.sin(t/160+i))*7);c.rotate(Math.sin(t/200+i)*.16);landScene.paint(landScene.person('musico',i%3),0,0,6,1.05);c.restore()})}umbraLamp(X,Y,170,.8)}
 // Palácio: armaduras em guarda viram a cabeça. Beira: lajes soltas e o olho do abismo.
 if(z=seen(11)){for(let i=0;i<8;i++){const a=.25+i*.36,[x,y]=at(.335,a);add(x,y,(u,v)=>{const b=Math.sin(t/900+i)*7;oval(u,v+b,19,8,'#0a0618');oval(u,v+b-5,19,8,'#3a2c5a');oval(u,v+b-7,15,5,'#5a4688')})}
  const [x,y]=at(.335,1.571);add(x,y,(u,v)=>{const k=Math.min(1,Math.max(0,Math.sin(t/4300)*2+.7)),d=Math.max(-13,Math.min(13,(p.x-x)/14));oval(u,v-9,47,17*k+1,'#f4ecff');if(k>.2){oval(u+d,v-9,15,15*k,'#6a4ab0');oval(u+d,v-9,7,9*k,'#0a0618');oval(u+d-4,v-13,3,2,'#fff')}glow(u,v-9,72,'#a88aff55')},{wide:90})}
 return list
}
const umbraProps=new Map()
function umbraPropsOf(z){
 if(umbraProps.has(z.i))return umbraProps.get(z.i)
 const S=rules.umbra,random=(()=>{let s=z.i*6211+41;return()=>(s=s*16807%2147483647)/2147483647})(),list=[],busy=[...Object.values(S.gates),...S.treasures,...S.ferries.flatMap(f=>[f.from,f.to].map(([x,y])=>({x,y}))),{x:S.passage.exit[0],y:S.passage.exit[1]}]
 for(let k=0;k<900&&list.length<(z.i?z.ring===2?14:27:12);k++){const a=z.A+(z.B-z.A)*(.03+.94*random()),r=z.r0+(z.r1-z.r0)*(.1+.8*random()),[x,y]=S.spot(r,a);if(!S.solid(x,y)||S.near(x,y)!==z||S.chains.some(b=>rules.realmTools.segment(x,y,[...b.line.slice(0,4),62]))||busy.some(q=>Math.hypot(q.x-x,q.y-y)<80)||list.some(q=>Math.hypot(q.x-x,q.y-y)<72)||z.colossus&&Math.hypot(z.x-x,z.y-y)<125)continue;if(!z.i&&(Math.hypot(x-z.x,y-z.y)<115||S.folk.some(n=>[...n.day,...n.night].some(q=>Math.hypot(q[0]-x,q[1]-y)<50))||S.buildings.some(b=>Math.hypot(b[1]-x,b[2]-y)<95)))continue;list.push({x,y,k:list.length})}
 const out=list.map(q=>{const name=z.props[q.k%z.props.length],lit=['candelabro','lampiao','vulcao','braseiro','runa'].includes(name);return {x:q.x,y:q.y,lit,paint(x,y){const t=state.now,sway=['asfodelo','salgueiro','junco','flordeosso','assombrada'].includes(name)&&!calmMotion.matches;c.save();c.translate(x,y);if(sway)c.transform(1,0,Math.sin(t/900+q.x*.02)*.035,1,0,0);landScene.paint(landScene.prop(z.art,name,q.k),0,0,8);c.restore();if(lit)glow(x,y-(name==='candelabro'?56:30),32+4*Math.sin(t/220+q.k),z.accent+'77')}}})
 umbraProps.set(z.i,out);return out
}
function umbraObjects(t,npcTime=t){
 const S=rules.umbra,list=[],far=(x,y,n=760)=>Math.abs(x-p.x)>n||Math.abs(y-p.y)>n,e=state.isle?.event,[home]=S.islands,cx=home.x,cy=home.y;umbraLamps=[]
 list.push(...umbraLife(t,far));for(const z of S.islands)for(const o of umbraPropsOf(z))if(!far(o.x,o.y)){list.push(o);if(o.lit)umbraLamp(o.x,o.y,95,.8,34)}
 for(const f of S.ferries)for(const [q,to] of [[f.from,f.b],[f.to,f.a]])if(!far(...q)){const near=Math.hypot(q[0]-p.x,q[1]-p.y)<=42;umbraLamp(...q,125);list.push({x:q[0],y:q[1],ferry:f.i,service:true,paint:(u,v)=>{const {image,foot}=umbraArt.barge(),b=Math.sin(t/650+u)*2;oval(u,v+3,56,10,'#06181c88');landScene.paint(landScene.person('coveirinho',1),u+21,v-12+b,6,1.2);landScene.paint(image,u,v+6+b,foot);glow(u+49,v-51+b,27,'#8affd888');title(u,v-62,(near?'[P] ':'≈ ')+S.islands[to].name,near?'#89ffbf':'#c8fff0')}})}
 for(const s of S.treasures)if(!far(s.x,s.y)){const done=state.isle?.digs.includes(s.i),near=Math.hypot(s.x-p.x,s.y-p.y)<=34;if(done)umbraLamp(s.x,s.y,300,1,30);list.push({x:s.x,y:s.y-6,paint:(u,v)=>{const {image,foot}=umbraArt.brazier();oval(u,v,21,6,'#04060f77');landScene.paint(image,u,v,foot,1.15);if(done){for(let i=0;i<9;i++){const h=15+15*Math.abs(Math.sin(t/150+i*1.8))-Math.abs(i-4)*3;box(u-15+i*3.5,v-37-h,4,h,i%3?'#ff7a2c':'#ffb03a');if(i>2&&i<7)box(u-14+i*3.5,v-37-h*.5,3,h*.5,'#fff0a0')}glow(u,v-50,80+9*Math.sin(t/170),'#ffa03c77')}else if(near)title(u,v-60,'[P] Acender','#89ffbf');else if(Math.sin(t/400+s.i)>.4)box(u-3+s.i%5,v-43,2,2,'#ff8a3c')}})}
 for(const [id,g] of Object.entries(S.gates))if(!far(g.x,g.y,900)){umbraLamp(g.x,g.y,230,.9,40);list.push({x:g.x,y:g.y,wide:120,paint:(u,v)=>{const {image,foot}=umbraArt[id==='tribunal'?'court':'throne'](),near=Math.hypot(g.x-p.x,g.y-p.y)<=95;oval(u,v,68,14,'#04060f77');landScene.paint(image,u,v,foot);glow(u,v-42,76+8*Math.sin(t/600),id==='tribunal'?'#ffe0a044':'#a88aff66');if(id==='nihil')for(let i=0;i<12;i++){const a=i*.524+t/1300,k=66+9*Math.sin(t/500+i);box(u+k*Math.cos(a),v-46+k*.6*Math.sin(a),3,3,i%2?'#fff':'#a88aff')}title(u,v+20,(near?'[P] ':'')+seaGates[id].name,near?'#89ffbf':gold)}})}
 umbraLamp(...S.passage.exit,240,1,44)
 if(!far(cx,cy,1100)){
  umbraLamp(cx,cy,400,1,20);for(const q of [-1,1])umbraLamp(cx+q*190,cy,300,.95)
  for(const [name,x,y,w,h] of S.buildings)list.push({x,y:y+h,wide:90,paint:(u,v)=>{oval(u,v,w+6,12,'#04060f66');const {image,foot}=umbraArt.building(name);landScene.paint(image,u,v,foot);if(name!=='portaoossos')glow(u,v-26,56,'#ffb84a55');if(name==='capelaluz')glow(u,v-93,46+6*Math.sin(t/300),'#ffe07a88');if(name==='tavernaossos')for(let i=0;i<3;i++){const k=(t/1700+i/3)%1;c.globalAlpha=1-k;c.font='13px Arial';c.fillStyle='#ffd86a';c.fillText(i%2?'♪':'♫',u-13+i*13+Math.sin(k*6)*6,v-72-k*36);c.globalAlpha=1}}})
  // A última vela, no meio da praça.
  list.push({x:cx,y:cy,service:true,paint:(u,v)=>{oval(u,v,33,11,'#e8dcc0');oval(u,v-2,27,8,'#f8f0dc');for(let j=0;j<62;j+=3)box(u-13+j*.04,v-5-j,26-j*.08,3,j%9?'#f4ecd8':'#e4d8bc');for(const q of [-11,-3,9])box(u+q,v-58,4,17+Math.abs(q)*2,'#fffaf0');box(u-1,v-73,3,8,'#4a3428');for(let i=0;i<9;i++){const h=17+13*Math.abs(Math.sin(t/190+i*1.6))-Math.abs(i-4)*4;box(u-11+i*2.7,v-70-h,3,h,i%3?'#ff9a3c':'#ffc85a');if(i>2&&i<6)box(u-11+i*2.7,v-70-h*.6,3,h*.6,'#fffbe0')}glow(u,v-80,130+12*Math.sin(t/240),'#ffc05a77')}})
  // Recém-chegados sobem do portal até a praça, e o gato preto.
  for(let i=0;i<4;i++){const k=(t/19000+i/4)%1,[ex,ey]=S.passage.exit,x=ex+(cx-ex)*k+Math.sin(k*9+i)*20,y=ey-26+(cy+48-ey)*k;list.push({x,y,service:true,paint:(u,v)=>{umbraSoul('justa',u,v,t+i*400,.85,Math.min(.8,k*5,(1-k)*5));if(k>.45&&k<.62)speech(u,v-44,['Onde estou?','Que lugar bonito.','Alguém viu meu chapéu?','Já é tarde?'][i])}})}
  {const k=t/2600,x=cx+(130+30*Math.sin(k*.7))*Math.cos(k*.5),y=cy+62+34*Math.sin(k),dir=Math.cos(k*.5+1.57)>0?1:-1;list.push({x,y,service:true,paint:(u,v)=>{const s=Math.round(Math.sin(t/80)*2);oval(u,v,9,3,'#04060f66');box(u-7,v-10,14,6,'#1c1624');box(u+dir*8-3,v-15,7,7,'#1c1624');box(u+dir*8-3,v-18,2,3,'#1c1624');box(u+dir*8+2,v-18,2,3,'#1c1624');box(u+dir*9,v-12,2,2,'#8affd8');box(u-6+s,v-4,2,4,'#1c1624');box(u+4-s,v-4,2,4,'#1c1624');box(u-dir*10,v-17+s,2,9,'#1c1624')}})}
  if(e?.kind==='feira')for(let i=0;i<4;i++)list.push({x:cx+130+i*36,y:cy+30+i%2*22,service:true,paint:(u,v)=>{oval(u,v,15,5,'#04060f66');box(u-15,v-15,30,15,'#5a4636');for(let j=0;j<4;j++){const f=['#8ad0ff','#ff9ac8','#ffe07a','#8affd8'][(i+j)%4];oval(u-10+j*7,v-20-Math.sin(t/300+j+i)*3,3,4,f);glow(u-10+j*7,v-20,10,f+'88')}}})
  list.push(...islesFolk(npcTime))
 }
 for(const q of seaLights())if(!far(q.x,q.y)){const near=Math.hypot(q.x-p.x,q.y-p.y)<=40;umbraLamp(q.x,q.y,140);list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{oval(u,v,11,4,'#04060f66');umbraSoul('alma',u,v,t+q.i*400,.95,.95);glow(u,v-26,36+5*Math.sin(t/240+q.i),'#c8e8ff88');title(u,v-60,near?'[P] Guiar':'?',near?'#89ffbf':'#c8e8ff')}})}
 return list
}
// ---- Expedições.
const umbraGlide=(begin,t)=>{const k=(t-begin)/9000;return {x:150*Math.sin(k),y:62*Math.sin(k*1.7+1)}}
function umbraHallFloor(t){
 const r=state.isle?.run,h=r?.hall??0,S=rules.umbra;umbraVoid(t,0,0)
 for(let i=0;i<18;i++){const a=i*.349+t/60000,x=440*Math.cos(a),y=300*Math.sin(a)+Math.sin(t/900+i)*7;c.fillStyle='#0c0818';c.beginPath();c.ellipse(x+6,y+9,15+i%4*7,11+i%3*5,i,0,7);c.fill();c.fillStyle='#3e3258';c.beginPath();c.ellipse(x,y,15+i%4*7,11+i%3*5,i,0,7);c.fill()}
 const room=roomPath('umbra'+h,S.halls[h].open);planked(room,seaPattern(umbraFloors[h],1530+h),['#2a181c','#2a2840','#18141f','#32263a','#0c0818'][h],['#ff7a2c','#8ad0ff','#5a5470','#ffe9b0','#a88aff'][h],h===4?56:38)
 if(h===0){c.strokeStyle='#ff7a2c55';c.lineWidth=5;for(const q of [-70,0,70]){c.beginPath();c.moveTo(-240,q);c.lineTo(150,q*.6);c.stroke()}}
 if(h===1){for(const q of [44,88,130]){c.strokeStyle='#8ad0ff44';c.lineWidth=3;c.beginPath();c.arc(0,0,q,0,7);c.stroke()}c.fillStyle='#ffe9b033';c.beginPath();c.arc(0,0,26,0,7);c.fill()}
 if(h===2&&r?.extra?.lamp){const q=umbraGlide(r.extra.lamp,t);c.fillStyle='#8affd822';c.beginPath();c.arc(q.x,q.y,58,0,7);c.fill();c.strokeStyle='#8affd888';c.lineWidth=2;c.setLineDash([9,7]);c.stroke();c.setLineDash([])}
 if(h===3){c.strokeStyle='#ffe9b055';c.lineWidth=4;c.strokeRect(-150,-66,300,132);for(const q of [-1,1]){c.beginPath();c.arc(q*95,0,31,0,7);c.stroke()}}
 if(h===4){c.save();c.clip(room);for(let i=0;i<60;i++){c.globalAlpha=.3+.6*Math.max(0,Math.sin(t/700+i*1.9));c.fillStyle=i%4?'#c8b8ff':'#fff';c.fillRect(-340+(i*191)%680,-135+(i*113)%345,2+i%2,2+i%2)}for(let i=0;i<5;i++){const a=(t/2400+i*1.257)%6.2832;c.globalAlpha=.22;c.strokeStyle='#a88aff';c.lineWidth=9;c.beginPath();c.arc(0,-60,60+i*52,a,a+1.9);c.stroke()}if(r?.extra?.void){c.globalAlpha=.45;c.fillStyle='#000';c.fillRect(-360,-220,720,440)}c.restore();c.globalAlpha=1}
 seaHazards(r,t,room)
}
function umbraHallObjects(t){
 const S=rules.umbra,r=state.isle?.run,h=r?.hall??0,list=[],put=(n,name,x,y,k=.9)=>list.push({x,y,service:true,paint:(u,v)=>{landScene.paint(landScene.prop(S.islands[n].art,name,Math.abs(x)%3),u,v,8,k);if(name==='candelabro')glow(u,v-52,36+4*Math.sin(t/200+x),'#ffb84a77')}});umbraLamps=[]
 if(h===0)for(const [x,y] of [[-215,-112],[0,-116],[-215,112],[0,116]])put(5,'correntes',x,y)
 if(h===1){for(const [x,y] of [[-165,-92],[165,-92],[-165,92],[165,92]])put(4,'candelabro',x,y);list.push({x:0,y:0,service:true,paint:(u,v)=>{const e=r?.extra||{good:0,wrong:0,goal:14},k=Math.max(-13,Math.min(13,e.wrong*5-e.good*.9+3));oval(u,v,27,9,'#04060f77');box(u-19,v-7,38,7,'#8a6a34');box(u-3,v-72,6,66,'#e8c86a');c.strokeStyle='#ffe9b0';c.lineWidth=4;c.beginPath();c.moveTo(u-38,v-68-k);c.lineTo(u+38,v-68+k);c.stroke();for(const [q,f] of [[-1,'#8ad0ff'],[1,'#ff6a6a']]){const y=v-68+q*k;c.lineWidth=1;for(const s of [-1,1]){c.beginPath();c.moveTo(u+q*38,y);c.lineTo(u+q*38+s*12,y+27);c.stroke()}box(u+q*38-13,y+27,26,4,'#e8c86a');oval(u+q*38,y+22,q<0?3+e.good*.5:3+e.wrong*2,q<0?3+e.good*.4:3+e.wrong*1.6,f)}glow(u,v-52,56,'#ffe9b044');title(u,v-92,'Pesadas '+e.good+' / '+e.goal+'   ·   erros '+e.wrong+' / 4',e.wrong>2?'#ff8a8a':'#ffe9b0')}})}
 if(h===2){for(const [x,y] of [[-225,-104],[-75,-104],[75,-104],[225,-104]])put(10,'colunanegra',x,y,.9);if(r?.extra?.lamp){const q=umbraGlide(r.extra.lamp,t);umbraLamp(q.x,q.y,185,1,30);list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{const s=Math.sin(t/500)*3;box(u-7,v-49+s,14,3,'#6a5a7a');box(u-6,v-46+s,12,15,'#8affd8');box(u-3,v-43+s,6,9,'#fff');box(u-7,v-31+s,14,3,'#6a5a7a');box(u-1,v-55+s,2,6,'#6a5a7a');glow(u,v-38+s,62+6*Math.sin(t/200),'#8affd888')}})}}
 if(h===3)for(const [x,y] of [[-185,-62],[185,-62],[-185,62],[185,62]])put(10,'colunanegra',x,y,.9)
 if(h===4)for(const q of [-1,1])for(const x of [190,285])put(11,'colunanegra',q*x,-104+(x-190)*.55,1)
 // Almas na plateia.
 if(h!==2)for(let i=0;i<10;i++){const q=i%2?-1:1,x=q*(270+i*9),y=-150+i*21;list.push({x,y,service:true,paint:(u,v)=>umbraSoul(h===3&&i%3?'justa':'alma',u,v-13,t+i*370,.7,.4)})}
 return list
}
// ---- Escuridão: um véu em um quarto do tamanho, furado por luz.
let umbraVeil=null
function umbraDark(w,h,t,depth,sight){
 const k=4,W=Math.ceil(w/k),H=Math.ceil(h/k);if(!umbraVeil)umbraVeil=document.createElement('canvas');if(umbraVeil.width!==W||umbraVeil.height!==H){umbraVeil.width=W;umbraVeil.height=H}
 const g=umbraVeil.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(6,4,16,'+depth+')';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out'
 for(const [x,y,r,a,up] of [[p.x,p.y,sight,1,22],...umbraLamps]){const [u,v]=project(x,y),X=(u+ox)/k,Y=(v+oy-up)/k,R=r*(1+.025*Math.sin(t/230+x))/k;if(X<-R||Y<-R||X>W+R||Y>H+R)continue;const q=g.createRadialGradient(X,Y,R*.12,X,Y,R);q.addColorStop(0,'rgba(0,0,0,'+a+')');q.addColorStop(.5,'rgba(0,0,0,'+a*.7+')');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.ellipse(X,Y,R,R*.8,0,0,7);g.fill()}
 c.save();c.imageSmoothingEnabled=true;c.drawImage(umbraVeil,0,0,W*k,H*k);c.restore()
}
function umbraSky(w,h,t){
 const S=rules.umbra
 if(p.room>=rules.realmTools.EXPEDITION){
  const r=state.isle?.run,q=r?.hall??0;if(q===2&&!r?.won)umbraDark(w,h,t,.84,150);landSky(w,h,t,{accent:['#ff7a2c','#8ad0ff','#8affd8','#ffe9b0','#c8b8ff'][q],weather:['brasa','poeira','nevoa','poeira','estrela'][q]})
  const v=r?.extra?.verdict;if(v&&t<v.at+500){
   // Sentença em letras grandes, com o tempo que falta.
   const stop=v.mode==='parado',watch=t>=v.watch,k=Math.max(0,Math.min(1,(v.at-t)/(v.at-v.start))),x=w/2,y=h*(w<700?.42:.17),f=stop?'#ff8a8a':'#89ffbf';c.save();c.textAlign='center';c.font='bold '+(watch?40:34)+'px Georgia';c.lineWidth=7;c.strokeStyle='#0a0614';const text=t>=v.at?'Sentença cumprida':stop?'PARADO!':'CORRA!';c.strokeText(text,x,y);c.fillStyle=f;c.fillText(text,x,y);c.font='bold 14px Arial';c.lineWidth=4;const sub=t>=v.at?'':watch?(stop?'Não se mexa agora':'Não pare agora'):'Prepare-se';c.strokeText(sub,x,y+24);c.fillStyle='#fff6dc';c.fillText(sub,x,y+24);c.restore();box(x-81,y+33,162,8,ink);box(x-80,y+34,160*k,6,f)
  }
  return
 }
 const fires=state.isle?.digs.length||0;umbraDark(w,h,t,.76-fires*.012,270+fires*17);const z=S.at(p.x,p.y);landSky(w,h,t,z||{accent:'#8affd8',weather:'nevoa'})
}
function umbraMini(ctx,big){
 const S=rules.umbra;ctx.fillStyle='#4a3e58';ctx.save();ctx.translate(big?22:12,big?38:22);ctx.fill(umbraRing(0,'rim'));ctx.restore()
 ctx.fillStyle='#2a8a80';ctx.fill(umbraRing(0,'rim'));for(const z of S.islands){ctx.fillStyle=z.light;ctx.fill(umbraWedge(z));ctx.strokeStyle=landArt.dark(z.base,.2);ctx.lineWidth=9;ctx.stroke(umbraWedge(z))}
 ctx.fillStyle='#120c22';ctx.fill(umbraRing(S.PIT[0],S.PIT[1]))
 for(const b of S.chains){const [x,y,u,v]=b.line;ctx.strokeStyle='#d8ccec';ctx.lineWidth=36;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 for(const f of S.ferries){ctx.strokeStyle='#e8fff4';ctx.lineWidth=13;ctx.setLineDash([26,20]);ctx.beginPath();ctx.moveTo(...f.from);ctx.lineTo(...f.to);ctx.stroke();ctx.setLineDash([])}
}
realmDraw.umbra={floor:umbraFloor,hallFloor:umbraHallFloor,objects:umbraObjects,hallObjects:umbraHallObjects,sky:umbraSky,mini:umbraMini,marks:'✦',hop:'≈',back:'#0e0a1c',boat:umbraArt.barge,
 gate(u,v,t){const {image,foot}=umbraArt.portal();oval(u,v,49,12,'#04060f88');landScene.paint(image,u,v,foot);glow(u,v-47,74+8*Math.sin(t/400),'#a05aff77');for(let i=0;i<12;i++){const a=i*.524+t/700,k=(t/1900+i/12)%1,r=39*(1-k);box(u+r*Math.cos(a)*.7,v-47+r*1.1*Math.sin(a),3,3,i%3?'#d8b8ff':'#8affd8')}},
 shape:()=>inIsles()?null:roomPath('umbra'+(state.isle?.run?.hall??0),rules.umbra.halls[state.isle?.run?.hall??0].open),
 map:{k:.184,cy:226,paper:'#b8aac4',lore(g){g.strokeStyle='#3a2a5a33';g.lineWidth=2;for(let i=1;i<9;i++){g.beginPath();g.ellipse(330,226,i*52,i*36,0,0,7);g.stroke()}for(let i=0;i<60;i++){g.fillStyle='#fff6';g.fillRect(i*197%640,i*131%460,2,2)}}}}
