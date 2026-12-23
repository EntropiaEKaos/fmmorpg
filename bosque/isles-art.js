// Criaturas, navios, prédios e gente do Arquipélago. Usa o pincel de lands-art.js.
// Cada bicho tem 4 quadros de respiro, 1 de preparo e 1 de golpe.
const isleArt=(()=>{
 const {brush,finish,dark,pale,tree}=landArt
 const teeth=(d,x,y,n,w=3,s=1)=>{for(let j=0;j<n;j++)d.p([[x+j*w,y],[x+j*w+w/2,y+4*s],[x+j*w+w,y]],'#fff6e4')}
 // A mão da arma: recua no preparo e desce no golpe.
 const swing=(act,s)=>act===1?[9,-34]:act===2?[-26,-12]:[-15,-22+s]
 const bodies={
  pirate(d,[a,b,e],v,f,s,act){
   const lean=act===2?-4:act===1?3:0,bone='#e8e0cc',skin=v===1?bone:v===2?'#8ab8a8':['#d89a70','','','#b87850','#e8b890','#e8b890'][v]
   for(const q of [-1,1])d.l(q*4,-10,q*5+(act===2?q*3:q*s),-1,5,v===1?bone:'#3a3040',5),d.b(q*5-4+(act===2?q*3:0),-3,8,3,'#241c28')
   d.p([[-9+lean,-24],[9+lean,-24],[8,-8],[-8,-8]],a);d.b(-8,-12,17,3,v>3?b:'#5a3c2c');d.b(-1,-12,4,3,e)
   if(v===1)for(let j=0;j<3;j++)d.b(-4+lean,-22+j*4,9,2,bone);if(v>3){for(const q of [-1,1])d.l(q*7+lean,-23,-q*5,-12,2,b);for(const q of [-1,1])d.b(q*9-3+lean,-25,6,3,e)}
   if(v===0||v===3)for(let j=0;j<3;j++)d.b(-5+lean,-21+j*4,11,1,b)
   const x=lean,y=-31+(f%2)
   d.o(x,y,7,7,skin)
   if(v===0){d.b(x-8,y-7,16,5,a);d.p([[x+7,y-6],[x+15,y-3+s],[x+8,y-1]],a);d.b(x-6,y+4,9,3,'#4a2c24')}
   if(v===1){d.p([[x-14,y-5],[x,y-14],[x+14,y-5],[x+9,y-7],[x-9,y-7]],'#2a2434');d.b(x-2,y-10,5,4,bone);d.b(x-4,y+4,8,1,'#3a3040')}
   if(v===2){for(let j=0;j<4;j++)d.l(x-5+j*3,y-5,x-8+j*4,y+4,2,'#2f6a5a',1);d.o(x+5,y-6,3,2,'#ff9a8a')}
   if(v===3){d.b(x-8,y-6,16,3,b);d.b(x-6,y-10,12,5,b);d.b(x-6,y+4,10,4,'#5a3424')}
   if(v===4){d.b(x-8,y-7,16,3,'#22222c');d.b(x-6,y-18,12,12,'#22222c');d.b(x-2,y-14,4,6,e)}
   if(v===5){d.p([[x-15,y-4],[x-2,y-15],[x+14,y-4],[x+8,y-7],[x-9,y-7]],a);d.b(x-14,y-5,28,1,e);d.l(x+3,y-12,x+12,y-18,3,'#fff',1)}
   d.eye(x-3,y-1,1,v===1?e:'#fff');if(v===0)d.o(x+3,y-1,2,2,'#1a1424');else d.eye(x+3,y-1,1,v===1?e:'#fff')
   const [hx,hy]=swing(act,s);d.l(8+lean,-22,13+lean,-13,4,dark(a),4)
   if(v===3||v===4){// arma longa apontada para a frente
    const k=act===2?4:0,h=act?-22:-18;d.l(-7+lean,-21,-13,h,4,a,4);d.l(9+k,h+3,-25+k,h-(act?0:9),4,'#6a4630',3);d.l(-8+k,h-1,-29+k,h-(act?1:11),2,'#a8b0bc');if(act===2){d.o(-35,h-1,6,5,'#ffb03a');d.o(-35,h-1,3,3,'#fff6c0');for(let j=0;j<4;j++)d.o(-39-j,h-6-j*3,3,2,'#d8d4cc')}
   }else if(v===2){d.l(-7+lean,-21,hx+6,hy+4,4,skin,4);d.l(hx+14,hy+2,Math.max(-32,hx-19),hy+(act?0:-6),2,'#8a5c3c');{const n=Math.max(-32,hx-19),o=act?0:-6;d.p([[n,hy-4+o],[n-9,hy+o],[n,hy+4+o]],'#c8d0dc')}
   }else{d.l(-7+lean,-21,hx,hy,4,v===1?bone:a,4);const [u,w]=act===1?[17,-54]:act===2?[-37,-3]:[-24,-37+s];d.l(hx,hy,u,w,3,'#e4eaf4',2,act===2?0:-3,2);d.o(hx,hy,3,3,e)}
  },
  cannoncrab(d,[a,b,e],v,f,s,act){
   for(let j=0;j<3;j++)for(const q of [-1,1])d.l(q*9,-8,q*(21-j*2)+(j%2?s:-s)*2,-1,3,dark(a,.15),2,0,-6)
   d.o(0,-12,16,9,a);d.o(0,-8,11,4,pale(a))
   if(!v){const k=act===2?5:0;d.l(8+k,-22,-17+k,-27,13,b,11);d.o(9+k,-22,7,7,dark(b));d.b(-3+k,-31,3,13,e);d.o(-18+k,-27,5,6,'#141226');if(act===1)d.o(9,-31,3,3,'#ffd04a');if(act===2){d.o(-27,-28,8,7,'#ff8a2c');d.o(-26,-28,4,4,'#fff6c0');for(let j=0;j<4;j++)d.o(-33-j*2,-34-j*4,4,3,'#d8d4cc')}}
   else for(let j=0;j<4;j++)d.p([[-10+j*6,-18],[-7+j*6,-29-j%2*4],[-4+j*6,-18]],b)
   for(const q of [-1,1]){const y=act===1?-30:act===2?-6:-19+s*q,x=q*20;d.l(q*11,-12,x,y+3,4,a);d.o(x,y,6,5,a);d.p([[x-3,y-3],[x+q*2,y-12],[x+4,y-3]],a);d.l(q*4,-18,q*5,-24,2,a);d.eye(q*5,-25,1,e)}
  },
  monkey(d,[a,b,e],v,f,s,act){
   d.l(9,-9,22,-21+s*3,3,a,2,6,5);const h=act===2?-7:act===1?3:0
   for(const q of [-1,1])d.l(q*5,-9+(act===2?-5:0),q*8+s*q,-1,5,a,4),d.o(q*8,-2,4,2,b)
   d.o(h*.5,-16,8,9,a);d.o(h*.5-1,-14,5,6,b);const x=h-2,y=-30+f%2;for(const q of [-1,1])d.o(x+q*8,y,4,4,a),d.o(x+q*8,y,2,2,b);d.o(x,y,8,7,a);d.o(x-1,y+2,6,5,b);d.eye(x-3,y,1,e);d.eye(x+2,y,1,e)
   if(act)d.o(x-1,y+5,3,2,'#4a1424');const p1=act===1?[-9,-44]:act===2?[-25,-15]:[-14,-9];d.l(-6+h,-21,...p1,4,a,4);d.l(7+h,-21,act===1?13:15,act===1?-43:-10+s*2,4,a,4);if(act!==2)d.o(p1[0],p1[1],4,3,'#ffd84a')
   d.b(x-8,y-7,16,3,'#c04a3a');d.p([[x+7,y-6],[x+13,y-2],[x+7,y-2]],'#c04a3a')
  },
  boar(d,[a,b,e],v,f,s,act){
   const h=act===2?-7:act===1?5:0;for(const [x,k] of [[-9,s],[-4,-s],[7,-s],[12,s]])d.l(x+h*.5,-9,x+k*3+(act===2?(x<0?-6:6):0),-1,4,dark(a,.2),3)
   d.o(3+h,-15,16,10,a);for(let j=0;j<9;j++)d.p([[-9+j*3+h,-22+Math.abs(j-4)*.5],[-6+j*3+h,-32+Math.abs(j-3)],[-4+j*3+h,-22]],j%2?'#7a9a4a':dark(a));const y=act===2?-9:act===1?-20:-14;d.o(-13+h,y,9,8,a);d.b(-24+h,y-1,8,7,b);d.b(-23+h,y+1,2,2,'#3a2028');d.b(-20+h,y+1,2,2,'#3a2028');for(const q of [0,1])d.l(-18+h,y+5-q*2,-24+h-q*2,y-7-q,3,'#fff6e4',1,-4);d.eye(-13+h,y-4,1,act?'#ff5a4a':e);d.p([[-9+h,y-6],[-5+h,y-14],[-4+h,y-5]],a)
  },
  mask(d,[a,b,e],v,f,s,act){
   const y=-26+s*2-(act===1?5:0);for(let j=0;j<6;j++)d.l(-9+j*4,y+12,-12+j*5+s*2,-3+j%2*3,3,j%2?'#c8a050':'#8a9a4a',1);for(let j=0;j<7;j++)d.l(-9+j*3,y-13,-19+j*6.4,y-27+Math.abs(j-3)*3,4,[b,'#3a9ac0','#e0b040'][j%3],2)
   d.p([[-14,y-13],[14,y-13],[16,y+2],[7,y+17],[-7,y+17],[-16,y+2]],a);d.p([[-3,y-13],[3,y-13],[3,y+5],[-3,y+5]],'#e8dcc0');for(const q of [-1,1])d.p([[q*4,y-4],[q*12,y-8],[q*11,y+1]],'#141226'),d.o(q*8,y-4,act?3:2,act?3:2,e),d.b(q*11-2,y+4,4,2,b)
   d.o(0,y+10,act===2?7:6,act===2?7:act===1?2:3,'#141226');if(act===2){d.o(-1,y+10,4,4,e);for(let j=0;j<4;j++)d.o(-13-j*6,y+10+Math.sin(j)*3,4-j*.6,3,e)}else for(let j=0;j<4;j++)d.b(-5+j*3,y+9,1,3,'#fff6e4')
  },
  croc(d,[a,b,e],v,f,s,act){
   const h=act===2?-5:act===1?4:0;d.l(12+h,-9,31,-3+s*3,9,a,2,5,3);for(const [x,k] of [[-8,s],[9,-s]])d.l(x+h,-7,x-3+k*2,-1,6,dark(a,.15),5)
   d.o(3+h,-11,17,8,a);d.o(1+h,-7,14,4,b);for(let j=0;j<7;j++)d.p([[-9+j*4+h,-17],[-7+j*4+h,-23],[-5+j*4+h,-17]],dark(a,.2));const up=act===1?-15:act===2?-3:-5;d.p([[-9+h,-19],[-34+h,-13+up],[-34+h,-8+up],[-9+h,-10]],a);d.p([[-9+h,-10],[-33+h,act?-6:-9],[-31+h,act?-2:-5],[-9+h,-4]],dark(a,.1));teeth(d,-32+h,act===1?-20:act===2?-9:-12,7,3);if(act===1)d.p([[-10+h,-12],[-30+h,-18],[-30+h,-7]],'#c85a6a');d.o(-10+h,-20,4,4,a);d.eye(-11+h,-21,1,e)
  },
  ghost(d,[a,b,e],v,f,s,act){
   const y=-27+s*2,h=act===2?-6:act===1?4:0;d.p([[-10+h,y],[10+h,y],[13,y+15],[17+s*2,y+26],[8,y+21],[2,y+27],[-5,y+21],[-13+s,y+25],[-12,y+12]],a);d.o(h,y-2,10,10,a);d.b(-11+h,y-11,22,4,b);d.p([[-16+h,y-9],[h,y-20],[16+h,y-9]],b);d.b(-2+h,y-16,5,4,'#fff')
   for(const q of [-1,1])d.p([[q*2+h,y-4],[q*8+h,y-6],[q*7+h,y+3]],'#1a1c38');d.o(h,y+7,act?5:3,act?6:3,'#1a1c38');const l=act===1?[-15,-49]:act===2?[-32,-20]:[-19,-18+s];d.l(-8+h,y+4,...l,5,a,3);d.l(8+h,y+4,19,act===1?-47:-14-s,5,a,3);d.b(l[0]-3,l[1],7,9,'#3a3440');d.b(l[0]-1,l[1]+2,4,5,'#b0ffd0')
  },
  magmaturtle(d,[a,b,e],v,f,s,act){
   const h=act===2?-9:act===1?7:0;for(const q of [-1,1])d.o(q*12+s*q,-4,6,4,dark(a));d.l(-10,-10,-19+h,-13+s,7,a,7);d.o(-21+h,-15+s,7,6,a);d.eye(-24+h,-17+s,1,e);d.p([[-27+h,-15],[-32+h,-12],[-26+h,-10]],'#c8a890');d.o(1,-13,17,7,dark(a,.4));for(let i=-15;i<0;i++){const w=17*Math.sqrt(1-i*i/240);d.b(1-w,-12+i,2*w,1,a)}for(const [x,y] of [[-8,-16],[2,-21],[11,-15]])d.p([[x-4,y+3],[x,y-3],[x+4,y+3]],b),d.o(x,y,2,1,e)
   const g=act===1?12:act===2?20:7;for(let j=0;j<5;j++)d.p([[-5+j*3,-26],[-4+j*3,-27-g*(1-Math.abs(j-2)*.22)],[-1+j*3,-26]],j%2?b:e)
  },
  diver(d,[a,b,e],v,f,s,act){
   const h=act===2?-5:act===1?3:0;for(const q of [-1,1])d.l(q*4,-9,q*6+s*q,-1,6,b,6),d.b(q*6-5,-3,10,3,dark(a));d.p([[-9+h,-23],[9+h,-23],[8,-8],[-8,-8]],b);d.b(-9,-13,18,3,'#3a3040');d.o(h,-31+f%2,11,11,a);d.o(h-2,-31+f%2,7,7,'#14304a');d.eye(h-4,-32,1,e);d.eye(h,-32,1,e);for(const q of [-1,1])d.p([[h+q*5,-40],[h+q*12,-50],[h+q*9,-37]],b),d.o(h+q*11,-31,3,3,dark(a));d.l(8,-36,16,-15,3,'#3a3040',3,8)
   const l=act===1?[4,-49]:act===2?[-24,-21]:[-15,-15+s];d.l(-7+h,-20,...l,5,b,4);if(act!==2){d.o(l[0]-2,l[1]-3,6,6,'#2a2834');d.l(l[0],l[1]-8,l[0]+3,l[1]-13,2,'#c8a070');d.o(l[0]+4,l[1]-14,2,2,'#ffd04a')}else for(let j=0;j<3;j++)d.o(-31-j*2,-26+j*4,3,3,'#ff8a2c')
  },
  triton(d,[a,b,e],v,f,s,act){
   for(const q of [-1,1])d.p([[q*3,-11],[q*12,-10],[q*13,0],[q*3,0]],dark(a,.15));const h=act===2?-5:act===1?3:0;d.p([[-13+h,-30],[13+h,-30],[9,-9],[-9,-9]],a);for(let j=0;j<3;j++)d.b(-8+h,-26+j*5,17,1,dark(a));d.b(-10,-12,21,4,b);d.p([[-8+h,-31],[8+h,-31],[6+h,-46],[-6+h,-46]],a);for(let j=0;j<5;j++)d.p([[-8+j*4+h,-45],[-6+j*4+h,-53-(j===2?4:0)],[-4+j*4+h,-45]],b);for(const q of [-1,1])d.b(q*3-1+h,-40,3,2,e);d.p([[-5+h,-36],[5+h,-36],[0+h,-24]],pale(a))
   d.l(12+h,-28,17,-13,6,a,5);const p=act===1?[[14,-50],[-24,-46]]:act===2?[[12,-19],[-36,-16]]:[[-17,0],[-17,-51+s]];d.l(-11+h,-28,act===2?-15:-16,act===1?-44:-22,6,a,5);d.l(...p[0],...p[1],3,b);const [x,y]=p[1],w=act?[[0,-6],[-9,0],[0,6]]:[[-6,0],[0,-9],[6,0]];for(const [i,j] of w)d.l(x+(act?6:0),y+(act?0:6),x+i-(act?6:0),y+j-(act?0:6),2,e)
  },
  angler(d,[a,b,e],v,f,s,act){
   const y=-22+s*2,h=act===2?-9:act===1?6:0;d.p([[13+h,y],[26+h,y-10+s*3],[23+h,y],[26+h,y+10-s*3]],b);d.o(h,y,17,14,a);d.o(h+2,y+6,12,6,pale(a,.2));for(let j=0;j<4;j++)d.p([[-3+j*5+h,y-13],[2+j*5+h,y-23],[5+j*5+h,y-11]],b);const g=act===1?9:act===2?2:5;d.p([[-17+h,y-g*.4],[-2+h,y+3],[-15+h,y+g]],'#2a1430');teeth(d,-16+h,y-2,4,3);teeth(d,-14+h,y+g,4,3,-1);d.eye(-5+h,y-5,3,e);d.l(-1+h,y-13,-19+h,y-23+s*2,2,b,1,-3,-9);d.o(-20+h,y-21+s*2,act?5:4,act?5:4,'#fff6a0');d.o(8+h,y+2,5,3,b)
  },
  siren(d,[a,b,e],v,f,s,act){
   d.l(3,-13,21,-4+s*2,9,b,4,3,8);d.p([[18,-5+s*2],[30,-13+s*3],[29,1+s*2]],b);d.o(1,-10,9,8,b);for(let j=0;j<5;j++)d.b(-4+j*3,-10+j%2*3,2,2,pale(b,.5));d.o(0,-22,6,8,'#f0c8a8');d.o(0,-19,7,3,a);const y=-34;for(let j=0;j<7;j++)d.l(-5+j*2,y-4,-11+j*4+s,y+15-Math.abs(j-3)*2,4,a,2,j<3?-3:3);d.o(-1,y,7,7,'#f0c8a8');d.o(1,y-5,8,4,a);d.p([[-5,y-7],[-2,y-14],[0,y-7],[3,y-13],[5,y-6]],'#ffd86a');d.eye(-4,y,1,'#3aa0a0');d.eye(1,y,1,'#3aa0a0')
   if(act){d.o(-3,y+5,act===2?3:2,act===2?4:2,'#5a1430');if(act===2)for(let j=0;j<3;j++)for(let k=-4;k<=4;k++)d.b(-14-j*7-Math.cos(k*.3)*4,y+5+k*(1.5+j*.7),2,2,e)}else d.b(-4,y+4,3,1,'#a04a5a');d.l(-5,-24,-14,act===1?-31:-20+s,3,'#f0c8a8');d.l(-14,-13,-16,-33,3,'#d8a840',2,-6);for(let j=0;j<4;j++)d.l(-15+j,-15-j,-15+j,-31+j,1,'#fff6d0')
  },
  seahorse(d,[a,b,e],v,f,s,act){
   const h=act===2?-6:act===1?4:0;for(let j=0;j<17;j++){const k=j/16;d.o(6*Math.sin(k*5.2)+h*k+4,-4-k*30,3+k*5,3,j%4<1?b:a)}d.l(1,-5,-5,-9,4,a,2,-4,4);d.p([[9+h,-23],[20+h,-29+s*2],[19+h,-15-s],[9+h,-15]],b);d.o(-1+h,-38,8,7,a);d.l(-6+h,-37,-18+h,-34,6,a,4);d.eye(-3+h,-39,1,e);for(let j=0;j<4;j++)d.p([[-4+j*4+h,-43],[-2+j*4+h,-52],[1+j*4+h,-42]],b);const l=act===1?[[21,-31],[-14,-27]]:act===2?[[9,-23],[-41,-21]]:[[14,-8],[-21,-31+s]];d.l(...l[0],...l[1],3,'#8a5c3c',2);const [x,y]=l[1];d.p([[x,y-4],[x-10,y-(act?0:4)],[x,y+4]],'#e8f0f8')
  },
  shark(d,[a,b,e],v,f,s,act){
   const h=act===2?-11:act===1?8:0,y=act===2?-17:-12;d.o(4,-1,24,4,'#c8a878');d.p([[14+h,y],[27+h,y-15+s*3],[24+h,y+4]],a);d.o(1+h,y-2,19,10,a);d.o(-2+h,y+3,14,5,b);d.p([[-1+h,y-10],[8+h,y-27],[13+h,y-8]],a);d.p([[1+h,y+4],[9+h,y+13],[11+h,y+3]],dark(a));const o=act===1?9:act===2?3:4;d.p([[-20+h,y-o*.5],[-5+h,y+2],[-17+h,y+o]],'#5a1a2c');teeth(d,-19+h,y-3,4,3);teeth(d,-17+h,y+o,4,3,-1);d.eye(-8+h,y-6,1,e);for(let j=0;j<3;j++)d.l(1+j*3+h,y-4,j*3+h,y+2,1,dark(a));for(let j=0;j<7;j++)d.b(-22+j*8,-3-(j+f)%3*3,3,2,'#e8cc98')
  },
  chest(d,[a,b,e],v,f,s,act){
   const o=act===1?17:act===2?5:8,h=act===2?-7:0;d.b(-16+h,-15,33,14,a);for(const x of [-16,-2,13])d.b(x+h,-15,4,14,b);d.p([[-16+h,-15],[17+h,-15],[17+h,-16-o*.4],[-16+h,-16-o]],'#3a1024');d.p([[-17+h,-17-o],[17+h,-16-o*.4],[17+h,-28-o*.4],[10+h,-32-o*.5],[-12+h,-32-o],[-17+h,-27-o]],a);for(const x of [-15,0,13])d.l(x+h,-17-o+(x+15)*.02*o,x+h,-31-o+(x+15)*.02*o,3,b);teeth(d,-15+h,-17-o*.9,10,3);teeth(d,-14+h,-15,10,3,-1);for(const q of [-1,1])d.eye(q*6+h,-24-o*.7,2,e);d.l(-3+h,-15,act===2?-35:-15,act===2?-8:-4+s,5,'#e85a7a',4,-3,-4);for(let j=0;j<4;j++)d.o(3+j*4+h,-16-j%2*2,2,1,'#ffe07a');for(const q of [-1,1])d.o(q*11+h,-1,4,2,dark(a))
  },
  eel(d,[a,b,e],v,f,s,act){
   const h=act===2?-9:act===1?6:0;for(let j=0;j<30;j++){const k=j/29,x=22-k*29+h*k,y=-5-k*28-7*Math.sin(k*8+f*1.57)*(1-k*.6);d.o(x,y,4+k*4,4+k*3,j%6<2?b:a)}const x=-8+h,y=-35;d.o(x,y,10,8,a);d.p([[x-5,y-3],[x-19,y+(act===1?-5:0)],[x-5,y+3]],a);d.p([[x-5,y+3],[x-17,y+(act===1?11:6)],[x-3,y+7]],dark(a,.15));teeth(d,x-16,y+1,4,3);d.eye(x-3,y-3,2,b);d.p([[x+2,y-6],[x+12,y-17],[x+13,y-2]],b)
   if(act)for(let j=0;j<5;j++){const t=j*1.26+f;d.l(x+11*Math.cos(t),y+10*Math.sin(t),x+20*Math.cos(t+.3),y+18*Math.sin(t+.3),2,act===2?'#fff':b,1)}
  },
  wave(d,[a,b,e],v,f,s,act){
   const h=act===2?-10:act===1?6:0;d.p([[-20,0],[-17,-15],[-9+h,-33],[3+h,-42],[15+h*.5,-34],[20,-15],[23,0]],a);d.p([[-9+h,-33],[-22+h,-35],[-28+h,-24+s*2],[-22+h,-19],[-19+h,-26],[-10+h,-25]],b);d.o(-4+h,-40,8,5,b);d.o(5+h,-42,7,5,'#fff');for(let j=0;j<4;j++)d.l(-10+j*8,-3,-6+j*6+h*.4,-26,2,pale(a,.4),1,3);for(const q of [-1,1])d.eye(q*6-1+h*.6,-23,2,e);d.o(-1+h*.5,-13,act?6:4,act?5:2,'#14304a');for(let j=0;j<7;j++)d.o(-19+j*7,-1-(j+f)%2*3,4,3,'#fff')
  },
  tentacle(d,[a,b,e],v,f,s,act){
   const x=act===2?-22:act===1?17:s*5,y=act===2?-13:-56;d.l(0,-2,x,y,19,a,7,act===2?17:-x*.8,act===2?-27:0);for(let j=0;j<6;j++){const k=j/6,m=4*k*(1-k);d.o(x*k+(act===2?17:-x*.8)*m-5,-2+(y+2)*k+(act===2?-27:0)*m,4-k*2,3-k,b)}d.l(x,y,x-9,y-5,6,a,3);d.o(0,-1,17,4,'#c8f4ff');for(let j=0;j<5;j++)d.o(-14+j*7,-3-(j+f)%2*3,4,2,'#fff')
  }
 }
 const giants={
  lavacrab(d,[a,b,e],v,f,s,act){
   for(let j=0;j<4;j++)for(const q of [-1,1])d.l(q*42,-29,q*(94-j*13)+(j%2?s:-s)*3,-3,9,dark(a,.12+j*.05),4,q*4,-22)
   const y=act===2?6:act===1?-7:0;d.o(0,-41+y,59,30,a);d.o(0,-31+y,41,14,pale(a,.2));for(let j=0;j<7;j++){const x=-42+j*14;d.p([[x-7,-59+y],[x,-76-(3-Math.abs(j-3))*7-(act?6:0)+y+s*(j%2?2:-2)],[x+7,-59+y]],j%2?b:e)}
   for(const [x,z] of [[-31,-47],[-9,-56],[16,-52],[36,-42]])d.l(x,z+y,x+7,z+12+y,4,b,2),d.o(x+7,z+13+y,3,2,e);d.b(-17,-30+y,35,act?12:6,'#2a0c10');for(let j=0;j<5;j++)d.p([[-15+j*7,-30+y],[-12+j*7,-24+y],[-9+j*7,-30+y]],'#ffe6c0')
   for(const q of [-1,1]){const x=act===1?q*72:act===2?q*47:q*82,z=act===1?-133:act===2?-21:-85+s*q*3;d.l(q*46,-47+y,x,z+18,20,a,14,q*15);d.o(x,z,23,19,a);const o=act===1?17:act===2?3:9;d.p([[x-19,z-9],[x-q*o-6,z-44],[x+1,z-13]],b);d.p([[x+2,z-13],[x+q*o+8,z-42],[x+20,z-8]],b);d.o(x,z+1,9,7,dark(a,.25));d.o(x,z+1,4,3,e);d.l(q*13,-66+y,q*17,-86+y,5,a);d.eye(q*17,-89+y,3,e)}
  },
  gorilla(d,[a,b,e],v,f,s,act){
   const up=act===1,hit=act===2;for(const q of [-1,1])d.l(q*20,-34,q*25,-4,25,a,20),d.o(q*25,-3,15,6,b);d.o(0,-54,39,33,a);d.o(0,-52,25,21,b);for(const q of [-1,1])d.o(q*11,-60,11,9,pale(b,.12));for(const q of [-1,1]){const H=up?[q*50,-126]:hit?[q*39,-8]:[q*56,-15+q*s*4];d.l(q*33,-73,q*(up?55:61),up?-94:-47,25,a,22);d.l(q*(up?55:61),up?-94:-47,...H,22,a,18);d.o(...H,16,13,b);for(let j=0;j<4;j++)d.b(H[0]-12+j*7,H[1]+3,4,6,dark(b,.2));for(let j=0;j<3;j++)d.b(q*46-9,(up?-88:-62)+j*7,19,3,'#e0b040')}
   const y=-95+f%2+(hit?9:0);d.o(0,y,25,23,a);d.o(0,y+5,19,15,b);d.b(-19,y-6,39,7,dark(a));for(const q of [-1,1])d.eye(q*8,y+1,3,e),d.o(q*25,y,6,7,b),d.o(q*3,y+7,2,1,'#1a1424');d.o(0,y+14,act?12:9,act?7:3,'#3a1024');if(act)for(const q of [-1,1])d.p([[q*5,y+9],[q*8,y+18],[q*10,y+9]],'#fff6e4');for(let j=0;j<7;j++)d.p([[-20+j*6,y-15],[-16+j*6,y-32-(3-Math.abs(j-3))*5],[-12+j*6,y-15]],['#e04a3a','#3a9ac0','#f0c03a'][j%3]);d.b(-21,y-18,43,6,'#e0b040')
  },
  tritonking(d,[a,b,e],v,f,s,act){
   for(let j=0;j<4;j++)d.l(-21+j*14,-31,-52+j*35+s*(j%2?3:-3),-2,16,j%2?a:dark(a,.15),5,0,10);d.p([[-35,-92],[35,-92],[24,-29],[-24,-29]],a);for(let j=0;j<4;j++)d.b(-20,-80+j*12,41,2,dark(a));d.b(-27,-41,55,9,b);d.o(0,-37,8,8,e);for(const q of [-1,1])d.o(q*37,-90,16,13,b),d.p([[q*32,-98],[q*56,-115],[q*48,-88]],b);const y=-113+f%2;d.o(0,y,17,17,a);for(let j=0;j<7;j++)d.l(-12+j*4,y+8,-19+j*6+s,y+37-Math.abs(j-3)*5,6,pale(a,.4),2);for(const q of [-1,1])d.p([[q*3,y-2],[q*12,y-6],[q*11,y+3]],'#141226'),d.o(q*7,y-1,2,2,e);for(let j=0;j<5;j++)d.p([[-17+j*7,y-12],[-14+j*7,y-31-(j===2?9:0)],[-9+j*7,y-12]],b);d.b(-18,y-15,37,7,b)
   const p=act===1?[[62,-104],[-43,-139]]:act===2?[[43,-62],[-84,-25]]:[[-59,-1],[-59,-131+s*2]];d.l(37,-84,act===1?55:54,act===1?-104:-49,15,a,12);d.l(-37,-84,act===2?-47:act===1?-24:-57,act===2?-41:act===1?-131:-62,15,a,12);d.l(...p[0],...p[1],6,b);const [x,z]=p[1];for(const k of [-1,0,1])act?(d.l(x+9,z,x+3,z+k*15,5,b),d.p([[x+4,z+k*15-4],[x-19+Math.abs(k)*6,z+k*15],[x+4,z+k*15+4]],e)):(d.l(x,z+9,x+k*15,z+3,5,b),d.p([[x+k*15-4,z+4],[x+k*15,z-19+Math.abs(k)*6],[x+k*15+4,z+4]],e))
  },
  greatwave(d,[a,b,e],v,f,s,act){
   const h=act===2?-26:act===1?14:s*3;d.p([[-74,0],[-64,-42],[-43+h,-94],[-6+h,-135],[37+h,-125],[66,-70],[80,0]],a);d.p([[-6+h,-135],[-49+h,-129],[-84+h,-99],[-89+h,-68],[-72+h,-60],[-62+h,-82],[-37+h,-96]],a);for(let j=0;j<9;j++){const t=j/8;d.o(-9+h-t*78,-137+t*t*75,14-j*.6,9,j%2?'#fff':b)}for(let j=0;j<5;j++)d.p([[-87+h+j*8,-66],[-92+h+j*7,-47-j%2*7],[-78+h+j*8,-65]],'#fff');for(let j=0;j<8;j++)d.l(-54+j*16,-4,-27+j*9+h*.6,-101+Math.abs(j-4)*7,4,j%2?pale(a,.3):dark(a,.12),2,9);for(const q of [-1,1])d.p([[q*8+h*.5,-72],[q*29+h*.5,-83],[q*27+h*.5,-61]],'#0e2038'),d.o(q*19+h*.5,-71,5,5,e);d.p([[-30+h*.4,-46],[30+h*.4,-46],[17+h*.4,act?-15:-29],[-17+h*.4,act?-15:-29]],'#0e2038');teeth(d,-27+h*.4,-46,9,6);for(let j=0;j<13;j++)d.o(-73+j*12,-2-(j+f)%3*4,10,6,j%2?'#fff':b);if(act)for(let j=0;j<4;j++)d.l(12+j*13+h,-112+j*8,22+j*10+h,-91+j*10,3,e,1)
  },
  captain(d,[a,b,e],v,f,s,act){
   const h=act===2?-9:act===1?6:0;for(const q of [-1,1])d.l(q*10,-39,q*(act===2?19:13),-5,15,v===0&&q>0?'#8a5c3c':'#2a2434',v===0&&q>0?6:14),d.b(q*(act===2?19:13)-10,-6,21,6,'#1a1624');d.p([[-31+h,-89],[31+h,-89],[29,-51],[43,-9+s*2],[17,-15],[0,-32],[-17,-15],[-43,-9-s],[-29,-51]],a);d.p([[-9+h,-89],[9+h,-89],[7,-37],[-7,-37]],v===2?'#4a3a6a':'#e8dcc4');for(let j=0;j<4;j++)for(const q of [-1,1])d.o(q*13+h*.6,-80+j*11,2,2,e);d.b(-25,-49,51,7,'#5a3424');d.b(-6,-51,13,11,e);for(const q of [-1,1])d.b(q*32-12+h,-94,24,8,e),[0,1,2,3].forEach(k=>d.b(q*32-11+k*6+h,-86,3,7,e))
   const x=h,y=-107+f%2,skin=v===0?'#d89a70':v===1?'#a8b8a0':'#1a1628';d.o(x,y,17,17,skin)
   if(v===0){for(let j=0;j<9;j++)d.l(x-14+j*3.5,y+8,x-23+j*5.7+s,y+39-Math.abs(j-4)*4,7,j%2?b:pale(b,.2),3);d.eye(x-6,y-2,3,'#fff');d.o(x+7,y-2,5,5,'#1a1424');d.l(x-15,y-9,x+16,y-1,2,'#1a1424');d.o(x-1,y+4,5,4,pale(skin,.2))}
   if(v===1){for(let j=0;j<4;j++)d.l(x-9+j*5,y-9+j*2,x-5+j*5,y+10,2,'#6a7a6a',1,2);d.b(x-8,y-1,17,3,'#4a5a4c')}
   if(v===2){for(const q of [-1,1])d.p([[x+q*3,y-3],[x+q*13,y-8],[x+q*11,y+3]],e);d.p([[x-9,y+6],[x+9,y+6],[x+4,y+11],[x-4,y+11]],e);for(let j=0;j<5;j++)d.l(x-9+j*4,y+13,x-15+j*7+s*2,y+33-j%2*7,4,b,1)}
   d.p([[x-39,y-7],[x-24,y-15],[x,y-33],[x+24,y-15],[x+39,y-7],[x+19,y-10],[x-19,y-10]],'#22202e');d.l(x-36,y-8,x+36,y-8,3,e,3,0,-6);d.o(x,y-19,6,5,'#f0e8d8');for(const q of [-1,1])d.l(x+q*8,y-14,x-q*8,y-11,2,'#f0e8d8');d.l(x+15,y-18,x+37,y-38,6,v===2?e:'#e04a3a',2,7)
   d.l(31+h,-84,45,-55,15,a,12);if(v===1){d.l(45,-55,50,-31,9,'#8a8a90',6);d.l(50,-31,41,-21,4,'#c8d0dc',3,9,7)}else d.o(46,-50,7,7,skin)
   const p=act===1?[11,-129]:act===2?[-61,-37]:[-49,-60+s*2],q=act===1?[49,-159]:act===2?[-104,-10]:[-72,-117+s*2];d.l(-31+h,-84,...p,15,a,12);d.o(...p,7,7,skin);d.l(...p,...q,8,v===2?'#b8a0ff':'#e8eef6',4,act?0:-9,6);d.o(p[0],p[1]-3,10,6,e)
  },
  sirenqueen(d,[a,b,e],v,f,s,act){
   d.l(5,-25,65,-7+s*3,27,a,9,11,18);d.p([[59,-11+s*3],[88,-38+s*5],[83,-13+s*4],[90,9+s*2]],b);d.o(2,-28,27,22,a);for(let j=0;j<9;j++)d.o(-16+j%5*9,-33+Math.floor(j/5)*13,4,3,pale(a,.4));d.p([[-19,-72],[19,-72],[14,-39],[-14,-39]],'#c8d8e0');d.p([[-20,-70],[20,-70],[17,-57],[-17,-57]],b);const y=-93+f%2;for(let j=0;j<11;j++)d.l(-13+j*2.6,y-9,-46+j*9+s*(j%2?3:-2),y+51-Math.abs(j-5)*5,10,j%2?b:pale(b,.3),4,(j-5)*3);d.o(0,y,15,16,'#d8e4ea');d.o(0,y-10,17,8,b);for(const q of [-1,1])d.p([[q*2,y-3],[q*11,y-6],[q*10,y+3]],'#1a1c38'),d.o(q*7,y-2,2,2,e),d.l(q*7,y+3,q*8,y+15,2,'#6ab0e0');d.o(0,y+9,act===2?7:act?5:3,act===2?9:act?5:2,'#1a1c38');for(let j=0;j<7;j++)d.p([[-18+j*6,y-15],[-15+j*6,y-29-(3-Math.abs(j-3))*5],[-11+j*6,y-15]],'#d8c080')
   for(const q of [-1,1]){const H=act?[q*55,-111]:[q*42,-52+s*q*3];d.l(q*18,-68,...H,10,'#c8d8e0',8);for(let j=0;j<4;j++)d.l(...H,H[0]+q*(5+j*3),H[1]+(act?-12+j*4:12-j*3),3,'#c8d8e0',1)}if(act===2)for(let j=0;j<3;j++)for(let k=0;k<20;k++){const t=k*.314;d.b((26+j*13)*Math.cos(t),y+9+(20+j*10)*Math.sin(t),3,3,e)}
  },
  seaking(d,[a,b,e],v,f,s,act){
   for(let j=0;j<6;j++){const q=j<3?-1:1,k=j%3;d.l(q*24,-30,q*(47+k*23),-9-k*9+s*(k%2?3:-3),20-k*3,k%2?a:dark(a,.14),6,0,13);d.l(q*(47+k*23),-9-k*9+s*(k%2?3:-3),q*(52+k*21),-37-k*7,7,a,2,q*9)}
   d.p([[-43,-101],[43,-101],[37,-49],[45,-9],[-45,-9],[-37,-49]],a);for(let j=0;j<5;j++)d.b(-25+j,-88+j*14,51-j*2,8,j%2?pale(a,.25):b);for(const q of [-1,1])d.o(q*46,-97,21,17,dark(a,.12)),[0,1,2].forEach(k=>d.p([[q*(37+k*9),-107],[q*(43+k*11),-131+k*8],[q*(47+k*9),-103]],b))
   const y=-120+f%2+(act===2?5:0);d.o(0,y,27,23,a);for(let j=0;j<9;j++)d.l(-21+j*5.2,y+13,-31+j*7.7+s*(j%2?2:-2),y+49-Math.abs(j-4)*5,8,j%2?pale(a,.15):dark(a,.1),2);for(const q of [-1,1])d.eye(q*11,y-3,5,e),d.p([[q*24,y-7],[q*41,y-16],[q*37,y+5]],b);d.p([[-15,y+8],[15,y+8],[11,y+(act?21:13)],[-11,y+(act?21:13)]],'#1a1430');teeth(d,-13,y+8,6,4);d.b(-27,y-25,55,9,b);for(let j=0;j<7;j++)d.p([[-27+j*8,y-23],[-23+j*8,y-41-(3-Math.abs(j-3))*4],[-19+j*8,y-23]],b),d.o(-23+j*8,y-21,2,2,j%2?'#ff5a7a':e)
   const p=act===1?[[70,-79],[70,-163]]:act===2?[[59,-91],[-24,-7]]:[[78,-1],[78,-137+s*2]];for(const q of [-1,1])d.l(q*46,-91,q>0?(act===2?51:72):-(act?69:64),q>0?(act===2?-77:-65):act?-119:-46+s*3,19,a,15);d.l(...p[0],...p[1],7,b);const [x,z]=p[1],dx=act===2?-.7:0,dy=act===2?.7:-1;for(const k of [-1,0,1]){const u=x-dy*k*15,w=z+dx*k*15;d.l(x,z,u,w,5,b);d.p([[u-4,w],[u+dx*25,w+dy*25],[u+4,w]],e)}for(let j=0;j<11;j++)d.o(-55+j*11,-1-(j+f)%2*4,10,5,j%2?'#fff':'#c8f4ff')
  }
 }
 const cache=new Map()
 const pose=[[0,0,0],[1,1,0],[2,0,0],[3,-1,0],[0,0,1],[0,0,2]]
 // Um asterisco no fim pede as cores do animal raro.
 // Corpos que precisam de um quadro mais alto.
 const tall=new Set()
 function frames(id){
  if(!cache.has(id)){
   const rare=id.endsWith('*'),key=rare?id.slice(0,-1):id
   const S=rules.wild?.book(key)||rules.realms.find(r=>r.giants[key]||r.creatures[key]),g=S.giants[key],def=g||S.creatures[key],[,body,hues,v]=def,colors=rare?[landArt.mix(hues[1],'#ffd86a',.35),hues[0],'#fff6b0']:hues
   const make=g?(giants[body]||landArt.giants[body]):bodies[body]
   cache.set(id,pose.map(([f,s,act])=>{const d=g?brush(232,tall.has(body)?214:184,10):body==='bicho'||tall.has(body)?brush(116,92,8):brush(88,72,8);make(d,colors,g&&body!=='captain'&&body!=='twin'?0:v,f,s,act);return {image:finish(d,g?3:2),foot:g?10:8}}))
  }
  return cache.get(id)
 }
 // ---- Gente da Baía.
 const {robe,face,eyes}=landScene.wear
 Object.assign(landScene.folk,{
  capitao(d,k,pose){if(pose)landScene.wear.feet(d,'#241c28');else{d.b(-6,-5,5,5,'#241c28');d.b(2,-5,5,5,'#241c28')}d.p([[-8,-17],[8,-17],[12,-3],[-12,-3]],k?'#c0506a':'#2f4a8a');d.b(-2,-16,5,11,'#f4ecd8');d.b(-9,-9,19,2,'#5a3424');for(const q of [-1,1])d.b(q*8-3,-18,6,3,'#ffd86a'),d.l(q*8,-16,q*12,-8,4,k?'#c0506a':'#2f4a8a'),d.o(q*12,-7,2,2,'#c88a60');face(d,k?'#5ac0b8':'#c88a60');d.p([[-14,-25],[0,-36],[14,-25],[8,-27],[-8,-27]],'#22202e');d.b(-12,-26,24,2,'#ffd86a');d.l(6,-28,15,-35,4,'#e04a3a',1);if(!k)for(let j=0;j<3;j++)d.l(6,-22,10+j,-13+j,2,'#6a3a24',1)},
  marujo(d,k,pose){if(pose)landScene.wear.feet(d,'#5a3c2c');else{d.b(-6,-5,5,5,'#5a3c2c');d.b(2,-5,5,5,'#5a3c2c')}d.p([[-8,-16],[8,-16],[8,-4],[-8,-4]],'#e8e4da');for(let j=0;j<3;j++)d.b(-8,-14+j*4,17,2,['#3a6a9a','#c04a3a','#4a8a5a'][k]);for(const q of [-1,1])d.l(q*7,-15,q*11,-8,4,'#e8e4da'),d.o(q*11,-7,2,2,'#b87850');face(d,['#b87850','#e0a878','#8a5a3c'][k]);d.b(-8,-28,16,4,['#c04a3a','#3a6a9a','#e0a83c'][k]);d.p([[7,-27],[14,-24],[8,-22]],['#c04a3a','#3a6a9a','#e0a83c'][k]);if(k!==1&&!pose?.back)d.b(-4,-17,8,4,k?'#2a1c18':'#e8e4dc')},
  taverneira(d,k){robe(d,'#a04a4a','#f4e8d0');d.p([[-6,-13],[6,-13],[8,-4],[-8,-4]],'#f4e8d0');face(d,'#d89a70');d.o(0,-28,8,4,'#6a2f24');d.o(0,-32,4,4,'#6a2f24');d.b(8,-14,8,9,'#c89a50');d.o(12,-15,4,2,'#fff');d.b(16,-12,2,5,'#c89a50')},
  cartografa(d,k,pose){robe(d,'#4a7a6a','#e8c870');face(d,'#e8bc94');d.o(1,-27,9,4,'#2a2430');d.o(8,-20,3,6,'#2a2430');if(!pose?.back)for(const q of pose?.view==='profile'?[1]:[-1,1])d.g.strokeRect(q*3-2.5,-23,5,5);d.p([[4,-15],[18,-18],[19,-8],[5,-5]],'#f4e4bc');d.l(7,-12,15,-13,1,'#c04a3a');d.b(12,-11,2,2,'#c04a3a')},
  crianca(d,k,pose){if(pose)landScene.wear.feet(d,'#5a3c2c');else{d.b(-4,-4,3,4,'#5a3c2c');d.b(2,-4,3,4,'#5a3c2c')}d.p([[-5,-11],[5,-11],[6,-3],[-6,-3]],'#e0a83c');d.o(0,-15,6,6,'#c88a60');eyes(d,-15);d.p([[-9,-18],[0,-25],[9,-18]],'#f4ecd8');d.l(6,-10,13,-15,2,'#8a5c3c')}
 })
 // ---- Navios. side: vista de lado para mar aberto e cais.
 function hull(d,[a,b,sail,mark],k=1){
  d.p([[-86*k,-29*k],[-91*k,-46*k],[-63*k,-44*k],[-57*k,-33*k],[54*k,-33*k],[83*k,-43*k],[67*k,-9*k],[52*k,0],[-61*k,0],[-79*k,-11*k]],a)
  for(let j=0;j<4;j++)d.l((-82+j*5)*k,(-25+j*7)*k,(72-j*6)*k,(-28+j*7)*k,1,dark(a,.4),1,0,3*k)
  d.l(-88*k,-31*k,78*k,-36*k,3*k,b,3*k,0,5*k);for(let j=0;j<6;j++)d.b((-47+j*17)*k,-21*k,7*k,6*k,'#1a1424'),d.b((-46+j*17)*k,-20*k,3*k,3*k,'#c8a05a')
  d.b(-83*k,-41*k,16*k,9*k,'#ffd070');d.b(-75*k,-41*k,1,9*k,a);d.l(77*k,-41*k,104*k,-56*k,4*k,b,2)
  for(const [x,h] of [[-37,-124],[9,-140],[47,-113]]){d.l(x*k,-33*k,x*k,h*k,5*k,'#6a4630',3*k);for(let j=0;j<2;j++){const y=h+16+j*43,w=(j?25:19)+(x===9?5:0);if(y>-52)continue;d.l((x-w)*k,y*k,(x+w)*k,y*k,3*k,'#6a4630');d.p([[(x-w)*k,(y+2)*k],[(x+w)*k,(y+2)*k],[(x+w+7)*k,(y+20)*k],[(x+w-1)*k,(y+37)*k],[(x-w+4)*k,(y+37)*k],[(x-w+8)*k,(y+20)*k]],sail)}}
  mark(d,k);d.p([[10*k,-140*k],[31*k,-135*k],[10*k,-130*k]],b)
 }
 const stripe=f=>(d,k)=>{for(const x of [-37,9,47])d.b((x-13)*k,-91*k,35*k,6*k,f)}
 const fleet={
  dama:[['#7a4a30','#e0b050','#f4ecd8',stripe('#3a7a9a')]],
  concha:[['#c89aa0','#fff0e4','#c8f0ea',stripe('#e87a8a')]],
  corsario:[['#2c2430','#b03a3a','#38323e',(d,k)=>{d.o(14*k,-72*k,9*k,8*k,'#f0e8d8');d.b(8*k,-66*k,13*k,6*k,'#f0e8d8');for(const q of [-1,1])d.o((14+q*4)*k,-72*k,2*k,3*k,'#1a1424'),d.l((14-q*15)*k,-61*k,(14+q*15)*k,-53*k,3*k,'#f0e8d8')}]],
  mercante:[['#8a6238','#4a9a7a','#fff0c8',stripe('#e0903a')]],
  fantasma:[['#3a4a54','#7aa0a0','#8ab8b0',(d,k)=>{for(const x of [-37,9,47])d.p([[(x-9)*k,-71*k],[(x+5)*k,-83*k],[(x+13)*k,-55*k],[(x-3)*k,-61*k]],'#3a4a54')}]],
  coroa:[['#4a3a34','#ffd86a','#f8f8fa',(d,k)=>{for(const x of [-37,9,47])d.b((x-1)*k,-104*k,5*k,46*k,'#b83a3a'),d.b((x-13)*k,-88*k,35*k,5*k,'#b83a3a')}]]
 }
 const pieces=new Map()
 const piece=(key,make,w,h,foot=10,depth=2)=>{if(!pieces.has(key)){const d=brush(w,h,foot);make(d);pieces.set(key,{image:finish(d,depth),foot})}return pieces.get(key)}
 const ship=(name,k=1)=>piece('navio'+name+k,d=>hull(d,fleet[name][0],k),Math.ceil(236*k),Math.ceil(160*k),10,k<.6?1:3)
 const boat=()=>piece('bote',d=>{d.p([[-23,-11],[24,-12],[16,0],[-15,0]],'#8a5c3c');d.l(-22,-11,23,-12,3,'#c89a5c');for(const x of [-8,7])d.b(x,-12,4,5,'#5a3424')},62,34,6)
 const buildings={
  taverna(d){d.b(-58,-48,117,48,'#e0c898');for(let j=0;j<7;j++)d.b(-58+j*19,-48,4,48,'#6a4630');d.b(-58,-27,117,4,'#6a4630');d.b(-47,-81,94,34,'#d8b888');for(let j=0;j<6;j++)d.b(-47+j*18,-81,4,34,'#6a4630');d.p([[-69,-45],[-55,-58],[55,-58],[69,-45]],'#a0482f');d.p([[-58,-79],[-31,-116],[33,-116],[59,-79]],'#b8553a');for(let j=0;j<5;j++)d.l(-53+j*5,-83-j*7,54-j*5,-83-j*7,2,'#7a3024');landScene.door(d,-18,24);for(const x of [6,27,-46])landScene.pane(d,x,-24,13,13);for(const x of [-33,-7,18])landScene.pane(d,x,-73,13,13);d.b(35,-134,13,33,'#7a7480');for(let j=0;j<4;j++)d.o(42+j*4,-140-j*7,6+j,5,'#d8d4ccaa');d.l(-58,-55,-77,-55,3,'#6a4630');d.b(-80,-52,25,17,'#4a3040');d.o(-68,-44,6,6,'#e07a9a');for(let j=0;j<4;j++)d.l(-72+j*3,-40,-74+j*4,-36,2,'#e07a9a',1);d.o(-65,-46,2,2,'#1a1424')},
  estaleiro(d){for(const x of [-54,54])d.l(x,0,x*.8,-72,7,'#6a4630');d.p([[-63,-64],[0,-101],[63,-64]],'#4a7a8a');for(let j=0;j<4;j++)d.l(-52+j*13,-68-j*7,52-j*13,-68-j*7,2,'#2f5a6a');d.p([[-49,-29],[49,-33],[37,-9],[-36,-9]],'#a8764a');for(let j=0;j<7;j++)d.l(-39+j*13,-29,-31+j*11,-10,3,'#6a4630');for(const x of [-30,28])d.l(x-7,0,x,-10,5,'#5a3424'),d.l(x+7,0,x,-10,5,'#5a3424');for(let j=0;j<3;j++)d.b(-59,-5-j*5,25,4,j%2?'#c89a5c':'#b0804a');d.o(47,-7,8,7,'#8a8a94')},
  cartografia(d){d.b(-31,-36,63,36,'#f0e4c8');for(const x of [-31,28])d.b(x,-36,4,36,'#4a6a7a');d.p([[-41,-33],[0,-65],[41,-33]],'#3a6a80');for(let j=0;j<4;j++)d.l(-31+j*8,-36-j*6,31-j*8,-36-j*6,2,'#28505f');landScene.door(d,-11,20);landScene.pane(d,11,-25,12,12);d.b(-4,-79,9,20,'#c89a50');d.o(0,-86,10,10,'#3a8aa0');d.l(-9,-86,10,-86,1,'#fff');d.p([[-3,-90],[4,-93],[2,-84]],'#8ac06a')},
  mercado(d){for(const [x,f] of [[-32,'#c04a3a'],[30,'#3a8a7a']]){for(const q of [-1,1])d.b(x+q*24-2,-37,4,37,'#6a4630');for(let j=0;j<7;j++)d.b(x-29+j*8,-51,8,17+j%2*3,j%2?'#fff0d0':f);d.b(x-26,-16,53,13,'#9a6a44');for(let j=0;j<6;j++)d.o(x-20+j*8,-19,4,4,['#f0903a','#e0483a','#8ac04a','#f0d04a'][(j+(x>0))%4])}d.l(-32,-52,30,-52,1,'#d8ccb0',1,0,9);for(let j=0;j<4;j++)d.o(-19+j*13,-46+j%2,3,3,'#ffd86a')},
  farol(d){d.p([[-21,0],[-13,-119],[13,-119],[21,0]],'#f4ecd8');for(let j=0;j<4;j++){const y=-10-j*28,w=20-j*2;d.b(-w,y-13,w*2,13,'#c04a3a')}d.b(-18,-124,37,6,'#4a4454');d.b(-11,-143,23,20,'#ffe89a');for(const x of [-11,-1,10])d.b(x,-143,2,20,'#4a4454');d.p([[-16,-142],[0,-161],[16,-142]],'#4a4454');landScene.door(d,0,21)},
  capela(d){d.b(-28,-43,57,43,'#e8e4dc');d.p([[-37,-40],[0,-68],[37,-40]],'#6a7a8a');d.b(-10,-94,21,33,'#e8e4dc');d.p([[-15,-93],[0,-113],[15,-93]],'#6a7a8a');d.o(0,-82,5,6,'#3a3440');d.o(0,-80,3,3,'#e0b050');landScene.door(d,0,23);for(const q of [-1,1])d.o(q*18,-23,5,8,'#3a6a9a'),d.o(q*18,-23,3,6,'#8ad0f0');d.l(-3,-120,0,-129,2,'#ffd86a');d.l(0,-129,6,-121,2,'#ffd86a')}
 }
 const building=name=>piece('casa'+name,buildings[name],170,172,10,3)
 const wreck=()=>piece('galeao',d=>{hull(d,fleet.fantasma[0],1);d.p([[-24,-31],[-9,-37],[1,-11],[-15,-5]],'#0e141c');for(let j=0;j<5;j++)d.l(-70+j*31,-30,-74+j*31,-9,3,'#5a8a6a',1)},236,160,10,3)
 const altar=()=>piece('altar',d=>{d.o(0,-7,48,10,'#5a6a84');d.o(0,-13,39,8,'#7a8ca8');for(const q of [-1,1])d.p([[q*21-8,-12],[q*21+8,-12],[q*24+4,-72],[q*24-4,-72]],'#7a8ca8'),d.o(q*24,-77,7,7,'#fff07a');d.p([[-13,-16],[13,-16],[10,-51],[-10,-51]],'#4a5a74');d.l(0,-29,0,-81,4,'#e0b850');for(const k of [-1,0,1])d.l(0,-69,k*11,-74,3,'#e0b850'),d.p([[k*11-3,-73],[k*11,-90+Math.abs(k)*4],[k*11+3,-73]],'#fff07a')},120,110,10)
 return {frames,tall,ship,boat,building,wreck,altar,piece,bodies,giants,fleet}
})()
