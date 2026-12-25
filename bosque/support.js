let allyId=null
function riteText(i){
 const s=rules.rites(p,true)[i]
 const effect=s.description||[
 s.damage+' de dano em área · raio '+s.radius+'',
 '+'+s.heal+(rules.support(p)?' PV no aliado selecionado ou em você':' PV em você'),
 '+'+s.heal+(s.immediate?' PV agora e a cada segundo, por mais 5 pulsos.':' PV por segundo durante 6 s. Reaplicar renova a duração.'),
 '+'+s.heal+' PV em todos os aliados em um raio de '+s.radius,
 'Reanima um aliado caído com '+s.percent+'% de vida e proteção por '+combatSeconds(s.guard)+'. Indisponível em arenas.',
 s.damage+' de dano a monstros a cada '+(s.interval/1000).toLocaleString('pt-BR')+' s por 12 s. Cura o invocador em '+s.leechPct+'% do dano. Apenas PvE.'
 ][i]
 return '<strong>MAGIA　['+s.key+']</strong><h3>'+s.name+'</h3>'+effect+(s.description&&s.damage?'<p>'+s.damage+' de dano'+(s.interval?' por ataque a cada '+combatSeconds(s.interval):' em área · raio '+s.radius)+' (antes das defesas).</p>':'')+(s.description&&s.heal?'<p>Cura: '+s.heal+' PV.</p>':'')+(s.description&&s.guardMs?'<p>Guarda: '+combatSeconds(s.guardMs)+'.</p>':'')+'<p>'+s.cost+' PM'+(s.chi?' · '+s.chi+' Chi em PvE':'')+(i===0?' · dano antes de proteção/PvP':'')+'</p>'+elementTip(i===5||p.job===12&&i===4?12:11,s)+skillScaling(s)
}
function castRite(i){
 if(p.down||p.out)return
 cmd.rite=i;cmd.ally=allyId
}
function initSupport(){
 rituals.hidden=false
 if([13,14].includes(p.job)){
  const badge=document.createElement('div');badge.id='classResource';badge.setAttribute('aria-live','polite');badge.style.cssText='position:absolute;bottom:46px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#14222a;border:1px solid #e7c480;padding:3px 8px;border-radius:6px;color:#f4e0ad;font:bold 13px sans-serif;pointer-events:none';rituals.append(badge)
 }
 rules.rites(p).forEach((s,i)=>{
 if(!rules.allowed(p,i))return
 const b=document.createElement('button')
 b.style.setProperty('--tone',s.color);b.dataset.rite=i
 b.setAttribute('aria-label',s.name)
 b.innerHTML='<i>'+s.key+'</i><b>'+s.icon+'</b><span></span>'
 b.onclick=()=>{castRite(i);b.blur()}
 rituals.append(b)
 })
}
function allies(){
 return state.players.filter(a=>rules.friend(p,a)&&Math.hypot(a.x-p.x,a.y-p.y)<=155)
}
function pickAlly(id){
 allyId=id===p.id?null:id
}
function syncSupport(){
 const list=allies().sort((a,b)=>Number(!!b.down)-Number(!!a.down)||Number(b.id===p.id)-Number(a.id===p.id))
 if(!list.some(a=>a.id===allyId))allyId=null
 party.hidden=list.length<2
 // O placar da expedição ocupa o mesmo canto: o grupo desce para baixo dele.
 party.style.top=typeof seaHud!=='undefined'&&seaHud&&!seaHud.hidden?seaHud.offsetTop+seaHud.offsetHeight+6+'px':''
 if(!party.hidden){
 const key=list.map(a=>[a.id,a.hp,!!a.down,a.id===(allyId||p.id)]).join('/')
 if(party.dataset.key!==key){
 party.dataset.key=key
 party.replaceChildren()
 for(const a of list){
 const b=document.createElement('button')
 b.className=a.id===(allyId||p.id)?'on':''
 b.textContent=(a.id===p.id?'Você':a.name)+'　'+(a.down?'✚ Caído':a.hp+' PV')
 b.onclick=()=>{pickAlly(a.id);b.blur()}
 party.append(b)
 }
 }
 }
 const spells=rules.rites(p)
 const badge=document.getElementById('classResource')
 if(badge){
  const mark=p.hunterMark?.until>state.now?'☀ Marca '+Math.ceil((p.hunterMark.until-state.now)/1000)+' s':'☀ Marca R'
  const ward=p.shadowWardUntil>state.now?' · ✥ '+Math.ceil((p.shadowWardUntil-state.now)/1000)+' s':''
  const info=p.job===13?'CHI '+rules.chi(p)+'/5 · '+'●'.repeat(rules.chi(p))+'○'.repeat(5-rules.chi(p)):mark+ward
  if(badge.textContent!==info)badge.textContent=info
 }
 for(const b of rituals.querySelectorAll('button[data-rite]')){
 const i=+b.dataset.rite
 const seconds=Math.ceil((p.cool[i]-state.now)/1000)
 b.lastChild.textContent=seconds>0?seconds:''
 b.classList.toggle('empty',!!p.down||!!p.out||spells[i].cost>p.mp||[13,14].includes(p.job)&&i>=2&&!rules.classPvE(p)||p.job===13&&rules.classPvE(p)&&spells[i].chi>rules.chi(p)||p.match!=null&&i>=4||p.job===12&&i>=2&&(!!p.room||rules.zone(p)||!!p.aloft))
 }
 fallen.hidden=!p.down
 if(p.down)revival.textContent='Aguarde ressurreição · '+Math.max(0,Math.ceil((p.down-state.now)/1000))+' s'+(p.deathLoss?.xp?' · Perdidos '+p.deathLoss.xp.toLocaleString('pt-BR')+' XP'+(p.deathLoss.level>p.level?' e 1 nível':''):'')
}
function selectFriend(u,v){
 const a=allies().find(a=>{
 const [x,y]=riderProjection(a.x,a.y,a)
 return Math.hypot(u-x,v-y+17)<16||Math.hypot(u-x,v-y+17+mountedHeight(a))<16
 })
 if(!a)return false
 pickAlly(a.id);tell(a===p?'Cura em si mesmo':'Aliado · '+a.name);return true
}
function castZone(x,y,r,color,alpha){
 const [u,v]=project(x,y)
 c.save();c.translate(u,v);c.transform(.84,.42,-.54,.65,0,0)
 c.beginPath();c.arc(0,0,r,0,Math.PI*2)
 c.globalAlpha=alpha;c.fillStyle=color;c.fill()
 c.globalAlpha=.9;c.strokeStyle=color;c.lineWidth=2;c.stroke()
 c.restore()
}
function areaEffects(t){
 for(const m of state.mobs){
 if(m.blast&&m.h>0){
 const {x,y,radius,at}=m.blast
 castZone(x,y,radius,'#ff343b',.22+.08*Math.sin(t/60))
 castZone(x,y,radius*Math.min(1,Math.max(.01,1-(at-t)/(m.strike?.wind||1900))),'#ffb149',.12)
 const [u,v]=project(x,y);title(u,v+6,'⚠ '+Math.max(0,(at-t)/1000).toFixed(1),'#fff1ac')
 }
 if(m.impact&&t-m.impact.at<400)castZone(m.impact.x,m.impact.y,m.impact.radius,'#ff8344',.48)
 }
 for(const a of state.players){
 if(!a.rite||t-a.rite.t>950)continue
 const s=a===p?rules.rites(a)[a.rite.i]:a.rite
 let f=(t-a.rite.t)/950
 if(a.rite.i===0)spellCircle(a,s,f)
 else if(s.radius)castZone(a.rite.x,a.rite.y,s.radius*Math.min(1,.1+1.4*f),s.color,.23*(1-f))
 else{
 const [u,v]=project(a.rite.x,a.rite.y)
 glow(u,v-15,35,s.color+'99')
 box(u-2,v-20-f*15,5,15,s.color);box(u-7,v-15-f*15,15,5,s.color)
 }
 }
}
function drawAlly(a,x,y,t){
 if(a.down){
 oval(x,y,16,5,'#0a16257f');glow(x,y-9,22,'#93d9fd99')
 box(x-4,y-20,8,21,'#9da1ae');box(x-9,y-16,18,6,'#dededc')
 title(x,y-27,a.name+' · '+Math.ceil((a.down-t)/1000)+' s','#ffc091')
 return true
 }
 if(a.id===allyId)marker(x,y,t,'#59ffbd')
 if(a.hot||t-a.blessed<600)glow(x,y-18,30,'#5dffaa95')
 if(a.summon){
 const tx=x+25,ty=y-24+Math.sin(t/170)*3
 if(a.summon.ninja){glow(tx,ty,26,"#f5c75fa0");oval(tx,ty,11,7,"#593b34");oval(tx,ty-5,8,8,"#d8a653");box(tx-4,ty-8,2,2,"#fdf7d2");box(tx+3,ty-8,2,2,"#fdf7d2");title(tx,ty-16,a.summon.ninja==="echo"?"Eco":"Dominado","#f7d365")}else{
 glow(tx,ty,22,'#51fac3ab')
 for(let j=0;j<6;j++)box(tx-7+j*3,ty,3,10+Math.round(Math.sin(t/90+j)*3),'#17665c')
 oval(tx,ty-4,8,7,'#132837');oval(tx,ty-5,6,5,'#a6ffe0')
 for(const i of [-4,1])box(tx+i,ty-6,3,4,'#173346')
 }
 if(t-a.summon.hit<330){
 const [u,v]=project(a.summon.tx,a.summon.ty)
 c.beginPath();c.moveTo(tx,ty);c.lineTo(u,v-10);c.strokeStyle='#83fdda';c.lineWidth=2;c.stroke()
 }
 }
 return false
}

