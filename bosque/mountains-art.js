// Montanhas na tela: cada maciço é um relevo calculado uma vez e pintado em pixel art.
// Dados em mountains.js. Carregue depois de atlas.js e lands-draw.js.
const mountainArt=(()=>{
 const cache=new Map(),{mix,dark,pale}=landArt
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
 const noise=(u,v)=>{const n=Math.sin(u*12.9898+v*78.233)*43758.5453;return n-Math.floor(n)}
 function relief(q){
  // Altura em cada ponto: um degrau de penhasco na borda e alguns picos com arestas.
  let s=q.id*7919+31;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<4;i++)R()
  const big=q.rx/250,H=(205+45*R())*(.55+.45*big),tops=[[-.05+.2*R(),.02+.16*R(),H]]
  for(let i=0;i<3+Math.round(big*5);i++){const a=i*1.3+R()*1.1,r=.38+.3*R();tops.push([r*Math.cos(a),r*Math.sin(a),H*(.4+.38*R())])}
  const cones=tops.map(([u,v,h])=>({x:u*q.rx,y:v*q.ry,h,s:1.5+.6*R(),a:R()*6,b:R()*6}))
  return (x,y)=>{
   const e=1-Math.hypot(x/q.rx,y/q.ry);if(e<=0)return 0
   // Paredão na base, com reentrâncias, e os picos por cima.
   const w=1+.5*Math.sin(x/23+q.id)*Math.sin(y/19+q.id*2)
   let h=Math.min(1,e/(.05+.05*w))*(34*(.6+.4*big)+13*Math.sin(x/31+q.id)*Math.sin(y/27))+Math.min(1,e/.45)*24
   for(const c of cones){const dx=x-c.x,dy=(y-c.y)*1.2,d=Math.hypot(dx,dy),t=Math.atan2(dy,dx),k=c.h-d*c.s*(1+.3*Math.sin(5*t+c.a)+.17*Math.sin(11*t+c.b)+.05*Math.sin(d/7));if(k>h)h=k}
   return h*Math.min(1,e/.08+.1)
  }
 }
 function paint(q){
  const Z=2,r=rules.mountains[q.range],hw=Math.ceil(Math.hypot(.84*q.rx,.54*q.ry)/Z)+2,hv=Math.ceil(Math.hypot(.42*q.rx,.65*q.ry)/Z)+2,up=146,W=hw*2,T=hv*2+up,cv=document.createElement('canvas');cv.width=W;cv.height=T
  const g=cv.getContext('2d'),img=g.createImageData(W,T),h=relief(q),det=.84*.65+.54*.42,inv=(u,v)=>[(u*.65+v*.54)/det,(v*.84-u*.42)/det]
  const base=rgb(r.base),light=rgb(r.light),accent=rgb(r.accent),deep=rgb(dark(r.base,.55)),snow=[240,246,252],mid=[],top=new Int32Array(W).fill(T)
  const put=(x,y,c,k=1)=>{const i=(y*W+x)*4;img.data[i]=c[0]*k;img.data[i+1]=c[1]*k;img.data[i+2]=c[2]*k;img.data[i+3]=255}
  const lerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
  for(let u=0;u<W;u++){
   // Da frente para o fundo: só aparece o que passa por cima do que já foi pintado.
   let front=null,back=null
   for(let v=hv*2;v>=0;v--){
    const X=(u-hw)*Z,Y=(v-hv)*Z,[x,y]=inv(X,Y);if((x/q.rx)**2+(y/q.ry)**2>=1)continue
    front??=v;back=v
    const a=h(x,y),y0=v+up-Math.round(a/Z);if(y0>=top[u])continue
    const slope=(h(x-5,y-2)-h(x+5,y+2))/10,steep=Math.hypot(slope,(h(x+2,y-5)-h(x-2,y+5))/10),speck=noise(u,v)
    // Luz do alto à esquerda, em cinco tons.
    const shade=Math.round((.6-slope*.3-((h(x+3,y-5)-h(x-3,y+5))/12)*-.07+speck*.09)*6)/6,s=Math.max(0,Math.min(1,shade));let c=s<.5?lerp(deep,base,s*2):lerp(base,light,(s-.5)*2)
    const strata=Math.round(a/9+Math.sin(x/40)*1.3)%4===0;if(strata&&steep>.35)c=lerp(c,deep,.28)
    const cap=r.cap
    if(cap==='neve'||cap==='gelo'){if(a>(cap==='gelo'?66:92)+18*Math.sin(x/23+y/17)&&steep<2.6)c=lerp(cap==='gelo'?accent:snow,[120,150,190],s<.42?.42:0)}
    else if(cap==='relva'||cap==='musgo'){if(a<118+26*Math.sin(x/29+y/19)&&steep<1.15)c=lerp(lerp(accent,deep,.25),accent,s)}
    else if(cap==='mesa'){const f=Math.floor(a/15)%3;c=lerp(c,f===0?accent:f===1?base:[120,48,36],.4)}
    else if(cap==='lava'){const w=Math.abs(Math.sin(x/21+Math.sin(y/17)*1.7));if(w<.09&&a>20)c=w<.045?[255,224,120]:accent;else if(a>120)c=lerp(c,[30,20,26],.5)}
    else if(cap==='cristal'){if(noise(u>>1,Math.round(a/7)*3+(v>>3))>.86&&a>26)c=accent;if(a>104)c=lerp(accent,[255,255,255],s*.5)}
    else if(cap==='osso'){if(Math.abs(Math.sin(x/15+y/40))<.14&&a>24)c=accent}
    else if(cap==='estrela'){if(a>96)c=lerp([90,86,150],accent,s*.75);if(speck>.985)c=[255,255,230]}
    for(let j=y0;j<Math.min(top[u],v+up+1);j++)put(u,j,c,j>y0+2?.84:1)
    top[u]=y0
   }
   mid[u]=front==null?null:(front+back)/2
  }
  g.putImageData(img,0,0)
  // Contorno escuro, como nas outras peças.
  const line=g.getImageData(0,0,W,T),A=(x,y)=>x>=0&&y>=0&&x<W&&y<T&&line.data[(y*W+x)*4+3];g.fillStyle='#14121f';for(let x=0;x<W;x++)for(let y=0;y<T;y++)if(A(x,y)&&!(A(x-1,y)&&A(x+1,y)&&A(x,y-1)&&A(x,y+1)))g.fillRect(x,y,1,1)
  return {cv,Z,hw,hv,up,mid,W,T}
 }
 let fresh=0
 function get(q,t){
  let m=cache.get(q.id)
  // Um maciço novo por quadro, para não travar quem chega andando.
  if(!m){if(t===fresh)return null;fresh=t;m=paint(q);if(cache.size>14)cache.delete(cache.keys().next().value);cache.set(q.id,m)}
  return m
 }
 return {get,relief}
})()
const mountainFade=new Map()
function mountainObjects(t){
 if(p.room||p.match||state.war)return []
 const list=[],[pu,pv]=project(p.x,p.y)
 for(const q of rules.peaks){
  if(Math.abs(q.x-p.x)>1000||Math.abs(q.y-p.y)>900)continue
  const [u,v]=project(q.x,q.y),hu=Math.hypot(.84*q.rx,.54*q.ry),hv=Math.hypot(.42*q.rx,.65*q.ry);if(Math.abs(u-pu)>world.width/2+hu+20||v-pv>world.height/2+hv+250||pv-v>world.height/2+hv+20)continue
  const m=mountainArt.get(q,t);if(!m)continue
  const at=k=>m.mid[Math.max(0,Math.min(m.W-1,k))]
  // Fica translúcida quando o herói passa por trás.
  const col=Math.round((pu-u)/m.Z)+m.hw,hidden=at(col)!=null&&Math.abs(pu-u)<hu&&pv<v+(at(col)-m.hv)*m.Z&&pv>v-290,old=mountainFade.get(q.id)??1,alpha=old+((hidden?.38:1)-old)*.12;mountainFade.set(q.id,alpha)
  // Em tiras: cada uma entra na ordem certa em relação a quem anda em volta.
  const n=10,w=Math.ceil(m.W/n)
  for(let i=0;i<n;i++){const a=i*w,b=Math.min(m.W,a+w),c0=at((a+b)>>1);if(c0==null)continue
   const dy=(c0-m.hv)*m.Z,[x,y]=inverse(u+(a+b-m.W)*m.Z/2,v+dy)
   list.push({x,y,wide:300,low:320,service:true,paint(U,V){c.globalAlpha=alpha;c.drawImage(m.cv,a,0,b-a,m.T,Math.round(u-m.hw*m.Z+a*m.Z),Math.round(v-(m.hv+m.up)*m.Z),(b-a)*m.Z,m.T*m.Z);c.globalAlpha=1}})
  }
  // Vida nos picos: neve ao vento, brasa, pássaros.
  const r=rules.mountains[q.range];if(!calmMotion.matches&&q.rx>200)list.push({...toWorld(u,v+hv*.9),wide:300,low:320,service:true,paint(){c.globalAlpha=.7*alpha;const top=v-232
   if(['neve','gelo'].includes(r.cap))for(let i=0;i<14;i++){const k=(t/2600+i/14)%1;box(u-20+k*110+i%5*7,top+i%4*9+Math.sin(k*7+i)*9,3,1,'#ffffff')}
   else if(r.cap==='lava')for(let i=0;i<9;i++){const k=(t/3300+i/9)%1;oval(u+Math.sin(i*2+k*4)*13,top-k*55,4+k*11,3+k*8,i%3?'#5a4a5088':'#ff8a3a55')}
   else if(r.cap==='estrela'||r.cap==='cristal')for(let i=0;i<7;i++){c.globalAlpha=alpha*Math.max(0,Math.sin(t/500+i*2));box(u-60+i*21,top+30+i%3*19,3,3,r.accent)}
   else for(let i=0;i<3;i++){const k=t/2700+i*2.1,x=u+95*Math.cos(k),y=top-9+27*Math.sin(k),f=Math.round(Math.sin(t/110+i)*4);c.strokeStyle='#1c1824';c.lineWidth=2;c.beginPath();c.moveTo(x-8,y-f);c.lineTo(x,y);c.lineTo(x+8,y-f);c.stroke()}
   c.globalAlpha=1}})
 }
 return list
}
var toWorld=(u,v)=>{const [x,y]=inverse(u,v);return {x,y}}
// Pedras soltas e sombra na base, junto do chão.
function mountainFloor(){
 if(p.room||p.match||state.war)return
 c.save();c.transform(.84,.42,-.54,.65,0,0)
 for(const q of rules.peaks)if(Math.abs(q.x-p.x)<1000&&Math.abs(q.y-p.y)<900){const r=rules.mountains[q.range];for(const [k,f] of [[1.15,'22'],[1.07,'44']]){c.fillStyle=landArt.dark(r.base,.5)+f;c.beginPath();c.ellipse(q.x,q.y,q.rx*k,q.ry*k,0,0,7);c.fill()}for(let i=0;i<34;i++){const a=i*2.399,k=1.04+(i*37%17)/100;c.fillStyle=i%3?r.base:r.light;c.fillRect(q.x+q.rx*k*Math.cos(a),q.y+q.ry*k*Math.sin(a),6+i%4*2,5+i%3*2)}}
 c.restore()
}
function mountainMini(ctx,w,h,x,y,z){
 for(const q of rules.peaks)if(Math.abs(q.x-x)<w*z&&Math.abs(q.y-y)<h*z){const r=rules.mountains[q.range];ctx.fillStyle='#14121f';ctx.beginPath();ctx.ellipse(w/2+(q.x-x)/z,h/2+(q.y-y)/z,q.rx/z+1,q.ry/z+1,0,0,7);ctx.fill();ctx.fillStyle=r.light;ctx.beginPath();ctx.ellipse(w/2+(q.x-x)/z,h/2+(q.y-y)/z,q.rx/z,q.ry/z,0,0,7);ctx.fill();ctx.fillStyle=r.base;ctx.beginPath();ctx.ellipse(w/2+(q.x-x)/z+1,h/2+(q.y-y)/z+1,q.rx/z*.7,q.ry/z*.7,0,0,7);ctx.fill()}
 ctx.font='bold 13px Arial';ctx.fillStyle='#ffdc72';for(const g of rules.deep.mouths)if(Math.abs(g.x-x)<w*z/2&&Math.abs(g.y-y)<h*z/2)ctx.fillText('▼',w/2+(g.x-x)/z-5,h/2+(g.y-y)/z+5)
}
// No mapa do mundo: cordilheira desenhada e bocas com o nível.
function mountainChart(g,regions){
 g.save();for(const q of rules.peaks){if(!regions.includes(rules.province(q.x,q.y)))continue;const r=rules.mountains[q.range];for(const [dx,k] of [[-.45,.62],[.42,.7],[0,1]]){const w=q.rx*.62*k,h=q.rx*.95*k,x=q.x+q.rx*dx,y=q.y+q.ry*.7;g.fillStyle='#14121f';g.beginPath();g.moveTo(x-w-9,y+6);g.lineTo(x,y-h-13);g.lineTo(x+w+9,y+6);g.fill();g.fillStyle=r.light;g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.fill();g.fillStyle=r.base;g.beginPath();g.moveTo(x+w*.12,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.fill();g.fillStyle=r.accent;g.beginPath();g.moveTo(x-w*.33,y-h*.67);g.lineTo(x,y-h);g.lineTo(x+w*.33,y-h*.67);g.lineTo(x+w*.1,y-h*.75);g.lineTo(x-w*.08,y-h*.6);g.fill()}}
 g.textAlign='center';for(const m of rules.deep.mouths){if(!regions.includes(rules.province(m.x,m.y)))continue;g.fillStyle='#14121f';g.beginPath();g.arc(m.x,m.y,62,0,7);g.fill();g.strokeStyle='#ffdc72';g.lineWidth=9;g.stroke();g.fillStyle='#ffdc72';g.font='bold 68px Arial';g.fillText('▼',m.x,m.y+25)}g.restore()
}
const mountainNotes=z=>[...new Set(rules.peaks.filter(q=>rules.province(q.x,q.y)===z).map(q=>rules.mountains[q.range].name))].map(n=>'▲ '+n).concat(rules.deep.mouths.filter(m=>rules.province(m.x,m.y)===z).map(m=>'▼ '+m.name+' · nível '+m.level+' · '+Math.round(m.x)+', '+Math.round(m.y)+' · leva a '+rules.deep.islands[m.isle].name))
