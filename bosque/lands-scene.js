// Chãos, objetos de cenário, casas e povos das Terras do Sul.
// Depende de lands-art.js. Cada peça é desenhada uma vez e reaproveitada.
const landScene=(()=>{
 const {brush,finish,mix,dark,pale,tree}=landArt
 const random=seed=>{let n=seed%2147483646+1;return k=>Math.floor((n=n*16807%2147483647)/2147483647*k)}

 // ---- Chãos. Ladrilhos de 256 px que emendam nas quatro bordas.
 function tile(z){
  const cv=document.createElement('canvas');cv.width=cv.height=256
  const g=cv.getContext('2d'),R=random(z.i*7919),A=z.base,B=z.light,E=z.accent
  const b=(x,y,w,h,f)=>{g.fillStyle=f;for(const p of [-256,0])for(const q of [-256,0])g.fillRect(((x%256+256)%256)+p,((y%256+256)%256)+q,w,h)}
  const ring=(x,y,r,f,w=2,sq=1)=>{for(let k=0;k<r*7;k++){const t=k/(r*7)*6.283;b(Math.round(x+r*Math.cos(t)),Math.round(y+r*sq*Math.sin(t)),w,w,f)}}
  const speckle=(n,f,w=4,h=2)=>{for(let i=0;i<n;i++)b(R(256),R(256),1+R(w),1+R(h),f[i%f.length])}
  const mid=mix(A,B,.5),low=dark(A,.3)
  g.fillStyle=mix(A,B,.32);g.fillRect(0,0,256,256)
  for(let i=0;i<70;i++){const x=R(256),y=R(256);for(let j=0;j<6;j++)b(x+R(22),y+R(16),10+R(20),4+R(8),i%2?B+'38':low+'30')}
  switch(z.ground){
  case 'grama':for(let i=0;i<620;i++){const x=R(256),y=R(256);b(x,y,1,4,mid);b(x+2,y+1,1,3,B);if(i%9===0)b(x+1,y-1,2,2,E)}break
  case 'folhas':speckle(500,[B,mid,E+'cc',low],6,3);for(let i=0;i<150;i++){const x=R(256),y=R(256);b(x,y,5,2,mix(B,E,.4));b(x+1,y-1,3,1,E)}break
  case 'terraco':for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=2){const u=y+Math.round(5*Math.sin(x*.0491));b(x,u,2,4,low);b(x,u+4,2,2,B);b(x,u+8+x%6,2,4,mid);if(x%14===0)b(x,u+14,4,3,E+'aa')}speckle(200,[mid,B],3)
   break
  case 'petala':speckle(260,[mid,B],5);for(let i=0;i<360;i++){const x=R(256),y=R(256);b(x,y,3,2,i%3?E:pale(E));b(x+1,y+2,2,1,dark(E,.25)+'99')}break
  case 'agua':case 'tinta':{const ink=z.ground==='tinta';for(let i=0;i<9;i++){const x=R(256),y=R(256),r=22+R(24);for(let k=-r;k<=r;k++){const w=Math.sqrt(r*r-k*k);b(Math.round(x-w),y+Math.round(k*.6),Math.round(w*2),1,(ink?'#14161e':mix(A,'#1f8fa8',.45))+'c0')}}for(let i=0;i<240;i++)b(R(256),R(256),5+R(12),1,ink?B+'55':'#c8fff055');speckle(120,[B,E+'99'],4);break}
  case 'lodo':for(let i=0;i<26;i++){const x=R(256),y=R(256),r=6+R(14);for(let k=-r;k<=r;k++){const w=Math.sqrt(r*r-k*k);b(Math.round(x-w),y+Math.round(k*.5),Math.round(w*2),1,low)}b(x-r/2|0,y-(r*.3|0),r>>1,1,E+'77')}speckle(420,[mid,B,low],5);break
  case 'favo':for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){const u=x+(y/32%2?16:0);for(let k=0;k<16;k++){b(u+k,y+Math.round(k*.5),2,2,E);b(u+16+k,y+8-Math.round(k*.5),2,2,E)}b(u,y,2,24,E);b(u+4,y+11,24,10,(x/32*3+y/32*5)%4?mid:dark(E,.3));b(u+8,y+13,8,2,pale(E))}break
  case 'espiral':speckle(420,[mid,B,low],5);for(let i=0;i<7;i++){const x=R(256),y=R(256);for(let k=0;k<130;k++){const t=k*.13,r=k*.22;b(Math.round(x+r*Math.cos(t)),Math.round(y+r*.8*Math.sin(t)),2,2,E+'99')}}break
  case 'raiz':speckle(420,[mid,B,low],5);for(let i=0;i<15;i++){let x=R(256),y=R(256),t=R(63)/10;for(let k=0;k<90;k++){x+=Math.cos(t)*2;y+=Math.sin(t)*2;t+=(R(20)-10)/45;b(Math.round(x),Math.round(y),5,4,low);b(Math.round(x),Math.round(y),3,2,B)}}break
  case 'coral':speckle(500,[mid,B,low],4);for(let i=0;i<70;i++){const x=R(256),y=R(256),r=3+R(6);ring(x,y,r,i%2?E+'88':B,2);b(x,y,2,2,E)}break
  case 'duna':for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=2){const u=y+Math.round(6*Math.sin(x*.0491+y*.1)+2*Math.sin(x*.147));b(x,u,2,2,B);b(x,u+2,2,2,low+'88')}speckle(200,[E+'77',mid],3,1);break
  case 'tabua':for(let y=0;y<256;y+=16){b(0,y,256,15,(y/16)%3?mid:B);b(0,y+15,256,1,low);for(let i=0;i<7;i++)b(R(256),y+3+R(10),18+R(30),1,low+'88');const x=R(256);b(x,y,2,15,low);b(x-4,y+6,2,2,E+'88')}break
  case 'gelo':speckle(160,[B,'#ffffff66'],12,2);for(let i=0;i<14;i++){let x=R(256),y=R(256);const t=R(63)/10;for(let k=0;k<40;k++){x+=Math.cos(t)*2+R(3)-1;y+=Math.sin(t)*2+R(3)-1;b(Math.round(x),Math.round(y),2,1,'#ffffffb0');b(Math.round(x),Math.round(y)+1,2,1,low+'66')}}break
  case 'neve':for(let i=0;i<200;i++)b(R(256),R(256),8+R(20),2+R(4),i%2?mix(B,'#ffffff',.5)+'aa':B);speckle(300,['#ffffff',mid],2,1);break
  case 'escama':for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=32){const u=x+(y/16%2?16:0);for(let k=0;k<32;k++){const h=Math.round(Math.sqrt(256-(k-16)**2)*.8);b(u+k,y+h,1,2,low)}b(u+9,y+3,12,3,mid);if((x+y)%96===0)b(u+13,y+5,4,3,E+'99')}break
  case 'laje':for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=64){const u=x+(y/32%2?32:0);b(u+1,y+1,62,30,R(3)?mid:B);b(u+1,y+1,62,2,B);b(u+1,y+29,62,2,low);for(let i=0;i<3;i++)b(u+6+R(50),y+6+R(18),4+R(10),1,low);if(!R(6))for(let i=0;i<5;i++)b(u+28+i*2,y+10+i%2*4,2,6,E+'88')}break
  case 'faixa':for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=2)b(x,y+Math.round(5*Math.sin(x*.0491*1)+3*Math.sin(x*.0982+1)),2,6,[A,mid,B,mix(B,E,.35),mid,low,B,A][(y/8)%8]);speckle(160,[low,E+'66'],3);break
  case 'cinza':speckle(520,[mid,low,B],5);for(let i=0;i<13;i++){let x=R(256),y=R(256),t=R(63)/10;for(let k=0;k<34;k++){x+=Math.cos(t)*2;y+=Math.sin(t)*2;t+=(R(20)-10)/20;b(Math.round(x)-1,Math.round(y)-1,4,4,low);b(Math.round(x),Math.round(y),2,2,E)}}break
  case 'placa':for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){b(x+1,y+1,62,62,(x+y)/64%2?mid:mix(A,B,.7));b(x+1,y+1,62,2,B);b(x+1,y+61,62,2,low);for(const [u,v] of [[5,5],[55,5],[5,55],[55,55]])b(x+u,y+v,4,4,low),b(x+u,y+v,2,2,E);if((x+y)%128===0)for(let i=0;i<5;i++)b(x+18,y+18+i*6,28,2,low)}break
  case 'musgo':speckle(700,[mid,B,low],6,3);for(let i=0;i<80;i++){const x=R(256),y=R(256);b(x,y,3,3,E);b(x-1,y-1,5,5,E+'33')}break
  case 'teia':speckle(300,[mid,low],5);for(let i=0;i<4;i++){const x=R(256),y=R(256);for(let k=0;k<8;k++)for(let r=0;r<46;r+=2)b(Math.round(x+r*Math.cos(k*.785)),Math.round(y+r*Math.sin(k*.785)),1,1,'#ffffff88');for(const r of [12,24,36])ring(x,y,r,'#ffffff66',1)}break
  case 'cristais':for(let i=0;i<60;i++){const x=R(256),y=R(256),s=8+R(18);for(let k=0;k<s;k++){b(x+k,y+Math.round(k*.4),2,s-k,i%3?mid:B);}b(x,y,1,s,E+'99');b(x,y,s,1,pale(E)+'77')}break
  case 'veia':speckle(500,[mid,B,low],6,3);for(let i=0;i<12;i++){let x=R(256),y=R(256),t=R(63)/10;for(let k=0;k<70;k++){x+=Math.cos(t)*2;y+=Math.sin(t)*2;t+=(R(20)-10)/30;b(Math.round(x),Math.round(y),k<35?5:3,3,mix(A,E,.35));if(k%9===0)b(Math.round(x),Math.round(y),2,2,E)}}break
  case 'xadrez':for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){const k=(x+y)/32%2;b(x,y,32,32,k?B:A);b(x+1,y+1,30,2,k?pale(B):mix(A,B,.25));b(x+1,y+29,30,2,k?mid:low);if(!R(9))b(x+13,y+13,6,6,E+'88')}break
  case 'confeito':speckle(150,[B,mid],14,6);for(let i=0;i<260;i++)b(R(256),R(256),R(2)?5:2,R(2)?2:4,['#ff8ab8','#8ae0ff','#fff08a','#a8f0a0','#ffffff'][i%5]);break
  case 'osso':speckle(480,[mid,B,low],4);for(let i=0;i<24;i++){const x=R(256),y=R(256),h=R(2);b(x,y,h?18:4,h?4:18,'#efe3c6');for(const q of [-2,2])b(x+(h?-2:q),y+(h?q:-2),5,4,'#fff6e0'),b(x+(h?16:q),y+(h?q:16),5,4,'#fff6e0')}break
  case 'cratera':speckle(520,[mid,B,low],4);for(let i=0;i<13;i++){const x=R(256),y=R(256),r=6+R(20);for(let k=-r;k<=r;k++){const w=Math.sqrt(r*r-k*k);b(Math.round(x-w),y+Math.round(k*.8),Math.round(w*2),1,low+'99')}ring(x,y,r,B,2,.8);ring(x+1,y+2,Math.max(2,r-3),dark(A,.45)+'88',1,.8)}break
  case 'nuvem':for(let i=0;i<46;i++){const x=R(256),y=R(256),r=8+R(20);for(let k=-r;k<=r;k++){const w=Math.sqrt(r*r-k*k)*1.5;b(Math.round(x-w),y+Math.round(k*.5),Math.round(w*2),1,(i%2?'#ffffff':B)+'2e')}ring(x,y-2,r,'#ffffff30',2,.5)}break
  case 'estrela':speckle(260,[mid,B+'88',low],8,3);for(let i=0;i<90;i++){const x=R(256),y=R(256);b(x,y,2,2,'#ffffff');if(i%4===0){b(x-3,y,8,1,E);b(x,y-3,1,8,E)}}for(let i=0;i<5;i++){let x=R(256),y=R(256);for(let k=0;k<3;k++){const u=x+R(50)-25,v=y+R(50)-25;for(let n=0;n<20;n++)b(Math.round(x+(u-x)*n/20),Math.round(y+(v-y)*n/20),1,1,E+'77');x=u;y=v}}break
  }
  return cv
 }

 // ---- Objetos. A e B são os tons da região, E é o brilho, R sorteia variações.
 const blob=(d,x,y,rx,ry,f,R)=>{d.o(x,y,rx,ry,f);for(let i=0;i<7;i++)d.o(x+Math.cos(i*.9)*rx*.75,y+Math.sin(i*.9)*ry*.7,rx*.42,ry*.42,i%2?f:pale(f,.14))}
 const trunk=(d,h,w=7,f='#5a3c2c',bend=0)=>{d.l(0,0,bend,-h,w+3,f,w-2);for(const q of [-1,1])d.l(0,-3,q*(w+3),0,4,f,2)}
 const gem=(d,x,y,w,h,f)=>{d.p([[x-w,y],[x-w,y-h*.7],[x,y-h],[x+w,y-h*.7],[x+w,y]],f);d.p([[x-w,y],[x-w,y-h*.7],[x,y-h],[x-1,y]],pale(f,.35));d.b(x-1,y-h+4,2,h*.5,'#ffffffcc')}
 const flame=(d,x,y,s,f=0)=>{for(let j=0;j<5;j++)d.p([[x-s+j*s*.4,y],[x-s*.6+j*s*.35,y-s*(1.2+(j*7+f)%3*.5)],[x-s*.2+j*s*.35,y]],['#ff5a26','#ff8a2c','#ffd04a'][j%3])}
 const props={
  trigo(d,A,B,E,R){for(let j=0;j<26;j++){const x=R(52)-26,h=18+R(14),y=-R(9);d.l(x,y,x+R(7)-3,y-h,1,'#c89a3c');d.b(x-1+R(3),y-h-6,3,8,j%3?'#f0c85a':'#ffe48a')}},
  moinho(d,A,B,E){d.p([[-14,-58],[14,-58],[20,0],[-20,0]],'#e8d8b4');for(let j=0;j<5;j++)d.b(-16-j*.7,-48+j*11,33+j,2,'#a8845a');d.p([[-18,-57],[0,-79],[18,-57]],'#b0492c');d.b(-5,-17,11,17,'#5a3424');d.o(0,-36,4,4,'#4a3a4a');for(let k=0;k<4;k++){const t=k*1.571+.4,c=Math.cos(t),s=Math.sin(t);d.l(0,-60,36*c,-60+36*s,3,'#6a4630');d.p([[8*c,-60+8*s],[36*c,-60+36*s],[36*c-10*s,-60+36*s+10*c],[8*c-10*s,-60+8*s+10*c]],'#f6ecd2')}d.o(0,-60,3,3,E)},
  espantalho(d,A,B,E){d.l(0,0,0,-46,4,'#6a4630');d.l(-20,-32,20,-32,4,'#6a4630');d.p([[-12,-36],[12,-36],[10,-15],[-10,-15]],'#9a4a34');for(let j=0;j<4;j++)d.b(-9+j*5,-30,2,14,'#c87a44');for(const q of [-1,1])for(let j=0;j<3;j++)d.l(q*18,-32,q*26,-36+j*4,2,E);d.o(0,-46,8,8,'#d8b070');d.p([[-13,-51],[13,-51],[6,-53],[3,-64],[-5,-62],[-7,-53]],'#5a3c2c');for(const q of [-1,1])d.b(q*3-1,-48,2,3,'#241420');d.b(-3,-42,7,1,'#241420')},
  abobora(d,A,B,E,R){for(const [x,y,r] of [[-14,-7,10],[13,-8,12],[1,-12,16]]){d.o(x,y,r,r*.75,'#dd7428');for(const k of [-.5,0,.5])d.l(x+r*k,y-r*.6,x+r*k,y+r*.6,1,'#9a4420',1,r*k*.4);d.l(x,y-r*.7,x+3,y-r*1.1,3,'#5a7a34')}if(R(2)){for(const q of [-1,1])d.p([[q*4-3,-13],[q*6,-19],[q*8+1,-13]],E);d.p([[-8,-9],[8,-9],[4,-4],[0,-7],[-4,-4]],E)}d.l(-26,-1,26,-2,2,'#4a6a30',2,0,-6)},
  seca(d,A,B,E,R){tree(d,0,0,5,19+R(6),-1.57+(R(5)-2)*.06,9,'#4a3a38');for(const q of [-1,1])d.l(0,-2,q*14,0,4,'#4a3a38',2)},
  arbusto(d,A,B,E,R){blob(d,-12,-9,12,9,mix(B,'#3f7a3c',.4));blob(d,12,-8,11,8,mix(B,'#3f7a3c',.4));blob(d,0,-15,14,12,mix(B,'#4f8a44',.4));for(let j=0;j<7;j++)d.b(R(36)-18,-6-R(18),2,2,E)},
  toro(d,A,B,E){d.b(-11,-6,23,6,'#7c7c86');d.b(-5,-22,11,17,'#8c8c96');d.b(-13,-26,27,5,'#a0a0a8');d.b(-9,-37,19,12,'#7c7c86');d.b(-6,-35,5,8,E);d.b(2,-35,5,8,E);d.p([[-20,-36],[-10,-48],[10,-48],[20,-36]],'#6a6a78');d.b(-20,-37,41,3,'#8c8c96');d.o(0,-51,4,4,'#a0a0a8')},
  carvalho(d,A,B,E,R){trunk(d,40,9);const f=mix(B,'#4a8a3c',.45);blob(d,-16,-46,17,14,dark(f,.12));blob(d,17,-48,17,14,dark(f,.08));blob(d,0,-62,22,17,f);for(let j=0;j<9;j++)d.b(R(56)-28,-38-R(34),3,2,E)},
  bambu(d,A,B,E,R){for(let j=0;j<6;j++){const x=-20+j*8,h=58+R(30),q=R(9)-4;for(let y=0;y<h;y+=11){d.b(x+q*y/h,-y-10,5,10,j%2?'#5fa04a':'#7cc05c');d.b(x+q*y/h-1,-y-11,7,2,'#cfe89a')}for(let k=0;k<4;k++)d.l(x+q,-h+k*9,x+q+(k%2?14:-14),-h+k*9+5,3,'#8cd068',1,0,-4)}},
  cerejeira(d,A,B,E,R){trunk(d,38,8,'#5a3440',5);d.l(3,-28,-17,-44,5,'#5a3440',3);const f='#f4a0c4';blob(d,-18,-48,16,12,dark(f,.12));blob(d,20,-50,17,13,f);blob(d,2,-62,21,16,pale(f,.25));for(let j=0;j<14;j++)d.b(R(66)-33,-36-R(40),2,2,'#ffffff');for(let j=0;j<8;j++)d.b(R(50)-25,-R(5),3,2,f)},
  nenufar(d,A,B,E,R){for(let j=0;j<5;j++){const x=-24+j*12,y=-3-j%2*7;d.o(x,y,9,4,j%2?'#4a9a5c':'#64b468');d.p([[x,y],[x+9,y-3],[x+9,y+1]],'#1f7f92')}for(const x of [-12,13]){for(let k=0;k<5;k++)d.p([[x-7+k*3,-9],[x-9+k*4.5,-20-k%2*3],[x-3+k*3,-9]],k%2?'#ffd0e8':'#f08ac0');d.o(x,-11,3,2,'#ffe07a')}},
  flor(d,A,B,E,R){for(const [x,h,r] of [[-17,24,8],[15,31,9],[0,52,14]]){d.l(x*.4,0,x,-h,3,'#4f8a40',2,x*.2);d.o(x*.7,-h*.4,6,3,'#64a04c');const f=[E,'#ffb04a','#a0a0ff'][Math.abs(x)%3];for(let k=0;k<7;k++)d.o(x+r*Math.cos(k*.9),-h+r*.8*Math.sin(k*.9),r*.55,r*.5,k%2?f:pale(f));d.o(x,-h,r*.5,r*.45,'#ffd84a')}},
  salgueiro(d,A,B,E,R){trunk(d,46,10,'#4a4030');const f=mix(B,'#6a9a54',.4);blob(d,0,-56,24,15,f);for(let j=0;j<17;j++){const x=-32+j*4,h=26+R(22);d.l(x,-56+Math.abs(j-8),x+R(5)-2,-56+Math.abs(j-8)+h,3,j%2?f:pale(f,.2),1)}},
  lampiao(d,A,B,E){d.l(0,0,0,-42,4,'#3a3440');d.l(0,-42,13,-44,3,'#3a3440');d.b(8,-41,11,14,'#3a3440');d.b(10,-39,7,10,E);d.b(12,-37,3,6,'#fff');d.p([[6,-41],[13,-48],[21,-41]],'#3a3440')},
  junco(d,A,B,E,R){for(let j=0;j<15;j++){const x=R(40)-20,h=20+R(22);d.l(x,0,x+R(9)-4,-h,2,j%2?'#6a8a4a':'#8aa85c');if(j%3===0)d.b(x-1,-h-7,4,10,'#7a4a30')}},
  colmeia(d,A,B,E){for(let j=0;j<7;j++)d.o(0,-7-j*7,22-Math.abs(j-2)*3.4,6,j%2?'#d89a30':'#eab84a');d.o(0,-18,6,7,'#4a2c1c');for(const [x,y] of [[-24,-44],[23,-34],[14,-60]])d.o(x,y,3,2,'#ffd84a'),d.b(x,y-1,1,3,'#2a2020')},
  favos(d,A,B,E){for(let r=0;r<5;r++)for(let k=0;k<4-r%2;k++){const x=-21+k*14+r%2*7,y=-8-r*11;d.p([[x-7,y-3],[x,y-7],[x+7,y-3],[x+7,y+4],[x,y+8],[x-7,y+4]],'#c8861e');d.o(x,y,4,4,(r+k)%3?'#ffcf4a':'#6a3c14')}},
  cogumelo(d,A,B,E,R){const f=[E,'#e05a4a','#7a8af0','#f0b04a'][R(4)];for(const [x,h,r] of [[-18,16,10],[17,22,11],[0,48,24]]){d.l(x,0,x+(x?0:3),-h,x?6:11,'#eadcc4',x?5:9);d.o(x+(x?0:3),-h,r,r*.5,dark('#eadcc4',.35));for(let i=0;i<r*.7;i++)d.b(x+(x?0:3)-r*Math.sqrt(1-(i/(r*.7))**2),-h-i,2*r*Math.sqrt(1-(i/(r*.7))**2),1,f);for(let k=0;k<3;k++)d.o(x-r*.4+k*r*.45,-h-r*.3-k%2*4,r*.13+1,r*.1+1,'#fff8e8')}},
  parreira(d,A,B,E,R){for(const x of [-24,24])d.l(x,0,x,-40,5,'#6a4a34');d.b(-28,-42,57,4,'#8a6244');for(let j=0;j<13;j++)d.o(-27+j*4.6,-42-R(5),5,4,j%2?'#5a8a3c':'#74a44c');for(let j=0;j<5;j++){const x=-20+j*10;for(let k=0;k<6;k++)d.o(x+(k%3-1)*(3-Math.floor(k/3)),-34+Math.floor(k/3)*5+k%2,2,2,k%2?'#8a3a9a':'#b05ac0')}},
  barril(d,A,B,E){for(const [x,y] of [[-13,0],[13,0],[0,-21]]){d.o(x,y-11,12,11,'#9a6238');d.b(x-12,y-17,25,3,'#5a5a66');d.b(x-12,y-7,25,3,'#5a5a66');d.o(x,y-11,4,4,'#6a3c24');}},
  coluna(d,A,B,E,R){const h=34+R(34);d.b(-13,-6,27,6,'#a8a294');d.b(-9,-h,19,h-6,'#c8c2b0');for(const x of [-6,-1,4])d.b(x,-h,2,h-6,'#9a9484');if(h>50){d.b(-14,-h-6,29,7,'#d8d2c0')}else d.p([[-9,-h],[-4,-h-8],[2,-h-2],[9,-h-6],[9,-h]],'#c8c2b0');d.o(-8,-4,7,3,mix(B,'#5a8a44',.5));d.o(19,-4,6,4,'#b4ae9c')},
  outono(d,A,B,E,R){trunk(d,38,8,'#4a3028');const f=['#e0742c','#d0482c','#f0a83c'][R(3)];blob(d,-15,-46,16,13,dark(f,.12));blob(d,16,-47,16,13,f);blob(d,0,-60,20,15,pale(f,.12));for(let j=0;j<11;j++)d.b(R(54)-27,-R(6),4,2,f)},
  acacia(d,A,B,E,R){d.l(0,0,-4,-40,7,'#6a4a34',5,5);d.l(-3,-30,-22,-52,4,'#6a4a34',2);d.l(-3,-32,20,-54,4,'#6a4a34',2);const f='#7c9a44';for(const [x,y,w] of [[-20,-54,20],[19,-57,22],[0,-63,25]]){d.o(x,y,w,5,dark(f,.2));d.o(x,y-3,w-3,4,f)}},
  cupim(d,A,B,E,R){for(const [x,w,h] of [[-12,9,26],[11,8,20],[0,12,42]]){d.p([[x-w,0],[x-w*.5,-h*.7],[x,-h],[x+w*.5,-h*.7],[x+w,0]],mix(B,'#a0603c',.5));for(let k=0;k<3;k++)d.o(x+(k-1)*4,-h*.3-k*5,1,2,'#3a2420')}},
  rocha(d,A,B,E,R){const f=mix(B,'#8a8a92',.5);d.p([[-25,0],[-21,-16],[-9,-24-R(9)],[8,-28],[20,-14],[26,0]],f);d.p([[-9,-24],[8,-28],[3,-10],[-5,-8]],pale(f,.2));d.o(23,-3,8,5,dark(f,.15));if(R(2))d.o(-10,-22,9,3,mix(B,E,.3))},
  menir(d,A,B,E,R){const h=48+R(20);d.p([[-12,0],[-14,-h*.6],[-7,-h],[6,-h-4],[13,-h*.65],[12,0]],'#8a9490');d.l(0,-h+12,0,-h+34,2,E);d.l(0,-h+18,-6,-h+12,2,E);d.l(0,-h+24,6,-h+18,2,E);d.o(-7,-6,10,4,mix(B,'#5a8a44',.5));d.o(4,-h,7,3,mix(B,'#5a8a44',.4))},
  arco(d,A,B,E){for(const q of [-1,1])d.b(q*21-6,-44,13,44,'#a09a90'),d.b(q*21-8,-5,17,5,'#b8b2a6');for(let k=0;k<=16;k++){const t=Math.PI*k/16;d.o(21*Math.cos(t),-44-17*Math.sin(t),7,6,k%2?'#a09a90':'#b8b2a6')}d.o(0,-61,5,5,E);d.l(-24,-40,-18,-14,3,mix(B,'#5a8a44',.5),1,-4)},
  raizes(d,A,B,E,R){for(let j=0;j<4;j++){const x=-28+j*8,h=22+R(20);for(let k=0;k<=20;k++){const t=Math.PI*k/20;d.o(x+16+17*Math.cos(t),-h*Math.sin(t),5,4,j%2?'#6a4a30':'#7c5a3a')}}d.o(-6,-31,8,4,'#6a9a3c');d.o(17,-24,7,3,E)},
  coral(d,A,B,E,R){const f=['#e8607a','#f0a04a','#a06ad0',E][R(4)];for(const x of [-13,0,13])tree(d,x,0,4,14+R(5),-1.57+x*.012,6,f);for(let j=0;j<8;j++)d.o(R(50)-25,-12-R(34),2,2,pale(f,.5))},
  concha(d,A,B,E,R){if(R(2)){for(let k=0;k<7;k++)d.l(0,-2,-24+k*8,-27+Math.abs(k-3)*4,8,k%2?'#f0a8a0':'#ffd8c8',5);d.b(-9,-5,19,5,'#e08a88')}else{for(let k=0;k<7;k++)d.o(-14+k*4.6,-9-k*1.2,13-k*1.8,10-k*1.3,k%2?'#e8c098':'#fff0d8');d.o(-16,-8,8,7,'#c07a6a')}},
  palma(d,A,B,E,R){const q=R(2)?1:-1;for(let j=0;j<16;j++)d.b(q*j*j*.075-4,-j*4-4,8,4,j%2?'#8a6040':'#a87a50');const x=q*17,y=-64;for(let k=0;k<7;k++)d.l(x,y,x+31*Math.cos(k*.9),y+13+13*Math.sin(k*.9),6,k%2?'#3f9a4c':'#66bc58',1,0,-13);for(const u of [-3,4])d.o(x+u,y+3,4,4,'#7a4a2c')},
  barco(d,A,B,E,R){d.p([[-36,-18],[35,-22],[25,0],[-24,0]],'#7a4e34');for(let j=0;j<3;j++)d.l(-32+j*3,-13+j*5,32-j*3,-16+j*5,1,'#4a2c20');d.l(-2,-18,5,-64,5,'#6a4630',3);d.p([[7,-60],[29,-34],[22,-37],[18,-26],[13,-31],[6,-24]],'#d8ccb0');d.o(14,-9,6,5,'#241a24');d.o(-27,-2,9,4,mix(B,'#5a8a64',.5))},
  ancora(d,A,B,E){d.l(3,0,-6,-46,5,'#6a7480');d.o(-7,-50,6,6,'#6a7480');d.o(-7,-50,3,3,A);d.l(-17,-38,6,-42,4,'#6a7480');d.l(-19,-12,3,0,5,'#6a7480',4,-4,5);d.l(3,0,21,-18,5,'#6a7480',4,6,5);d.p([[-25,-12],[-18,-22],[-13,-10]],'#6a7480');d.p([[15,-17],[23,-28],[27,-15]],'#6a7480');for(let j=0;j<5;j++)d.o(-3+j*7,-51+j*3+j*j,3,2,'#8a949c')},
  mastro(d,A,B,E){d.l(0,0,5,-82,7,'#6a4630',4);d.l(-23,-60,29,-66,4,'#6a4630');d.p([[-20,-58],[26,-63],[21,-27],[13,-34],[6,-22],[-3,-33],[-16,-26]],'#c8bca0');d.o(3,-46,7,6,'#3a3440');d.l(-26,0,3,-78,1,'#a0907a')},
  sal(d,A,B,E,R){for(const [x,h] of [[-17,18],[15,24],[0,37]])d.p([[x-h*.62,0],[x,-h],[x+h*.62,0]],'#f2f6fa'),d.p([[x,-h],[x+h*.62,0],[x+3,0]],'#c0ccda');for(let j=0;j<6;j++)d.b(R(50)-25,-R(6),4,3,'#ffffff')},
  espelho(d,A,B,E,R){const s=R(2)?1:-1;d.p([[-17,0],[-20*s,-52],[s*6,-65],[19,-48],[16,0]],'#a88a4a');d.p([[-13,-4],[-15*s,-49],[s*5,-59],[14,-46],[12,-4]],'#bfe4f2');d.p([[-9,-14],[7,-50],[12,-47],[-3,-10]],'#ffffff');d.l(3,-58,-5,-30,1,'#6a90a4',1);d.l(-5,-30,9,-14,1,'#6a90a4')},
  tenda(d,A,B,E,R){const f=['#c04a3a','#3a7aa0','#c08a2c'][R(3)];d.p([[-30,0],[0,-43],[30,0]],f);d.p([[0,-43],[30,0],[14,0]],dark(f,.2));for(const k of [-1,1])d.p([[k*17,0],[0,-43],[k*9,0]],'#f4e4c0');d.p([[-6,0],[0,-24],[6,0]],'#2a1c28');d.l(0,-41,0,-54,2,'#6a4630');d.p([[1,-54],[13,-50],[1,-46]],E)},
  perola(d,A,B,E){d.o(0,-7,26,8,'#b08ac0');for(let k=0;k<7;k++)d.l(0,-9,-25+k*8.3,-33+Math.abs(k-3)*4,9,k%2?'#c8a0d4':'#e4c8ec',6);d.o(0,-15,11,11,'#fdf4ff');d.o(-3,-18,4,4,'#ffffff');d.b(-24,-7,49,5,'#8a68a0')},
  cristal(d,A,B,E,R){const f=mix(E,B,.25);gem(d,-15,0,6,25+R(9),f);gem(d,14,0,7,31+R(9),dark(f,.12));gem(d,0,0,9,50+R(14),f)},
  parraios(d,A,B,E){d.p([[-14,0],[-5,-20],[5,-20],[14,0]],'#5a6070');d.l(0,-18,0,-76,4,'#8a94a4',2);for(let j=0;j<4;j++)d.o(0,-30-j*9,8-j,2,'#c08a4a');d.o(0,-78,5,5,E);d.l(0,-78,13,-66,2,'#fff');d.l(13,-66,7,-61,2,E);d.l(7,-61,18,-47,2,'#fff')},
  mesa(d,A,B,E,R){const f=mix(B,'#b8583a',.5);d.p([[-33,0],[-27,-29],[-21,-32],[-19,-56],[20,-58],[23,-34],[29,-28],[34,0]],f);for(let j=0;j<6;j++)d.b(-31+j*2,-7-j*9,62-j*4,3,j%2?dark(f,.24):pale(f,.2))},
  cacto(d,A,B,E,R){const f='#4c8a50';d.l(0,0,0,-52,12,f,11);d.l(-1,-20,-18,-24,8,f,8,0,4);d.l(-18,-24,-18,-41,8,f,7);d.l(0,-28,17,-31,8,f,8,0,4);d.l(17,-31,17,-50,8,f,7);for(const [x,y] of [[-3,-10],[2,-22],[-3,-36],[-18,-33],[17,-41]])d.b(x,y,1,4,'#e8f0c0');for(const [x,y] of [[0,-58],[-18,-45],[17,-54]])d.o(x,y,4,3,E)},
  caveira(d,A,B,E){d.o(0,-23,24,20,'#eadfc4');d.b(-13,-10,27,10,'#eadfc4');for(const q of [-1,1])d.o(q*10,-21,7,7,'#2a2028'),d.o(q*10,-21,2,2,E),d.l(q*20,-32,q*34,-48,7,'#cfc0a0',2,q*5,6);d.p([[-3,-11],[0,-17],[3,-11]],'#2a2028');for(let j=0;j<5;j++)d.b(-10+j*5,-6,1,6,'#6a5c50')},
  obelisco(d,A,B,E){d.b(-15,-7,31,7,'#9a8c74');d.p([[-11,-7],[-7,-68],[0,-80],[7,-68],[11,-7]],'#c4b494');d.p([[-7,-68],[0,-80],[7,-68]],E);for(let j=0;j<5;j++)d.b(-3+j%2*2,-60+j*10,4,5,'#5a4a4a')},
  totem(d,A,B,E){const c=['#c04a3a','#e0a03a','#3a8a8a'];for(let j=0;j<3;j++){const y=-j*22;d.b(-11,y-21,23,21,c[j]);for(const q of [-1,1])d.o(q*5,y-13,3,3,'#fff4dc'),d.b(q*5-1,y-14,2,3,'#1a1424');d.b(-6,y-6,13,3,'#fff4dc')}for(const q of [-1,1])d.p([[q*11,-58],[q*32,-70],[q*28,-54],[q*11,-46]],c[1]);d.p([[-8,-66],[0,-80],[8,-66]],E)},
  estatua(d,A,B,E){d.b(-17,-10,35,10,'#8a8478');d.p([[-13,-10],[-9,-44],[9,-44],[13,-10]],'#c0b8a4');d.o(0,-52,9,9,'#c0b8a4');d.p([[-13,-52],[0,-68],[13,-52],[11,-41],[-11,-41]],'#a89c80');d.o(0,-51,7,7,'#d0c8b4');d.l(-13,-36,-3,-24,5,'#a89c80');d.l(13,-36,3,-24,5,'#a89c80');d.b(-1,-32,3,20,E);for(const q of [-1,1])d.b(q*3-1,-52,2,2,E)},
  sarcofago(d,A,B,E){d.p([[-29,0],[-29,-15],[24,-25],[31,-18],[31,-4]],'#b08a3a');d.p([[-29,-15],[24,-25],[30,-32],[-22,-24]],'#e8c45a');for(let j=0;j<5;j++)d.l(-19+j*10,-17-j*2,-14+j*10,-25-j*1.6,2,j%2?'#3a7a9a':'#c04a3a');d.o(-20,-21,4,3,'#ffe8a0')},
  tronco(d,A,B,E,R){const h=30+R(30);d.p([[-12,0],[-9,-h],[-3,-h-8],[2,-h+2],[7,-h-5],[10,-h],[13,0]],'#8a8074');for(let j=0;j<4;j++)d.l(-7+j*5,-3,-6+j*4,-h+6,1,'#5c544c',1,2);d.l(8,-h*.6,23,-h*.85,5,'#8a8074',3);d.o(0,-h*.5,3,4,'#3a3430');d.b(-9,-12,4,3,E)},
  pinheiro(d,A,B,E,R){d.l(0,0,0,-16,7,'#4a3428');const f=mix(B,'#2f6a54',.5),n=['neve','gelo'].includes(this.ground);for(let j=0;j<4;j++){const y=-12-j*15,w=24-j*5;d.p([[-w,y],[0,y-25],[w,y]],j%2?f:dark(f,.12));if(n){d.p([[-w*.55,y-11],[0,y-25],[w*.55,y-11],[w*.2,y-15],[-w*.2,y-9]],'#f2faff')}}},
  cabana(d,A,B,E){d.b(-24,-24,49,24,'#7a5238');for(let j=0;j<4;j++)d.b(-26,-6-j*6,53,2,'#4a3024');d.p([[-32,-22],[0,-49],[32,-22]],'#5a6a7a');d.p([[-32,-24],[0,-51],[32,-24],[26,-24],[0,-44],[-26,-24]],'#f2faff');d.b(-6,-15,12,15,'#3a2420');d.b(12,-17,8,8,'#ffd070');d.b(14,-52,7,13,'#6a5a5a')},
  picogelo(d,A,B,E,R){for(const [x,w,h] of [[-20,9,28],[19,10,36],[-3,14,58+R(14)]]){d.p([[x-w,0],[x-w*.4,-h*.6],[x,-h],[x+w*.5,-h*.5],[x+w,0]],'#8cc8ea');d.p([[x-w,0],[x-w*.4,-h*.6],[x,-h],[x-1,0]],'#dcf6ff')}},
  bandeira(d,A,B,E,R){d.l(0,0,0,-64,3,'#6a4630');const f=['#c03a3a','#3a5aa0','#c08a2c'][R(3)];d.p([[2,-63],[29,-58],[23,-47],[30,-37],[2,-39]],f);d.o(12,-50,4,4,'#fff0c0');d.o(0,-66,3,3,E);d.o(0,-2,8,3,'#8a8478')},
  vulcao(d,A,B,E){d.p([[-36,0],[-13,-44],[-5,-40],[4,-46],[13,-42],[37,0]],'#4a2e34');d.p([[-13,-44],[-5,-40],[4,-46],[13,-42],[8,-35],[-7,-34]],'#ff6a26');for(const p of [[-5,-36,-13,-6],[5,-38,9,-15]])d.l(...p,5,'#ff8a2c',2,3);flame(d,0,-42,9)},
  braseiro(d,A,B,E){for(const q of [-1,1])d.l(q*5,-19,q*11,0,3,'#3a3440');d.p([[-15,-28],[15,-28],[9,-17],[-9,-17]],'#5a4a50');d.b(-17,-30,35,3,'#8a6a50');flame(d,0,-29,12,1)},
  geiser(d,A,B,E,R){const f=mix(B,'#a09a90',.5);for(let j=0;j<4;j++)d.o(0,-3-j*4,27-j*5,6,j%2?f:pale(f,.25));d.o(0,-16,9,3,'#1f6a7a');for(let j=0;j<11;j++)d.o(Math.sin(j)*(2+j*.8),-20-j*4.6,4+j*.7,4,j%2?'#ffffffcc':'#c8f4ffbb')},
  obsidiana(d,A,B,E,R){const f='#2a2040';gem(d,-16,0,8,30+R(12),f);gem(d,15,0,8,38+R(12),f);gem(d,-1,0,10,58+R(14),'#3a2c58');d.l(2,-6,5,-36,1,E)},
  queimada(d,A,B,E,R){tree(d,0,0,5,18+R(7),-1.57+(R(5)-2)*.07,10,'#2a2224');for(let j=0;j<7;j++)d.b(R(12)-6,-6-R(34),3,3,j%2?'#ff7a2c':'#ffc04a');for(let j=0;j<5;j++)d.b(R(36)-18,-R(4),4,2,'#ff7a2c')},
  lapide(d,A,B,E,R){const c=R(2);if(c){d.b(-5,-44,11,44,'#8a8894');d.b(-16,-34,33,10,'#8a8894')}else{d.b(-14,-26,29,26,'#8a8894');d.o(0,-26,14,12,'#8a8894');d.b(-7,-26,15,2,'#4a4858');d.b(-7,-20,15,2,'#4a4858')}d.o(0,-2,20,4,'#5a4a44');for(let j=0;j<4;j++)d.b(-15+j*10,-6-j%2*3,2,5,'#6a8a54');d.b(11,-7,3,3,E)},
  sucata(d,A,B,E,R){for(const [x,y,w,h,f] of [[-26,-15,27,15,'#7a5a44'],[-2,-19,28,19,'#5a6470'],[-15,-31,26,14,'#a8724a'],[4,-38,14,18,'#6a7480']])d.b(x,y,w,h,f),d.b(x+3,y+3,3,3,E);d.o(17,-9,9,9,'#8a8a94');d.o(17,-9,4,4,'#3a3440');d.l(-12,-29,-25,-52,4,'#8a949c');d.l(10,-36,21,-54,3,'#c08a4a')},
  engrenagem(d,A,B,E,R){const y=-27,f=R(2)?'#b8863c':'#7a8490';for(let k=0;k<10;k++)d.b(26*Math.cos(k*.628)-5,y+26*Math.sin(k*.628)-5,10,10,f);d.o(0,y,23,23,f);d.o(0,y,14,14,dark(f,.25));for(let k=0;k<3;k++)d.l(-13*Math.cos(k*1.05),y-13*Math.sin(k*1.05),13*Math.cos(k*1.05),y+13*Math.sin(k*1.05),4,f);d.o(0,y,5,5,E)},
  chamine(d,A,B,E){d.p([[-13,0],[-9,-60],[9,-60],[13,0]],'#8a4a3a');for(let j=0;j<7;j++)d.b(-12+j*.5,-7-j*8,25-j,1,'#5a2c28');d.b(-12,-65,25,6,'#4a4450');for(let j=0;j<5;j++)d.o(Math.sin(j*2)*5+j*3,-71-j*5,5+j,4,'#6a6470cc');d.b(-4,-12,9,12,'#ff8a3c')},
  lumen(d,A,B,E,R){for(let j=0;j<6;j++){const x=-22+j*9,h=20+R(34);d.l(0,0,x,-h,3,'#2c6a7a',2,x*.3);d.o(x,-h,6,7,E);d.o(x,-h,3,4,'#ffffff');d.o(x*.5,-h*.5,4,2,'#3a8a8a')}},
  teia(d,A,B,E){for(const q of [-1,1])d.l(q*30,0,q*22,-66,5,'#4a3c44',3,q*7);for(let k=0;k<7;k++)d.l(0,-36,25*Math.cos(k*.9),-36+27*Math.sin(k*.9),1,'#ffffff');for(const r of [9,17,24])for(let k=0;k<7;k++)d.l(r*Math.cos(k*.9),-36+r*Math.sin(k*.9),r*Math.cos(k*.9+.9),-36+r*Math.sin(k*.9+.9),1,'#e8e4f4');d.o(4,-34,4,4,'#c94a6a')},
  casulo(d,A,B,E,R){for(const [x,h] of [[-14,24],[13,30],[0,40]]){d.o(x,-h*.5,h*.32,h*.5,'#e4dcec');for(let j=0;j<4;j++)d.l(x-h*.3,-h*.8+j*h*.2,x+h*.3,-h*.7+j*h*.2,1,'#b4a8c4')}d.o(0,-20,3,5,E)},
  ametista(d,A,B,E,R){d.o(0,-7,31,9,'#5a5262');for(const [x,h] of [[-22,17],[-12,30],[20,23],[10,38],[-1,51+R(10)]])gem(d,x,-5,6,h,x%2?'#a860e8':'#8a4ad0')},
  olho(d,A,B,E,R){d.l(0,0,4,-34,9,'#7a3a5a',7,8);const y=-46;d.o(3,y,17,15,'#8a4a6a');d.o(3,y,13,11,'#fff4ec');const x=R(9)-4;d.o(3+x,y,6,7,E);d.o(3+x,y,2,5,'#1a1424');for(let k=0;k<5;k++)d.l(-9+k*6,y-13,-13+k*8,y-22,2,'#7a3a5a',1);for(const q of [-1,1])d.l(0,-2,q*15,0,5,'#7a3a5a',2)},
  espinho(d,A,B,E,R){for(let j=0;j<6;j++){const x=-25+j*10,h=24+R(36);d.l(x*.5,0,x,-h,8,'#5a2c4a',1,x*.4)}for(let j=0;j<5;j++)d.b(R(36)-18,-5-R(24),2,2,E)},
  bolhapiche(d,A,B,E,R){d.o(0,-5,31,8,'#1a1618');for(const [x,r] of [[-14,8],[12,10],[0,5]])d.o(x,-7-r*.5,r,r,'#2c2628'),d.o(x-r*.3,-9-r*.8,2,2,E);d.l(20,-5,27,-23,4,'#e8dcc0');d.o(28,-24,3,3,'#e8dcc0')},
  costela(d,A,B,E,R){for(let j=0;j<4;j++){const x=-28+j*18,h=54-Math.abs(j-1.5)*9;for(const q of [-1,1])d.l(x+q*3,0,x+4+q*2,-h,6,q<0?'#cbbd9c':'#efe4c8',2,q*15)}d.l(-32,-3,33,-3,7,'#d8caa8')},
  ovo(d,A,B,E,R){for(const [x,r] of [[-15,10],[14,11],[0,15]]){d.o(x,-r*1.2,r,r*1.3,x?mix(B,'#fff0d8',.5):'#fff0d8');for(let k=0;k<4;k++)d.o(x-r*.5+k*r*.35,-r*.7-k%2*r,2,2,E)}for(let j=0;j<10;j++)d.l(-28+j*6,-2,-23+j*6,-7,3,'#8a6240',2)},
  livros(d,A,B,E,R){const c=['#b03a3a','#3a6a9a','#4a8a5a','#c08a3a','#7a4a9a'];let y=0;for(let j=0;j<6;j++){const w=30-R(9),x=-w/2+R(9)-4,h=8+R(3);y-=h;d.b(x,y,w,h,c[(j+R(5))%5]);d.b(x+w-5,y+2,5,h-4,'#fff4dc');d.b(x+5,y,3,h,E)}d.p([[-14,y-1],[0,y-6],[14,y-1],[14,y-11],[0,y-15],[-14,y-11]],'#fff4dc');d.l(0,y-6,0,y-15,1,'#a08a6a')},
  vela(d,A,B,E,R){for(const [x,h] of [[-12,17],[12,22],[0,34]]){d.b(x-5,-h,11,h,'#f4e8cc');d.l(x-4,-h,x-5,-h+10,3,'#fff8e8',2);d.p([[x-3,-h-1],[x,-h-13],[x+3,-h-1]],'#ffb03a');d.b(x-1,-h-7,2,5,'#fff')}d.o(0,-1,21,3,'#d8c8a8')},
  relogio(d,A,B,E,R){d.b(-13,-68,27,68,'#7a4a2c');d.b(-9,-32,19,28,'#3a2420');d.l(0,-32,R(9)-4,-14,2,E);d.o(0,-11,4,4,E);d.o(0,-52,11,11,'#fff4dc');d.l(0,-52,0,-60,2,'#2a2030');d.l(0,-52,6,-49,2,'#2a2030');d.p([[-18,-67],[0,-83],[18,-67]],'#9a6238');d.o(0,-85,3,3,E)},
  peao(d,A,B,E,R){const f=R(2)?'#efe6d0':'#3a3844';d.b(-15,-7,31,7,f);d.p([[-12,-7],[-5,-32],[5,-32],[12,-7]],f);d.b(-9,-35,19,4,f);d.o(0,-43,9,9,f);d.b(-12,-9,25,2,E)},
  torre(d,A,B,E,R){const f=R(2)?'#efe6d0':'#3a3844';d.b(-19,-8,39,8,f);d.p([[-15,-8],[-11,-50],[11,-50],[15,-8]],f);for(const x of [-16,-3,10])d.b(x,-64,7,15,f);d.b(-16,-55,33,7,f);d.b(-3,-32,7,12,'#1a1424');d.b(-15,-12,31,2,E)},
  harpa(d,A,B,E){d.l(-14,0,-18,-62,7,'#c89a3c',5,-5);d.l(-18,-62,22,-46,6,'#e0b850',5,0,-11);d.l(22,-46,-10,0,6,'#c89a3c',6,5);for(let j=0;j<7;j++)d.l(-13+j*5,-60+j*2,-9+j*2,-3-j*3,1,'#fff4dc');d.o(-18,-65,5,5,E)},
  sino(d,A,B,E){for(const q of [-1,1])d.l(q*22,0,q*16,-60,5,'#6a4630');d.b(-22,-64,45,5,'#8a6244');d.p([[-6,-56],[6,-56],[11,-34],[17,-25],[-17,-25],[-11,-34]],'#d0a040');d.b(-18,-26,37,4,'#e8c060');d.o(0,-20,4,4,'#8a6a2c');d.b(-7,-46,4,14,'#fff0b0')},
  tubos(d,A,B,E){for(let j=0;j<7;j++){const h=[30,42,54,66,54,42,30][j];d.b(-28+j*8,-h,7,h,j%2?'#c0a050':'#e0c470');d.b(-27+j*8,-14,5,5,'#2a2030');d.o(-25+j*8,-h,3,2,'#2a2030')}d.b(-31,-5,63,5,'#6a4630');d.b(-31,-22,63,3,'#6a4630')},
  bloco(d,A,B,E,R){const c=['#e0483a','#3a8ad0','#f0c03a','#4ab05a'];for(const [x,y,k] of [[-25,0,0],[1,0,1],[-12,-24,2]]){const f=c[(k+R(4))%4];d.b(x,y-24,24,24,f);d.b(x+3,y-21,18,18,pale(f,.3));d.b(x+8,y-17,3,11,dark(f));d.b(x+13,y-17,3,11,dark(f));d.b(x+8,y-13,8,3,dark(f))}},
  pirulito(d,A,B,E,R){for(const [x,h,r] of [[-15,30,10],[13,46,15]]){d.l(x,0,x,-h,4,'#fff8ee');const f=['#ff5a8a','#5ac0f0','#a06ae0'][R(3)];d.o(x,-h-r*.6,r,r,f);for(let k=0;k<40;k++){const t=k*.32,q=k/40*r;d.b(x+q*Math.cos(t)-1,-h-r*.6+q*Math.sin(t)-1,3,3,'#fff4f8')}}},
  bolo(d,A,B,E){d.o(0,-5,30,7,'#f4d0dc');for(const [y,w,f] of [[-6,27,'#c0784a'],[-24,20,'#e8b070'],[-40,13,'#c0784a']]){d.b(-w,y-16,w*2,16,f);d.b(-w,y-18,w*2,6,'#fff4f0');for(let k=0;k<w/3;k++)d.b(-w+k*6,y-13,3,3+k%3*3,'#fff4f0')}d.o(0,-61,5,5,'#e03a4a');d.l(1,-64,5,-70,1,'#4a8a3a')},
  bengala(d,A,B,E,R){const q=R(2)?1:-1;for(let j=0;j<11;j++)d.b(-4,-j*5-5,9,5,j%2?'#e8404a':'#fff8f4');for(let k=0;k<=12;k++){const t=Math.PI*k/12;d.o(q*11-q*11*Math.cos(t),-56-11*Math.sin(t),5,5,k%2?'#e8404a':'#fff8f4')}d.b(q*22-4,-56,9,9,'#e8404a')},
  espada(d,A,B,E,R){const q=(R(5)-2)*3;d.l(0,0,q,-42,9,'#c8d0dc',9);d.l(1,-2,q,-40,2,'#fff');d.l(q-15,-43,q+15,-45,5,'#a8803c');d.l(q,-45,q+q*.3,-62,5,'#6a3a34');d.o(q+q*.3,-64,4,4,E);d.o(0,-1,15,4,'#5a4a3c')},
  vitral(d,A,B,E){d.b(-25,-60,51,60,'#6a6a78');d.o(0,-60,25,20,'#6a6a78');d.b(-17,-58,35,50,'#2a2438');d.o(0,-58,17,14,'#2a2438');const c=['#e04a4a','#4a8ae0','#f0c04a','#5ac07a','#a05ae0'];for(let r=0;r<6;r++)for(let k=0;k<4;k++)d.b(-15+k*8,-56+r*8,7,7,c[(r*2+k*3)%5]);d.o(0,-61,8,8,'#ffe08a');d.b(-1,-68,2,60,'#3a3448')},
  assombrada(d,A,B,E,R){trunk(d,42,13,'#3a322c',3);tree(d,2,-40,4,17,-1.9,8,'#3a322c');tree(d,4,-38,4,17,-1.1,8,'#3a322c');for(const q of [-1,1])d.p([[q*3,-24],[q*9,-30],[q*9,-21]],'#0e0a14'),d.b(q*6,-26,2,2,E);d.p([[-7,-15],[8,-15],[3,-7],[-3,-9]],'#0e0a14')},
  pincel(d,A,B,E,R){d.l(-3,0,7,-52,6,'#8a4a34',7);d.b(3,-55,9,6,'#d0a040');d.p([[2,-55],[13,-55],[13,-66],[5,-82],[1,-67]],'#1a1c28');d.o(-5,-3,19,5,'#1a1c28');for(let j=0;j<5;j++)d.o(R(48)-24,-R(7),3,2,'#1a1c28')},
  cratera(d,A,B,E){d.o(0,-7,33,11,'#a0a0b4');d.o(0,-9,25,7,'#3a3a50');for(let j=0;j<6;j++)d.o(-28+j*11,-7-j%2*6,4,3,'#c0c0d0');d.o(3,-10,4,3,E)},
  ilha(d,A,B,E,R){const y=-32;d.p([[-29,y],[29,y],[18,y+12],[7,y+27],[-3,y+31],[-15,y+15]],'#7a5c4a');d.o(0,y,30,7,'#6ab04c');d.o(0,y-2,26,5,'#8cd064');d.l(4,y,4,y-19,4,'#6a4630');blob(d,4,y-25,13,10,'#5aa84c');d.l(-19,y+2,-21,y+20,2,'#8ae0f0',1);d.b(-16,y-7,3,5,E)},
  runa(d,A,B,E,R){const f='#4a4678',h=44+R(12);d.p([[-13,-6],[-15,-h],[-3,-h-9],[14,-h+3],[12,-8],[0,0]],f);const k=R(3);d.l(0,-h+4,0,-14,3,E);if(k!==1)d.l(0,-h+10,8,-h+18,3,E);if(k)d.l(0,-h+20,-8,-h+12,3,E);d.l(0,-22,k?7:-7,-30,3,E);d.o(0,2,13,3,E+'99')},
  estrela(d,A,B,E,R){const y=-32;d.p(Array.from({length:10},(_,k)=>{const r=k%2?11:25,t=k*.628-1.57;return [r*Math.cos(t),y+r*Math.sin(t)]}),'#ffe07a');d.o(-3,y-3,6,6,'#fff8d0');d.p([[-10,-9],[0,-20],[10,-9],[5,0],[-5,0]],'#5a5a90')},
  dragao(d,A,B,E){d.b(-21,-9,43,9,'#7a4a3a');d.l(6,-9,-3,-44,16,'#b84838',11,9);d.o(-7,-49,11,9,'#b84838');d.p([[-13,-52],[-30,-46],[-13,-42]],'#b84838');for(const q of [0,1])d.l(-3+q*4,-55,8+q*5,-68,3,E,1);d.o(-10,-51,2,2,E);d.p([[5,-32],[29,-52],[23,-27]],'#e0a03a');flame(d,-33,-41,6)},
  arvoremae(d,A,B,E,R){d.l(0,0,0,-46,19,'#9a6a34',13);for(const q of [-1,1])d.l(q*4,-4,q*29,0,8,'#9a6a34',3,0,-7),d.l(0,-40,q*23,-60,8,'#9a6a34',4);const f='#e0b040';blob(d,-20,-64,17,13,dark(f,.12));blob(d,20,-65,17,13,f);blob(d,0,-79,21,15,pale(f,.2));d.o(0,-22,5,7,'#fff0a0')}
 }
 const propCache=new Map()
 function prop(z,name,k){
  const n=k%3,key=z.i+name+n
  if(!propCache.has(key)){
   // Regiões visitadas há muito tempo saem do cache.
   if(propCache.size>240)propCache.delete(propCache.keys().next().value)
   const d=brush(104,112,8);d.ground=z.ground
   props[name].call(d,d,z.base,z.light,z.accent,random(z.i*131+n*977+name.length))
   propCache.set(key,finish(d,2))
  }
  return propCache.get(key)
 }

 // ---- Casas das vilas. Cada material tem parede, telhado e silhueta próprios.
 const door=(d,x=0,h=18)=>{d.b(x-6,-h,13,h,'#4a2c24');d.o(x,-h,6,5,'#4a2c24');d.b(x+3,-h*.5,2,2,'#ffd86a')}
 const pane=(d,x,y,w=9,h=9)=>{d.b(x-1,y-1,w+2,h+2,'#3a2430');d.b(x,y,w,h,'#ffd070');d.b(x+(w>>1),y,1,h,'#3a2430');d.b(x,y+(h>>1),w,1,'#3a2430')}
 const homes={
  palha(d){d.b(-28,-30,57,30,'#e4cfa0');for(const x of [-28,-10,8,25])d.b(x,-30,4,30,'#7a5236');d.p([[-39,-26],[-19,-61],[19,-61],[39,-26]],'#d8a848');for(let j=0;j<6;j++)d.l(-36+j*3,-28-j*6,36-j*3,-28-j*6,2,'#a87a30');for(let j=0;j<9;j++)d.l(-36+j*9,-27,-38+j*9.5,-20,3,'#e8c060',1);door(d);pane(d,13,-23);pane(d,-23,-23)},
  bambu(d){d.b(-29,-28,59,28,'#f0e8d0');for(let j=0;j<8;j++)d.b(-29+j*8,-28,3,28,'#7aa050');d.p([[-42,-25],[-30,-33],[-13,-54],[13,-54],[30,-33],[42,-25],[42,-31],[33,-38],[17,-60],[-17,-60],[-33,-38],[-42,-31]],'#4a5a4a');d.p([[-33,-28],[-14,-56],[14,-56],[33,-28]],'#5c7058');d.p([[-20,-55],[-11,-70],[11,-70],[20,-55]],'#4a5a4a');d.b(-9,-20,19,20,'#c04a3a');d.b(0,-20,1,20,'#6a2420');for(const q of [-1,1])d.o(q*24,-20,4,6,'#ff7a4a')},
  palafita(d){for(const x of [-25,-9,8,23])d.l(x,0,x,-17,4,'#6a4a34');d.b(-31,-19,63,4,'#a87a50');d.b(-24,-41,49,22,'#b8906a');for(let j=0;j<3;j++)d.b(-24,-36+j*7,49,1,'#7a5236');d.p([[-34,-38],[0,-66],[34,-38]],'#4a8a7a');for(let j=0;j<4;j++)d.l(-28+j*7,-42-j*5,28-j*7,-42-j*5,2,'#2f6a60');d.b(-6,-34,12,15,'#4a2c24');pane(d,12,-35,8,8);d.l(-19,-16,-31,0,2,'#6a4a34')},
  tenda(d){d.p([[-37,0],[-29,-30],[0,-58],[29,-30],[37,0]],'#c8503c');for(let k=-2;k<=2;k++)d.p([[k*15-4,0],[k*11-3,-30],[0,-58],[k*11+4,-30],[k*15+5,0]],k%2?'#f4e4c0':'#c8503c');d.b(-31,-32,63,4,'#e0a83c');for(let j=0;j<8;j++)d.p([[-30+j*8,-28],[-26+j*8,-21],[-22+j*8,-28]],'#e0a83c');d.p([[-9,0],[0,-26],[9,0]],'#2c1c28');d.l(0,-57,0,-72,3,'#7a5236');d.p([[1,-72],[17,-67],[1,-62]],'#3a8a9a')},
  concha(d){for(let k=0;k<8;k++)d.o(-7+k*3,-20-k*6,29-k*3.4,19-k*2,k%2?'#f0b8a8':'#ffe0d0');door(d,-9);pane(d,9,-24,8,8);d.o(15,-70,3,3,'#fff');for(let j=0;j<5;j++)d.o(-30+j*4,-3,4,3,'#ffe8c0')},
  tronco(d){d.b(-31,-30,63,30,'#8a5c3c');for(let j=0;j<5;j++)d.b(-33,-4-j*6,67,2,'#5a3826'),d.o(-32,-3-j*6,3,3,'#c08a5a'),d.o(32,-3-j*6,3,3,'#c08a5a');d.p([[-40,-27],[0,-64],[40,-27]],'#4a5a6a');d.p([[-40,-29],[0,-67],[40,-29],[32,-29],[14,-45],[0,-56],[-15,-43],[-31,-29]],'#f4faff');door(d);pane(d,14,-24);d.b(18,-68,9,20,'#7a7480');for(let j=0;j<4;j++)d.o(23+j*2,-73-j*5,4+j,3,'#ffffffaa')},
  pedra(d){d.b(-28,-37,57,37,'#8a8a94');for(let r=0;r<5;r++)for(let k=0;k<5;k++)d.b(-27+k*12+r%2*5-2,-35+r*7,10,6,(r+k)%3?'#9c9ca6':'#7a7a86');d.p([[-36,-34],[-22,-55],[22,-55],[36,-34]],'#6a4a3a');d.p([[-31,-42],[-22,-56],[22,-56],[31,-42]],'#f4faff');door(d);pane(d,14,-28,8,10);d.l(-22,-54,-22,-81,2,'#7a5236');for(let j=0;j<4;j++)d.p([[-22+j*13,-79+j*2],[-14+j*13,-77+j*2],[-19+j*13,-69+j*2]],['#d04a3a','#f0c04a','#3a8ac0','#5ab06a'][j]);d.l(-22,-79,32,-72,1,'#d8ccb0')},
  sucata(d){d.b(-29,-34,58,34,'#7a6a60');for(const [x,y,w,h,f] of [[-29,-34,22,17,'#a8724a'],[-6,-28,20,14,'#5a6a78'],[14,-34,15,34,'#8a5a40'],[-27,-15,16,15,'#6a7480']])d.b(x,y,w,h,f),d.b(x+2,y+2,2,2,'#e8dcc0'),d.b(x+w-4,y+2,2,2,'#e8dcc0');d.p([[-36,-32],[-31,-43],[33,-52],[37,-38]],'#8a949c');for(let j=0;j<8;j++)d.l(-30+j*8,-34,-28+j*8,-44-j,1,'#5a646c');door(d,1,17);d.b(-24,-70,11,30,'#5a5460');d.b(-27,-72,17,5,'#a8724a');d.o(23,-60,9,9,'#c08a3a');d.o(23,-60,4,4,'#3a3440');pane(d,-22,-29,9,8)},
  cogumelo(d){d.p([[-19,-34],[19,-34],[25,0],[-25,0]],'#f0e2c8');d.o(0,-34,41,9,'#c8a890');for(let i=0;i<29;i++){const w=41*Math.sqrt(1-(i/30)**2);d.b(-w,-35-i,2*w,1,'#d0483c')}for(const [x,y,r] of [[-22,-44,6],[0,-54,7],[23,-45,5],[-8,-41,3]])d.o(x,y,r,r*.7,'#fff4e4');door(d,0,20);pane(d,11,-25,8,8);d.b(13,-73,6,14,'#8a6a5a')},
  livro(d){d.p([[-33,0],[-33,-36],[0,-29],[0,0]],'#f4e8cc');d.p([[0,0],[0,-29],[33,-36],[33,0]],'#e4d4b0');for(let j=0;j<5;j++)d.l(-29,-29+j*6,-13,-26+j*6,1,'#a89070'),d.l(29,-29+j*6,15,-26+j*6,1,'#a89070');d.p([[-41,-31],[0,-66],[41,-31],[34,-31],[0,-57],[-34,-31]],'#7a3040');d.p([[-36,-33],[0,-63],[36,-33],[0,-27]],'#a04454');d.l(0,-62,0,-29,3,'#e0b050');door(d);pane(d,17,-22,8,8);d.p([[-5,-60],[5,-60],[5,-43],[0,-48],[-5,-43]],'#3a7aa0')},
  doce(d){d.b(-29,-31,59,31,'#c88850');d.p([[-37,-28],[0,-61],[37,-28]],'#8a4a30');d.p([[-37,-29],[0,-64],[37,-29],[30,-23],[22,-31],[13,-22],[4,-31],[-6,-21],[-14,-31],[-24,-23]],'#fff4f4');for(let j=0;j<9;j++)d.o(-22+j*6,-36-(4-Math.abs(j-4))*5,2,2,['#ff5a7a','#5ac0f0','#ffd84a','#7ad06a'][j%4]);d.b(-7,-19,15,19,'#7a3a24');for(let j=0;j<6;j++)for(const q of [-1,1])d.b(q*28-3,-5-j*5,6,4,j%2?'#e8404a':'#fff');pane(d,12,-22);d.o(-17,-15,5,5,'#ff8ab0');d.b(15,-67,8,17,'#e8404a')},
  balao(d){d.b(-19,-21,39,21,'#a8704a');for(let j=0;j<5;j++)d.b(-19+j*8,-21,2,21,'#7a4a34');d.b(-22,-23,45,4,'#d0a060');for(const q of [-1,1])d.l(q*17,-22,q*20,-43,1,'#e8dcc0');d.o(0,-66,33,29,'#e05a4a');for(const k of [-1,0,1])d.o(k*18,-66,k?6:7,k?24:29,'#fff0d0');d.b(-15,-41,31,4,'#d0a060');door(d,0,15);d.o(0,-95,3,3,'#ffd84a')}
 }
 const homeCache=new Map()
 function home(kind){
  if(!homeCache.has(kind)){const d=brush(100,112,8);homes[kind](d);homeCache.set(kind,finish(d,2))}
  return homeCache.get(kind)
 }

 // ---- Povos. Mesmo tamanho dos heróis, mas roupa e silhueta dizem de onde vêm.
 const folk={
  campones(d,k){robe(d,['#7a8a4a','#a05a3c','#5a7a9a'][k],'#e8d8a8');face(d,'#e0a878');d.o(0,-27,12,3,'#e0b850');d.o(0,-30,6,4,'#e0b850');if(k)d.l(11,-24,11,0,2,'#8a5c3c'),[-3,0,3].forEach(x=>d.l(11+x,-31,11+x,-24,1,'#c8ccd4'));else d.o(9,-9,5,4,'#c08a4a'),d.o(9,-12,3,3,'#e04a3a')},
  monge(d,k){robe(d,['#c8703a','#4a7a5a','#8a5a9a'][k],'#f0e0b0');face(d,'#d8a070');d.p([[-15,-25],[0,-36],[15,-25]],'#c8a860');if(!k)for(let j=0;j<4;j++)d.l(-3+j*2,-15,-2+j*1.5,-7,2,'#ffffff',1);d.l(11,-29,11,0,2,'#8a9a4c')},
  pescador(d,k){robe(d,['#3a7a9a','#c0a040','#4a9a8a'][k],'#f0e8d8');face(d,'#b87850');d.o(0,-27,9,3,'#f0c04a');d.o(0,-29,7,5,'#f0c04a');d.l(9,-12,19,-34,2,'#8a5c3c',1);d.l(19,-34,20,-14,1,'#e8f0f4');if(k)d.o(20,-12,3,2,'#ff8a6a')},
  nomade(d,k){robe(d,['#c89a50','#4a6a9a','#a04a4a'][k],'#f4e4c0');face(d,'#a86a44');d.o(0,-27,9,6,'#f4ead0');d.b(-9,-25,19,3,['#c04a3a','#e0b040','#3a8a8a'][k]);d.p([[4,-26],[13,-21],[10,-11],[5,-17]],'#f4ead0');d.b(-5,-19,11,4,'#f4ead0')},
  nortista(d,k){robe(d,['#5a7a9a','#8a4a3a','#6a6a7a'][k],'#e8e0d8');d.o(0,-13,10,4,'#f4f0ea');face(d,'#f0c0a0');d.o(0,-26,9,7,'#8a6a50');d.o(0,-22,6,5,'#f0c0a0');d.b(-9,-24,19,3,'#f4f0ea');eyes(d);if(k)for(let j=0;j<4;j++)d.l(-4+j*3,-17,-3+j*2,-8,3,'#d8884a',2)},
  ferreiro(d,k){robe(d,['#8a5a3c','#5a6470','#a0703c'][k],'#4a3a3a');face(d,'#c88a64');d.b(-7,-28,15,5,'#5a4a44');for(const q of [-1,1])d.o(q*4,-25,3,3,'#c08a3a'),d.o(q*4,-25,2,2,'#8af0ff');d.b(-6,-12,13,11,'#6a4a3c');d.l(12,-22,12,-4,3,'#8a5c3c');d.b(7,-27,11,7,'#8a949c')},
  fungo(d,k){robe(d,'#f0e2c8','#c8a890');face(d,'#f4e8d4');const f=['#d0483c','#7a5ac0','#e0903a'][k];for(let i=0;i<12;i++){const w=15*Math.sqrt(1-(i/12)**2);d.b(-w,-26-i,2*w,1,f)}d.b(-14,-26,29,2,'#c8a890');for(const x of [-8,0,7])d.o(x,-31+Math.abs(x)*.2,2,2,'#fff')},
  escriba(d,k){robe(d,['#5a3a6a','#3a5a7a','#7a4a3a'][k],'#e0c070');face(d,'#e8bc94');d.p([[-9,-24],[0,-34],[9,-24],[8,-15],[5,-24],[-5,-24],[-8,-15]],['#5a3a6a','#3a5a7a','#7a4a3a'][k]);d.p([[5,-15],[17,-17],[17,-5],[5,-3]],'#fff4dc');d.b(8,-13,6,1,'#7a6a5a');d.b(8,-10,6,1,'#7a6a5a');d.l(5,-14,3,-26,1,'#fff')},
  confeiteiro(d,k){robe(d,'#fff8f4',['#ff8ab0','#8ad0f0','#f0d06a'][k]);face(d,'#e8b48c');for(const x of [-5,0,5])d.o(x,-33,5,5,'#ffffff');d.b(-6,-31,13,6,'#ffffff');d.b(-7,-26,15,2,'#ff8ab0');d.o(11,-9,5,3,'#c08040');d.o(11,-12,3,3,'#fff4f4')},
  aereo(d,k){for(const q of [-1,1])d.p([[q*5,-18],[q*21,-31],[q*22,-14],[q*14,-6],[q*6,-9]],'#f4f8ff'),d.l(q*9,-17,q*19,-23,1,'#a8b8d8');robe(d,['#8aa0d0','#d0b070','#a08ac0'][k],'#fff4d0');face(d,'#f0d0b0');for(let j=0;j<4;j++)d.l(-1,-27,-7+j*5,-35-j%2*2,3,'#f0d070',1)},
  anao(d,k){feet(d,'#4a3a3a');d.p([[-11,-17],[11,-17],[10,-4],[-10,-4]],['#7a3a34','#4a5a6a','#6a5a3a'][k]);d.b(-10,-9,21,3,'#d0a040');d.o(0,-20,7,6,'#d89a74');for(let j=0;j<5;j++)d.l(-6+j*3,-17,-5+j*2.6,-6-j%2,4,['#d06a34','#e8e0d0','#4a3430'][k],2);d.o(0,-24,8,4,'#6a7480');for(const q of [-1,1])d.l(q*7,-25,q*12,-32,3,'#f0e4c8',1);eyes(d,-20);d.l(13,-23,13,-2,3,'#8a5c3c');d.b(8,-28,11,7,'#8a949c')},
  marinho(d,k){for(const q of [-1,1])d.o(q*4+q*2,-1,5,2,'#3a9a9a');robe(d,['#3a6a9a','#a04a7a','#3a8a7a'][k],'#f0d8a0');face(d,'#5ac0b8');for(const q of [-1,1])d.p([[q*6,-24],[q*15,-29],[q*13,-20],[q*7,-18]],'#f08a7a');for(let j=0;j<4;j++)d.p([[-5+j*3,-27],[-3+j*3,-35-j%2*3],[0+j*3,-27]],'#f08a7a');d.l(12,-31,12,0,2,'#e0c060');[-3,0,3].forEach(x=>d.l(12+x,-37,12+x,-31,1,'#e0c060'))},
  silvano(d,k){robe(d,['#5a8a3c','#8a6a34','#4a7a6a'][k],'#c8e07a');face(d,'#a07a50');for(let j=0;j<7;j++)d.o(-7+j*2.4,-28-(j%2)*2,3,3,['#6ab04c','#e0883a','#5ac09a'][k]);for(const q of [-1,1])d.l(q*4,-29,q*9,-39,2,'#7a5a3c',1),d.l(q*7,-34,q*12,-35,1,'#7a5a3c');d.l(11,-28,11,0,2,'#7a5a3c');d.o(11,-29,3,3,'#c8ff8a')}
 }
 // A direção e a fase são parte da chave do sprite regional. As roupas e
 // acessórios continuam a ser desenhados pelas artes específicas de cada povo.
 let folkPose=null
 const eyes=(d,y=-21)=>{
  if(folkPose?.back)return
  const qs=folkPose?.view==='profile'?[1]:[-1,1]
  for(const q of qs)d.b(q*3-1,y,2,3,'#201828'),d.b(q*3-1,y,1,1,'#fff')
 }
 const feet=(d,f)=>{
  const steps=folkPose?.moving?walkMotion.gait(folkPose.phase,folkPose.energy).legs:null
  for(const [i,q] of [-1,1].entries()){
   const leg=steps?.[i],x=q*4-2+Math.round((leg?.swing||0)*Math.abs(Math.cos(folkPose?.facing??0))),y=-4+Math.round((leg?.swing||0)*Math.sin(folkPose?.facing??0)*.65)-(leg?.lift||0)
   d.b(x,y,5,4,f)
  }
 }
 const robe=(d,f,trim)=>{feet(d,'#4a3434');d.p([[-7,-16],[7,-16],[10,-3],[-10,-3]],f);d.b(-9,-5,19,2,trim);if(folkPose?.back)d.b(0,-15,1,10,dark(f,.25));else d.b(-1,-15,3,11,trim);for(const q of [-1,1])d.l(q*7,-15,q*11,-8,4,f,4),d.o(q*11,-7,2,2,'#e8b890')}
 const face=(d,skin)=>{
  if(folkPose?.back){d.o(0,-21,7,7,dark(skin,.38));d.b(-3,-16,6,2,skin);return}
  d.o(0,-21,7,7,skin)
  if(folkPose?.view==='profile')d.b(5,-21,4,3,skin)
  eyes(d)
 }
 const folkCache=new Map(),pedestrians=walkMotion.local()
 function person(kind,k,pose=null){
  const phase=pose?.moving?Math.floor(pose.phase*8)/8:0
  const energy=pose?.moving?Math.ceil(pose.energy*3)/3:0
  const key=kind+':'+k%3+':'+(pose?pose.sector+':'+phase+':'+energy:'idle')
  if(!folkCache.has(key)){
   const d=brush(52,52,6);folkPose=pose?{...pose,phase,energy}:null
   try{folk[kind](d,k%3,folkPose);folkCache.set(key,finish(d,2))}finally{folkPose=null}
  }
  const image=folkCache.get(key)
  folkCache.delete(key);folkCache.set(key,image)
  if(folkCache.size>768)folkCache.delete(folkCache.keys().next().value)
  return image
 }
 function walkPerson(kind,k,wx,wy,x,y,t,key,scale=1,heading=Math.PI/2){
  const pose=pedestrians.get(p.room+':'+key,wx,wy,t,heading)
  c.save();c.translate(x,y);c.scale(pose.side,1)
  paint(person(kind,k,pose),0,0,6,scale)
  c.restore()
  return pose
 }
 const paint=(image,x,y,foot,scale=1)=>{
  const w=image.width*scale,h=image.height*scale
  c.drawImage(image,Math.round(x-w/2),Math.round(y-h+foot*scale),w,h)
 }
 return {tile,prop,props,home,homes,person,walkPerson,folk,paint,random,wear:{robe,face,eyes,feet},door,pane}
})()
