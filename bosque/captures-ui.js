// Golpes de chefe e Caminhar Junto na tela: aba da Jornada, botão, essência no ar e efeitos.
let strikeButton=null,strikeToast=0
const essenceOpen=()=>p.essence&&p.essence.until>state.now&&!p.match
function strikesPanel(area){
 const C=rules.captures,add=(tag,text,cls)=>node(area,tag,text,cls),got=C.taken(p)
 add('p','Vença um colosso ou chefe de reino e capture a essência enquanto ela está no ar. Custa '+C.cost+' essências da bolsa. Um golpe por vez, tecla barra (/), recarga de '+C.cooldown/1000+' s. Não vale contra outros heróis.')
 add('p','Essências capturadas: '+got.length+' de '+C.list.reduce((n,q)=>n+C.bosses(q.key).length,0)+'. Capturar o mesmo golpe de chefes diferentes sobe o grau até '+C.top+', com +15% de efeito por grau.')
 for(const q of C.list){
  const n=C.rank(p,q.key),on=C.equipped(p)===q,r=add('div',null,'row'),d=node(r,'div',q.icon+' '+q.name+(n?' · grau '+n:''));d.style.color=n?q.color:'';node(d,'small',q.text)
  const all=C.bosses(q.key),left=all.filter(b=>!got.includes(b.boss));if(n<C.top){const more=node(d,'details');node(more,'summary','Quem ensina ('+(all.length-left.length)+'/'+all.length+')');node(more,'small',all.map(b=>(got.includes(b.boss)?'✓ ':'')+b.name).join(' · '))}
  const b=node(node(r,'div'),'button',on?'Em uso':n?'Usar':'Falta');b.type='button';b.disabled=on||!n;b.onclick=()=>send('strikePick',{id:q.key})
 }
}
function walkBlock(root){
 const W=rules.together;node(root,'hr');node(root,'strong','CAMINHAR JUNTO');node(root,'p','Quando alguém do grupo por perto está '+W.gap+' níveis ou mais abaixo, sua força e sua resistência ficam parecidas com as dele. Os abates rendem mais XP para os dois.')
 const b=node(root,'button',p.walk?'✓ Ligado · desligar':'Ligar');b.type='button';b.onclick=()=>send('walkTogether');if(p.walking!=null)node(root,'p','Agora você luta como alguém do nível '+p.walking+'.')
}
function syncStrikes(old,request){
 const C=rules.captures,q=C.equipped(p),e=essenceOpen()?p.essence:null
 const n=p.strikeNote;if(n&&n.at!==strikeToast){if(old&&state.now-n.at<8000)tell(n.text);strikeToast=n.at}
 if(!strikeButton){strikeButton=node(document.body,'button');strikeButton.id='strikeButton';strikeButton.type='button';strikeButton.onclick=()=>send(essenceOpen()?'strikeTake':'strikeUse')}
 strikeButton.hidden=!q&&!e;strikeButton.classList.toggle('capture',!!e)
 if(e||q){
  const g=e?C.get(e.key):q,left=e?0:Math.max(0,Math.ceil(((p.strikeAt||0)-state.now)/1000)),text=e?'✦ Capturar '+g.name+' · '+Math.ceil((e.until-state.now)/1000)+' s [/]':left?String(left):g.icon
  if(strikeButton.textContent!==text)strikeButton.textContent=text
  strikeButton.style.color=left?'#8fa3b0':g.color;strikeButton.style.borderColor=g.color;const label=e?'Capturar '+g.name:g.name+(left?' · '+left+' s':'')+' · tecla barra';strikeButton.setAttribute('aria-label',label);strikeButton.title=label
 }
 if(p.walking!=null)document.querySelector('header div').textContent+=' · NÍVEL AJUSTADO '+p.walking
 if(current===9&&journeyTab===7&&old&&request.action){const top=popup.scrollTop;journey(7);popup.scrollTop=top}
}
function drawStrike(a,x,y,t){
 if(a===p&&essenceOpen()){const q=rules.captures.get(a.essence.key),k=t/500;for(let i=0;i<5;i++)glow(x+34*Math.cos(k+i*1.257),y-28+13*Math.sin(k+i*1.257),9+2*Math.sin(k*3+i),q.color+'cc');glow(x,y-62,20+4*Math.sin(k*2),q.color+'aa');title(x,y-58,'✦',q.color)}
 const f=a.strikeFx;if(!f||t-f.at>900||t<f.at)return
 const q=rules.captures.get(f.key);if(!q)return
 const k=(t-f.at)/900,[u,v]=q.at==='alvo'?project(f.x,f.y):[x,y],r=q.radius||42
 c.save();c.globalAlpha=1-k;c.strokeStyle=q.color;c.lineWidth=6*(1-k)+1
 for(let i=0;i<2;i++){const s=r*Math.min(1,k*1.8-i*.25);if(s>0){c.beginPath();c.ellipse(u,v,s,s*.62,0,0,7);c.stroke()}}
 for(let i=0;i<9;i++){const w=i*.698+k,s=r*(.35+.6*k);box(Math.round(u+s*Math.cos(w)),Math.round(v+s*.62*Math.sin(w)-46*k*(1-k)*4),4,7,i%2?q.color:'#fff6dc')}
 glow(u,v-14,r*.7*(1-k*.4),q.color+'77');c.restore();c.globalAlpha=1
}
