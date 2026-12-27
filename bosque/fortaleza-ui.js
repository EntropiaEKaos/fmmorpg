// Fortaleza: fachada acessível, mapa da bifurcação e painéis da expedição.
seaGates.fortaleza={name:rules.fortaleza.name,kind:'Fortaleza cooperativa',text:'A Fortaleza fica depois das antigas minas de Vila Candeia.'}
function fortressBlock(){
 const F=rules.fortaleza,v=state.isle,t=state.now,hero={sea:v?.done},party=state.adventure?.party||[],leader=state.adventure?.leader===p.id,remaining=Math.max(0,F.next(hero)-t)
 node(popup,'p','Nível 12+ · 2–3 heróis reais · 10 minutos · sem aliados contratados.')
 node(popup,'p','A fortaleza divide-se em dois caminhos. O grupo escolhe junto, opera uma alavanca e um guincho, enfrenta o guardião da rota e chega ao Regente Acorrentado.')
 for(const q of F.routes){node(popup,'h3',(F.record(hero,q.id)?'✓ ':'◇ ')+q.name,'story-title');node(popup,'p',q.hint+' Tinta exclusiva: '+q.tint+'.')}
 node(popup,'p','Primeira vitória UTC do dia: '+F.prize.gold+' ouro, '+F.prize.xp+' XP e 1 peça se houver vaga. Tintas permanentes por cada rota vencida. Participe do combate final para receber o prêmio.')
 node(popup,'p','Vitórias: '+(hero.sea?.fortaleza||0)+'. '+(F.rewarded(hero,t)?'Prêmio diário já recebido; ainda pode conquistar uma tinta.':'Prêmio diário disponível.'))
 if(remaining)node(popup,'p','Nova entrada em '+Math.ceil(remaining/1000)+' s.')
 if(!p.squad||party.length<2)seaRow('Encontrar companheiros','Mural · Fortaleza dos Condenados','Abrir mural',()=>panel(19))
 seaRow('Entrar na Fortaleza','O líder reúne os heróis junto ao portão em Vila Candeia.','Entrar',()=>{send('expStart',{id:'fortaleza'});closePanel()},p.level<F.minLevel||!leader||party.length<2||party.length>3||remaining>0)
 if(v.last)node(popup,'p',v.last)
}
function fortressGate(list,far,t){
 const g=rules.fortaleza.gate;if(far(g.x,g.y,900))return
 umbraLamp(g.x,g.y,170,.85,28)
 list.push({x:g.x,y:g.y,wide:105,service:true,paint:(u,v)=>{
  const near=Math.hypot(g.x-p.x,g.y-p.y)<=95
  oval(u,v,51,15,'#100a1888');box(u-41,v-64,13,63,'#54494e');box(u+28,v-64,13,63,'#54494e')
  for(const i of [-1,1]){box(u+i*34-6,v-77,12,14,'#82716e');box(u+i*34-12,v-71,24,8,'#8d7971');box(u+i*34-3,v-61,7,55,'#302735')}
  c.fillStyle='#716069';c.beginPath();c.moveTo(u-41,v-64);c.lineTo(u-32,v-82);c.lineTo(u,v-93);c.lineTo(u+32,v-82);c.lineTo(u+41,v-64);c.closePath();c.fill()
  c.fillStyle='#1c1526';c.beginPath();c.moveTo(u-27,v);c.lineTo(u-27,v-60);c.lineTo(u,v-74);c.lineTo(u+27,v-60);c.lineTo(u+27,v);c.closePath();c.fill()
  for(let i=0;i<7;i++){box(u-24+i*8,v-61,3,60,'#a29788');box(u-24+i*8,v-8,3,7,'#d9bea3')}
  box(u-24,v-28,48,3,'#7f7074');for(const q of [-35,35]){box(u+q-3,v-42,6,7,'#ffd683');glow(u+q,v-42,19+3*Math.sin(t/170+q),'#e7b97077')}
  glow(u,v-23,55,'#bd769d3a');title(u,v+24,(near?'[P] ':'')+'Fortaleza dos Condenados',near?'#89ffbf':'#e8bd92')
 }})
}
{
 const F=rules.fortaleza,old=realmDraw.fundo,base={...old},run=()=>state.isle?.run
 const fort=()=>run()?.fortress
 const hall=()=>F.halls[(run()?.hall??4)-4]
 const path=()=>{const P=new Path2D();for(const [i,q] of hall().outline.entries())i?P.lineTo(...q):P.moveTo(...q);P.closePath();return P}
 Object.assign(old,{
  hallFloor(t){
   if(!fort())return base.hallFloor(t)
   const r=run(),h=hall(),P=path(),z=rules.deep.islands[r.path==='veu'?9:r.stage===2?18:3]
   c.fillStyle='#0d0a13';c.fillRect(-900,-800,1800,1600)
   for(let i=0;i<110;i++){const x=i*431%1600-800,y=i*277%1000-500;c.fillStyle=i%2?'#1a1421':'#1e1726';c.fillRect(x,y,14+i%20,6+i%11)}
   planked(P,seaPattern(z,1960+r.hall),'#30232d',h.accent,36)
   c.save();c.clip(P)
   for(let y=-145;y<145;y+=26)for(let x=-225;x<225;x+=34){c.strokeStyle='#11101a66';c.lineWidth=1;c.strokeRect(x+(y%52?17:0),y,33,25)}
   if(r.stage===0){for(const y of [-80,80]){c.strokeStyle=y<0?'#d9a86d88':'#a88ae188';c.lineWidth=4;c.strokeRect(-54,y-36,230,72);c.fillStyle=y<0?'#aa69411c':'#9368ba22';c.fillRect(-52,y-34,228,68)}}
   if(r.stage===1)for(const x of [-76,0,76]){c.fillStyle=r.path==='ferro'?'#51332f':'#3e285b';c.fillRect(x-5,-87,10,174);c.strokeStyle=h.accent+'60';c.lineWidth=2;c.strokeRect(x-5,-87,10,174)}
   if(r.stage===2){c.fillStyle='#56333d';c.fillRect(-158,-37,316,74);c.strokeStyle='#b0806288';c.lineWidth=3;c.strokeRect(-155,-35,310,70);for(let i=0;i<4;i++){c.beginPath();c.strokeStyle='#bd8d7655';c.arc(104,0,23+i*9,0,7);c.stroke()}}
   c.restore();seaHazards(r,t,P)
  },
  hallObjects(t){
   if(!fort())return base.hallObjects(t)
   const r=run(),h=hall(),list=[],z=rules.deep.islands[r.path==='veu'?9:18]
   umbraLamps=[]
   for(const [i,[x,y]] of h.outline.entries())if(i%2===0)list.push({x,y,service:true,paint:(u,v)=>{landScene.paint(landScene.prop(z.art,z.props[i%z.props.length],i),u,v,8,.7);glow(u,v-28,30+4*Math.sin(t/330+i),h.accent+'4a')}})
   for(const q of r.props||[])list.push({x:q.x,y:q.y,service:true,paint:(u,v)=>{
    const hue=q.on?'#80ffd0':q.label==='Lamentos do Véu'?'#c5a0ff':'#edbd74';oval(u,v,38,13,'#07070dcc');glow(u,v-6,42,hue+'44')
    c.strokeStyle=hue;c.lineWidth=3;c.beginPath();c.ellipse(u,v,32,12,0,0,7);c.stroke()
    if(q.kind==='fortressChoice'){box(u-20,v-52,6,51,'#7e6d72');box(u+14,v-52,6,51,'#7e6d72');box(u-20,v-57,40,8,'#a19a8a');glow(u,v-26,29,hue+'77')}
    else{box(u-12,v-18,24,18,'#514651');box(u-4,v-38,8,23,'#9e8879');box(u-8,v-41,16,6,hue)}
    box(u-24,v-65,48,6,'#0d0b15');box(u-23,v-64,46*q.k,4,hue);title(u,v-75,q.label,hue)
   }})
   return list
  },
  sky(w,h,t){if(fort())landSky(w,h,t,{accent:hall().accent,weather:'poeira'});else base.sky(w,h,t)},
  shape:()=>fort()?path():base.shape()
 })
}
