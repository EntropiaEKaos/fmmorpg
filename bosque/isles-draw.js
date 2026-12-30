// Arquipélago Corsário durante o jogo: mar, ilhas, navios, bichos, convés, expedições e painéis.
{const S=rules.isles;rooms[S.room]=rules.roomName(S.room);S.ships.forEach((s,i)=>{rooms[S.deck+i*2]=rooms[S.deck+i*2+1]=s.name})}
const seaRoom=()=>!!p&&rules.atSea(p.room),inIsles=()=>!!p&&rules.inRealm(p.room)
const onDeck=()=>seaRoom()&&!inIsles()&&p.room<rules.realmTools.EXPEDITION
const seaOutdoors=()=>seaRoom()&&p.room<rules.realmTools.EXPEDITION
// Reino onde o herói está. Fora do mar, vale o Arquipélago.
const seaRealm=()=>p&&rules.realm(p.room)||rules.isles
// Cada continente registra aqui as próprias funções de desenho. O Arquipélago é o padrão deste arquivo.
const realmDraw={},realmArt=()=>realmDraw[seaRealm().key],tallBosses=new Set(['rei','tianlong'])
const seaLights=()=>{const e=state.isle?.event,slot=state.isle?.slot,S=seaRealm();return e&&!e.done&&Number.isInteger(slot)&&S.lightsAt&&S.events.find(a=>a.kind===e.kind)?.lights?S.lightsAt(slot).filter(q=>!state.isle.lights.includes(q.i)):[]}
const seaNight=t=>seaRealm().eternal??Math.max(0,-Math.sin(t/90000))
// Chuva passa pelo arquipélago por dois minutos a cada nove.
const seaStorm=t=>{if(seaRealm().dry)return 0;const k=t%540000;return k>120000?0:Math.min(1,k/9000,(120000-k)/9000)}
const seaPatterns=new Map()
function seaPattern(z,i){
 const key=z.ground+i
 if(!seaPatterns.has(key))seaPatterns.set(key,c.createPattern(landScene.tile({...z,i}),'repeat'))
 return seaPatterns.get(key)
}
const seaWater={ground:'agua',base:'#125a78',light:'#1f86a0',accent:'#c0fff8',props:[]},seaDark={ground:'agua',base:'#1a3444',light:'#2c5664',accent:'#9affea',props:[]}
const seaSand={ground:'duna',base:'#c8a870',light:'#ecd49c',accent:'#fff0c0',props:[]},seaPlank={ground:'tabua',base:'#7a5236',light:'#a87c50',accent:'#ffe0a0',props:[]}
const ghostPlank={ground:'tabua',base:'#3c4c54',light:'#58707a',accent:'#9affea',props:[]},seaCarpet={ground:'laje',base:'#4a2a4a',light:'#74466a',accent:'#ffd86a',props:[]},seaSalt={ground:'laje',base:'#4a6478',light:'#8aa8b8',accent:'#e8fcff',props:[]}
const islePaths=new Map()
function islePath(z,k){
 const key=(z.name||'costa')+'/'+k
 if(!islePaths.has(key)){const path=new Path2D();for(let i=0;i<90;i++)path.lineTo(...rules.realmTools.shore(z,i*Math.PI/45,k));path.closePath();islePaths.set(key,path)}
 return islePaths.get(key)
}
const isoWorld=()=>c.transform(.84,.42,-.54,.65,0,0)
function seaWaves(t,color,n=70,speed=0){
 const storm=1+seaStorm(t)
 for(let i=0;i<n;i++){
  const u=((i*197.3-t*speed+p.x*.9)%1200+1200)%1200-600,v=((i*131.7+t*.006*storm-p.y*.9)%1100+1100)%1100-550
  const x=inIsles()?Math.floor((p.x-600)/1200)*1200+((i*197.3+t*.004)%1200):u,y=inIsles()?Math.floor((p.y-550)/1100)*1100+((i*131.7+t*.007*storm)%1100):v
  for(const [a,b] of inIsles()?[[0,0],[1200,0],[0,1100],[1200,1100]]:[[0,0]]){
   const X=x+a,Y=y+b
   if(Math.abs(X-p.x)>640||Math.abs(Y-p.y)>560)continue
   c.globalAlpha=(.2+.22*Math.sin(t/520+i))*storm;c.fillStyle=color;c.fillRect(X,Y,9+i%16,2);if(i%3===0)c.fillRect(X+5,Y+4,6+i%7,1)
  }
 }
 c.globalAlpha=1
}
function seaFloor(t){
 const S=rules.isles
 c.save();isoWorld()
 const D=realmArt();if(D){(inIsles()?D.floor:onDeck()?D.deckFloor:D.hallFloor)(t);c.restore();return}
 if(!inIsles())return void(onDeck()?deckFloor(t):hallFloor(t),c.restore())
 c.fillStyle=seaPattern(seaWater,1200);c.fillRect(p.x-760,p.y-700,1520,1400)
 seaWaves(t,'#c8fbff')
 const near=S.islands.filter(z=>Math.abs(z.x-p.x)<z.rx+720&&Math.abs(z.y-p.y)<z.ry+680),tide=Math.sin(t/2600)
 c.lineJoin='round';c.lineCap='round'
 const bars=S.bars.filter(([x,y,u,v])=>Math.min(x,u)-p.x<760&&p.x-Math.max(x,u)<760&&Math.min(y,v)-p.y<700&&p.y-Math.max(y,v)<700)
 const line=([x,y,u,v],w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 // Raso, espuma que vai e volta com a maré, praia e miolo da ilha.
 for(const b of bars)line(b,104,'#3ab0b844')
 for(const z of near){c.fillStyle='#3ab0b83c';c.fill(islePath(z,1.2));c.fillStyle='#62d0cc4c';c.fill(islePath(z,1.09))}
 for(const b of bars){line(b,60+tide*4,'#e8fffa99');line(b,54,seaPattern(seaSand,1201))}
 for(const z of near){
  c.strokeStyle='#f0fffccc';c.lineWidth=7+3*tide;c.stroke(islePath(z,1))
  c.globalAlpha=.35+.3*Math.sin(t/1300+z.i);c.lineWidth=2;c.setLineDash([26,17]);c.lineDashOffset=-(t/90%43);c.stroke(islePath(z,1.05));c.setLineDash([]);c.globalAlpha=1
  c.fillStyle=seaPattern(seaSand,1201);c.fill(islePath(z,.99))
  c.strokeStyle='#8a6a4455';c.lineWidth=5;c.stroke(islePath(z,.985))
  c.fillStyle=seaPattern(z,1210+z.i);c.fill(islePath(z,.84));c.strokeStyle=z.light+'99';c.lineWidth=6;c.stroke(islePath(z,.84))
 }
 // Enseadas rasas dos naufrágios, com substrato firme para a locomoção isométrica.
 for(const q of S.salvage||[])if(near.includes(S.islands[q.isle])){
  const cx=(q.x+q.cache.x)/2,cy=(q.y+q.cache.y)/2,active=state.isle?.salvage?.active?.i===q.i
  c.save();c.translate(cx,cy);c.rotate(-.42);c.beginPath();c.ellipse(0,0,83,51,0,0,Math.PI*2)
  c.fillStyle=active?'#195b77':'#48a3a8';c.fill();c.strokeStyle='#93e8df';c.lineWidth=4;c.stroke();c.clip()
  for(let i=0;i<42;i++){const x=(i*37)%166-83,y=(i*17)%102-51;c.fillStyle=i%3?'#bae9de55':'#17405a66';c.fillRect(x,y,8,2)}
  for(let j=0;j<12;j++){const a=j*.53+q.i,r=33+j%4*9;c.fillStyle='#85eee155';c.fillRect(Math.cos(a)*r+Math.sin(t/300+j)*7,Math.sin(a)*r*.65,7,2)}
  c.restore()
 }
 if(near.includes(S.islands[0])){
  // Ruas da Baía e o píer.
  c.lineWidth=30;c.strokeStyle=seaPattern({ground:'laje',base:'#8a7450',light:'#b89c6c',accent:'#ffe0a0',props:[]},1230)
  c.beginPath();for(const [x,y] of [[-150,-30],[165,-40],[10,-130],[-215,100],[185,105],[40,240]]){c.moveTo(20,50);c.lineTo(x,y)}c.stroke()
  const [x,y,u,v,w]=S.pier;c.fillStyle='#0a263466';c.fillRect(x-w+7,y+9,w*2,v-y+22);c.fillStyle='#4a3020';c.fillRect(x-w-3,y,w*2+6,v-y+20);c.fillStyle=seaPattern(seaPlank,1231);c.fillRect(x-w,y,w*2,v-y+17)
 }
 c.restore()
 // Sombras das nuvens.
 c.save();c.globalAlpha=.09
 for(let i=0;i<5;i++){const [x,y]=project(Math.round(p.x/900)*900+((i*413+t*.012)%1800)-900,Math.round(p.y/900)*900+((i*287+t*.007)%1800)-900);c.fillStyle='#041420';c.beginPath();c.ellipse(x,y,150+i*22,56+i*8,0,0,7);c.fill()}
 c.restore()
}

// ---- Rotas dos navios: caminho pela água, calculado uma vez.
let seaLanes=null
function lanes(){
 if(seaLanes)return seaLanes
 const S=rules.isles,G=70,N=60,id=(i,j)=>i*N+j,at=k=>[(Math.floor(k/N)-N/2)*G,(k%N-N/2)*G]
 const wet=[];for(let k=0;k<N*N;k++){const [x,y]=at(k);wet[k]=Math.hypot(x-100,y-400)>260&&!S.islands.some(z=>S.on(z,x,y,1.28))&&!S.bars.some(([a,b,u,v])=>{const f=Math.max(0,Math.min(1,((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2)));return Math.hypot(x-a-(u-a)*f,y-b-(v-b)*f)<90})}
 // Só vale o mar aberto: enseadas fechadas por ilhas e restingas ficam de fora.
 const sea=new Set([0]);for(const k of sea)for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=Math.floor(k/N)+u,y=k%N+v;if(x>=0&&y>=0&&x<N&&y<N&&wet[id(x,y)])sea.add(id(x,y))}
 for(let k=0;k<N*N;k++)wet[k]&&=sea.has(k)
 const snap=(x,y)=>{let best=0,d=Infinity;for(let k=0;k<N*N;k++)if(wet[k]){const [u,v]=at(k),n=Math.hypot(u-x,v-y);if(n<d){d=n;best=k}}return best}
 const way=(a,b)=>{
  const from=new Map([[a,-1]]),q=[a]
  for(let h=0;h<q.length&&!from.has(b);h++){const k=q[h],i=Math.floor(k/N),j=k%N;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=i+u,y=j+v,n=id(x,y);if(x<0||y<0||x>=N||y>=N||!wet[n]||from.has(n))continue;from.set(n,k);q.push(n)}}
  const out=[];for(let k=b;k>=0&&k!=null;k=from.get(k))out.unshift(at(k));return out
 }
 const loop=(stops,ship,speed,lag=0)=>{
  const keys=stops.map(s=>snap(...s)),pts=keys.flatMap((k,i)=>way(k,keys[(i+1)%keys.length]).slice(0,-1))
  const soft=pts.map((_,i)=>[0,1].map(q=>{let n=0;for(let j=-2;j<=2;j++)n+=pts[(i+j+pts.length)%pts.length][q];return n/5}))
  const len=[0];for(let i=0;i<soft.length;i++){const a=soft[i],b=soft[(i+1)%soft.length];len.push(len[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  return {ship,speed,lag,pts:soft,len,total:len.at(-1)}
 }
 const patrol=[[-300,-420],[430,-420],[380,280],[640,1000],[-20,560],[-560,130]]
 seaLanes=[loop([[40,470],[-560,130],[-1500,420],[-600,1250],[-20,560]],'dama',.026),loop([[560,430],[1700,-300],[1500,900],[640,1000]],'mercante',.022),loop(patrol,'corsario',.034),loop(patrol,'coroa',.034,-330),loop([[-300,-420],[-1400,-600],[-350,-1300],[500,-1250],[430,-420]],'fantasma',.017)]
 return seaLanes
}
function laneAt(r,t){
 const d=((t*r.speed+r.lag)%r.total+r.total)%r.total;let i=0;while(r.len[i+1]<=d)i++
 const a=r.pts[i],b=r.pts[(i+1)%r.pts.length],f=(d-r.len[i])/(r.len[i+1]-r.len[i]||1)
 return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,dx:b[0]-a[0],dy:b[1]-a[1]}
}
function paintShip(name,x,y,t,{left=false,moving=false,k=1,ghost=false}={}){
 const {image,foot}=isleArt.ship(name,k),bob=Math.round(Math.sin(t/700+x*.01)*2*(1+seaStorm(t))),s=left?-1:1
 c.save();c.globalAlpha=.4;oval(x,y+3,96*k,13*k,'#06202e');c.globalAlpha=moving?.7:.35
 for(let i=0;i<(moving?9:4);i++)oval(x-s*(62+i*(moving?13:5)+t/60%13)*k,y+Math.sin(i*2+t/300)*4,(9-i*.6)*k,2,'#e8ffff')
 c.restore();c.save();c.translate(x,y+bob+4);c.scale(s,1);if(ghost)c.globalAlpha=.55+.15*Math.sin(t/900)
 if(!calmMotion.matches)c.rotate(Math.sin(t/1100+x*.004)*.014*(1+2*seaStorm(t)))
 landScene.paint(image,0,0,foot);c.restore()
 if(ghost)glow(x,y-50,95,'#7affdd2c')
 if(seaNight(t)>.1){glow(x-s*70*k,y-34*k+bob,24*k,'#ffc85a99');if(!ghost)glow(x+s*20*k,y-40*k+bob,18*k,'#ffc85a66')}
}

// ---- Fauna de cenário, só visual.
function seaLife(t){
 const list=[],S=rules.isles,wet=(x,y)=>!S.islands.some(z=>S.on(z,x,y,1.12))
 const X=Math.round(p.x/420),Y=Math.round(p.y/420)
 for(let i=X-2;i<=X+2;i++)for(let j=Y-2;j<=Y+2;j++){
  const seed=Math.abs(Math.sin(i*127.1+j*311.7)*43758.5)%1,x=i*420+seed*260-130,y=j*420+(seed*977%1)*260-130
  // Gaivotas em círculo.
  if(seed<.55){
   const k=t/(2600+seed*1800)+seed*9,u=x+110*Math.cos(k),v=y+80*Math.sin(k),flap=Math.sin(t/110+seed*40)*(Math.sin(t/1700+seed*9)>0?1:.15)
   list.push({x:u,y:v,service:true,paint:(a,b)=>{const h=74+seed*30;c.globalAlpha=.22;oval(a,b,7,2,'#04141c');c.globalAlpha=1;for(const q of [-1,1])for(let n=0;n<8;n++)box(a+q*n,b-h-Math.round(flap*n*.7)+(n>5?1:0),2,2,n>5?'#5a6474':'#fff');box(a-2,b-h,5,3,'#fff');box(a+3,b-h+1,3,1,'#f0a83c')}})
  }
  if(!wet(x,y))continue
  // Golfinhos saltam; peixes passam em cardume; de vez em quando, uma baleia.
  const kind=seed*13%1,cycle=9000+seed*9000,at=(t+seed*50000)%cycle
  if(kind<.4&&at<1500)for(let n=0;n<2;n++){
   const f=at/1500-n*.16;if(f<0||f>1)continue
   list.push({x:x+(f-.5)*120+n*22,y:y+n*16,service:true,paint:(a,b)=>{const h=Math.sin(f*Math.PI)*34;c.save();c.translate(a,b-h);c.rotate((f-.5)*1.9+.35);oval(0,0,13,5,'#3a6a8a');oval(1,2,10,3,'#a8c8d8');box(11,-1,7,3,'#3a6a8a');box(-2,-8,5,5,'#2f5874');box(-17,-3,5,7,'#2f5874');box(9,-2,2,2,'#0a1620');c.restore();if(f<.2||f>.8)for(let m=0;m<6;m++)box(a+m*5-13,b-Math.abs(Math.sin(m+f*20))*9,2,3,'#e8ffff')}})
  }
  if(kind>=.4&&kind<.85)list.push({x:x+Math.sin(t/3000+seed*9)*70,y:y+Math.cos(t/4100+seed*7)*50,service:true,floor:true,paint:(a,b)=>{c.globalAlpha=.32;for(let n=0;n<7;n++)oval(a+Math.cos(n*2.4)*17+Math.sin(t/300+n)*3,b+Math.sin(n*2.4)*9,4,2,n%3?'#062838':'#ffb06a');c.globalAlpha=1}})
  if(kind>=.85){const f=(t+seed*50000)%26000/7000;if(f<1)list.push({x,y,wide:90,service:true,paint:(a,b)=>{const up=Math.sin(f*Math.PI);c.save();c.beginPath();c.rect(a-80,b-120,160,120);c.clip();oval(a,b+22-26*up,52,25,'#2c4a64');oval(a-6,b+18-26*up,38,14,'#40667f');c.restore();for(let n=0;n<12;n++)oval(a-54+n*10,b+Math.sin(n+t/200)*2,7,2,'#d8f8ff');if(f>.3&&f<.75)for(let n=0;n<16;n++){const q=(n/16+t/700)%1;box(a-18+(n%5-2)*q*8,b-26-q*44+q*q*20,3,3,'#e8ffff')}}})}
 }
 // Caranguejos de praia fogem de quem chega perto.
 for(const z of S.islands){
  if(Math.abs(z.x-p.x)>z.rx+500||Math.abs(z.y-p.y)>z.ry+500)continue
  for(let i=0;i<9;i++){
   let a=i*.7+z.seed+.1*Math.sin(t/2200+i),[x,y]=S.shore(z,a,.92),d=Math.hypot(x-p.x,y-p.y),scare=Math.max(0,1-d/95)
   if(scare){a+=(Math.atan2((y-p.y)/z.ry,(x-p.x)/z.rx)>a%6.283?1:-1)*scare*.18;[x,y]=S.shore(z,a,.92+scare*.06)}
   list.push({x,y,service:true,paint:(u,v)=>{const s=Math.round(Math.sin(t/(scare?40:160)+i));oval(u,v-3,5,3,i%2?'#e0604a':'#f0903a');for(const q of [-1,1]){box(u+q*6-1,v-5+s*q,3,3,'#f0a860');box(u+q*4,v-1,2,2,'#8a3a2c');box(u+q*2,v-7,1,2,'#1a1424')}}})
  }
 }
 return list
}
const islandProps=new Map()
function propsOf(z){
 if(islandProps.has(z.i))return islandProps.get(z.i)
 const S=rules.isles,random=(()=>{let s=z.i*7919+7;return()=>(s=s*16807%2147483647)/2147483647})(),list=[]
 const busy=[...(S.salvage||[]).filter(q=>q.isle===z.i).flatMap(q=>[[q.x,q.y],[q.cache.x,q.cache.y]]),...S.ferries.flatMap(f=>[f.from,f.to]),...Object.values(S.gates).filter(g=>g.isle===z.i).map(g=>[g.x,g.y]),...S.treasures.filter(q=>q.isle===z.i).map(q=>[q.x,q.y])]
 for(let k=0;k<400&&list.length<(z.i?19:14);k++){
  const a=random()*6.283,r=.25+random()*.62,x=Math.round(z.x+z.rx*r*Math.cos(a)),y=Math.round(z.y+z.ry*r*Math.sin(a))
  if(!S.open(x,y)||busy.some(q=>Math.hypot(q[0]-x,q[1]-y)<75)||list.some(q=>Math.hypot(q.x-x,q.y-y)<66)||z.colossus&&Math.hypot(z.x-x,z.y-y)<120)continue
  if(!z.i&&(Math.hypot(x,y-40)<150||S.folk.some(n=>[...n.day,...n.night].some(q=>Math.hypot(q[0]-x,q[1]-y)<46))||S.buildings.some(b=>Math.hypot(b[1]-x,b[2]-y)<90)||Math.abs(x-40)<60&&y>100))continue
  list.push({x,y,k:list.length})
 }
 const out=list.map(q=>({x:q.x,y:q.y,paint:(x,y)=>{
  const name=z.props[q.k%z.props.length],sway=['palma','carvalho','salgueiro','junco','bandeira'].includes(name)&&!calmMotion.matches
  c.save();c.translate(x,y);if(sway)c.transform(1,0,Math.sin(state.now/900+q.x*.02)*(.025+.06*seaStorm(state.now)),1,0,0);landScene.paint(landScene.prop(z,name,q.k),0,0,8);c.restore()
  if(['vulcao','parraios','totem','lapide'].includes(name))glow(x,y-28,26+4*Math.sin(state.now/420+q.k),z.accent+'44')
 }}))
 islandProps.set(z.i,out);return out
}
function speech(x,y,text){
 c.font='11px Arial';const w=c.measureText(text).width+12;box(x-w/2-1,y-17,w+2,17,ink);box(x-w/2,y-16,w,15,'#fff6dc');box(x-3,y-1,6,4,'#fff6dc');c.textAlign='center';c.fillStyle='#2a2030';c.fillText(text,x,y-5)
}
function islesFolk(t){
 const S=seaRealm()
 return S.folk.map((n,i)=>{const at=S.folkAt(n,t);return {...at,n,service:true,paint(x,y){
  const heading=at.moving?Math.atan2(.42*at.dx+.65*at.dy,.84*at.dx-.54*at.dy):Math.PI/2
  oval(x,y,11,4,'#08101f77');landScene.walkPerson(n.kind,n.k,at.x,at.y,x,y,t,'realm-folk:'+n.id,1.25,heading)
  if(!at.isDay&&i%2===0){glow(x+13,y-14,26,'#ffc85a77');box(x+12,y-17,4,6,'#ffd86a')}
  const talk=(t+i*3700)%17000,near=Math.hypot(at.x-p.x,at.y-p.y)<62
  if(near)title(x,y-49,'[P] '+n.name,'#89ffbf');else title(x,y-49,n.name,'#ffe9b0')
  if(talk<3600)speech(x,y-60,n.lines[Math.floor((t+i*3700)/17000)%n.lines.length])
 }}})
}
function seaObjects(t,npcTime=t){
 const S=rules.isles
 const D=realmArt();if(D)return [...(onDeck()?D.deckObjects:inIsles()?D.objects:D.hallObjects)(t,npcTime),...realmExit(t)]
 if(onDeck())return deckObjects(t,npcTime)
 if(!inIsles())return hallObjects(t)
 const list=[...seaLife(t)],e=state.isle?.event,far=(x,y,n=760)=>Math.abs(x-p.x)>n||Math.abs(y-p.y)>n
 for(const z of S.islands)if(!far(z.x,z.y,1050))for(const o of propsOf(z))if(!far(o.x,o.y))list.push(o)
 const fleet=lanes().map(r=>({r,...laneAt(r,t)}))
 for(const {r,x,y,dx,dy} of fleet)if(!far(x,y,900))list.push({x,y,wide:140,service:true,paint:(u,v)=>paintShip(r.ship,u,v,t,{left:.84*dx-.54*dy<0,moving:true,ghost:r.ship==='fantasma'})})
 // Corsários e a Coroa trocam tiros quando navegam perto.
 const [a,b]=[fleet[2],fleet[3]],duel=t%7000
 if(duel<1500&&Math.hypot(a.x-b.x,a.y-b.y)<560&&!far(a.x,a.y,900)){
  const f=duel/1100,from=Math.floor(t/7000)%2?a:b,to=from===a?b:a,x=from.x+(to.x-from.x)*Math.min(1,f)*.86,y=from.y+(to.y-from.y)*Math.min(1,f)*.86
  list.push({x,y,service:true,paint:(u,v)=>{if(f<1){oval(u,v-20-Math.sin(f*Math.PI)*46,3,3,'#141420')}else for(let i=0;i<10;i++)box(u-16+i*4,v-Math.abs(Math.sin(i+f*9))*26*(1.4-f)*2.4,3,6,'#d8f8ff')}})
  if(f<.45)list.push({x:from.x,y:from.y+1,service:true,paint:(u,v)=>{for(let i=0;i<6;i++)oval(u-20+i*8,v-22-f*24-i%2*6,7+f*12,5+f*8,'#e8e4dc88')}})
 }
 if(!far(0,0,1050)){
  for(const [name,x,y,w,h] of S.buildings)list.push({x,y:y+h,wide:90,paint:(u,v)=>{
   oval(u,v,w,12,'#08101f66');const {image,foot}=isleArt.building(name);landScene.paint(image,u,v,foot);const night=seaNight(t)
   if(night>.05&&name!=='estaleiro')for(const q of [-26,20])glow(u+q,v-22,28*night+6,'#ffc04a88')
   if(name==='taverna')for(let i=0;i<4;i++){const k=(t/2600+i/4)%1;c.globalAlpha=.4*(1-k);oval(u+41+k*22,v-140-k*40,5+k*9,4+k*6,'#d8d4cc')}
   if(name==='mercado'&&e?.kind==='mercador')title(u,v-66,'⚓ Mercante no porto','#9affea');c.globalAlpha=1
  }})
  list.push({x:88,y:330,wide:140,service:true,paint:(u,v)=>paintShip('dama',u+118,v+16,t)})
  if(e?.kind==='mercador')list.push({x:-8,y:330,wide:140,service:true,paint:(u,v)=>paintShip('mercante',u-104,v+4,t,{left:true})})
  // Crianças e um cachorro correm na areia; roupa no varal.
  const k=npcTime/2300;for(let i=0;i<3;i++){const x=-60+95*Math.cos(k*(i===2?1.15:.7)+i),y=150+34*Math.sin(k*(i===2?1.15:.7)+i);if(seaNight(t)<.3)list.push({x,y,service:true,paint:(u,v)=>{oval(u,v,8,3,'#08101f66');if(i<2)landScene.walkPerson('crianca',0,x,y,u,v,npcTime,'corsair-child:'+i,1.1);else{const s=Math.round(Math.sin(t/70)*2),q=-Math.sin(k*1.15+2)*.84-.2*Math.cos(k*1.15+2)>0?1:-1;box(u-7,v-9,14,6,'#c89058');box(u+q*7-3,v-13,6,6,'#c89058');box(u-6+s,v-3,3,3,'#8a5c34');box(u+4-s,v-3,3,3,'#8a5c34');box(u-q*9,v-12+s,2,5,'#c89058')}}})}
  list.push(...islesFolk(npcTime))
 }
 if(e?.kind==='abordagem'&&!e.done){const z=S.islands[e.isle],[x,y]=S.shore(z,2.3,1.3);if(!far(x,y,900))list.push({x,y,wide:140,service:true,paint:(u,v)=>paintShip('corsario',u,v,t)})}
 for(const f of S.ferries)for(const [q,to] of [[f.from,f.b],[f.to,f.a]])if(!far(...q)){
  const near=Math.hypot(q[0]-p.x,q[1]-p.y)<=42
  list.push({x:q[0],y:q[1],ferry:f.i,service:true,paint:(u,v)=>{oval(u,v,28,7,'#0a263466');const {image,foot}=isleArt.boat();landScene.paint(image,u,v+Math.round(Math.sin(t/600+u)),foot);box(u+24,v-32,3,32,'#6a4630');box(u+13,v-37,27,11,ink);box(u+14,v-36,25,9,'#a8784a');title(u,v-41,(near?'[P] ':'⛵ ')+S.islands[to].name,near?'#89ffbf':'#ffe9b0')}})
 }
 for(const s of S.treasures)if(!far(s.x,s.y)){
  const done=state.isle?.digs.includes(s.i),near=Math.hypot(s.x-p.x,s.y-p.y)<=34
  list.push({x:s.x,y:s.y,service:true,paint:(u,v)=>{oval(u,v,15,6,done?'#3a2c1c':'#8a6a3c');if(done)return oval(u,v+1,10,3,'#1c140c');for(let i=-7;i<=7;i++){box(u+i,v+i*.45,3,2,'#c03a2c');box(u-i,v+i*.45,3,2,'#c03a2c')}if(Math.sin(t/260+s.i)>.7)glow(u+6,v-8,9,'#ffe07a');if(near)title(u,v-18,'[P] Cavar','#89ffbf')}})
 }
 for(const q of S.salvage||[])if(!far(q.x,q.y)){
  const v=state.isle?.salvage,done=v?.found.includes(q.i),active=v?.active?.i===q.i,near=Math.hypot(q.x-p.x,q.y-p.y)<=42
  list.push({x:q.x,y:q.y,wide:90,service:true,paint:(u,w)=>{
   oval(u,w,43,13,'#06232f88');const {image,foot}=isleArt.wreck();landScene.paint(image,u,w,foot,.64)
   glow(u,w-25,34,'#58f4f044');title(u,w+16,done?'✓ '+q.wreck:(near?'[P] ':'⚓ ')+q.wreck,done?'#b0d7bc':'#d5fff1')
  }})
  if(active)list.push({x:q.cache.x,y:q.cache.y,service:true,paint:(u,w)=>{
   oval(u,w,17,6,'#062d44aa');glow(u,w-5,32,'#a4ffcc88')
   box(u-12,w-13,24,15,'#18293a');box(u-10,w-11,20,11,'#b48040');box(u-10,w-6,20,2,'#ffe49d');box(u-3,w-9,6,8,'#e5c982')
   for(let j=0;j<4;j++){const k=(t/500+j/4)%1;oval(u+Math.sin(j*4)*8,w-12-k*30,2,2,'#c3fff0')}
   title(u,w-26,'◆ '+q.name,'#e3ffcf')
  }})
 }
 for(const [id,g] of Object.entries(S.gates))if(!far(g.x,g.y,900))list.push({x:g.x,y:g.y,wide:120,paint:(u,v)=>{
  const {image,foot}=id==='galeao'?isleArt.wreck():isleArt.altar(),near=Math.hypot(g.x-p.x,g.y-p.y)<=95
  oval(u,v,70,14,'#08101f66');landScene.paint(image,u,v,foot);glow(u,v-46,74+8*Math.sin(t/600),id==='galeao'?'#7affdd3c':'#fff07a3c')
  title(u,v+20,(near?'[P] ':'')+(id==='galeao'?'Galeão Fantasma':'Trono de Sal'),near?'#89ffbf':gold)
 }})
 return list
}
// Capitães nos portos de embarque, com o navio de cada rota ao lado.
function seaPorts(t){
 return rules.realms.flatMap(R=>R.ships.flatMap((s,i)=>{
  if(p.room!==s.room)return []
  const jade=R.index===1,[dx,dy,du]=jade?(i?[-52,-30,-62]:[-96,34,-50]):i?[60,-26,40]:[34,-34,52]
  return [{x:s.x+dx,y:s.y+dy,wide:140,service:true,paint:(u,v)=>jade?paintJunk(i?'garca':'dourado',u+du,v,t,{k:.8,left:true}):paintShip(i?'concha':'dama',u+du,v,t,{k:.8})},
   {x:s.x,y:s.y,service:true,paint:(u,v)=>{const near=Math.hypot(p.x-s.x,p.y-s.y)<=62;oval(u,v,11,4,'#08101f77');landScene.paint(landScene.person(jade?'barqueiro':'capitao',i),u,v-(Math.sin(t/520)>.6?1:0),6,1.25);title(u,v-50,(near?'[P] ':R.mark+' ')+s.captain,near?'#89ffbf':gold)}}]
 })).concat(rules.realms.flatMap(R=>rules.doors(R).filter(g=>p.room===g.room&&Math.hypot(p.x-g.x,p.y-g.y)<900).map(g=>({x:g.x,y:g.y,wide:90,service:true,paint:(u,v)=>{const near=Math.hypot(p.x-g.x,p.y-g.y)<=70;realmDraw[R.key].gate(u,v,t);title(u,v+18,(near?'[P] ':'')+g.name+' · nível '+g.level,near?'#89ffbf':gold)}}))))
}
// A mesma passagem, vista de dentro.
function realmExit(t){
 const S=seaRealm();if(!inIsles())return []
 return rules.doors(S).filter(g=>Math.hypot(p.x-g.exit[0],p.y-g.exit[1])<900).map(g=>{const [x,y]=g.exit,near=Math.hypot(p.x-x,p.y-y)<=70;return {x,y,wide:90,service:true,paint:(u,v)=>{realmDraw[S.key].gate(u,v,t);title(u,v+18,(near?'[P] ':'')+(g.outside||g.name),near?'#89ffbf':gold)}}})
}
// Voo entre pedaços de terra: sobe, gira vento em volta e desce.
function flightLift(a,x,y,t){
 const r=a.rowing,k=Math.max(0,Math.min(1,(t-r.start)/(r.end-r.start))),h=Math.sin(k*Math.PI)*105
 c.globalAlpha=.3;oval(x,y,16-h*.06,5,'#04101c');for(let i=0;i<9;i++){const q=i*.7+t/130;c.globalAlpha=.55;box(x+Math.cos(q)*21,y-h-6+Math.sin(q)*7+i%3*7,7,1,'#e8f8ff')}c.globalAlpha=1;return h
}

// ---- Bichos.
const seaPose=new Map()
function seaAttack(a,t){
 if(a.blast){const wind=a.strike?.wind||1700;return {act:1,k:Math.max(0,Math.min(1,1-(a.blast.at-t)/wind)),to:a.blast}}
 if(a.impact&&t-a.impact.at<430)return {act:2,k:(t-a.impact.at)/430,to:a.impact}
 const run=state.isle?.run
 const mine=run&&(run.pair?run.hazards.filter(h=>h.of===a.id):a.id===run.boss?.id&&run.hazards)
 if(mine){
  const hit=mine.filter(h=>t>=h.at&&t-h.at<450).at(-1);if(hit)return {act:2,k:(t-hit.at)/450,to:hit}
  const next=mine.find(h=>t<h.at&&h.at-t<1500);if(next)return {act:1,k:1-(next.at-t)/1500,to:next}
 }
 return null
}
function seaBeast(a,x,y,t){
 const S=rules.wild.book(a.sea),run=state.isle?.run,def=(a.giant?S.giants:S.creatures)[a.sea],hue=def[2][2],hurt=t-a.flash<130,target=a.id===p.target,hit=seaAttack(a,t)
 if(a.crystal){oval(x,y,17,6,'#08101f77');const k=1+.04*Math.sin(t/260+a.x);c.save();if(hurt)c.filter='brightness(1.8)';landScene.paint(landScene.prop(rules.terra.islands[6].art,'cristal',Math.abs(a.y)%3),x,y,8,k);c.restore();glow(x,y-26,40+6*Math.sin(t/300),'#ffb8f066');title(x,y-66,a.label,'#ffb8f0');box(x-22,y-62,44,4,ink);box(x-21,y-61,42*a.h/a.max,2,'#ffb8f0');return}
 let m=seaPose.get(a.id);if(!m)seaPose.set(a.id,m={x:a.x,y:a.y,at:t,face:1,step:0});if(seaPose.size>260)seaPose.clear()
 const dx=.84*(a.x-m.x)-.54*(a.y-m.y),moved=Math.hypot(a.x-m.x,a.y-m.y)
 if(moved>.4){m.step=t;if(!hit&&Math.abs(dx)>.3)m.face=dx>0?-1:1;m.x=a.x;m.y=a.y}
 if(hit){const d=.84*(hit.to.x-a.x)-.54*(hit.to.y-a.y);if(Math.abs(d)>6)m.face=d>0?-1:1}
 const walking=t-m.step<260,frames=isleArt.frames(a.sea+(a.rare?'*':'')),beat=Math.floor((t+a.x*7)/(walking?120:230))%4
 const {image,foot}=frames[hit?hit.act===1?4:5:beat],big=a.giant
 // Recua no preparo, avança no golpe, volta ao lugar.
 const calm=calmMotion.matches?.35:1,push=hit?hit.act===1?-7*hit.k:Math.sin(hit.k*Math.PI)*(big?26:13):0
 const lift=hit?.act===1?0:hit?.act===2&&big?Math.sin(hit.k*Math.PI)*6:walking?Math.abs(Math.sin(t/95+a.x))*3:0
 const squash=hit?.act===1?1-.05*hit.k:hit?.act===2?1+.05*Math.sin(hit.k*Math.PI):1+.012*Math.sin(t/480+a.x)
 if(a.sea==='tianlong'&&run?.fly){oval(x,y,70,18,'#08101f55');y-=50+10*Math.sin(t/700);x+=70*Math.sin(t/1600)}
 else if(a.air){c.globalAlpha=.3;oval(x,y,big?51:13,big?13:4,'#08101f');c.globalAlpha=1;y-=wingHeight(a,t)}
 // As cópias da raposa não têm sombra: é assim que se acha a verdadeira.
 else if(!a.decoy)oval(x,y,big?58:15,big?15:5,a.sea==='raposa'?'#050810dd':'#08101f77')
 if(big)glow(x,y-55,82+6*Math.sin(t/500),hue+(a.h<a.max*.35?'66':'2c'))
 c.save();c.translate(x-m.face*push*calm,y-lift*calm);c.scale(m.face*(a.sea==='raposa'?.8:1),squash*(a.sea==='raposa'?.8:1));if(hurt)c.filter='brightness(1.8)'
 if(['espectro','vazio','reflexo','alma','justa','manchada','lamento','filho'].includes(a.sea))c.globalAlpha=.82;landScene.paint(image,0,0,foot);c.restore()
 // Quem atira de longe manda alguma coisa pelo ar.
 if(hit?.act===1&&a.strike?.range>100&&hit.k>.62){
  const f=(hit.k-.62)/.38,[u,v]=project(hit.to.x,hit.to.y),X=x+(u-x)*f,Y=y-26+(v-y+20)*f-Math.sin(f*Math.PI)*32
  if(['canhonete','artilheiro','fuzileiro','mergulhador'].includes(a.sea)){oval(X,Y,4,4,'#14141e');oval(X-1,Y-1,1,1,'#fff');for(let i=1;i<5;i++)oval(X-(u-x)*.03*i,Y-1,3-i*.4,2,'#d8d4cc88')}
  else if(['arpoador','arqueiro','ninja'].includes(a.sea)){c.save();c.translate(X,Y);c.rotate(Math.atan2(v-y,u-x));box(-13,-1,24,2,'#8a5c3c');box(11,-3,6,6,'#c8d0dc');c.restore()}
  else{glow(X,Y,16,hue+'cc');oval(X,Y,3,3,'#fff')}
 }
 if(a.prey&&t-(a.alert||0)<900)title(x,y-(big?165:54)-6*Math.sin((t-a.alert)/900*Math.PI),'!','#ff6a4a')
 if(S.dialect&&a.prey&&(t+Math.abs(a.x)*5)%7200<1900)speech(x,y-(big?180:66),S.dialect.battle[Math.abs(Math.round(a.home?.[0]||a.x))%3])
 if(a.shield){c.save();c.globalAlpha=.5+.2*Math.sin(t/200);c.strokeStyle='#c8f4ff';c.lineWidth=3;c.beginPath();c.ellipse(x,y-56,72,78,0,0,7);c.stroke();c.restore()}
 if(big){title(x,y-(tallBosses.has(a.sea)?178:152),(a.event!=null?'☠ ':'♛ ')+a.label,hue);const part=a.decoy&&run?.boss?run.boss.h/run.boss.max:a.h/a.max,up=tallBosses.has(a.sea)?173:147;box(x-46,y-up,92,6,ink);box(x-45,y-up+1,90*part,4,a.h<a.max*.35?'#ff5a4a':hue)}
 else if(a.h<a.max||target){title(x,y-52,a.label,hue);box(x-18,y-49,36,4,ink);box(x-17,y-48,34*a.h/a.max,2,hue)}
}

// ---- Convés.
const roomPaths=new Map()
function roomPath(key,open,w=350){
 if(!roomPaths.has(key)){
  const top=[],low=[];for(let x=-w;x<=w;x+=5){let a=null,b=null;for(let y=-215;y<=215;y+=3)if(open(x,y)){a??=y;b=y}if(a!=null){top.push([x,a-9]);low.unshift([x,b+9])}}
  const path=new Path2D();for(const q of [...top,...low])path.lineTo(...q);path.closePath();roomPaths.set(key,path)
 }
 return roomPaths.get(key)
}
function planked(path,pattern,side,rim,depth=26){
 for(let i=depth;i>0;i-=2){c.save();c.translate(i*.75,i);c.fillStyle=landArt.dark(side,i/depth*.45);c.fill(path);c.restore()}
 c.fillStyle=pattern;c.fill(path);c.strokeStyle=landArt.dark(rim,.45);c.lineWidth=9;c.stroke(path);c.strokeStyle=rim;c.lineWidth=5;c.stroke(path)
}
function deckFloor(t){
 const ship=(p.room-rules.isles.deck)>>1
 c.fillStyle=seaPattern(seaWater,1200);c.save();c.translate(-(t*.05)%128,0);c.fillRect(-900,-800,1800,1600);c.restore()
 seaWaves(t,'#d8ffff',110,.075)
 // Rastro na popa e espuma na proa.
 c.globalAlpha=.55;for(let i=0;i<26;i++){const k=(i/26+t/2600)%1;c.fillStyle='#e8ffff';c.beginPath();c.ellipse(-215-k*420,(i%2?1:-1)*(26+k*70)+Math.sin(i*3)*12,16+k*24,6+k*7,0,0,7);c.fill()}
 for(let i=0;i<12;i++){const k=(i/12+t/900)%1;c.beginPath();c.ellipse(212-k*120,(i%2?1:-1)*(22+k*62),9,4,0,0,7);c.fill()}c.globalAlpha=1
 planked(roomPath('deck',(x,y)=>Math.abs(x)<205&&Math.abs(y)<(x>120?58-(x-120)*.55:58)-4),seaPattern(seaPlank,1231),ship?'#c08a92':'#6a4028',ship?'#fff0e4':'#e0b050',34)
 c.strokeStyle='#4a302055';c.lineWidth=2;c.strokeRect(62,-20,46,40);for(let i=0;i<5;i++)c.strokeRect(66+i*8,-17,1,34)
}
function deckObjects(t,npcTime=t){
 const ship=(p.room-rules.isles.deck)>>1,name=ship?'concha':'dama',list=[],v=state.isle?.voyage,k=v?(t-v.start)/(v.end-v.start):0
 // Ilhas e outros navios ficam para trás enquanto o navio avança.
 for(let i=0;i<3;i++){const x=620-((t*.045+i*470)%1400),y=(i%2?1:-1)*(230+i*34);list.push({x,y,wide:120,service:true,paint:(u,w)=>{if(i===1)return paintShip(['corsario','mercante','coroa'][Math.floor((v?.start||0)/7)%3],u,w,t,{k:.8,left:true,moving:true});const z=rules.isles.islands[(i*3+1+Math.floor((v?.start||0)/9))%12];oval(u,w,66,17,'#e8fffa77');oval(u,w-2,58,14,'#e0c890');oval(u,w-5,43,9,z.light);z.props.slice(0,3).forEach((q,j)=>landScene.paint(landScene.prop(z,q,j),u-26+j*26,w-5,8,.75))}})}
 for(let i=0;i<2;i++){const f=(t/1500+i*.3)%4;if(f<1)list.push({x:120-i*50+f*70,y:112,service:true,paint:(a,b)=>{const h=Math.sin(f*Math.PI)*34;c.save();c.translate(a,b-h);c.rotate((f-.5)*1.9+.35);oval(0,0,13,5,'#3a6a8a');oval(1,2,10,3,'#a8c8d8');box(11,-1,7,3,'#3a6a8a');box(-2,-8,5,5,'#2f5874');box(-17,-3,5,7,'#2f5874');c.restore()}})}
 // Mastro com vela cheia, translúcida para não esconder ninguém.
 list.push({x:-20,y:0,service:true,paint:(x,y)=>{
  const puff=4*Math.sin(t/800),sail=ship?'#c8f0ea':'#f4ecd8',mark=ship?'#e87a8a':'#3a7a9a'
  box(x-4,y-176,8,176,'#5a3c28');box(x-4,y-176,3,176,'#8a6040');box(x-9,y-8,18,8,'#c89a50')
  c.save();c.globalAlpha=.5;for(const [top,w,h] of [[-168,46,56],[-104,62,54]]){c.fillStyle=sail;c.beginPath();c.moveTo(x-w,y+top);c.lineTo(x+w,y+top);c.quadraticCurveTo(x+w+14+puff,y+top+h/2,x+w-3,y+top+h);c.lineTo(x-w+3,y+top+h);c.quadraticCurveTo(x-w+14+puff,y+top+h/2,x-w,y+top);c.fill();c.fillStyle=mark;c.fillRect(x-w+10,y+top+h*.4,w*2-14,7)}c.restore()
  for(const [top,w] of [[-168,50],[-104,66]])box(x-w,y+top-3,w*2,4,'#6a4630');for(let i=0;i<14;i++)box(x+4+i*2,y-186+Math.sin(t/160+i*.5)*3,2,9-i*.5,mark)
 }})
 const wheel={x:-168,y:0,service:true,paint:(x,y)=>{box(x-3,y-18,6,18,'#5a3c28');c.save();c.translate(x,y-22);c.rotate(Math.sin(t/1500)*.7);c.strokeStyle='#c89050';c.lineWidth=3;c.beginPath();c.arc(0,0,10,0,7);c.stroke();for(let i=0;i<4;i++){c.rotate(Math.PI/4);c.fillStyle='#8a5c34';c.fillRect(-14,-1,28,2)}c.restore()}}
 list.push(wheel)
 const z=rules.isles.islands[0];for(const [n,x,y] of [['barril',150,-22],['barril',140,24],['barril',-110,-42],['bandeira',196,0]])list.push({x,y,service:true,paint:(u,w)=>landScene.paint(landScene.prop(z,n,1),u,w,8,.8)})
 const crew=[['capitao',ship,-184,4,0,0],['marujo',0,60,-34,46,0],['marujo',1,20,36,60,5],['marujo',2,-90,30,18,8]]
 const says=ship?['Vento a favor!','Coral à esquerda!','Segura firme.']:['Terra à vista!','Puxa essa corda!','Olha o golfinho!']
 crew.forEach(([kind,n,x,y,rx,ry],i)=>{const a=npcTime/2600+i*2,u=x+rx*Math.sin(a),w=y+ry*Math.cos(a);list.push({x:u,y:w,service:true,paint:(X,Y)=>{oval(X,Y,11,4,'#08101f66');landScene.walkPerson(kind,n,u,w,X,Y,npcTime,'corsair-crew:'+i,1.2);if((t+i*4100)%15000<3000)speech(X,Y-48,k>.8&&i===1?'Terra à vista!':says[(i+Math.floor(t/15000))%3])}})})
 return list
}

// ---- Galeão Fantasma e Trono de Sal.
function hallFloor(t){
 const r=state.isle?.run,h=r?.hall??0,S=rules.isles
 c.fillStyle=seaPattern(h===3?seaWater:seaDark,h===3?1200:1202);c.fillRect(-900,-800,1800,1600);seaWaves(t,h===3?'#d8ffff':'#8affea',90,h===3?0:.02)
 planked(roomPath('hall'+h,S.halls[h].open),seaPattern([ghostPlank,ghostPlank,seaCarpet,seaSalt][h],1240+h),['#24343c','#1c2c34','#3a2430','#3a5468'][h],['#7aa0a0','#5a8a8a','#d8a84a','#e8f8ff'][h],h===3?40:28)
 if(h===1){c.save();c.clip(roomPath('hall1',S.halls[1].open));c.globalAlpha=.32;c.fillStyle='#2a8a92';c.fillRect(-300,-200,600,400);c.globalAlpha=.4;c.strokeStyle='#b0fff0';c.lineWidth=2;for(let i=0;i<11;i++){c.beginPath();for(let x=-240;x<=240;x+=16)c.lineTo(x,-118+i*24+Math.sin(x/38+t/600+i)*5);c.stroke()}c.restore()}
 if(h===2){c.fillStyle='#8a2f3c';c.fillRect(-190,-34,380,68);c.strokeStyle='#ffd86a';c.lineWidth=3;c.strokeRect(-186,-30,372,60)}
 if(h===3){c.strokeStyle='#e8fcff66';c.lineWidth=3;for(const q of [60,120,180]){c.beginPath();c.ellipse(0,0,q*1.6,q,0,0,7);c.stroke()}}
 if(r?.whirl){c.save();c.lineWidth=5;for(let i=0;i<7;i++){c.strokeStyle=i%2?'#d8ffffaa':'#2f90a8aa';c.beginPath();{const a=(t/240+i)%6.2832;c.arc(0,0,16+i*17,a,a+3.6)};c.stroke()}c.fillStyle='#062838';c.beginPath();c.arc(0,0,20,0,7);c.fill();c.restore()}
 if(r)for(const b of r.bells){c.globalAlpha=.3;c.fillStyle=b.on?'#7affb0':'#ffd86a';c.beginPath();c.arc(b.x,b.y,34,0,7);c.fill();c.globalAlpha=1;c.strokeStyle=b.on?'#7affb0':'#ffd86a';c.lineWidth=2;c.stroke()}
 seaHazards(r,t)
}
// Avisos no chão: a área enche até a hora do golpe.
function seaHazards(r,t,room){
 if(!r)return
 for(const q of r.hazards){
  const k=Math.max(0,Math.min(1,(t-q.start)/(q.at-q.start))),gone=t>=q.at?Math.max(0,1-(t-q.at)/450):1,hue=rules.elementColors[q.element]
  if(t<q.start)continue
  c.globalAlpha=(t>=q.at?.75:.2+.25*k)*gone;c.lineCap='butt'
  if(q.shape==='box'){c.fillStyle='#ff3a3a';c.fillRect(q.x-q.w,q.y-q.h,q.w*2,q.h*2);c.fillStyle=t>=q.at?'#fff':hue;c.fillRect(q.x-q.w*k,q.y-q.h*k,q.w*2*k,q.h*2*k);c.globalAlpha=gone;c.strokeStyle=hue;c.lineWidth=2;c.strokeRect(q.x-q.w,q.y-q.h,q.w*2,q.h*2)}
  else if(q.shape==='ring'){const w=q.radius-q.inner;c.strokeStyle='#ff3a3a';c.lineWidth=w;c.beginPath();c.arc(q.x,q.y,q.inner+w/2,0,7);c.stroke();c.strokeStyle=t>=q.at?'#fff':hue;c.lineWidth=Math.max(1,w*k);c.beginPath();c.arc(q.x,q.y,q.inner+w/2,0,7);c.stroke()}
  else if(q.shape==='storm'){
   // Tudo escurece, menos os olhos da tempestade.
   const all=new Path2D(room);for(const e of q.safe){all.moveTo(e.x+e.radius,e.y);all.arc(e.x,e.y,e.radius,0,6.2832)}
   c.globalAlpha=(t>=q.at?.8:.16+.4*k)*gone;c.fillStyle=t>=q.at?'#fff8c0':'#c02a3a';c.fill(all,'evenodd')
   for(const e of q.safe){c.globalAlpha=gone;c.strokeStyle='#8affc8';c.lineWidth=4;c.beginPath();c.arc(e.x,e.y,e.radius,0,7);c.stroke();c.globalAlpha=.3*gone;c.fillStyle='#8affc8';c.beginPath();c.arc(e.x,e.y,e.radius*(1-k),0,7);c.fill()}
  }else if(q.shape==='line'){c.strokeStyle='#ff3a3a';c.lineWidth=q.radius*2;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.u,q.v);c.stroke();c.strokeStyle=t>=q.at?'#fff':hue;c.lineWidth=q.radius*2*(t>=q.at?.6:k);c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.u,q.v);c.stroke()}
  else{c.fillStyle='#ff3a3a';c.beginPath();c.arc(q.x,q.y,q.radius,0,7);c.fill();c.fillStyle=hue;c.beginPath();c.arc(q.x,q.y,q.radius*k,0,7);c.fill();c.globalAlpha=gone;c.strokeStyle=hue;c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,q.radius,0,7);c.stroke()}
  c.globalAlpha=1
 }
}
function hallObjects(t){
 const r=state.isle?.run,h=r?.hall??0,list=[],z=rules.isles.islands[8]
 const put=(n,x,y,k=.9)=>list.push({x,y,service:true,paint:(u,v)=>landScene.paint(landScene.prop(z,n,Math.abs(x)%4),u,v,8,k)})
 if(h===0)for(const [x,y] of [[-205,-92],[-205,92],[120,-100],[120,100]])put(x<0?'barco':'mastro',x,y)
 if(h===1)for(const [x,y] of [[-200,-100],[-60,-112],[90,-112],[200,96],[-150,112]])list.push({x,y,service:true,paint:(u,v)=>landScene.paint(landScene.prop(rules.isles.islands[0],'barril',1),u,v+Math.round(Math.sin(t/600+x)*2),8)})
 if(h===2)for(const [x,y] of [[-120,-100],[0,-122],[120,-100]])list.push({x,y,service:true,paint:(u,v)=>{box(u-14,v-54,28,40,ink);box(u-12,v-52,24,36,'#2a6a84');box(u-1,v-52,2,36,'#d8a84a');const k=(t/2400+x)%1;oval(u-6+k*12,v-34,3,2,'#ffb06a');glow(u,v-34,30,'#7affdd2c')}})
 if(h===3)for(const q of [-1,1])for(const x of [120,215])list.push({x:q*x,y:-104+x*.18,service:true,paint:(u,v)=>{oval(u,v,15,5,'#0a1c2866');box(u-8,v-74,16,74,'#8aa8b8');box(u-8,v-74,5,74,'#d8ecf4');box(u-12,v-80,24,8,'#e8f8ff');box(u-12,v-6,24,8,'#c8dce4');glow(u,v-90,22+3*Math.sin(t/300+x),'#7af0ff88')}})
 if(r)for(const b of r.bells)list.push({x:b.x,y:b.y,service:true,paint:(u,v)=>{const a=b.on?Math.sin(t/90)*.4:0;box(u-15,v-46,3,46,'#6a4630');box(u+12,v-46,3,46,'#6a4630');box(u-17,v-49,34,4,'#8a5c34');c.save();c.translate(u,v-45);c.rotate(a);oval(0,12,9,11,b.on?'#ffe89a':'#c89a3c');box(-11,17,22,5,b.on?'#ffe89a':'#a87a2c');oval(0,24,3,3,'#5a3c1c');c.restore();if(b.on)glow(u,v-30,34,'#ffe89a88')}})
 return list
}

