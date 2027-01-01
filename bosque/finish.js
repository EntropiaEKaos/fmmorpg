let huntStart, journalTab=0, soundEngine, soundEnabled=localStorage.valdoraAudio==='on'
let feedback=[], pointerMark=null
function tone(hz,finish,duration=.16,type='sine'){
 if(!soundEnabled||!soundEngine)return
 const ctx=soundEngine,at=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type=type;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(finish,at+duration)
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.065,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(at+duration)
}
function enableAudio(){
 if(soundEnabled&&window.AudioContext){soundEngine??=new AudioContext();if(soundEngine.state==='suspended')soundEngine.resume()}
 music.textContent=soundEnabled?'Som ✓':'Som ×'
}
function toggleSound(){
 soundEnabled=!soundEnabled;localStorage.valdoraAudio=soundEnabled?'on':'off'
 enableAudio();tone(440,880)
}
document.addEventListener('pointerdown',enableAudio)
function newSession(){
 huntStart={time:state.now,kills:p.kills,crafts:p.crafts,gathers:p.gathers,xp:50*p.level*(p.level-1)+p.xp}
}
function journal(j=journalTab){
 journalTab=j;current=10;popup.hidden=false
 const elapsed=Math.floor((state.now-huntStart.time)/1000)
 popup.innerHTML='<button onclick="closePanel()">✕</button><b>Diário de aventura</b><hr>'
 ;['Hoje','Bestiário','Sessão','Fauna viva','Companheiros','Caderno'].forEach((title,i)=>{
 if(i>1&&i!==j&&!rules.primer.shows(p,'abas'))return
 const b=document.createElement('button');b.textContent=title;b.className=j===i?'on':'';b.onclick=()=>journal(i);popup.append(b)
 })
 const collection=node(popup,'button','Coleções');collection.type='button';collection.onclick=()=>panel(21)
 const rare=node(popup,'button','Caçadas lendárias');rare.type='button';rare.onclick=()=>panel(36)
 const books=node(popup,'button','📖 Biblioteca Viva');books.type='button';books.onclick=()=>panel(38)
 const lines=document.createElement('div');popup.append(lines)
 if(j===0){
 lines.innerHTML='<p>Reinicia às 00h UTC. Resgate cada prêmio uma vez por personagem.</p>'
 rules.daily.forEach(([title,key,goal,reward],i)=>{
 const n=Math.min(goal,p[key]-p.day.initial[i]),claimed=p.day.claimed.includes(i)
 const box=document.createElement('div');box.className='daily'
 box.innerHTML='<strong>'+title.toUpperCase()+'　'+n+' / '+goal+'</strong><p>+'+reward+' ouro　+'+reward+' XP</p><progress max="'+goal+'" value="'+n+'"></progress>'
 const b=control(claimed?'Recebido':n===goal?'Resgatar':'Em curso','daily',i)
 b.disabled=claimed||n<goal;box.prepend(b);lines.append(box)
 })
 }else if(j===3)wildPages(lines)
 else if(j===4)stablePages(lines)
 else if(j===5)huntPages(lines)
 else if(j===1){
 lines.innerHTML='<p>Abates registrados desde a atualização. Uma coroa identifica uma elite. Abra uma província para ver seus quatro registros.</p>'
 const atlasBook=node(lines,'details')
 node(atlasBook,'summary','Atlas · '+[...new Set(rules.provinces.flatMap(z=>z.species))].filter(n=>p.book[n]).length+' / '+new Set(rules.provinces.flatMap(z=>z.species)).size)
 for(const z of rules.provinces){
  const part=node(atlasBook,'details')
  node(part,'summary',z.name+' · '+z.species.filter(n=>p.book[n]).length+'/4')
  for(const name of z.species)part.insertAdjacentHTML('beforeend',row(name,rules.biomes[z.biome],(p.book[name]||0)+' abates'))
 }
 for(const [name,region] of [['Limo verde','Bosque'],['Vespa do âmbar','Campos de Âmbar'],['Fagulha errante','Oeste de Éldor'],['Vigia do trovão','Oeste de Éldor'],['Limo azul','Norte e sul do bosque'],['Limo rubro','Fronteira'],['Invasor','Cidades'],['Tharos','Noroeste do bosque'],['Vesper','Fronteira'],['Guarda das cinzas',rooms[1]],['Vigia de cinzas',rooms[1]],['Guarda glacial',rooms[2]],['Rainha do gelo',rooms[2]],...rules.regional.map((name,i)=>[name,rules.places[i]]),...rules.places.slice(0,8).map((region,i)=>[rules.species({room:i+6}),region])]){
 lines.insertAdjacentHTML('beforeend',row((p.book[name]?'◆ ':'◇ ')+name,region,(p.book[name]||0)+' abates'))
 }
 }else{
 const gained=50*p.level*(p.level-1)+p.xp-huntStart.xp
 lines.innerHTML=row('Tempo de sessão','Desde o último reinício',Math.floor(elapsed/60)+' min '+elapsed%60+' s')+
 row('Experiência','Ganho acumulado',gained+' XP')+row('Ritmo','Estimativa após 60 s',elapsed<60?'—':Math.round(gained*3600/elapsed)+' XP/h')+
 row('Combate','Monstros abatidos',p.kills-huntStart.kills)+row('Coletas','Recursos extraídos',p.gathers-huntStart.gathers)+row('Oficina','Fabricações',p.crafts-huntStart.crafts)
 const b=control('Reiniciar contadores');b.onclick=()=>{newSession();journal(2)};lines.append(b)
 }
}
function cycleTarget(){
 const choices=[...state.mobs.filter(a=>a.h>0&&!a.dummy&&a.fort?.team!==(p.team??-1)&&(!a.caravan||state.caravan?.joined)),...state.players.filter(a=>a!==p&&!a.out&&!a.down&&rules.hostile(p,a))]
 .map(a=>({a,d:Math.hypot(a.x-p.x,a.y-p.y)})).filter(v=>v.d<235).sort((a,b)=>a.d-b.d)
 if(!choices.length)return tell('Nenhum alvo próximo.')
 cmd.focus=choices[(choices.findIndex(v=>v.a.id===p.target)+1)%choices.length].a.id
 tone(580,490,.07)
}
function huntUpdate(old,request,second){
 if(!old){
 extras.hidden=false;newSession();enableAudio()
 }else{
 if(old.room!==p.room){feedback=[];pointerMark=null}
 wildNews(old)
 if(p.at!==old.at&&p.room===old.room){
 for(const [x,y,damage,kill,hit] of p.strikes||[]){
 const label=[hit?.mastery,hit?.combo].filter(Boolean).map(v=>v+'! ').join('')
 feedback.push({x,y,kill,s:label+(hit?.critical?'CRÍTICO! ':'')+'−'+damage,f:hit?.critical?'#ffce41':rules.elementColors[hit?.type]||'#ffe05d',type:hit?.type,crit:hit?.critical,time:state.now})
 }
 tone(p.fx===0?240:740,p.fx===0?65:220,.15,'triangle')
 }
 if(p.hp!==old.hp&&p.room===old.room&&(p.hp<old.hp||p.hp-old.hp>6))feedback.push({x:p.x,y:p.y,s:p.hp<old.hp?'−'+(old.hp-p.hp):'+'+(p.hp-old.hp),f:p.hp<old.hp?'#ff7066':'#7dffbf',time:state.now,hero:true})
 if((p.monuments?.length||0)>(old.monuments?.length||0)){
  const z=rules.provinces[p.monuments.at(-1)]
  tell(z.monument.name+' registrado · +'+z.tier*10+' ouro')
  tone(520,1070,.4)
 }
 if(p.kills>old.kills||p.level>old.level)tone(580,1180,.33)
 if(p.gathers>old.gathers)tone(380,890,.14)
 if(current===10&&(request.action||p.kills!==old.kills||p.gathers!==old.gathers||old.crafts!==p.crafts||p.day.key!==old.day.key||journalTab===2&&second!==Math.floor(state.now/1000))){
 const top=popup.scrollTop;journal();popup.scrollTop=top
 }
 }
 const ready=rules.daily.filter(([,key,goal],i)=>!p.day.claimed.includes(i)&&p[key]-p.day.initial[i]>=goal).length
 diary.textContent=ready?'✦ Diário　+'+ready:'✦ Diário　[L]'
 diary.classList.toggle('ready',ready>0)
 chainText.textContent=p.chainEnd>state.now?'⚔　'+p.chain+'×　·　'+Math.ceil((p.chainEnd-state.now)/1000)+' s　·　+'+Math.min(p.chain*2,18)+' ouro no próximo abate':''
 const m=state.mobs.find(a=>a.id===p.target&&a.h>0)||state.players.find(a=>a!==p&&a.id===p.target&&!a.out&&!a.down&&rules.hostile(p,a))
 targetCard.hidden=!m
 if(m){
 const hp=m.h??m.hp,max=m.max??m.maxHp??rules.stats(m).hp
 const def=rules.defenses(m),mark=m.sigil
 const affinity=def.type?' · '+rules.elementNames[def.type]+' +25% · '+rules.elementNames[def.weak]+' −20%':m.tier?'':' · Égide '+def.ward+'%'
 document.getElementById('defenseInfo').textContent='Armadura '+def.armor+'%'+affinity
 const info=document.getElementById('markInfo')
 info.textContent=''
 if(mark?.until>state.now){
 const next=rules.reactions.filter(([a,b])=>a===mark.type||b===mark.type).map(([a,b])=>rules.elementNames[a===mark.type?b:a])
 info.style.color=rules.elementColors[mark.type]
 info.textContent=rules.elementNames[mark.type]+' · '+((mark.until-state.now)/1000).toFixed(1)+' s · '+(mark.job===p.job?'Outra classe': 'Use')+' → '+next.join(' ou ')
 }
 targetName.textContent=(m.elite?'♛ ':'')+((m.cryptBoss||m.farolGuardian||m.caravan)?m.label:m.tier?rules.species(m):m.name)
 targetLife.textContent=hp+' / '+max+' PV'
 targetFill.style.width=Math.max(0,Math.min(100,100*hp/max))+'%'
 const distance=Math.hypot(m.x-p.x,m.y-p.y)
 const [range,status]=cameraView.basicRange(distance,rules.stats(p).range)
 targetStatus.dataset.range=status
 targetStatus.textContent=((m.shield||m.cryptBoss&&m.barrier)?'Escudo ativo · ':'')+range+' · '+Math.round(distance)+' un.'
 }
}
function drawFeedback(now){
 feedback=feedback.filter(a=>now-a.time<900)
 for(const a of feedback){
 const [x,y]=project(a.x,a.y),t=(now-a.time)/900
 c.globalAlpha=Math.min(1,3-3*t)
 if(a.type!=null)hitSpark(x,y-14,a.type,t,a.crit)
 if(a.kill){drawBurst(x,y,t);deathBurst(x,y,a.type,t)}
 title(x+8*Math.sin(t*2),y-(a.hero?63:34)-t*26,a.s,a.f)
 c.globalAlpha=1
 }
}
function marker(x,y,now,f){
 c.save();c.translate(x,y);c.scale(1,.46);c.beginPath()
 c.arc(0,0,19+Math.sin(now/190)*2,0,Math.PI*2);c.lineWidth=2;c.strokeStyle=f;c.stroke()
 c.restore()
}
function crown(x,y){
 box(x-7,y-36,15,6,ink)
 box(x-6,y-35,13,4,gold)
 for(let j of [-6,0,6])box(x+j-1,y-39,3,5,'#fff2b0')
 box(x-1,y-35,3,3,'#ee491c')
}
function slime(a,x,y,now){
 const t=Math.round(Math.sin(now/305+x)*1.5)
 const [,shadow,mid,light,shine]=[
 [],[0,'#126043','#26a954','#81dc40','#caff88'],[0,'#20467c','#277fbf','#59cbef','#bcffff'],[0,'#8c243d','#db3e37','#ff8536','#ffde8f']
 ][a.tier]
 oval(x+2,y+1,14,4,'#09152570')
 oval(x,y-8,13,10+t,ink);oval(x,y-8,12,9+t,shadow);oval(x-1,y-9,11,8+t,mid)
 oval(x-2,y-11,9,6+t,now-a.flash<150?'white':light)
 oval(x-4,y-14-t,4,2,shine);box(x-6,y-15-t,3,2,'white');box(x+5,y-13,2,2,shine)
 for(let i of [-5,3]){box(x+i,y-10,3,5,ink);box(x+i,y-10,1,1,'white')}
 box(x-1,y-5,3,1,shadow);box(x-9,y-5,3,1,light);box(x+7,y-5,3,1,light)
 box(x-13,y-26,27,4,ink);box(x-12,y-25,Math.ceil(25*a.h/a.max),2,a.elite?gold:'#fd655e')
}
function broadleaf(x,y,h,autumn){
 const colors=autumn?['#582d25','#944129','#c45a26','#ed952c','#ffca48']:['#0b3831','#105138','#247544','#54a239','#95c946']
 oval(x+9,y,31,8,'#0b28319a')
 for(let j=0;j<30;j++){
 box(x-6,y-j,13,1,'#432526');box(x-5,y-j,4,1,'#9a542f');box(x-5+Math.round(j/12),y-j,2,1,'#d78c44')
 if(j>12)for(let i of [-1,1])box(x+i*(j-12)-3,y-j,6,1,'#6b3827')
 }
 for(let i of [-1,1])for(let j=0;j<11;j++)box(x+i*j,y-5+Math.floor(j/2),4,5,'#673a28')
 for(const [u,v,w] of [[-16,30,17],[13,30,18],[-1,28,15],[-14,43,16],[13,46,16],[0,55,18]]){
 const xx=x+u,yy=y-v*h/66
 oval(xx,yy,w,w-4,colors[0]);oval(xx,yy-3,w-1,w-6,colors[1])
 for(let j=0;j<54;j++){
 const dx=R(23)-11,dy=R(17)-9
 if(dx*dx+dy*dy>141)continue
 const l=dy+dx*.5<-4?3:dy>3?1:2
 oval(xx+dx,yy+dy-5,4,3,colors[l])
 box(xx+dx-2,yy+dy-8,3,2,colors[l+1])
 if(j%3===0){box(xx+dx+2,yy+dy-9,2,2,colors[l+1]);box(xx+dx-1,yy+dy-4,1,2,colors[0])}
 }
 }
}
function embellish(){
 c=ground.getContext('2d')
 for(let i=0;i<330;i++){
 let x=R(1100)-550,y=R(800)-400
 if(Math.abs(x-river(y))<54||Math.abs(y-road(x))<32||Math.abs(x+35+25*Math.sin(y/53))<42)continue
 oval(x,y,7,3,'#193f2c66')
 for(let j=0;j<5;j++){
 const u=x+R(12)-6,v=y-R(4)
 oval(u,v,3,2,'#377039');box(u-2,v-2,3,1,'#8ec146')
 if(j===1||j===3){box(u,v-4,2,3,'#ffe7b0');box(u-1,v-5,4,2,'#da5137')}
 }
 }
 for(let i=0;i<190;i++){
 let x=R(580)-290,y=road(x)+R(39)-19
 if(x>173)continue
 oval(x,y,3,2,'#a87447');oval(x,y-1,3,1,'#e6b571');box(x-1,y-2,3,1,'#f4cd88')
 }
}
function ambience(w,h,t){
 const snow=p.room===8,ash=p.room===10,wood=p.room===0||p.room===6
 if(!snow&&!ash&&!wood)return
 c.save()
 if(wood){
 c.globalCompositeOperation='screen'
 for(let i=0;i<4;i++){
 let x=w*(.12+i*.25)+Math.sin(t/5000+i)*23
 let g=c.createLinearGradient(x,0,x-85,h*.78)
 g.addColorStop(0,'#ffe18430');g.addColorStop(1,'#fff8b000')
 c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+Rays[i],0);c.lineTo(x-56,h*.79);c.lineTo(x-140,h*.79);c.fill()
 }
 }
 for(let j=0;j<(snow?125:44);j++){
 const x=(j*143.7+Math.sin(t/1400+j)*12+w*2+ox*.18)%w
 const y=((j*51.3+t*(snow?.024:ash?-.022:-.006)*(1+j%4*.26)+oy*.25)%h+h)%h
 c.globalAlpha=.35+Math.sin(j+t/500)*.26
 if(j%5===0)glow(x,y,5,ash?'#ff6511':'#ffe27d')
 box(x,y,j%3?1:2,1,snow?'#fff':ash?'#ffae2e':'#fff493')
 }
 c.restore()
}
const Rays=[29,7,35,13]
function water(t){
 for(let i=0;i<110;i++){
 const y=(i*67+t*.016)%920-460
 if(Math.abs(y)<29)continue
 const [x,v]=project(river(y)+Math.sin(i*47)*30,y)
 c.globalAlpha=.29+.24*Math.sin(t/320+i)
 box(x,v,2+i%6,1,'#c8ffff')
 }
 c.globalAlpha=1
}
function swordTrail(a,x,y,tx,ty,t,f){
 const angle=Math.atan2(ty-y,tx-x)
 c.save();c.translate(x,y-14);c.rotate(angle)
 for(let j=0;j<8;j++){
 c.beginPath();c.arc(0,0,22+11*t+j*.65,-1.55+t*2.3,-.05+t*1.25)
 c.strokeStyle=j===6?'#fff7ca':f;c.lineWidth=1.6;c.globalAlpha=(1-t)*(.24+j/10);c.stroke()
 }
 c.restore()
}
function drawBurst(x,y,t){
 for(let j=0;j<9;j++){
 const dx=Math.cos(2.4*j)*t*23,dy=-Math.sin(Math.PI*t)*(8+j*2)+6*t
 box(x+dx,y+dy,2,2,j%2?'#ffe497':'#ffb845')
 }
}
function autoTarget(){
 const m=[...state.mobs,...state.players].find(a=>a.id===p.target&&(a.h>0||(!a.out&&a.hp&&rules.hostile(p,a))))
 if(!m)return tell(matchMedia('(pointer: coarse)').matches?'Selecione um alvo em Ações → Alternar alvo.':'Selecione um alvo com Tab.')
 Object.assign(cmd,{auto:m.id,x:m.x,y:m.y})
}

