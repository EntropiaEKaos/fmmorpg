// Mundo vivo na tela: estação no chão e no ar, festival, legião cinzenta, obras e o painel Reino.
let realmTab=0,realmBar=null,realmBarSig='',realmToast=0,realmButton=null
const seasonNow=()=>state.season?.i??rules.seasons.at(state.now)
const seasonOut=()=>!p.match&&!state.war&&(!p.room||p.room===3||p.room===4)
const realmHash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
// ---- Chão: manchas presas ao mapa, sempre as mesmas para todos.
function seasonFloor(t){
 if(!seasonOut())return
 const s=seasonNow(),hot=!p.room&&['brasa','areia'].includes(rules.province(p.x,p.y)?.weather),G=74,still=calmMotion.matches;if(hot&&s===3)return
 c.save()
 for(let i=Math.floor((p.x-560)/G);i<=(p.x+560)/G;i++)for(let j=Math.floor((p.y-560)/G);j<=(p.y+560)/G;j++){
  const r=realmHash(i,j);if(r>[.34,.3,.42,.62][s])continue
  const x=i*G+realmHash(j,i)*G,y=j*G+realmHash(i+9,j)*G;if(p.room&&(Math.abs(x)>255||Math.abs(y)>155)||!p.room&&(rules.peakAt?.(x,y,30)||y<910&&x>-1060&&Math.abs(x-243-37*Math.sin(y/72))<62))continue
  const [u,v]=project(x,y),k=r*17
  if(s===3){c.globalAlpha=.62;c.fillStyle='#e8f4fb';for(let n=0;n<4;n++){c.beginPath();c.ellipse(u+(realmHash(n,i+j)-.5)*46,v+(realmHash(i,n+j)-.5)*21,17+n*4+k%7,7+n*1.6,0,0,7);c.fill()}c.globalAlpha=.8;box(u-9,v-3,13,1,'#ffffff')}
  else if(s===2){for(let n=0;n<17;n++){const a=realmHash(n,i*3+j);box(u+(a-.5)*78,v+(realmHash(j,n+i)-.5)*37,4+n%3,2+n%2,['#d8622c','#e8a03a','#b8402a','#f0c84a'][n%4])}}
  else if(s===0){for(let n=0;n<10;n++){const X=u+(realmHash(n,i*5+j)-.5)*66,Y=v+(realmHash(j*3,n+i)-.5)*34,f=['#ffb0d8','#fff0fa','#c8a0ff','#ffd86a'][(n+i&3)];box(X,Y,1,5,'#5aa04a');box(X-2,Y-3,5,4,f);box(X,Y-2,1,2,'#fff6b0')}}
  else{c.globalAlpha=.2;c.fillStyle='#ffcf5a';c.beginPath();c.ellipse(u,v,37+k%9,15,0,0,7);c.fill();c.globalAlpha=.75;for(let n=0;n<4;n++){const q=still?0:Math.round(Math.sin(t/700+n+i)*1.5);box(u-14+n*9+q,v-6-n%2*2,1,7,'#e0b04a')}}
  c.globalAlpha=1
 }
 c.restore()
}
// ---- Ar: pétalas, vagalumes ou calor, folhas e neve.
function seasonSky(w,h,t){
 if(!seasonOut())return
 const s=seasonNow(),night=Math.max(0,-Math.sin(t/90000)),still=calmMotion.matches,T=still?0:t;c.save();c.globalAlpha=.1;box(0,0,w,h,['#ff9ad0','#ffb02a','#ff7a2a','#9ad4ff'][s]);c.globalAlpha=1
 if(s===3)for(let i=0;i<70;i++){const z=1+i%3,x=((i*197+T*.012*z+Math.sin(T/900+i)*13)%(w+20)+w+20)%(w+20)-10,y=(i*131+T*.026*z)%(h+10)-5;box(x,y,z,z,z>2?'#ffffff':'#ffffffb0')}
 if(s===2)for(let i=0;i<24;i++){const x=((i*211+T*.03+Math.sin(T/600+i)*26)%(w+40)+w+40)%(w+40)-20,y=(i*137+T*.03)%(h+20)-10,q=Math.abs(Math.sin(T/210+i))*4+1;box(x,y,q,3,['#e8702c','#f0b03a','#c04a2a'][i%3])}
 if(s===0)for(let i=0;i<26;i++){const x=((i*223+T*.02+Math.sin(T/800+i)*22)%(w+40)+w+40)%(w+40)-20,y=(i*149+T*.017)%(h+20)-10;box(x,y,3,2,i%3?'#ffc0e0':'#fff4fa');box(x+1,y+1,2,1,'#ff9ac8')}
 if(s===1){for(let i=0;i<(night>.15?26:9);i++){const x=(i*241+Math.sin(T/1700+i*2)*46+w)%w,y=h*.2+(i*173)%(h*.7)+Math.sin(T/1100+i)*17,k=night>.15?.5+.5*Math.sin(T/320+i*1.9):.35;if(k>.1){glow(x,y,night>.15?9:5,'rgba(220,255,120,'+k*.8+')');box(x,y,1,1,'#faffc0')}}}
 c.restore()
}
// ---- Árvore e barraca do festival, na Vila do Cedro.
function festObjects(){
 const S=rules.seasons;if(p.room!==S.room)return []
 return [{x:S.x,y:S.y,wide:40,paint(u,v){
  const t=state.now,s=S.list[seasonNow()],near=Math.hypot(p.x-S.x,p.y-S.y)<=70,k=Math.min(1,(state.season?.tree||0)/S.tree),on=state.season?.until
  oval(u,v,31,10,'#101b2999');box(u-6,v-37,12,37,'#6a4630');box(u-6,v-37,3,37,'#8a6040');for(const [a,b,r] of [[-19,-47,17],[17,-49,18],[0,-66,21],[-9,-39,14],[13,-37,13]]){oval(u+a,v+b,r+2,r*.8+2,'#1a2430');oval(u+a,v+b,r,r*.8,['#5a9a4a','#4a8a3a','#c86a2c','#8ab0c8'][seasonNow()]);oval(u+a-3,v+b-4,r*.6,r*.4,['#7ac05a','#6aaa4a','#e89a3a','#e8f4fb'][seasonNow()])}
  for(let i=0;i<14;i++)if(i<2+12*k){const a=i*2.4,x=u+Math.cos(a)*(10+i*1.9),y=v-53+Math.sin(a)*(7+i*1.4);oval(x,y,2,2,s.color);if(on||i%3===0)glow(x,y,7+2*Math.sin(t/260+i),s.color+'aa')}
  if(on)glow(u,v-54,70+6*Math.sin(t/300),s.color+'66')
  box(u+31,v-29,3,29,'#6a4630');box(u+67,v-29,3,29,'#6a4630');for(let j=0;j<6;j++)box(u+27+j*8,v-37,8,9,j%2?'#fff6dc':s.color);box(u+31,v-15,39,8,'#a8703c');for(let j=0;j<4;j++)oval(u+37+j*9,v-17,3,3,j%2?s.color:'#ffe9b0')
  title(u+12,v-93,(near?'[P] ':'')+s.icon+' '+s.festival,near?'#89ffbf':s.color)
 }}]
}
// ---- Legião.
function drawLegion(a,x,y,t){
 const boss=a.legion==='general',cap=a.legion==='capitao',k=boss?1.75:cap?1.3:1,walk=Math.sin(t/110+a.x),m=legionPose(a,t),steel=boss?'#4a4c58':cap?'#5c5a68':'#6a6c78',lite=boss?'#8a8ea0':'#9a9cab',red=boss?'#a81c30':'#7a2434',hit=t-a.flash<130
 oval(x,y,15*k,5*k,'#08101f88');if(boss)glow(x,y-30,64+5*Math.sin(t/260),'#8a90a844')
 c.save();c.translate(x,y-(m.move?Math.abs(walk)*2*k:0));c.scale(k*m.face,k);if(hit)c.filter='brightness(2)'
 // Capa.
 for(let j=0;j<20;j++)box(-9-j*.2+Math.sin(t/300+j*.3)*j*.09,-26+j,14+j*.35,1,j%5?red:'#4a1420')
 for(const q of [-5,2]){box(q,-8+(m.move?walk*(q<0?1:-1)*1.5:0),4,8,'#2a2a34');box(q-1,-2,6,3,'#17171f')}
 box(-8,-25,16,18,'#1a1a24');box(-7,-24,14,16,steel);box(-7,-24,4,16,lite);box(-1,-22,2,12,'#2a2a34');box(-7,-12,14,3,'#8a7a4a')
 for(const q of [-11,7]){oval(q+2,-23,4,4,'#1a1a24');oval(q+2,-23,3,3,lite)}
 box(-6,-36,12,12,'#1a1a24');box(-5,-35,10,10,steel);box(-5,-35,10,3,lite);box(-4,-31,8,3,'#0a0a10');const eye=boss?'#ff5a3a':'#ffb04a';box(-3,-30,2,1,eye);box(1,-30,2,1,eye)
 if(boss){for(const q of [-1,1])for(let j=0;j<9;j++)box(q*(5+j*.8)-1,-36-j*1.4,3-j*.2,2,'#c8ccd8');box(-1,-42,2,7,'#a81c30')}else{for(let j=0;j<5;j++)box(-1,-40+j,2,1,red)}
 // Arma: lança do soldado, martelo do general.
 const wind=a.blast?Math.max(0,Math.min(1,1-(a.blast.at-t)/1200)):0;c.save();c.translate(11,-18);c.rotate(a.blast?-1.2*wind:.12+.05*walk)
 if(boss){box(-1,-24,3,38,'#5a4030');box(-8,-33,17,12,'#2a2a34');box(-7,-32,15,10,'#8a8ea0');box(-7,-32,15,3,'#c8ccd8');for(const q of [-9,8])box(q,-30,3,6,'#a81c30')}
 else{box(0,-24,2,37,'#6a4a30');for(let j=0;j<8;j++)box(1-j*.4,-31+j,j*.8+1,1,'#d8dce8')}
 c.restore();c.restore()
 if(boss||cap||a.id===p.target||a.h<a.max){const w=boss?70:34,top=y-(boss?92:cap?66:52);title(x,top-5,a.label,boss?'#ff9a8a':'#d8dce8');box(x-w/2-1,top-1,w+2,5,ink);box(x-w/2,top,w*Math.max(0,a.h)/a.max,3,'#c83a4a')}
}
const legionPoses=new Map()
function legionPose(a,t){let m=legionPoses.get(a.id);if(!m){if(legionPoses.size>80)legionPoses.clear();legionPoses.set(a.id,m={x:a.x,y:a.y,at:0,face:1})}const dx=.84*(a.x-m.x)-.54*(a.y-m.y);if(Math.hypot(a.x-m.x,a.y-m.y)>.4){m.at=t;if(Math.abs(dx)>.3)m.face=dx<0?-1:1;m.x=a.x;m.y=a.y}return {face:m.face,move:t-m.at<240}}
function legionObjects(t){
 const v=state.legion;if(p.room||!v)return []
 const list=[],L=rules.legion
 for(const i of new Set([...(v.held||[]),...(v.phase==='cerco'?[v.target]:[])])){
  const z=rules.provinces[i];if(!z?.village||Math.hypot(z.village.x-p.x,z.village.y-p.y)>1100)continue
  const held=v.held.includes(i);for(const [a,b] of z.village.houses.slice(0,held?4:2))list.push({x:z.village.x+a,y:z.village.y+b+2,service:true,paint(u,w){for(let n=0;n<7;n++){const k=(t/3600+n/7+a*.01)%1;c.globalAlpha=.42*(1-k);oval(u+Math.sin(k*5+n)*9+k*26,w-52-k*96,7+k*17,5+k*12,n%2?'#6a6c76':'#4a4c56')}c.globalAlpha=1}})
  if(held){const q=L.post(z);list.push({x:q.x,y:q.y,paint(u,w){oval(u,w,17,6,'#08101f88');box(u-2,w-86,4,86,'#3a3038');box(u-1,w-86,1,86,'#7a6a70');for(let j=0;j<34;j++){const s=Math.sin(t/240-j*.17)*j*.1;box(u+2+j,w-83+s,1,37-(j>24?(j-24)*1.6:0),j%9?'#5a5c68':'#4a4c56')}oval(u+17,w-66,7,7,'#c8ccd8');oval(u+17,w-66,5,5,'#5a5c68');box(u+15,w-69,2,6,'#a81c30');box(u+19,w-69,2,6,'#a81c30');glow(u,w-12,34+4*Math.sin(t/170),'#ff5a2c55');title(u,w-92,'Estandarte cinzento','#d8dce8')}})}
 }
 return list
}
// ---- Obras: um canteiro que cresce por fase.
const workArt={
 estalagem(u,v,n,t){const h=[0,17,37,46][n];oval(u,v,57,17,'#08101f66');box(u-50,v-h,101,h,'#8a6a48');for(let j=0;j<h;j+=7)box(u-50,v-j-1,101,1,'#6a4a30');for(const q of [-50,-17,14,46])box(u+q,v-h-2,5,h+2,'#5a3a24');if(n>1){box(u-9,v-25,19,25,'#3a2418');for(const q of [-38,22])box(u+q,v-31,15,13,n>2?'#ffd070':'#2a2430')}if(n>2){for(let j=0;j<31;j++)box(u-58+j*1.35,v-46-j,117-j*2.7,1,j%6<2?'#7a2c24':'#a8443a');box(u+27,v-88,11,24,'#6a6470');for(let i=0;i<5;i++){const k=(t/2700+i/5)%1;c.globalAlpha=.5*(1-k);oval(u+32+k*17,v-91-k*41,4+k*9,3+k*6,'#d8d4dc');c.globalAlpha=1}box(u+52,v-52,3,22,'#5a3a24');box(u+47,v-52,18,13,'#c89a4a');glow(u,v-21,72+4*Math.sin(t/300),'#ffb04a55')}},
 torres(u,v,n,t){for(const q of [-43,43]){const h=[0,34,71,92][n];oval(u+q,v,21,8,'#08101f66');for(let j=0;j<h;j++){const w=15-j*.045;box(u+q-w,v-j,w*2,1,j%9?'#7c7684':'#5a5460')}if(n>1)for(const k of [21,48])box(u+q-2,v-k-8,5,9,'#1a1420');if(n>2){for(let i=0;i<4;i++)box(u+q-16+i*9,v-h-9,6,9,'#7c7684');for(let i=0;i<6;i++){const f=9+9*Math.abs(Math.sin(t/150+i*2+q));box(u+q-8+i*3,v-h-3-f,3,f,i%2?'#ffc84a':'#ff6a2c')}glow(u+q,v-h-10,52+5*Math.sin(t/170),'#ff9a3c77')}}},
 arcos(u,v,n,t){const h=[0,26,58,66][n];oval(u,v,51,15,'#08101f66');for(const q of [-37,27])for(let j=0;j<h;j++)box(u+q,v-j,11,1,j%11?'#a8a4b0':'#7c7684');if(n>1)for(let i=0;i<=26;i++){const a=Math.PI*i/26;box(u-32*Math.cos(a)-5,v-58-31*Math.sin(a)-5,11,11,i%3?'#a8a4b0':'#8a8694')}if(n>2){for(let i=0;i<9;i++){const k=(t/1500+i/9)%1;c.globalAlpha=.6*Math.sin(k*3.14);c.strokeStyle=i%2?'#8adfff':'#fff0b0';c.lineWidth=2;c.beginPath();c.ellipse(u,v-38,23*k,35*k,0,0,7);c.stroke()}c.globalAlpha=1;glow(u,v-38,57+5*Math.sin(t/400),'#8adfff66')}},
 jardim(u,v,n,t){oval(u,v,46,17,'#08101f44');for(let i=0;i<10;i++){const a=i*.628;oval(u+44*Math.cos(a),v+16*Math.sin(a),6,4,'#8a8694')}if(n>0)oval(u,v,38,13,'#4a7a3c');if(n>1){box(u-3,v-39,7,39,'#7a5638');oval(u,v-6,17,6,'#5ac0d8')}if(n>2)for(let i=0;i<4;i++){const a=i*1.571+.4,x=u+17*Math.cos(a),y=v-47+11*Math.sin(a);oval(x,y,15,12,['#ff9ac8','#7ac05a','#e8903a','#d8ecf8'][i]);oval(x-3,y-3,8,5,['#ffd0e8','#a8e07a','#ffc05a','#ffffff'][i])}if(n>2)glow(u,v-46,62+4*Math.sin(t/500),'#ffe8a055')}
}
function workObjects(t){
 if(p.room||!state.works)return []
 const W=rules.works,list=[]
 for(const w of W.list){
  const s=state.works.find(s=>s.key===w.key);if(!s)continue
  const done=s.phase>=w.phases.length
  for(const [i,g] of (w.gates||[w]).entries()){if(Math.hypot(g.x-p.x,g.y-p.y)>980||i&&!done)continue
   list.push({x:g.x,y:g.y,wide:70,paint(u,v){
    workArt[w.key](Math.round(u),Math.round(v),s.phase,t);if(!done){for(const q of [-61,59]){box(u+q,v-(20+s.phase*17),3,20+s.phase*17,'#8a6a40');box(u+q-9,v-(11+s.phase*17),22,2,'#a88a50')}for(let j=0;j<3;j++)box(u-73+j*3,v+3-j*4,25-j*6,4,j%2?'#c89a5a':'#a87a40');for(let i=0;i<2;i++)landScene.paint(landScene.person('campones',i),u-29+i*61,v+11-(Math.sin(t/240+i*2)>.6?3:0),6,1.1)}
    const near=W.near(p,w);title(u,v+27,(near?'[P] ':'')+(w.gates&&done?g.name:w.name),near?'#89ffbf':'#ffe0a0');if(!done)title(u,v+41,'Obra · fase '+(s.phase+1)+' de '+w.phases.length,'#c8d4dc')}})}
 }
 return list
}
// ---- Interação.
function realmSpot(){
 const S=rules.seasons;if(p.room===S.room&&Math.hypot(p.x-S.x,p.y-S.y)<=70)return 0
 return rules.works.list.some(w=>rules.works.near(p,w)&&(!w.gates||rules.works.gate(p,w)<1||state.works?.find(s=>s.key===w.key)?.phase>=w.phases.length))?2:null
}
function realmUse(){const o=oddNear();if(o){oddUse(o);return true}const i=realmSpot();if(i==null)return false;realmTab=i;panel(28);return true}
function pickRealm(u,v){
 for(const o of state.odd||[]){if(o.art==='cervo')continue;const [a,b]=project(o.x,o.y);if(Math.hypot(u-a,v-b+16)>24)continue;if(Math.hypot(o.x-p.x,o.y-p.y)<=rules.riddles.range)oddUse(o);else{Object.assign(cmd,{x:o.x,y:o.y+22,auto:null});pointerMark={x:o.x,y:o.y+22,time:state.now}}return true}
 const spots=p.room===rules.seasons.room?[rules.seasons]:!p.room?rules.works.list.flatMap(w=>w.gates||[w]):[]
 for(const s of spots){const [a,b]=project(s.x,s.y);if(Math.hypot(u-a,v-b+32)>40)continue;if(realmSpot()!=null)realmUse();else{Object.assign(cmd,{x:s.x,y:s.y+40,auto:null});pointerMark={x:s.x,y:s.y+40,time:state.now};tell('Ao chegar, pressione P ou toque de novo.')}return true}
 return false
}
function realmMini(ctx,w,h,x,y,z){
 if(p.room)return
 const put=(g,s,f)=>{ctx.fillStyle=f;ctx.font='bold 13px Arial';ctx.fillText(s,w/2+(g.x-x)/z-6,h/2+(g.y-y)/z+4)}
 for(const i of state.legion?.held||[])put(rules.provinces[i].village,'⚑','#ff7a6a');if(state.legion?.phase==='cerco')put(rules.provinces[state.legion.target].village,'⚔','#ff5a3a')
 for(const s of state.works||[]){const q=rules.works.get(s.key),done=s.phase>=q.phases.length;for(const g of done&&q.gates||[q])put(g,q.icon,done?'#ffe08a':'#b8c0c8')}
}
function syncRealm(old,request){
 if(!realmButton){realmButton=node(document.getElementById('track'),'button','✸ Reino');realmButton.type='button';realmButton.id='realmButton';realmButton.onclick=()=>panel(28);realmBar=node(document.body,'div');realmBar.id='legionBar';realmBar.setAttribute('role','status');realmBar.hidden=true}
 const v=state.legion,z=v?.phase==='cerco'&&!p.room&&!p.match&&rules.provinces[v.target],near=z&&Math.hypot(z.village.x-p.x,z.village.y-p.y)<1000,left=near?Math.max(0,Math.ceil((v.end-state.now)/1000)):0,sig=near?[v.boss.h,v.food,left].join():'';realmButton.classList.toggle('alert',!!v&&(v.phase==='cerco'||v.held.length>0))
 if(sig!==realmBarSig){realmBarSig=sig;realmBar.replaceChildren();realmBar.hidden=!near;if(near){node(realmBar,'b','⚑ '+rules.legion.short+' cerca '+z.village.name);const m=node(realmBar,'progress');m.className='boss';m.max=v.boss.max;m.value=v.boss.h;m.setAttribute('aria-label','Vida do General');const f=node(realmBar,'progress');f.max=100;f.value=v.food;f.setAttribute('aria-label','Resistência da vila');node(realmBar,'span','Vila '+v.food+'% · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+(v.resist!=null?' · resiste a '+rules.elementNames[v.resist]:''))}}
 const n=p.legionNote;if(n&&n.at!==realmToast){if(old&&state.now-n.at<8000)tell(n.text);realmToast=n.at}
 if(seasonOut()||!p.room){const s=rules.seasons.list[seasonNow()],head=document.querySelector('header div');head.textContent+=' · '+s.icon+' '+s.name.toUpperCase();const here=!p.room&&rules.province(p.x,p.y);if(here&&v?.held.includes(here.i))head.textContent+=' · ⚑ TOMADA'}
 if(current===28&&old&&(request?.action||p.fest?.coins!==old.fest?.coins)){const top=popup.scrollTop;realmPanel();popup.scrollTop=top}
}
// ---- Painel Reino.
function realmPanel(){
 const t=state.now;current=28;popup.hidden=false;popup.dataset.view=28;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=closePanel;close.setAttribute('aria-label','Fechar');node(popup,'b','Reino');node(popup,'hr')
 const tabs=node(popup,'div',null,'palActions');['Estação','General Cinzento','Obras','Ofícios','Enigmas','Guerra','Chefes','Coliseu','Casas'].forEach((s,i)=>{const b=node(tabs,'button',s);b.type='button';if(i===realmTab)b.className='on';b.onclick=()=>{realmTab=i;realmPanel()}})
 const add=(tag,text,cls)=>node(popup,tag,text,cls),button=(at,text,op,fields,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=()=>send(op,fields);return b},row=(title,text)=>{const r=add('div',null,'row'),d=node(r,'div',title);if(text)node(d,'small',text);return node(r,'div')},bar=(max,value,label)=>{const m=add('progress');m.max=max;m.value=value;m.style.width='100%';m.setAttribute('aria-label',label)}
 const left=ms=>{const m=Math.max(0,Math.ceil(ms/60000));return m>=1440?Math.floor(m/1440)+' d '+Math.floor(m%1440/60)+' h':m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min'}
 if(realmTab===3)return mastersPage(popup)
 if(realmTab===4)return riddlesPage(popup)
 if(realmTab===5)return feudPage(popup)
 if(realmTab===6)return hourPage(popup)
 if(realmTab===7)return bellaPage(popup)
 if(realmTab===8)return housePage(popup)
 if(realmTab===0){
  const S=rules.seasons,i=seasonNow(),s=S.list[i],here=realmSpot()===0&&p.room===S.room,coins=S.coins(p),v=state.season||{}
  const h=add('h3',s.icon+' '+s.name,'story-title');h.style.color=s.color;add('p',s.text+' Muda em '+left(S.ends(t)-t)+'. Depois vem '+S.list[(i+1)%4].name+'.');const wild=rules.wild.all.filter(q=>q.season===i);add('p','Só aparecem agora: '+wild.map(q=>q.name+' ('+rules.wild.zone(q).name+')').join(' e ')+'.')
  add('h3',s.festival,'story-title');add('p','Você tem '+coins+' lembranças. Cada '+S.every+' abates, coletas ou fabricações rendem uma, até '+S.cap+' por semana ('+(p.fest?.week===S.week(t)?p.fest.earned:0)+' nesta).');if(!here)add('p','Vá à árvore na Vila do Cedro para usar as lembranças.')
  add('p',v.until?'A árvore floresceu: +'+S.xp+'% de XP para todos por '+left(v.until-t)+'.':'A árvore é de todos. Com '+S.tree+' lembranças ela floresce e dá +'+S.xp+'% de XP ao reino por '+S.boon/60000+' min.');bar(S.tree,v.tree||0,'Árvore da estação');const acts=add('div',null,'palActions');for(const n of [5,20])button(acts,'Oferecer '+n,'festTree',{n},!here||coins<n)
  for(const q of S.shop.filter(q=>q.season==null||q.season===i)){const got=S.got(p).includes(q.id);button(row(q.name,q.price+' lembranças'),got?'Seu':'Trocar','festBuy',{id:q.id},!here||got||coins<q.price)}
 }
 if(realmTab===1){
  const L=rules.legion,v=state.legion;add('h3',L.name,'story-title');if(!v)return
  const z=v.target!=null&&rules.provinces[v.target];add('p',v.phase==='cerco'?'Agora ele cerca '+z.village.name+', em '+z.name+'.':v.phase==='exilio'?'Expulso. Batedores acham que ele volta em '+left(v.wait*60000)+' de jogo.':z?'Fogo nas torres: ele marcha para '+z.village.name+'.':'A legião se move. Ninguém sabe para onde.')
  add('p',v.held.length?'Vilas tomadas: '+v.held.map(i=>rules.provinces[i].village.name+' ('+rules.provinces[i].name+')').join(', ')+'. A feira fica fechada até alguém vencer a guarda e queimar o estandarte.':'Nenhuma vila tomada.');add('p','Ele foi expulso '+v.falls+(v.falls===1?' vez.':' vezes.')+(v.rival?' Quem ele não esquece: '+v.rival.name+(v.rival.n>1?', '+v.rival.n+' vezes.':'.'):'')+(v.resist!=null?' A armadura dele agora resiste a '+rules.elementNames[v.resist]+'.':''))
  add('h3','Como funciona','story-title');for(const s of ['O cerco dura '+L.siege/60000+' minutos. Derrote o General antes que os estoques acabem.','Quem mais o feriu vira o alvo preferido dele na volta.','Ele aprende: o elemento que mais doeu perde '+L.learn+'% de força na próxima.','Quanto mais vilas ele tem, mais forte fica.'])add('p',s)
 }
 if(realmTab===2){
  const W=rules.works;add('p','Obras são permanentes e de todos. Entregue materiais no canteiro. Quem ajuda fica com o nome na placa.')
  for(const w of W.list){
   const s=(state.works||[]).find(s=>s.key===w.key);if(!s)continue
   const done=s.phase>=w.phases.length,near=W.near(p,w);add('h3',w.icon+' '+w.name,'story-title');add('p',(done?w.done:w.text)+' '+(rules.province(w.x,w.y)?.name||'')+' · '+w.x+', '+w.y+'.')
   if(done){if(near){const a=add('div',null,'palActions');if(w.key==='estalagem')button(a,'Descansar','workRest',{id:w.key});for(const [i,g] of (w.gates||[]).entries())button(a,g.name+' · '+w.toll,'workGate',{id:w.key,i},i===W.gate(p,w)||p.gold<w.toll)}}
   else{add('p','Fase '+(s.phase+1)+' de '+w.phases.length+'.');for(const [k,need] of Object.entries(w.phases[s.phase])){const g=W.goods[k],have=Math.floor(W.has(p,g)),n=s.given[k]||0,at=row(g.name+' · '+n+' / '+need,near?'Você tem '+have:'');if(near&&n<need)for(const q of g.gold?[50,500]:[1,10])button(at,'+'+q,'workGive',{id:w.key,key:k,n:q},!have);else if(n>=need)at.textContent='✓'}}
   if(near&&s.names?.length)add('p','Placa: '+s.names.join(', ')+(s.people>s.names.length?' e mais '+(s.people-s.names.length):'')+'. Sua parte: '+s.mine+'.')
   else if(s.people)add('p',s.people+(s.people===1?' herói ajudou.':' heróis ajudaram.'))
  }
 }
}
Object.assign(homeArt,{
 orbe(u,v,t){oval(u,v,15,5,'#1a101a66');box(u-9,v-9,19,9,'#4a3a5a');box(u-6,v-16,13,7,'#6a5080');const h=29+2*Math.sin(t/600);oval(u,v-h,12,12,'#2a1a5a');oval(u,v-h,10,10,'#5a3ab0');for(let i=0;i<7;i++){const a=t/900+i*.9;box(u+7*Math.cos(a)*Math.sin(i),v-h+7*Math.sin(a*1.3),1,1,'#fff6c0')}oval(u-3,v-h-4,3,2,'#c8b0ff');glow(u,v-h,41+4*Math.sin(t/350),'#8a6aff77')},
 arcoflores(u,v,t){oval(u,v,27,8,'#1a101a66');for(let i=0;i<=24;i++){const a=Math.PI*i/24,x=u-24*Math.cos(a),y=v-22-26*Math.sin(a);oval(x,y,5,4,i%2?'#5a9a4a':'#7ac05a');if(i%2)oval(x,y-1,3,3,['#ff9ac8','#fff0fa','#c8a0ff'][i%3])}for(const q of [-26,22]){box(u+q,v-22,4,22,'#8a6040');for(let j=0;j<4;j++)oval(u+q+2+(j%2?3:-3),v-4-j*5,3,3,j%2?'#ff9ac8':'#6ab05a')}},
 potevagalume(u,v,t){oval(u,v,11,4,'#1a101a66');box(u-9,v-25,19,24,'#cfe8f055');box(u-9,v-25,2,24,'#ffffff99');box(u-7,v-30,15,5,'#8a6040');box(u-9,v-2,19,2,'#a8c8d0');for(let i=0;i<5;i++){const x=u+Math.sin(t/700+i*2)*6,y=v-13+Math.cos(t/520+i*1.7)*8;glow(x,y,8+3*Math.sin(t/250+i),'#d8ff7acc');box(x,y,2,2,'#faffc0')}},
 mesacolheita(u,v){oval(u,v,31,9,'#1a101a66');for(const q of [-25,21])box(u+q,v-14,5,14,'#5a3420');box(u-29,v-19,59,6,'#a8703c');box(u-29,v-19,59,2,'#c89050');oval(u-15,v-24,8,6,'#e8782c');box(u-16,v-31,3,3,'#5a8a3a');for(let i=0;i<5;i++)oval(u+1+i%3*5,v-22-(i>2?4:0),3,3,'#8a2a5a');box(u+15,v-26,11,7,'#d8a050');for(let i=0;i<3;i++)box(u+16+i*3,v-26,1,3,'#8a5a24')},
 boneconeve(u,v,t){oval(u,v,15,5,'#1a101a66');oval(u,v-10,14,11,'#dce8f0');oval(u-2,v-12,10,8,'#ffffff');oval(u,v-28,10,9,'#e8f2f8');oval(u-1,v-30,7,6,'#ffffff');for(const q of [-4,2])box(u+q,v-31,2,2,'#1a1a24');for(let i=0;i<7;i++)box(u+i,v-28,1,2,'#ff8a2c');box(u-11,v-22,22,4,'#c83a4a');box(u+5,v-21,4,10,'#c83a4a');box(u-8,v-41,16,3,'#2a2430');box(u-6,v-49,12,9,'#2a2430');for(const q of [-1,1])for(let j=0;j<9;j++)box(u+q*(12+j),v-17-j*.7,2,1,'#6a4630')}
})
