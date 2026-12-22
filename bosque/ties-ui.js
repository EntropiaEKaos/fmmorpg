// Laços na tela: altar, arcos da corrida, garupa, gestos, elo do casal, avisos e o painel Laços.
let tieTab=0,tieBox=null,tieButton=null,tieSig='',tiePanelSig='',tieToast=0,photoAt=0
const postDraft={id:'',text:'',good:'',n:1}
const tieHero=id=>id&&state.players.find(a=>a.id===id)
// Quem está na garupa anda com a câmera de quem leva.
const tieLead=a=>a.lift&&tieHero(a.lift)||a
const tieArch=(u,v,wide,high,paint)=>{for(let i=0;i<=26;i++){const a=Math.PI*i/26;paint(u-wide*Math.cos(a),v-high-wide*.8*Math.sin(a),i)}}
function tieObjects(t){
 if(p.room||p.match||state.war)return []
 const T=rules.ties,A=T.altar,list=[],still=calmMotion.matches
 if(Math.abs(A.x-p.x)<900&&Math.abs(A.y-p.y)<820)list.push({x:A.x,y:A.y-26,wide:90,service:true,paint(u,v){
  const on=state.tie?.altar;oval(u,v+9,71,22,'#08101f55');for(const [w,h,f] of [[65,19,'#8a8694'],[56,15,'#b8b4c0'],[45,11,'#d8d4dc']])oval(u,v+9-(65-w)*.4,w,h,f)
  for(const q of [-43,37]){for(let j=0;j<61;j++)box(u+q,v-j,7,1,j%11?'#e8e0e4':'#b8a8b4');box(u+q-3,v-3,13,5,'#c8bcc8')}
  tieArch(u,v,40,60,(x,y,i)=>{oval(x,y,8,7,i%2?'#d86a9c':'#f09ac0');oval(x-2,y-3,4,3,i%3?'#ffd0e4':'#ffffff')});for(const q of [-43,43])for(let j=0;j<5;j++)oval(u+q+(j%2?5:-5),v-13-j*10,5,4,j%2?'#ffb8d4':'#e07aa8')
  box(u-13,v-17,27,17,'#f4eef2');box(u-16,v-20,33,5,'#ffffff');box(u-13,v-6,27,2,'#d8c8d4');for(const q of [-7,4])oval(u+q,v-23,4,3,'#ffd86a');glow(u,v-57,on?112+9*Math.sin(t/220):64,on?'#ffd0e8aa':'#ffc0dc44')
  for(let i=0;i<(on?26:9);i++){const k=still?i/26:(t/(on?2600:5200)+i*.137)%1,x=u-70+(i*53%141)+13*Math.sin(k*7+i);c.globalAlpha=Math.sin(k*3.14);box(x,v-118+k*121,4,3,i%2?'#ffb0d0':'#fff0f8')}c.globalAlpha=1
  title(u,v-121,A.name,'#ffd0e4')}})
 const R=rules.turf,i=R.at(t),run=state.tie?.run,k=R.track(run?.i??i),gates=k.gates,next=run?run.next%gates.length:0
 gates.forEach(([x,y],n)=>{if(Math.abs(x-p.x)>950||Math.abs(y-p.y)>860)return;const start=!n,here=run&&n===next,passed=run&&run.next>n
  list.push({x,y,floor:true,service:true,paint(u,v){c.strokeStyle=here?'#ffe07a':'#ffffff44';c.lineWidth=here?3:1;c.beginPath();c.ellipse(u,v,R.sweet,R.sweet*.62,0,0,7);c.stroke();if(here){c.globalAlpha=.35;c.beginPath();c.ellipse(u,v,R.gate,R.gate*.62,0,0,7);c.stroke();c.globalAlpha=1}if(start)for(let a=0;a<14;a++)for(let b=0;b<3;b++)box(u-49+a*7,v-9+b*7,7,7,(a+b)%2?'#f4eee0':'#2a2430')}})
  list.push({x,y:y-4,wide:60,service:true,paint(u,v){const s=rules.seasons.list[run?.i??i],hue=here?'#ffd040':start?'#e84a5a':s.color;for(const q of [-47,43]){oval(u+q+2,v,9,4,'#08101f66');for(let j=0;j<57;j++)box(u+q,v-j,5,1,j%12<6?'#f4eee0':hue)}
   const h=start?17:9;for(let a=0;a<19;a++){const y=v-57-h*Math.sin(Math.PI*(a+.5)/19)*.6,w=still?0:Math.sin(t/260+a*.5)*1.4;box(u-47+a*5,y-h+w,5,h,start?(a%2?'#f4eee0':hue):a%3?hue:'#fff6dc')}
   if(here){glow(u,v-34,68+7*Math.sin(t/140),'#ffd04066');for(let j=0;j<3;j++){const z=(t/420+j/3)%1;c.globalAlpha=1-z;box(u-5,v-100-z*17,11,4,'#ffe89a');box(u-2,v-96-z*17,5,4,'#ffe89a')}c.globalAlpha=1}
   if(start)title(u,v-91,(!run&&R.near(p,i)?'[P] ':'')+k.name,'#ffe9a0')}})
 })
 return list
}
const tieNear=()=>!p.room&&!state.war&&(R=>!state.tie?.run&&R.near(p,R.at(state.now)))(rules.turf)
function tieUse(){if(tieNear()){send('turfJoin');return true}if(!p.room&&Math.hypot(p.x-rules.ties.altar.x,p.y-rules.ties.altar.y)<rules.ties.altar.range){tieTab=1;panel(30);return true}return false}
function pickTie(u,v){
 if(p.room||p.match||state.war||state.tie?.run)return false
 const A=rules.ties.altar,g=rules.turf.track(rules.turf.at(state.now)).gates[0]
 for(const [x,y] of [[A.x,A.y],g]){const [a,b]=project(x,y);if(Math.abs(u-a)>48||v-b>14||b-v>92)continue;if(Math.hypot(p.x-x,p.y-y)<=100)tieUse();else{Object.assign(cmd,{x,y:y+45,auto:null});pointerMark={x,y:y+45,time:state.now};tell('Ao chegar, pressione P ou toque de novo.')}return true}
 return false
}
function tieMini(ctx,w,h,x,y,z){
 if(p.room)return;const put=(a,b,s,f)=>{ctx.fillStyle=f;ctx.font='bold 13px Arial';ctx.fillText(s,w/2+(a-x)/z-6,h/2+(b-y)/z+4)},A=rules.ties.altar,R=rules.turf,run=state.tie?.run,g=R.track(run?.i??R.at(state.now)).gates;put(A.x,A.y,'♥','#ff9ac8');put(...g[run?run.next%g.length:0],'⚑','#ffd86a')
}
// ---- Garupa: quem é levado aparece atrás de quem leva, já na altura da sela.
function drawPillion(a,x,y,t){
 const g=state.players.find(q=>q.lift===a.id);if(!g)return
 const dir=Math.cos(a.facing||0)<0?-1:1;sprite({...g,facing:a.facing},x-dir*13,y-1,1.6,true);tieTitle(g,x-dir*13,y-63)
}
const tieTitle=(a,x,y)=>title(x,y,tieMark(a)+a.name,a===p?'#fff5c7':'#75eaff')
const tieMark=a=>(a.knot?'♥ ':'')+(a.vow?rules.ties.oath.icons[a.vow.s]+' ':'')
// ---- Gestos.
function gestureNote(x,y,k,kind,i){
 c.globalAlpha=Math.sin(Math.PI*k);const u=x+(i%2?1:-1)*(9+i*4)+4*Math.sin(k*6+i),v=y-46-k*25
 if(kind==='musica'){box(u,v,2,9,'#fff0b0');box(u+2,v,5,2,'#fff0b0');oval(u-1,v+9,3,2,'#ffd86a')}
 else if(kind==='palma'){box(u-3,v,6,2,'#fff6dc');box(u-1,v-2,2,6,'#fff6dc')}
 else if(kind==='riso'){box(u-4,v,3,2,'#ffe07a');box(u+2,v,3,2,'#ffe07a');box(u-3,v+4,7,2,'#ffe07a')}
 else if(kind==='gota'){oval(x+(i%2?5:-5),y-27+k*21,2,3,'#7ad0ff')}
 else for(let n=0;n<5;n++)box(u+9*Math.cos(n*1.257+k),v+7*Math.sin(n*1.257+k),3,3,['#ff7a9a','#ffd86a','#8ae0ff'][n%3])
 c.globalAlpha=1
}
function drawGesture(a,x,y,t){
 const e=a.emote,q=e&&rules.gestures.get(e.k);if(!q)return false
 const age=Math.max(0,t-e.at),still=calmMotion.matches,beat=still?0:t/190;let u=x,v=y,facing=a.facing||0,tilt=0,seated=false,kind=null
 if(q.key==='sentar'){seated=true;v=y+8}
 if(q.key==='dancar'){u+=Math.round(5*Math.sin(beat));v-=Math.abs(Math.round(6*Math.sin(beat*2)));facing=Math.floor(beat/3.14)%2?0:Math.PI;tilt=.09*Math.sin(beat);kind='musica'}
 if(q.key==='valsa'){const o=tieHero(a.knot?.w);if(o?.emote?.k==='valsa'){const [m,n]=project((a.x+o.x)/2,(a.y+o.y)/2),w=(still?0:t/620)+(a.id>o.id?Math.PI:0);u=m+14*Math.cos(w);v=n+6*Math.sin(w);facing=Math.cos(w)>0?Math.PI:0;v-=Math.abs(2*Math.sin(t/310))}kind='musica'}
 if(q.key==='reverencia')tilt=.62*Math.sin(Math.PI*Math.min(1,age/q.ms))
 if(q.key==='acenar'||q.key==='aplaudir'){v-=Math.abs(Math.round(2*Math.sin(t/100)));kind=q.key==='aplaudir'?'palma':null}
 if(q.key==='rir'){v-=Math.abs(Math.round(3*Math.sin(t/70)));kind='riso'}
 if(q.key==='chorar'){tilt=.16;kind='gota'}
 if(q.key==='festejar'){v-=Math.abs(Math.round(17*Math.sin(age/210)));kind='festa'}
 oval(u,y+(v>y?v-y:0),17,6,'#101b2999');const face=Math.cos(facing)<0?-1:1;c.save();c.translate(u,v);c.rotate(tilt*(q.key==='reverencia'||q.key==='chorar'?face:1));sprite({...a,facing},0,0,1.6,seated)
 // Braço erguido.
 if(q.key==='acenar'||q.key==='festejar'){const w=q.key==='acenar'?.5*Math.sin(t/90):.2,skin=rules.skin[a.skin];for(const s of q.key==='acenar'?[1]:[-1,1]){c.save();c.translate(s*8,-22);c.rotate(s*(.5+w));box(-2,-13,4,13,rules.colors[a.color]);box(-2,-17,4,5,skin);c.restore()}}
 c.restore();if(kind)for(let i=0;i<4;i++)gestureNote(u,v,still?.5:(t/1500+i/4)%1,kind,i);return true
}
// Pétalas, elo de luz e coroa do casal, só quando os dois estão perto.
function drawKnot(a,x,y,t){
 const o=a.knot?.s>0&&!a.down&&tieHero(a.knot.w);if(!o||o.down||Math.hypot(o.x-a.x,o.y-a.y)>140)return
 const s=a.knot.s,still=calmMotion.matches;for(let i=0;i<6;i++){const k=still?i/6:(t/2400+i/6)%1,w=i*1.05+k*5;c.globalAlpha=Math.sin(k*3.14)*.9;box(x+23*Math.cos(w),y-9-39*k+6*Math.sin(w),3,3,i%2?'#ffb0d0':'#fff0f6')}c.globalAlpha=1
 if(s>2&&a.id<o.id&&!a.lift&&!o.lift&&!a.aloft&&!o.aloft){const [m,n]=project(o.x,o.y);for(let i=1;i<14;i++){const k=i/14,u=x+(m-x)*k,v=y-20+(n-y)*k+9*Math.sin(k*3.14);glow(u,v,6+2*Math.sin(t/200+i),'#ffd86aaa');box(u,v,2,2,'#fff6c8')}}
 if(s>3)for(let i=0;i<5;i++){const w=i*1.257+(still?0:t/1500),u=x+12*Math.cos(w),v=y-41+4*Math.sin(w);glow(u,v,7,'#fff0a0aa');box(u-1,v,3,1,'#ffffff');box(u,v-1,1,3,'#ffffff')}
}
// ---- Foto: o quadro atual, com moldura e nomes.
function takePhoto(){
 closePanel();const at=Date.now()+3200;photoAt=at;const count=()=>{const n=Math.ceil((at-Date.now())/1000);if(n>0){tell('Foto em '+n+'…');setTimeout(count,1000);return}
  const w=world.width,h=world.height,v=document.createElement('canvas');v.width=w+36;v.height=h+82;const g=v.getContext('2d');g.fillStyle='#f4ead2';g.fillRect(0,0,v.width,v.height);g.fillStyle='#8a6a3a';g.fillRect(12,12,w+12,h+12);g.drawImage(world,18,18)
  const near=state.players.filter(a=>Math.hypot(a.x-p.x,a.y-p.y)<230).map(a=>a.name),place=p.room?document.querySelector('header h2').textContent:rules.province(p.x,p.y)?.name||'Bosque';g.fillStyle='#4a3420';g.textAlign='center';g.font='bold 21px Georgia';g.fillText(near.slice(0,8).join(', ')+(near.length>8?' e mais '+(near.length-8):''),v.width/2,h+50,w);g.font='italic 14px Georgia';g.fillText(place+' · '+new Date().toLocaleDateString('pt-BR'),v.width/2,h+70,w)
  v.toBlob(b=>{const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='valdora-foto.png';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),9000)});tell('Foto guardada nos seus arquivos.')}
 count()
}
// ---- Avisos: convites, contagem, corrida e cerimônia.
const tieAskText={par:' quer se casar com você.',irmao:' propõe um juramento de irmandade.',carona:' propõe uma carona.'}
function tieHud(){
 const v=state.tie||{},R=rules.turf,t=state.now,a=v.asks?.[0],run=v.run,sig=JSON.stringify([a,run&&[run.next,run.place,Math.floor(t/100),run.boost>t],v.heat&&Math.ceil((v.heat.at-t)/1000),v.altar&&Math.ceil((v.altar.end-t)/1000),v.altar?.guests]);if(sig===tieSig)return
 tieSig=sig;tieBox.hidden=!a&&!run&&!v.heat&&!v.altar
 const line=(tag,text)=>node(tieBox,tag,text)
 if(a){if(tieBox.dataset.ask===a.id+a.kind&&!run)return;tieBox.dataset.ask=a.id+a.kind}else delete tieBox.dataset.ask
 tieBox.replaceChildren();if(tieBox.hidden)return
 if(a){line('b',a.name+tieAskText[a.kind]);const d=node(tieBox,'div',null,'palActions');for(const [s,op] of [['Aceitar','tieYes'],['Recusar','tieNo']]){const b=node(d,'button',s);b.type='button';b.onclick=()=>send(op,{id:a.id,kind:a.kind})}return}
 if(run){const n=R.track(run.i).gates.length,go=t>=run.at;line('b',go?R.clock(t-run.at):'Largada em '+Math.ceil((run.at-t)/1000));line('span',go?'Volta '+Math.min(R.laps,Math.floor((run.next-1)/n)+1)+'/'+R.laps+' · arco '+((run.next-1)%n+1)+'/'+n+(run.place?' · '+run.place+'º de '+run.of:'')+(run.boost>t?' · GALOPE!':''):'Passe pelo meio dos arcos para galopar.');return}
 if(v.altar){line('b','♥ '+v.altar.names.join(' e '));const m=node(tieBox,'progress');m.max=rules.ties.wedding.ms;m.value=t-v.altar.at;m.setAttribute('aria-label','Cerimônia');line('span','Convidados: '+v.altar.guests);return}
 line('b','Largada em '+Math.ceil((v.heat.at-t)/1000)+' s');line('span',v.heat.n+(v.heat.n>1?' corredores':' corredor')+' na linha. Monte e aperte P.')
}
function syncTies(old,request){
 if(!tieBox){tieBox=node(document.body,'div');tieBox.id='tieBox';tieBox.setAttribute('role','status');tieBox.hidden=true;tieButton=node(document.getElementById('track'),'button','♥ Laços');tieButton.type='button';tieButton.id='tieButton';tieButton.onclick=()=>panel(30)}
 const n=p.tieNote;if(n&&n.at!==tieToast){if(old&&state.now-n.at<8000)tell(n.text);tieToast=n.at}
 const mail=state.tie?.mail||0,text='♥ Laços'+(mail?' · ✉ '+mail:'');if(tieButton.textContent!==text)tieButton.textContent=text;tieButton.classList.toggle('alert',mail>0);tieHud()
 if(request.action?.op==='postSend'&&state.note==='Carta enviada.')Object.assign(postDraft,{text:'',good:'',n:1})
 if(current!==30||!old)return
 const sig=JSON.stringify([state.ties,p.medals,p.turfGot,!!p.lift,p.emote?.k]);if(sig===tiePanelSig&&!request.action)return
 if(!request.action&&popup.contains(document.activeElement)&&['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return
 const top=popup.scrollTop;tiesPanel();popup.scrollTop=top
}
// ---- Painel Laços.
function tiesPanel(){
 const T=rules.ties,R=rules.turf,M=rules.post,v=state.ties||{},t=state.now;tiePanelSig=JSON.stringify([state.ties,p.medals,p.turfGot,!!p.lift,p.emote?.k])
 current=30;popup.hidden=false;popup.dataset.view=30;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=closePanel;close.setAttribute('aria-label','Fechar');node(popup,'b','Laços');node(popup,'hr')
 const add=(tag,text,cls)=>node(popup,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b},row=(title,text)=>{const r=add('div',null,'row'),d=node(r,'div',title);if(text)node(d,'small',text);return node(r,'div')},bar=(max,value,label)=>{const m=add('progress');m.max=max;m.value=value;m.style.width='100%';m.setAttribute('aria-label',label)}
 const tabs=add('div',null,'palActions');['Correio','Casamento','Irmandade','Corrida','Gestos'].forEach((s,i)=>{const b=button(tabs,s,()=>{tieTab=i;tiesPanel()});if(i===tieTab)b.className='on'})
 const friends=v.friends||[],go=(x,y)=>()=>{closePanel();Object.assign(cmd,{x,y,auto:null});pointerMark={x,y,time:state.now}},path=(x,y)=>{if(!p.room)button(add('div',null,'palActions'),'Caminhar até lá · '+x+', '+y,go(x,y));else add('p','Terras do Sul, '+x+', '+y+'.')}
 if(tieTab===0){
  add('h3','Escrever','story-title');if(!friends.length)add('p','Cartas são para amigos. Adicione alguém no painel Amigos, junto do chat.');else{
   const f=add('div',null,'postForm'),to=node(f,'select');to.setAttribute('aria-label','Para quem');node(to,'option','Para quem?').value='';for(const a of friends)node(to,'option',a.name).value=a.id;to.value=postDraft.id;to.onchange=()=>postDraft.id=to.value
   const x=node(f,'textarea');x.maxLength=M.text;x.rows=3;x.placeholder='Sua mensagem';x.setAttribute('aria-label','Mensagem');x.value=postDraft.text;x.oninput=()=>postDraft.text=x.value;x.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()}
   const g=node(f,'div',null,'palActions'),k=node(g,'select');k.setAttribute('aria-label','Presente');node(k,'option','Sem presente').value='';for(const [key,q] of Object.entries(M.goods))node(k,'option',q.name+' · você tem '+Math.floor(M.has(p,q))).value=key;k.value=postDraft.good;const n=node(g,'input');n.type='number';n.min=1;n.value=postDraft.n;n.setAttribute('aria-label','Quantidade');n.hidden=!postDraft.good;k.onchange=()=>{postDraft.good=k.value;n.hidden=!k.value;if(k.value)n.max=M.get(k.value).most};n.oninput=()=>postDraft.n=n.value
   button(g,'Enviar',()=>{send('postSend',{id:postDraft.id,text:postDraft.text,good:postDraft.good||undefined,n:Number(postDraft.n)})},false)}
  const q=[...(v.mail||[])].reverse();add('h3','Sua caixa · '+q.length+'/'+M.box,'story-title');if(!q.length)add('p','Nenhuma carta. Presente que ninguém retira em '+M.back/86400000+' dias volta para quem enviou.')
  for(const l of q){const r=add('div',null,'letter'+(l.read?'':' new'));node(r,'b',l.from.name);node(r,'small',new Date(l.at).toLocaleDateString('pt-BR'));if(l.text)node(r,'p',l.text);const a=node(r,'div',null,'palActions');if(l.gift)button(a,'Pegar '+l.gift.n+' '+M.get(l.gift.key).name.toLowerCase(),()=>send('postTake',{id:l.id}));else{if(!l.read)button(a,'Marcar como lida',()=>send('postRead',{id:l.id}));button(a,'Apagar',()=>send('postDrop',{id:l.id}))}if(friends.some(f=>f.id===l.from.id))button(a,'Responder',()=>{postDraft.id=l.from.id;tiesPanel();popup.scrollTop=0;popup.querySelector('textarea').focus()})}
 }
 if(tieTab===1){
  const q=v.pair;if(q){const s=T.stage(q.done),next=T.steps[s+1],duty=T.duties[T.dutyAt(t)];add('h3','♥ '+q.name+' · '+T.names[s],'story-title');add('p',(q.online?'Online agora. ':'Offline. ')+'Casados desde '+new Date(q.at).toLocaleDateString('pt-BR')+'. Tarefas cumpridas: '+q.done+(next?' de '+next+' para '+T.names[s+1]:'')+'.')
   add('h3','Hoje: '+duty.name,'story-title');add('p',q.paid?'Feita! Amanhã há outra.':duty.text+' '+q.n+'/'+duty.need+'.');bar(duty.need,q.n,'Tarefa do casal');add('p','Vale '+T.prize.gold+' de ouro e '+T.prize.xp*p.level+' XP para cada um. São sete tarefas, uma por dia da semana.')
   add('h3','Bodas','story-title');T.names.forEach((n,i)=>row((i<=s?'✓ ':'◇ ')+n,T.steps[i]+' tarefas · '+T.gifts[i]));const a=add('div',null,'palActions'),b=button(a,'Terminar o casamento',()=>{if(b.dataset.sure){send('pairEnd');return}b.dataset.sure=1;b.textContent='Terminar mesmo? As bodas se perdem'})
  }else{add('h3','Casamento','story-title');add('p','Vá com um amigo ao '+T.altar.name+', no Jardim das Cerejeiras. Os dois precisam do nível '+T.level+'. Quem pede paga '+T.wedding.gold+' de ouro pelas alianças. A cerimônia dura '+T.wedding.ms/1000+' segundos, e quem assistir ganha uma lembrança.');add('p','Depois há uma tarefa a dois por dia. As recompensas do tempo juntos são só de aparência.');path(T.altar.x,T.altar.y+45)
   if(v.rest)add('p','Você pode casar de novo em '+Math.ceil((v.rest-t)/3600000)+' h.');const near=friends.filter(a=>a.near&&a.free);if(!near.length)add('p','Nenhum amigo solteiro por perto agora.');for(const a of near)button(row(a.name,'Por perto'),'Pedir em casamento',()=>send('tieAsk',{id:a.id,kind:'par'}))}
 }
 if(tieTab===2){
  const q=v.oath,O=T.oath;add('h3','Irmandade','story-title');if(q){const s=O.stage(q.deeds);add('p',O.icons[s]+' '+q.name+' · '+q.deeds+' vitórias juntas'+(O.marks[s+1]?' de '+O.marks[s+1]+' para a próxima marca '+O.icons[s+1]:'')+'.');for(const w of q.who)row(w.name,w.online?'● Online':'○ Offline');if(q.lead){const f=add('div',null,'palActions'),i=node(f,'input');i.maxLength=22;i.placeholder='Novo nome';i.setAttribute('aria-label','Novo nome da irmandade');button(f,'Mudar nome',()=>send('oathName',{name:i.value}))}const a=add('div',null,'palActions'),b=button(a,'Deixar a irmandade',()=>{if(b.dataset.sure)send('oathEnd');else{b.dataset.sure=1;b.textContent='Deixar mesmo?'}})}
  else add('p','Um juramento entre 2 a '+O.most+' amigos. Cada vitória com um irmão por perto conta, e a marca ao lado do nome cresce.')
  if(!q||q.who.length<O.most){const near=friends.filter(a=>a.near&&a.loose);if(!near.length)add('p','Chame um amigo sem juramento para perto.');for(const a of near)button(row(a.name,'Por perto'),'Propor juramento',()=>send('tieAsk',{id:a.id,kind:'irmao'}))}
  add('h3','Carona','story-title');if(p.lift)button(add('div',null,'palActions'),'Descer',()=>send('liftOff'));else{add('p','Um de vocês montado, no chão e fora do PvP. Quem vai na garupa desce ao andar ou lutar.');if(!(v.ride||[]).length)add('p','Nenhum amigo ou companheiro de grupo ao lado.');for(const a of v.ride||[])button(row(a.name),rules.lift.drives(p)?'Oferecer carona':'Pedir carona',()=>send('tieAsk',{id:a.id,kind:'carona'}));if(state.players.some(a=>a.lift===p.id))button(add('div',null,'palActions'),'Terminar a carona',()=>send('liftOff'))}
 }
 if(tieTab===3){
  const q=v.turf;if(!q)return;const k=R.track(q.i),z=rules.provinces[k.place],m=R.medals(p);add('h3','⚑ '+k.name,'story-title');add('p','A pista desta semana fica em '+z.name+'. São '+R.laps+' voltas montadas, no chão, com 12 arcos. Quem passa pelo meio do arco galopa por um instante. Todas as montarias correm igual.');path(...k.gates[0]);add('p','Na linha, aperte P. A largada sai em '+R.wait/1000+' s e junta até '+R.most+' corredores. Sozinho vale tempo; contra rivais, quem vence ganha 1 medalha, até 5 por semana.')
  add('p','Recorde da pista: '+(q.record?q.record.name+', '+R.clock(q.record.ms):'ainda vago')+'. Seu tempo na semana: '+(q.mine?R.clock(q.mine):'nenhum')+'.');const o=add('ol',null,'towerRank');for(const r of q.board)node(o,'li',r.name+' · '+R.clock(r.ms),r.name===p.name?'me':'');if(!q.board.length)add('p','Ninguém correu nesta semana.');add('p','No fim da semana, os três primeiros ganham '+R.podium.join(', ').replace(/, (\d+)$/,' e $1')+' medalhas.')
  add('h3','Medalhas · '+m,'story-title');for(const s of R.shop){const got=R.got(p).includes(s.id);button(row(s.name,s.price+' medalhas'),got?'Seu':'Trocar',()=>send('turfBuy',{id:s.id}),got||m<s.price)}
 }
 if(tieTab===4){
  add('p','A tecla ] abre esta aba. Sentar e dançar continuam até você andar. Quem dança perto dança no mesmo passo.');const g=add('div',null,'palActions'),s=v.pair?T.stage(v.pair.done):-1;for(const q of rules.gestures.list){const shut=q.love!=null&&s<q.love,b=button(g,q.name+(shut?' · '+T.names[q.love]:''),()=>send('gesture',{id:q.key}),shut);if(p.emote?.k===q.key)b.className='on'}
  add('h3','Foto do grupo','story-title');add('p','Junte todos, escolha os gestos e tire. A imagem vai para os seus arquivos, com os nomes de quem está perto.');button(add('div',null,'palActions'),'Tirar em 3 segundos',takePhoto)
 }
}