// ---- Céu, luzes e clima.
function seaSky(w,h,t){
 if(!seaRoom())return
 if(realmArt())return realmArt().sky(w,h,t)
 const S=rules.isles,storm=seaOutdoors()?seaStorm(t):0,z=inIsles()?S.near(p.x,p.y):null
 if(z&&S.on(z,p.x,p.y,1.15)&&!(storm&&z.weather!=='raio'))landSky(w,h,t,z)
 if(storm){c.save();c.globalAlpha=storm;box(0,0,w,h,'#0a1c3038');landSky(w,h,t,{accent:'#dfe8ff',weather:'raio'});c.restore()}
 if(p.room>=S.expedition){const r=state.isle?.run;landSky(w,h,t,{accent:r?.kind==='trono'?'#c8f4ff':'#7affdd',weather:r?.kind==='trono'?'chuva':r?.hall===2?'poeira':'nevoa'})}
 // O facho do farol varre a Baía à noite.
 if(inIsles()&&seaNight(t)>.08&&Math.hypot(p.x-255,p.y+10)<900){
  const [x,y]=project(255,4),X=x+ox,Y=y+oy-133;c.save();c.globalCompositeOperation='screen'
  for(const q of [0,Math.PI]){const a=t/2600+q,l=520,g=c.createRadialGradient(X,Y,8,X,Y,l);g.addColorStop(0,'rgba(255,240,170,'+.55*seaNight(t)+')');g.addColorStop(1,'#fff0aa00');c.fillStyle=g;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a-.1)*l,Y+Math.sin(a-.1)*l*.5);c.lineTo(X+Math.cos(a+.1)*l,Y+Math.sin(a+.1)*l*.5);c.fill()}
  c.restore()
 }
}
function seaMini(ctx,w,h,x,y,z){
 const S=rules.isles;ctx.fillStyle=realmArt()?.back||'#176a84';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(1/z,1/z);ctx.translate(-x,-y)
 const D=realmArt()
 if(D){
  const S=seaRealm(),room=D.shape()
  if(room){ctx.fillStyle='#a87c50';ctx.fill(room)}else D.mini(ctx)
  ctx.restore();if(room)return
  ctx.font='bold 11px Arial';ctx.textAlign='center';const mark=(X,Y,s,f)=>{ctx.fillStyle=f;ctx.fillText(s,w/2+(X-x)/z,h/2+(Y-y)/z+4)}
  if(S.ships.length)mark(S.dock.x,S.dock.y,'⚓','#ffdc72');for(const g of rules.doors(S))mark(...g.exit,S.mouths?'▲':'♜','#ffdc72');for(const g of Object.values(S.gates))mark(g.x,g.y,'☠','#e04a3a');for(const q of S.treasures)if(!state.isle?.digs.includes(q.i))mark(q.x,q.y,D.marks,'#fff6dc')
  for(const f of S.ferries){mark(...f.from,D.hop||'⛵','#dff6ff');mark(...f.to,D.hop||'⛵','#dff6ff')}for(const q of seaLights())mark(q.x,q.y,'●','#ffb84a')
  return
 }
 if(!inIsles()){ctx.fillStyle=onDeck()?'#a87c50':'#58707a';ctx.fill(onDeck()?roomPath('deck',(x,y)=>Math.abs(x)<205&&Math.abs(y)<(x>120?58-(x-120)*.55:58)-4):roomPath('hall'+(state.isle?.run?.hall??0),S.halls[state.isle?.run?.hall??0].open));ctx.restore();return}
 for(const [a,b,u,v] of S.bars){ctx.strokeStyle='#e0c890';ctx.lineWidth=54;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,v);ctx.stroke()}
 for(const i of S.islands){ctx.fillStyle='#e8d09c';ctx.fill(islePath(i,.99));ctx.fillStyle=i.light;ctx.fill(islePath(i,.84))}
 ctx.fillStyle='#8a5c34';ctx.fillRect(25,225,30,130);ctx.restore()
 ctx.font='bold 11px Arial';ctx.textAlign='center';const mark=(X,Y,s,f)=>{ctx.fillStyle=f;ctx.fillText(s,w/2+(X-x)/z,h/2+(Y-y)/z+4)}
 for(const f of S.ferries){mark(...f.from,'⛵','#fff6dc');mark(...f.to,'⛵','#fff6dc')}
 mark(40,262,'⚓','#ffdc72')
 for(const q of S.salvage||[]){const v=state.isle?.salvage;if(v?.active?.i===q.i)mark(q.cache.x,q.cache.y,'◆','#b8ffd4');else mark(q.x,q.y,v?.found.includes(q.i)?'✓':'◇','#b8fff5')}
 for(const g of Object.values(S.gates))mark(g.x,g.y,'☠','#ff9a8a')
}

