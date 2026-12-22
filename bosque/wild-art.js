// Oficina de bichos: cada espécie de wild.js é um corpo mais as peças da lista.
// Poses como em isles-art.js: act 0 repouso, 1 preparo, 2 golpe. Todos olham para a esquerda.
const wildArt=(()=>{
 const {dark,pale}=landArt,I='#1a1424',BONE='#f0e8d4'
 // Só pinta por cima do que já existe: listras e manchas ficam dentro do corpo.
 const inside=(d,f)=>{d.g.globalCompositeOperation='source-atop';f();d.g.globalCompositeOperation='source-over'}
 const fire=(d,x,y,h,s=0,f='#ff7a2c')=>{d.p([[x-h*.3,y],[x-h*.18+s,y-h*.6],[x+s*1.5,y-h],[x+h*.24+s,y-h*.5],[x+h*.3,y]],f);d.p([[x-h*.15,y],[x+s*.7,y-h*.55],[x+h*.15,y]],'#ffe890')}
 const shard=(d,x,y,h,l,f,w=4)=>{d.p([[x-w,y],[x+l-1,y-h],[x+l+2,y-h+3],[x+w,y]],f);d.l(x-1,y-2,x+l,y-h+3,1,'#ffffff')}
 const bloom=(d,x,y,r,f)=>{for(let i=0;i<5;i++)d.o(x+r*Math.cos(i*1.257),y+r*.8*Math.sin(i*1.257),r*.6,r*.6,f);d.o(x,y,r*.45,r*.45,'#ffe07a')}
 const jag=(d,x,y,n,w,h,f='#fff6e4')=>{for(let i=0;i<n;i++)d.p([[x+i*w,y],[x+i*w+w/2,y+h],[x+i*w+w,y]],f)}

 // ---- Peças. A = âncoras do corpo: cabeça (hx,hy,hr), dorso (bx,by,bw), cauda (tx,ty).
 const tail={
  rabao(d,A,q){d.l(A.tx-2,A.ty,A.tx+15,A.ty-13+q.s*2,6,q.a,8,5,6);d.o(A.tx+16,A.ty-15+q.s*2,5,5,q.b)},
  rabofino(d,A,q){d.l(A.tx-2,A.ty,A.tx+15,A.ty-9+q.s*2,3,q.a,2,5,9);d.o(A.tx+15,A.ty-10+q.s*2,2,3,q.b)},
  pompom(d,A,q){d.o(A.tx+3,A.ty-2,4,4,pale(q.b,.4))},
  leque(d,A,q){for(let i=0;i<7;i++){const t=-1.95+i*.36,r=31+q.s*1.5+(q.act===1?5:0),x=A.tx-3+r*Math.cos(t),y=A.ty+3+r*Math.sin(t);d.l(A.tx-3,A.ty+3,x,y,3,i%2?q.a:dark(q.a,.2),6);d.o(x,y,4,4,q.b);d.o(x,y,2,2,q.e)}},
  cauda(d,A,q){d.l(A.tx-3,A.ty,A.tx+17,A.ty+7+q.s*2,8,q.a,2,3,4)},
  clava(d,A,q){d.l(A.tx-3,A.ty,A.tx+15,A.ty-5+q.s*3,6,q.a,4,2,5);d.o(A.tx+16,A.ty-6+q.s*3,6,5,q.b)},
  ferrao(d,A,q){const u=q.act===2?A.hx-6:q.act===1?A.tx-1:A.tx-5,w=q.act===2?A.hy-13:A.by-25+q.s*2;d.l(A.tx-3,A.ty,A.tx+9,A.by-13,6,q.a,5,7,0);d.l(A.tx+9,A.by-13,u,w,5,q.a,4,3,-9);d.o(u,w,4,4,q.b);d.p([[u-2,w],[u-9,w+6],[u-1,w+4]],q.e)},
  baleia(d,A,q){d.l(A.tx-4,A.ty,A.tx+11,A.ty-7+q.s*3,7,q.a,3);for(const k of [-1,1])d.p([[A.tx+10,A.ty-7+q.s*3],[A.tx+21,A.ty-9+k*7+q.s*3],[A.tx+15,A.ty-4+q.s*3]],q.a)}
 }
 const wing=(d,A,q,far,skin,big=1)=>{const up=q.act===1?-15:q.act===2?11:q.s*6,f=far?dark(q.a,.3):skin?q.b:pale(q.b,.15),X=A.bx+(far?5:0),Y=A.by+3;if(skin)d.p([[X-3,Y],[X+7*big,Y-23*big+up],[X+27*big,Y-19*big+up],[X+23*big,Y-9*big+up*.6],[X+17*big,Y-8*big+up*.4],[X+13*big,Y+1],[X+7,Y+4]],f),d.l(X,Y,X+7*big,Y-23*big+up,2,dark(q.a,.3)),d.l(X+7*big,Y-23*big+up,X+17*big,Y-8*big+up*.4,1,dark(q.a,.3));else for(let i=0;i<5;i++)d.p([[X-4+i,Y],[X+(5+i*5)*big,Y-(25-i*4)*big+up],[X+(11+i*4)*big,Y-(17-i*4)*big+up*.7],[X+5+i*2,Y+4]],i%2?f:dark(f,.12))}
 const rear={asa:(d,A,q)=>wing(d,A,q,1,0),membrana:(d,A,q)=>q.plan!=='voador'&&wing(d,A,q,1,1),asinha:(d,A,q)=>{for(const k of [0,1]){const w=q.f%2*3;d.o(A.bx+9+k*3,A.by-9+k*8-w,8,7-k*2,k?q.e:q.b);d.o(A.bx+9+k*3,A.by-9+k*8-w,3,3,'#fff')}},
  nevoa:(d,A,q)=>{for(let i=0;i<9;i++)d.o(A.bx-13+i*4.5+Math.sin(i*2+q.f)*2,-2-i%3*2,5,3,i%2?q.b+'':pale(q.a,.3))}}
 const skin={
  barriga(d,A,q){d.o(A.bx-1,A.by+A.bh*1.75,A.bw*.8,A.bh*.62,q.b)},
  listra(d,A,q){for(let i=-6;i<8;i++)d.l(A.bx+i*7,A.by-13,A.bx+i*7-4,A.by+A.bh*1.3,2,q.b,1)},
  pinta(d,A,q){for(let i=0;i<22;i++)d.o(A.bx-31+(i*17)%62,A.by-15+(i*11)%(A.bh*2+15),i%3?1:2,i%3?1:2,q.b)},
  brilho(d,A,q){for(let i=0;i<11;i++){const x=A.bx-A.bw+2+(i*13)%(A.bw*2),y=A.by+(i*7)%(A.bh*1.7);d.b(x,y,2,2,q.e);if(i%3===0)d.b(x-1,y,4,1,'#ffffff')}},
  remendo(d,A,q){d.b(A.bx-1,A.by+1,A.bw*.65,A.bh*.9,q.b);for(let i=0;i<4;i++)d.b(A.bx-2+i*4,A.by+A.bh*.9,1,3,I);d.l(A.bx-A.bw*.7,A.by+2,A.bx-A.bw*.35,A.by+A.bh*1.3,1,I);for(let i=0;i<3;i++)d.l(A.bx-A.bw*.75+i*2,A.by+6+i*3,A.bx-A.bw*.4+i*2,A.by+4+i*3,1,I)},
  osso(d,A,q){for(let i=0;i<5;i++)d.l(A.bx-A.bw*.6+i*A.bw*.32,A.by+1,A.bx-A.bw*.65+i*A.bw*.32,A.by+A.bh*1.6,2,BONE,1,3);d.l(A.bx-A.bw*.8,A.by+2,A.bx+A.bw*.8,A.by+2,2,BONE)}
 }
 const top={
  musgo(d,A,q){for(let i=0;i<8;i++)d.o(A.bx-A.bw*.8+i*A.bw*.23,A.by-1-i%2*2,4,3,i%3?q.b:dark(q.b,.2));for(let i=0;i<4;i++)d.l(A.bx-A.bw*.6+i*A.bw*.4,A.by-2,A.bx-A.bw*.6+i*A.bw*.4+q.s,A.by-9-i%2*3,1,pale(q.b,.2))},
  floreira(d,A,q){for(let i=0;i<4;i++)bloom(d,A.bx-A.bw*.65+i*A.bw*.42,A.by-2-i%2*4,4,i%2?q.b:q.e)},
  cristal(d,A,q){for(let i=0;i<5;i++)shard(d,A.bx-A.bw*.7+i*A.bw*.34,A.by+3,10+[3,8,12,7,2][i],i*2-4,i%2?q.b:q.e)},
  espinho(d,A,q){for(let i=0;i<8;i++)d.p([[A.bx-A.bw*.9+i*A.bw*.24-3,A.by+4],[A.bx-A.bw*1.05+i*A.bw*.3,A.by-9-(i>1&&i<6?4:0)],[A.bx-A.bw*.9+i*A.bw*.24+3,A.by+4]],i%2?q.b:pale(q.b,.35))},
  placa(d,A,q){for(let i=0;i<5;i++){const x=A.bx-A.bw*.75+i*A.bw*.37,y=A.by-1+Math.abs(i-2)*1.4;d.o(x,y+3,A.bw*.24,5,q.b);d.o(x,y+3,A.bw*.13,3,dark(q.b,.22));d.b(x-2,y,3,1,'#ffffff')}},
  vela(d,A,q){d.p([[A.bx-A.bw*.8,A.by+3],[A.bx-A.bw*.5,A.by-13],[A.bx,A.by-20],[A.bx+A.bw*.6,A.by-13],[A.bx+A.bw*.9,A.by+4]],q.b);for(let i=0;i<5;i++)d.l(A.bx-A.bw*.6+i*A.bw*.33,A.by+3,A.bx-A.bw*.5+i*A.bw*.27,A.by-15+Math.abs(i-2)*3,1,dark(q.a,.2))},
  chama(d,A,q){for(let i=0;i<6;i++)fire(d,A.bx-A.bw*.75+i*A.bw*.3,A.by+3,10+(i+q.f)%3*4,1,q.b)},
  vulcao(d,A,q){d.p([[A.bx-10,A.by+2],[A.bx-4,A.by-11],[A.bx+4,A.by-11],[A.bx+10,A.by+2]],dark(q.a,.1));d.o(A.bx,A.by-11,4,2,q.b);d.l(A.bx-1,A.by-10,A.bx-3,A.by-1,2,q.b,1);if(q.act||q.f%2)for(let i=0;i<4;i++)d.b(A.bx-4+i*3,A.by-16-(i*5+q.f*3)%9,2,3,q.b)},
  cogu(d,A,q){for(const [k,h] of [[-.6,8],[0,14],[.55,10]]){const x=A.bx+A.bw*k;d.b(x-1,A.by-h+2,3,h,q.b);d.o(x,A.by-h,6,4,'#d85a6a');d.b(x-3,A.by-h-1,2,2,'#fff');d.b(x+2,A.by-h,2,1,'#fff')}},
  arvore(d,A,q){d.l(A.bx,A.by+2,A.bx+1,A.by-14,4,'#6a4630',3);for(const [x,y,r] of [[-7,-15,6],[8,-15,6],[0,-21,8]])d.o(A.bx+x,A.by+y,r,r*.8,'#5aa04a');for(let i=0;i<4;i++)d.b(A.bx-8+i*5,A.by-19+i%2*5,2,2,q.b)},
  velas(d,A,q){for(let i=0;i<4;i++){const x=A.bx-A.bw*.6+i*A.bw*.4,h=6+i%2*4;d.b(x-1,A.by-h+2,4,h,'#fff4dc');fire(d,x+1,A.by-h+2,7,q.s*.5)}},
  engrenagem(d,A,q){const x=A.bx+2,y=A.by+A.bh*.5;for(let i=0;i<8;i++){const t=i*.785+q.f*.2;d.b(x+9*Math.cos(t)-1,y+9*Math.sin(t)-1,4,4,q.b)}d.o(x,y,8,8,q.b);d.o(x,y,5,5,dark(q.a,.3));d.o(x,y,2,2,q.e)},
  casco(d,A,q){d.l(A.bx-1,A.by-2,A.bx+2,A.by+A.bh*1.5,1,dark(q.a,.5));for(const k of [-.45,.45])d.o(A.bx+A.bw*k,A.by+4,3,2,pale(q.a,.4))},
  corcova(d,A,q){for(const k of [-.45,.4])d.o(A.bx+A.bw*k,A.by-3,A.bw*.36,8,q.a)},
  asa:(d,A,q)=>wing(d,A,q,0,0),membrana:(d,A,q)=>q.plan!=='voador'&&wing(d,A,q,0,1),
  brilho(){},bolsa(){}
 }
 const head={
  chifre(d,A,q){for(const k of [1,-1])for(let i=0;i<9;i++){const t=-1.7+i*.5;d.o(A.hx+4+k*2+6*Math.cos(t),A.hy-3+6*Math.sin(t),3.6-i*.27,3.6-i*.27,i%2?BONE:dark(BONE,.2))}},
  galhada(d,A,q){for(const k of [0,5]){const x=A.hx+k,y=A.hy-A.hr+1,f=k?BONE:dark(BONE,.12);d.l(x,y,x+(k?8:-6),y-17,3,f,2,k?3:-3);d.l(x+(k?4:-4),y-8,x+(k?13:-12),y-11,2,f,1);d.l(x+(k?6:-5),y-13,x+(k?2:0),y-19,2,f,1)}},
  corno(d,A,q){d.l(A.hx-3,A.hy-A.hr+2,A.hx-11,A.hy-A.hr-15,4,q.e,1);d.b(A.hx-7,A.hy-A.hr-4,3,1,I)},
  cornos(d,A,q){for(const k of [-1,1])d.l(A.hx+k*4,A.hy-A.hr+3,A.hx+k*11,A.hy-A.hr-8,4,BONE,1,k*5,2)},
  orelhao(d,A,q){for(const k of [-1,4])d.l(A.hx+k,A.hy-A.hr+2,A.hx+k+5+(q.act===2?6:0),A.hy-A.hr-15+q.s,5,q.a,3),d.l(A.hx+k+1,A.hy-A.hr,A.hx+k+4+(q.act===2?6:0),A.hy-A.hr-12+q.s,2,q.b,1)},
  orelha(d,A,q){for(const k of [-4,4])d.p([[A.hx+k-4,A.hy-A.hr+4],[A.hx+k+1,A.hy-A.hr-8],[A.hx+k+5,A.hy-A.hr+5]],q.a),d.p([[A.hx+k-1,A.hy-A.hr+3],[A.hx+k+1,A.hy-A.hr-4],[A.hx+k+3,A.hy-A.hr+3]],q.b)},
  redonda(d,A,q){for(const k of [-5,5])d.o(A.hx+k,A.hy-A.hr+1,4,4,q.a),d.o(A.hx+k,A.hy-A.hr+1,2,2,q.b)},
  antena(d,A,q){for(const k of [-1,1])d.l(A.hx+k*2,A.hy-A.hr+2,A.hx-3+k*6,A.hy-A.hr-12+q.s*k,1,q.a,1,k*2),d.o(A.hx-3+k*6,A.hy-A.hr-13+q.s*k,2,2,q.e)},
  crista(d,A,q){for(let i=0;i<5;i++)d.p([[A.hx-4+i*3,A.hy-A.hr+3+i],[A.hx-3+i*4,A.hy-A.hr-9+Math.abs(i-1)*2+i],[A.hx+1+i*3,A.hy-A.hr+4+i]],i%2?q.e:q.b)},
  barba(d,A,q){for(let i=0;i<4;i++)d.l(A.hx-7+i*3,A.hy+A.hr-2,A.hx-8+i*3+q.s,A.hy+A.hr+7-i%2*2,2,q.b,1)},
  tromba(d,A,q){const u=q.act===1?-13:q.act===2?-21:-11,w=q.act===1?-17:q.act===2?-1:15;d.l(A.hx-A.hr+2,A.hy+2,A.hx+u,A.hy+w+q.s,6,q.a,3,-5,q.act?0:3)},
  presa(d,A,q){for(const k of [0,4])d.l(A.hx-A.hr+2+k,A.hy+4,A.hx-A.hr-2+k,A.hy+15,3,BONE,1,-2)},
  chapeu(d,A,q){d.b(A.hx-10,A.hy-A.hr,21,3,q.b);d.p([[A.hx-6,A.hy-A.hr],[A.hx-2,A.hy-A.hr-13],[A.hx+7,A.hy-A.hr-10],[A.hx+6,A.hy-A.hr]],q.b);d.b(A.hx-6,A.hy-A.hr-3,13,2,q.e)},
  coroa(d,A,q){d.b(A.hx-6,A.hy-A.hr-1,13,3,'#ffd050');for(let i=0;i<3;i++)d.p([[A.hx-6+i*4.5,A.hy-A.hr],[A.hx-4+i*4.5,A.hy-A.hr-7],[A.hx-1+i*4.5,A.hy-A.hr]],'#ffd050');d.b(A.hx,A.hy-A.hr-1,2,2,'#e0405a')},
  halo(d,A,q){d.o(A.hx,A.hy-A.hr-7,9,3,'#ffe890');d.g.clearRect(Math.round(A.hx-6),Math.round(A.hy-A.hr-8),13,2)},
  guelra(d,A,q){for(let i=0;i<3;i++)d.l(A.hx+4,A.hy-3+i*3,A.hx+13,A.hy-10+i*7+q.s,3,q.b,1),d.o(A.hx+13,A.hy-10+i*7+q.s,2,2,q.e)},
  capuz(d,A,q){d.o(A.hx+3,A.hy+6,q.act?14:11,13,q.b);d.o(A.hx+3,A.hy+6,7,9,q.a)},
  lanterna(d,A,q){d.l(A.hx,A.hy-A.hr+1,A.hx-14,A.hy-A.hr-8+q.s*2,2,q.a,1,-2,-6);d.o(A.hx-14,A.hy-A.hr-6+q.s*2,4,4,q.e);d.o(A.hx-15,A.hy-A.hr-7+q.s*2,2,2,'#fff')},
  pena(d,A,q){d.l(A.hx+3,A.hy-A.hr+3,A.hx+11,A.hy-A.hr-19+q.s,2,I);d.p([[A.hx+7,A.hy-A.hr-9],[A.hx+15,A.hy-A.hr-25],[A.hx+19,A.hy-A.hr-15],[A.hx+11,A.hy-A.hr-5]],q.b)},
  domo(d,A,q){d.o(A.hx+1,A.hy-5,6,6,q.b);for(let i=0;i<4;i++)d.b(A.hx+2+i*2,A.hy-1+i,2,2,BONE)}
 }
 const mane=(d,A,q)=>{for(let i=0;i<11;i++){const t=i*.571;d.o(A.hx+3+(A.hr+3)*Math.cos(t),A.hy+2+(A.hr+3)*Math.sin(t),4,4,i%2?q.b:dark(q.b,.15))}}
 // Cara: olhos, focinho e boca conforme as peças.
 function face(d,A,q){
  const {has,act,e}=q,{hx,hy,hr}=A,open=act===2?6:act===1?3:0
  if(has('caveira')){d.o(hx-1,hy-1,hr,hr-1,BONE);d.b(hx-hr-1,hy+2,hr+2,4+open/2,BONE);for(const k of [-4,2])d.o(hx+k,hy-1,2,3,I),d.b(hx+k,hy-1,1,1,e);for(let i=0;i<3;i++)d.b(hx-hr+1+i*3,hy+3,1,4,I);return}
  if(has('focinho')){d.o(hx-hr,hy+2,5,4,q.b);d.b(hx-hr-5,hy,3,3,I)}
  else if(!has('bico')&&!has('bicao')&&!has('tromba')&&['quad','lagarto','dino','foca','hipocampo'].includes(q.plan)){d.p([[hx-3,hy-4],[hx-hr-7,hy],[hx-hr-7,hy+4],[hx-2,hy+hr-1]],q.a);d.b(hx-hr-8,hy,2,2,I)}
  if(has('bico')||has('bicao')||q.plan==='ave'){const L=has('bicao')?15:7,y=hy+1;d.p([[hx-hr+2,y-3],[hx-hr-L,y+1],[hx-hr+2,y+2]],'#f0a838');d.p([[hx-hr+2,y+1],[hx-hr-L+2,y+2+open],[hx-hr+3,y+4]],'#d08028');if(has('bolsa'))d.o(hx-hr-6,y+6,6,5,q.b)}
  else if(has('dente')&&!has('bocao')){const y=hy+3;if(open)d.p([[hx-hr-5,y],[hx-hr-3,y+open],[hx-1,y+open-1],[hx,y]],'#5a1020');jag(d,hx-hr-5,y,3,3.4,3)}
  else if(has('bocao')){const h=act===1?10:act===2?8:5;d.o(hx-1,hy+6,hr*.95,h,'#30081a');jag(d,hx-hr+1,hy+7-h,5,hr*.36,4);jag(d,hx-hr+1,hy+5+h,5,hr*.36,-4)}
  else if(open)d.o(hx-3,hy+hr-3,2,open/2+1,'#5a1020')
  if(has('mascara')){d.o(hx-2,hy,hr-1,hr-1,'#fff8f0');for(const k of [-5,1])d.l(hx+k,hy-4,hx+k+3,hy-1,1,q.b);d.o(hx-3,hy+3,1,1,q.b)}
  if(has('olhao'))d.o(hx-2,hy-1,hr*.8,hr*.8,'#fff8ec'),d.o(hx-4,hy-1,hr*.45,hr*.45,e),d.o(hx-4,hy-1,hr*.2,hr*.3,I),d.b(hx-2,hy-4,2,2,'#fff')
  else if(has('olhos'))for(const [x,y,r] of [[-5,-2,2],[0,-5,1],[2,0,2],[-2,2,1],[5,-4,1]])d.eye(hx+x,hy+y,r,e)
  else for(const k of A.side?[-3]:[-4,2])d.eye(hx+k,hy-2,A.eye||1,e)
 }
 const run=(d,A,q,set)=>{for(const k of q.t)set[k]?.(d,A,q)}
 // ---- Corpos.
 const legs=(d,q,xs,y,L,w,f=q.a)=>xs.forEach((x,i)=>{const k=i%2?-q.s:q.s,lunge=q.act===2?(i<xs.length/2?-6:5):0;d.l(x,y,x+k*2.5+lunge,-1,w,i%2?f:dark(f,.32),w-1);d.b(x+k*2.5+lunge-w/2-1,-2,w+2,3,dark(f,.4))})
 const plans={
  quad(d,q){
   const {has,a,b,s,act}=q,z=has('grande')?1.35:has('mini')?.8:1.05,L=(has('perna')?17:has('baixo')?6:11)*z,bw=13*z,bh=7.5*z,cy=-L-bh*.75,h=act===2?-7:act===1?5:0
   const A={bx:2+h*.5,by:cy-bh,bw,bh,hx:-bw-(has('pescoco')?2:4)*z+h,hy:cy-(has('pescoco')?19:has('perna')?12:6)*z+(act===1?-3:act===2?4:0)+(q.f%2),hr:(has('mini')?7:6.5)*(z>1.2?1.15:z<1?.95:1),tx:bw+1+h*.4,ty:cy-3}
   run(d,A,q,tail);run(d,A,q,rear);legs(d,q,[-bw*.42,-bw*.86,bw*.98,bw*.5].map(x=>x+2),cy+2,L,4.4*z)
   d.o(2+h*.5,cy,bw,bh,a);d.l(-bw*.55+h*.6,cy-1,A.hx+3,A.hy+2,has('pescoco')?6:8*z,a,6*z);if(has('juba'))mane(d,A,q)
   run(d,A,q,q.neck={});d.o(A.hx,A.hy,A.hr,A.hr*.92,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,top);run(d,A,q,head);face(d,A,q)
   if(has('garra'))for(const x of [-bw+1,-bw*.45])jag(d,x+(act===2?-9:-3),-3,2,3,4,BONE)
  },
  ave(d,q){
   const {has,a,b,s,act}=q,z=has('grande')?1.35:has('mini')?.8:1,fly=has('voa'),L=fly?15:(has('perna')?17:6)*z,cy=-L-8*z+(fly?s*2:0),h=act===2?-7:act===1?4:0
   const A={bx:h*.5,by:cy-7*z,bw:10*z,bh:7*z,hx:-8*z+h,hy:cy-(has('pescoco')?25:14)*z+(act===2?6:0),hr:(has('olhao')?8:6)*z,tx:9*z,ty:cy}
   run(d,A,q,rear);if(has('leque'))tail.leque(d,A,q);else for(let i=0;i<3;i++)d.l(6*z,cy,18*z,cy-3+i*4,4,i%2?b:dark(a,.15),2)
   if(fly){const up=act===1?-17:act===2?13:s*9;for(const k of [1,-1])for(let i=0;i<5;i++)d.p([[k*3+h*.5,cy-4],[k*(17+i*4)+h*.5,cy-17+up+i*5],[k*(13+i*3)+h*.5,cy-4+up*.4+i*3],[k*4+h*.5,cy+3]],i>2?b:k<0?a:dark(a,.18));for(const k of [-2,3])d.l(k,cy+6,k+2,cy+12,2,'#e0a040')}
   else for(const k of [-3,3])d.l(k*z,cy+5,k*z+(k>0?s:-s)*2,-1,2,'#e0a040'),d.b(k*z-4,-2,7,2,'#e0a040')
   d.l(-4*z+h*.5,cy-2,A.hx+1,A.hy+2,has('pescoco')?4:7*z,a,has('pescoco')?3:6*z,has('pescoco')?5:0,0);d.o(h*.5,cy,10*z,7.5*z,a);if(has('juba'))mane(d,A,q);if(!fly){const up=act===1?-9:act===2?3:0;d.p([[-3,cy-4],[13*z,cy-5+up],[14*z,cy+1+up],[5,cy+5]],dark(a,.16));d.l(3,cy+2,13*z,cy-1+up,2,b)}
   d.o(A.hx,A.hy,A.hr,A.hr*.92,a);inside(d,()=>run(d,A,q,skin));for(const k of q.t)if(!['asa','leque'].includes(k))top[k]?.(d,A,q);run(d,A,q,head);A.side=!has('olhao');face(d,A,q)
  },
  peixe(d,q){
   const {has,a,b,s,act}=q,z=has('grande')?1.45:1.05,cy=-25+s*2,h=act===2?-9:act===1?5:0,A={bx:h,by:cy-9*z,bw:16*z,bh:9*z,hx:-10*z+h,hy:cy-1,hr:8*z,tx:14*z+h,ty:cy}
   if(has('baleia'))tail.baleia(d,A,q);else for(const k of [-1,1])d.p([[13*z+h,cy],[25*z+h*.5,cy+k*11*z+s*3],[20*z+h*.6,cy]],k<0?b:dark(b,.2))
   if(has('asa'))wing(d,A,q,1,0);d.o(h,cy,16*z,9*z,a);d.p([[-3+h,cy+6*z],[4+h,cy+17*z+s*2],[9+h,cy+5*z]],b);if(!has('vela')&&!has('espinho')&&!has('baleia'))d.p([[-5+h,cy-7*z],[5+h,cy-16*z],[10+h,cy-5*z]],b)
   inside(d,()=>{run(d,A,q,skin);if(!has('baleia'))d.l(-4*z+h,cy-8*z,-3*z+h,cy+7*z,1,dark(a,.4),1,3)});run(d,A,q,top);run(d,A,q,head);A.side=1;A.eye=2;if(!has('dente'))d.b(A.hx-7*z,cy+3,6,act?3:1,I);face(d,A,q);d.o(0,-1,11*z,2,'#00000030')
  },
  hipocampo(d,q){const {a,b,s,act}=q,h=act===2?-6:0,y=s*2,A={bx:3,by:-31+y,bw:8,bh:9,hx:-7+h,hy:-45+y,hr:6,tx:0,ty:-8};for(let i=0;i<20;i++){const k=i/19;d.o(2+9*Math.sin(k*4.2)*(.4+k*.7),-7-32*(1-k)*1+k*3+y,7.5-k*4.5,5-k*2,a)}d.l(1,-37+y,A.hx+3,A.hy+2,8,a,7);d.p([[9,-31+y],[19,-37+y+s*2],[17,-23+y]],b);d.o(A.hx,A.hy,6,6,a);d.l(A.hx-4,A.hy+2,A.hx-14,A.hy+4,4,a,3);inside(d,()=>run(d,A,q,skin));head.crista(d,A,q);d.eye(A.hx-2,A.hy-2,1,q.e);d.o(0,-1,9,2,'#00000030')},
  raia(d,q){const {a,b,s,act}=q,y=-23+s*2,w=act===1?-11:act===2?9:s*5,A={bx:0,by:y-6,bw:14,bh:6,hx:-10,hy:y,hr:6,tx:12,ty:y};d.l(9,y,33,y+5-s*4,3,b,1,0,6);for(const k of [-1,1])d.p([[-9,y-5],[k*7,y-6],[k*31,y-7+w],[k*19,y+7+w*.3],[k*5,y+8]],k<0?a:dark(a,.18));d.o(-1,y,13,7,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,top);for(const k of [-1,1])d.eye(-9+k*3,y-1+k,1,q.e);d.o(0,-1,13,2,'#00000030')},
  cobra(d,q){
   const {has,a,b,s,act}=q,h=act===2?-13:act===1?7:0,H=act===1?9:act===2?-9:0,A={bx:9,by:-13,bw:15,bh:6,hx:-10+h,hy:-31-H+s,hr:7,tx:26,ty:-6}
   for(let i=0;i<26;i++){const k=i/25;d.o(27-k*31,-5-3.5*Math.abs(Math.sin(k*8+q.f*1.57))*(1-k*.4),3+k*4,3+k*2.6,i%6<3?a:dark(a,.13))}d.l(-4,-6,A.hx+5,A.hy+3,10,a,8,act===2?4:-6,0)
   if(has('capuz'))head.capuz(d,A,q);if(has('asa'))wing(d,{...A,bx:0,by:-23},q,0,0,.8);d.o(A.hx,A.hy,8,6.5,a);d.p([[A.hx-2,A.hy-4],[A.hx-13,A.hy+1],[A.hx-11,A.hy+4],[A.hx,A.hy+6]],a);inside(d,()=>{for(const k of q.t)if(k==='barriga')for(let i=0;i<6;i++)d.b(-14+h*.6+i,-9-i*4,6,2,b);else skin[k]?.(d,A,q)})
   for(const k of q.t)if(k!=='asa')top[k]?.(d,A,q);if(has('juba'))mane(d,A,q),d.o(A.hx,A.hy,7,6,a);for(const k of q.t)if(k!=='capuz')head[k]?.(d,A,q);A.side=0;face(d,A,q);if(!act)d.l(A.hx-12,A.hy+3,A.hx-19,A.hy+4+s,1,'#ff5a6a')
  },
  inseto(d,q){
   const {has,a,b,s,act}=q,z=has('mini')?.8:1.05,L=has('perna')?17:9,cy=-L-6*z,h=act===2?-6:act===1?4:0,A={bx:4+h*.5,by:cy-9*z,bw:13*z,bh:8*z,hx:-12*z+h,hy:cy-1,hr:6*z,tx:16,ty:cy}
   for(let i=0;i<3;i++)for(const k of [-1,1])d.l(-3+i*6,cy+4,-14+i*13+(k<0?5:0)+(i%2?s:-s)*2,-1,3,k<0?dark(a,.35):b,2,(i-1)*7,-L*.5)
   run(d,A,q,rear);d.o(A.bx,cy,13*z,8.5*z,a);d.o(-7*z+h*.8,cy,6*z,6*z,dark(a,.15));inside(d,()=>run(d,A,q,skin));run(d,A,q,top);d.o(A.hx,A.hy,A.hr,A.hr*.9,a);if(has('garra'))for(const k of [0,1]){const u=act===1?-19:act===2?-35:-23+k*3,w=act===1?-47:act===2?-17+k*7:-31+k*4;d.l(A.hx+3+k*3,cy+2,u+9,w+(act===2?-9:5),4,a,3);d.p([[u+11,w+(act===2?-11:3)],[u-1,w-3],[u-5,w+15],[u+3,w+7]],b)}
   run(d,A,q,head);d.l(A.hx-4,A.hy+4,A.hx-8,A.hy+7+(act?2:0),2,BONE,1);A.eye=2;face(d,A,q)
  },
  aranha(d,q){
   const {has,a,b,s,act}=q,z=has('mini')?.75:1,cy=-13-(has('perna')?9:0),h=act===2?-7:act===1?3:0,A={bx:8,by:cy-10*z,bw:12*z,bh:9*z,hx:-9+h,hy:cy+1,hr:7.5*z,tx:15,ty:cy-2},R=has('perna')?35:30
   for(let i=0;i<4;i++)for(const k of [-1,1]){const up=act===1&&!i&&k<0?-19:0,x=k*R*(.36+i*.25),y=cy-7-i*3-(has('perna')?6:0)+up+(i%2?s:-s);d.l(1,cy,x*.72,y,3,i%2?a:dark(a,.25),2);d.l(x*.72,y,x+h*(k<0?.7:0),-1+up,2,i%2?b:dark(b,.25),1)}
   if(has('ferrao'))tail.ferrao(d,A,q);d.o(8,cy-1,12*z,9.5*z,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,top);d.o(A.hx,A.hy,A.hr,A.hr*.85,a);if(has('garra'))for(const k of [0,1]){const u=act===2?-37:-29,w=(act===1?-31:-15)+k*9;d.l(A.hx-2,cy+4,u+5,w+4,3,a);d.o(u+2,w+2,5,4,b);d.p([[u,w],[u-9,w-3],[u-3,w+4]],b)}
   run(d,A,q,head);if(has('dente'))jag(d,A.hx-6,A.hy+4,3,3.4,act?6:4);else for(const k of [-4,0])d.l(A.hx+k,A.hy+5,A.hx+k-1,A.hy+9+(act?3:0),2,BONE,1);for(const [x,y] of [[-5,-2],[-1,-4],[3,-2],[-3,2],[1,1]])d.eye(A.hx+x,A.hy+y,x===-1?2:1,q.e)
  },
  caranguejo(d,q){const {a,b,s,act,has}=q,A={bx:0,by:-18,bw:16,bh:8,hx:-2,hy:-13,hr:7,tx:14,ty:-9};for(let i=0;i<3;i++)for(const k of [-1,1])d.l(k*9,-7,k*(21-i*3)+(i%2?s:-s)*2,-1,3,dark(a,.25),2,0,-5);d.o(0,-10,17,9,a);inside(d,()=>{d.o(0,-3,13,5,pale(a,.4));run(d,A,q,skin)});run(d,A,q,top);for(const k of [-1,1]){const up=act===1?-21:act===2&&k<0?5:0,x=k*21-(act===2&&k<0?9:0),y=-21+up+s*k;d.l(k*13,-11,x,y+5,5,a);d.o(x,y,8,7,a);d.p([[x-6,y-4],[x-3,y-17],[x+1,y-5]],b);d.p([[x+6,y-4],[x+4,y-15],[x+1,y-5]],b);d.l(k*4,-17,k*5,-25,2,a);d.eye(k*5,-26,2,q.e)}if(has('coroa'))head.coroa(d,{hx:0,hy:-14,hr:7},q);d.b(-4,-9,8,act?4:2,I)},
  voador(d,q){
   const {has,a,b,s,act}=q,y=-29+s*3,h=act===2?-8:act===1?4:0,A={bx:h*.5,by:y-7,bw:8,bh:8,hx:-8+h,hy:y-8,hr:7,tx:6,ty:y+4},up=act===1?-13:act===2?11:s*8
   if(has('ferrao')){d.l(4,y+3,13,y+13,9,a,5);d.p([[11,y+11],[act===2?3:19,y+25],[16,y+11]],q.e)}else if(has('libelula')){for(let i=0;i<9;i++)d.o(5+i*3.4,y+1+i*.9+s*i*.2,3.4-i*.15,3,i%2?a:b)}else if(has('cauda'))tail.cauda(d,A,q),d.p([[21,y+9],[31,y+5],[27,y+15]],b)
   for(const k of [1,-1]){const f=k>0?dark(b,.25):b;if(has('membrana')){d.p([[k*4,y-3],[k*17,y-19+up],[k*39,y-13+up],[k*33,y-1+up*.5],[k*25,y-3+up*.3],[k*19,y+7],[k*11,y+3],[k*5,y+7]],k>0?dark(a,.3):dark(a,.08));d.l(k*4,y-3,k*17,y-19+up,2,b);d.l(k*17,y-19+up,k*25,y-3+up*.3,1,b);d.l(k*17,y-19+up,k*39,y-13+up,2,b)}else if(has('libelula')||has('ferrao'))for(const [r,o] of [[33,-13],[27,-3]])d.p([[k*2,y-5],[k*r,y+o-5+up*.6],[k*(r-1),y+o+3+up*.6],[k*3,y-1]],pale(q.e,.55));else{d.p([[k*2,y-5],[k*21,y-23+up],[k*31,y-11+up],[k*19,y+3+up*.3]],f);d.p([[k*2,y],[k*21,y+3+up*.4],[k*15,y+17],[k*4,y+7]],k>0?dark(a,.2):pale(a,.12));d.o(k*21,y-11+up*.8,4,4,q.e);d.o(k*21,y-11+up*.8,2,2,I)}}
   d.o(h*.4,y,8,10,a);if(has('juba'))mane(d,{...A,hr:4},q);d.o(A.hx,A.hy,7,6.5,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,head);if(has('garra'))for(const k of [-3,3])d.p([[k-2,y+8],[k-5,y+17],[k+2,y+9]],BONE);A.eye=has('libelula')?3:1;face(d,A,q);d.o(0,-1,11,2,'#00000030')
  },
  bipede(d,q){
   const {has,a,b,s,act}=q,z=has('grande')?1.3:has('mini')?.85:1.05,cv=has('curvo')?5:0,h=act===2?-6:act===1?4:0,L=9*z,A={bx:h*.5+cv*.5,by:-L-19*z,bw:8*z,bh:8.5*z,hx:-cv*1.5-1+h,hy:-L-25*z+cv,hr:7*z,tx:7*z,ty:-L-5}
   run(d,A,q,tail);run(d,A,q,rear);if(has('tunica'))d.p([[-6*z,-L-18*z],[7*z,-L-18*z],[13*z,-1],[-12*z,-1]],a);else for(const k of [-1,1])d.l(k*4*z,-L-2,k*5*z+k*s*1.5+(act===2?k*4:0),-1,6*z,k<0?a:dark(a,.25),5*z),d.b(k*5*z-5+(act===2?k*4:0),-3,9,3,dark(a,.4))
   d.o(h*.4+cv*.4,-L-10*z,8*z,10*z,a);const l=act===1?[-15*z,-L-39*z]:act===2?[-29*z,-L-9*z]:[-15*z,-L-3*z+s];d.l(8*z,-L-16*z,act===1?19*z:16*z,act===1?-L-33*z:-L-3*z-s,5*z,dark(a,.2),4*z,4)
   d.o(A.hx,A.hy,A.hr,A.hr*.95,a);inside(d,()=>run(d,A,q,skin));for(const k of q.t)if(k!=='asinha')top[k]?.(d,A,q);d.l(-7*z+h*.5,-L-16*z,...l,5*z,a,5*z,-3);d.o(...l,3.4*z,3.4*z,has('tunica')?b:a);if(has('garra'))for(let i=0;i<3;i++)d.l(...l,l[0]-7+i*3,l[1]+(act===1?-8:7)+i,2,BONE,1);run(d,A,q,head);face(d,A,q)
  },
  bolha(d,q){const {has,a,b,s,act}=q,L=has('perna')?8:0,w=17+s*1.5+(act===1?-3:act===2?4:0),H=19-s*1.5+(act===1?6:act===2?-4:0),A={bx:0,by:-L-H*1.6,bw:14,bh:12,hx:-1+(act===2?-6:0),hy:-L-H*.85,hr:13,tx:12,ty:-9,eye:2};if(L)for(const k of [-8,8])d.l(k,-L,k+s*(k>0?2:-2),-1,5,dark(a,.3),4),d.b(k-6,-2,10,3,dark(a,.4));for(let i=0;i<9;i++)d.o((act===2?-4:0)*(i/8),-L-3-i*H*.18,w-(i>5?(i-5)*3.4:0),H*.2+2,a);inside(d,()=>{d.o(-5,-L-H*1.3,5,3,pale(a,.4));run(d,A,q,skin)});run(d,A,q,top);run(d,A,{...q},head);face(d,A,q)},
  caracol(d,q){const {a,b,s,act}=q,h=act===2?-5:act===1?4:0,A={bx:5,by:-29,bw:12,bh:11,hx:-17+h,hy:-19+s,hr:6,tx:17,ty:-4};d.l(-15,-4,19,-3,8,pale(b,.25),4);d.l(-11,-6,A.hx+2,A.hy+2,8,pale(b,.25),7);d.o(5,-17,14,13,a);inside(d,()=>{skin.listra&&q.has('listra')&&skin.listra(d,A,q);for(let i=0;i<26;i++){const t=i*.42,r=12-i*.45;d.o(5+r*Math.cos(t),-17+r*.92*Math.sin(t),1.4,1.4,dark(a,.4))}});run(d,A,q,top);d.o(A.hx,A.hy,6,5.5,pale(b,.25));run(d,A,q,head);face(d,A,q)},
  lesma(d,q){const {a,b,s,act}=q,h=act===2?-8:act===1?4:0,A={bx:4,by:-14,bw:15,bh:6,hx:-16+h,hy:-19+s,hr:7,tx:22,ty:-4};for(let i=0;i<18;i++){const k=i/17;d.o(24-k*37,-5-Math.sin(k*3)*4+Math.sin(k*9+q.f)*.8,5+k*3,4+k*2,a)}d.l(-9,-7,A.hx+2,A.hy+3,11,a,9);inside(d,()=>{d.b(-26,-4,52,4,b);run(d,A,q,skin)});run(d,A,q,top);d.o(A.hx,A.hy,7,6,a);if(!q.has('antena'))head.antena(d,A,q);run(d,A,q,head);face(d,A,q)},
  tartaruga(d,q){const {a,b,s,act}=q,h=act===2?-7:act===1?5:0,A={bx:2,by:-24,bw:16,bh:9,hx:-20+h,hy:-14+s,hr:6,tx:17,ty:-7};for(const x of [-11,12])d.o(x+(x<0?-s:s)*1.5,-4,6,4,dark(b,.2));d.l(-13,-9,A.hx+3,A.hy+1,7,b);d.o(A.hx,A.hy,6,5.5,b);d.b(-15,-8,33,4,dark(b,.15));for(let i=-15;i<=0;i++)d.b(2-17*Math.sqrt(1-i*i/240),-8+i,34*Math.sqrt(1-i*i/240),1,a);inside(d,()=>{for(const [x,y] of [[-7,-14],[2,-18],[11,-14]])d.o(x,y,4,3,dark(a,.25)),d.o(x,y-1,2,1,pale(a,.3));if(q.has('listra'))skin.listra(d,A,q)});run(d,A,q,top);run(d,A,{...q,a:b},head);face(d,A,{...q,a:b})},
  concha(d,q){const {a,b,s,act}=q,o=act===1?15:act===2?5:7+s*2;d.p([[-19,-5],[19,-5],[13,0],[-13,0]],dark(a,.2));d.o(0,-7,17,6,'#f0a0b8');d.o(1,-11,6,6,b);d.o(-1,-13,2,2,'#fff');for(let i=0;i<7;i++){const t=-2.75+i*.39;d.l(0,-9-o*.3,21*Math.cos(t),-12-o+17*Math.sin(t),8,i%2?a:pale(a,.22),8)}for(const k of [-7,5])d.eye(k,-7-o*.25,2,q.e);for(const k of [-9,9])d.l(k,-2,k+s*2,1,4,'#f0a0b8')},
  polvo(d,q){
   const {has,a,b,s,act}=q,y=-29+s*2,A={bx:2,by:y-12,bw:12,bh:11,hx:-1,hy:y+3,hr:9,tx:10,ty:y,eye:2};for(let i=0;i<7;i++){const k=i-3,r=act===2&&i<3;d.l(k*3,y+8,r?-37+i*4:k*8+Math.sin(i*2+q.f*1.57)*3,r?-19+i*7:act===1&&i<2?-45:-2-i%2*3,6,i%2?a:dark(a,.15),2,k*3,5);if(!r)d.o(k*8+Math.sin(i*2+q.f*1.57)*2,act===1&&i<2?-43:-3-i%2*3,2,2,b)}d.o(3,y-3,13,13,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,top);run(d,A,q,head);face(d,A,q)
  },
  medusa(d,q){const {a,b,s,act}=q,y=-35+s*2,A={bx:0,by:y-7,bw:13,bh:8,hx:0,hy:y,hr:9,tx:9,ty:y};for(let i=0;i<8;i++)d.l(-13+i*3.7,y+5,-17+i*4.8+Math.sin(q.f*1.57+i)*4,-3-i%3*4,2,i%2?a:b,1,Math.sin(q.f+i)*5);d.o(0,y,17+(act?3:0),11,a);d.b(-17,y+4,35,3,b);inside(d,()=>{d.o(-4,y-4,8,5,pale(a,.45));run(d,A,q,skin)});for(let i=0;i<6;i++)d.o(-14+i*5.6,y+8,3,3,b);if(q.has('lanterna'))d.o(0,y-1,5,5,'#ffe890');for(const k of [-7,6])d.eye(k,y+1,1,q.e);d.o(0,-1,9,2,'#00000030')},
  planta(d,q){
   const {has,a,b,s,act}=q,h=act===2?-15:act===1?7:s,Y=act===1?-45:act===2?-25:-37,A={bx:3,by:-21,bw:13,bh:8,hx:-3+h,hy:Y,hr:12,tx:9,ty:-9,eye:2};for(const k of [-1,1])for(let i=0;i<3;i++)d.l(0,-3,k*(11+i*7),-1-i*(act?8:5)+s*k,5,i%2?a:dark(a,.2),2,0,-7);d.l(1,-2,A.hx+3,A.hy+7,8,dark(a,.1),6,5);for(const k of [-1,1])d.l(1,-15,k*19,-24+s*k*2+(act===1?-9:0),3,a,2,0,-4),d.o(k*19,-25+s*k*2+(act===1?-9:0),5,3,b)
   if(has('floreira'))for(let i=0;i<9;i++)d.o(A.hx+13*Math.cos(i*.7),A.hy+12*Math.sin(i*.7),5,5,i%2?b:pale(b,.35));d.o(A.hx,A.hy,12,11,a);inside(d,()=>run(d,A,q,skin));for(const k of q.t)if(k==='musgo')for(let i=0;i<7;i++)d.l(A.hx-9+i*3,A.hy-8,A.hx-13+i*4+s,A.hy-17-i%2*4,3,b,1);run(d,A,q,head);face(d,A,q)
  },
  pedra(d,q){
   const {has,a,b,s,act}=q,fl=has('flutua')?9+s*2:0,h=act===2?-6:act===1?4:0,A={bx:h*.6,by:-37-fl,bw:13,bh:12,hx:h,hy:-28-fl,hr:9,tx:12,ty:-20,eye:2};if(!fl)for(const k of [-8,8])d.b(k-6,-10+(k*s>0?1:0),12,10,dark(a,.25));d.p([[-13+h,-39-fl],[-5+h,-47-fl],[9+h,-45-fl],[15+h,-33-fl],[13,-11-fl],[-12,-9-fl]],a);inside(d,()=>{d.l(-9,-35-fl,3,-13-fl,1,dark(a,.45));d.l(5,-43-fl,11,-21-fl,1,dark(a,.45));run(d,A,q,skin)});for(const k of [-1,1]){const x=k*(act===1?19:act===2&&k<0?31:21),y=(act===1?-49:act===2&&k<0?-17:-21)-fl+s*k;d.o(x,y,7,8,dark(a,k<0?.05:.2));d.b(x-3,y-3,3,2,pale(a,.3));if(fl)for(let i=1;i<4;i++)d.b(k*13+(x-k*13)*i/4,-29+(y+29)*i/4,2,2,q.e)}for(const k of q.t)if(k==='cristal')top.cristal(d,{...A,by:A.by-7},q);else if(k==='musgo')top.musgo(d,{...A,by:A.by-6},q);run(d,A,q,head);face(d,A,q)
  },
  espada(d,q){const {a,b,s,act}=q,y=-33+s*3,t=act===1?-2.4:act===2?2.75:1.45+s*.05,dx=Math.cos(t),dy=Math.sin(t),X=0,Y=y-(act===2?-5:5);for(let i=0;i<6;i++)d.o(-9+i*4+Math.sin(i+q.f)*3,-3-i%2*2,5,3,i%2?q.b:dark(a,.5));d.p([[X-dy*5,Y+dx*5],[X+dx*31-dy*4,Y+dy*31+dx*4],[X+dx*38,Y+dy*38],[X+dx*31+dy*4,Y+dy*31-dx*4],[X+dy*5,Y-dx*5]],a);d.l(X,Y,X+dx*29,Y+dy*29,2,pale(a,.6));d.l(X-dy*12,Y+dx*12,X+dy*12,Y-dx*12,5,'#8a5a3c');d.l(X,Y,X-dx*13,Y-dy*13,5,'#4a3028');d.o(X-dx*14,Y-dy*14,4,4,b);d.eye(X,Y,3,q.e)},
  lagarto(d,q){
   const {has,a,b,s,act}=q,z=has('grande')?1.3:has('mini')?.85:1.05,cy=-11*z,h=act===2?-9:act===1?5:0,A={bx:3,by:cy-6*z,bw:15*z,bh:6*z,hx:-17*z+h,hy:cy-4*z+(act===1?-4:0),hr:6.5*z,tx:15*z,ty:cy}
   for(let i=0;i<13;i++)d.o(13*z+i*1.6*z,cy+2+i*.4+Math.sin(i*.5+q.f*1.57)*2,6*z-i*.4,4.6*z-i*.3,a);for(const x of [-9,-3,9,14])d.l(x*z,cy+2,(x-(x<0?3:-3))*z+(x%2?s:-s)*2,-1,4*z,x%2?a:dark(a,.3)),d.b((x-(x<0?6:0))*z,-2,6*z,2,dark(a,.35))
   d.o(2,cy,16*z,6.5*z,a);d.l(-11*z,cy-1,A.hx+3,A.hy+1,9*z,a);d.o(A.hx,A.hy,A.hr,A.hr*.8,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,top);if(has('guelra'))head.guelra(d,A,q);for(const k of q.t)if(k!=='guelra')head[k]?.(d,A,q);face(d,A,q);if(has('grande')&&has('dente')){d.p([[A.hx-3,A.hy-2],[A.hx-19,A.hy-(act?5:0)],[A.hx-19,A.hy+3-(act?5:0)],[A.hx,A.hy+4]],a);jag(d,A.hx-18,A.hy+3-(act?4:0),4,4,3)}
  },
  foca(d,q){const {has,a,b,s,act}=q,z=has('grande')?1.3:1,h=act===2?-8:act===1?4:0,A={bx:3,by:-19*z,bw:14*z,bh:8*z,hx:-13*z+h,hy:-24*z+s-(act===1?4:0),hr:7.5*z,tx:20*z,ty:-6};for(const k of [-1,1])d.p([[17*z,-6*z],[29*z,-11*z+k*4+s*2],[25*z,-4*z+k*3]],dark(a,.2));if(has('nevoa'))rear.nevoa(d,A,q);for(let i=0;i<14;i++){const k=i/13;d.o(20*z-k*31*z,-6*z-k*k*7*z,5*z+k*5*z,5*z+k*4*z,a)}d.l(-9*z,-13*z,A.hx+2,A.hy+3,13*z,a,11*z);d.p([[-9*z,-7*z],[-19*z+s*2,-1],[-5*z,-1]],dark(a,.25));d.o(A.hx,A.hy,A.hr,A.hr*.9,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,head);d.o(A.hx-6*z,A.hy+3*z,4*z,3*z,pale(a,.35));d.b(A.hx-9*z,A.hy+1,3,2,I);for(const k of [-4,2])d.eye(A.hx+k*z,A.hy-2,1,'#2a2030')},
  rolo(d,q){const {has,a,b,s,act}=q,z=has('grande')?1.35:1.05,r=13*z,y=-r-1-(act===2?5:0),h=act===2?-7:0,A={bx:2+h,by:y-r*.75,bw:r,bh:r*.8,hx:-r+2+h,hy:y+4,hr:6*z,tx:r,ty:y+4};for(const x of [-6,7])d.b(x*z+h+(x>0?s:-s),-4,6,4,dark(a,.35));d.o(2+h,y,r,r,a);d.o(A.hx,A.hy,A.hr,A.hr*.85,pale(a,.12));inside(d,()=>run(d,A,q,skin));for(const k of q.t)if(k==='placa')inside(d,()=>{for(let i=0;i<5;i++)d.l(-4*z+i*5*z+h,y-r,-7*z+i*6*z+h,y+r*.6,2,dark(b,.15),2,4),d.b(-3*z+i*5*z+h,y-r*.6,3*z,r*.8,b)});else if(k==='espinho'||k==='cristal')for(let i=0;i<9;i++){const t=-2.7+i*.36,x=2+h+r*Math.cos(t),w=y+r*Math.sin(t);d.p([[x-3*Math.sin(t),w+3*Math.cos(t)],[x+(k==='cristal'?13:9)*Math.cos(t),w+(k==='cristal'?13:9)*Math.sin(t)],[x+3*Math.sin(t),w-3*Math.cos(t)]],i%2?b:k==='cristal'?q.e:pale(b,.3))}else top[k]?.(d,A,q);run(d,A,q,head);face(d,A,q)},
  centopeia(d,q){const {a,b,s,act,has}=q,A={bx:7,by:-15,bw:17,bh:6,hx:-21+(act===2?-8:act===1?6:0),hy:(act===1?-35:act===2?-15:-25)+s,hr:7,tx:29,ty:-6};for(let i=0;i<10;i++){const k=i/9,x=29-k*43+(k>.7?(A.hx+15)*(k-.7):0),y=-7-Math.max(0,k-.55)*(act===1?43:23)-2*Math.abs(Math.sin(i+q.f*1.57));for(const j of [-1,1])d.l(x,y,x+j*3+(i%2?s:-s)*2,Math.min(-1,y+8),2,b,1,j*3);d.o(x,y,6,5.5,i%2?a:dark(a,.18))}d.o(A.hx,A.hy,7.5,6.5,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,top);if(!has('antena'))head.antena(d,A,q);run(d,A,q,head);face(d,A,q)},
  fantasma(d,q){const {has,a,b,s,act}=q,y=-31+s*3,h=act===2?-8:0,A={bx:h,by:y-13,bw:11,bh:12,hx:h,hy:y-3,hr:11,tx:7,ty:y+9,eye:2};run(d,A,q,rear);for(let i=0;i<10;i++)d.o(h*(1-i/9)+Math.sin(i*.8+q.f*1.57)*i*.6,y+3+i*2.6,12-i*1.05,4,i%2?a:pale(a,.18));d.o(h,y-3,12,12,a);for(const k of [-1,1]){const u=k*(act===1?19:act===2&&k<0?31:19),w=y+(act===1?-19:act===2?-3:5)+s*k;d.l(k*9+h,y,u,w,5,a,3);d.o(u,w,3,3,b)}inside(d,()=>{d.o(h-4,y-9,5,3,pale(a,.45));run(d,A,q,skin)});for(const k of q.t)if(k==='chama')for(let i=0;i<5;i++)fire(d,h-9+i*4.5,y-10+Math.abs(i-2)*2,13+(i+q.f)%3*4,1,b);else top[k]?.(d,A,q);run(d,A,q,head);face(d,A,q);d.o(0,-1,9,2,'#00000030')},
  dino(d,q){
   const {has,a,b,s,act}=q,cy=-24,h=act===2?-9:act===1?5:0,np=has('pescoco'),A={bx:4+h*.4,by:cy-8,bw:13,bh:8,hx:-15+h,hy:cy-(np?25:14)+(act===2?6:act===1?-3:0),hr:7,tx:14,ty:cy};if(has('nevoa'))rear.nevoa(d,A,q);for(let i=0;i<15;i++)d.o(14+i*1.7,cy-1-i*.45+s*i*.15,7-i*.42,6-i*.36,a);for(const k of [0,1]){const o=(k?-s:s)*4+(act===2?(k?7:-6):0);d.l(4-k*5,cy+4,1-k*5+o,-11,8,k?a:dark(a,.28),4,-5);d.l(1-k*5+o,-11,-1-k*5+o,-1,4,k?a:dark(a,.28));d.b(-8-k*5+o,-2,11,3,dark(a,.35))}
   d.o(4+h*.4,cy,13,8.5,a);d.l(-6+h*.6,cy-2,A.hx+3,A.hy+2,np?5:10,a,np?4:8,-3);d.l(-8+h*.5,cy+2,-15+h,cy+7+(act?-4:0),3,a,2);d.o(A.hx,A.hy,7,6,a);inside(d,()=>run(d,A,q,skin));run(d,A,q,top);run(d,A,q,head);face(d,A,q)
  },
  sapo(d,q){const {has,a,b,s,act}=q,J=act===2?9:act===1?-2:0,A={bx:2,by:-23-J,bw:14,bh:9,hx:-4,hy:-22-J,hr:10,tx:14,ty:-6};for(const k of [-1,1])d.o(k*13,-6-J*.4,7,6,dark(a,.2)),d.b(k*15-5,-2-J*.2,11,3,a);d.o(0,-13-J-s*.5,15,11,a);inside(d,()=>{d.o(-2,-7-J,11,6,pale(b,.25));run(d,A,q,skin)});run(d,A,q,top);if(has('olhos'))for(const [x,y] of [[-9,-25],[-1,-27],[8,-24],[-5,-19],[4,-19]])d.eye(x,y-J,2,q.e);else for(const k of [-8,7])d.o(k,-24-J,5,5,a),d.eye(k,-25-J,2,q.e);d.b(-10,-14-J,19,act?4:2,I);if(act===2)d.l(-9,-13-J,-39,-17,3,'#e0607a',4)}
 }
 // Rodelas de corpo viram uma criatura com todas as poses em isleArt.frames.
 isleArt.bodies.bicho=(d,[a,b,e],spec,f,s,act)=>{
  const [plan,...t]=spec.split(' ')
  plans[plan](d,{a,b,e,f,s,act,t,plan,has:k=>t.includes(k)})
 }
 return {plans,parts:{tail,rear,skin,top,head},fire}
})()
