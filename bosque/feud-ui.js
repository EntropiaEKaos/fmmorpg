// Disputas na tela: campo de cerco, estandartes, mapa dos domínios, baú da arena e bonecos de treino.
let feudBox=null,feudSig='',feudToast=0,yardToast=0,feudPageSig='',siegeArt=null
const teamHue=['#5ab8ff','#ff6855'],guildHue=name=>{let n=7;for(const ch of name)n=(n*31+ch.charCodeAt(0))%360;return 'hsl('+n+' 62% 52%)'}
// ---- Chão do cerco, pintado uma vez: campo gasto, estrada e pedra nas duas bases.
function siegeFloor(){
 const S=rules.siege,W=S.w*2+240,H=S.h*2+220
 if(!siegeArt){siegeArt=document.createElement('canvas');siegeArt.width=W;siegeArt.height=H;const g=siegeArt.getContext('2d'),r=(i,j)=>realmHash(i*1.7+3,j*2.3+1);g.fillStyle='#4a5a38';g.fillRect(0,0,W,H)
  for(let i=0;i<W;i+=8)for(let j=0;j<H;j+=8){const n=r(i,j),x=i-W/2,road=Math.abs(j-H/2+9*Math.sin(x/70))<38+7*n,home=Math.abs(x)>S.wall;g.fillStyle=home?['#7c7684','#746e7c','#847e8c'][Math.floor(n*3)]:road?['#8a7450','#7e6a48','#94805a'][Math.floor(n*3)]:['#4e6038','#465632','#56683e','#5c5a38'][Math.floor(n*4)];g.fillRect(i,j,8,8);if(!home&&n>.93){g.fillStyle='#2e3a24';g.fillRect(i,j+2,14,4)}if(home&&(i+j*3)%64<8){g.fillStyle='#5e5866';g.fillRect(i,j,8,2)}}
  for(const s of [-1,1]){g.globalAlpha=.16;g.fillStyle=s<0?teamHue[0]:teamHue[1];g.fillRect(W/2+(s<0?-S.w-120:S.wall),0,S.w-S.wall+120,H);g.globalAlpha=1}
  g.strokeStyle='#ffe0a066';g.lineWidth=4;g.beginPath();g.arc(W/2,H/2,S.forge.r,0,7);g.stroke();g.fillStyle='#0a0e14';g.fillRect(0,0,W,110-0);g.fillRect(0,H-110,W,110);g.fillRect(0,0,120,H);g.fillRect(W-120,0,120,H)}
 c.save();c.transform(.84,.42,-.54,.65,0,0);c.drawImage(siegeArt,-W/2,-H/2);c.restore()
}
function siegeWall(u,v,h,lite){box(u-13,v-h,27,h+5,'#4a4654');box(u-13,v-h,27,h-4,lite?'#a8a4b0':'#8a8694');for(let j=8;j<h;j+=10)box(u-13,v-j,27,1,'#5e5a68');for(const q of [-13,-2,9])box(u+q,v-h-7,6,8,'#a8a4b0')}
function feudObjects(t){
 const list=[],v=state.siege
 if(v){
  const S=rules.siege;for(const s of [0,1]){const x=(s?1:-1)*S.wall;for(let y=-S.h;y<=S.h;y+=17)if(Math.abs(y)>S.gap-6)list.push({x,y,service:true,paint(u,w){siegeWall(u,w,41,(y+300)%34<17)}})}
  const f=v.forge;list.push({x:0,y:-12,wide:60,service:true,paint(u,w){const hue=f.side<0?'#d8d4c8':teamHue[f.side];oval(u,w+6,39,14,'#08101f66');for(const q of [-29,24])box(u+q,w-41,5,46,'#5a3a24');box(u-34,w-49,69,9,'#7a5638');box(u-34,w-49,69,3,'#a8784a');box(u-13,w-15,27,13,'#4a4654');box(u-17,w-20,35,6,'#8a8694');for(let i=0;i<4;i++){const h=5+7*Math.abs(Math.sin(t/140+i*2));box(u-9+i*5,w-20-h,3,h,i%2?'#ffc84a':'#ff6a2c')}box(u-1,w-83,3,36,'#5a3a24');for(let i=0;i<23;i++)box(u+2+i,w-82+Math.round(Math.sin(t/210+i*.3)*2),1,17,hue);if(f.by>=0){c.strokeStyle=teamHue[f.by];c.lineWidth=4;c.beginPath();c.ellipse(u,w+12,50,31,0,-1.57,-1.57+6.283*f.k/100);c.stroke()}title(u,w-93,'Oficina'+(f.by>=0?' · '+f.k+'%':''),hue)}})
  return list
 }
 const k=state.yard?.chest;if(k&&k.at<=t)list.push({x:k.x,y:k.y,service:true,paint(u,w){const near=Math.hypot(k.x-p.x,k.y-p.y)<=rules.chest.range;paintChest(u,w,t,k.by?1:0);title(u,w-34,(near&&!k.by?'[P] ':'')+'Baú',near?'#89ffbf':'#ffe07a')}})
 if(p.room||p.match||state.war)return list
 for(const q of rules.feud.domains){const lord=state.feud?.own[q.i];if(!lord||Math.hypot(q.x-p.x,q.y-p.y)>950)continue
  for(const [a,b] of [[-62,-34],[70,-46]])list.push({x:q.x+a,y:q.y+b,paint(u,w){const hue=guildHue(lord);oval(u,w,11,4,'#08101f66');box(u-2,w-83,4,83,'#5a3a24');box(u-15,w-81,32,3,'#8a6038');for(let j=0;j<43;j++){const s=Math.round(Math.sin(t/260+j*.14)*j*.07);box(u-13+s,w-78+j,28-(j>33?(j-33)*2:0),1,j%43<3?'#ffe9b0':hue)}oval(u,w-59,6,6,'#fff6dc');oval(u,w-59,4,4,hue);if(lord===state.feud.crown)title(u,w-88,'♛','#ffd86a')}})
  list.push({x:q.x,y:q.y-58,service:true,paint(u,w){title(u,w-96,'⚑ '+lord,'#ffe9b0')}})}
 return list
}
function paintChest(u,v,t,open){oval(u,v,18,6,'#08101f77');glow(u,v-11,35+4*Math.sin(t/210),'#ffd86a66');box(u-15,v-17,31,17,'#3a2418');box(u-14,v-16,29,15,'#9a6438');for(const q of [-14,10])box(u+q,v-16,4,15,'#d8a84a');const h=open?11:0;box(u-15,v-24-h,31,8,'#3a2418');box(u-14,v-23-h,29,6,'#b8783c');box(u-14,v-23-h,29,2,'#e0a868');if(open)glow(u,v-19,24,'#fff0a0cc');box(u-3,v-17,6,6,'#ffe07a')}
function drawFeud(a,x,y,t){
 const hit=t-(a.flash||0)<110;c.save();if(hit)c.filter='brightness(1.7)'
 if(a.dummy){const w=hit?5*Math.sin(t/25):0;oval(x,y,15,5,'#08101f77');box(x-2,y-27,5,27,'#6a4630');c.translate(x,y-20);c.rotate(w*.03);box(-23,-13,47,5,'#8a6040');box(-10,-19,21,25,'#b8904a');for(let j=0;j<24;j+=5)box(-10,-19+j,21,1,'#8a6830');oval(0,-28,9,9,'#c8a058');box(-5,-30,3,3,'#3a2418');box(3,-30,3,3,'#3a2418');box(-4,-24,9,1,'#3a2418');oval(0,-6,7,7,'#e8e0d0');oval(0,-6,4,4,'#d84a4a');for(const q of [-24,20])for(let j=0;j<3;j++)box(q+j*2,-16,1,11,'#e0b860');c.restore();if(a.id==='boneco-0')title(x,y-51,(rules.dummy.near(p)?'[P] ':'')+a.label,'#ffe0a0');return}
 if(a.mimic){const jump=Math.abs(Math.sin(t/130))*7,bite=t-(a.hitAt||0)<240;oval(x,y,18,6,'#08101f88');c.translate(x,y-jump);box(-16,-14,33,14,'#3a2418');box(-15,-13,31,12,'#7a3a4a');box(-16,-29-(bite?7:2),33,11,'#3a2418');box(-15,-28-(bite?7:2),31,9,'#a84a5a');for(let j=0;j<7;j++){box(-14+j*4,-18-(bite?7:2),3,5,'#fff6e8');box(-12+j*4,-18,3,5,'#fff6e8')}box(-3,-14,14,5,'#e86a8a');for(const q of [-8,5])oval(q,-25-(bite?7:2),2,3,'#ffe04a');c.restore();feudBar(a,x,y-46,34,'#c83a4a');title(x,y-52,a.label,'#ff9ab0');return}
 const {k,team}=a.fort,hue=teamHue[team]
 if(k==='torre'||k==='vigia'){const h=k==='torre'?78:62;oval(x,y,25,9,'#08101f77');for(let j=0;j<h;j++){const w=19-j*.09;box(x-w,y-j,w*2,1,j%11?'#8a8694':'#5e5a68');box(x-w,y-j,5,1,'#aaa6b4')}for(const q of [-18,-7,4,14])box(x+q-1,y-h-9,7,10,'#a8a4b0');box(x-3,y-h+19,6,13,'#1a1420');box(x-13,y-h+35,26,9,hue);const w=t-(a.shot?.at||0);glow(x,y-h-13,24+(w<300?17:0),hue+'cc');oval(x,y-h-13,6,8,'#ffffff');oval(x,y-h-13,4,6,hue)}
 else if(k==='portao'){for(let q=-3;q<=3;q++){const [u,v]=project(a.x,a.y+q*17),X=Math.round(u),Y=Math.round(v);box(X-10,Y-47,21,50,'#3a2418');box(X-9,Y-46,19,47,q%2?'#7a5030':'#8a5c38');box(X-9,Y-37,19,4,'#5a5a68');box(X-9,Y-15,19,4,'#5a5a68');box(X-9,Y-46,19,4,hue)}}
 else if(k==='cristal'){const b=5*Math.sin(t/420);oval(x,y,33,12,'#08101f77');for(const [w,h] of [[29,7],[22,14]]){oval(x,y-h+5,w,w*.35,'#5e5a68');oval(x,y-h+2,w,w*.35,'#a8a4b0')}glow(x,y-49+b,66+7*Math.sin(t/300),hue+'77');for(let j=0;j<59;j++){const w=j<19?j:(59-j)*.47;box(x-w,y-81+j+b,w*2,1,j%9<2?'#ffffff':hue);box(x-w,y-81+j+b,w*.6,1,'#ffffff77')}if(a.shield){c.strokeStyle='#dff4ffaa';c.lineWidth=2;c.beginPath();c.ellipse(x,y-47,33,49,0,0,7);c.stroke()}}
 else if(k==='catapulta'){const w=t-(a.shot?.at||0),arm=w<350?1.1*(1-w/350)-.9:-.9,d=team?-1:1;oval(x,y,27,9,'#08101f77');c.translate(x,y);c.scale(d,1);for(const q of [-17,15]){oval(q,-6,8,8,'#3a2418');oval(q,-6,5,5,'#8a6040');box(q-1,-11,2,11,'#3a2418')}box(-25,-16,51,8,'#7a5030');box(-25,-16,51,2,'#a87848');box(-4,-36,5,21,'#5a3a24');box(8,-36,5,21,'#5a3a24');c.save();c.translate(4,-31);c.rotate(arm);box(-39,-2,49,5,'#a87848');oval(-38,-4,7,5,'#5a3a24');if(w>900)oval(-38,-8,6,6,'#8a8694');c.restore();box(-1,-46,2,11,'#5a3a24');box(1,-46,11,7,hue)}
 else{if(a.shield){c.globalAlpha=.3}const m=legionPose(a,t),f=a.face,w=t-(a.hitAt||0)<240;oval(x,y,16,6,'#101b2999');sprite({worn:[],pack:[],bag:[],talents:[0,0,0],...f,facing:m.face<0?Math.PI:0},x+(w?m.face*5:0),y+(m.move?Math.round(Math.sin(t/65)*2):0),a.elite?1.9:1.5)}
 c.restore()
 const top=y-({torre:101,vigia:85,portao:73,cristal:101,catapulta:57}[k]||(a.elite?57:47));if(k!=='soldado'||a.elite||a.id===p.target)title(x,top-4,a.label,team===p.team?'#a8e8ff':'#ffc0b0');if(!a.shield)feudBar(a,x,top,k==='soldado'?26:52,hue)
}
function feudBar(a,x,y,w,hue){box(x-w/2-1,y-1,w+2,5,ink);box(x-w/2,y,w*Math.max(0,a.h)/a.max,3,hue)}
// Tiros de torre e pedras de catapulta, por cima de tudo.
function drawShots(t){
 if(!state.siege)return
 for(const a of state.mobs){const s=a.shot;if(!s||!a.fort)continue;const cat=a.fort.k==='catapulta',k=(t-s.at)/(cat?650:260);if(k<0||k>1.4)continue;const [x,y]=project(a.x,a.y),[u,v]=project(s.x,s.y),h=cat?38:a.fort.k==='torre'?91:75,q=Math.min(1,k),m=x+(u-x)*q,n=y-h+(v-14-y+h)*q-(cat?95*Math.sin(3.14*q):0)
  if(k<1){glow(m,n,cat?13:17,teamHue[a.fort.team]+'cc');oval(m,n,cat?7:4,cat?7:4,cat?'#8a8694':'#ffffff')}else for(let i=0;i<9;i++)box(u+Math.cos(i*.7)*26*(k-.7)*2,v-9+Math.sin(i*.7)*15*(k-.7)*2,4,4,cat?'#c8b090':teamHue[a.fort.team])}
}
function drawOpening(a,x,y,t){const q=a.opening;if(!q||q.end<t)return;const k=(t-q.at)/(q.end-q.at);c.strokeStyle='#ff8a6a';c.lineWidth=2;c.beginPath();c.ellipse(x,y-17,25,30,0,0,7);c.stroke();box(x-21,y+11,43,7,ink);box(x-20,y+12,41*k,5,'#ffd86a');title(x,y+30,'Exposto','#ff9a7a')}
function siegeMini(ctx,w,h,x,y,z){
 const S=rules.siege,X=a=>w/2+(a-x)/z,Y=a=>h/2+(a-y)/z;ctx.fillStyle='#46562f';ctx.fillRect(X(-S.w),Y(-S.h),S.w*2/z,S.h*2/z);ctx.fillStyle='#8a7450';ctx.fillRect(X(-S.w),Y(-32),S.w*2/z,64/z);ctx.fillStyle='#c8c4d0';for(const s of [-1,1])for(const q of [-1,1])ctx.fillRect(X(s*S.wall)-2,q<0?Y(-S.h):Y(S.gap),4,(S.h-S.gap)/z)
 for(const a of state.mobs)if(a.fort&&!['soldado','catapulta'].includes(a.fort.k)){ctx.fillStyle=teamHue[a.fort.team];ctx.fillRect(X(a.x)-4,Y(a.y)-4,9,9)}ctx.fillStyle='#ffe07a';ctx.font='bold 13px Arial';ctx.fillText('⚒',X(0)-6,Y(0)+5)
}
// ---- Baú e bonecos.
function yardUse(){const k=state.yard?.chest;if(p.match&&k&&k.at<=state.now&&Math.hypot(k.x-p.x,k.y-p.y)<=rules.chest.range){send('chestOpen');return true}if(rules.dummy.near(p)){panel(31);return true}return false}
function pickYard(u,v){const k=state.yard?.chest;if(!p.match||state.siege||!k||k.at>state.now)return false;const [a,b]=project(k.x,k.y);if(Math.hypot(u-a,v-b+14)>24)return false;if(Math.hypot(k.x-p.x,k.y-p.y)<=rules.chest.range)send('chestOpen');else Object.assign(cmd,{x:k.x,y:k.y+16,auto:null});return true}
function yardPanel(){
 const D=rules.dummy,y=state.yard||{},add=(tag,text,cls)=>node(popup,tag,text,cls);current=31;popup.hidden=false;popup.dataset.view=31;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=closePanel;close.setAttribute('aria-label','Fechar');node(popup,'b','Bonecos de treino');node(popup,'hr')
 add('p','Bata à vontade: eles não caem e não dão XP, ouro nem prática. O maior golpe da semana entra no quadro sozinho. O teste soma tudo por '+D.ms/1000+' segundos.');const b=node(add('div',null,'palActions'),'button',y.run?'Em teste…':'Começar o teste');b.type='button';b.disabled=!!y.run;b.onclick=()=>{send('dummyStart');closePanel()}
 if(p.dollLast)add('p','Seu último teste: '+p.dollLast.sum+' de dano, '+Math.round(p.dollLast.sum/D.ms*1000)+' por segundo, '+p.dollLast.hits+' golpes, o maior de '+p.dollLast.most+'.');if(y.best)add('p','Golpe mais forte de todos os tempos: '+y.best.name+', '+y.best.n+'.')
 for(const [name,list] of [['Maior golpe da semana',y.hit],['Mais dano em '+D.ms/1000+' s',y.sum]]){add('h3',name,'story-title');const o=add('ol',null,'towerRank');for(const r of list||[])node(o,'li',r.name+' · '+rules.classes[r.job]?.[0]+' · '+r.n,r.name===p.name?'me':'');if(!list?.length)node(o,'li','Vago')}
}
// ---- Página Guerra, no painel Reino.
function feudPage(area){
 const F=rules.feud,v=state.feud||{own:[],rest:[],busy:[]},t=state.now,add=(tag,text,cls)=>node(area,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b},row=(name,text)=>{const r=add('div',null,'row'),d=node(r,'div',name);if(text)node(d,'small',text);return node(r,'div')}
 feudPageSig=feudKey();add('h3','⚔ Guerra pelo mapa','story-title');add('p','As Terras do Sul têm '+F.domains.length+' domínios, um por vila. Sua guilda ataca com até '+F.size+' heróis, e recrutas completam os dois lados. Na virada da semana, quarta às 21h de Brasília, a guilda com mais domínios leva a coroa ♛, e o mapa recomeça livre.')
 const call=state.call;if(call){const q=F.domains[call.i];add('p',(call.live?'A batalha por ':'Convocação para ')+q.name+' · '+call.n+'/'+F.size+' heróis'+(call.live?'.':' · começa em '+Math.max(0,Math.ceil((call.at-t)/1000))+' s.'));const a=add('div',null,'palActions');if(call.mine)button(a,'Sair da lista',()=>send('warLeave'));else button(a,call.side?'Defender':'Entrar no ataque',()=>send('warJoin',{id:call.id}),call.n>=F.size)}
 const map=add('canvas',null,'feudMap');map.width=462;map.height=330;map.setAttribute('role','img');map.setAttribute('aria-label','Mapa dos domínios');const g=map.getContext('2d'),X=x=>(x+7060)/7000*462,Y=y=>(y-910)/9000*330
 for(const z of rules.provinces.filter(z=>rules.inSouth(z.x,z.y))){const q=F.of({room:0,x:z.x,y:z.y}),lord=v.own[q.i];g.fillStyle=lord?guildHue(lord):(q.i%2?'#2c3a34':'#34443c');g.globalAlpha=lord?.85:1;g.fillRect(X(z.x-500),Y(z.y-450),66,33);g.globalAlpha=1;g.fillStyle='#00000030';g.fillRect(X(z.x-500),Y(z.y-450),66,1);g.fillRect(X(z.x-500),Y(z.y-450),1,33)}
 g.textAlign='center';for(const q of F.domains){const x=X(q.x),y=Y(q.y);g.fillStyle='#ffe9b0';g.fillRect(x-2,y-2,5,5);g.font='bold 11px Arial';g.lineWidth=3;g.strokeStyle='#0b181c';const s=(v.busy.includes(q.i)?'⚔ ':'')+q.name,m=Math.min(462-42,Math.max(42,x));g.strokeText(s,m,y-6);g.fillStyle='#fff6dc';g.fillText(s,m,y-6)}if(!p.room){g.fillStyle='#ffffff';g.beginPath();g.arc(X(p.x),Y(p.y),3,0,7);g.fill()}
 const mine=p.guild?F.domains.filter(q=>v.own[q.i]===p.guild):[],w=F.tribute(mine);if(!p.guild)add('p','Entre em uma guilda ou funde a sua, em Guildas, para atacar.');else{const at=row(p.guild+' · '+mine.length+'/'+F.most+' domínios','Tributo de hoje para você: '+w.gold+' ouro e '+w.essence+' essências');button(at,v.paid?'Recebido':'Receber',()=>send('warTribute'),v.paid||!mine.length)}
 if(v.crown)add('p','♛ Campeã da última semana: '+v.crown+'.')
 add('p',F.inWindow(t)?'Agora domínios com dono podem ser atacados, até as 22h de Brasília.':'Domínio livre se ataca a qualquer hora. Com dono, das 19h às 22h de Brasília.')
 for(const q of F.domains){const lord=v.own[q.i],near=F.near(p,q),rest=v.rest[q.i]>t,at=row(q.name+' · grau '+q.tier,(lord?'⚑ '+lord:'Livre')+(rest?' · trégua por '+Math.ceil((v.rest[q.i]-t)/3600000)+' h':'')+(v.busy.includes(q.i)?' · em batalha':''));if(near)button(at,'Atacar',()=>send('warCall',{i:q.i}),!p.guild||lord===p.guild||rest||!!call||lord&&!F.inWindow(t));else button(at,'Ir',()=>{closePanel();Object.assign(cmd,{x:q.x,y:q.y+60,auto:null});pointerMark={x:q.x,y:q.y+60,time:t}},!!p.room)}
 add('h3','A batalha','story-title');for(const s of ['Derrube a torre, o portão e o cristal do outro lado. O cristal só é ferido depois do portão.','Segure a oficina do meio por '+rules.siege.forge.hold/1000+' s, sem rivais: ela passa a mandar catapultas a cada '+rules.siege.forge.every/1000+' s.','Quem cai volta da base em '+F.back/1000+' s. São '+F.limit/60000+' minutos; no fim, quem ataca só vence se tiver mais construções de pé.'])add('p',s)
 add('h3','Marcas de guerra · '+F.marks(p),'story-title');add('p','Vitória dá '+F.prize.win.marks+', derrota '+F.prize.loss.marks+', nas '+F.prize.paid+' primeiras batalhas do dia. A guilda campeã da semana dá '+F.prize.week+' a quem lutou.');for(const s of F.shop){const got=F.got(p).includes(s.id);button(row(s.name,s.price+' marcas'),got?'Seu':'Trocar',()=>send('warBuy',{id:s.id}),got||F.marks(p)<s.price)}
}
const feudKey=()=>JSON.stringify([state.feud,state.call&&[state.call.n,state.call.live,state.call.mine],p.warMarks,p.warGot,rules.feud.domains.findIndex(q=>rules.feud.near(p,q))])
function syncFeud(old,request){
 if(!feudBox){feudBox=node(document.body,'div');feudBox.id='feudBox';feudBox.setAttribute('role','status');feudBox.hidden=true}
 for(const [n,seen,set] of [[p.warNote,feudToast,v=>feudToast=v],[p.yardNote,yardToast,v=>yardToast=v]])if(n&&n.at!==seen){if(old&&state.now-n.at<8000)tell(n.text);set(n.at)}
 const v=state.siege,q=state.call,y=state.yard?.run,t=state.now,clock=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 const whole=s=>{const l=state.mobs.filter(a=>a.fort?.team===s&&!['soldado','catapulta'].includes(a.fort.k));return Math.round(l.reduce((n,a)=>n+Math.max(0,a.h)/a.max,0)*20)}
 const show=v||y||q&&!q.live||q?.live&&!q.mine,sig=JSON.stringify(v?[Math.ceil((v.end-t)/1000),whole(0),whole(1),v.forge,v.back&&Math.ceil((v.back-t)/1000)]:y?[Math.ceil((y.end-t)/1000),y.sum]:q&&show?[q,q.live||Math.ceil((q.at-t)/1000)]:0);feudBox.hidden=!show||!v&&!popup.hidden
 if(show&&sig!==feudSig){feudBox.replaceChildren();const add=(tag,text)=>node(feudBox,tag,text)
  if(v){document.querySelector('header h2').textContent='Cerco de '+rules.feud.domains[v.i].name;add('b',v.back?'De volta em '+Math.max(0,Math.ceil((v.back-t)/1000))+' s':clock(v.end-t));const d=node(feudBox,'div',null,'sides');for(const s of [0,1]){const e=node(d,'div',v.guilds[s]||'Guarda da vila');e.style.color=teamHue[s];const m=node(e,'progress',null,s?'red':'blue');m.max=100;m.value=whole(s);m.setAttribute('aria-label','Defesas');if(!s)node(d,'span','×')}add('span',v.forge.side<0?'A oficina está livre.':'Oficina: '+(v.forge.side===p.team?'sua':'deles')+'.')}
  else if(y){add('b',Math.max(0,Math.ceil((y.end-t)/1000))+' s');add('span','Dano: '+y.sum)}
  else{add('b','⚔ '+rules.feud.domains[q.i].name+(q.live?'':' · '+clock(q.at-t)));add('span',(q.side?'Sua guilda defende':'Sua guilda ataca')+' · '+q.n+'/'+rules.feud.size);const d=node(feudBox,'div',null,'palActions'),b=node(d,'button',q.mine?'Sair da lista':q.side?'Defender':'Entrar');b.type='button';b.disabled=!q.mine&&q.n>=rules.feud.size;b.onclick=()=>send(q.mine?'warLeave':'warJoin',{id:q.id})}}
 feudSig=sig;if(v)document.querySelector('header h2').textContent='Cerco de '+rules.feud.domains[v.i].name
 if(tieBox&&show&&!tieBox.hidden&&!v)feudBox.hidden=true
 if(current===28&&realmTab===5&&old&&feudKey()!==feudPageSig){const top=popup.scrollTop;realmPanel();popup.scrollTop=top}
 if(current===31&&old&&(!rules.dummy.near(p)||request.action))rules.dummy.near(p)?yardPanel():closePanel()
}
