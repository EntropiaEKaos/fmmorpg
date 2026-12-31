// Fendas na tela: painel de graus, escolha de aliados e o desenho dos salões.
// Dados em rifts.js. A arte de cada tema vem do salão correspondente das Profundezas.
seaGates.fenda={name:'Fenda Sem Fundo',kind:'Caverna com graus · 1 a 5 heróis · até 12 minutos',text:'A corda desce e não acha o fim. Cada dia a fenda leva a um lugar diferente, e cada grau vencido abre o próximo.'}
let riftGrade=0,coopMode=false,mythicGrade=0
function riftMode(){
 const row=node(popup,'div',null,'palActions');row.setAttribute('role','group');row.setAttribute('aria-label','Modalidade da expedição')
 for(const [active,label] of [[false,'Fenda por graus'],[true,'Prova cooperativa'],['mythic','Fendas Míticas']]){const b=node(row,'button',label);b.type='button';b.className=active===coopMode?'on':'';b.setAttribute('aria-pressed',String(active===coopMode));b.onclick=()=>{coopMode=active;seaPanel();popup.scrollTop=0}}
}
function riftBlock(){
 const G=rules.rifts,open=G.open(p),t=state.now;riftGrade=Math.max(1,Math.min(open,riftGrade||open))
 const row=node(popup,'div',null,'palActions');row.setAttribute('role','group');row.setAttribute('aria-label','Grau')
 for(let i=1;i<=G.top;i++){const b=node(row,'button',i<=open?String(i):'🔒');b.type='button';b.disabled=i>open;b.className=i===riftGrade?'on':'';b.setAttribute('aria-label',i<=open?'Grau '+i:'Grau '+i+' fechado');b.setAttribute('aria-pressed',String(i===riftGrade));b.onclick=()=>{riftGrade=i;seaPanel()}}
 const z=G.theme(riftGrade,t),q=G.prize(riftGrade),list=G.twist(riftGrade,t)
 node(popup,'p','Grau '+riftGrade+' · hoje: '+z.name+' · chefe '+rules.deep.giants[z.boss][0]+'. Prêmio: '+q.gold+' ouro, '+q.xp+' XP e uma peça.')
 for(const a of list)node(popup,'p',a.name+': '+a.text)
 if(riftGrade>G.best(p))node(popup,'p','Um grau novo sempre paga o prêmio inteiro.')
}
function mythicBlock(){
 const M=rules.mythic,t=state.now,hero={...p,sea:state.isle?.done},open=M.open(hero),best=M.best(hero),eligible=p.level>=M.minLevel&&rules.rifts.best(p)>=M.requiredRift,wait=Math.max(0,M.next(hero)-t)
 mythicGrade=Math.max(1,Math.min(open,mythicGrade||open))
 node(popup,'hr');node(popup,'h3',M.name,'story-title')
 node(popup,'p','Nível 20+ · Fenda grau 3 vencida · 1–5 heróis reais · 12 minutos. Sem aliados contratados. Cada grau vencido abre o seguinte.')
 const row=node(popup,'div',null,'palActions');row.setAttribute('role','group');row.setAttribute('aria-label','Grau mítico')
 for(let i=1;i<=M.top;i++){const b=node(row,'button',i<=open?'M'+i:'🔒');b.disabled=i>open;b.setAttribute('aria-label','Grau mítico '+i);b.setAttribute('aria-pressed',String(i===mythicGrade));b.className=i===mythicGrade?'on':'';b.onclick=()=>{mythicGrade=i;seaPanel()}}
 const z=M.theme(mythicGrade,t),q=M.prize(mythicGrade,t)
 node(popup,'p','Mítico '+mythicGrade+' · semana: '+z.name+' · '+rules.deep.giants[z.boss][0]+' · escudo de duas âncoras.')
 const route=M.route(mythicGrade,t);node(popup,'p','Rota semanal: '+route.name+' · bônus de prêmio +'+q.bonus+'%.')
 for(const a of M.twist(mythicGrade,t))node(popup,'p',a.name+': '+a.text)
 node(popup,'p','Primeira vitória semanal: '+q.gold+' ouro, '+q.xp+' XP e peça (se houver espaço). '+(M.rewarded(hero,t)?'Prêmio desta semana já recebido.':'Renovação na segunda-feira UTC.'))
 node(popup,'p','Recorde: M'+best+' · tintas permanentes: '+M.tints.map(a=>(best>=a.grade?'✓ ':'🔒 ')+a.name+' (M'+a.grade+')').join(' · '))
 if(!eligible)node(popup,'p','Complete os requisitos antes de entrar.')
 if(wait)node(popup,'p','Nova entrada em '+Math.ceil(wait/1000)+' s.')
 seaRow('Iniciar Fenda Mítica','Todos precisam cumprir os requisitos e estar perto do poço.','Entrar',()=>{send('expStart',{id:'mitica',n:mythicGrade});closePanel()},!eligible||wait>0)
}
function coopBlock(){
 const C=rules.coopExpedition,t=state.now,day=C.day(t),prize=C.prize,info=state.adventure,v=state.isle,
  wins=v?.done?.concordia||0,claimed=C.rewarded({sea:v?.done},t),remaining=Math.max(0,C.next({sea:v?.done})-t),
  count=info?.party?.length||0,leader=info?.leader===p.id
 node(popup,'hr');node(popup,'h3',C.name,'story-title')
 node(popup,'p','2 a 3 heróis reais · nível 8+ · 12 minutos · sem aliados contratados')
 node(popup,'p','Hoje: '+day.theme.name+' · '+rules.deep.giants[day.theme.boss][0]+'.')
 node(popup,'p',day.task.name+': '+day.task.text)
 node(popup,'p',day.twist.name+': '+day.twist.text)
 node(popup,'p','Primeira vitória do dia: '+prize.gold+' ouro, '+prize.xp+' XP e uma peça (se houver vaga). Vitórias: '+wins+'. '+(claimed?'Prêmio diário já recebido; você ainda pode ajudar amigos.':'Abates não dão espólio; completem a prova juntos.'))
 if(remaining)node(popup,'p','Nova entrada em '+Math.ceil(remaining/1000)+' s.')
 if(!p.squad||count<2)seaRow('Encontrar companheiros','Mural · escolha Prova da Concórdia para recrutar','Abrir mural',()=>panel(19))
 seaRow('Iniciar Prova da Concórdia','Líder e 1–2 companheiros vivos, perto da entrada. Todos os 2–3 integrantes sincronizam os selos.','Entrar',()=>{send('expStart',{id:'concordia'});closePanel()},p.level<C.minLevel||!leader||count<2||count>3||remaining>0)
}
function allyBlock(){
 const A=rules.allies,team=A.hired(p);node(popup,'h3','Aliados','story-title');node(popup,'p','Complete o grupo com até dois. Eles entram quando há menos de '+A.team+' no time e pedem '+A.wage(p)+' moedas cada, por expedição.')
 for(const a of A.list){const on=team.includes(a.key),n=A.bond(p,a.key),next=A.steps[n];seaRow((on?'✓ ':'')+a.name+' · '+A.roles[a.role]+(n?' · laço '+n:''),a.text+(next?' Laço: '+A.wins(p,a.key)+'/'+next+' vitórias.':' Laço no máximo.'),on?'Dispensar':'Chamar',()=>send('allyPick',{id:a.key}),!on&&team.length>1)}
}
{
 const S=rules.deep,theme=()=>rules.rifts.themes[state.isle?.run?.theme]||rules.rifts.themes[0],zone=()=>S.islands[theme().isle],inRift=()=>p.room>=rules.realmTools.EXPEDITION,old=realmDraw.fundo,sky=old.sky
 Object.assign(old,{
  hallFloor(t){
   const r=state.isle?.run,h=r?.hall??0,z=zone(),path=roomPath('fenda'+h,S.halls[h].open)
   c.fillStyle='#0c0910';c.fillRect(-900,-800,1800,1600);for(let i=0;i<60;i++){c.fillStyle=i%2?'#1c1622':'#17111c';c.fillRect((i*431)%1500-750,(i*277)%1200-600,19+i%23,9+i%13)}
   planked(path,seaPattern(z,1701+z.i),landArt.dark(z.base,.5),landArt.mix(z.light,'#ffffff',.2),44)
   c.save();c.clip(path);const g=c.createRadialGradient(0,0,70,0,0,270);g.addColorStop(0,'#00000000');g.addColorStop(1,'#08050c99');c.fillStyle=g;c.fillRect(-300,-200,600,400)
   c.strokeStyle=z.accent;c.lineWidth=2;for(let i=0;i<6;i++){c.globalAlpha=.18+.16*Math.sin(t/900+i);let x=-200+i*80,y=(i*67)%150-75,a=i*2;c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){a+=Math.sin(j*2+i)*.8;x+=22*Math.cos(a);y+=17*Math.sin(a);c.lineTo(x,y)}c.stroke()}
   c.restore();seaHazards(r,t,path)
  },
  hallObjects(t){
   const r=state.isle?.run,h=r?.hall??0,z=zone(),list=[],seats=[[[-215,-86],[-80,-104],[80,-104],[215,-86],[-215,88],[215,88]],[[-130,-108],[130,-108],[-212,-50],[212,50],[-130,108],[130,108]],[[-168,-74],[0,-124],[168,-74],[-168,74],[168,74]],[[-225,-52],[-120,-128],[120,-128],[225,-52],[-190,96],[190,96]]][h]
   umbraLamps=[];seats.forEach(([x,y],i)=>list.push({x,y,service:true,paint:(u,v)=>{landScene.paint(landScene.prop(z.art,z.props[i%z.props.length],i),u,v,8,.85);glow(u,v-30,28+4*Math.sin(t/330+i),z.accent+'55')}}))
   for(const q of r?.props||[])if(q.kind==='mineiro')list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{
    if(q.on){landScene.paint(landScene.person('mineira',1),u,v-(Math.sin(t/160)>0?3:0),6,1.2);title(u,v-54,'Obrigado!','#89ffbf');return}
    const {image,foot}=deepArt.rubble();oval(u,v,27,7,'#04030877');landScene.paint(image,u,v,foot);title(u,v-50,'Socorro!','#ffd86a');box(u-20,v-44,40,5,ink);box(u-19,v-43,38*q.k,3,'#89ffbf');c.strokeStyle='#ffd86a88';c.lineWidth=2;c.beginPath();c.ellipse(u,v,34,14,0,0,7);c.stroke()}})
   for(const q of r?.props||[])if(q.kind==='concordia')list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{
    const hue=q.on?'#89ffbf':'#ffd86a';oval(u,v,35,13,'#080711bc');glow(u,v,34,hue+'50')
    c.strokeStyle=hue;c.lineWidth=3;c.beginPath();c.ellipse(u,v,30,11,0,0,Math.PI*2);c.stroke()
    box(u-9,v-4,18,7,q.on?'#639f8f':'#85714c');box(u-20,v-38,40,5,ink);box(u-19,v-37,38*q.k,3,hue)
    title(u,v-46,q.on?'Em sintonia':'Selo',hue)
   }})
   return list
  },
  sky(w,h,t){if(inRift())landSky(w,h,t,zone());else sky(w,h,t)},
  shape:()=>inRift()?roomPath('fenda'+(state.isle?.run?.hall??0),S.halls[state.isle?.run?.hall??0].open):null
 })
}
// A entrada: um poço com corda e sarilho, ao lado da vila.
function riftGate(list,far,t){
 const g=rules.deep.gates.fenda;if(far(g.x,g.y,900))return
 umbraLamp(g.x,g.y,190,.9,20);list.push({x:g.x,y:g.y,wide:90,paint:(u,v)=>{
  const near=Math.hypot(g.x-p.x,g.y-p.y)<=95;oval(u,v,53,19,'#04030888');for(let i=0;i<14;i++){const a=i*.449;oval(u+45*Math.cos(a),v+15*Math.sin(a),8,6,i%2?'#7c6a60':'#5a4c48');oval(u+45*Math.cos(a)-1,v+15*Math.sin(a)-2,5,3,'#9a8678')}
  oval(u,v,38,12,'#0a0610');for(let i=0;i<3;i++){const k=(t/2600+i/3)%1;c.globalAlpha=.6*(1-k);c.strokeStyle='#c8a0ff';c.lineWidth=2;c.beginPath();c.ellipse(u,v,37*(1-k),12*(1-k),0,0,7);c.stroke()}c.globalAlpha=1
  for(const q of [-1,1]){box(u+q*41-3,v-72,6,72,'#6a4630');box(u+q*41-3,v-72,2,72,'#8a6040')}box(u-46,v-77,92,7,'#8a6040');box(u-46,v-77,92,2,'#b08858');box(u-13,v-79,26,11,'#c8b088');box(u-1,v-70,2,64,'#d8c49a');box(u-9,v-17+Math.round(Math.sin(t/500)*3),18,12,'#7a5434');glow(u+30,v-60,25+3*Math.sin(t/200),'#ffc86a99')
  glow(u,v,70+7*Math.sin(t/600),'#a870ff44');title(u,v+30,(near?'[P] ':'')+'Fenda Sem Fundo',near?'#89ffbf':'#e0c8ff')}})
}
