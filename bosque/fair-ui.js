// Festas e estrada na tela: encapuzados, objetos do esconde-esconde, pedras malignas, mula, bandidos e as páginas da Agenda.
let fairToast=0,roadToast=0,fairBox=null,fairSig='',haulTo=null,haulSize=0,haulRisk=false
// ---- Encapuzado: herói e criatura usam exatamente o mesmo desenho.
function drawHood(a,x,y,t){
 const me=a===p,move=me?Math.hypot(a.gx-a.x,a.gy-a.y)>2:Math.abs(a.x-(a.lx??a.x))+Math.abs(a.y-(a.ly??a.y))>.1,step=Math.round(Math.sin(t/70+a.x*.1)*2),hit=t-(a.flash||0)<230,q=t-(a.at||0);oval(x,y,15,6,'#08101f99')
 if(me){c.strokeStyle='#ffe07a';c.lineWidth=2;c.beginPath();c.ellipse(x,y,20,9,0,0,7);c.stroke()}
 for(let j=0;j<30;j++){const w=4+j*.34;box(x-w-1,y-34+j+(step>0?1:0),w*2+2,1,'#0b1224');box(x-w,y-34+j+(step>0?1:0),w*2,1,hit?'#ffb8a8':j%7===6?'#34284e':'#46366a')}
 oval(x,y-34,9,9,hit?'#ffb8a8':'#5a4888');oval(x,y-32,6,6,'#120c1e');box(x-4,y-34,2,3,'#ffe07a');box(x+2,y-34,2,3,'#ffe07a');box(x-7,y-20,14,2,'#c8a24a')
 if(q>=0&&q<260&&a.tx!=null){const [u,v]=project(a.tx,a.ty),n=Math.hypot(u-x,v-y)||1,k=q/260;c.strokeStyle='#fff2c0';c.lineWidth=3;c.beginPath();c.arc(x+(u-x)/n*18,y-15+(v-y)/n*13,13,Math.atan2(v-y,u-x)-1.4+k*2.6,Math.atan2(v-y,u-x)-.5+k*2.6);c.stroke()}
 if(me)title(x,y-51,'Você','#ffe07a')
}
function drawProp(k,x,y,t){
 oval(x,y,15,5,'#08101f88')
 if(k===0){for(let j=0;j<25;j++){const w=11+Math.sin(j/24*3.14)*3;box(x-w,y-24+j,w*2,1,j===5||j===19?'#4a4a54':j%2?'#8a5a34':'#7a4e2c')}oval(x,y-24,11,4,'#a87a48');oval(x,y-24,8,3,'#6a4426')}
 else if(k===1){for(const [a,b,r] of [[-8,-8,9],[8,-8,9],[0,-15,11],[0,-5,11]])oval(x+a,y+b,r,r*.8,'#2f6a34');for(let i=0;i<9;i++)box(x-13+i*3,y-19+(i*7)%16,3,2,i%3?'#58a04a':'#e0506a')}
 else if(k===2){for(let j=0;j<18;j++){const w=6+Math.sqrt(j)*2.6;box(x-w,y-18+j,w*2,1,j<4?'#b8b4c0':j%5===4?'#6a6674':'#8c8896')}box(x-7,y-9,5,2,'#5a5664');box(x+4,y-5,6,2,'#5a5664')}
 else if(k===3){box(x-13,y-22,26,22,'#6a4426');box(x-12,y-21,24,20,'#a87444');for(let i=0;i<20;i++)box(x-12+i*1.2,y-21+i,3,2,'#7a5230');for(const q of [-21,-3])box(x-13,y+q,26,2,'#6a4426')}
 else if(k===4){for(let j=0;j<22;j++){const w=6+Math.sin(j/21*3.14)*6;box(x-w,y-22+j,w*2,1,j%7===3?'#f0c060':'#b04a34')}oval(x,y-22,7,3,'#5a2018');for(const q of [-5,0,5])box(x+q,y-31,2,9,'#5a9a4a')}
 else{box(x-4,y-14,8,14,'#e8dcc8');oval(x,y-17,14,8,'#c83a4a');oval(x,y-19,11,5,'#e05a64');for(const [a,b] of [[-7,-18],[1,-22],[7,-17]])oval(x+a,y+b,2,2,'#fff')}
}
function drawStone(a,x,y,t){
 const z=rules.provinces[a.atlas],k=Math.max(0,a.h)/a.max,hit=t-(a.flash||0)<130,shake=hit?Math.round(Math.sin(t/20)*2):0;oval(x,y,33,11,'#12061c99');glow(x,y-26,58+6*Math.sin(t/300),'#b43aff55');for(let j=0;j<62;j++){const w=5+Math.sin(j/61*2.6)*19;box(x-w+shake-1,y-62+j,w*2+2,1,'#0c0614');box(x-w+shake,y-62+j,w*2,1,hit?'#e8c0ff':j%9<2?'#4a2a6a':'#2a1840')}
 for(let i=0;i<7;i++)if(i/7<1-k+.35){const u=x-13+(i*11)%27+shake,v=y-52+i*7;box(u,v,9,2,'#e07aff');box(u+6,v+2,2,5,'#ff9aff')}for(let i=0;i<6;i++){const q=(t/1700+i/6)%1;c.globalAlpha=1-q;box(x-22+(i*17)%45,y-10-q*58,3,3,'#d86aff');c.globalAlpha=1}
 title(x,y-76,'◆ '+a.label,'#e0a0ff');box(x-36,y-71,72,6,ink);box(x-35,y-70,70*k,4,'#c84aff')
}
function drawBandit(a,x,y,t){const lunge=t-(a.hitAt||0)<220?5:0;oval(x,y,15,5,'#101b2999');sprite({worn:[],pack:[],bag:[],talents:[0,0,0],...a.face,x:a.x,y:a.y,gx:a.x+1,gy:a.y,facing:p.x*.84-p.y*.54<x?Math.PI:0},x+lunge,y,1.5);box(x-7,y-27,14,5,'#8a1c2a');title(x,y-45,'☠ '+a.label,'#ff8a7a');box(x-14,y-42,28,3,ink);box(x-14,y-42,28*Math.max(0,a.h)/a.max,2,'#ff5a4a')}
// Mula com a carga; quem leva roubo carrega um saco.
function drawCargo(a,x,y,t){
 if(a.guise==='ladrao')box(x-6,y-27,12,4,'#8a1c2a');if(!a.cargo)return;if(a.cargo==='roubo'){oval(x-13,y-13,8,9,'#6a5030');box(x-16,y-23,6,4,'#8a6a40');return}
 const f=Math.cos(a.facing||0)<0?1:-1,u=x+f*35,v=y+3,walk=Math.hypot((a.gx??a.x)-a.x,(a.gy??a.y)-a.y)>2?Math.round(Math.sin(t/80)*2):0;oval(u,v,19,6,'#08101f88');for(const [i,q] of [-11,-6,6,11].entries())box(u+q-1,v-11,3,11+(i%2?walk:-walk),'#5a4636');oval(u,v-15,16,8,'#8a6a50');oval(u,v-17,15,5,'#a07c5e');const h=-f;oval(u+h*17,v-24,6,5,'#8a6a50');box(u+h*22-2,v-23,5,4,'#c8a888');for(const q of [0,4])box(u+h*(14+q),v-33,2,7,'#8a6a50');box(u+h*19,v-26,2,2,'#101820')
 const hue=a.cargo==='risco'?'#c83a3a':'#3a7ac8';box(u-9,v-31,19,13,'#6a4426');box(u-8,v-30,17,11,'#a87444');box(u-9,v-26,19,3,hue);box(u-2,v-36,5,6,'#d8c8a0');c.strokeStyle='#c8a878';c.lineWidth=1;c.beginPath();c.moveTo(x,y-14);c.lineTo(u+h*17,v-22);c.stroke()
}
const guiseMark=a=>a.guise?rules.road.roles[a.guise].icon+' ':''
function fairObjects(t){
 const g=state.party,list=[]
 if(g?.kind==='capuz')list.push({x:0,y:0,wide:900,low:900,floor:true,service:true,paint(){const k=g.floor;c.save();c.beginPath();c.rect(-700,-500,1400,1000);for(let i=0;i<=48;i++){const a=-i/48*6.2832,[u,v]=project(225*k*Math.cos(a),127*k*Math.sin(a));i?c.lineTo(u,v):c.moveTo(u,v)}c.fillStyle='#3a0c2acc';c.fill('evenodd');c.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.2832,[u,v]=project(225*k*Math.cos(a),127*k*Math.sin(a));i?c.lineTo(u,v):c.moveTo(u,v)}c.strokeStyle='#ff6ab0';c.lineWidth=3;c.stroke();c.restore()}})
 if(g?.kind==='esconde'){
  for(const q of g.props){const at=q.me?p:q,near=p.seeker&&Math.hypot(q.x-p.x,q.y-p.y)<=rules.fair.esconde.touch;list.push({x:at.x,y:at.y,service:true,paint(u,v){drawProp(q.k,u,v,t);if(q.me){c.strokeStyle='#89ffbf';c.lineWidth=2;c.beginPath();c.ellipse(u,v,20,8,0,0,7);c.stroke();title(u,v-39,'Você','#89ffbf')}else if(near)title(u,v-37,'?','#ffe07a')}})}
  if(g.noise)for(const q of g.noise)list.push({x:q.x,y:q.y,service:true,paint(u,v){const k=(t/900)%1;c.globalAlpha=1-k;c.strokeStyle='#ffe07a';c.lineWidth=2;c.beginPath();c.ellipse(u,v-10,9+k*31,5+k*17,0,0,7);c.stroke();c.globalAlpha=1;title(u,v-29,'atchim!','#ffe9b0')}})
  if(g.last)list.push({x:g.last.x,y:g.last.y,service:true,paint(u,v){title(u,v-29,'Achado: '+g.last.name,'#ffd86a')}})
 }
 return list
}
const fairNear=()=>state.party?.kind==='esconde'&&p.seeker?state.party.props.map(q=>({q,n:Math.hypot(q.x-p.x,q.y-p.y)})).sort((a,b)=>a.n-b.n)[0]:null
function fairUse(){const s=fairNear();if(!s)return false;if(s.n<=rules.fair.esconde.touch)send('seekTouch',{id:s.q.i});else tell('Chegue perto de um objeto.');return true}
function pickFair(u,v){if(state.party?.kind!=='esconde'||!p.seeker)return false;for(const q of [...state.party.props].sort((a,b)=>b.x+b.y-a.x-a.y)){const [x,y]=project(q.x,q.y);if(Math.abs(u-x)>17||v<y-34||v>y+7)continue;if(Math.hypot(q.x-p.x,q.y-p.y)<=rules.fair.esconde.touch)send('seekTouch',{id:q.i});else Object.assign(cmd,{x:q.x,y:q.y+14,auto:null});return true}return false}
function fairMini(ctx,w,h,x,y,z){if(p.room)return;const put=(q,s,f)=>{ctx.fillStyle=f;ctx.font='bold 14px Arial';ctx.fillText(s,w/2+(q.x-x)/z-6,h/2+(q.y-y)/z+5)};if(state.stones)put(state.stones,'◆','#e07aff');if(p.haul)put(rules.road.posts[p.haul.to],'⚖','#ffe07a')}
function syncFair(old,request){
 for(const [n,seen,set] of [[p.fairNote,fairToast,v=>fairToast=v],[p.roadNote,roadToast,v=>roadToast=v]])if(n&&n.at!==seen){if(old&&state.now-n.at<8000)tell(n.text);set(n.at)}
 if(!fairBox){fairBox=node(document.body,'div');fairBox.id='fairBox';fairBox.hidden=true;fairBox.setAttribute('role','status')}
 const g=state.party,t=state.now,h=p.haul,F=rules.fair,wait=g&&Math.max(0,Math.ceil((g.from-t)/1000)),post=h&&rules.road.posts[h.to],left=h&&Math.round(Math.hypot(post.x-p.x,post.y-p.y)/50)*50
 const sig=g?JSON.stringify([g.kind,wait,g.hearts,g.left,g.end&&Math.ceil((g.end-t)/1000),p.seeker,Math.ceil((g.wait||0)/1000),g.props?.find(q=>q.me)?.k]):h&&!p.match?JSON.stringify([left,h.guards.length,state.road?.guards]):'';if(sig===fairSig)return;fairSig=sig;fairBox.hidden=!sig;fairBox.replaceChildren();if(!sig)return
 const button=(at,text,fn)=>{const b=node(at,'button',text);b.type='button';b.onclick=fn;return b},quit=(text,op)=>{const b=button(fairBox,text,()=>{if(b.dataset.sure)send(op);else{b.dataset.sure=1;b.textContent=text+' mesmo?'}})}
 if(g?.kind==='capuz'){node(fairBox,'b',wait?'☗ Começa em '+wait+' s':'☗ '+g.left+' de '+g.size+' de pé');node(fairBox,'span','♥'.repeat(g.hearts)+'♡'.repeat(Math.max(0,F.capuz.hearts-g.hearts)));node(fairBox,'small','Qualquer golpe serve. Fique dentro do círculo.');quit('Sair','fairLeave')}
 else if(g){node(fairBox,'b',wait?'❦ Escondam-se: '+wait+' s':'❦ '+Math.max(0,Math.ceil((g.end-t)/1000))+' s · '+g.left+(g.left===1?' escondido':' escondidos'));node(fairBox,'span',p.seeker?wait?'Conte até o fim…':g.wait>0?'Errou! Espere '+Math.ceil(g.wait/1000)+' s':'Toque nos objetos suspeitos ou aperte P':'Mover chama atenção. Fique quieto!');if(!p.seeker){const d=node(fairBox,'div',null,'propRow');F.esconde.props.forEach((n,i)=>{const b=button(d,'',()=>send('hideAs',{i}));b.title='Virar '+n;b.setAttribute('aria-label','Virar '+n);if(g.props.find(q=>q.me)?.k===i)b.className='on';const cv=node(b,'canvas');cv.width=40;cv.height=40;const o=c;c=cv.getContext('2d');try{drawProp(i,20,35,0)}finally{c=o}})}quit('Sair','fairLeave')}
 else{node(fairBox,'b','⚖ '+post.name);node(fairBox,'span',left+' passos · '+h.pay+' de ouro'+(h.risk?' · estrada perigosa':''));if(state.road?.guards?.length)node(fairBox,'small','Escolta: '+state.road.guards.join(', '));const d=node(fairBox,'div',null,'palActions');if(rules.road.post(p)?.n===h.to)button(d,'Vender a carga',()=>send('haulSell'));else button(d,'Seguir',()=>agendaGo({xy:[post.x,post.y+60]}));const b=button(d,'Largar',()=>{if(b.dataset.sure)send('haulDrop');else{b.dataset.sure=1;b.textContent='Largar mesmo?'}})}
}
// ---- Páginas.
function fairPage(area){
 const F=rules.fair,t=state.now,v=state.fair||{n:0,top:[]},{add,button,actions,head}=pageKit(area),at=F.start(t),k=F.kind(at),open=F.open(t),day=Math.floor(t/86400000),n=p.fairDay?.day===day?p.fairDay.n:0;add('p','Uma festa por hora, aos '+F.minute+' minutos. A força do seu herói não conta nas duas primeiras. Prêmios de hoje: '+n+' de '+F.paid+'.')
 const box=add('div',null,'geoAge');node(box,'strong',k.icon+' '+k.name+' em '+untilText(at-t));node(box,'small',k.key==='pedras'?'Não precisa de inscrição: vá até a região quando as pedras caírem.':(open?'Inscrições abertas':'As inscrições abrem 5 minutos antes')+(v.n?' · '+v.n+(v.n===1?' inscrito':' inscritos'):'')+'.');if(k.key!=='pedras')button(box,v.signed?'Cancelar inscrição':'Inscrever-se','fairSign',!open||p.level<F.level);if(p.level<F.level)node(box,'small','Pede nível '+F.level+'.')
 for(const q of F.kinds){head(q.icon+' '+q.name);add('p',q.text+' Próxima às '+new Date(F.next(q.key,t)).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.')}
 if(state.stones){const s=state.stones;head('Agora em '+rules.provinces[s.place].name);add('p',s.left+' pedras de pé. '+rules.folk.houses.map(h=>h.icon+' '+h.name+': '+(s.broken[h.key]||0)).join(' · '));button(actions(),'Ir até lá',()=>agendaGo({xy:[s.x,s.y]}))}
 add('p','Faltou gente? Encapuzados e moradores do reino completam as salas. Dá para ir sozinho.');head('Mais vitórias');const o=add('ol',null,'towerRank');for(const r of v.top)node(o,'li',r.name+' · '+r.n,r.name===p.name?'me':'');if(!v.top.length)node(o,'li','Vago')
}
function roadPage(area){
 const R=rules.road,t=state.now,{add,button,actions,head,row}=pageKit(area),here=R.post(p),town=here||rules.isTown(p.room);add('p',p.guise?'Você é '+R.roles[p.guise].name.toLowerCase()+' '+R.ranks[R.rank(R.done(p,p.guise))].toLowerCase()+' ('+R.done(p,p.guise)+').':'Escolha um papel para trabalhar na estrada. Quem não escolhe nunca é atacado.')
 for(const [k,q] of Object.entries(R.roles)){const at=row(q.icon+' '+q.name,[q.text,R.done(p,k)?'Feitos: '+R.done(p,k)+' · '+R.ranks[R.rank(R.done(p,k))]:''],p.guise===k?'#ffd86a':'');button(at,p.guise===k?'Deixar':'Ser '+q.name.toLowerCase(),()=>send('roadRole',{id:p.guise===k?null:k}),!town||p.level<R.level||!!p.haul||!!p.loot)}
 if(p.level<R.level)add('p','A estrada pede nível '+R.level+'.');else if(!town)add('p','Vá a uma cidade ou vila para mudar de papel.')
 if(p.guise==='mercador'&&!p.haul){head('Feira'+(here?' de '+here.name:''));const left=R.trips-R.used(p,t,'trips');if(!here){add('p','As cargas são compradas nas feiras das vilas do sul. Viagens de hoje: '+left+'.');const near=[...R.posts].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];button(actions(),'Ir a '+near.name,()=>agendaGo({xy:[near.x,near.y+60]}),!!p.room)}else{
  if(haulTo==null||haulTo===here.n)haulTo=(here.n+1)%R.posts.length;const f=add('div',null,'postForm'),to=node(f,'select');to.setAttribute('aria-label','Destino');for(const q of R.posts.filter(q=>q!==here))node(to,'option',q.name+' · '+Math.round(Math.hypot(q.x-here.x,q.y-here.y)/100)*100+' passos').value=q.n;to.value=haulTo;to.onchange=()=>{haulTo=+to.value;agendaRedraw()}
  const s=actions();R.sizes.forEach((q,i)=>{const b=button(s,q.name+' · '+q.cost,()=>{haulSize=i;agendaRedraw()},p.level<q.level);if(i===haulSize)b.className='on'});const g=actions();for(const v of [false,true]){const b=button(g,v?'Estrada perigosa':'Estrada segura',()=>{haulRisk=v;agendaRedraw()});if(v===haulRisk)b.className='on'}
  const pay=R.pay(haulSize,here.n,haulTo,haulRisk),cost=R.sizes[haulSize].cost;add('p',here.good+': custa '+cost+', vende por '+pay+' em '+R.posts[haulTo].name+'. Lucro de '+(pay-cost)+'.');add('p',haulRisk?'Bandidos atacam no caminho, e ladrões podem assaltar. Se cair, a carga se perde.':'Ninguém ataca você. Ainda assim, cuidado com os bichos: se cair, a mula foge.');button(actions(),'Comprar a carga',()=>{send('haulBuy',{to:haulTo,size:haulSize,risk:haulRisk});closePanel()},left<1||p.gold<cost);add('p','Viagens de hoje: '+left+' de '+R.trips+'. A mula anda no seu passo, mas não usa portais, barcos nem asas.')}}
 if(p.guise==='cacador'){head('Mercadores por perto');const list=state.road?.near||[];if(!list.length)add('p','Nenhum na estrada perigosa agora.');for(const q of list)button(row(q.name,'Vai a '+R.posts[q.to].name+' · escolta '+q.n+'/'+R.guards),q.mine?'Escoltando':'Escoltar',()=>send('roadGuard',{id:q.id}),q.mine||q.n>=R.guards);add('p','Fique a até '+R.escort+' passos do mercador na hora da entrega. O reino paga '+R.paid+' escoltas por dia.')}
 if(p.guise==='ladrao'){head('Carga roubada');if(p.loot){const ok=here&&Math.hypot(here.x-p.loot.x,here.y-p.loot.y)>=R.far;add('p','Vale '+p.loot.pay+' de ouro por mais '+untilText(p.loot.until-t)+'. Venda em uma vila a mais de '+R.far+' passos do assalto.');button(actions(),'Vender ao receptador','lootSell',!ok)}else add('p','Procure mercadores com a faixa vermelha na mula. A faixa azul é estrada segura. Perto das vilas ninguém briga, e o reino protege quem está mais de '+R.gap+' níveis abaixo de você.')}
}
agendaBooks.push({key:'festas',name:'Festas e estrada',pages:[{name:'Festas',draw:fairPage,sig:()=>JSON.stringify([state.fair,state.stones,p.fairDay,rules.fair.open(state.now),Math.floor(state.now/10000)])},{name:'Estrada',draw:roadPage,sig:()=>JSON.stringify([p.guise,p.haul,p.loot,p.roads,p.roadDay,rules.road.post(p)?.n,p.room,state.road,p.gold>=750])}]})