// ---- Conversas, embarque e expedições.
let seaTalk=null,seaHud=null,seaSignature='',seaHere=null
function seaNearest(){
 if(!p)return null
 const S=seaRealm(),near=(x,y,r)=>Math.hypot(p.x-x,p.y-y)<=r
 for(const R of rules.realms)for(const [i,s] of R.ships.entries())if(p.room===s.room&&near(s.x,s.y,62))return {type:'ship',r:R.index,i}
 for(const R of rules.realms)for(const g of rules.doors(R))if(p.room===g.room&&near(g.x,g.y,70))return {type:'passage',r:R.index,m:g.i}
 if(!inIsles()||state.isle?.rowing)return null
 const diving=state.isle?.salvage?.active
 for(const q of S.salvage||[]){if(diving?.i===q.i&&near(q.cache.x,q.cache.y,28))return {type:'salvage',i:q.i};if(near(q.x,q.y,42))return {type:'wreck',i:q.i}}
 for(const f of S.ferries)if(near(...f.from,42)||near(...f.to,42))return {type:'ferry',i:f.i}
 for(const g of rules.doors(S))if(near(...g.exit,70))return {type:'passage',r:S.index,m:g.i}
 for(const q of seaLights())if(near(q.x,q.y,40))return {type:'light',i:q.i}
 for(const s of S.treasures)if(near(s.x,s.y,34)&&!state.isle?.digs.includes(s.i))return {type:'dig',i:s.i}
 const n=S.folk.map(n=>({n,d:Math.hypot(S.folkAt(n,state.now).x-p.x,S.folkAt(n,state.now).y-p.y)})).sort((a,b)=>a.d-b.d)[0]
 if(n.d<=62)return S.ships.length&&n.n===S.folk[0]?{type:'ship',r:S.index,i:null}:{type:'folk',id:n.n.id}
 for(const [id,g] of Object.entries(S.gates))if(near(g.x,g.y,95))return {type:'gate',id}
 return null
}
function seaOpen(q){
 if(q.type==='salvage')return send('isleSalvage',{i:q.i})
 if(q.type==='ferry')return send('row',{i:q.i})
 if(q.type==='dig')return send('isleDig',{i:q.i})
 if(q.type==='light')return send('isleLight',{i:q.i})
 if(q.type==='folk')send('isleTalk',{id:q.id})
 seaTalk=q;panel(25)
}
function seaUse(){const q=seaNearest();
 // No cais há passagens coladas: vale a mais próxima.
 if(q?.type==='ship'&&q.i!=null){const s=rules.realms[q.r].ships[q.i],d=Math.hypot(p.x-s.x,p.y-s.y);if(rules.routes.some(r=>r.from===p.room&&Math.hypot(p.x-r.x,p.y-r.y)<=Math.min(32,d)))return false}
 if(q){seaOpen(q);return true}if(seaRoom()){panel(2);return true}return false}
