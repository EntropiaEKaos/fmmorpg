// Pincel e criaturas das Terras do Sul.
// Tudo é desenhado uma vez em um quadro fora da tela e guardado. O acabamento
// (luz do alto à esquerda, sombra e contorno escuro) é o mesmo para tudo, para
// as peças novas combinarem com a pixel art que o jogo já tinha.
const landArt=(()=>{
 const INK=[16,18,34]
 const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))
 const mix=(a,b,k)=>{const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')}
 const dark=(s,k=.35)=>mix(s,'#141226',k),pale=(s,k=.35)=>mix(s,'#fff6dc',k)
 // Origem no pé da figura, no centro.
 function brush(w,h,foot=6){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const g=cv.getContext('2d',{willReadFrequently:true});g.translate(w>>1,h-foot)
  const rect=(x,y,a,b,f)=>{g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)))}
  const d={cv,g,w,h,foot,
   b:rect,
   o(x,y,rx,ry,f){
    ry=Math.max(1,Math.round(ry))
    for(let i=-ry;i<=ry;i++){const a=Math.round(rx*Math.sqrt(1-i*i/(ry*ry+.6)));rect(x-a,y+i,2*a+1,1,f)}
   },
   // Traço que pode afinar. bend curva o meio.
   l(x,y,u,v,a,f,b=a,bx=0,by=0){
    const n=Math.max(2,Math.ceil(Math.hypot(u-x,v-y)+Math.abs(bx)+Math.abs(by)))
    for(let i=0;i<=n;i++){const k=i/n,m=4*k*(1-k),s=a+(b-a)*k;rect(x+(u-x)*k+bx*m-s/2,y+(v-y)*k+by*m-s/2,s,s,f)}
   },
   p(pts,f){
    const ys=pts.map(q=>q[1])
    for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){
     const xs=[]
     pts.forEach(([x1,y1],i)=>{const [x2,y2]=pts[(i+1)%pts.length];if(y1<=y&&y2>y||y2<=y&&y1>y)xs.push(x1+(y-y1)/(y2-y1)*(x2-x1))})
     xs.sort((a,b)=>a-b)
     for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,f)
    }
   },
   // Olho com brilho: legível até em bicho pequeno.
   eye(x,y,r,f){d.o(x,y,r+1,r+1,'#12101f');d.o(x,y,r,r,f);rect(x-r/2,y-r,Math.max(1,r*.7),Math.max(1,r*.7),'#ffffff')}
  }
  return d
 }
 function finish(d,depth=2){
  const {cv,g,w,h}=d,img=g.getImageData(0,0,w,h),a=img.data,src=new Uint8ClampedArray(a)
  const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&src[(y*w+x)*4+3]>120
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4
   if(solid(x,y)){
    let k=0
    if(!solid(x-1,y-depth)||!solid(x-depth,y-1))k=.3
    else if(!solid(x+depth,y+1)||!solid(x+1,y+depth))k=-.36
    else if(!solid(x+depth*2,y+depth*2))k=-.16
    if(k)for(let c=0;c<3;c++)a[i+c]=k>0?src[i+c]+(255-src[i+c])*k:src[i+c]*(1+k)+INK[c]*-k*.6
   }else if(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)){
    a[i]=INK[0];a[i+1]=INK[1];a[i+2]=INK[2];a[i+3]=255
   }
  }
  g.putImageData(img,0,0)
  return cv
 }

 // ---- 22 corpos de nativos. f vai de 0 a 3 e s balança entre −1 e 1.
 const bodies={
  beast(d,[a,b,e],v,f,s){
   const big=v===4||v===8,h=big?17:v===6?9:12,L=big?12:v===3?10:12,belly=pale(a,.25)
   for(const [x,k] of [[-L+3,s],[-L+7,-s],[L-7,s],[L-3,-s]])d.l(x,-h+2,x+k*2.4,-1,4,k===s?dark(a):a,3)
   if([0,1,2,7,10].includes(v))for(let j=0;j<(v===2?5:1);j++)d.l(L-1,-h-2,L+11-j*2,-h-9-j*4+s*2,6,a,v===2?4:5,4,3),d.o(L+11-j*2,-h-9-j*4+s*2,3,3,b)
   else if(v===5)d.l(L,-h,L+17,-3+s,6,a,1,2,5)
   else d.o(L+1,-h-3,3,3,b)
   d.o(0,-h-2,L+2,8,a);d.o(-1,-h+2,L-1,4,belly)
   if(v===11)for(let j=0;j<8;j++)d.o(-11+j*3.2,-h-6-3*Math.sin(j*.6)+(j%2),5,5,j%2?a:pale(b,.7))
   if(v===3)for(let j=0;j<9;j++)d.p([[-9+j*2.6,-h-3],[-6+j*2.6,-h-15-(j%3)*3],[-3+j*2.6,-h-3]],j%2?b:a)
   if(v===5||v===7)for(let j=0;j<4;j++)d.b(-8+j*5,-h-9,2,8,b)
   if(v===1){for(let j=0;j<3;j++)d.b(9+j*3,-h-10-j*2,2,6,b)}
   if(v===4){d.o(-3,-h-11,6,6,b);d.o(5,-h-9,5,5,b)}
   if(v===0){d.b(-3,-h-9,2,7,b);d.b(2,-h-9,2,7,b);d.b(7,-h-7,2,5,b)}
   if(v===10)for(let j=0;j<6;j++)d.b(-8+j*3,-h-9-(j+f)%3*2,2,5,e)
   const x=-L-4,y=-h-(big?13:8)+(f%2)
   if(big)d.l(-L+2,-h-3,x+2,y,7,a,6)
   d.o(x,y,7,6,a);d.o(x-5,y+2,4,3,belly);d.b(x-9,y+1,2,2,'#1a1424')
   if(v===6)for(const q of [-1,3])d.l(x+q,y-4,x+q+3,y-17+s,4,a,3),d.l(x+q+1,y-6,x+q+3,y-15,1,b)
   else if(v===8)for(const q of [-1,1])d.l(x+2*q,y-4,x+q*9,y-19,2,b,2,q*3),d.l(x+q*6,y-12,x+q*12,y-13,2,b),d.l(x+q*7,y-15,x+q*4,y-21,2,b)
   else if(v===9||v===11)for(const q of [-1,1])d.l(x+q*3,y-4,x+q*8,y-3,3,b,2,q*4,-10)
   else for(const q of [-1,1])d.p([[x+q*4-3,y-3],[x+q*5,y-12],[x+q*4+3,y-3]],a),d.b(x+q*5-1,y-8,2,4,b)
   if(v===0)d.p([[x-4,y+1],[x-1,y+4],[x+2,y+1]],e)
   d.eye(x-3,y-1,1,e)
  },
  biped(d,[a,b,e],v,f,s){
   const wide=v===3||v===6
   for(const q of [-1,1])d.l(q*4,-9,q*4+q*s*1.5,-1,5,v===7?a:dark(a),5)
   d.o(0,-14,wide?10:7,8,a)
   if(v===0)for(const q of [-1,1])d.o(q*4,-7,4,4,b)
   if(v===3){d.o(0,-12,6,5,b);for(const q of [-1,1])d.o(q*8,-13,4,6,b)}
   if(v===1||v===2)for(let j=0;j<4;j++)d.b(-6,-19+j*3,13,1,b)
   if(v===6)for(let j=0;j<3;j++)d.o(0,-19+j*5,1,1,b)
   d.l(-7,-17,-12,-9-s*2,4,a,4);d.l(7,-17,12,-12+s*2,4,a,4)
   const y=-27+(f%2)
   d.o(0,y,wide?9:7,wide?8:7,a)
   if(v===0){for(const q of [-1,1])d.l(q*4,y-5,q*9,y-6,3,b,2,q*3,-9);d.o(0,y+6,5,3,b)}
   if(v===1){d.b(-8,y-7,17,3,b);d.b(-5,y-11,11,5,b);d.o(9,y+3,2,3,e)}
   if(v===2)for(const q of [-1,1])d.p([[q*4-2,y-4],[q*5,y-17],[q*4+3,y-4]],a),d.b(q*5-1,y-12,2,6,b)
   if(v===3)for(const q of [-1,1])d.o(q*7,y-6,3,3,b),d.o(q*4,y,3,3,b)
   if(v===4){for(const q of [-1,1])d.l(q*4,y-5,q*8,y-13,3,b,1);d.l(6,-10,16,-16+s*3,2,a,1,3,6);d.p([[14,-18+s*3],[20,-22+s*3],[18,-14+s*3]],e)}
   if(v===5){d.p([[0,y-10],[5,y-3],[1,y+4],[6,-12],[0,-4],[10,-8],[12,y-2]],b)}
   if(v===6){d.b(-6,y-7,13,2,b);d.b(-6,y+5,13,2,b)}
   if(v===7)for(const q of [-1,1])d.l(q*3,y-5,q*4+s,y-20,4,a,3),d.l(q*3,y-7,q*4+s,y-17,1,b)
   for(const q of [-1,1])d.eye(q*3-1,y,1,e)
   if(v===4||v===6)d.b(-3,y+4,6,1,'#1a1424')
   if(v===7){d.l(12,-22,12,2,2,b);d.b(8,-26,9,6,pale(b))}
   if(v===1)d.l(14,-24,12,0,2,b),d.p([[14,-28],[19,-22],[11,-22]],e)
   if(v===2)d.l(13,-30,13,1,2,b),d.o(13,-31,3,3,e)
  },
  insect(d,[a,b,e],v,f,s){
   for(let j=0;j<3;j++)for(const q of [-1,1])d.l(q*6,-7,q*(15-j)+(j%2?s:-s)*2,-1-j*2,2,b,2,0,-4)
   if(v===1)for(const q of [-1,1])d.p([[q*2,-13],[q*(17+s),-28-s*2],[q*20,-17]],pale(e,.6))
   d.o(3,-10,11,9,a);for(let j=0;j<3;j++)v===1?d.b(-2+j*5,-18,3,16,b):0
   if(v===0){d.b(3,-19,1,18,b);for(const q of [-1,1])d.o(3+q*5,-12,2,2,e)}
   d.o(-9,-9,6,5,b);d.l(-13,-12,-20,-24+s,v?2:4,v?b:a,2,-4);if(!v)d.l(-17,-20,-23,-17+s,3,a,2)
   if(v===1)d.p([[14,-9],[22,-7],[14,-5]],b)
   d.eye(-11,-11,1,e)
  },
  spider(d,[a,b,e],v,f,s){
   for(let j=0;j<4;j++)for(const q of [-1,1]){const w=(j%2?s:-s)*2,u=q*[9,15,20,21][j],y=[-29,-26,-20,-13][j]+w;d.l(q*5,-10,u,y,2,a,2);d.l(u,y,q*[12,19,25,29][j],-1,2,b,1)}
   d.o(5,-14,10,9,a);d.o(5,-17,3,3,e);d.b(4,-13,3,6,e);d.o(-6,-10,6,5,b)
   for(const [x,y] of [[-9,-12],[-5,-13],[-8,-9]])d.eye(x,y,1,e);d.l(-9,-7,-10,-3,2,'#fff4dc',1)
  },
  bird(d,[a,b,e],v,f,s){
   const u=v===2?14:0
   for(const q of [-1,1])d.l(q*3,-8-u,q*3+s,-1,2,v===2?a:b,2),d.b(q*3-2,-1,5,2,b)
   for(const q of [-1,1])d.p([[q*4,-15-u],[q*21,-22-u-s*7],[q*19,-13-u-s*4],[q*15,-9-u-s*2],[q*4,-8-u]],q<0?dark(a,.2):a),d.p([[q*14,-18-u-s*5],[q*21,-22-u-s*7],[q*17,-10-u-s*3]],b)
   d.o(1,-13-u,8,8,a);d.o(-1,-10-u,5,4,pale(a))
   for(let j=0;j<3;j++)d.l(6,-10-u,15,-6-u+j*3,3,j%2?b:a,2)
   const y=-24-u
   if(v===2)d.l(-2,-18-u,-6,y-4,4,a,4,-6),d.o(-6,y-6,5,4,a),d.p([[-10,y-8],[-17,y-2],[-9,y-3]],b),d.eye(-6,y-7,1,e)
   else{
    if(v===5)d.l(-1,-17,-5,y,4,b,4,-3)
    const r=v===4?9:6;d.o(-3,y,r,r-1,v===5?b:a)
    if(v===4){for(const q of [-1,1])d.o(-3+q*4,y,4,4,pale(b,.6)),d.eye(-3+q*4,y,2,e),d.p([[-3+q*6-2,y-5],[-3+q*9,y-14],[-3+q*6+3,y-5]],a)}
    else d.eye(-5,y-1,1,e)
    d.p([[-8,y-2],[v===4?-7:-16,y+(v===1?3:2)],[-6,y+4]],v===5?e:'#f0a030')
    if(v===0)for(let j=0;j<3;j++)d.l(-1,y-4,3+j*3,y-11+j*3,2,b,1)
    if(v===1)d.p([[-2,y-5],[2,y-14],[2,y-9],[7,y-13],[3,y-3]],b)
    if(v===3){for(let j=0;j<3;j++)d.o(-7+j*4,y-6,2,3,b);d.o(-7,y+6,2,3,b);d.l(8,-11,22,-3+s,4,b,1,4,8)}
   }
  },
  serpent(d,[a,b,e],v,f,s){
   for(let j=0;j<26;j++){const k=j/26;d.o(20-j*1.05,-5-6*Math.sin(k*6+f*1.57)*(1-k*.6)-k*4,3+k*3.4,3+k*3,j%5<2?b:a)}
   d.l(-7,-9,-9,-26,9,a,8,-4);for(let j=0;j<4;j++)d.b(-12,-12-j*4,5,2,pale(b))
   if(v===1)for(const q of [-1,1])d.p([[-9,-16],[-9+q*13,-27],[-9+q*6,-33]],b)
   d.o(-11,-29+s,8,6,a);d.eye(-14,-31+s,1,e)
   if(v===2){for(const q of [-1,1])d.p([[2,-12],[8+q*8,-32-s*4],[17,-15]],q>0?b:dark(b));for(const q of [-1,2])d.l(-10+q,-33,-5+q*2,-41,2,e,1)}
   d.l(-18,-27+s,-24,-26+s*2,1,'#ff5a6a');if(v===0)d.o(-13,-25+s,4,2,pale(a))
  },
  ray(d,[a,b,e],v,f,s){
   const y=-20+s*2
   d.l(8,y+2,27,y+6-s*4,3,b,1,0,5)
   for(const q of [-1,1])d.p([[-6,y-6],[q*4,y-4],[q*23,y-11-s*6],[q*17,y+4],[q*3,y+7]],q>0?a:dark(a,.15))
   d.o(-2,y,11,7,a);d.o(-3,y+3,7,3,pale(a,.6));for(const q of [-1,1])d.o(q*8,y-2,2,2,b)
   if(v===0)for(let j=0;j<3;j++)d.o(-3+j*5,y-4+j%2*4,3,2,b)
   if(v===1)for(const q of [-1,1])d.l(-9,y-3,-15,y-9*q,2,b,1)
   d.eye(-9,y-1,1,e)
  },
  jelly(d,[a,b,e],v,f,s){
   const y=-24+s*2
   for(let j=0;j<6;j++)d.l(-10+j*4,y+3,-12+j*4.6+Math.sin(f*1.57+j)*4,-2-j%3*3,2,j%2?a:b,1,Math.sin(f+j)*4)
   d.o(0,y-1,13,9,a);d.b(-13,y+2,27,4,b);d.o(0,y-3,7,4,pale(b,.4));for(let j=0;j<5;j++)d.o(-10+j*5,y+6,2,2,b)
   for(const q of [-1,1])d.eye(q*4,y,1,e)
  },
  frog(d,[a,b,e],v,f,s){
   if(v===2){d.o(3,-8,14,8,a);d.p([[14,-8],[24,-15+s*2],[23,-3]],b);d.o(-10,-14,8,8,a);d.o(-13,-11,5,4,b);d.l(-6,-4,-13,-1,5,a,4);d.eye(-13,-16,2,'#1c2030');for(const q of [0,3])d.l(-16,-10+q,-22,-9+q*2,1,'#fff');return}
   for(const q of [-1,1])d.o(q*11,-5,6,5,dark(a,.15)),d.b(q*12-4,-2,9,3,a)
   d.o(0,-10-s,12,9,a);d.o(0,-6-s,9,5+(f%2)*2,b);for(let j=0;j<4;j++)d.o(-6+j*4,-15-j%2*2-s,1,1,dark(a))
   for(const q of [-1,1])d.o(q*7,-20-s,5,5,a),d.eye(q*7,-20-s,2,e);d.b(-7,-11-s,15,1,dark(a,.6))
   for(let j=0;j<5;j++)d.o(Math.sin(j*1.26)*4,-23-s+Math.cos(j*1.26)*2,2,2,b)
  },
  wisp(d,[a,b,e],v,f,s){
   const y=-20+s*2
   for(let j=0;j<9;j++)d.o(Math.sin(j*.8+f*1.57)*j*.7,y+j*2.1,9-j*.9,4,j%3?a:b)
   d.o(0,y-2,11,10,a);d.o(0,y,6,6,b)
   for(let j=0;j<5;j++)d.l(-8+j*4,y-8,-9+j*4+s*2,y-15-(j+f)%3*4,4,a,1)
   if(v===1){d.l(-9,y+1,-18,y+5+s*2,4,a,2);d.l(9,y+1,18,y+5-s*2,4,a,2)}
   if(v===2)for(let j=0;j<6;j++)d.o(10+j*4,y-4-j*2,4-j*.5,3-j*.3,j%2?b:a)
   for(const q of [-1,1])d.b(q*4-1,y-3,3,5,'#1a1430');d.b(-2,y+4,5,2,'#1a1430')
  },
  sprout(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.l(0,-3,q*17,-6+s*q*2,4,a,1,0,-10),d.o(q*13,-10+s*q,5,3,a)
   d.l(0,-2,-3+s,-18,5,dark(a,.2),4,4);const x=-4+s*2,y=-26
   for(let j=0;j<8;j++)d.o(x+11*Math.cos(j*.785),y+9*Math.sin(j*.785),5,5,j%2?b:pale(b,.4))
   d.o(x,y,9,8,a);d.o(x,y+1,7,3+f%2*2,'#3a1024');for(let j=0;j<5;j++)d.b(x-6+j*3,y-2,1,3,'#fff4dc');for(const q of [-1,1])d.eye(x+q*4,y-5,1,e)
  },
  shroom(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.o(q*5+s*q,-2,4,3,dark(b));d.o(0,-10,8,9,b)
   d.o(0,-22,17,8,a);d.o(0,-26,13,7,a);d.b(-16,-19,33,3,dark(a));for(const [x,y,r] of [[-8,-25,3],[3,-29,3],[10,-23,2],[-1,-22,2]])d.o(x,y,r,r-1,'#fff4e4')
   for(const q of [-1,1])d.eye(q*4,-12,1,e);d.b(-2,-8,5,2,'#3a2030')
   d.l(-8,-10,-15,-13+s*2,3,b);d.l(8,-10,15,-13-s*2,3,b)
  },
  golem(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.b(q*7-4,-9+(q*s>0?1:0),9,9,dark(a,.2))
   d.p([[-13,-27],[13,-27],[10,-8],[-10,-8]],a);d.b(-9,-18,19,2,dark(a))
   for(const q of [-1,1])d.l(q*14,-26,q*17,-10+q*s*2,8,a,9),d.b(q*17-5,-10+q*s*2,10,7,b)
   d.b(-7,-37,15,11,a);d.b(-5,-33,11,3,'#141226');for(const q of [-1,1])d.b(q*3-1,-33,2,2,e)
   if(v===0){d.b(-9,-38,19,3,b);d.b(-3,-24,7,7,b);d.b(-1,-22,3,3,e)}
   if(v===1||v===2)for(const [x,h] of [[-13,12],[-8,17],[9,14],[14,9]])d.p([[x-4,-26],[x,-26-h],[x+4,-26]],b),d.b(x,-24-h*.7,1,h*.6,'#ffffff')
   if(v===2)d.o(0,-21,4,4,e)
   if(v===3){d.l(0,-25,0,-12,2,e);d.l(0,-21,-5,-25,2,e);d.l(0,-17,5,-21,2,e);for(const q of [-1,1])d.b(q*17-2,-20,3,6,e)}
  },
  crab(d,[a,b,e],v,f,s){
   for(let j=0;j<3;j++)for(const q of [-1,1])d.l(q*8,-7,q*(18-j*2)+(j%2?s:-s)*2,-1,3,dark(a,.1),2,0,-5)
   if(v===0){d.o(0,-10,14,8,a);for(let j=0;j<7;j++)d.l(-9+j*3,-16,-11+j*3.7+s,-26-j%2*4,3,j%2?b:e,2);d.o(0,-7,9,3,pale(a))}
   else{d.o(5,-16,12,11,b);for(let j=0;j<4;j++)d.o(6+j*1.5,-17-j*4,9-j*2,3,j%2?dark(b,.25):b);d.o(-5,-8,9,7,a)}
   for(const q of [-1,1]){const x=q*17-(v?4:0);d.l(q*9,-10,x,-16+s*q,4,a);d.o(x,-19+s*q,6,5,a);d.p([[x-3,-21+s*q],[x+q*1,-30+s*q],[x+3,-22+s*q]],a);d.l(q*3-(v?6:0),-14,q*4-(v?7:0),-20,2,a);d.eye(q*4-(v?7:0),-21,1,e)}
  },
  turtle(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.o(q*11+s*q,-3,5,3,a);d.l(-10,-8,-17,-11+s,6,a);d.o(-19,-13+s,5,5,a);d.eye(-21,-14+s,1,e)
   d.o(1,-10,14,6,dark(b,.2));for(let i=-12;i<0;i++)d.b(1-14*Math.sqrt(1-i*i/150),-9+i,28*Math.sqrt(1-i*i/150),1,b)
   for(const [x,y] of [[-6,-13],[1,-16],[8,-13]])d.o(x,y,3,2,pale(b));for(const [x,h] of [[-3,8],[3,12],[8,7]])d.l(x,-19,x+s,-19-h,3,e,2),d.o(x+s,-20-h,2,2,'#fff0d0')
  },
  worm(d,[a,b,e],v,f,s){
   for(let j=0;j<8;j++){const y=-6-Math.max(0,j-3)*4-3*Math.abs(Math.sin(j*.8+f*1.57));d.o(18-j*4.2,y,7,6,j%2?a:pale(a,.18));if(v!==1)d.b(17-j*4.2,y-7,3,3,b);d.b(17-j*4.2,-3,3,3,dark(a))}
   if(v===1){d.o(8,-15,11,11,b);d.o(9,-15,7,7,dark(b,.3));d.o(9,-15,4,4,b);for(const y of [-28,-31])d.o(8+s,y-f,2,2,e)}
   const x=-14,y=-26+s;d.o(x,y,7,7,a)
   if(v===2){d.o(x-3,y+1,5,5,'#3a1024');for(let j=0;j<6;j++)d.b(x-3+4*Math.cos(j),y+1+4*Math.sin(j),2,2,'#fff4dc')}
   else{for(const q of [-1,1])d.eye(x-2+q*2,y-1,1,e);for(const q of [-1,1])d.l(x+q*3,y-6,x+q*6,y-13+s,2,b),d.o(x+q*6,y-14+s,2,2,e)}
  },
  bat(d,[a,b,e],v,f,s){
   const y=-20+s*2
   for(const q of [-1,1]){const w=q*25,u=y-9-s*8;d.p([[q*3,y-4],[w,u],[w-q*3,y+4-s*3],[q*15,y],[q*11,y+8],[q*6,y+2]],v?a:pale(a,.2));if(!v)d.o(q*16,y-4-s*4,3,3,b);d.l(q*3,y-4,w,u,2,dark(a,.3))}
   d.o(0,y,7,9,a);d.o(0,y+2,4,5,b)
   if(v)for(const q of [-1,1])d.l(q*4,y-8,q*8,y-16,3,a,1),d.l(q*3,y+8,q*4,-3,3,a,3)
   else for(const q of [-1,1])d.l(q*2,y-8,q*8,y-17,1,b,2),d.o(q*8,y-17,2,2,b)
   for(const q of [-1,1])d.eye(q*3,y-4,1,e)
  },
  knight(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.l(q*4,-9,q*4+q*s,-1,5,dark(a,.25),5)
   if(v===4)d.p([[-7,-22],[8,-22],[13,-1],[-12,-1]],a);else d.p([[-9,-23],[9,-23],[7,-8],[-7,-8]],a);d.b(-7,-12,15,3,b)
   if(v===1){d.b(-1,-22,3,10,'#ffe08a');for(const q of [-1,1])d.l(q*7,-22,0,-12,2,'#fff');d.b(9,-17,5,2,'#e0c050');d.o(16,-16,3,3,'#e0c050')}
   for(const q of [-1,1])d.o(q*10,-21,4,4,v===2?pale(a):b)
   const y=-31+(f%2)
   if(v===0){d.o(0,y,7,7,a);d.b(-6,y+6,13,3,b)}
   else if(v===3){d.o(0,y,7,8,a);d.o(0,y+1,5,5,'#f4f4f8');d.p([[-4,y],[-13,y+3],[-3,y+4]],b)}
   else{d.o(0,y,7,7,v===4?dark(a):a);d.b(-5,y-1,11,4,'#12101f');if(v===5||v===1)d.b(-2,y-9-(v===1?6:0),5,v===1?10:5,b);if(v===2)for(const q of [-1,1])d.l(q*5,y-5,q*12,y-15,2,b,1,q*4)}
   for(const q of [-1,1])d.b(q*3-1,y,2,2,e)
   if(v===4){d.p([[-9,y+3],[0,y-11],[9,y+3],[6,y+3],[0,y-5],[-6,y+3]],a);d.l(14,-34,12,0,2,'#8a6a4a');d.p([[9,-1],[16,-1],[15,8],[10,8]],b)}
   else if(v===2)d.l(13,-36,13,0,3,'#7a5a3c'),d.o(13,-37,4,4,e)
   else if(v===3)d.l(13,-42,13,2,2,'#8a6a4a'),d.p([[10,-40],[13,-51],[16,-40]],'#e8f2fa')
   else{d.l(13,-13+s,17,-35+s,3,'#e4eaf4',2);d.b(9,-14+s,9,3,b);d.p([[-17,-22],[-8,-22],[-8,-11],[-12,-6],[-17,-11]],b);d.b(-14,-19,3,9,e)}
  },
  slime(d,[a,b,e],v,f,s){
   const w=17+s*2,h=15-s*2
   for(let i=-h;i<=0;i++)d.b(-w*Math.sqrt(1-i*i/(h*h+1)),i,2*w*Math.sqrt(1-i*i/(h*h+1)),1,a)
   if(v===0){d.o(6,-5,3,2,b);d.o(-7,-3,2,2,b);d.l(4,-h,6,-h-8,3,'#e8dcc0');d.o(6,-h-8,2,2,'#e8dcc0');d.o(-10,-h+2-f,2,2,b)}
   else{for(let j=0;j<5;j++)d.p([[-10+j*5-3,-h+3],[-10+j*5,-h-7-(j===2?5:0)],[-10+j*5+3,-h+3]],b);d.o(0,-6,4,4,b)}
   for(const q of [-1,1])d.eye(q*6,-9,2,e);d.b(-3,-4,7,2,'#1a1424')
  },
  mimic(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.l(q*6,-7,q*8+s*q,-1,3,dark(a),4)
   if(v===0){d.o(0,-13,13,8,a);d.b(-6,-20,12,4,b);d.p([[10,-13],[24,-10+s*2],[23,-13+s*2],[10,-18]],b);d.o(-12,-15,6,5,a);d.o(-9,-22,4,4,'#c0a890');d.b(-19,-13,4,2,'#c8ccd8');d.eye(-14,-17,1,e);for(let j=0;j<3;j++)d.o(-3+j*5,-12,1,1,e)}
   if(v===1){const y=-16-f%2*2;d.p([[-15,y-10],[14,y-15],[15,y+1],[-14,y+3]],a);d.p([[-14,-9],[15,-10],[14,-3],[-13,-3]],a);d.p([[-12,y+3],[13,y+1],[13,-9],[-12,-9]],b);d.b(-12,-12,25,2,'#4a1424');for(let j=0;j<7;j++)d.p([[-12+j*4,y+3],[-10+j*4,y+8],[-8+j*4,y+3]],'#fff');d.eye(0,y-6,3,e);d.l(8,-10,14,1,3,'#d04a5a')}
   if(v===2){d.b(-10,-24,21,19,a);d.p([[-14,-23],[0,-37],[14,-23]],dark(a,.2));d.o(0,-15,7,7,b);d.l(0,-15,0,-20,1,'#1a1424');d.l(0,-15,4,-13,1,'#1a1424');d.l(0,-31,-10-f*2,-35,2,e);d.o(-12-f*2,-36,3,3,e);for(const q of [-1,1])d.p([[q*10,-17],[q*20,-22-s*4],[q*17,-12]],b)}
   if(v===3){d.b(-12,-24-s,25,20,a);d.o(0,-24-s,12,4,b);d.b(-12,-8-s,25,3,b);for(let j=0;j<6;j++)d.l(-11+j*4,-21-s,-9+j*4,-8-s,1,b);for(const q of [-1,1])d.eye(q*5,-15-s,2,e),d.l(q*10,-20,q*18,-30+s*q*3,2,b),d.o(q*18,-31+s*q*3,3,3,b)}
  },
  eye(d,[a,b,e],v,f,s){
   const y=-22+s*2
   if(v===0){for(let j=0;j<7;j++)d.l(-12+j*4,y-7,-17+j*5.6,y-19-Math.sin(f*1.57+j)*3,3,a,2),d.o(-17+j*5.6,y-20-Math.sin(f*1.57+j)*3,2,2,b);for(let j=0;j<4;j++)d.l(-7+j*5,y+9,-8+j*5+s*2,-2-j%2*4,2,a,1)}
   else for(let k=0;k<2;k++)for(const q of [-1,1])d.p([[q*7,y-4+k*8],[q*25,y-15+k*14-s*6],[q*21,y-3+k*11],[q*9,y+4+k*7]],k?b:pale(a,.4))
   d.o(0,y,12,11,a);d.o(0,y,9,8,'#fff8ec');d.o(-1,y,5,6,b);d.o(-1,y,2,4,'#141226');d.b(-4,y-4,3,3,'#fff')
   if(v){d.g.strokeStyle='#ffe07a';d.o(0,y-19,9,2,'#ffe07a');d.o(0,y-19,6,1,'#00000000')}
  }
 }

 // ---- 16 corpos de colosso.
 const tree=(d,x,y,n,len,ang,w,f)=>{if(!n)return;const u=x+Math.cos(ang)*len,v=y+Math.sin(ang)*len;d.l(x,y,u,v,w,f,w*.7);for(const q of [-1,1])tree(d,u,v,n-1,len*.72,ang+q*(.38+n*.05),w*.66,f)}
 const giants={
  titan(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.p([[q*10-9,-34],[q*13+9,-34],[q*17+11,0],[q*17-13,0]],dark(a,.15)),d.b(q*17-13,-6,24,6,b)
   d.p([[-39,-86],[39,-86],[29,-52],[23,-30],[-23,-30],[-29,-52]],a);d.p([[-20,-58],[20,-58],[13,-34],[-13,-34]],dark(a,.18))
   for(const q of [-1,1]){const y=q*s*4;d.l(q*41,-82,q*53,-52+y,20,a,17);d.l(q*53,-52+y,q*52,-24+y,16,dark(a,.1),21);d.o(q*52,-20+y,14,12,b);d.o(q*39,-86,17,13,v===3?a:b)}
   const y=-103+f%2
   if(v===3){d.o(0,y-3,27,20,a);for(const q of [-2,-1,1,2])d.l(q*8,y-19,q*8,y+14,2,dark(a),2,q*4);d.l(0,y-22,7,y-37,7,b,5,-3);for(const q of [-1,1])d.p([[q*5,y-3],[q*11,y-13],[q*18,y-3]],e);d.p([[-17,y+3],[17,y+3],[10,y+11],[3,y+6],[-4,y+12],[-10,y+6]],e);for(const q of [-1,1])d.l(q*25,-80,q*50,-70,3,b,2,0,-9)}
   else{d.p([[-16,y-13],[16,y-13],[19,y+7],[10,y+15],[-10,y+15],[-19,y+7]],a);d.b(-14,y-3,29,7,'#100e1c');for(const q of [-1,1])d.b(q*8-3,y-2,6,4,e)}
   if(v===0){for(const [x,u,r] of [[-39,-96,13],[37,-97,12],[0,y-14,13],[-15,-78,8],[17,-70,7]])d.o(x,u,r,r*.55,b);for(let j=0;j<3;j++)d.l(-7+j*7,-76,-7+j*7,-60,3,e);for(const q of [-1,1])d.l(q*16,-30,q*22,-10,2,b,1,q*4)}
   if(v===1){for(const p of [[[-30,-84],[-15,-68],[-21,-52]],[[25,-83],[12,-66],[19,-45]],[[-6,-56],[4,-44],[-3,-34]]])d.l(...p[0],...p[1],4,b,3),d.l(...p[1],...p[2],3,e,3);d.o(0,-71,9,9,b);d.o(0,-71,5,5,e);for(let j=0;j<6;j++)d.p([[-16+j*6,y-11],[-14+j*6+s*2,y-26-(j+f)%3*5],[-9+j*6,y-11]],j%2?b:e)}
   if(v===2){for(const [x,y] of [[-28,-78],[28,-78],[-21,-40],[21,-40]])d.o(x,y,3,3,b);d.o(0,-68,13,13,b);for(let j=0;j<8;j++)d.b(15*Math.cos(j*.785+f*.2)-2,-70+15*Math.sin(j*.785+f*.2),5,5,b);d.o(0,-68,7,7,e);d.b(-34,-123,9,37,b);d.b(-37,-125,15,5,dark(b));d.b(25,-114,8,28,b);for(let j=0;j<4;j++)d.o(-30+j%2*4,-131-(j*7+f*3)%22,5+j,4,'#a4a0ac')}
  },
  dragon(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.p([[q*8,-55],[q*46,-117-s*9],[q*74,-88-s*13],[q*63,-73-s*6],[q*51,-50],[q*37,-61],[q*25,-37]],q>0?b:dark(b,.22)),[46,74,51].forEach((x,j)=>d.l(q*8,-55,q*x,[-117-s*9,-88-s*13,-50][j],3,dark(a,.1),2))
   d.l(18,-20,69,-9+s*3,20,a,3,6,18);d.p([[63,-13+s*3],[78,-19+s*4],[73,-2+s*3]],e)
   for(const q of [-1,1])d.o(q*21,-15,14,14,a),d.l(q*21,-12,q*25,-2,10,dark(a,.1),12),[-6,0,6].forEach(k=>d.p([[q*25+k-3,-2],[q*25+k,5],[q*25+k+3,-2]],'#f6eed8'))
   d.o(0,-36,27,28,a);d.o(0,-31,17,23,pale(b,.4));for(let j=0;j<6;j++)d.b(-14,-48+j*7,29,1,dark(b,.2))
   d.l(-3,-55,-25,-95+s*2,21,a,13,-14);for(let j=0;j<5;j++)d.p([[4-j*5,-62-j*8],[13-j*6,-74-j*8],[0-j*5,-70-j*8]],e)
   const x=-33,y=-101+s*2
   d.o(x,y,15,11,a);d.p([[x-8,y-6],[x-35,y-1],[x-34,y+7],[x-6,y+9]],a);d.p([[x-32,y+9],[x-7,y+8],[x-4,y+14+f%2*3],[x-24,y+15+f%2*3]],dark(a,.1));for(let j=0;j<5;j++)d.p([[x-30+j*5,y+6],[x-28+j*5,y+12],[x-26+j*5,y+6]],'#fff4dc')
   for(const q of [-1,1])d.l(x+7+q*2,y-7,x+25+q*5,y-24-q*5,6,v===2?b:e,1,2,-6);d.eye(x-5,y-4,3,e);d.b(x-31,y-1,3,2,'#1a1424')
   if(v===0)for(const [u,h] of [[-14,17],[0,25],[14,19],[23,12]])d.p([[u-5,-57],[u,-61-h],[u+5,-57]],e)
   if(v===1)for(let j=0;j<5;j++)d.o(-15+j*8,-58+j%2*6,3,3,e)
   if(v===2){for(let j=0;j<7;j++)d.l(-20+j*6,-52+j%3*8,-16+j*6,-44+j%3*8,2,b);d.o(x+3,y-12,10,5,'#c04a3a')}
   if(v===3){for(let j=0;j<7;j++)d.l(x+4+j,y+2,x+17+j*3,y+14+j*5,3,j%2?b:e,1,6);d.o(0,-41,8,8,b);d.o(0,-41,5,5,e);for(const q of [-1,1])d.l(x-28,y+5,x-41+q*4,y+19+s*4,2,e,1,-5)}
  },
  hydra(d,[a,b,e],v,f,s){
   d.l(22,-14,62,-5+s*2,15,a,3,4,9);for(const q of [-1,1])d.o(q*24,-10,14,11,dark(a,.15));d.o(0,-23,33,23,a);d.o(0,-15,22,13,pale(b,.3))
   const necks=v?[[-46,-72],[-24,-101],[6,-113],[33,-97],[52,-67]]:[[-49,-64],[-28,-97],[3,-109],[32,-93],[53,-61]]
   necks.forEach(([x,y],j)=>{
    const u=x+Math.sin(f*1.57+j*1.3)*4,q=j<3?-1:1
    d.l(-16+j*8,-36,u,y,13,j%2?dark(a,.12):a,9,(x-(-16+j*8))*.35,6)
    if(!v)for(let n=1;n<6;n++){const k=n/6,m=4*k*(1-k),X=-16+j*8,xx=X+(u-X)*k+(x-X)*.35*m,yy=-36+(y+36)*k+6*m;d.b(xx-7,yy-1,14,2,b)}
    d.o(u,y,11,8,a);d.p([[u,y-5],[u+q*22,y+1],[u+q*20,y+7],[u,y+7]],a);for(let n=0;n<3;n++)d.p([[u+q*(9+n*4)-1,y+6],[u+q*(10+n*4),y+11],[u+q*(11+n*4)+1,y+6]],'#fff');d.eye(u+q*4,y-2,2,e)
    if(v)for(const k of [-4,2,8])d.p([[u-q*k-3,y-6],[u-q*(k+4),y-19],[u-q*k+3,y-6]],b);else for(const k of [-1,1])d.l(u+k*4,y-6,u+k*8-q*3,y-15,3,b,1)
   })
  },
  treant(d,[a,b,e],v,f,s){
   for(let j=0;j<7;j++)d.l(-20+j*7,-14,-52+j*17,0,10,j%2?a:dark(a,.2),3,0,-5)
   d.p([[-24,-86],[24,-86],[21,-42],[31,-4],[-31,-4],[-21,-42]],a);for(let j=0;j<8;j++)d.l(-19+j*5.4,-82,-21+j*6,-10,2,dark(a,.3),1,Math.sin(j)*4)
   for(const q of [-1,1]){const y=q*s*3;d.l(q*20,-74,q*55,-63+y,15,a,11,0,-13);d.l(q*55,-63+y,q*57,-34+y,11,dark(a,.12),9);for(let k=-1;k<2;k++)d.l(q*57,-34+y,q*57+k*9,-19+y,5,a,2)}
   for(let j=0;j<5;j++)tree(d,-20+j*10,-85,3,17,-1.57+(j-2)*.36,7,a)
   for(let j=0;j<21;j++){const t=j*2.4,r=9+j*2.2;d.o(r*1.15*Math.cos(t),-117+r*.5*Math.sin(t)+s,13-j%4,9-j%3,j%3?b:pale(b,.2))}
   if(v===2)for(let j=0;j<9;j++){const x=-46+j*11.5;for(let k=0;k<4;k++)d.o(x+k%2*4,-97+k*4+j%3*4,3,3,k%2?e:b)}
   else for(let j=0;j<10;j++)d.o(-45+j*10,-118+Math.sin(j*2)*15,2,2,e)
   for(const q of [-1,1])d.p([[q*5,-63],[q*16,-71],[q*16,-59]],'#120e1a'),d.o(q*11,-64,3,3,e);d.p([[-14,-49],[14,-49],[8,-38],[2,-43],[-4,-37],[-9,-42]],'#120e1a');d.l(0,-58,-1,-52,5,dark(a))
  },
  leviathan(d,[a,b,e],v,f,s){
   for(const [x,h] of [[52,31],[22,49]]){for(let k=0;k<=24;k++){const t=Math.PI*k/24,u=x+19*Math.cos(t),y=-h*Math.sin(t)+s*(x>30?2:-2);d.o(u,y,10,9,k%4<2?a:dark(a,.13));if(k>3&&k<21)d.p([[u-3,y-8],[u+2,y-19],[u+5,y-7]],b)}}
   d.p([[73,-1],[92,-25+s*3],[96,-6+s*2]],b);d.l(-12,-2,-26,-81+s*2,25,a,18,-24);for(let j=0;j<9;j++)d.b(-37-Math.sin(j*.35)*9,-10-j*8,14,2,pale(b,.4))
   const x=-39,y=-94+s*2;d.o(x,y,18,13,a);d.p([[x-7,y-8],[x-40,y-1],[x-38,y+8],[x-5,y+11]],a);d.p([[x-35,y+11],[x-5,y+9],[x-2,y+16+f%2*3],[x-28,y+18+f%2*3]],dark(a,.1));for(let j=0;j<6;j++)d.p([[x-35+j*5,y+7],[x-33+j*5,y+13],[x-31+j*5,y+7]],'#fff')
   for(const q of [0,1,2])d.p([[x+7,y-5+q*7],[x+31-q*3,y-21+q*13+s*2],[x+11,y+2+q*7]],q%2?e:b);d.eye(x-7,y-4,3,e)
   for(const q of [-1,1])d.l(x-35,y+2,x-49,y+16+q*7+s*3,2,v?e:b,1,-9);if(v===0)for(const q of [-1,1])d.l(x+2+q*3,y-10,x+17+q*6,y-31,4,b,2),d.l(x+10+q*4,y-21,x+20+q*8,y-20,3,b,1);else for(let j=0;j<4;j++)d.l(-18-j*5,-28-j*15,-10-j*5,-36-j*15,2,e)
  },
  crab(d,[a,b,e],v,f,s){
   for(let j=0;j<4;j++)for(const q of [-1,1]){const w=j%2?s:-s;d.l(q*30,-24,q*(63-j*6),-37+j*3+w*3,9,a,7);d.l(q*(63-j*6),-37+j*3+w*3,q*(74-j*9),0,7,dark(a,.15),3)}
   d.o(0,-31,44,23,a);d.o(0,-23,34,12,pale(a,.35));for(let j=0;j<9;j++)d.o(-32+j*8,-48-6*Math.sin(j*.39*1),4,4,b)
   for(const [x,h] of [[-24,23],[-9,34],[9,29],[25,21]])tree(d,x,-51,3,h*.42,-1.57+Math.sin(x)*.15,6,x%2?b:e)
   for(const q of [-1,1]){const x=q*58,y=-61+q*s*5;d.l(q*36,-37,x,y+8,12,a,11);d.o(x,y,19,15,a);d.p([[x-11,y-8],[x-q*5,y-40],[x+q*3,y-14]],a);d.p([[x+q*8,y-9],[x+q*15,y-37],[x+q*17,y-3]],b);d.l(q*9,-47,q*11,-63,4,a);d.eye(q*11,-66,4,e)}
   for(let j=0;j<5;j++)d.b(-9+j*4,-19,2,5,'#3a1424')
  },
  mammoth(d,[a,b,e],v,f,s){
   if(v===2){
    for(const [x,k] of [[-28,s],[-15,-s],[24,s],[37,-s]])d.l(x,-34,x+k*4,-3,14,k===s?a:dark(a,.15),13),d.o(x+k*4-3,-3,9,4,a)
    d.l(39,-47,68,-65+s*5,7,a,5,11,11);d.o(69,-68+s*5,8,8,b);d.o(7,-46,40,20,a);d.o(5,-38,29,10,pale(a,.3))
    for(let j=0;j<22;j++)d.o(-36+27*Math.cos(j*.286),-66+25*Math.sin(j*.286),11,11,j%2?b:dark(b,.2));d.o(-38,-65,19,18,a);d.o(-49,-58,12,9,pale(a,.4));d.p([[-60,-62],[-52,-65],[-53,-57]],'#2a1820');for(const q of [0,1])d.p([[-54+q*8,-50],[-52+q*8,-41],[-49+q*8,-50]],'#fff');for(const q of [-1,1])d.eye(-42+q*8,-70,3,e);for(let j=0;j<5;j++)d.p([[-52+j*7,-88],[-49+j*7,-103-(j===2?8:0)],[-45+j*7,-88]],'#f0c040');return}
   for(const [x,k] of [[-24,s],[-9,-s],[21,s],[35,-s]])d.l(x,-36,x+k*3,-4,18,k===s?a:dark(a,.18),17),d.b(x+k*3-9,-5,18,5,b)
   d.o(9,-55,45,29,a);d.o(-1,-78,29,17,a);for(let j=0;j<19;j++)d.l(-32+j*4.4,-39,-34+j*4.5,-19-j%3*5,5,j%2?dark(a,.15):a,2)
   d.o(-38,-68,23,23,a);d.o(-35,-89,15,9,a);d.p([[-25,-83],[-6,-78+s*2],[-11,-48+s*2],[-23,-52]],dark(a,.1));d.l(-51,-58,-62,-9+s*3,14,a,7,-17,10);d.l(-62,-9+s*3,-71,-16+s*3,7,a,5)
   for(const q of [0,1])d.l(-45+q*11,-49,-80+q*14,-54,8,'#fff4dc',2,-7,31);d.eye(-46,-72,3,e);for(let j=0;j<5;j++)d.o(-12+j*13,-83+j*j*.9,9,5,b)
  },
  brood(d,[a,b,e],v,f,s){
   for(let j=0;j<4;j++)for(const q of [-1,1]){const w=(j%2?s:-s)*3,u=q*[24,42,56,62][j],y=[-92,-83,-66,-46][j]+w,z=q*[30,56,78,96][j];d.l(q*12,-37,u,y,6,a,5);d.l(u,y,z,0,5,b,2);d.o(u,y,3,3,b)}
   if(v===1)for(const q of [-1,1])d.p([[q*6,-61],[q*62,-111-s*9],[q*71,-86-s*8],[q*22,-52]],'#fff2b8'),d.p([[q*8,-55],[q*51,-74-s*6],[q*47,-59-s*4],[q*20,-46]],'#ffe28a')
   d.o(18,-51,33,29,a);if(v===1)for(let j=0;j<4;j++)d.p([[-7+j*13,-77+Math.abs(j-1.5)*5],[0+j*13,-78+Math.abs(j-1.5)*5],[2+j*13,-26],[-5+j*13,-26]],b);else{d.p([[18,-74],[9,-58],[18,-50],[27,-58]],b);d.p([[18,-50],[10,-37],[26,-37]],b);for(let j=0;j<7;j++)d.o(18+24*Math.cos(j*.9),-50+21*Math.sin(j*.9),2,2,e)}
   d.o(-21,-37,20,16,v?b:a);d.o(-37,-32,13,11,a);for(const [x,y,r] of [[-45,-37,3],[-36,-40,3],[-41,-30,2],[-33,-32,2],[-48,-30,2]])d.eye(x,y,r,e)
   for(const q of [0,1])d.l(-43+q*8,-24,-46+q*9,-11+s,5,'#fff4dc',1,-4);if(v===1)for(let j=0;j<5;j++)d.p([[-47+j*5,-43],[-45+j*5,-58-(j===2?6:0)],[-42+j*5,-43]],'#ffd84a')
  },
  phoenix(d,[a,b,e],v,f,s){
   for(let j=0;j<7;j++){const x=-33+j*11;d.l(0,-34,x*1.35,4-Math.abs(j-3)*3,8,j%2?a:b,3,x*.2,8);d.o(x*1.35,1-Math.abs(j-3)*3,5,5,e);d.o(x*1.35,1-Math.abs(j-3)*3,2,2,a)}
   for(const q of [-1,1]){for(let j=0;j<7;j++){const k=j/6,u=q*(34+46*(1-k)),y=-103+j*13-s*(11-j);d.p([[q*8,-67+j*3],[u,y],[u-q*3,y+16],[q*8,-49+j*2]],[a,b,a,dark(a,.2),b,a,b][j])}d.l(q*7,-68,q*78,-104-s*11,6,v===2?b:e,2,0,-7);if(v===1)d.o(q*47,-80-s*5,9,9,e),d.o(q*47,-80-s*5,5,5,'#3a2050')}
   d.o(0,-54,17,23,a);d.o(0,-47,11,15,v===2?b:e);const y=-88+s*2;d.l(0,-68,-5,y,13,a,10,-4);d.o(-7,y-2,12,11,a);d.p([[-16,y-5],[-35,y+4],[-14,y+7]],v===1?b:'#ffb030')
   d.eye(-11,y-4,3,e);for(let j=0;j<5;j++)d.l(-3,y-11,-9+j*9,y-31-j%2*5+s*2,4,j%2?b:e,2,j*2);if(v===2)for(const q of [-1,1])d.l(q*8,-31,q*10,-4,5,'#d8a040',5),[-6,0,6].forEach(k=>d.l(q*10,-4,q*10+k,3,3,'#d8a040',2))
  },
  toad(d,[a,b,e],v,f,s){
   for(const q of [-1,1])d.o(q*43,-19,22,19,dark(a,.12)),d.p([[q*26,-4],[q*68,-7],[q*72,1],[q*22,1]],a);d.o(0,-40-s,47,33,a);d.o(0,-25-s,38,20+f%2*2,b)
   for(const [x,y,r] of [[-31,-55,5],[-18,-64,4],[20,-64,5],[34,-52,4],[-39,-39,4],[41,-37,3],[2,-67,4]])d.o(x,y-s,r,r-1,v?b:dark(a,.25))
   for(const q of [-1,1])d.o(q*24,-73-s,15,14,a),d.eye(q*24,-74-s,9,e),d.b(q*24-6,-75-s,13,4,'#141226');d.l(-36,-46-s,36,-46-s,4,dark(a,.6),4,0,6);for(const q of [-1,1])d.l(q*17,-13,q*21,-1,12,a,14)
   if(v===1){d.o(0,-100,51,14,b);d.o(0,-110,43,17,'#d0508a');for(const [x,y,r] of [[-24,-112,6],[2,-120,7],[25,-110,5],[-7,-104,4]])d.o(x,y,r,r-2,'#fff0dc');for(let j=0;j<13;j++)d.l(-42+j*7,-95,-30+j*5,-88,2,dark(b,.3))}
   else{for(let j=0;j<5;j++)d.p([[-17+j*7,-84],[-14+j*7,-103-(j===2?8:0)],[-10+j*7,-84]],'#ffd24a');d.b(-17,-88,35,6,'#e0a030');for(let j=0;j<3;j++)d.o(-10+j*10,-86,2,2,'#ff5a8a')}
  },
  warlord(d,[a,b,e],v,f,s){
   d.p([[-25,-91],[27,-89],[46,-3+s*2],[14,-7],[-9,-2],[-41,-5+s]],v?b:'#7a2434')
   for(const q of [-1,1])d.p([[q*10-9,-36],[q*13+8,-36],[q*15+9,-2],[q*15-10,-2]],dark(a,.1)),d.p([[q*15-12,0],[q*15-9,-8],[q*15+10,-8],[q*15+13,0]],b)
   d.p([[-29,-87],[29,-87],[19,-34],[-19,-34]],a);d.b(-20,-43,41,6,b);d.p([[-9,-82],[9,-82],[0,-52]],b);for(const q of [-1,1])d.o(q*32,-85,15,12,a),d.p([[q*28,-94],[q*45,-111],[q*42,-86]],b)
   d.l(-34,-81,-45,-54,13,a,11);d.l(34,-81,48,-58+s*3,13,a,11);const y=-107+f%2
   if(v===1){for(let j=0;j<4;j++)d.l(-36+j*8,-20-j*5,-52+j*4,-8+j*3+s*3,5,a,1);d.o(0,y,16,16,a);d.p([[-32,y-6],[0,y-27],[32,y-6]],b);d.b(-8,y,17,4,'#fff')}
   else{d.p([[-15,y-9],[15,y-9],[17,y+10],[0,y+20],[-17,y+10]],a);d.b(-12,y-1,25,6,'#100e1c');for(let j=0;j<5;j++)d.p([[-16+j*7,y-8],[-14+j*7,y-23],[-9+j*7,y-8]],b);d.b(-1,y-34,4,14,e);d.b(-5,y-30,12,4,e)}
   for(const q of [-1,1])d.b(q*7-2,y,5,3,e);d.l(51,-47+s*3,67,-131+s*3,9,v?'#d0d4e4':'#e4e8f2',4);d.b(40,-56+s*3,25,5,b);d.o(48,-43+s*3,4,4,e)
   if(!v)d.p([[-65,-79],[-35,-79],[-35,-46],[-50,-28],[-65,-46]],b),d.b(-53,-73,6,31,a),d.b(-61,-63,22,6,a)
  },
  kraken(d,[a,b,e],v,f,s){
   for(let j=0;j<8;j++){const q=j<4?-1:1,k=j%4,w=Math.sin(f*1.57+j)*6;d.l(q*(7+k*5),-20,q*(31+k*17),-8-k*15+w,14-k,j%2?dark(a,.14):a,6,q*4,17-k*4);d.l(q*(31+k*17),-8-k*15+w,q*(26+k*19),-34-k*17+w,6,a,2,q*13);for(let n=0;n<4;n++)d.o(q*(20+k*9+n*4),-6-k*8-n*2+w*.5,2,2,b)}
   d.p([[-29,-32],[-34,-76],[-17,-111],[0,-128+s*2],[17,-111],[34,-76],[29,-32]],a);d.o(0,-40,31,17,a);for(const q of [-1,1])d.p([[q*21,-97],[q*49,-111+s*3],[q*28,-73]],b)
   for(let j=0;j<8;j++)d.o(Math.sin(j*2.3)*19,-108+j*6.6,3+j%2,3,v?e:b);for(const q of [-1,1])d.eye(q*14,-46,8,e),d.b(q*14-2,-52,4,13,'#141226');d.p([[-8,-28],[8,-28],[0,-15]],'#3a2030')
   if(v)for(let j=0;j<5;j++)d.l(-18+j*9,-116+Math.abs(j-2)*8,-25+j*12,-137+Math.abs(j-2)*6+s*3,2,b),d.o(-25+j*12,-138+Math.abs(j-2)*6+s*3,4,4,e)
  },
  scorpion(d,[a,b,e],v,f,s){
   for(let j=0;j<4;j++)for(const q of [-1,1]){const w=j%2?s:-s;d.l(q*17,-21,q*(47-j*3),-37+j*5+w*3,7,a,6);d.l(q*(47-j*3),-37+j*5+w*3,q*(58-j*5),0,6,b,2)}
   const tail=[[26,-29],[47,-39],[63,-57],[66,-80],[55,-101],[35,-114]];tail.forEach(([x,y],j)=>{const n=tail[j+1];if(n)d.l(x+s*j*.5,y,n[0]+s*(j+1)*.5,n[1],17-j*2,a,15-j*2)});tail.forEach(([x,y],j)=>{d.o(x+s*j*.5,y,13-j,11-j,j%2?dark(a,.12):a);d.b(x-6+s*j*.5,y-9+j,12-j,2,b)});d.o(16+s*3,-116,12,9,b);d.l(9+s*3,-111,-7+s*3,-92,7,e,1,-9)
   for(let j=0;j<5;j++)d.o(25-j*13,-24-Math.sin(j*.7)*4,20-Math.abs(j-2),14,j%2?dark(a,.1):a);for(let j=0;j<3;j++)d.eye(-39+j*7,-35,2,e)
   for(const q of [0,1]){const x=-57+q*17,y=-46-q*20+s*(q?-3:3);d.l(-31,-23,x,y+9,10,q?dark(a,.1):a,9);d.o(x,y,16,13,q?dark(a,.1):a);d.p([[x-10,y-7],[x-25,y-26],[x-2,y-15]],b);d.p([[x-1,y-9],[x-1,y-33],[x+11,y-7]],b)}
  },
  turtle(d,[a,b,e],v,f,s){
   for(const [x,q] of [[-37,s],[-13,-s],[19,s],[42,-s]])d.l(x,-23,x+q*3,-4,18,a,20),d.b(x+q*3-11,-4,22,5,dark(a));d.l(-39,-34,-69,-52+s*2,18,a,15,-4,7);d.o(-76,-57+s*2,17,13,a);d.p([[-85,-59+s*2],[-101,-51+s*2],[-82,-46+s*2]],b);d.eye(-81,-61+s*2,4,e)
   d.o(3,-31,54,14,dark(b,.3));for(let i=-49;i<=0;i++){const w=54*Math.sqrt(1-i*i/2450);d.b(3-w,-31+i,2*w,1,b)}for(let j=0;j<8;j++)d.o(-34+j%4*25,-46-Math.floor(j/4)*17,8,6,j%2?a:dark(b,.15))
   d.o(3,-79,34,9,'#6aa04c');d.o(3,-83,27,7,'#8cc060');d.b(-14,-103,20,22,'#e8dcc0');d.p([[-19,-102],[-4,-121],[11,-102]],'#c05040');d.b(-7,-93,6,11,'#4a3040');for(const [x,h] of [[20,25],[28,16],[-25,18]])d.l(x,-83,x,-83-h,4,'#6a4a34'),d.o(x,-88-h,10,9,'#4a9050');d.l(37,-73,46,-32,5,e,6,3)
  },
  watcher(d,[a,b,e],v,f,s){
   for(let j=0;j<10;j++){const t=j*.628+.3,w=Math.sin(f*1.57+j)*5;d.l(26*Math.cos(t),-74+24*Math.sin(t),65*Math.cos(t)+w,-74+54*Math.sin(t)+w,10,j%2?a:dark(a,.15),4,w*2,-w);d.eye(65*Math.cos(t)+w,-74+54*Math.sin(t)+w,4,e)}
   d.o(0,-74,42,39,a);d.o(0,-74,33,28,'#fff6ea');for(let j=0;j<9;j++)d.l(33*Math.cos(j*.7),-74+28*Math.sin(j*.7),20*Math.cos(j*.7+.2),-74+17*Math.sin(j*.7+.2),1,'#e08a9a');d.o(-3+s*3,-73,18,18,b);d.o(-3+s*3,-73,14,14,e);d.o(-3+s*3,-73,5,13,'#141226');d.o(-10+s*3,-81,5,4,'#fff')
   d.p([[-42,-83],[0,-116],[42,-83],[31,-92],[0,-101],[-31,-92]],dark(a,.2));for(let j=0;j<7;j++)d.p([[-26+j*8,-48],[-23+j*8,-36-j%2*4],[-19+j*8,-48]],'#fff0dc')
  },
  lich(d,[a,b,e],v,f,s){
   const y=s*2
   d.p([[-21,-88+y],[21,-88+y],[35,-38+y],[45,2],[24,-7],[9,1],[-7,-8],[-22,1],[-44,-3],[-34,-40+y]],a);for(let j=0;j<6;j++)d.l(-14+j*6,-80+y,-32+j*13,-7,3,j%2?dark(a,.2):b,2);d.b(-24,-52+y,49,6,b);d.o(0,-49+y,6,6,e)
   for(const q of [-1,1])d.l(q*20,-83+y,q*49,-68+y-q*s*4,16,a,20,0,-7),d.o(q*54,-67+y-q*s*4,7,6,v===0?'#d8b070':'#e8dcc4'),[-5,0,5].forEach(k=>d.l(q*56,-67+y-q*s*4,q*66,-68+y+k-q*s*4,3,v===0?'#d8b070':'#e8dcc4',2))
   const h=-104+y
   if(v===0){d.o(0,h,18,17,'#d8a850');d.b(-34,h-14,69,5,b);d.p([[-19,h-14],[-9,h-42],[13,h-38],[19,h-14]],b);d.b(-17,h-19,35,4,'#c03a3a');for(const q of [-1,1])d.p([[q*4,h-5],[q*12,h-8],[q*11,h+3]],'#1a1020'),d.o(q*9,h-3,2,2,e);d.l(-11,h+8,11,h+8,2,'#1a1020',2,0,4);for(let j=0;j<6;j++)d.b(-10+j*4,h+7,1,6,'#1a1020');for(const q of [-1,1])for(let j=0;j<4;j++)d.l(q*58,-68+y,q*(63+j*3),-79+j*6+y,2,'#ffe07a',1)}
   if(v===1){d.p([[-18,h-13],[18,h-13],[30,h+27],[-30,h+27]],b);for(let j=0;j<6;j++)d.b(-22-j*1.2,h-5+j*6,45+j*2.4,3,'#ffd86a');d.o(0,h+1,14,16,'#f0cc6a');for(const q of [-1,1])d.p([[q*3,h-3],[q*12,h-5],[q*11,h+3]],'#141226'),d.b(q*7-1,h-2,3,3,e);d.b(-3,h+16,7,15,'#3a6a9a');d.l(0,h-15,-6,h-34,6,'#ffd86a',5,8);d.eye(-7,h-36,2,'#ff5a5a');d.l(57,-7,57,-117+y,4,'#ffd86a');d.l(57,-117+y,67,-107+y,5,'#ffd86a',4,6,-14)}
   if(v===2){d.o(0,h,16,17,'#eae0cc');for(const q of [-1,1])d.o(q*7,h,5,5,'#141226'),d.o(q*7,h,2,2,e);d.b(-1,h+7,3,4,'#141226');for(let j=0;j<5;j++)d.b(-8+j*4,h+12,2,4,'#141226');d.p([[-27,h-10],[27,h-10],[14,h-17],[10,h-43],[-7,h-37],[-14,h-17]],a);d.b(-15,h-17,31,4,b)
    for(let j=0;j<4;j++){const t=j*1.57+f*.2,x=59*Math.cos(t),u=-113+y+20*Math.sin(t);d.p([[x-13,u-5],[x,u-1],[x+13,u-5],[x+13,u+6],[x,u+10],[x-13,u+6]],'#fff4dc');d.b(x-1,u-1,2,10,b);d.b(x-14,u+6,28,2,['#c04a4a','#4a8ac0','#4aa070','#a06ac0'][j])}}
  },
  worm(d,[a,b,e],v,f,s){
   for(let j=0;j<9;j++)d.o(-41+j*10,-2-j%2*2,13,6,j%2?dark(b,.2):b)
   for(let j=0;j<16;j++){const k=j/15,x=30*Math.sin(k*2.6)+s*k*4-5,y=-6-j*6.2;d.o(x,y,27-k*5,8,j%2?a:dark(a,.13));for(const q of [-1,1])if(j%3===0)d.p([[x+q*(25-k*5),y-3],[x+q*(37-k*5),y-9],[x+q*(25-k*5),y+5]],b)}
   const x=30*Math.sin(2.6)+s*4-13,y=-108;d.o(x,y,31,27,a);d.o(x-3,y,24,21,'#3a1420');d.o(x-3,y+2,13,11,'#7a2434');for(let r=0;r<2;r++)for(let j=0;j<12;j++){const t=j*.5236+r*.26,R=24-r*8;d.l(x-3+R*Math.cos(t),y+R*.87*Math.sin(t),x-3+(R-8)*Math.cos(t),y+(R-8)*.87*Math.sin(t),4-r,'#fff4dc',1)}
   for(let j=0;j<6;j++)d.eye(x+30*Math.cos(3.5+j*.45),y+27*Math.sin(3.5+j*.45),2,e)
  }
 }
 const cache=new Map()
 const FRAMES=4,wave=[0,1,0,-1]
 function creature(key,make,w,h,colors,v,foot){
  let frames=cache.get(key)
  if(!frames)cache.set(key,frames=wave.map((s,f)=>{const d=brush(w,h,foot);make(d,colors,v,f,s);return finish(d,w>100?3:2)}))
  return frames
 }
 function native(n,t){
  const frames=creature('n'+n.name,bodies[n.body],64,64,n.colors,n.v,8)
  return {image:frames[Math.floor(t/170)%FRAMES],foot:8}
 }
 function colossus(n,t){
  const frames=creature('c'+n.key,giants[n.body],216,164,n.colors,n.v,10)
  return {image:frames[Math.floor(t/260)%FRAMES],foot:10}
 }
 return {brush,finish,mix,dark,pale,hex,native,colossus,bodies,giants,cache,tree}
})()
