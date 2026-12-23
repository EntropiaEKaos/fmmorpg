// Campo na tela: horta na casa, linha de pesca, pesqueiros e as páginas Horta, Cozinha e Pesca da Agenda.
let fieldToast=0,rodBox=null,rodSig='',seedPick='trigo',plateMany=1
// ---- Desenho. Planta em (u,v), estágio 1 broto, 2 folhas, 3 maduro.
function drawCrop(q,stage,u,v,t,wet){
 oval(u,v,18,7,'#1a120a88');oval(u,v-2,17,7,wet?'#4a2e1c':'#6e4628');for(let i=-2;i<3;i++)box(u+i*6-2,v-4+(i&1),4,2,wet?'#36200f':'#54341c');if(!stage)return
 const sway=calmMotion.matches?0:Math.sin(t/600+u*.3),low=['cenoura','abobora','cogumelo','morango'].includes(q.key)
 for(const [i,s] of [-9,0,9].entries()){const x=u+s,y=v-3+(i===1?2:0),h=stage===1?5:low?9:stage===2?15:21;if(q.key==='cogumelo'){box(x-1,y-h*.7,3,h*.7,'#e8dcc8');oval(x,y-h*.7,stage*2+1,stage+1,q.color);if(stage===3){box(x-2,y-h*.7-1,2,1,'#fff');glow(x,y-7,13,q.light+'66')}continue}
  for(let j=0;j<h;j+=2)box(x+Math.round(sway*j/h),y-j,2,2,stage===3&&q.key==='trigo'?'#c8a040':'#4a8a3a');const top=x+Math.round(sway);if(stage>1)for(const k of [-1,1])oval(top+k*4,y-h*.55,4,2,'#5aa048')
  if(stage<3)continue
  if(q.key==='trigo')for(let j=0;j<4;j++)box(top-1+(j%2?2:-1),y-h-j*2,3,3,j%2?q.light:q.color)
  else if(q.key==='milho'){box(top+2,y-h*.7,4,8,q.color);box(top+3,y-h*.7,1,8,q.light)}
  else if(q.key==='cenoura'){box(top-1,y-2,5,4,q.color);box(top,y-1,2,2,q.light)}
  else if(q.key==='abobora'){if(i===1){oval(x,y-5,11,8,q.color);for(const k of [-5,0,5])box(x+k,y-11,2,12,q.light+'aa');box(x-1,y-15,3,4,'#4a7a2a')}}
  else if(q.key==='sonho'){for(let k=0;k<5;k++)oval(top+Math.cos(k*1.257)*4,y-h+Math.sin(k*1.257)*3,3,2,q.color);oval(top,y-h,2,2,'#fff6c8');glow(top,y-h,16,q.light+'77')}
  else if(q.key==='uva')for(let k=0;k<6;k++)oval(top+[-2,2,-3,1,0,-1][k],y-h*.7+k*1.7,2,2,k%2?q.light:q.color)
  else for(const [a,b] of [[-4,.8],[3,.6],[0,1]]){oval(top+a,y-h*b,3,3,q.color);box(top+a-1,y-h*b-2,1,1,q.light)}
 }
 if(stage===3&&Math.sin(t/300+u)>.4)box(u+7,v-25,2,2,'#fff6c8')
}
function fieldObjects(t){
 const list=[]
 if(p.room===5&&state.estate?.farm)state.estate.farm.forEach((q,i)=>{const x=-196+i%10*43,y=139+(i>9?38:0);list.push({x,y,service:true,paint(u,v){box(u-20,v-1,40,8,'#5a3820');box(u-20,v-1,40,2,'#8a5c34');if(q)drawCrop(rules.farm.get(q.k),rules.farm.stage(q,t),u,v,t,q.w);else drawCrop(null,0,u,v,t)}})})
 if(!p.room&&!state.war)for(const s of rules.angle.spots)if(Math.hypot(s.x-p.x,s.y-p.y)<1100)list.push({x:s.x,y:s.y,wide:60,service:true,paint(u,v){
  oval(u,v+3,32,9,'#08101f66');for(let i=0;i<6;i++)box(u-27+i*9,v-5+(i%2),8,9,i%2?'#8a6038':'#a07444');for(const q of [-26,24]){box(u+q,v-13,4,22,'#5a3a22');box(u+q,v-14,4,3,'#c89a5c')}box(u-13,v-15,17,11,'#6a4428');box(u-11,v-13,13,3,'#c8d8e8');box(u-9,v-14,4,2,'#ff8a5a')
  for(let i=0;i<3;i++){const k=(t/1900+i/3)%1;c.globalAlpha=1-k;c.strokeStyle='#c8f0ff';c.lineWidth=1;c.beginPath();c.ellipse(u+37,v+5,4+k*17,2+k*7,0,0,7);c.stroke();c.globalAlpha=1}
  title(u,v-24,(Math.hypot(s.x-p.x,s.y-p.y)<rules.angle.range?'[P] Pescar · ':'')+s.name,'#a8f0ff')}})
 return list
}
function drawRod(a,x,y,t){
 const r=a.rod;if(!r)return;let [u,v]=project(r.x,r.y);const s=u<x?-1:1;u+=s*16;v+=4;const hx=x+s*7,hy=y-15,tx=x+s*25,ty=y-39+(r.b?6:0),bob=r.b?5+Math.sin(t/45)*2:Math.sin(t/420)*1.5
 c.strokeStyle='#8a5c34';c.lineWidth=2;c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(x+s*15,y-37,tx,ty);c.stroke();c.strokeStyle='#e8f4ffaa';c.lineWidth=1;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo((tx+u)/2,Math.max(ty,v)-(r.b?8:0),u,v+bob);c.stroke()
 box(u-2,v-4+bob,5,3,'#ff4a3a');box(u-2,v-1+bob,5,3,'#fff');for(let i=0;i<(r.b?3:1);i++){const k=(t/(r.b?420:1500)+i/3)%1;c.globalAlpha=1-k;c.strokeStyle='#d8f6ff';c.beginPath();c.ellipse(u,v+5,4+k*(r.b?21:13),2+k*7,0,0,7);c.stroke();c.globalAlpha=1}
 if(r.b){title(x,y-67,'!','#ffe07a');glow(u,v,22,'#a8f0ff66')}
}
function drawFish(cv,q,known){
 cv.width=116;cv.height=62;const g=cv.getContext('2d'),r=(x,y,w,h,f)=>{g.fillStyle=known?f:'#24384a';g.fillRect(x,y,w,h)},big=q.rank===3?1.18:1,L=(q.max/q.min>3||/enguia|lamento/.test(q.key)?34:28)*big,H=(/enguia|lamento/.test(q.key)?5:/balao|leque|carpa|mortos|nuvem/.test(q.key)?14:10)*big;g.fillStyle='#0d2434';g.fillRect(0,0,116,62)
 for(let x=-L;x<=L;x+=2){const h=Math.sqrt(Math.max(0,1-(x/L)**2))*H;r(58+x,31-h,2,h*2,q.color);r(58+x,31+h*.35,2,h*.65,'#ffffff44');r(58+x,31-h,2,2,'#00000044')}
 for(let j=0;j<11;j++)r(58-L-j-1,31-j*.9*H/9,2,j*1.8*H/9+1,q.color);for(let j=0;j<8;j++)r(56-j,31-H-7+j,8+j,2,q.color);r(58+L*.6,28,4,4,'#fff');r(58+L*.6+1,29,2,2,'#101820');if(q.rank===3)for(let i=0;i<4;i++)r(38+i*13,26+(i%2)*6,3,3,'#fff6c8');if(/bagre|tita|abissal/.test(q.key))for(const s of [0,5])r(58+L-3,35+s,11,1,q.color)
}
// ---- Usar com P: fisgar tem preferência; depois, jogar a linha.
const fieldSpot=()=>rules.angle.near(p,state.nodes)
function fieldUse(){if(p.rod){send('rodPull');return true}if(!fieldSpot()||rules.isTown(p.room)||p.room===5||p.match)return false;send('rodCast');return true}
function syncField(old,request){
 const n=p.fieldNote;if(n&&n.at!==fieldToast){if(old&&state.now-n.at<8000)tell(n.text);fieldToast=n.at}
 if(!rodBox){rodBox=node(document.body,'div');rodBox.id='rodBox';rodBox.hidden=true;rodBox.setAttribute('role','status')}
 const near=!p.rod&&!p.match&&p.room!==5&&!rules.isTown(p.room)&&fieldSpot(),sig=p.rod?p.rod.b?'puxa':'espera':near?'perto':'';if(sig!==rodSig){rodSig=sig;rodBox.replaceChildren();rodBox.hidden=!sig;rodBox.className=sig==='puxa'?'now':'';if(sig){const b=node(rodBox,'button',sig==='puxa'?'Puxar! [P]':sig==='espera'?'Espere a boia afundar…':'≈ Pescar [P]');b.type='button';b.onclick=()=>send(sig==='perto'?'rodCast':'rodPull');if(sig==='espera'){b.disabled=true;const q=node(rodBox,'button','Recolher');q.type='button';q.onclick=()=>send('rodCast')}}}
}
// ---- Páginas.
const cropPic=(at,q,stage,wet)=>{const cv=node(at,'canvas');cv.width=64;cv.height=50;const old=c;c=cv.getContext('2d');c.imageSmoothingEnabled=false;try{drawCrop(q,stage,32,42,0,wet)}finally{c=old}return cv}
function farmPage(area){
 const F=rules.farm,K=rules.kitchen,t=state.now,{add,button,actions,head,row}=pageKit(area),here=F.place(p),visit=p.room===5&&p.visiting;add('p',p.house?'Sua casa tem '+F.plots(p)+' canteiros. Outro a cada 8 níveis, até '+F.most+'.':'Você tem '+F.town+' canteiros comuns, em qualquer cidade ou vila. Com uma casa, a horta fica nela e cresce.')
 if(visit){const beds=state.estate.farm;add('p',beds?'Horta de '+state.estate.name+'. Regar ajuda as plantas dele e rende '+F.helpGold+' de ouro, até '+F.helps+' casas por dia.':'Quem mora aqui não plantou nada.');button(actions(),'Regar para '+state.estate.name,'farmHelp',!beds)}
 else if(!here)add('p',p.house?'Entre na sua casa para cuidar da horta.':'Vá a uma cidade ou vila para usar os canteiros.')
 const beds=Array.from({length:Math.max(F.plots(p),F.beds(p).findLastIndex(Boolean)+1)},(_,i)=>F.beds(p)[i]||null),grid=add('div',null,'bedGrid');beds.forEach((q,i)=>{const cp=q&&F.get(q.k),ripe=F.ripe(q,t),d=node(grid,'div',null,ripe?'ripe':'');cropPic(d,cp,F.stage(q,t),q?.w);node(d,'b',cp?cp.name:'Vazio');node(d,'small',!q?'':ripe?'Pronto':untilText(q.end-t)+(q.w?' · regado':''));if(!q)button(d,'Plantar',()=>send('farmPlant',{i,id:seedPick}),!here||i>=F.plots(p)||p.gold<F.get(seedPick).price||p.level<F.get(seedPick).level)})
 const a=actions();button(a,'Colher tudo','farmPick',!here||!beds.some(q=>F.ripe(q,t)));button(a,'Regar tudo','farmWater',!here||!beds.some(q=>q&&!q.w&&!F.ripe(q,t)))
 head('Semente · '+F.get(seedPick).name);const now=rules.seasons.at(t),seeds=add('div',null,'bedGrid seeds');for(const q of F.crops){const b=node(seeds,'button',null,q.key===seedPick?'on':'');b.type='button';b.disabled=p.level<q.level;cropPic(b,q,3);node(b,'b',q.name);node(b,'small',p.level<q.level?'Nível '+q.level:q.price+' ouro · '+(q.ms<3600000?q.ms/60000+' min':(q.ms/3600000).toLocaleString('pt-BR')+' h')+(q.season===now?' · da estação':''));b.onclick=()=>{seedPick=q.key;agendaRedraw()}}
 add('p','Plantas da estação rendem 1 a mais e têm o dobro de chance de nascer gigantes. Regar uma vez corta um quarto do tempo. Nada murcha.')
}
function kitchenPage(area){
 const K=rules.kitchen,t=state.now,{add,button,actions,head,row}=pageKit(area),fed=K.fed(p,t);add('p','Você já preparou '+K.chef(p)+' pratos. '+(fed?'Agora: '+K.get(p.fed.k).name+' ('+K.text(K.get(p.fed.k))+') por '+untilText(p.fed.until-t)+'.':'Nenhum prato valendo. Vale um por vez, e não em PvP.'))
 const many=actions();for(const n of [1,5]){const b=button(many,'Preparar '+n,()=>{plateMany=n;agendaRedraw()});if(n===plateMany)b.className='on'}
 for(const feast of [false,true]){head(feast?'Banquetes · para todos a '+K.range+' passos':'Pratos');for(const q of K.dishes.filter(q=>!!q.feast===feast)){const open=K.chef(p)>=q.chef,have=K.plate(p,q.key),enough=Object.entries(q.need).every(([k,n])=>K.have(p,k)>=n*plateMany),at=row(q.name+(have?' × '+have:''),open?[Object.entries(q.need).map(([k,n])=>K.label(k)+' '+K.have(p,k)+'/'+n*plateMany).join(' · '),K.text(q)+' · '+q.ms+' min']:'Prepare '+(q.chef-K.chef(p))+' pratos a mais para aprender.');if(have)button(at,feast?'Servir':'Comer',()=>send('eat',{id:q.key}));button(at,'Preparar',()=>send('cook',{id:q.key,n:plateMany}),!open||!enough)}}
 head('Despensa');const list=[...rules.farm.crops,...rules.angle.fish].filter(q=>K.stock(p,q.key)),town=rules.isTown(p.room)||!p.room&&!!rules.villageAt(p);if(!list.length)add('p','Vazia. Plante, colha e pesque.');else if(!town)add('p','Cidades e vilas compram o que sobrar.')
 for(const q of list){const n=K.stock(p,q.key),each=q.rank?rules.angle.price[q.rank]:rules.farm.sell(q),at=row(q.name+' × '+n,each+' de ouro cada');button(at,'Vender 1',()=>send('fieldSell',{id:q.key,n:1}),!town);if(n>1)button(at,'Tudo',()=>send('fieldSell',{id:q.key,n}),!town)}
}
function fishPage(area){
 const A=rules.angle,v=state.angle||{best:{},top:[],key:A.fish[0].key},{add,button,actions,head}=pageKit(area),got=A.fish.filter(q=>A.best(p,q.key)).length;add('p',got+' de '+A.fish.length+' espécies. Fique perto de um cardume (os brilhos azuis do mapa) ou de um pesqueiro e aperte P. Quando a boia afundar, puxe em até 2 segundos.')
 const go=actions();for(const s of A.spots)button(go,'Ir · '+s.name,()=>agendaGo({xy:[s.x-26,s.y+4]}),!!p.room)
 const star=A.get(v.key),box=add('div',null,'geoAge');node(box,'strong','Peixe da semana: '+star.name);node(box,'small',A.waters[star.water]+(star.hour==='n'?' · só à noite':star.hour==='d'?' · só de dia':'')+' · os três maiores ganham '+A.prize.join(', ')+' de ouro.');const o=node(box,'ol',null,'towerRank');for(const r of v.top)node(o,'li',r.name+' · '+A.cm(r.cm),r.name===p.name?'me':'');if(!v.top.length)node(o,'li','Vago');if(v.last)node(box,'small','Última campeã: '+v.last)
 for(const [w,name] of Object.entries(A.waters)){head(name);const g=add('div',null,'fishGrid');for(const q of A.fish.filter(q=>q.water===w)){const mine=A.best(p,q.key),top=v.best[q.key],d=node(g,'div'),cv=node(d,'canvas');drawFish(cv,q,mine);cv.setAttribute('role','img');cv.setAttribute('aria-label',mine?q.name:'Peixe desconhecido');node(d,'b',mine?q.name:'? ? ?');node(d,'small','★'.repeat(q.rank)+(q.hour?q.hour==='n'?' · noite':' · dia':'')+(q.season!=null?' · '+rules.seasons.list[q.season].name:''));node(d,'small',mine?'Seu: '+A.cm(mine):'');node(d,'small',top?'Reino: '+A.cm(top.cm)+', '+top.name:'')}}
}
const fieldSig=()=>JSON.stringify([p.farm,p.pantry,p.larder,p.chef,p.fed,p.room,p.visiting,state.estate?.farm,state.angle,p.angler,Math.floor(state.now/5000)])
agendaBooks.push({key:'campo',name:'Campo',pages:[{name:'Horta',draw:farmPage,sig:fieldSig},{name:'Cozinha',draw:kitchenPage,sig:fieldSig},{name:'Pesca',draw:fishPage,sig:fieldSig}]})