// Extend the old ground texture to the west without changing Éldor's coordinates.
function westlands(){
 const saved=c,land=canvas(2210,1720)
 c.drawImage(ground,710,0)
 c.translate(1460,550)
 for(let y=-550;y<550;y+=3)for(let x=-1460;x< -580;x+=3){
   const d=Math.abs(y-road(x))+R(7)
   const i=Math.max(0,Math.min(3,Math.floor(1.8+Math.sin(x/29+y/19)+Math.sin(y/21)+r()-.5)))
   const lawn=x+R(105)<-814?['#234446','#295453','#32635c','#417467']:['#275136','#356638','#497938','#619342']
   box(x,y,3,3,d<28?['#bd8451','#c69154','#d6a364','#d7b070'][i]:d<32?'#837d43':lawn[i])
 }
 for(let i=0;i<12500;i++){
   const x=-582-R(870),y=R(1090)-545
   if(Math.abs(y-road(x))<25){oval(x,y,3,1,'#91573160');box(x-1,y-1,3,1,'#eed294');continue}
   box(x,y,5,1,'#1f413a');box(x+1,y-3,1,3,'#89b64a');box(x+3,y-2,1,2,'#639354')
   if(i%9===0){box(x,y-4,2,2,'#64ebf7');box(x+3,y-6,2,2,'#d9fffe')}
 }
 for(let n=0;n<110;n++){
   const x=-595-R(670),y=R(940)-470
   if(Math.abs(y-road(x))<65||x< -830&&Math.abs(y)<126)continue
   const tile=canvas(90,106)
   if(n%4===0)broadleaf(45,99,63,true)
   else pine(45,99,55+R(33))
   scenery.push({x,y,paint:(u,v)=>c.drawImage(tile,u-45,v-99)})
 }
 function spire(u,v,h){
   oval(u,v,22,6,'#0c172585')
   for(let j=0;j<h;j+=7){
     const w=j<10||j>=h-7?16:12
     box(u-w,v-j-7,w*2,8,'#1d2433')
     box(u-w+1,v-j-6,w*2-2,6,'#515673')
     box(u-w+1,v-j-6,w,5,'#858697')
     box(u-w+1,v-j-6,w*2-2,1,'#beb497')
     box(u+(j%2?4:-6),v-j-6,1,6,'#33364b')
   }
   const top=v-h-8
   box(u-15,top,30,3,'#d9ad60')
   glow(u,top-13,31,'#44eaffb0')
   for(let j=-11;j<=11;j++){
     const w=7-Math.floor(Math.abs(j)*.6)
     box(u-w,top-14+j,w*2,1,'#28afee');box(u-w,top-14+j,w,1,'#aeffff')
   }
 }
 for(const x of [-873,-1018])for(const y of [-52,55]){
   scenery.push({x,y,paint:(u,v)=>spire(u,v,y<0?49:21)})
 }
 scenery.push({x:-948,y:-61,paint(u,v){spire(u,v,91);title(u,v-139,'Farol de Aster',gold)}})
 for(const x of [-608,-735,-811])scenery.push({x,y:road(x)-28,paint:lamp})
 c=land.getContext("2d")
 paintSouth()
 c=saved
 return land
}
function westSpirit(a,x,y,t){
 const h=y-18+Math.round(3*Math.sin(t/230+x)),f=a.elite?'#ffb258':'#65f7ff'
 oval(x,y,13,4,'#0c182966');glow(x,h,27,f+'77')
 for(const d of [-1,1])for(let i=0;i<4;i++){
   box(x+d*(10+3*i)-2,h-10-i*3,5,13-i*2,ink)
   box(x+d*(10+3*i)-1,h-9-i*3,3,9-i*2,f)
 }
 oval(x,h,12,13,ink);oval(x,h,10,11,'#514677');oval(x,h+2,9,6,ink)
 for(const d of [-1,1])box(x+d*5-2,h+1,4,3,f)
 box(x-2,h-10,4,6,'#e8ffff')
 box(x-15,y-43,30,4,ink);box(x-14,y-42,Math.ceil(28*a.h/a.max),2,f)
}

