// Casa e bairro na tela: decorar, colocar móveis com o ponteiro, desenho dos móveis e painel do bairro.
let homeBrush=null,homePick=null,homeTab=0,homeBar=null
const homeSet=()=>state.estate?.home?.set||[]
const homeMine=()=>p.room===5&&!p.visiting&&!!p.house
// ---- Desenho. (u,v) é o pé do móvel; cada um tem luz e movimento próprios quando faz sentido.
const homeArt={
 mesa(u,v){oval(u,v,23,8,'#1a101a66');for(const q of [-17,14])box(u+q,v-13,4,13,'#5a3420');oval(u,v-15,23,8,'#6a4028');oval(u,v-17,23,8,'#a8703c');oval(u-3,v-18,14,4,'#c08a50');box(u-5,v-24,7,6,'#e8e0d0');box(u+2,v-22,2,3,'#e8e0d0');box(u+8,v-20,5,3,'#c83a4a')},
 cadeira(u,v){oval(u,v,10,4,'#1a101a66');for(const q of [-8,6])box(u+q,v-10,3,10,'#5a3420');box(u-9,v-13,19,5,'#a8703c');box(u-9,v-30,3,18,'#7a4a2c');box(u+7,v-30,3,18,'#7a4a2c');for(const j of [28,22])box(u-7,v-j,15,3,'#a8703c');box(u-7,v-15,15,3,'#c83a4a')},
 estante(u,v){oval(u,v,21,6,'#1a101a66');box(u-20,v-58,41,58,'#4a2c1c');box(u-17,v-55,35,52,'#2a1810');for(let j=0;j<4;j++){box(u-17,v-43+j*13,35,3,'#7a4a2c');for(let i=0;i<7;i++){const h=7+(i*5+j*3)%4;box(u-16+i*5,v-43+j*13-h,4,h,['#c83a4a','#3a7ac8','#d8a84a','#4a9a5a','#8a5ac0'][(i+j*2)%5])}}box(u-20,v-60,41,4,'#8a5a34')},
 sofa(u,v){oval(u,v,29,8,'#1a101a66');box(u-26,v-28,53,17,'#7a2c3c');box(u-24,v-26,49,3,'#a84458');box(u-24,v-15,49,10,'#a84458');box(u-1,v-15,2,10,'#7a2c3c');for(const q of [-29,22])box(u+q,v-20,8,17,'#8a3448');for(const q of [-24,20])box(u+q,v-4,4,4,'#3a2018');box(u-19,v-23,11,9,'#ffd86a')},
 lareira(u,v,t){oval(u,v,29,8,'#1a101a66');box(u-27,v-46,55,46,'#6a6470');for(let j=0;j<5;j++)for(let i=0;i<5;i++)box(u-26+i*11+(j%2?-4:0),v-45+j*9,9,7,(i+j)%2?'#7c7684':'#5a5460');box(u-31,v-51,63,6,'#8a5a34');box(u-15,v-27,31,27,'#140c10');for(let i=0;i<8;i++){const h=8+13*Math.abs(Math.sin(t/170+i*1.7));box(u-12+i*3,v-2-h,4,h,i%3?'#ff7a2c':'#ffc04a')}box(u-13,v-4,27,4,'#4a2c1c');glow(u,v-14,62+5*Math.sin(t/190),'#ff9a4a66');box(u-22,v-60,7,9,'#ffd86a');box(u+15,v-59,9,8,'#6ab0d8')},
 aquario(u,v,t){oval(u,v,25,7,'#1a101a66');box(u-22,v-15,45,15,'#5a3828');box(u-24,v-47,49,33,'#cfe8f0');box(u-22,v-45,45,29,'#1f6f92');box(u-22,v-20,45,4,'#d8c08a');for(let i=0;i<3;i++){const x=Math.sin(t/(900+i*230)+i*2)*15,f=Math.cos(t/(900+i*230)+i*2)>0?1:-1;box(u+x-3,v-39+i*7,6,3,['#ff8a3a','#ffe06a','#ff7ab0'][i]);box(u+x-f*5-1,v-40+i*7,2,5,['#ff8a3a','#ffe06a','#ff7ab0'][i])}for(let i=0;i<3;i++)box(u-15+i*13,v-29+Math.round(Math.sin(t/500+i)),2,10,'#4ac07a');for(let i=0;i<4;i++){const k=(t/1900+i*.25)%1;box(u+15-i%2*3,v-20-k*24,2,2,'#e8ffff')}glow(u,v-30,34,'#5ac8f044')},
 piano(u,v){oval(u,v,31,9,'#1a101a66');box(u-28,v-47,57,41,'#17131c');box(u-28,v-47,57,3,'#4a4254');box(u-31,v-25,63,8,'#2a2430');for(let i=0;i<14;i++)box(u-28+i*4,v-24,3,6,'#fff6e8');for(let i=0;i<13;i++)if(i%7!==2&&i%7!==6)box(u-26+i*4,v-24,2,3,'#17131c');for(const q of [-27,22])box(u+q,v-17,5,17,'#17131c');box(u-9,v-42,19,12,'#e8e0d0');for(let j=0;j<3;j++)box(u-7,v-39+j*3,15,1,'#4a4254')},
 vasoplanta(u,v,t){oval(u,v,11,4,'#1a101a66');box(u-8,v-13,17,13,'#b8603a');box(u-10,v-16,21,4,'#d87a4a');for(let i=0;i<7;i++){const a=-2.7+i*.36+Math.sin(t/1300+i)*.04;for(let j=0;j<6;j++)oval(u+Math.cos(a)*j*4,v-17+Math.sin(a)*j*5+j*j*.35,3,2,i%2?'#4a9a4a':'#2f7a42')}},
 abajur(u,v,t){oval(u,v,9,3,'#1a101a66');oval(u,v-2,8,3,'#8a5a34');box(u-1,v-37,3,36,'#b8862c');for(let j=0;j<11;j++)box(u-6-j*.6,v-49+j,13+j*1.2,1,j%4?'#ffe0a0':'#d8a84a');glow(u,v-38,46+3*Math.sin(t/700),'#ffd86a55')},
 quadro(u,v){oval(u,v,17,5,'#1a101a66');for(const q of [-13,11])box(u+q,v-37,3,37,'#7a4a2c');box(u-19,v-50,39,29,'#b8862c');box(u-16,v-47,33,23,'#6ab0d8');box(u-16,v-34,33,10,'#4a8a4a');oval(u+8,v-41,4,4,'#ffe88a');for(let j=0;j<9;j++)box(u-9-j*.6,v-41+j,1+j*1.3,1,'#e8f0f8')},
 tapete(u,v){for(const [r,f] of [[41,'#ffd86a'],[38,'#2f5a8a'],[28,'#e8dcc0'],[25,'#b83a4a'],[12,'#ffd86a'],[9,'#2f5a8a']]){c.fillStyle=f;c.beginPath();c.ellipse(u,v,r,r*.62,0,0,7);c.fill()}},
 pele(u,v){c.fillStyle='#a89884';c.beginPath();c.ellipse(u,v,36,17,.1,0,7);c.fill();c.fillStyle='#d8ccb8';c.beginPath();c.ellipse(u,v-1,32,14,.1,0,7);c.fill();for(const [a,b] of [[-32,-11],[-30,12],[30,-9],[31,13]])oval(u+a,v+b,8,5,'#d8ccb8');for(let i=0;i<20;i++)box(u-23+(i*17)%47,v-8+(i*7)%15,3,1,'#f4ecdc')},
 bauzinho(u,v){oval(u,v,16,5,'#1a101a66');box(u-15,v-14,31,14,'#7a2c5a');for(let j=0;j<8;j++)box(u-15+j*.4,v-14-j,31-j*.8,1,'#a8447a');for(const q of [-11,8])box(u+q,v-21,3,21,'#ffd86a');box(u-3,v-15,7,7,'#ffd86a');box(u,v-12,1,3,'#4a2c1c')},
 rede(u,v,t){oval(u,v,33,8,'#1a101a55');for(const q of [-33,31])box(u+q,v-41,4,41,'#7a4a2c');const s=Math.sin(t/1200)*2;for(let i=-29;i<=29;i+=2){const y=v-12-(i/29)**2*22+s*(1-(i/29)**2);box(u+i,y-6,2,9,i%6?'#e8dcc0':'#c83a4a')}},
 fonte(u,v,t){oval(u,v,33,12,'#1a101a66');oval(u,v-6,32,12,'#8a8a94');oval(u,v-8,27,9,'#3aa0c8');box(u-4,v-33,9,25,'#a8a8b4');oval(u,v-33,13,5,'#a8a8b4');oval(u,v-35,10,3,'#6ad0f0');for(let i=0;i<12;i++){const k=(t/900+i/12)%1,a=i*2.4;box(u+Math.cos(a)*k*21,v-37-Math.sin(k*3.14)*13+k*26,2,3,'#c8f4ff')}},
 banco(u,v){oval(u,v,27,7,'#1a101a66');for(const q of [-21,18])box(u+q,v-13,4,13,'#3a3a44');for(let j=0;j<3;j++)box(u-25,v-15+j*3,51,2,'#a8703c');for(let j=0;j<3;j++)box(u-25,v-30+j*4,51,3,'#8a5a34');oval(u+15,v-19,5,4,'#e8a04a');box(u+18,v-25,3,4,'#e8a04a')},
 varal(u,v,t){for(const q of [-41,39]){oval(u+q,v,5,2,'#1a101a66');box(u+q-1,v-47,3,47,'#7a4a2c')}for(let i=0;i<10;i++){const x=-36+i*8,y=v-44+Math.sin((i+.5)/10*3.14)*10,s=Math.sin(t/400+i)*1.5;for(let j=0;j<8;j++)box(u+x+j*.4+s*j/8,y+j,7-j*.8,1,['#e8483a','#ffd84a','#4ab06a','#4a8ae0','#c86ae0'][i%5])}},
 poco(u,v,t){oval(u,v,27,10,'#1a101a66');for(let i=0;i<10;i++)box(u-24+i*5,v-14-(i%2),5,14,i%2?'#7c7684':'#5a5460');oval(u,v-15,24,8,'#8a8494');oval(u,v-15,19,6,'#0c2a44');for(const q of [-21,18])box(u+q,v-51,4,37,'#7a4a2c');for(let j=0;j<13;j++)box(u-4-j*2.1,v-67+j*1.4,9+j*4.2,2,j%3?'#a8443a':'#c8604a');for(let i=0;i<5;i++){const k=(t/2100+i/5)%1;c.globalAlpha=1-k;glow(u-9+i*5,v-17-k*31,5,'#ffe88a');c.globalAlpha=1}}
}
function homePaint(q,u,v,t,flip){
 if(flip){c.save();c.translate(u,0);c.scale(-1,1);c.translate(-u,0)}
 if(q.art[0]==='=')homeArt[q.art.slice(1)](Math.round(u),Math.round(v),t)
 else{const i=rules.home.list.indexOf(q),z={i:9000+i,ground:'laje',base:q.colors[0],light:q.colors[1],accent:q.colors[2]};oval(u,v,15,5,'#1a101a55');landScene.paint(landScene.prop(z,q.art,1),u,v,8,.8);if(['vela','cogumelao','cristalao','lanterna','candelabro','diamante','vitral'].includes(q.art))glow(u,v-26,30+3*Math.sin(t/420+i),q.colors[2]+'55')}
 if(flip)c.restore()
}
// ---- Piso e tapete, em coordenadas do chão.
const homeFloors=new Map()
function homeSurface(key){
 if(homeFloors.has(key))return homeFloors.get(key)
 const cv=document.createElement('canvas');cv.width=446;cv.height=252;const g=cv.getContext('2d'),r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)},n=(i,m)=>((i*7919+m*131)%97)/97
 if(key==='tabua')for(let y=0,j=0;y<252;y+=12,j++)for(let x=-40+j%2*31,i=0;x<446;x+=62,i++){r(x,y,61,11,['#7a4e30','#855637','#70462b'][Math.floor(n(i+j*9,1)*3)]);r(x,y,61,1,'#a87a50');r(x+7,y+5,2+n(i,j)*30,1,'#5a361f')}
 if(key==='pedra')for(let y=0,j=0;y<252;y+=26,j++)for(let x=-20+j%2*19,i=0;x<446;x+=38,i++){r(x,y,37,25,['#8f8b94','#99959e','#86828c'][Math.floor(n(i+j*7,2)*3)]);r(x,y,37,2,'#b4b0ba');r(x+35,y,2,25,'#66626c')}
 if(key==='xadrez')for(let y=0,j=0;y<252;y+=28,j++)for(let x=0,i=0;x<446;x+=28,i++){r(x,y,28,28,(i+j)%2?'#2a2630':'#e4dcd0');r(x,y,28,1,'#ffffff33')}
 if(key==='tatame')for(let y=0,j=0;y<252;y+=42,j++)for(let x=-42+j%2*42,i=0;x<446;x+=84,i++){r(x,y,83,41,'#b8b070');for(let k=0;k<41;k+=3)r(x,y+k,83,1,'#a49c5c');r(x,y,83,3,'#3a5a3a');r(x,y+38,83,3,'#3a5a3a')}
 if(key==='musgo'){r(0,0,446,252,'#47703c');for(let i=0;i<900;i++)r((i*197)%446,(i*89)%252,3+i%3,2,['#5a8a48','#3a5f32','#7ab05a'][i%3]);for(let i=0;i<40;i++)r((i*271)%440,(i*113)%248,3,3,['#ffe08a','#ffb0d0','#ffffff'][i%3])}
 if(key==='marmore'){for(let y=0,j=0;y<252;y+=42,j++)for(let x=0,i=0;x<446;x+=56,i++){r(x,y,55,41,(i+j)%2?'#e8e6ec':'#dcd8e2');r(x,y,55,1,'#ffffff')}g.strokeStyle='#b8b0c4';for(let i=0;i<34;i++){let x=(i*137)%446,y=(i*71)%252;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+=9+n(i,k)*13,y+=n(k,i)*17-8);g.stroke()}}
 if(key==='noite'){const q=g.createLinearGradient(0,0,446,252);q.addColorStop(0,'#141a44');q.addColorStop(.5,'#3a2a6a');q.addColorStop(1,'#0e1a3c');g.fillStyle=q;g.fillRect(0,0,446,252);for(let i=0;i<230;i++)r((i*191)%446,(i*97)%252,1+(i%9?0:1),1+(i%9?0:1),i%5?'#ffffff':'#ffe08a')}
 homeFloors.set(key,cv);return cv
}
const homeRugs={rubro:['#80223d','#e8b04a','#9d3740'],azul:['#1c3a72','#c8d8f0','#2f5aa0'],verde:['#1f5238','#d8d48a','#34784e'],ouro:['#8a6420','#fff0b8','#c8963a'],roxo:['#42286a','#e0b8ff','#6a46a0']}
function homeFloor(){
 const h=state.estate?.home;if(p.room!==5||!h||h.floor==='tabua'&&h.rug==='rubro')return
 c.save();c.transform(.84,.42,-.54,.65,0,0);c.drawImage(homeSurface(h.floor),-223,-126)
 const q=homeRugs[h.rug];if(q){box(-110,-64,220,128,q[0]);box(-105,-59,210,118,q[1]);box(-102,-56,204,112,q[2]);c.fillStyle=q[0];for(const x of [-66,0,66]){c.beginPath();c.moveTo(x-23,0);c.lineTo(x,-27);c.lineTo(x+23,0);c.lineTo(x,27);c.fill()}c.strokeStyle=q[1];c.lineWidth=2;for(const x of [-66,0,66]){c.beginPath();c.moveTo(x-13,0);c.lineTo(x,-15);c.lineTo(x+13,0);c.lineTo(x,15);c.closePath();c.stroke()}}
 c.restore()
}
function homeObjects(){
 return homeSet().map((o,i)=>{const q=rules.home.get(o.k);return q&&{x:o.x,y:o.y,floor:!!q.flat,wide:50,paint(u,v){if(homePick===i&&homeMine()){c.strokeStyle='#89ffbf';c.lineWidth=2;c.beginPath();c.ellipse(u,v,27,12,0,0,7);c.stroke()}homePaint(q,u,v,state.now,o.f)}}}).filter(Boolean)
}
// ---- Ponteiro: coloca o móvel escolhido ou seleciona um que já está na sala.
function pickHome(u,v,x,y){
 if(!homeMine())return false
 if(homeBrush!=null){
  const moving=typeof homeBrush==='number',set=homeSet(),q=rules.home.get(moving?set[homeBrush]?.k:homeBrush);if(!q){homeBrush=null;return false}
  const no=rules.home.fits(set,q,x,y,moving?homeBrush:-1);if(no){tell(no);return true}
  if(moving){send('homeMove',{i:homeBrush,x,y});homeBrush=null}else{send('homePut',{id:homeBrush,x,y});if(rules.home.stock(p,homeBrush)<=1)homeBrush=null}
  homeSync();return true
 }
 if(homePick==null&&!homeBar?.dataset.on)return false
 const hit=homeSet().map((o,i)=>{const [a,b]=project(o.x,o.y),q=rules.home.get(o.k);return {i,d:Math.hypot(u-a,v-b+(q?.flat?0:14))}}).sort((a,b)=>a.d-b.d)[0]
 if(hit&&hit.d<26){homePick=homePick===hit.i?null:hit.i;homeSync();return true}
 homePick=null;homeSync();return false
}
function homeSync(old,request){
 if(!homeBar){homeBar=node(document.body,'div');homeBar.id='homeBar';homeBar.hidden=true}
 if(!homeMine()){homeBrush=homePick=null;delete homeBar.dataset.on;homeBar.hidden=true;homeBar.dataset.sig='';if(p.room===5&&p.visiting)homeGuest();if(current===27&&p.room!==5&&homeTab!==2)closePanel()}
 else{
  const set=homeSet();if(homePick!=null&&!set[homePick])homePick=null
  const brush=homeBrush!=null&&rules.home.get(typeof homeBrush==='number'?set[homeBrush]?.k:homeBrush),sig=[homeBrush,homePick,homeBar.dataset.on,set.length].join();homeBar.hidden=false
  if(homeBar.dataset.sig!==sig){
   homeBar.dataset.sig=sig;homeBar.replaceChildren();const b=(text,run)=>{const e=node(homeBar,'button',text);e.type='button';e.onclick=run;return e}
   if(brush){node(homeBar,'span','Toque no chão: '+brush.name);b('Cancelar',()=>{homeBrush=null;homeSync()})}
   else if(homePick!=null){const i=homePick;node(homeBar,'span',rules.home.get(set[i].k).name);b('Mover',()=>{homeBrush=i;homePick=null;homeSync()});b('Virar',()=>send('homeTurn',{i}));b('Guardar',()=>{homePick=null;send('homeTake',{i})})}
   else{b('⌂ Decorar',()=>{homeBar.dataset.on=1;panel(27)});if(homeBar.dataset.on)node(homeBar,'span','Toque em um móvel para mexer.')}
  }
 }
 if(current===27&&old&&request?.action){const top=popup.scrollTop;homePanel();popup.scrollTop=top}
}
function homeGuest(){
 const w=state.ward,m=w?.members?.find(m=>m.id===p.visiting);homeBar.hidden=!m;if(!m||homeBar.dataset.sig==='g'+m.id)return
 homeBar.dataset.sig='g'+m.id;homeBar.replaceChildren();node(homeBar,'span','Casa de '+m.name);const b=node(homeBar,'button','Aplaudir');b.type='button';b.onclick=()=>send('wardClap',{id:m.id});const out=node(homeBar,'button','Sair');out.type='button';out.onclick=()=>send('visit',{item:3})
}
// ---- Painel: loja e móveis guardados, acabamento, bairro.
function homePanel(){
 const H=rules.home,h=H.at(p),mine=homeMine();current=27;popup.hidden=false;popup.dataset.view=27;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=closePanel;close.setAttribute('aria-label','Fechar')
 node(popup,'b','Casa e bairro');node(popup,'p',p.gold+' moedas'+(mine?' · '+homeSet().length+' de '+H.most+' móveis na sala':''));node(popup,'hr');if(!mine&&homeTab<2)homeTab=2
 const tabs=node(popup,'div',null,'palActions');['Móveis','Piso e tapete','Bairro'].forEach((s,i)=>{const b=node(tabs,'button',s);b.type='button';b.disabled=!mine&&i<2;if(i===homeTab)b.className='on';b.onclick=()=>{homeTab=i;homePanel()}})
 const button=(at,text,run,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=run;return b}
 if(homeTab===0){
  if(!mine)return
  node(popup,'p','Compre, depois toque no chão para colocar. Móvel é só enfeite: não dá bônus.')
  for(const q of [...H.list].sort((a,b)=>(H.stock(p,b.key)>0)-(H.stock(p,a.key)>0))){
   const n=H.stock(p,q.key),open=H.open(p,q),card=node(popup,'div',null,'palCard'),pic=node(card,'canvas');pic.width=116;pic.height=86;pic.setAttribute('aria-hidden','true');const old=c;c=pic.getContext('2d');c.imageSmoothingEnabled=false;c.translate(58,q.flat?46:76);try{homePaint(q,0,0,900)}finally{c=old}
   const d=node(card,'div');node(d,'b',q.name+(n?' · '+n+' guardado'+(n>1?'s':''):''));node(d,'small',open?q.price+' moedas':H.why(q));const acts=node(d,'div',null,'palActions')
   if(n)button(acts,'Colocar',()=>{homeBrush=q.key;closePanel();homeSync()});if(open)button(acts,'Comprar',()=>send('homeBuy',{id:q.key}),p.gold<q.price);if(n&&q.price)button(acts,'Vender · '+Math.floor(q.price*H.sell),()=>send('homeSell',{id:q.key}))
  }
  return
 }
 if(homeTab===1){
  for(const [title,list,key,got,op] of [['Piso',H.floors,h.floor||'tabua',h.floors||[],'homeFloor'],['Tapete central',H.rugs,h.rug||'rubro',h.rugs||[],'homeRug']]){node(popup,'h3',title,'story-title');for(const q of list){const own=!q.price||got.includes(q.key),r=node(popup,'div',null,'row');node(r,'div',q.name);button(node(r,'div'),key===q.key?'Em uso':own?'Usar':q.price+' moedas',()=>send(op,{id:q.key}),key===q.key||!own&&p.gold<q.price)}}
  return
 }
 const w=state.ward,W=H.ward
 if(!w)return node(popup,'p','Carregando o bairro…')
 if(!w.id){
  node(popup,'p','Um bairro reúne até '+W.size+' casas. Os vizinhos se visitam mesmo com o dono fora do jogo e fazem um mutirão por semana.')
  if(!p.house)return node(popup,'p','Compre uma casa em Cidades → Imóveis para morar em um bairro.')
  const form=node(popup,'div',null,'palActions'),input=node(form,'input');input.maxLength=24;input.placeholder='Nome do bairro';input.setAttribute('aria-label','Nome do bairro');button(form,'Fundar · '+W.cost+' moedas',()=>send('wardFound',{id:input.value}),p.gold<W.cost)
  node(popup,'h3','Bairros abertos','story-title');if(!w.open.length)node(popup,'p','Nenhum por enquanto. Procure em uma cidade ou funde o seu.')
  for(const o of w.open){const r=node(popup,'div',null,'row'),d=node(r,'div',o.name);node(d,'small',o.n+' de '+W.size+' casas · nível '+o.level);button(node(r,'div'),'Morar aqui',()=>send('wardJoin',{id:o.id}))}
  return
 }
 const boss=w.founder===p.id;node(popup,'h3',w.name+' · nível '+w.level,'story-title');node(popup,'p','Mutirão da semana: abates, coletas e fabricações de todos.');const m=node(popup,'progress');m.max=w.goal;m.value=Math.min(w.goal,w.total);m.style.width='100%';m.setAttribute('aria-label','Mutirão');node(popup,'p',Math.min(w.goal,w.total)+' / '+w.goal+' · prêmio: '+W.gold+' ouro e um móvel do bairro para quem fez pelo menos '+W.mine+'.')
 const me=w.members.find(a=>a.id===p.id);button(popup,w.paid?'Recebido':w.won?'Receber prêmio':'Em andamento',()=>send('wardClaim'),!w.won||w.paid||me.n<W.mine)
 for(const a of w.members){const r=node(popup,'div',null,'row'),d=node(r,'div',(a.id===w.founder?'♛ ':'')+a.name+(a.claps?' · ♥ '+a.claps:''));node(d,'small',a.n+' tarefas nesta semana');const acts=node(r,'div');if(a.id!==p.id){button(acts,a.home?'Visitar':'Fechada',()=>{send('wardVisit',{id:a.id});closePanel()},!a.home);if(boss){const k=button(acts,'Remover',()=>{if(k.dataset.sure)send('wardKick',{id:a.id});else{k.dataset.sure=1;k.textContent='Confirmar'}})}}}
 if(!p.publicHome)node(popup,'p','Sua casa está fechada. Abra as visitas em Imóveis, dentro de casa.')
 const row=node(popup,'div',null,'palActions');if(boss)button(row,w.locked?'Aceitar novos moradores':'Fechar a novos moradores',()=>send('wardLock'));const out=button(row,'Sair do bairro',()=>{if(out.dataset.sure)send('wardLeave');else{out.dataset.sure=1;out.textContent='Tocar de novo para sair'}})
}
