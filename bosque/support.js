let allyId=null
function riteText(i){
 const s=rules.rites(p,true)[i]
 const effect=[
 s.damage+' de dano em área · raio '+s.radius+'',
 '+'+s.heal+(rules.support(p)?' PV no aliado selecionado ou em você':' PV em você'),
 '+'+s.heal+(s.immediate?' PV agora e a cada segundo, por mais 5 pulsos.':' PV por segundo durante 6 s. Reaplicar renova a duração.'),
 '+'+s.heal+' PV em todos os aliados em um raio de 120',
 'Reanima um aliado caído com '+s.percent+'% de vida e proteção por '+combatSeconds(s.guard)+'. Indisponível em arenas.',
 s.damage+' de dano a monstros a cada '+(s.interval/1000).toLocaleString('pt-BR')+' s por 12 s. Cura o invocador em '+s.leechPct+'% do dano. Apenas PvE.'
 ][i]
 return '<strong>MAGIA　['+s.key+']</strong><h3>'+s.name+'</h3>'+effect+'<p>'+s.cost+' PM'+(i===0?' · dano antes de proteção/PvP':'')+'</p>'+skillScaling(s)
}
function castRite(i){
 if(p.down||p.out)return
 cmd.rite=i;cmd.ally=allyId
}
function initSupport(){
 rituals.hidden=false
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
 for(const b of rituals.children){
 const i=+b.dataset.rite
 const seconds=Math.ceil((p.cool[i]-state.now)/1000)
 b.lastChild.textContent=seconds>0?seconds:''
 b.classList.toggle('empty',!!p.down||!!p.out||spells[i].cost>p.mp||p.match!=null&&i>=4)
 }
 fallen.hidden=!p.down
 if(p.down)revival.textContent='Aguarde ressurreição · '+Math.max(0,Math.ceil((p.down-state.now)/1000))+' s'
}
function selectFriend(u,v){
 const a=allies().find(a=>{
 const [x,y]=project(a.x,a.y)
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
 castZone(x,y,radius*Math.min(1,Math.max(.01,1-(at-t)/1900)),'#ffb149',.12)
 const [u,v]=project(x,y);title(u,v+6,'⚠ '+Math.max(0,(at-t)/1000).toFixed(1),'#fff1ac')
 }
 if(m.impact&&t-m.impact.at<400)castZone(m.impact.x,m.impact.y,m.impact.radius,'#ff8344',.48)
 }
 for(const a of state.players){
 if(!a.rite||t-a.rite.t>700)continue
 const s=rules.rites(a)[a.rite.i]
 let f=(t-a.rite.t)/700
 if(s.radius)castZone(a.rite.x,a.rite.y,s.radius*Math.min(1,.1+1.4*f),s.color,.23*(1-f))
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
 glow(tx,ty,22,'#51fac3ab')
 for(let j=0;j<6;j++)box(tx-7+j*3,ty,3,10+Math.round(Math.sin(t/90+j)*3),'#17665c')
 oval(tx,ty-4,8,7,'#132837');oval(tx,ty-5,6,5,'#a6ffe0')
 for(const i of [-4,1])box(tx+i,ty-6,3,4,'#173346')
 if(t-a.summon.hit<330){
 const [u,v]=project(a.summon.tx,a.summon.ty)
 c.beginPath();c.moveTo(tx,ty);c.lineTo(u,v-10);c.strokeStyle='#83fdda';c.lineWidth=2;c.stroke()
 }
 }
 return false
}
