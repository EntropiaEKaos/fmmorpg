// Força interior e espírito guardião na tela: medidor de centelhas, botões, espírito que orbita, efeitos e aba Espírito.
let innerButton=null,spiritButton=null,spiritToast=0,innerSeen=0
// O espírito: um lume que ganha corpo, asas e coroa conforme cresce.
function paintSpirit(k,s,x,y,t,size=1){
 const q=rules.spirits.get(k);if(!q)return
 const b=Math.sin(t/240),r=(5+s*1.6)*size;glow(x,y,r*(3+.3*b),q.color+'88')
 if(s>1)for(const d of [-1,1]){const w=Math.sin(t/120)*3;c.fillStyle=q.light+'cc';c.beginPath();c.moveTo(x+d*r*.6,y);c.quadraticCurveTo(x+d*r*2.1,y-r*1.9+w,x+d*r*2.5,y-r*.3+w);c.quadraticCurveTo(x+d*r*1.5,y+r*.5,x+d*r*.6,y+r*.4);c.fill()}
 for(let i=0;i<4+s;i++){const a=i/(4+s);oval(x+Math.sin(t/170+i)*2.2*size,y+r*(.6+a*1.5),Math.max(1,Math.round(r*(1-a)*.75)),Math.max(1,Math.round(r*(1-a)*.6)),i%2?q.color:q.light)}
 oval(x,y,Math.round(r)+1,Math.round(r)+1,ink);oval(x,y,Math.round(r),Math.round(r),q.color);oval(x-r*.2,y-r*.25,Math.round(r*.6),Math.round(r*.55),q.light)
 if(s>0||size>1){const e=(t%3400)<130?1:Math.max(2,Math.round(r*.35));box(x-r*.5,y-1,2*size,e,ink);box(x+r*.2,y-1,2*size,e,ink)}
 if(k==='brasa')for(let i=0;i<3;i++)box(x-3*size+i*3*size,y-r-3-((t/70+i*5)%7),2*size,4*size,i%2?'#ffe08a':'#ff8a3a')
 if(k==='musgo')for(const d of [-1,1]){box(x+d*2*size,y-r-5*size,size,5*size,'#5a8a3a');oval(x+d*4*size,y-r-5*size,3*size,2*size,'#a8e06a')}
 if(k==='orvalho'){box(x-1,y-r-5*size,2*size,5*size,q.color);box(x,y-r-7*size,size,3*size,q.light)}
 if(k==='faisca')for(let i=0;i<2;i++){const a=t/90+i*3.1;box(x+Math.cos(a)*r*1.7,y+Math.sin(a)*r*1.3,3*size,2*size,'#ffffff')}
 if(k==='breu')for(const d of [-1,1]){c.fillStyle='#5a3a98';c.beginPath();c.moveTo(x+d*r*.3,y-r*.7);c.lineTo(x+d*r,y-r*1.9);c.lineTo(x+d*r*1.1,y-r*.3);c.fill()}
 if(k==='brisa'){c.strokeStyle='#ffffffcc';c.lineWidth=size;c.beginPath();c.arc(x,y,r*1.6,t/200,t/200+3.6);c.stroke()}
 if(s>2){for(let i=0;i<3;i++)box(x-4*size+i*4*size,y-r-8*size-(i===1?2:0),2*size,4*size,'#ffd86a');box(x-5*size,y-r-5*size,11*size,2*size,'#ffd86a')}
}
function drawInner(a,x,y,t){
 const g=a.lume;if(g&&!a.down){const w=t/1150+(a.x+a.y)*0,q=rules.spirits.get(g.k),f=a.spiritFx,k=f&&t-f.at<900?(t-f.at)/900:null;let u=x+27*Math.cos(w),v=y-33+8*Math.sin(w*1.7);if(k!=null&&q?.at==='alvo'){const [m,n]=project(f.x,f.y),z=Math.sin(Math.PI*Math.min(1,k*1.1));u+=(m-u)*z;v+=(n-18-v)*z}paintSpirit(g.k,g.s,u,v,t)
  if(k!=null&&q){const [m,n]=q.at==='alvo'?project(f.x,f.y):[x,y],r=(q.radius||48)*Math.min(1,k*1.6);c.save();c.globalAlpha=1-k;c.strokeStyle=q.color;c.lineWidth=5*(1-k)+1;c.beginPath();c.ellipse(m,n,r,r*.62,0,0,7);c.stroke();for(let i=0;i<8;i++)box(m+r*Math.cos(i*.785+k*2),n+r*.6*Math.sin(i*.785+k*2)-26*k,3,6,i%2?q.light:q.color);c.restore()}}
 const f=a.innerFx;if(!f||t<f.at)return
 const hue=rules.colors[a.job]||'#ffd86a',age=t-f.at
 if(f.n===1){if(age<f.ms&&!(a.at>f.at+60)){for(let i=0;i<3;i++){const w=t/130+i*2.094;glow(x+15*Math.cos(w),y-18+9*Math.sin(w),8,'#ffe9a0cc');box(x+15*Math.cos(w)-1,y-19+9*Math.sin(w),3,3,'#ffffff')}}return}
 if(age<900){
  // Explosão: clarão, anéis na cor da classe e colunas de luz.
  const q=rules.inner.bursts[a.job],k=age/900,[m,n]=q.at==='alvo'?project(f.x,f.y):[x,y],still=calmMotion.matches;c.save();if(!still&&k<.25){c.globalAlpha=.7*(1-k*4);glow(m,n-20,q.radius*1.5,'#ffffff')}
  for(let i=0;i<4;i++){const r=q.radius*Math.max(0,Math.min(1,k*1.9-i*.18));if(!r)continue;c.globalAlpha=(1-k)*.9;c.strokeStyle=i%2?'#ffffff':hue;c.lineWidth=8*(1-k)+1;c.beginPath();c.ellipse(m,n,r,r*.62,0,0,7);c.stroke()}
  for(let i=0;i<14;i++){const w=i*.449,r=q.radius*(.3+.6*k);c.globalAlpha=1-k;box(m+r*Math.cos(w),n+r*.62*Math.sin(w)-70*k,4,17*(1-k)+3,i%3?hue:'#fff6dc')}c.restore()
 }else if(age<f.ms){const q=rules.inner.bursts[a.job];if(q.waves){const k=age%q.every/q.every,[m,n]=q.at==='alvo'?project(f.x,f.y):[x,y];c.save();c.globalAlpha=1-k;c.strokeStyle=hue;c.lineWidth=5*(1-k)+1;c.beginPath();c.ellipse(m,n,q.radius*k,q.radius*k*.62,0,0,7);c.stroke();c.restore()}}
}
function syncInner(old,request){
 const I=rules.inner,G=rules.spirits,n=p.spiritNote;if(n&&n.at!==spiritToast){if(old&&state.now-n.at<8000)tell(n.text);spiritToast=n.at}
 if(!innerButton){
  innerButton=node(document.body,'button');innerButton.id='innerButton';innerButton.type='button';innerButton.onclick=()=>send('innerUse');for(let i=0;i<3;i++)node(innerButton,'i');node(innerButton,'b','=')
  spiritButton=node(document.body,'button');spiritButton.id='spiritButton';spiritButton.type='button';spiritButton.onclick=()=>G.active(p)?send('spiritUse'):journey(10);const v=node(spiritButton,'canvas');v.width=40;v.height=36;node(spiritButton,'span')
 }
 const has=I.on(p),force=I.now(p),sparks=I.sparks(p);innerButton.hidden=!has
 if(has){[...innerButton.children].slice(0,3).forEach((e,i)=>e.style.setProperty('--k',Math.max(0,Math.min(100,force-i*100))+'%'));innerButton.classList.toggle('full',sparks===3);const q=I.burst(p),label='Força interior '+force+' de '+I.FULL+' · '+(sparks===3?q.name+': '+q.text:sparks?'Centelha: '+I.strike.text:'Golpes certeiros enchem')+' · tecla =';if(innerButton.title!==label){innerButton.title=label;innerButton.setAttribute('aria-label',label)}if(sparks===3&&innerSeen<3&&old)tell('Três centelhas! '+q.name+' está pronta [=]');innerSeen=sparks}
 const q=G.active(p);spiritButton.hidden=!G.on(p);if(!spiritButton.hidden){const left=Math.max(0,Math.ceil(((p.spiritAt||0)-state.now)/1000)),s=q?G.stage(p,q.key):0,v=spiritButton.firstChild,span=spiritButton.lastChild,sig=(q?.key||'')+s;if(v.dataset.sig!==sig){v.dataset.sig=sig;const back=c;c=v.getContext('2d');c.clearRect(0,0,40,36);try{if(q)paintSpirit(q.key,s,20,17,0,1);else title(20,24,'?','#c8d4dc')}finally{c=back}}const text=left?String(left):'';if(span.textContent!==text)span.textContent=text;const label=q?q.name+' · '+q.skill+': '+q.text(G.force(p,q))+' · tecla [':'Escolher um espírito guardião';if(spiritButton.title!==label){spiritButton.title=label;spiritButton.setAttribute('aria-label',label)}}
 if(current===9&&journeyTab===10&&old&&(request.action||p.level!==old.level)){const top=popup.scrollTop;journey(10);popup.scrollTop=top}
}
function spiritPanel(area){
 const I=rules.inner,G=rules.spirits,add=(tag,text,cls)=>node(area,tag,text,cls),b=I.burst(p)
 add('h3','Força interior · '+I.now(p)+'/'+I.FULL,'story-title')
 if(!I.on(p))add('p','Desperta no nível '+I.level+'.');else{add('p','Golpes certeiros em monstros e dano sofrido enchem três centelhas. Depois de 9 s de calma, ela se apaga devagar. Tecla = ou o botão das centelhas.');add('p','Com 1 ou 2: '+I.strike.text);add('p','Com 3: '+b.name+'. '+b.text);add('p','Guarde para a explosão ou gaste logo: as duas escolhas valem parecido.')}
 add('h3','Espírito guardião','story-title');if(!G.on(p)){add('p','Os espíritos aparecem no nível '+G.level+'.');return}
 add('p','Um pequeno ser que voa ao seu lado e empresta uma habilidade de fora da sua classe. Tecla [ , recarga de '+G.cooldown/1000+' s. Ele cresce com as suas vitórias. Nada disto vale contra outros heróis.')
 const grid=add('div',null,'wingGrid'),use=G.active(p);for(const q of G.list){const open=G.open(p,q),on=use===q,s=G.stage(p,q.key),xp=G.xp(p,q.key),next=G.steps[s+1],r=node(grid,'div',null,'wingCard'+(on?' on':'')+(open?'':' shut')),v=node(r,'canvas');v.width=96;v.height=76;v.setAttribute('aria-hidden','true');const back=c;c=v.getContext('2d');c.imageSmoothingEnabled=false;try{paintSpirit(q.key,s,48,38,400,2)}finally{c=back}
  node(r,'b',q.name);node(r,'small',G.names[s]+(next?' · '+xp+'/'+next:' · completo'));node(r,'small',q.skill+': '+q.text(G.force(p,q)));node(r,'small',q.for)
  if(open){const a=node(r,'button',on?'Ao seu lado':'Chamar');a.type='button';a.disabled=on;a.onclick=()=>send('spiritPick',{id:q.key})}else node(r,'small',q.how+' ('+q.need(p).join('/')+')','need')}
}