function pickSea(u,v){
 const S=seaRealm(),spots=[]
 for(const R of rules.realms)R.ships.forEach((s,i)=>p.room===s.room&&spots.push([s.x,s.y,62,{type:'ship',r:R.index,i},24,22]))
 for(const R of rules.realms)for(const g of rules.doors(R))if(p.room===g.room)spots.push([g.x,g.y,70,{type:'passage',r:R.index,m:g.i},44,40])
 if(inIsles()){
  for(const q of S.salvage||[]){if(state.isle?.salvage?.active?.i===q.i)spots.push([q.cache.x,q.cache.y,28,{type:'salvage',i:q.i},22,8]);spots.push([q.x,q.y,42,{type:'wreck',i:q.i},40,28])}
  S.folk.forEach((n,k)=>{const a=S.folkAt(n,npcClock.get(performance.now()));spots.push([a.x,a.y,62,k||!S.ships.length?{type:'folk',id:n.id}:{type:'ship',r:S.index,i:null},22,20])})
  for(const f of S.ferries)for(const q of [f.from,f.to])spots.push([...q,42,{type:'ferry',i:f.i},28,14])
  for(const g of rules.doors(S))spots.push([...g.exit,70,{type:'passage',r:S.index,m:g.i},44,40])
  for(const q of seaLights())spots.push([q.x,q.y,40,{type:'light',i:q.i},18,13])
  for(const s of S.treasures)if(!state.isle?.digs.includes(s.i))spots.push([s.x,s.y,34,{type:'dig',i:s.i},S.index?24:18,S.index?24:3])
  for(const [id,g] of Object.entries(S.gates))spots.push([g.x,g.y,95,{type:'gate',id},58,46])
 }
 for(const [x,y,r,q,size,up] of spots){
  const [a,b]=project(x,y);if(Math.hypot(u-a,v-b+up)>size)continue
  if(Math.hypot(p.x-x,p.y-y)<=r)seaOpen(q);else{Object.assign(cmd,{x,y:q.type==='gate'?y+44:y,auto:null});pointerMark={x,y,time:state.now};tell('Ao chegar, pressione P ou clique novamente.')}
  return true
 }
 return false
}
const seaText={
 abyss:{home:'A fenda protege o seu fôlego. Retorne à superfície por ela.',out:['Uma corrente fria carrega vozes que não pertencem à superfície.'],none:'A maré guardou suas palavras.',rest:'Descansar',digs:'Relíquias: ',trader:'Mercante',away:'Ausente.'},
 ilhas:{home:'“O mar está bom. Suba quando quiser, mas suba.”',out:['“Os novos botes do sul levam ao Arquipélago Perdido. É o meu tipo de lugar.”','“Meu casco é leve e corta a onda. Chegamos antes do sal secar.”'],poor:'você ajuda a bordo',none:'Você é Lobo do Mar. As tavernas já contam a sua história.',rest:'Descansar na taverna',digs:'Tesouros desenterrados: ',trader:'Navio mercante',away:'Fora do porto. Ele atraca de tempos em tempos.'},
 jade:{home:'“O rio leva, o mar devolve. Embarque quando a pressa passar.”',out:['“Atrás daquela névoa há um império inteiro. Não pise na grama do templo.”','“Uma garça conhece o caminho de casa. A minha também.”'],poor:'você canta para o vento',none:'Você é Amigo do Dragão. Ele piscou de volta.',rest:'Tomar chá e descansar',digs:'Sinos tocados: ',trader:'Caravana da Seda',away:'Na estrada. Ela volta de tempos em tempos.'}
}
const seaGates={
 galeao:{name:'Galeão Fantasma',kind:'Masmorra · 1 a 5 heróis · três chefes',text:'O casco range sem vento. Convés, porão e cabine; cada andar tem um chefe com regra própria.'},
 trono:{name:'Trono de Sal',kind:'Raid · 2 a 12 heróis · chefe Rei dos Mares',text:'O mar fica parado em volta do altar. Três fases: ondas com uma brecha, tentáculos e redemoinho, e a tormenta.',need:['galeao','Alguém do grupo precisa ter vencido o Galeão Fantasma.']},
 torre:{name:'Torre de Jade',kind:'Masmorra · 1 a 5 heróis · quatro andares',text:'A torre respira. Guerreiros, um jardim que testa a memória, dois irmãos que se levantam um ao outro e uma raposa que mente bem.'},
 tianlong:{name:'Altar de Tianlong',kind:'Raid · 2 a 12 heróis · chefe Tianlong',text:'A pérola pulsa como um coração. Quatro fases: sopro em leque, voo com tempestade, raios que giram e fúria celeste.',need:['torre','Alguém do grupo precisa ter vencido a Torre de Jade.']}
}
function seaRow(label,detail,button,run,off){const r=node(popup,'div',null,'row'),d=node(r,'div',label);node(d,'small',detail);const b=node(node(r,'div'),'button',button);b.type='button';b.disabled=!!off;b.onclick=()=>{b.disabled=true;run()}}
function seaQuestBlock(){
 const S=seaRealm(),s=state.isle.tale,q=S.quests[s.n]
 node(popup,'em','Missões · '+S.name+' · '+Math.min(s.n,S.quests.length)+'/'+S.quests.length)
 if(!q)return node(popup,'p',seaText[S.key].none)
 node(popup,'h3',q.title,'story-title');node(popup,'p',q.text);const bar=node(popup,'progress');bar.max=q.goal;bar.value=s.count;bar.setAttribute('aria-label','Progresso da missão')
 node(popup,'p',s.count+' / '+q.goal+' · '+q.gold+' moedas · '+q.xp+' XP. '+S.giverHint)
}
function seaPanel(){
 const v=state.isle,q=seaTalk
 popup.replaceChildren();const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar conversa')
 if(!q||!v)return
 if(q.type==='ship'){
  const S=rules.realms[q.r],T=seaText[S.key],s=S.ships[q.i??0],home=q.i==null;node(popup,'b',home?S.dock.captain:s.captain);node(popup,'p',(home?'Viagem de volta':'Rumo a: '+S.name)+' · '+p.gold+' moedas');node(popup,'hr')
  node(popup,'p',home?T.home:T.out[q.i])
  for(const [i,a] of S.ships.entries())if(home||q.i===i)seaRow(a.name+' → '+(home?a.port:S.haven.name),a.price+' moedas · travessia de '+S.crossing/1000+' s · nível '+S.level+(home&&p.gold<a.price?' · sem moedas, '+T.poor:''),'Embarcar',()=>{send('sail',{r:S.index,i});closePanel()},!home&&(p.level<S.level||p.gold<a.price))
  if(p.level<S.level)node(popup,'p',S.name+' pede nível '+S.level+'.')
  return
 }
 if(q.type==='passage'){
  const S=rules.realms[q.r],g=rules.doors(S)[q.m||0],inside=p.room===S.room,out=g.outside||g.name,to=g.isle!=null?S.islands[g.isle].name:null;node(popup,'b',inside?out:g.name);node(popup,'p',inside?'Caminho de volta':(to?S.name+' · '+to:'Passagem')+' · nível '+g.level);node(popup,'hr');node(popup,'p',inside?seaText[S.key].home:seaText[S.key].out[0])
  seaRow(inside?'Voltar':'Atravessar',inside?out:S.underwater?'Desmonte; a fenda protege seu fôlego':'Lá dentro, mapa e viagem rápida não funcionam','Atravessar',()=>{send('passage',{r:S.index});closePanel()},!inside&&p.level<g.level)
  if(!inside&&p.level<g.level)node(popup,'p',S.refuse+' Você está no nível '+p.level+'.')
  return
 }
 const S=seaRealm(),T=seaText[S.key]
 if(q.type==='wreck'){
  const w=S.salvage?.[q.i],s=v.salvage;if(!w||!s)return
  node(popup,'b','◇ '+w.wreck);node(popup,'p','Arquipélago Perdido · nível '+w.level+'+')
  node(popup,'p','Recupere '+w.name+' na lagoa. Examine o naufrágio, mergulhe e caminhe até a relíquia marcada (P ou toque). O ar dura 25 s; sair da lagoa ou sofrer dano encerra o mergulho. Desmonte antes de entrar.')
  node(popup,'p','Prêmio único por herói: '+w.gold+' ouro · '+w.xp+' XP. Relíquias: '+s.found.length+'/'+S.salvage.length)
  const near=Math.hypot(p.x-w.x,p.y-w.y)<=42
  if(s.found.includes(w.i)){node(popup,'p','✓ Relíquia salva no seu diário.');return}
  if(s.active?.i===w.i){seaRow('Mergulho em andamento','Vá até a marca ◆','Emergir',()=>{send('isleSurface');closePanel()});return}
  if(!s.seen.includes(w.i))seaRow('Examinar os destroços','O mapa do naufrágio indica a relíquia.','Examinar',()=>send('isleWreck',{i:w.i}),!near||p.level<w.level)
  else seaRow('Descer para a lagoa','25 s de ar · siga o losango verde','Mergulhar',()=>{send('isleDive',{i:w.i});closePanel()},!near||p.level<w.level)
  return
 }
 if(q.type==='gate'){
  const g=seaGates[q.id];node(popup,'b',g.name)
  if(q.id==='fortaleza'){fortressBlock();return}
  if(q.id==='fenda'){riftMode();if(coopMode){if(coopMode==='mythic')mythicBlock();else coopBlock();if(v.last)node(popup,'p',v.last);return}}
  node(popup,'p',g.kind);node(popup,'hr');node(popup,'p',g.text)
  if(q.id!=='torreceu')node(popup,'p','Cada grupo recebe a própria sala. O primeiro prêmio do dia vale integral; os seguintes, 35%. Vitórias: '+(v.done[q.id]||0)+'.')
  if(g.need&&!v.done[g.need[0]])node(popup,'p',g.need[1])
  if(q.id==='fenda')riftBlock()
  if(q.id==='torreceu')towerBlock()
  seaRow(q.id==='torreceu'?'Subir a torre':'Entrar com o grupo',q.id==='torreceu'?'Vivo, no nível '+S.level+' e junto à porta':'O líder inicia; todos vivos, no nível '+S.level+' e junto à entrada',q.id==='torreceu'?'Subir':'Entrar',()=>{send('expStart',{id:q.id,n:q.id==='fenda'?riftGrade:undefined});closePanel()})
  if(q.id!=='torreceu'){allyBlock();const b=node(popup,'button','Montar grupo','story-action');b.onclick=()=>panel(11)}
  if(v.last)node(popup,'p',v.last)
  return
 }
 const n=S.folk.find(a=>a.id===q.id);if(!n)return
 node(popup,'b',n.name);node(popup,'hr');node(popup,'p','“'+n.say+'”')
 if(S.dialect){abyssDialogue(n,v.dialect);return}
 if(n.id===S.giver){
  seaQuestBlock();const cur=S.quests[v.tale.n];if(cur)seaRow('Entregar missão',cur.title,'Receber',()=>send('isleQuest'),v.tale.count<cur.goal)
  node(popup,'hr');seaRow(T.rest,'Recupera vida e mana. Exige 8 s sem combate.','Descansar',()=>send('vilaRest'))
 }else if(n.id===S.merchant){
  for(const [j,cost] of rules.shop)seaRow(items[j]+' · você tem '+(p.bag[j]||0),cost+' moedas','Comprar',()=>lifeAction('shop',j,1),p.gold<cost)
  node(popup,'em',T.trader);const open=S.events.find(e=>e.kind===v.event?.kind)?.trade;if(!open)node(popup,'p',T.away)
  else S.trades.forEach((a,i)=>seaRow(a.name,a.price+' moedas · uma compra por visita','Comprar',()=>send('isleTrade',{i}),v.bought||p.gold<a.price))
 }else if(n.id===S.keeper){node(popup,'p',T.digs+v.digs.length+'/'+S.treasures.length+'.');if(S.salvage){node(popup,'h3','Arquipélago Perdido');node(popup,'p','Siga o novo bote nas Ruínas de Atlan. Examine os naufrágios e mergulhe. Relíquias: '+v.salvage.found.length+'/'+S.salvage.length);for(const q of S.salvage)node(popup,'p',(v.salvage.found.includes(q.i)?'✓ ':'◇ ')+q.name+' · '+S.islands[q.isle].name+' · nível '+q.level+'+')}const b=node(popup,'button','Abrir mapa','story-action');b.onclick=()=>panel(2)}
 else seaQuestBlock()
}
function seaMap(remote=!inIsles(),S=seaRealm()){
 const D=realmDraw[S.key],land=!!D,M=D?.map;popup.dataset.view=2;popup.replaceChildren();const close=node(popup,'button','✕');close.onclick=closePanel;close.setAttribute('aria-label','Fechar mapa')
 node(popup,'b',S.name);const back=node(popup,'button','← Mapa-múndi');back.onclick=worldMap;node(popup,'p',S.islands.length+(land?' regiões':' ilhas')+' · nível '+S.level+' · só se chega '+(S.mouths?'pelas bocas de caverna':S.passage?'pela passagem em '+S.passage.outside:'de navio, em '+S.ships.map(s=>s.port).join(' ou ')))
 const a=node(popup,'canvas');const tall=M?.height||(S.salvage?590:460);a.width=640;a.height=tall;a.className='seaChart';if(S.salvage||S.underwater){a.style.maxWidth='640px';a.style.marginInline='auto'}a.setAttribute('aria-label','Mapa de '+S.name)
 const g=a.getContext('2d'),k=M?.k||(S.salvage?.length ? .164 : .186),cy=M?.cy||219,cx=M?.cx||330,X=x=>cx+x*k,Y=y=>cy+y*k
 g.fillStyle=M?.paper||'#e8d4a4';g.fillRect(0,0,640,tall);for(let i=0;i<900;i++){g.fillStyle=i%2?'#c8a87422':'#fff0c833';g.fillRect(i*197%640,i*131%tall,i%9+2,2)}
 if(M?.lore)M.lore(g)
 else{g.strokeStyle='#a8804c55';for(let i=0;i<16;i++){g.beginPath();g.moveTo(70,390);g.lineTo(70+900*Math.cos(i*Math.PI/8),390+900*Math.sin(i*Math.PI/8));g.stroke()}}
 g.save();g.translate(cx,cy);g.scale(k,k)
 if(land)D.mini(g,true)
 else{
  for(const [x,y,u,v] of S.bars){g.strokeStyle='#b08a50';g.lineWidth=40;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  g.setLineDash([34,26]);g.lineWidth=8;g.strokeStyle='#a03a2c';for(const f of S.ferries){g.beginPath();g.moveTo(...f.from);g.lineTo(...f.to);g.stroke()}g.setLineDash([])
  for(const z of S.islands){g.fillStyle='#9a7444';g.fill(islePath(z,1.07));g.fillStyle='#f4e0b0';g.fill(islePath(z,.99));g.fillStyle=z.light+'cc';g.fill(islePath(z,.86))}
 }
 g.restore();g.imageSmoothingEnabled=false;for(const z of S.islands){const q=landScene.prop(z.art||z,z.props[1]||z.props[0],1);g.drawImage(q,X(z.x)-22,Y(z.y)-46,46,46*q.height/q.width)}
 g.textAlign='center';for(const z of S.islands){const y=land?Y(z.y)+16:Y(z.y+z.ry)+14;g.font='bold 12px Georgia';g.lineWidth=3;g.strokeStyle='#f8ecd0';g.strokeText(z.name,X(z.x),y);g.fillStyle='#4a2c1c';g.fillText(z.name,X(z.x),y)}
 for(const q of S.portals||[]){g.font='bold 10px Georgia';g.strokeText(q.name,X(q.x),Y(q.y)-9);g.fillStyle='#8a2a1c';g.fillText(q.name,X(q.x),Y(q.y)-9)}
 g.font='17px Arial';for(const q of Object.values(S.gates)){g.fillStyle='#8a1c1c';g.fillText('☠',X(q.x)+24,Y(q.y))}for(const s of S.treasures){const done=state.isle?.realm===S.index&&state.isle.digs.includes(s.i);if(done||land){g.fillStyle=done?'#8a5c1c':'#4a4a5a';g.fillText(done?'✓':D.marks,X(s.x),Y(s.y))}}
 for(const q of S.salvage||[]){g.fillStyle='#13777b';g.fillText(state.isle?.salvage?.found.includes(q.i)?'✓':'◇',X(q.x),Y(q.y))}
 if(S.salvage){node(popup,'h3','Arquipélago Perdido');node(popup,'p','Três novas ilhas · botes partindo das Ruínas de Atlan · ◇ naufrágio • ◆ relíquia durante o mergulho.');for(const q of S.salvage)node(popup,'p',(state.isle?.salvage?.found.includes(q.i)?'✓ ':'◇ ')+q.wreck+' · '+S.islands[q.isle].name+' · nível '+q.level+'+')}
 if(!remote){g.fillStyle='#0a4a8a';g.fillText('▼',X(p.x),Y(p.y));g.font='bold 11px Arial';g.fillText('você',X(p.x),Y(p.y)-15)}
 if(S.underwater){node(popup,'em','Fenda de Sal');node(popup,'p','Nível 25 · Ruínas de Atlan, Arquipélago Corsário ('+S.passage.x+', '+S.passage.y+'). O encanto da fenda protege o fôlego.');g.fillStyle='#167b75';g.fillText('◉',X(S.passage.exit[0]),Y(S.passage.exit[1]))}
 if(S.mouths){node(popup,'em','Bocas de caverna');for(const m of S.mouths){const d=node(node(popup,'div',null,'row isleRow'),'div','▼ '+m.name+' · nível '+m.level);node(d,'small',(m.y<910?'Campos ao sul do Bosque de Éldor':rules.province(m.x,m.y).name)+' ('+m.x+', '+m.y+') → '+S.islands[m.isle].name)}}
 const e=state.isle?.event;if(e&&!remote)node(popup,'p',e.done?'Evento resolvido.':S.mark+' '+S.events.find(q=>q.kind===e.kind).note+S.islands[e.isle].name+' · '+Math.max(0,Math.ceil((e.end-state.now)/1000))+' s')
 node(popup,'em',land?'Regiões':'Ilhas');for(const z of S.islands){
  const f=z.fauna.concat(z.wildlife||[]).map(q=>S.creatures[q][0]).concat(z.colossus?'♛ '+S.giants[z.colossus][0]:[]).join(', ')||(S.passage||S.mouths?'Lugar seguro':'Cidade portuária'),r=node(popup,'div',null,'row isleRow'),d=node(r,'div',z.name+(z.i?' · Grau '+z.tier:''))
  const ways=land?'':' · '+S.ferries.filter(q=>q.a===z.i||q.b===z.i).map(q=>'⛵ '+S.islands[q.a===z.i?q.b:q.a].name).concat([[1,2],[2,3],[4,5],[5,9],[6,7]].filter(q=>q.includes(z.i)).map(q=>'a pé: '+S.islands[q[0]===z.i?q[1]:q[0]].name)).join(', ')
  node(d,'small',f+ways);if(z.wildlife&&state.nature?.seen?.[S.room+':'+z.i]!=null)node(d,'small',natureText(S.room+':'+z.i))
  if(land&&!remote){const b=node(d,'button','Caminhar');b.onclick=()=>{closePanel();walkRealm(z)}}
 }
}
// Caminha pelas estradas: passa por portões e pontes em vez de bater na Muralha.
let realmRoute=null
function walkRealm(z){
 const S=seaRealm(),G=10,key=(x,y)=>Math.round((x-p.x)/G)+','+Math.round((y-p.y)/G),ok=S.solid||S.open,goal=[z.x,z.y];for(let r=20;r<400&&!ok(...goal);r+=20)for(let i=0;i<12;i++){const u=z.x+r*Math.cos(i*.524),v=z.y+r*Math.sin(i*.524);if(ok(u,v)){goal[0]=u;goal[1]=v;break}}
 // Follow walkable cardinal segments without cutting across narrow bridges.
 const clear=(x,y,u,v)=>{for(let n=1;n<=G;n++)if(!ok(x+u*n/G,y+v*n/G))return false;return true}
 const start=[p.x,p.y],from=new Map([[key(...start),null]]),q=[start];let end=null
 for(let h=0;h<q.length&&h<100000;h++){const [x,y]=q[h];if(Math.hypot(x-goal[0],y-goal[1])<G){end=[x,y];break}for(const [u,v] of [[G,0],[-G,0],[0,G],[0,-G]]){const X=x+u,Y=y+v,k=key(X,Y);if(from.has(k)||!ok(X,Y)||!clear(x,y,u,v))continue;from.set(k,[x,y]);q.push([X,Y])}}
 if(!end)return tell(S.lost||'Não achei caminho daqui. Chegue mais perto da estrada.')
 const path=[];for(let a=end;a;a=from.get(key(...a)))path.unshift(a)
 realmRoute={room:p.room,path,sent:null};tell('A caminho de '+z.name)
}
function stepRealmRoute(){
 const r=realmRoute;if(!r)return
 if(p.room!==r.room||p.down||r.sent&&cmd.x!=null&&(cmd.x!==r.sent[0]||cmd.y!==r.sent[1])||cmd.auto){realmRoute=null;return}
 while(r.path.length&&Math.hypot(r.path[0][0]-p.x,r.path[0][1]-p.y)<.005)r.path.shift()
 if(!r.path.length){realmRoute=null;return}
 const [x,y]=r.path[0];if(!r.sent||r.sent[0]!==x||r.sent[1]!==y){Object.assign(cmd,{x,y,auto:null});r.sent=[x,y]}
}
function syncIsles(old,request){
 const v=state.isle,S=rules.realms[v?.realm]||rules.isles;if(!v)return
 stepRealmRoute()
 if(!seaHud){seaHud=node(document.body,'div');seaHud.id='seaHud';seaHud.setAttribute('role','status');seaHud.hidden=true}
 const run=v.run,left=v.voyage&&onDeck()?Math.max(0,Math.ceil((v.voyage.end-state.now)/1000)):null
 const active=v.salvage?.active&&p.room===rules.isles.room?v.salvage.active:null,air=active?Math.max(0,Math.ceil((active.end-state.now)/1000)):null
 const sig=JSON.stringify([left,air,active?.i,run&&[run.text,run.boss,run.pair,run.won,Math.ceil((run.end-state.now)/1000)]])
 if(sig!==seaSignature){
  seaSignature=sig;seaHud.replaceChildren();seaHud.hidden=left==null&&!run&&!active
  if(left!=null){node(seaHud,'b',S.ships[v.voyage.ship].name+' · '+(v.voyage.to==='mar'?S.name:S.ships[v.voyage.ship].port));node(seaHud,'span','Chegada em '+left+' s');const m=node(seaHud,'progress');m.max=S.crossing/1000;m.value=S.crossing/1000-left;const b=node(seaHud,'button','Cochilar até chegar');b.onclick=()=>send('sailSkip')}
  if(active){node(seaHud,'b','◇ Mergulho · '+rules.isles.salvage[active.i].name);node(seaHud,'span','Ar '+air+' s · vá até o losango ◆ e pressione P ou toque');const m=node(seaHud,'progress');m.max=25;m.value=air;m.setAttribute('aria-label','Ar restante');const b=node(seaHud,'button','Emergir');b.onclick=()=>send('isleSurface')}
  if(run){
   const bars=run.won?[]:run.pair||(run.boss?[run.boss]:[])
   if(!bars.length||run.mythic)node(seaHud,'b',run.name+(run.mythic?' · M'+run.grade:''))
   for(const q of bars){node(seaHud,'b',q.label+(q.shield?' · protegido':''));const m=node(seaHud,'progress');m.max=q.max;m.value=q.h;m.className='boss';m.setAttribute('aria-label','Vida de '+q.label)}
   node(seaHud,'span',run.text);const s=Math.max(0,Math.ceil((run.end-state.now)/1000));if(run.mythic&&run.prize){node(seaHud,'span',run.prize.first?'Prêmio semanal: +'+run.prize.gold+' ouro · +'+run.prize.xp+' XP'+(run.prize.piece?' · 1 peça':''):'Sem prêmio semanal nesta vitória.');if(run.prize.tint)node(seaHud,'span','Tinta liberada: '+run.prize.tint)}else if(run.fortress&&run.prize){node(seaHud,'span',run.prize.first?'Prêmio diário: +'+run.prize.gold+' ouro · +'+run.prize.xp+' XP'+(run.prize.piece?' · 1 peça':''):'Sem prêmio diário nesta vitória.');if(run.prize.tint)node(seaHud,'span','Tinta liberada: '+run.prize.tint)}else if(run.prize)node(seaHud,'span',run.coop&&!run.prize.first?'Sem prêmio nesta prova (diário recebido ou participação insuficiente).':'+'+run.prize.gold+' ouro · +'+run.prize.xp+' XP'+((run.coop?run.prize.piece:run.prize.first)?' · 1 peça':''))
   const b=node(seaHud,'button',(run.won?'Sair':'Desistir')+' · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));b.onclick=()=>send('expLeave')
  }
 }
 if(seaRoom()){
  const q=S.quests[v.tale.n],z=inIsles()&&S.at(p.x,p.y),e=v.event&&!v.event.done&&S.events.find(a=>a.kind===v.event.kind)
  document.querySelector('header h2').textContent=run?S.halls[run.hall].name:onDeck()?S.ships[(p.room-S.deck)>>1].name:v.rowing?S.row?.air||'Mar aberto':z?z.name:S.name
  if(seaOutdoors()||S.eternal!=null)document.querySelector('header div').textContent=(S.eternal!=null?S.sky:seaStorm(state.now)?'⛈ TEMPORAL':seaNight(state.now)?'☾ NOITE':'☀ DIA')+(e?' · '+S.mark+' '+e.label+(e.lights?' '+v.lights.length+'/'+e.lights:''):'')
  storyName.textContent=S.dialect?'Léxico da maré':q?q.title:S.title;storyHint.textContent=S.dialect?(v.dialect?.solved?'Intérprete das Marés conquistado':'Ouça os cinco habitantes e decifre a inscrição de Nhaari.'):q?q.text:'Todas as missões daqui foram concluídas';storyCount.textContent=S.dialect?(v.dialect?.heard.length||0)+'/5':q?v.tale.count+'/'+q.goal:''
  const here=z?S.key+z.i:null
  if(z&&here!==seaHere&&!state.note)tell('◇ '+z.name+(z.i?' · Grau '+z.tier:S.passage||S.mouths?' · Lugar seguro':' · Porto seguro'))
  if(z)seaHere=here
 }else seaHere=null
 if(active)document.querySelector('header div').textContent+=' · MERGULHO'
 if(old&&old.room!==p.room&&current===25)closePanel()
 if(current===25&&request?.action){const top=popup.scrollTop;seaPanel();popup.scrollTop=top}
}
