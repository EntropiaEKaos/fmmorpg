// Povos na tela: manto de classe, mestre, loja na praça, casas e prova.
let folkBox=null,folkSig='',folkPageSig='',folkToast=0,standToast=0,standLook='',standDraft=[],standTitle='',standSig=''
// Manto: atrás do corpo. Grau 2 ganha barra dourada; grau 3, ombreiras e brilho.
function paintCloak(a,seated){
 const G=rules.grades,n=G.of(a),hue=G.hue(a.job),move=Math.hypot((a.gx??a.x)-a.x,(a.gy??a.y)-a.y)>2,t=calmMotion.matches?0:state.now,sway=Math.sin(t/(move?110:420))*(move?1.6:.7),long=seated?9:[0,14,16,17][n]
 for(let j=0;j<long;j++){const w=8+j*.42,o=Math.round(sway*j/long-(move?j*.22:0));box(-w+o-1,-14+j,w*2+2,1,'#0b1224');box(-w+o,-14+j,w*2,1,j<2?'#ffffff33':hue);box(-w+o,-14+j,w*2,1,j<2?hue:j%4===3?'#00000033':'#00000014');if(n>1&&j>long-3)box(-w+o,-14+j,w*2,1,'#ffd86a')}
 if(n>2){for(const s of [-1,1]){box(s*7-2,-15,5,4,'#0b1224');box(s*7-1,-14,3,2,'#ffd86a')}glow(0,-8,17+2*Math.sin(t/300),hue+'66')}
}
function drawMaster(a,x,y,t){
 const lunge=t-(a.hitAt||0)<220?(p.x*.84-p.y*.54>a.x*.84-a.y*.54?6:-6):0;oval(x,y,20,7,'#101b2999');glow(x,y-22,47,rules.grades.hue(a.face.job)+'55');c.save();if(t-(a.flash||0)<120)c.filter='brightness(1.7)';sprite({worn:[],pack:[],bag:[],talents:[0,0,0],...a.face,x:a.x,y:a.y,gx:a.x,gy:a.y,facing:p.x*.84-p.y*.54<a.x*.84-a.y*.54?Math.PI:0},x+lunge,y,1.95);c.restore()
 title(x,y-59,'✪ '+a.label,'#ffd86a');box(x-41,y-54,82,6,ink);box(x-40,y-53,80*Math.max(0,a.h)/a.max,4,a.h<a.max*.5?'#ff6a4a':'#ffd86a')
}
// ---- Loja: toldo, tapete e placa.
function drawStand(a,x,y,t){
 const hue=rules.colors[a.color];oval(x,y+4,31,11,'#08101f66');for(let j=0;j<15;j++)box(x-25+j*.4,y+4+j,51-j*.8,1,j%5===2?'#ffd86a':'#8a2c3a');for(const q of [-29,27])box(x+q,y-58,3,65,'#6a4630');for(let i=0;i<9;i++){const w=7,u=x-31+i*w;box(u,y-65,w,9,i%2?'#f4eee0':hue);box(u+1,y-56,w-2,4+Math.round(Math.sin(t/300+i)),i%2?'#d8d0c0':hue)}
 sprite(a,x,y+2,1.6,true);for(let i=0;i<4;i++){const u=x-19+i*12;box(u,y+10,7,5,['#c8d4e8','#7ade8a','#ffb03a','#b46aff'][i]);box(u,y+10,7,2,'#ffffff66')}
 const text=a.stand.t;c.font='bold 11px Georgia';const w=Math.max(60,c.measureText(text).width+16);box(x-w/2-2,y-90,w+4,19,'#3a2418');box(x-w/2,y-88,w,15,'#e8d0a0');c.fillStyle='#3a2418';c.textAlign='center';c.fillText(text,x,y-77)
}
const nearStands=()=>(state.stands||[]).filter(q=>q.id!==p.id)
function standUse(){const list=nearStands().map(q=>({q,a:state.players.find(a=>a.id===q.id)})).filter(v=>v.a&&Math.hypot(v.a.x-p.x,v.a.y-p.y)<60);if(!list.length)return false;standLook=list[0].q.id;panel(33);return true}
function pickStand(u,v){for(const q of nearStands()){const a=state.players.find(a=>a.id===q.id);if(!a)continue;const [x,y]=project(a.x,a.y);if(Math.abs(u-x)<36&&v>y-92&&v<y+20){standLook=q.id;panel(33);return true}}return false}
const standName=q=>q.kind==='piece'?(q.piece?pieceName(q.piece)+' +'+q.piece.plus+(q.piece.mix?' · '+rules.geo.get(q.piece.mix)?.name:''):'Peça'):q.kind==='geo'?'Geodo '+rules.geo.kinds[q.ref].name:rules.stands.goods[q.ref].name
const standKey=()=>JSON.stringify([state.stands,!!p.stand,rules.stands.place(p),p.gold,standLook])
function standPanel(){
 const S=rules.stands,add=(tag,text,cls)=>node(popup,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b};standSig=standKey();current=33;popup.hidden=false;popup.dataset.view=33;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=()=>{standLook='';closePanel()};close.setAttribute('aria-label','Fechar');const shop=nearStands().find(q=>q.id===standLook);node(popup,'b',shop?shop.t:'Minha loja');node(popup,'hr')
 const row=(name,text,color)=>{const r=add('div',null,'row'),d=node(r,'div',name);if(color)d.style.color=color;if(text)node(d,'small',text);return node(r,'div',null,'standBuy')}
 if(shop){add('p','Loja de '+shop.name+'. Você tem '+p.gold+' de ouro.');for(const q of shop.items){const at=row(standName(q)+(q.n>1?' × '+q.n:''),q.price+' de ouro'+(q.n>1?' cada':'')+(q.piece?' · '+rules.slots[q.piece.slot]+' · '+rules.rarity[q.piece.rank]+(q.piece.by?' · feita por '+q.piece.by:''):''),q.piece&&rules.palette[q.piece.rank]);let i=null;if(q.n>1){i=node(at,'input');i.type='number';i.min=1;i.max=q.n;i.value=1;i.setAttribute('aria-label','Quantidade')}const b=button(at,'Comprar',()=>{const n=i?Number(i.value):1,cost=n*q.price;if(cost>=1000&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Pagar '+cost+'?';return}send('standBuy',{id:shop.id,item:q.id,n})},p.gold<q.price)}button(add('div',null,'palActions'),'Ver a minha loja',()=>{standLook='';standPanel()});return}
 if(p.stand){const mine=(state.stands||[]).find(q=>q.id===p.id);add('p','Aberta: “'+p.stand.t+'”. Fique por aqui: andar, lutar ou sair fecha a loja. Nada sai da sua bolsa antes de alguém comprar.');for(const q of mine?.items||[])row(standName(q)+(q.n>1?' × '+q.n:''),q.price+' de ouro'+(q.n>1?' cada':''));button(add('div',null,'palActions'),'Fechar a loja',()=>send('standClose'));return}
 add('p','Sente-se em uma cidade e venda direto da bolsa, com o seu preço. Quem passar vê a placa e compra na hora. Para vender desconectado, use a Casa de Leilões.');if(!S.place(p)){add('p','Vá à Vila do Cedro, ao Porto da Lua ou a uma capital para abrir.');return}
 const name=add('input');name.maxLength=S.title;name.placeholder='Placa da loja';name.value=standTitle;name.setAttribute('aria-label','Placa da loja');name.className='geoPick';name.oninput=()=>standTitle=name.value
 standDraft=standDraft.filter(q=>S.has(p,q)>0);for(const q of standDraft){const at=row(standName({...q,piece:q.kind==='piece'?p.pack.find(o=>o.id===q.ref):null}),q.kind==='piece'?'':'Você tem '+Math.floor(S.has(p,q)));if(q.kind!=='piece'){const i=node(at,'input');i.type='number';i.min=1;i.max=S.has(p,q);i.value=q.n;i.setAttribute('aria-label','Quantidade');i.oninput=()=>q.n=Number(i.value)}const v=node(at,'input');v.type='number';v.min=1;v.max=S.gold;v.value=q.price;v.title='Preço de cada um';v.setAttribute('aria-label','Preço em ouro');v.oninput=()=>q.price=Number(v.value);button(at,'✕',()=>{standDraft=standDraft.filter(z=>z!==q);standPanel()}).setAttribute('aria-label','Tirar')}
 const all=[...p.pack.filter(o=>!p.worn.includes(o.id)).map(o=>({kind:'piece',ref:o.id,label:pieceName(o)+' +'+o.plus})),...Object.entries(S.goods).filter(([k])=>S.has(p,{kind:'good',ref:k})>0).map(([k,g])=>({kind:'good',ref:k,label:g.name})),...rules.geo.kinds.filter(k=>rules.geo.have(p)[k.i]>0).map(k=>({kind:'geo',ref:k.i,label:'Geodo '+k.name}))].filter(q=>!standDraft.some(z=>z.kind===q.kind&&z.ref===q.ref))
 const pick=add('select',null,'geoPick');pick.setAttribute('aria-label','Pôr à venda');node(pick,'option',all.length?'+ Pôr à venda…':'Nada para vender').value='';all.forEach((q,i)=>node(pick,'option',q.label).value=i);pick.disabled=!all.length||standDraft.length>=S.most;pick.onchange=()=>{const q=all[pick.value];if(q)standDraft.push({kind:q.kind,ref:q.ref,n:1,price:q.kind==='piece'?100:10});standPanel()}
 button(add('div',null,'palActions'),'Abrir a loja',()=>send('standOpen',{title:standTitle,items:standDraft.map(({kind,ref,n,price})=>({kind,ref,n,price}))}),!standDraft.length)
}
// ---- Casas.
const folkKey=()=>JSON.stringify([state.folk,p.folk,p.folkSeals,p.folkGot,p.level,p.room])
function housePage(area){
 const F=rules.folk,v=state.folk||{score:[0,0],people:[0,0],top:[]},mine=F.of(p),t=state.now,add=(tag,text,cls)=>node(area,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b};folkPageSig=folkKey();add('h3','As duas casas','story-title');add('p','Um povo faz, o outro sonha. Toda semana eles disputam quem ajudou mais o reino, sem PvP: valem caçadas e entregas.')
 const grid=add('div',null,'fateGrid'),top=Math.max(1,...v.score);F.houses.forEach((h,i)=>{const d=node(grid,'div',null,'fateCard '+(i?'luarCard':'temperaCard')+(mine===h?' on':''));node(d,'b',h.icon+' '+h.name).style.color=h.color;node(d,'em',h.say);const m=node(d,'progress');m.max=top;m.value=v.score[i];m.style.accentColor=h.color;m.setAttribute('aria-label','Placar');node(d,'small',v.score[i]+' pontos · '+v.people[i]+(v.people[i]===1?' herói':' heróis')+(v.winner===h.key?' · venceu a última semana':''));if(mine!==h)button(d,mine?'Mudar de casa':'Entrar',()=>send('folkJoin',{id:h.key}),p.level<F.level||mine&&t-p.folk.at<F.rest);else node(d,'small','Sua casa.')})
 if(p.level<F.level){add('p','As casas aceitam heróis a partir do nível '+F.level+'.');return}if(!mine){add('p','Escolha com calma: só dá para mudar depois de '+F.rest/86400000+' dias.');return}
 add('p','Você somou '+v.mine+' pontos nesta semana. Abate vale '+F.kill+', elite '+F.elite+' e chefe '+F.boss+'. Com '+F.least+' pontos você recebe selos na virada: '+F.won+' se vencer, '+F.lost+' se não. A casa vencedora ganha +'+F.bonus+'% de ouro dos abates na semana seguinte. Contribuições adicionais têm peso decrescente; ninguém reduz o placar da própria casa.')
 add('h3','Entregas · até '+v.left+' pontos hoje','story-title');const d=add('div',null,'palActions'),town=p.room===3||p.room===4||rules.isCapital(p.room);for(const [k,w] of Object.entries(F.goods)){const g=rules.post.goods[k],have=Math.floor(rules.works.has(p,g)),n=Math.min(have,200,Math.floor(v.left/w));button(d,g.name+' × '+n+' · +'+n*w,()=>send('folkGive',{good:k,n}),!town||n<1)}if(!town)add('p','As entregas são feitas nas cidades.')
 add('h3','Selos · '+F.seals(p),'story-title');for(const s of F.shop.filter(s=>!s.side||s.side===mine.key)){const got=F.got(p).includes(s.id),r=add('div',null,'row'),q=node(r,'div',s.name);node(q,'small',s.price+' selos');button(node(r,'div'),got?'Seu':'Trocar',()=>send('folkBuy',{id:s.id}),got||F.seals(p)<s.price)}
 add('h3','Quem mais ajudou','story-title');const o=add('ol',null,'towerRank');for(const r of v.top)node(o,'li',r.name+' · '+r.n,r.name===p.name?'me':'');if(!v.top.length)node(o,'li','Vago')
}
// ---- Prova de classe.
function gradePanel(area){
 const G=rules.grades,n=G.next(p),now=G.of(p),role=G.role(p),add=(tag,text,cls)=>node(area,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b};folkPageSig=gradeKey();add('h3','✪ Prova de classe · '+(now?G.titles[now]:'sem título'),'story-title');add('p','Cada classe tem um mestre. Ele pede tarefas da sua função e depois um duelo. Quem vence ganha um título, o manto da classe e +'+G.bonus+'% de dano em monstros por grau.')
 const row=add('div',null,'cloaks');for(let i=1;i<4;i++){const d=node(row,'div',null,i<=now?'on':''),v=node(d,'canvas');v.width=92;v.height=104;const old=c;c=v.getContext('2d');try{sprite({...p,grade:i,cloakOff:false,gx:p.x,gy:p.y,facing:0},46,88,2.7)}finally{c=old}node(d,'b',G.titles[i]);node(d,'small','Nível '+G.levels[i-1])}
 if(now)button(add('div',null,'palActions'),p.cloakOff?'Vestir o manto':'Guardar o manto',()=>send('cloak'))
 if(n==null){add('p','Você venceu os três duelos. '+G.masters[p.job]+' não tem mais nada a ensinar.');return}
 add('h3','Rumo a '+G.titles[n+1],'story-title');if(p.level<G.levels[n]){add('p','A prova abre no nível '+G.levels[n]+'. Você está no '+p.level+'.');return}
 for(const [text,have,need] of [['Função · '+role.name+': '+role.task.toLowerCase(),p.gradeTask?.role||0,role.need[n]],['Vença elites ou chefes',p.gradeTask?.elite||0,G.elites[n]]]){add('p',(have>=need?'✓ ':'◇ ')+text+' · '+have+'/'+need);const m=add('progress');m.max=need;m.value=have;m.style.width='100%';m.setAttribute('aria-label',text)}
 const wait=Math.ceil(((p.duelAt||0)-state.now)/1000);button(add('div',null,'palActions'),'Duelar com '+G.masters[p.job]+(wait>0?' · '+wait+' s':''),()=>{send('duelCall');closePanel()},!G.ready(p)||wait>0);add('p','O duelo dura até '+G.duel.ms/60000+' minutos. Saia dos círculos marcados no chão. Perder não custa nada: descanse '+G.duel.rest/1000+' s e tente de novo.')
}
const gradeKey=()=>JSON.stringify([p.grade,p.cloakOff,p.gradeTask,p.level,Math.max(0,Math.ceil(((p.duelAt||0)-state.now)/1000))])
function syncFolk(old,request){
 for(const [n,seen,set] of [[p.folkNote,folkToast,v=>folkToast=v],[p.standNote,standToast,v=>standToast=v]])if(n&&n.at!==seen){if(old&&state.now-n.at<8000)tell(n.text);set(n.at)}
 if(!folkBox){folkBox=node(document.body,'div');folkBox.id='folkBox';folkBox.hidden=true}
 const v=state.duel,sig=v?String(Math.ceil((v.end-state.now)/1000)):'';folkBox.hidden=!v;if(v&&sig!==folkSig){folkBox.replaceChildren();node(folkBox,'b','✪ Duelo · '+untilText(v.end-state.now));node(folkBox,'span','Contra '+v.name);const b=node(folkBox,'button','Desistir');b.type='button';b.onclick=()=>send('duelLeave');}folkSig=sig;if(v)document.querySelector('header h2').textContent='Sala do Mestre';if(v)document.querySelector('header div').textContent='PROVA DE CLASSE'
 if(request.action?.op==='standOpen'&&p.stand&&old){standDraft=[];closePanel()}
 const typing=()=>popup.contains(document.activeElement)&&['INPUT','SELECT'].includes(document.activeElement.tagName),again=fn=>{const top=popup.scrollTop;fn();popup.scrollTop=top}
 if(current===28&&realmTab===8&&old&&folkKey()!==folkPageSig)again(realmPanel)
 if(current===9&&journeyTab===13&&old&&gradeKey()!==folkPageSig)again(()=>journey(13))
 if(current===33&&old&&(standKey()!==standSig&&!typing()||request.action?.op?.startsWith?.('stand')))again(standPanel)
}