function paintSouth(){
 const soil=['#536534','#64763c','#748449','#839049']
 const path=['#cc9653','#e3af68','#d9a55f','#bf864d']
 for(let y=390;y<1170;y+=3)for(let x=-1460;x<750;x+=3){
 const bank=Math.abs(x-river(y)),road=Math.abs(y-655)<21||Math.abs(x+35)<18
 const shade=Math.max(0,Math.min(3,Math.floor(1.4+Math.cos(x/33+y/14)+Math.sin(y/30)+r())))
 let color=(road?path:soil)[shade]
 if(bank<48)color=bank<39?['#216c83','#247e91','#398da1','#399ea7'][shade]:'#ddc484'
 if(bank<61&&Math.abs(y-655)<24)color=(x+1460)%12<3?'#633e2a':'#ac7542'
 if(y<420&&R(30)>y-390)continue
 box(x,y,3,3,color)
 if(!road&&bank>55&&R(90)===0){
 box(x,y,4,1,'#435834');box(x+1,y-2,1,3,'#b3b954');box(x,y-3,2,2,'#ffcb56')
 }
 }
 for(let i=0;i<100;i++){
 const x=R(1700)-1100,y=R(536)+400
 if(Math.abs(y-655)<86||Math.abs(x+35)<65||Math.abs(x-river(y))<70)continue
 scenery.push({x,y,paint:paintTree})
 }
 for(let x of [-510,-372,-230])scenery.push({x,y:596,paint:paintHouse})
 for(let x of [-555,-262,-90,85,171,323])scenery.push({x,y:630,paint:lamp})
 scenery.push({x:450,y:655,paint(u,v){
 const s=state.front.south
 if(!s)return
 const winnerHue=s.last?'#db93ff':gold
 const hue=s.contested?'#ff635c':s.owner?'#71f5d1':gold
 castZone(450,655,62,hue,.22)
 oval(u,v,31,13,'#18253299')
 for(let j=0;j<9;j++){
 box(u-17,v-6-j*5,34,5,ink)
 for(let h=0;h<4;h++)box(u-16+h*8,v-6-j*5,7,4,['#506078','#758395','#a2b5bf'][(j+h)%3])
 }
 for(let d=-2;d<=2;d++)box(u+d*9-3,v-55,7,10,'#b9c5c2')
 box(u-5,v-24,10,22,ink);box(u-1,v-84,3,32,gold)
 for(let j=0;j<26;j++)box(u+2+j,v-83+Math.sin(j/6+performance.now()/300)*2,1,16,hue)
 if(s.last){
  box(u-30,v-62,2,34,winnerHue);box(u-48,v-60,18,13,winnerHue);box(u-42,v-57,4,7,gold)
  title(u,v-108,'Estandarte · '+s.last,winnerHue)
 }
 title(u,v-93,s.contested?'Em disputa':s.attacker?s.attacker+' · '+s.progress+'%':s.owner||'Torre da Vigília',hue)
 }})
}

function supplyPosts(){
 if(p.room)return []
 return (state.front.south?.routes||[]).map(route=>({...route,paint(u,v){
  const hue=route.occupied||route.readyAt>state.now?'#8991ac':'#ffca71'
  castZone(route.x,route.y,route.radius,hue,.19)
  oval(u,v,20,8,'#18253299')
  box(u-13,v-19,26,20,ink);box(u-11,v-17,22,16,'#905c35')
  box(u-11,v-13,22,2,'#d79858');box(u-11,v-6,22,2,'#cd8951')
  box(u-9,v-17,2,16,'#534b49');box(u+7,v-17,2,16,'#534b49')
  box(u-2,v-12,4,4,hue)
  title(u,v-27,(route.id==='north'?'A · ':'B · ')+route.name,hue)
 }}))
}
