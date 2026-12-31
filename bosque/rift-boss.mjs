// Roteiro das Fendas: duas levas, um salão com tarefa e um chefe. expeditions.mjs cuida da sala, do prêmio e da saída.
import './rifts.js'
const R=rules.rifts,M=rules.mythic,foe=r=>(r.mythic?M:R).foe(r.grade),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const riftKinds={fenda:{name:'Fenda Sem Fundo',min:1,max:5,gold:R.prize(1).gold,xp:R.prize(1).xp,rank:2,realm:4,limit:R.limit}}
const has=(r,key)=>r.twists.some(q=>q.key===key)
const spots=[[-60,-66],[70,-60],[-60,66],[70,62],[120,0],[10,-88],[10,86],[150,-40],[150,44]]
function wave(r,api,n,far=0){
 const f=foe(r);for(let i=0;i<n;i++){const [x,y]=spots[(i+far)%spots.length],spot=[[x,y],[x*.7,y*.7],[x*.4,y*.4]].find(q=>api.open(r,...q))||[0,0];api.spawn(r,r.theme.crew[i%2],...spot,{hp:f.hp,power:f.power,element:r.element})}
}
// Golpes de chefe. Todos aparecem no chão antes.
export const riftMoves={
 chuva(r,t,api,group,b,hit){for(const q of api.pick(group,3)){api.hazard(r,t,1500,{x:q.x,y:q.y,radius:38,element:r.element,damage:hit,of:b.id});api.hazard(r,t,2300,{x:q.x+api.random()*90-45,y:q.y+api.random()*90-45,radius:30,element:r.element,damage:hit})}},
 aneis(r,t,api,group,b,hit){for(let i=0;i<3;i++)api.hazard(r,t,1300+i*650,{shape:'ring',x:b.x,y:b.y,inner:i*62,radius:i*62+54,element:r.element,damage:hit,of:b.id})},
 ondas(r,t,api,group,b,hit){const gap=Math.floor(api.random()*4);for(let i=0;i<5;i++)if(i!==gap&&i!==gap+1)api.hazard(r,t,2000,{shape:'line',x:-260,y:-92+i*46,u:260,v:-92+i*46,radius:21,element:r.element,damage:hit,of:b.id})},
 cruz(r,t,api,group,b,hit){const a=r.turn*.45;for(let i=0;i<4;i++){const w=a+i*Math.PI/2;api.hazard(r,t,1500,{shape:'line',x:b.x,y:b.y,u:b.x+300*Math.cos(w),v:b.y+300*Math.sin(w),radius:17,element:r.element,damage:hit,of:b.id})}},
 investida(r,t,api,group,b,hit){const q=api.pick(group,1)[0],n=d(q,b)||1;let x=b.x,y=b.y;for(let s=10;s<=360;s+=10){const u=Math.round(b.x+(q.x-b.x)/n*s),v=Math.round(b.y+(q.y-b.y)/n*s);if(!api.open(r,u,v))break;x=u;y=v}
  api.hazard(r,t,1400,{shape:'line',x:b.x,y:b.y,u:x,v:y,radius:27,element:r.element,damage:Math.round(hit*1.2),of:b.id});r.dash={at:t+1400,x,y}},
 chamado(r,t,api,group,b,hit){if(api.crew(r).length<5)wave(r,api,2,r.turn%7);api.hazard(r,t,1400,{x:b.x,y:b.y,radius:74,element:r.element,damage:hit,of:b.id})}
}
export const riftScripts={fenda:{
 stage(r,n,t,api){
  // O salão do meio muda com o dia e com o grau.
  r.hall=n===0?0:n===1?(r.mythic?r.mythicRoute.hall:1+(r.grade+Math.floor(r.start/86400000))%2):3
  api.gather(r);r.seen=new Set();r.task=null
  if(n===0){r.wave=1;wave(r,api,4);r.text='Limpe a entrada. Leva 1 de 2.'}
  if(n===1){
   const seats=[[-110,-52],[120,-48],[10,74]].map(([x,y])=>api.open(r,x,y)?[x,y]:[x*.7,y*.7])
   if(r.mythic?r.mythicRoute.task==='resgate':(r.grade+Math.floor(r.start/86400000)+Math.floor(r.start/1000))%2){r.task='resgate';r.props=seats.map(([x,y])=>({x,y,kind:'mineiro',on:false,k:0}));r.text='Fique ao lado dos mineiros presos para soltar as pedras: 0 de 3.'}
   else{r.task='nucleo';const f=foe(r);r.cores=seats.map(([x,y])=>api.spawn(r,r.theme.crew[1],x,y,{hp:f.hp*3,still:true,crystal:true,strike:null,reach:0,power:0,label:'Núcleo',element:r.element}));r.text='Quebre os três núcleos. Eles pulsam: saia de perto a tempo.'}
   wave(r,api,2,4)
  }
  if(n===2){const f=foe(r);r.boss=api.spawn(r,r.theme.boss,100,0,{hp:f.boss,power:f.power,element:r.element});r.text=r.boss.label+' acordou.'
   if(r.mythic){
    r.boss.shield=true;r.mythicParticipants=new Set()
    r.anchors=[[-90,-55],[-90,55]].map(([x,y])=>api.spawn(r,r.theme.crew[1],x,y,{hp:f.hp*2,still:true,crystal:true,strike:null,reach:0,power:0,label:'Âncora Mítica',element:r.element}))
    r.text='Escudo mítico: destrua as duas âncoras antes de enfrentar o chefe.'
   }}
 },
 tick(r,t,group,api){
  const f=foe(r)
  if(has(r,'esporo'))for(const m of r.near||[])if(m.h<=0&&!r.seen.has(m)&&m!==r.boss){r.seen.add(m);api.hazard(r,t,1200,{x:m.x,y:m.y,radius:44,element:4,damage:Math.round(f.hit*.7)})}
  const here=api.crew(r);r.near=here
  if(r.stage===0){
   if(here.length)return
   if(r.wave===1){r.wave=2;wave(r,api,5,2);r.text='Vêm mais. Leva 2 de 2.';return}
   return 'next'
  }
  if(r.stage===1){
   if(r.task==='resgate'){
    let n=0
    for(const q of r.props){
     if(!q.on&&group.some(p=>d(p,q)<=36)){q.k=Math.min(1,q.k+.05/3);if(q.k>=1){q.on=true;for(const p of group)p.blessed=t}}
     if(q.on)n++
    }
    r.text='Fique ao lado dos mineiros presos para soltar as pedras: '+n+' de 3.'
    if(n===3)return 'next'
    if(t>=r.next&&here.length<4){wave(r,api,2,++r.turn);r.next=t+9000}
    return
   }
   const left=r.cores.filter(m=>m.h>0);r.text='Quebre os núcleos: '+(3-left.length)+' de 3. Eles pulsam: saia de perto a tempo.'
   if(!left.length)return 'next'
   if(t>=r.next){r.turn++;for(const m of left)api.hazard(r,t,1600,{x:m.x,y:m.y,radius:66,element:r.element,damage:f.hit,of:m.id});r.next=t+4600}
   return
  }
  const b=r.boss
  if(r.mythic){
   const left=r.anchors.filter(m=>m.h>0)
   if(left.length){
    r.text='Escudo mítico · Âncoras '+(2-left.length)+'/2. Desvie das pulsações!'
    if(t>=r.next){for(const m of left)api.hazard(r,t,1600,{x:m.x,y:m.y,radius:58,element:r.element,damage:f.hit});r.next=t+3900}
    return
   }
   if(b.shield){b.shield=false;r.text='Escudo rompido! '+b.label+' vulnerável.';r.next=t+1800}
  }
  if(b.h<=0)return 'win'
  if(r.dash&&t>=r.dash.at){b.x=r.dash.x;b.y=r.dash.y;r.dash=null}
  if(r.echo&&t>=r.echo.at){for(const h of r.echo.list)api.hazard(r,t,1000,{...h,damage:Math.round(h.damage*.5)});r.echo=null}
  if(!r.dash)api.chase(r,b,group,1.3)
  if(t<r.next||!group.length)return
  const from=r.hazards.length,low=b.h<b.max*.5,move=r.theme.moves[r.turn++%3];riftMoves[move](r,t,api,group,b,f.hit)
  if(low&&r.grade>=5&&move!=='chuva')riftMoves.chuva(r,t,api,api.pick(group,1),b,Math.round(f.hit*.8))
  if(has(r,'eco')&&move!=='chamado')r.echo={at:t+2100,list:r.hazards.slice(from).map(({shape,x,y,u,v,radius,inner,element,damage})=>({shape,x,y,u,v,radius,inner,element,damage}))}
  r.next=t+(low&&has(r,'furia')?2900:low?3700:4300)
 }
}}
