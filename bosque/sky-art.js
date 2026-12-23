// Chefes, gente, objetos e prédios do Céu de Éldor, e as asas dos heróis. Completa isles-art.js.
// Poses: act 0 repouso, 1 preparo, 2 golpe. Todos olham para a esquerda.
const skyArt=(()=>{
 const {dark,pale}=landArt,{piece}=isleArt,{robe,face}=landScene.wear
 const cloud=(d,x,y,n,w,f='#ffffff',g='#c8d8ec')=>{for(let i=0;i<n;i++)d.o(x-w/2+i*w/(n-1),y+3-Math.sin(i/(n-1)*3.14)*7,w/n+4,8,g);for(let i=0;i<n;i++)d.o(x-w/2+i*w/(n-1),y-Math.sin(i/(n-1)*3.14)*9,w/n+3,7,f)}
 Object.assign(isleArt.giants,{
  // Um rei feito de vento: coroa de nuvem, braços de espiral, sem pernas.
  windking(d,[a,b,e],v,f,s,act){
   const h=act===2?-15:act===1?9:0,y=s*3;for(let i=0;i<15;i++){const k=i/14,w=9+k*k*43;d.o(h*(k*.8)+Math.sin(i*.9+f*1.57)*(9-k*5),-5-k*83+y*k,w,7,i%3?a:pale(a,.22))}
   for(let i=0;i<7;i++){const k=(i+.5)/7,w=11+k*k*39;d.l(-w+h*k,-9-k*74+y*k,w+h*k,-15-k*74+y*k,2,i%2?b:e,1,0,9)}
   d.o(h,-95+y,47,23,a);d.o(h,-99+y,37,13,pale(a,.2));for(const q of [-1,1])cloud(d,q*41+h,-103+y,4,33);
   for(const q of [-1,1]){const H=act===1?[q*67,-151]:act===2?[q*(q<0?95:73),q<0?-33:-83]:[q*77,-63+q*s*5];d.l(q*43+h,-95+y,q*(act===1?71:69),act===1?-119:-87,19,a,15);d.l(q*(act===1?71:69),act===1?-119:-87,...H,15,pale(a,.12),11);for(let i=0;i<4;i++){const t=i*1.57+f*.8;d.o(H[0]+13*Math.cos(t),H[1]+9*Math.sin(t),7,5,i%2?b:e)}d.o(...H,9,8,'#ffffff')}
   const Y=-125+y+(act===2?7:0);d.o(h,Y,25,21,pale(a,.1));for(let i=0;i<9;i++)d.l(h-17+i*4.3,Y+13,h-29+i*7.3+s*(i%2?3:-3),Y+45-Math.abs(i-4)*4,7,i%2?b:'#ffffff',2,0,3);for(const q of [-1,1])d.p([[h+q*4,Y-5],[h+q*17,Y-11],[h+q*15,Y+2]],'#101a30'),d.o(h+q*10,Y-4,4,3,e);d.o(h,Y+11,act?11:6,act===2?9:act?6:2,'#101a30')
   for(let i=0;i<7;i++)d.p([[h-24+i*8,Y-15],[h-20+i*8,Y-33-(3-Math.abs(i-3))*6],[h-15+i*8,Y-15]],i%2?e:'#ffffff');cloud(d,h,Y-15,6,45)
  },
  rocbird(d,[a,b,e],v,f,s,act){
   const y=-83+s*4+(act===2?17:act===1?-9:0),up=act===1?-47:act===2?29:s*19,h=act===2?-13:0
   for(const q of [1,-1]){for(let i=0;i<8;i++){const x=q*(27+i*11),w=y-31+up*(.4+i*.09)+i*3;d.p([[q*13+h,y-9],[x,w-13],[q*(33+i*11),y+13+up*.25+i*2+(i%2?5:0)],[q*(15+i*4)+h,y+9]],q>0?dark(i%2?a:pale(a,.12),.28):i%2?a:pale(a,.14))}d.l(q*11+h,y-9,q*103,y-37+up*1.05,11,q>0?dark(a,.36):dark(a,.16),4,0,-13);for(let i=0;i<5;i++)d.l(q*(39+i*14),y-17+up*(.5+i*.08),q*(43+i*14),y+3+up*.4,2,b,1)}
   for(let i=0;i<5;i++)d.p([[15+h*.5,y+5+i*2],[67+i*3,y-1+i*9-s*3],[63,y+9+i*9],[13,y+15]],i%2?b:dark(a,.1));d.o(3+h*.6,y+3,29,25,a);d.o(-3+h*.6,y+11,21,16,b);for(let i=0;i<9;i++)d.p([[-15+i%3*11+h*.6,y+1+Math.floor(i/3)*8],[-11+i%3*11+h*.6,y+9+Math.floor(i/3)*8],[-7+i%3*11+h*.6,y+1+Math.floor(i/3)*8]],dark(b,.16))
   for(const q of [-9,11]){d.l(q+h*.5,y+23,q-5+(act===2?-13:0),y+41,9,'#d8a040',6);for(let i=0;i<3;i++)d.l(q-5+(act===2?-13:0),y+41,q-19+i*11+(act===2?-15:0),y+55,5,'#e8b850',1)}
   const X=-31+h*1.6,Y=y-35+(act===2?21:act===1?-9:0);d.l(-9+h,y-9,X+7,Y+7,23,a,19);for(let i=0;i<6;i++)d.p([[X+5+i*3,Y-13+i*3],[X+17+i*4,Y-31+i*4],[X+13+i*3,Y-5+i*4]],i%2?e:b);d.o(X,Y,19,16,pale(a,.1));d.p([[X-11,Y-9],[X-43,Y+3],[X-45,Y+15],[X-31,Y+9],[X-9,Y+9]],'#f0b040');if(act)d.p([[X-9,Y+9],[X-31,Y+17],[X-11,Y+17]],'#c87a28');d.eye(X-7,Y-4,4,e);d.l(X-17,Y-13,X+1,Y-9,4,dark(a,.4));d.o(0,-3,37,5,'#00000030')
  },
  sunkeeper(d,[a,b,e],v,f,s,act){
   const y=s*3+(act===1?-7:0),h=act===2?-11:0,r=act===1?53:act===2?59:47;for(let i=0;i<16;i++){const t=i*.3927+f*.06;d.p([[h+31*Math.cos(t-.09),-111+y+31*Math.sin(t-.09)],[h+(r+i%2*13)*Math.cos(t),-111+y+(r+i%2*13)*.94*Math.sin(t)],[h+31*Math.cos(t+.09),-111+y+31*Math.sin(t+.09)]],i%2?e:'#ff9a3c')}
   d.o(h,-111+y,35,33,a);d.p([[-21+h,-93+y],[21+h,-93+y],[37,-9],[0,-1],[-37,-9]],b);d.p([[-7+h,-93+y],[7+h,-93+y],[11,-5],[-11,-5]],a);for(let i=0;i<5;i++)d.o(h*.5,-81+i*15+y,4,4,'#ff7a3a');for(let i=0;i<7;i++)d.o(-31+i*10,-7+i%2*3,7,5,i%2?a:e)
   for(const q of [-1,1]){const H=act===1?[q*49,-147]:act===2?[q*(q<0?81:47),q<0?-47:-61]:[q*47,-59+q*s*3];d.l(q*19+h,-87+y,...H,13,b,9,q*9);d.o(...H,8,8,'#e0a070');if(q<0||act===1)for(let i=0;i<8;i++)d.p([[H[0]+7*Math.cos(i*.785),H[1]+7*Math.sin(i*.785)],[H[0]+19*Math.cos(i*.785+.3),H[1]+19*Math.sin(i*.785+.3)],[H[0]+7*Math.cos(i*.785+.6),H[1]+7*Math.sin(i*.785+.6)]],e)}
   d.o(h,-109+y,18,19,'#e0a070');d.p([[h-20,-113+y],[h-17,-131+y],[h,-137+y],[h+17,-131+y],[h+20,-113+y],[h+11,-123+y],[h-11,-123+y]],'#ffd86a');for(const q of [-1,1])d.p([[h+q*3,-111+y],[h+q*13,-114+y],[h+q*11,-107+y]],'#fff'),d.o(h+q*7,-111+y,2,2,'#c84a1c');d.o(h,-99+y,act?6:4,act===2?5:2,'#8a3020')
  }
 })
 Object.assign(landScene.props,{
  balaovelho(d,A,B,E,R){const f=['#b85a4a','#5a7a9a','#a88a4a'][R(3)];d.o(-5,-27,29,19,dark(f,.2));for(let i=0;i<5;i++)d.l(-29+i*12,-19,-13+i*4,-45,6,i%2?'#e8d8b8':f,3);d.p([[9,0],[31,-3],[33,-19],[11,-17]],'#8a5c38');for(let i=0;i<4;i++)d.l(11,-3-i*4,32,-5-i*4,1,'#5a3a24');for(let i=0;i<3;i++)d.l(5+i*5,-33+i*5,13+i*8,-17,1,'#e8d8b8')},
  girassolalto(d,A,B,E,R){const h=51+R(17);d.l(0,0,3,-h,5,'#4a8a3a',4,-5);for(const q of [-1,1])d.p([[1,-17],[q*19,-31],[q*15,-15]],'#5aa04a');for(let i=0;i<13;i++)d.o(3+15*Math.cos(i*.483),-h+14*Math.sin(i*.483),6,6,i%2?'#ffc830':'#ffe06a');d.o(3,-h,11,10,'#7a4a24');for(let i=0;i<7;i++)d.o(-2+R(11),-h-5+R(10),1,1,'#c88a48')},
  floreiras(d,A,B,E,R){d.p([[-25,0],[-31,-19],[31,-19],[25,0]],'#d8d0c0');d.b(-33,-23,67,6,'#f0e8d8');for(let i=0;i<9;i++){const x=-27+i*7,y=-29-R(15);d.l(x,-21,x+R(5)-2,y,2,'#4a9a4a',1);for(let j=0;j<4;j++)d.o(x+3*Math.cos(j*1.57),y+3*Math.sin(j*1.57),3,3,[E,'#fff0a0','#ff9ac8','#b0c8ff'][i%4])}for(const q of [-1,1])for(let i=0;i<4;i++)d.o(q*(27+i),-13+i*7,4,3,'#5aa85a')}
 })
 Object.assign(landScene.folk,{
  aeronauta(d,k,pose){const f=['#8a5a38','#4a6a9a','#a84a4a'][k];if(pose)landScene.wear.feet(d,'#3a2c28');else{d.b(-6,-5,5,5,'#3a2c28');d.b(2,-5,5,5,'#3a2c28')}d.p([[-8,-17],[8,-17],[9,-4],[-9,-4]],f);d.b(-1,-16,2,12,'#ffd86a');for(const q of [-1,1])d.l(q*7,-15,q*12,-8,4,f),d.o(q*12,-7,2,2,'#c88a60');d.p([[-9,-18],[9,-18],[11,-14],[-11,-14]],'#f0e4cc');d.l(8,-16,18,-11,4,['#e8583a','#ffd86a','#8ad0e8'][k],2,2,3);face(d,['#c88a60','#8a5a3c','#e8bc94'][k]);d.o(0,-27,8,5,'#5a3a28');for(const q of [-1,1])d.o(q*6,-23,3,4,'#5a3a28');d.b(-8,-29,17,3,'#3a2c28');for(const q of [-1,1])d.o(q*4,-29,3,3,'#a8e8f0')},
  astronoma(d,k){robe(d,k?'#6a7aa8':'#3a3a70','#ffe07a');for(let i=0;i<6;i++)d.b(-9+i*4,-4-i%3*4,2,2,'#ffe9a0');face(d,k?'#e8c0a0':'#a87048');if(k){d.o(0,-28,9,5,'#e8e8f0');d.o(0,-33,5,4,'#e8e8f0');d.b(-6,-15,12,3,'#ffb0c8')}else{d.p([[-10,-26],[3,-47],[10,-26]],'#3a3a70');d.b(-11,-27,22,3,'#ffe07a');d.b(1,-37,3,3,'#ffe9a0');d.p([[-5,-17],[5,-17],[0,-6]],'#e8e8f0')}d.l(13,-31,11,0,2,'#8a6a40');d.o(13,-33,4,4,'#ffe9a0')}
 })
 const wall=(d,w,h,f)=>{d.b(-w,-h,w*2,h,f);for(let i=0;i<5;i++)d.b(-w+R2(i)*w*1.7,-h+7+i*7,9,2,dark(f,.14))},R2=i=>(i*37%100)/100
 const houses={
  oficinaasas(d){wall(d,47,43,'#d8c49c');for(const x of [-47,0,43])d.b(x,-43,5,43,'#7a5434');d.p([[-57,-41],[-39,-69],[39,-69],[57,-41]],'#4a8a9a');for(let i=0;i<6;i++)d.l(-51+i*20,-42,-35+i*14,-67,2,'#3a6a7a');d.p([[-31,0],[-31,-31],[-7,-31],[-7,0]],'#3a2c28');d.b(13,-31,23,17,'#ffe0a0');d.b(24,-31,2,17,'#7a5434');for(const q of [-1,1]){d.p([[0,-71],[q*47,-103],[q*55,-83],[q*31,-73],[q*17,-63]],q<0?'#e8583a':'#ffd86a');d.l(0,-71,q*47,-103,3,'#7a5434');d.l(q*2,-69,q*31,-73,2,'#7a5434')}d.o(0,-71,6,6,'#7a5434')},
  torredosventos(d){d.p([[-27,0],[-19,-83],[19,-83],[27,0]],'#e8e4dc');for(let i=0;i<5;i++)d.b(-25+i,-13-i*16,50-i*3,2,'#c0b8ac');d.p([[-9,0],[-9,-19],[0,-26],[9,-19],[9,0]],'#5a3c2c');d.b(-5,-53,11,13,'#ffe0a0');d.p([[-27,-81],[0,-111],[27,-81]],'#c8583a');d.o(0,-79,7,7,'#7a5434');for(let i=0;i<4;i++){const t=i*1.571+.5,x=47*Math.cos(t),y=-79+47*Math.sin(t);d.l(0,-79,x,y,4,'#7a5434',2);d.p([[x*.3,-79+(y+79)*.3],[x,y],[x-15*Math.sin(t),y+15*Math.cos(t)],[x*.3-13*Math.sin(t),-79+(y+79)*.3+13*Math.cos(t)]],'#f8f0dc')}},
  casadenuvem(d){cloud(d,0,-7,8,87);wall(d,33,37,'#f8f4ec');d.p([[-10,-3],[-10,-23],[0,-30],[10,-23],[10,-3]],'#6a8ab0');for(const x of [-25,15])d.o(x+4,-21,6,7,'#ffe9a0');cloud(d,0,-41,7,77);cloud(d,0,-53,5,51);cloud(d,3,-63,3,23);d.b(17,-75,9,19,'#d8a08a')},
  observatorio(d){wall(d,41,39,'#8a90b8');for(let i=0;i<7;i++)d.b(-41+i*13,-39,3,39,'#6a7098');d.p([[-10,0],[-10,-23],[0,-30],[10,-23],[10,0]],'#2a2c4a');for(let i=0;i<22;i++)d.b(-43+i*.9,-39-i*1.6,86-i*1.8,2,i%4?'#4a5490':'#6a78b8');d.p([[-5,-71],[9,-73],[7,-41],[-7,-41]],'#1a1c38');d.l(3,-53,-33,-87,11,'#d8b050',8);d.l(-31,-85,-41,-95,15,'#f0d080',13);d.o(-41,-95,5,5,'#a8e8ff');d.o(25,-53,3,3,'#ffe9a0');d.o(17,-61,2,2,'#ffe9a0')}
 }
 const building=name=>piece('ceu'+name,houses[name],140,134,10,3)
 // A porta da torre: o pé de algo que não tem fim. sky-draw.js continua a coluna para cima.
 const tower=()=>piece('torreceu',d=>{d.p([[-53,0],[-43,-13],[43,-13],[53,0]],'#8890b0');d.p([[-37,-9],[-31,-141],[31,-141],[37,-9]],'#d8dcec');for(let i=0;i<9;i++){d.b(-35+i*.6,-21-i*14,70-i*1.2,2,'#a8b0cc');for(let j=0;j<4;j++)d.b(-29+j*17+(i%2)*7,-19-i*14,2,12,'#b8c0d8')}d.p([[-17,-9],[-17,-43],[0,-59],[17,-43],[17,-9]],'#3a4470');d.p([[-11,-9],[-11,-40],[0,-51],[11,-40],[11,-9]],'#a8d8ff');d.p([[-4,-9],[-3,-37],[3,-37],[4,-9]],'#fff');for(const q of [-1,1])d.p([[q*31,-61],[q*63,-85],[q*57,-63],[q*47,-53],[q*33,-49]],'#fff4d0');cloud(d,0,-139,6,69)},140,156,8,3)
 const column=()=>piece('colunadevento',d=>{for(let i=0;i<12;i++){const t=i*.524;d.o(39*Math.cos(t),-9+13*Math.sin(t),8,5+i%2*2,i%2?'#a8b0a8':'#8a948c')}d.o(0,-9,29,9,'#5a8a9a');d.o(0,-9,21,6,'#a8f0ff');for(const q of [-1,1]){d.b(q*41-3,-55,6,49,'#8a6a44');d.p([[q*41,-55],[q*41+19,-49],[q*41,-39]],q<0?'#e8583a':'#ffd86a')}},112,70,8,3)
 const star=()=>piece('estrelacaida',d=>{d.o(0,-3,17,5,'#6a5a3a');const q=[];for(let i=0;i<10;i++){const t=-1.57+i*.628,r=i%2?7:17;q.push([r*Math.cos(t),-17+r*Math.sin(t)])}d.p(q,'#ffe07a');d.o(-1,-18,5,5,'#fffbe0')},44,44,6)
 const whale=()=>piece('baleianuvem',d=>{d.l(37,-27,69,-41,15,'#a8c0dc',5,3,9);for(const q of [-1,1])d.p([[65,-41],[83,-51+q*11],[75,-37]],'#a8c0dc');d.o(0,-27,45,23,'#b8d0e8');d.o(-7,-17,37,13,'#f4faff');for(let i=0;i<6;i++)d.l(-39+i*7,-13,-33+i*8,-6,1,'#a8c0dc');d.eye(-29,-27,2,'#1a2440');d.p([[-3,-13],[13,3],[19,-11]],'#98b4d4');d.p([[-17,-49],[19,-51],[17,-43],[-15,-41]],'#c8583a');for(const q of [-13,1,14])d.b(q,-57,3,9,'#8a5c38');d.b(-15,-59,34,3,'#c89050');for(let i=0;i<4;i++)d.o(-29+i*21,-47+i%2*3,9,5,'#ffffff')},188,74,8,2)
 const balloon=k=>piece('balaoceu'+k,d=>{const [a,b]=[['#e8583a','#ffe9c0'],['#4a8ac8','#ffffff'],['#e8b030','#8a3a5a']][k];for(let i=0;i<7;i++)d.p([[-23+i*7.7-4,-59],[-9+i*3-2,-29],[-9+i*3+2,-29],[-23+i*7.7+4,-59]],i%2?a:b);d.o(0,-65,28,25,a);for(const q of [-1,0,1])d.o(q*15,-65,5,24-Math.abs(q)*3,b);d.l(-9,-29,-7,-15,1,'#5a4030');d.l(9,-29,7,-15,1,'#5a4030');d.b(-9,-15,18,13,'#9a6a3c');d.b(-9,-11,18,2,'#6a4628');d.o(0,-18,3,3,'#8a5a3c')},72,100,8,2)
 // ---- Asas dos heróis. beat vai de -1 (embaixo) a 1 (em cima).
 const wingCache=new Map()
 function wing(key,beat){
  const n=Math.round((beat+1)*3),id=key+n;if(wingCache.has(id))return wingCache.get(id)
  const w=rules.wings.get(key)||rules.wings.list[0],[a,b]=w.color,d=landArt.brush(132,84,8),u=(n/3-1)*17,I='#1a1424'
  const feather=(q,m,len,f,g)=>{for(let i=0;i<m;i++){const k=i/(m-1),x=q*(9+k*len),y=-35-u*k*.9-Math.sin(k*2)*9;d.p([[q*5,-31],[x,y-5],[x+q*7,y+19-k*9],[q*(7+k*len*.5),-23+k*3]],i%2?f:g)}d.l(q*4,-31,q*(9+len),-35-u*.9-9,4,dark(f,.25),2,0,-7)}
  for(const q of [-1,1]){
   if(key==='pano'||key==='corsaria'){const L=key==='pano'?47:53;d.p([[q*3,-41],[q*L,-45-u*.7],[q*(L-7),-31-u*.5],[q*29,-25],[q*15,-21],[q*3,-23]],a);d.p([[q*17,-42-u*.2],[q*31,-43-u*.45],[q*25,-26],[q*15,-22]],b);d.l(q*2,-41,q*L,-45-u*.7,3,'#7a5434');for(const k of [15,29])d.l(q*k,-42-u*k/70,q*k*.9,-24,2,'#7a5434');if(key==='corsaria')d.o(q*37,-37-u*.5,4,4,'#22202e')}
   else if(key==='ptero'){d.p([[q*3,-37],[q*25,-53-u*.8],[q*57,-39-u],[q*41,-29-u*.4],[q*29,-19],[q*15,-23],[q*3,-19]],a);d.l(q*3,-37,q*25,-53-u*.8,5,dark(a,.3),3);d.l(q*25,-53-u*.8,q*57,-39-u,3,dark(a,.3),1);d.l(q*25,-53-u*.8,q*29,-19,2,b,1)}
   else if(key==='besouro'){d.p([[q*5,-29],[q*39,-41-u],[q*51,-27-u*.8],[q*21,-17]],'#c8fff0');d.l(q*5,-29,q*49,-31-u,1,b);d.p([[q*2,-37],[q*17,-59-u*.4],[q*33,-57-u*.5],[q*27,-39-u*.2],[q*7,-25]],a);d.l(q*5,-35,q*27,-53-u*.45,2,b,1);d.o(q*21,-49-u*.4,3,3,pale(a,.5))}
   else if(key==='corvo'){feather(q,7,45,a,dark(a,.25));for(let i=0;i<4;i++)d.l(q*(15+i*10),-37-u*i*.2,q*(17+i*11),-25-u*i*.15,2,b,1)}
   else if(key==='grou'){feather(q,8,49,a,pale(b,.75));for(let i=0;i<3;i++)d.p([[q*(43+i*5),-47-u*.85],[q*(53+i*4),-41-u*.9+i*4],[q*(45+i*3),-33-u*.7]],i%2?'#2a2430':b)}
   else if(key==='eldor'){for(const o of [0,1])feather(q,7,51-o*17,o?b:a,o?'#ffffff':pale(a,.5));for(let i=0;i<4;i++)d.o(q*(19+i*11),-43-u*(.3+i*.17),2,2,'#ffffff')}
   else feather(q,9,53,a,b)
  }
  const out={image:landArt.finish(d,2),foot:8};wingCache.set(id,out);return out
 }
 return {building,tower,column,star,whale,balloon,wing,cloud}
})()
