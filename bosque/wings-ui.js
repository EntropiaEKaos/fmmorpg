// Voo na tela: asas atrás do herói, altura, sombra, barra de fôlego, escolha de asas, ninhos das serras e painel da torre.
let wingBox=null,wingSig='',wingToast=0
const wingLift=new Map(),wingRelief=new Map(),AIR_LIFT=52
// Altura do chão embaixo de quem voa: por cima da serra, o herói sobe junto.
function skyHeight(x,y){const q=!p.room&&rules.peakAt(x,y);if(!q)return 0;if(!wingRelief.has(q.id))wingRelief.set(q.id,mountainArt.relief(q));return wingRelief.get(q.id)(x-q.x,y-q.y)}
function wingHeight(a,t){
 const up=a.aloft||a.air,old=wingLift.get(a.id);if(!up&&!old)return 0
 const goal=up?AIR_LIFT+(a.air?0:skyHeight(a.x,a.y)):0,s=old||{h:0,t};s.h+=(goal-s.h)*Math.min(1,Math.max(0,(t-s.t)/170));s.t=t;if(!up&&s.h<2){wingLift.delete(a.id);return 0}
 if(wingLift.size>300)wingLift.clear();wingLift.set(a.id,s);return s.h+(up?4*Math.sin(t/430+a.x*.01):0)
}
function flightWings(a,x,y,t){
 const h=wingHeight(a,t);if(!h||!a.aloft)return h
 const fast=Math.hypot(a.gx-a.x,a.gy-a.y)>3,still=calmMotion.matches,glide=['pano','corsaria'].includes(a.aloft.k),beat=still?.2:glide?.35+.25*Math.sin(t/420):Math.sin(t/(fast?105:190)),{image,foot}=skyArt.wing(a.aloft.k,beat)
 c.globalAlpha=.28;oval(x,y,Math.max(8,19-h*.03),5,'#08101f');c.globalAlpha=1
 if(t-(a.gustAt||0)<700){const k=(t-a.gustAt)/700;c.strokeStyle='#ffe9a0';c.lineWidth=3;c.globalAlpha=1-k;c.beginPath();c.ellipse(x,y-h-14,20+k*50,27+k*40,0,0,7);c.stroke();c.globalAlpha=1}
 landScene.paint(image,x,y-h,foot);if(fast)for(let i=0;i<4;i++){const k=(t/420+i/4)%1;c.globalAlpha=.5*(1-k);box(x-17+i*11,y-h+5+k*23,2,7,'#ffffff')}c.globalAlpha=1
 return h
}
const wingProjection=(x,y,a)=>{const q=riderProjection(x,y,a),h=a&&(a.aloft||a.air)?wingLift.get(a.id)?.h||AIR_LIFT:0;return [q[0],q[1]-h]}
// Ninho no alto de cada serra. A ordem de pintura usa a base da frente, para ficar por cima da pedra.
function nestObjects(t){
 if(p.room||p.match||state.war||!p.wings)return []
 return rules.wings.nests.filter(n=>Math.abs(n.x-p.x)<900&&Math.abs(n.y-p.y)<820).map(n=>{const q=rules.peaks.find(q=>q.id===n.peak),[fx,fy]=rules.peakFront(q,1.02),done=rules.wings.found(p).includes(n.i);return {x:fx,y:fy,wide:300,low:320,service:true,paint(){const [u,b]=project(n.x,n.y),v=b-skyHeight(n.x,n.y);for(let i=0;i<13;i++){const a=i*.483;oval(u+21*Math.cos(a),v+7*Math.sin(a),8,4,i%2?'#8a6438':'#6a4826')}oval(u,v-2,17,6,'#4a3220');if(done)for(let i=0;i<3;i++)box(u-7+i*6,v-6,4,3,'#d8c8a0');else{for(const [q,f] of [[-8,'#fff4d8'],[1,'#f0e0b8'],[9,'#fff4d8']])oval(u+q,v-7,5,7,f);glow(u,v-9,45+7*Math.sin(t/330),'#ffe07a88');title(u,v-35,'Ninho da '+n.name,'#ffe9a0')}}}})
}
function syncWings(old){
 const W=rules.wings,n=p.wingNote;if(n&&n.at!==wingToast){if(old&&state.now-n.at<8000)tell(n.text);wingToast=n.at}
 if(!wingBox){wingBox=node(document.body,'div');wingBox.id='wingBox';wingBox.hidden=true;const b=node(wingBox,'button');b.type='button';b.onclick=()=>send('fly');const m=node(wingBox,'progress');m.max=W.full;m.setAttribute('aria-label','Fôlego de voo')}
 const can=!!p.wings&&(p.aloft||W.may(p)),air=p.wings?.air??0,sig=can?[!!p.aloft,air].join():'';wingBox.hidden=!can||!popup.hidden;if(sig===wingSig)return
 wingSig=sig;if(!can)return;const [b,m]=wingBox.children,w=W.active(p);b.textContent=p.aloft?'Pousar':'Voar';b.title=w.name+' · Shift + Espaço';b.disabled=!p.aloft&&air<W.LOW;m.value=air;wingBox.classList.toggle('low',!!p.aloft&&air<W.LOW)
}
function wingsPanel(area){
 const W=rules.wings,add=(tag,text,cls)=>node(area,tag,text,cls),got=W.found(p),use=W.active(p)
 if(!p.wings){add('p','Ainda sem asas. No nível '+rules.sky.level+', siga a estrada do sul até a Coluna de Vento, perto de Espiga Alta, e suba. Alísia dá o primeiro planador na chegada.');return}
 add('p','Shift + Espaço decola e pousa. No mundo aberto, voar serve para viajar por cima de rios e serras: pouse para lutar. No Céu de Éldor, quem voa só alcança quem voa.')
 const grid=add('div',null,'wingGrid');for(const w of W.list){const own=W.owns(p,w),on=use===w,r=node(grid,'div',null,'wingCard'+(on?' on':'')+(own?'':' shut')),pic=node(r,'canvas');pic.width=132;pic.height=84;pic.setAttribute('aria-hidden','true');const g=pic.getContext('2d');g.drawImage(skyArt.wing(w.key,.4).image,0,0)
  node(r,'b',w.name);node(r,'small','Velocidade '+w.speed.toFixed(1).replace('.',',')+' · '+w.time+' s no ar · '+w.perk)
  const need=w.nests?'Ninhos das serras: '+got.length+'/'+w.nests:w.realm!=null?'Missões de '+rules.realms[w.realm].name+': '+W.told(p,w)+'/'+(w.need||W.NEED):w.how
  if(own){const b=node(r,'button',on?'Em uso':'Usar');b.type='button';b.disabled=on||!!p.aloft;b.onclick=()=>send('wingPick',{id:w.key})}else node(r,'small',need,'need')}
 add('h3','Ninhos das serras · '+got.length+'/'+W.nests.length,'story-title');add('p','Há um no alto de cada serra das Terras do Sul. Passe voando por cima do pico.');add('p',W.nests.map(n=>(got.includes(n.i)?'✓ ':'◇ ')+n.name).join(' · '))
}
function towerBlock(){
 const v=state.tower,T=rules.wings;if(!v)return
 node(popup,'p','Você sobe sem companhia. Cada andar tem até 4 minutos e é pago e salvo na hora. A cada cinco há um guardião e uma varanda: é dela que você recomeça. A torre muda toda quinta-feira, à 00h UTC, e é igual para todos.')
 node(popup,'em','Seu recorde: '+(v.best?'andar '+v.best:'nenhum andar')+' · recomeça no '+(v.from+1))
 const o=node(popup,'ol',null,'towerRank');for(const r of v.rows)node(o,'li',r.name+' · andar '+r.floor,r.name===p.name?'me':'')
 if(!v.rows.length)node(popup,'p','Ninguém subiu nesta semana. O primeiro lugar está vago.')
 if(v.last.length)node(popup,'p','Semana passada: '+v.last.map((r,i)=>(i+1)+'º '+r.name+' ('+r.floor+')').join(', ')+'.')
 if(v.record)node(popup,'p','Recorde do reino: '+v.record.name+', andar '+v.record.floor+'.')
}