// Effects follow the caster’s recorded impact position and authoritative radius.
function spellCircle(a,s,f){
 const [x,y]=project(a.rite.x,a.rite.y)
 const job=a.job,hue=s.color,turn=Math.PI*2,r=s.radius
 const count=[8,9,14,9,8,7,8,9,12,10,8,16,10,12,12][job]
 const angle=f*(job===3?4:job===5?2:.55)
 c.save();c.translate(x,y)
 c.globalAlpha=Math.min(1,(1-f)*2.5)
 function track(theta,d){
   return project(Math.cos(theta)*d,Math.sin(theta)*d)
 }
 function line(points,color,width){
   c.beginPath()
   for(const [u,v] of points)c.lineTo(u,v)
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function arc(d,start,len,color,width){
   const points=[]
   for(let n=0;n<=64;n++)points.push(track(start+len*n/64,d))
   line(points,color,width)
 }
 c.save();c.transform(.84,.42,-.54,.65,0,0)
 const pool=c.createRadialGradient(0,0,0,0,0,r)
 pool.addColorStop(0,'#07152110');pool.addColorStop(.72,hue+'25');pool.addColorStop(1,hue+'69')
 c.fillStyle=pool;c.beginPath();c.arc(0,0,r,0,turn);c.fill()
 c.restore()
 arc(r,0,turn,hue,1.6);arc(r-4,0,turn,'#fffde9bb',.8)
 arc(r*Math.min(.93,f*1.6),0,turn,hue+'99',2)
 for(let i=0;i<6;i++){
   const t=i*turn/6-angle
   arc(.69*r,t,.84,hue,2)
   line([track(t,.69*r),track(t+.42,.32*r),track(t+.84,.69*r)],hue+'99',1)
 }
 for(let i=0;i<48;i++){
   const theta=turn*i/48+angle,[u,v]=track(theta,r-8)
   line([[u,v],track(theta,r-(i%4?11:17))],'#fff9cfcc',1)
   const [px,py]=track(i*2.4,r*(.3+(i%11)/16))
   box(px,py-(i*3+f*52)%41,2,2,i%2?hue:'#fffedc')
 }
 for(let i=0;i<count;i++){
   const t=i*turn/count+angle,[u,v]=track(t,r*(.77+.06*Math.sin(i*5)))
   const h=14+8*Math.sin(t*3+f*8)
   c.save();c.translate(u,v)
   glow(0,-6,23,hue+'ab')
   if(job===0||job===3||job===2){
     if(job===3)c.rotate(t+1)
     else c.rotate(job===2?.52:.08*Math.sin(t))
     const len=job===2?36:29
     c.translate(0,-Math.max(0,.48-f)*85)
     line([[0,0],[0,-len]],hue,job===2?3:6)
     line([[0,0],[0,-len]],'#fffde9',1.5)
     if(job===2){
       line([[-4,-6],[0,0],[4,-6]],'#caff9a',2)
       line([[-5,-len],[0,-len+6],[5,-len]],hue,3)
     }else{
       box(-8,-len+4,16,3,gold);box(-2,-len-6,4,10,'#563449');box(-3,-len-8,6,4,gold)
     }
   }else if(job===1){
     for(let k=8;k>=0;k--)oval(k*2,-h-k*4,9-k,11-k,k>3?'#ff4f22aa':'#ff8a1c')
     oval(0,-h,6,7,'#ffe457');oval(-1,-h,3,5,'white')
   }else if(job===4){
     line([[0,0],[0,-65]],'#ffe57955',10)
     box(-3,-h-18,6,28,gold);box(-11,-h-11,22,6,gold)
     box(-1,-h-18,2,28,'white');box(-10,-h-9,20,2,'white')
   }else if(job===7){
     const bolt=[[0,0],[8,-17],[-3,-13],[6,-35],[-5,-32],[7,-52-h]]
     line(bolt,'#388cff',5);line(bolt,'#afffff',3);line(bolt,'white',1)
     glow(0,-2,15,'#9df9ffcc')
   }else if(job>=8){
     glow(0,-h,19,hue+'bb')
     if(job===8)for(let k=0;k<5;k++)oval(Math.cos(k*1.26)*7,-h+Math.sin(k*1.26)*7,4,4,hue)
     if(job===9)line([[0,0],[-7,-h],[3,-h-7],[0,-h-24]],hue,6)
     if(job===10){box(-7,-h-7,14,14,hue);box(-4,-h-4,8,8,ink)}
     if(job===11){oval(0,-h,10,10,hue);oval(3,-h-3,8,8,'#361a56')}
     box(-2,-h-2,4,4,'white')
   }else if(job===5){
     for(let k=0;k<16;k++){const [dx,dy]=track(t-k*.02,r*(.77+.06*Math.sin(i*5)));box(dx-u,dy-v-h,3,3,hue)}
     oval(0,-h,11,11,hue);oval(1,-h,9,9,'#240934');oval(0,-h,6,2,'white');oval(0,-h,2,5,'#e850ff')
   }else{
     for(let k=1;k<5;k++)box(-k*2,-h+k*4,k*4,4,'#56ffd580')
     oval(0,-h,10,9,'#123840');oval(0,-h-1,9,8,'#b1ffe4')
     for(let d of [-1,1])oval(d*4,-h,3,3,'#102234')
     for(let k=-1;k<=1;k++)box(k*4-1,-h+5,3,6,'#e4fff2')
   }
   c.restore()
 }
 c.restore()
}
