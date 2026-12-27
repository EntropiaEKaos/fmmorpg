// Pedras na tela: painel com geodos, refino, misturas e orbe; brilho das armas e aviso do orbe ativo.
let geoTab=0,geoPiece='',geoSeal=false,geoLost='perdida1',geoTry=[2,2,2,2,2],geoSig='',geoToast=0,orbChip=null
// Uma pedra lapidada: facetas claras em cima, escuras embaixo.
function paintGeode(g,x,y,k,s=1){
 const hue=rules.geo.kinds[k].color,B=(a,b,w,h,f)=>{g.fillStyle=f;g.fillRect(Math.round(x+a*s),Math.round(y+b*s),Math.ceil(w*s),Math.ceil(h*s))},half=5+Math.min(3,k>>1)
 for(let j=-7;j<8;j++){const w=j<-2?half-(-2-j)*1.1:half-(j+2)*half/10;B(-w-1,j,w*2+2,1,'#141020');B(-w,j,w*2,1,hue);B(-w,j,w*.7,1,'#ffffff66');B(w*.45,j,w*.55,1,'#00000044')}
 B(-half+2,-5,3,2,'#ffffff');if(k>5){B(-1,-11,2,3,'#ffffffcc');B(half+1,-3,3,2,'#ffffffcc');B(-half-4,1,3,2,'#ffffffaa')}
}
function geoIcon(parent,k,size=30){const v=node(parent,'canvas');v.width=v.height=size;v.setAttribute('aria-hidden','true');paintGeode(v.getContext('2d'),size/2,size/2+1,k,size/24);return v}
// Brilho do refino alto, por cima do desenho da arma.
function refineGlow(plus){
 const q=rules.geo.glow(plus);if(!q)return;const [hue,n]=q,t=calmMotion.matches?0:state.now;glow(9,-14,9+n*3+Math.sin(t/240),hue+'bb')
 for(let i=0;i<n*2;i++){const k=(t/900+i/(n*2))%1;c.globalAlpha=Math.sin(3.14*k);box(7+(i*5%7)-1,-7-19*k,2,2,i%2?'#ffffff':hue)}c.globalAlpha=1
}
function drawOrb(a,x,y,t){
 const o=a.orb;if(!o||o.until<=t||a.down)return;const hue=rules.geo.kinds[o.k].color,T=calmMotion.matches?0:t,w=T/520,u=x+23*Math.cos(w),v=y-19+8*Math.sin(w);glow(u,v,13,hue+'cc');oval(u,v,4,4,hue);box(u-2,v-2,2,2,'#ffffff')
 for(let i=1;i<5;i++){c.globalAlpha=.5-i*.1;box(x+23*Math.cos(w-i*.17),y-19+8*Math.sin(w-i*.17),2,2,hue)}c.globalAlpha=1
}
const geoKey=()=>JSON.stringify([p.legend,p.worn,p.geo,p.mixes,p.orb?.k,p.mixTry,p.gold,p.pack.map(o=>[o.id,o.plus,o.mix,o.luck]),state.geo])
function syncGeo(old,request){
 const n=p.geoNote;if(n&&n.at!==geoToast){if(old&&state.now-n.at<8000)tell(n.text);geoToast=n.at}
 if(!orbChip){orbChip=node(document.body,'button');orbChip.id='orbChip';orbChip.type='button';orbChip.onclick=()=>{geoTab=0;panel(32)};node(orbChip,'canvas').width=26;orbChip.firstChild.height=26;node(orbChip,'span')}
 const o=rules.geo.orb.on(p,state.now);orbChip.hidden=!o;if(o){if(orbChip.dataset.k!==String(o.k)){orbChip.dataset.k=o.k;const g=orbChip.firstChild.getContext('2d');g.clearRect(0,0,26,26);paintGeode(g,13,14,o.k);orbChip.title='Orbe '+rules.geo.kinds[o.k].name+': +'+rules.geo.orb.power(o.k)+'% de dano'}const s=Math.ceil((o.until-state.now)/1000),text=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(orbChip.lastChild.textContent!==text)orbChip.lastChild.textContent=text}
 if(current===32&&old&&(geoKey()!==geoSig||request.action)){const top=popup.scrollTop;geoPanel();popup.scrollTop=top}
}
function geoCost(parent,cost){const d=node(parent,'span',null,'geoCost');for(const [k,n] of Object.entries(cost)){const s=node(d,'span',null,rules.geo.have(p)[k]>=n?'':'short');geoIcon(s,Number(k),22);node(s,'b',rules.geo.have(p)[k]+'/'+n);s.title='Geodo '+rules.geo.kinds[k].name}return d}
function geoPanel(){
 const G=rules.geo,have=G.have(p),t=state.now,v=state.geo||{found:{},codes:{}},add=(tag,text,cls)=>node(popup,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b};geoSig=geoKey()
 current=32;popup.hidden=false;popup.dataset.view=32;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=closePanel;close.setAttribute('aria-label','Fechar');node(popup,'b','Pedras');node(popup,'hr')
 const tabs=add('div',null,'palActions');['Geodos e orbe','Refino','Misturas','✦ Legado'].forEach((s,i)=>{const b=button(tabs,s,()=>{geoTab=i;geoPanel()});if(i===geoTab)b.className='on'})
 if(geoTab===3){
  const L=rules.legend,o=L.worn(p),q=L.active(p),stage=L.stage(q)
  add('h3','Legado de Éldor','story-title')
  add('p','Vincule sua arma lendária ou mítica refinada a +9. Desperte o poder em três desafios de caça. Bônus exclusivamente PvE; não transfere com a peça.')
  if(!L.eligible(o)){add('p','Equipe uma arma lendária ou mítica +9 primeiro.');return}
  const card=add('div',null,'geoCard');node(card,'b',pieceName(o)+' +'+o.plus);node(card,'strong',L.names[stage]).style.color=L.colors[stage];node(card,'p',L.text(p,o))
  if(!q)button(card,'Vincular arma',()=>send('legendBind',{id:o.id}))
  for(let i=0;i<3;i++){const d=add('div',null,'geoAge');node(d,'b',L.names[i+1]+' · +'+L.powers[i+1]+'% dano PvE');node(d,'small',L.goals[i]);const progress=node(d,'progress');progress.max=L.need[i];progress.value=stage>i?L.need[i]:stage===i?q?.count||0:0}
  add('p','Apenas abates naturais válidos em caça aberta. Arma guardada, eventos, PvP e alvos de treino não contam. Se a arma cair abaixo de +9, o poder pausa até refiná-la novamente. Apenas um legado por herói.');return
 }
 if(geoTab===0){
  add('p','Geodos aparecem no saque normal: '+G.find.common+'% dos comuns, '+G.find.elite+'% dos elites, dois dos chefes com saque normal. Monstro mais forte alcança pedra melhor.');const grid=add('div',null,'geoGrid')
  for(const q of G.kinds){const d=node(grid,'div',null,'geoCard');geoIcon(d,q.i,44);node(d,'b',q.name);node(d,'em','×'+have[q.i]);if(q.i<7)button(d,'Juntar '+G.find.merge,()=>send('geoMerge',{k:q.i}),have[q.i]<G.find.merge).title='Vira 1 '+G.kinds[q.i+1].name;button(d,'Orbe +'+G.orb.power(q.i)+'%',()=>send('orbUse',{k:q.i}),!have[q.i]||G.orb.on(p,t)?.k>q.i)}
  add('p','Orbe de força: gasta 1 geodo e aumenta seu dano em monstros por 5 minutos. Guarde os bons para um chefe.');return
 }
 const pick=add('select');pick.setAttribute('aria-label','Peça');pick.className='geoPick';const list=p.pack.filter(o=>geoTab===2||o.plus>=9&&o.plus<G.top);if(!list.some(o=>o.id===geoPiece))geoPiece=list.find(o=>p.worn.includes(o.id))?.id||list[0]?.id||'';for(const o of list)node(pick,'option',(p.worn.includes(o.id)?'● ':'')+pieceName(o)+' +'+o.plus+(o.mix?' · '+G.get(o.mix)?.name:'')).value=o.id;pick.value=geoPiece;pick.onchange=()=>{geoPiece=pick.value;geoPanel()};const o=list.find(o=>o.id===geoPiece);if(!list.length)pick.hidden=true
 if(geoTab===1){
  add('p','Até +'+G.safe+' o refino nunca falha: use Refinar na Oficina. De +10 a +'+G.top+' cada nível vale o dobro, a arma brilha e a tentativa pode falhar. Quando falha, a peça desce um nível, nunca abaixo de +'+G.safe+', e a próxima chance sobe '+G.patience+'%. A peça não quebra.')
  const q=o&&G.age(o);if(!q){add('p','Nenhuma peça +9 ou mais na bolsa ainda.');return}
  const d=add('div',null,'geoAge');node(d,'strong','+'+o.plus+' → +'+q.to);node(d,'b',q.chance+'%');const m=node(d,'progress');m.max=100;m.value=q.chance;m.setAttribute('aria-label','Chance');node(d,'small',(o.luck?'Já inclui +'+o.luck*G.patience+'% das falhas anteriores. ':'')+'Há '+G.perfect+'% de chance de um acerto subir dois níveis.')
  const cost={[q.kind]:q.n};if(geoSeal)cost[q.seal]=(cost[q.seal]||0)+1;geoCost(d,cost);node(d,'small',q.gold+' de ouro · você tem '+p.gold);const l=node(d,'label'),s=node(l,'input');s.type='checkbox';s.checked=geoSeal;s.onchange=()=>{geoSeal=s.checked;geoPanel()};l.append(' Selar com 1 geodo '+G.kinds[q.seal].name+': se falhar, não desce');button(d,'Refinar',()=>send('geoAge',{id:o.id,seal:geoSeal}),p.gold<q.gold||!G.pays(p,cost));return
 }
 if(!o){add('p','Sua bolsa está sem peças.');return}
 add('p','Cada peça aceita uma mistura. Aplicar outra troca a anterior. As misturas não mudam o dano contra heróis.')
 for(const q of G.mixes.filter(q=>!q.lost||G.known(p).includes(q.key))){const r=add('div',null,'row'),d=node(r,'div',(o.mix===q.key?'● ':'')+q.name);node(d,'small',q.text);const cost=q.lost?(v.codes[q.key]||[]).reduce((s,k)=>(s[k]=(s[k]||0)+1,s),{}):q.cost;geoCost(d,cost);button(node(r,'div'),'Aplicar',()=>send('geoMix',{id:o.id,key:q.key}),o.mix===q.key||!G.pays(p,cost))}
 const left=G.lost.filter(q=>!G.known(p).includes(q.key));add('h3','Misturas perdidas · '+(G.lost.length-left.length)+'/'+G.lost.length,'story-title');if(!left.length){add('p','Você descobriu todas.');return}
 add('p','Ninguém sabe a receita. Ponha '+G.slots+' geodos em ordem. A resposta diz quantos estão no lugar certo e quantos estão certos fora do lugar. Cada tentativa gasta as pedras.');if(!left.some(q=>q.key===geoLost))geoLost=left[0].key
 const which=add('select',null,'geoPick');which.setAttribute('aria-label','Mistura perdida');for(const q of left)node(which,'option',q.name+' · '+q.text+(v.found[q.key]?' · achada primeiro por '+v.found[q.key]:'')).value=q.key;which.value=geoLost;which.onchange=()=>{geoLost=which.value;geoPanel()}
 const slots=add('div',null,'geoSlots');geoTry.forEach((k,i)=>{const b=button(slots,'',()=>{geoTry[i]=G.first+(k-G.first+1)%G.span;geoPanel()});geoIcon(b,k,40);node(b,'small',G.kinds[k].name);b.setAttribute('aria-label','Posição '+(i+1)+': '+G.kinds[k].name+'. Toque para trocar.')});const cost=geoTry.reduce((s,k)=>(s[k]=(s[k]||0)+1,s),{});const a=add('div',null,'palActions');geoCost(a,cost);button(a,'Tentar',()=>send('mixTry',{key:geoLost,list:[...geoTry]}),!G.pays(p,cost))
 const last=p.mixTry;if(last?.key===geoLost){const d=add('div',null,'geoLast');node(d,'span','Última:');for(const k of last.list)geoIcon(d,k,24);node(d,'b',last.right+' no lugar · '+last.near+' fora do lugar')}
}

function legendGlow(a){const stage=a.legendAura||rules.legend.aura(a);if(!stage)return;const hue=rules.legend.colors[stage],t=calmMotion.matches?0:state.now;glow(9,-17,13+stage*2,hue+'cc');for(let i=0;i<stage+2;i++){const phase=(t/850+i/(stage+2))%1;c.globalAlpha=.4+.6*Math.sin(Math.PI*phase);box(7+Math.round(Math.cos(i*2.4+t/380)*5),-5-Math.round(phase*25),2,2,hue)}c.globalAlpha=1;box(8,-18,2,4,'#ffffef')}
