// Mundo que reage na tela: estado da região, ataque à vila e sinais no ar.
let natureHud=null,natureSignature='',natureToast=0
const natureOf=key=>rules.nature.stages[state.nature?.seen?.[key]??2]
function syncNature(old){
 const v=state.nature;if(!v)return
 if(!natureHud){natureHud=node(document.body,'div');natureHud.id='natureHud';natureHud.setAttribute('role','status');natureHud.hidden=true}
 const here=v.key&&rules.nature.stages[v.stage],head=document.querySelector('header div')
 if(here&&v.stage!==2&&!p.match)head.textContent+=' · FAUNA '+here.name.toUpperCase()
 const a=v.raid,left=a&&Math.max(0,Math.ceil((a.end-state.now)/1000)),sig=a?[a.food,a.left,left].join():''
 if(sig!==natureSignature){
  natureSignature=sig;natureHud.replaceChildren();natureHud.hidden=!a
  if(a){const z=rules.nature.at(p)?.zone;node(natureHud,'b','⚔ Defenda '+(z?.village?.name||'a vila'));node(natureHud,'span',a.left+' / '+a.size+' predadores · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'));const m=node(natureHud,'progress');m.max=rules.nature.raid.food;m.value=a.food;m.className='boss';m.setAttribute('aria-label','Estoques da vila');node(natureHud,'span','Estoques da vila')}
 }
 const n=p.natureNote;if(n&&n.at!==natureToast){if(old&&state.now-n.at<8000)tell(n.text);natureToast=n.at}
}
// Topo da aba Fauna viva.
function naturePages(root){
 const v=state.nature,at=v?.key&&rules.nature.at(p);if(!at)return
 const s=rules.nature.stages[v.stage],box=node(root,'div',null,'natureCard');box.style.setProperty('--tone',s.color)
 node(box,'b',at.zone.name+' · fauna '+s.name);const m=node(box,'progress');m.max=100;m.value=v.n;m.setAttribute('aria-label','População');node(box,'small',s.text)
 node(box,'small','Abater presas diminui a população; abater predadores ajuda. Domar não muda nada.')
}
const natureText=key=>'Fauna '+natureOf(key).name
// Borboletas onde há fartura; urubus onde acabou.
function natureSky(w,h,t){
 const s=state.nature?.key?state.nature.stage:2;if(s===2||s===1||p.match)return
 const still=calmMotion.matches
 c.save()
 if(s===3)for(let i=0;i<9;i++){
  const k=still?i:t/2600+i*2.3,x=(i*197+Math.sin(k)*70+k*9)%(w+40)-20,y=h*.2+(i*83)%(h*.55)+Math.sin(k*1.7)*26,f=still?3:1+Math.abs(Math.sin(t/90+i))*3,q=['#ffd27a','#ff9ac8','#9ae0ff'][i%3]
  box(Math.round(x-f),Math.round(y),f,3,q);box(Math.round(x+1),Math.round(y),f,3,q);box(Math.round(x),Math.round(y),1,4,'#2a1a2a')
 }else for(let i=0;i<4;i++){
  const a=still?i*1.6:t/3400+i*1.6,x=w/2+Math.cos(a)*(150+i*34),y=h*.24+Math.sin(a)*(38+i*7),f=still?0:Math.round(Math.sin(t/160+i)*3)
  c.fillStyle='#14101ccc';c.beginPath();c.moveTo(x-15,y-4-f);c.lineTo(x-4,y);c.lineTo(x,y-2);c.lineTo(x+4,y);c.lineTo(x+15,y-4-f);c.lineTo(x+4,y+4);c.lineTo(x-4,y+4);c.fill()
 }
 c.restore()
}
