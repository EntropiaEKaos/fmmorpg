// Ofícios de mestre e mistérios na tela. Entram como abas do painel Reino (realmlife-ui.js).
let masterSet=0,masterFor='',oddText=null,oddOpen=null,masterToast=0,oddToast=0,oddTone=0
const masterButton=(at,text,op,fields,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=()=>send(op,fields);return b}
const masterRow=(root,title,text)=>{const r=node(root,'div',null,'row'),d=node(r,'div',title);if(text)node(d,'small',text);return node(r,'div')}
function mastersPage(root){
 const M=rules.masters,j=M.job(p),add=(tag,text,cls)=>node(root,tag,text,cls),v=state.plaza||{list:[],top:[]}
 add('p','Ninguém faz tudo sozinho. Cada ofício produz uma parte que os outros precisam, e a obra-prima sai com o nome de quem fez.')
 if(j){
  const g=M.grade(p),next=M.steps[g];add('h3',j.icon+' '+j.name+' · '+M.names[g-1],'story-title');add('p',j.text+' Fama: '+M.fame(p)+'.');const m=add('progress');m.max=next||1;m.value=next?M.xp(p):1;m.style.width='100%';m.setAttribute('aria-label','Experiência no ofício');add('p',next?M.xp(p)+' / '+next+' para '+M.names[g]+'.':'Grau mais alto.')
  const can=Math.min(...j.raw.map(r=>Math.floor(M.have(p,r)/r.n))),at=masterRow(root,M.goods[j.part].name+' · você tem '+M.stock(p,j.part),j.raw.map(r=>r.n+' '+M.label(r)+' ('+M.have(p,r)+')').join(', '));masterButton(at,'Fazer','masterPart',{n:1},can<1);if(can>4)masterButton(at,'Fazer 5','masterPart',{n:5})
  add('h3','Obras-primas','story-title');const q=M.quality(g),line=add('div',null,'palActions'),sel=node(line,'select');sel.setAttribute('aria-label','Conjunto');rules.sets.forEach((s,i)=>{const o=node(sel,'option',s);o.value=i;o.selected=i===masterSet});sel.onchange=()=>masterSet=+sel.value
  const mates=state.players.filter(a=>a!==p&&!a.ally&&p.squad&&a.squad===p.squad&&Math.hypot(a.x-p.x,a.y-p.y)<=M.near);if(mates.length){const who=node(line,'select');who.setAttribute('aria-label','Entregar para');for(const [id,name] of [['','Para mim'],...mates.map(a=>[a.id,'Para '+a.name])]){const o=node(who,'option',name);o.value=id;o.selected=id===masterFor}who.onchange=()=>masterFor=who.value}else masterFor=''
  add('p','No seu grau: '+rules.rarity[q.rank]+' +'+q.plus+'.'+(mates.length?' Fazer para um colega dá mais fama.':''))
  for(const w of j.works){const no=Object.entries(w.needs).some(([k,n])=>M.stock(p,k)<n),b=masterRow(root,w.name,Object.entries(w.needs).map(([k,n])=>M.goods[k].name+' '+M.stock(p,k)+'/'+n).join(' · ')),e=node(b,'button','Criar');e.type='button';e.disabled=no;e.onclick=()=>send('masterWork',{id:w.key,n:masterSet,to:masterFor||null})}
 }
 add('h3',j?'Mudar de ofício':'Escolha um ofício','story-title');if(j)add('p','Custa '+M.swap+' moedas. O que você aprendeu em cada um fica guardado.')
 for(const q of M.jobs)if(q!==j)masterButton(masterRow(root,q.icon+' '+q.name+(M.xp(p,q.key)?' · '+M.names[M.grade(p,q.key)-1]:''),'Faz '+M.goods[q.part].name.toLowerCase()+'. Obras: '+q.works.map(w=>w.name).join(', ')+'.'),j?'Mudar':'Escolher','masterJob',{id:q.key},j&&p.gold<M.swap)
 // Guardados.
 add('h3','Guardados','story-title');const mine=Object.keys(M.goods).filter(k=>M.stock(p,k));if(!mine.length)add('p','Nada ainda.')
 if(M.stock(p,'elixir'))masterButton(masterRow(root,'Elixir dourado · '+M.stock(p,'elixir'),'Enche vida e mana. Um por minuto, fora do PvP.'),'Beber','elixir',{})
 const sell=(at,id,many)=>{const price=node(at,'input');price.type='number';price.min=1;price.placeholder='Ouro';price.style.width='78px';price.setAttribute('aria-label','Preço');const b=node(at,'button','Anunciar');b.type='button';b.onclick=()=>{const n=Math.floor(+price.value);if(n>0)send('plazaSell',{id,qty:many,price:n});else tell('Escreva um preço.')}}
 for(const k of mine){const n=M.stock(p,k);if(k!=='elixir'&&!M.goods[k].raw)masterButton(masterRow(root,M.goods[k].name+' · '+n,'Quem faz: '+M.maker(k).name),'Dona Cota · '+M.cota.buy,'cotaSell',{id:k});sell(masterRow(root,'Vender '+Math.min(n,5)+' '+M.goods[k].name,'Vai para a Praça por '+M.plaza.days+' dias.'),k,Math.min(n,5))}
 for(const o of p.pack.filter(o=>o.by&&!p.worn.includes(o.id)))sell(masterRow(root,pieceName(o)+' +'+o.plus,rules.rarity[o.rank]+' · feita por '+o.by),o.id)
 // Praça.
 add('h3','Praça dos Ofícios','story-title');if(!v.list.length)add('p','Nenhum anúncio agora.')
 for(const o of v.list){const at=masterRow(root,o.piece?pieceName(o.piece)+' +'+o.piece.plus:o.qty+' '+M.goods[o.good].name,(o.piece?rules.rarity[o.piece.rank]+' · feita por '+o.piece.by+' · ':'')+'de '+o.name);if(o.mine)masterButton(at,'Retirar','plazaCancel',{id:o.id});else masterButton(at,o.price+' moedas','plazaBuy',{id:o.id},p.gold<o.price)}
 add('h3','Dona Cota','story-title');add('p','“Tenho de tudo, minha flor. Barato é que não é.” Até '+M.cota.day+' partes por dia, '+M.cota.sell+' moedas cada.');const row=add('div',null,'palActions');for(const q of M.jobs)masterButton(row,M.goods[q.part].name,'cotaBuy',{id:q.part},p.gold<M.cota.sell)
 if(v.top.length){add('h3','Nomes que correm o reino','story-title');v.top.forEach((q,i)=>add('p',(i+1)+'. '+q.name+(q.job?' · '+M.get(q.job).name:'')+' · '+q.fame+' de fama'))}
}
// ---- Livro dos Enigmas.
function riddlesPage(root){
 const v=state.enigmas,add=(tag,text,cls)=>node(root,tag,text,cls),mine=rules.riddles.done(p).length;add('p','Há seis coisas nas Terras do Sul que ninguém explica. Nenhuma aparece no mapa. Olhe em volta, leia tudo, converse.');if(!v)return
 add('h3',mine+' de 6 resolvidos'+(mine===6?' · '+rules.riddles.title:''),'story-title');for(const q of v.list)masterRow(root,q.title?'✦ '+q.title:'? ? ?',(q.first?'Primeira pessoa: '+q.first+'. ':'Ninguém conseguiu ainda. ')+(q.n?q.n+(q.n===1?' vez.':' vezes.'):''))
 add('p','Rumor da semana: “Eu não durmo mais em '+v.rumor+'. Tem alguma coisa lá.”')
 const expeditions=v.expeditions||[],found=expeditions.filter(q=>q.claimed).length
 add('hr');add('h3','Expedições de Éldor · '+found+'/'+expeditions.length,'story-title')
 add('p','Procure as ruínas no mapa a pé. Descubra a inscrição, siga os vestígios e recupere o relicário oculto. As recompensas são únicas por herói, sem reinício diário.')
 for(const q of expeditions){
  const card=add('div',null,'story-card');card.style.cssText='border:1px solid #7b7452;border-radius:8px;margin:8px 0;padding:10px;overflow-wrap:anywhere'
  node(card,'b',(q.claimed?'✦ ':q.started?'◈ ':'? ')+q.title);node(card,'p',q.region+' · Nível '+q.level+'+')
  node(card,'p',q.claimed?'Relicário recuperado.':q.started?q.clue:q.rumor)
  if(q.started&&!q.claimed){const m=node(card,'progress');m.max=3;m.value=q.step;m.style.width='100%';m.setAttribute('aria-label','Vestígios encontrados');node(card,'small',q.step+'/3 vestígios'+(q.solved?' · relicário revelado':''))}
  if(q.fragments)node(card,'p','Fragmentos: '+q.fragments.map(v=>v||'???').join(' · '))
  node(card,'small','Recompensa: '+q.gold+' ouro · '+q.xp+' XP')
 }
 add('p','Cosméticos: Âmbar Arqueológico (1 relicário) e Coroa de Malaquita (3 relicários), no Guarda-roupa.')

}
const oddArt={
 // Ruínas em pixel art, sem sprites externos. As inscrições acendem
 // somente para quem avançou; o relicário só surge após resolver.
 expArch(u,v,t,o){
  oval(u,v,29,12,'#080f1488');const rock='#7b806c',shade='#464e46',light='#a4a58b'
  for(const x of [-21,12]){box(u+x,v-36,10,36,shade);for(let j=0;j<4;j++){box(u+x,v-9-j*9,10,7,rock);box(u+x,v-9-j*9,3,7,light)}}
  for(let i=0;i<9;i++){const a=Math.PI*i/8,x=u+Math.cos(a)*18,y=v-35-Math.sin(a)*13;box(x-5,y-4,11,9,i%2?rock:light)}
  box(u-7,v-42,14,8,shade);box(u-2,v-41,4,5,o.lit?'#e7d69e':'#b0a684');for(const x of [-26,-18,18,24])box(u+x,v-2,5,4,'#557347')
  if(o.lit)glow(u,v-35,25,'#e8d28c66')
 },
 expPillar(u,v,t,o){
  oval(u,v,14,5,'#08101888');box(u-12,v-6,25,6,'#445045');box(u-9,v-33,19,26,'#707c69');box(u-9,v-33,4,26,'#a6ab8e');box(u-13,v-38,27,5,'#909980')
  const f=o.lit?'#ffe2a0':'#9eac85';if(o.label==='Raiz'){box(u-1,v-28,3,17,f);box(u-6,v-21,6,2,f);box(u+2,v-15,5,2,f)}else if(o.label==='Rio'){for(let i=0;i<3;i++){box(u-6,v-27+i*6,7,2,f);box(u+1,v-25+i*6,6,2,f)}}else{box(u-1,v-28,3,17,f);box(u-7,v-22,15,3,f)}
  if(o.lit)glow(u,v-22,30+2*Math.sin(t/350),'#f5d87977')
 },
 expTablet(u,v,t,o){
  oval(u,v,18,7,'#08101888');box(u-14,v-23,26,23,'#77746c');box(u-14,v-23,4,23,'#ada68e');box(u-10,v-29,20,7,'#9a9683');box(u+8,v-16,6,8,'#4f514c')
  for(let j=0;j<3;j++)box(u-6,v-21+j*5,12-j*2,2,o.lit?'#c6e6d0':'#505650')
  if(o.lit)glow(u,v-14,24,'#94e0b266')
 },
 expTrail(u,v,t,o){
  oval(u,v,16,7,'#08101877');for(let j=0;j<3;j++)box(u-11+j*3,v-5-j*5,22-j*6,5,j%2?'#8c927b':'#646e60')
  box(u-3,v-26,7,11,o.lit?'#9de9d5':'#698f8d');box(u-1,v-29,3,3,'#d1f7e0');glow(u,v-19,18+2*Math.sin(t/300),'#7adaa455')
 },
 expCache(u,v,t,o){
  oval(u,v,20,8,'#08101899');box(u-16,v-19,32,18,'#5c4932');box(u-17,v-22,34,5,'#9a7342');box(u-16,v-4,32,4,'#32271e')
  for(const x of [-13,10])box(u+x,v-21,4,18,'#c5a45d');box(u-4,v-13,8,7,o.claimed?'#746f54':'#efd58b')
  if(!o.claimed){glow(u,v-18,43+3*Math.sin(t/250),'#ffde8899');for(let i=0;i<4;i++){const k=(t/1400+i*.25)%1;box(u-12+i*8,v-25-k*20,2,2,'#fff4c3')}}
 },
 pedra(u,v,t,o){oval(u,v,16,6,'#08101f77');for(let j=0;j<41;j++){const w=11-Math.abs(j-13)*.2;box(u-w,v-j,w*2,1,j%7?'#6c7280':'#565c6a')}box(u-7,v-38,4,31,'#868c9a');const f=o.lit?'#8affe0':'#aab4c8';for(let i=0;i<3;i++)box(u-3+i*3,v-29+i*5,2,7,f);if(o.lit)glow(u,v-24,33+3*Math.sin(t/200),'#8affe077')},
 laje(u,v){oval(u,v,27,11,'#4a505e');oval(u,v-2,25,10,'#6c7280');for(let i=0;i<4;i++)box(u-15+i*2,v-7+i*3,27-i*3,1,'#3a404c')},
 lapide(u,v){oval(u,v,13,5,'#08101f77');box(u-11,v-27,23,27,'#5a6458');for(let j=0;j<9;j++)box(u-11+j*.9,v-27-j,23-j*1.8,1,'#6c776a');box(u-11,v-27,4,27,'#7c887a');for(let i=0;i<3;i++)box(u-5,v-24+i*5,11,2,'#3a443a');box(u-13,v-3,27,4,'#4a7a3c')},
 poco(u,v,t){oval(u,v,29,11,'#08101f77');for(let i=0;i<11;i++)box(u-27+i*5,v-15-i%2,5,15,i%2?'#626876':'#4c525e');oval(u,v-16,27,9,'#767c8a');oval(u,v-16,21,7,'#050a14');const k=(t/2300)%1;c.strokeStyle='#5a90b0';c.globalAlpha=1-k;c.lineWidth=1;c.beginPath();c.ellipse(u,v-16,19*k,6*k,0,0,7);c.stroke();c.globalAlpha=1},
 relogio(u,v,t){oval(u,v,21,8,'#08101f77');const night=Math.sin(t/90000)<0;c.fillStyle='#04060f66';c.beginPath();const a=night?t/7000:.4;c.moveTo(u-5,v);c.lineTo(u+5,v);c.lineTo(u+43*Math.cos(a),v+17*Math.sin(a));c.fill();for(let j=0;j<69;j++){const w=9-j*.08;box(u-w,v-j,w*2,1,j%13?'#77707e':'#5c5664')}for(let j=0;j<8;j++)box(u-3.6+j*.45,v-69-j,7-j*.9,1,'#948c9c');box(u-5,v-65,2,60,'#948c9c')},
 tigela(u,v,t,o){oval(u,v,15,5,'#08101f77');box(u-5,v-11,11,11,'#6a5a4a');for(let j=0;j<9;j++)box(u-8-j*.8,v-12-j,16+j*1.6,1,j%4?'#a8906c':'#8a7454');oval(u,v-21,15,5,'#c8b088');oval(u,v-21,12,4,o.lit?'#ffd86a':'#2a2018');if(o.lit){for(let i=0;i<5;i++){const h=7+9*Math.abs(Math.sin(t/160+i*2));box(u-6+i*3,v-22-h,3,h,i%2?'#ffe89a':'#ff9a3a')}glow(u,v-27,37,'#ffb84a88')}},
 vento(u,v,t){c.strokeStyle='#c8dce8';c.lineWidth=3;c.globalAlpha=.75;c.beginPath();c.ellipse(u,v,27,11,0,0,7);c.stroke();c.lineWidth=1;for(let i=0;i<3;i++){const a=t/900+i*2.1;c.beginPath();c.ellipse(u,v,17,7,0,a,a+1.2);c.stroke()}c.globalAlpha=1;for(let i=0;i<4;i++){const k=(t/1700+i*.25)%1;box(u-17+k*34,v-7-i*5-Math.sin(k*3)*7,5,1,'#e8f4fb99')}},
 cervo(u,v,t){const s=Math.sin(t/170);oval(u,v,19,6,'#d8f0ff22');glow(u,v-24,52+5*Math.sin(t/400),'#c8ecff66');c.save();c.globalAlpha=.78;for(const [q,k] of [[-11,s],[-6,-s],[7,-s],[12,s]])box(u+q+k*2,v-15,3,15,'#d8ecf8');oval(u,v-21,17,9,'#eaf6ff');oval(u-2,v-24,13,5,'#ffffff');box(u+11,v-37,6,17,'#eaf6ff');oval(u+17,v-39,8,5,'#ffffff');box(u+18,v-40,2,2,'#4a7a9a');for(const q of [0,5]){box(u+12+q,v-55,2,13,'#fffbe8');box(u+8+q,v-53,5,2,'#fffbe8');box(u+13+q,v-49,6,2,'#fffbe8');box(u+17+q,v-54,2,6,'#fffbe8')}c.restore();for(let i=0;i<6;i++){const k=(t/1500+i/6)%1;c.globalAlpha=.6*(1-k);oval(u-17-k*26,v-13-Math.sin(i*2+k*4)*11,4+k*6,3+k*4,'#d8ecf8');c.globalAlpha=1}}
}
const oddNear=()=>(state.odd||[]).map(o=>({o,d:Math.hypot(o.x-p.x,o.y-p.y)})).filter(q=>q.o.art!=='cervo'&&q.d<=rules.riddles.range).sort((a,b)=>a.d-b.d)[0]?.o
const oddObjects=t=>(state.odd||[]).map(o=>({x:o.x,y:o.y,wide:40,paint(u,v){oddArt[o.art](Math.round(u),Math.round(v),t,o);if(o.art!=='cervo'&&oddNear()===o){title(u,v+17,o.label?'[P] · '+o.label:'[P]',o.art.startsWith('exp')?'#ffe0a0':'#c8dce8')}}}))
function oddUse(o){oddOpen=o;send('riddle',{id:o.id})}
function oddPanel(){
 current=29;popup.hidden=false;popup.dataset.view=29;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=closePanel;close.setAttribute('aria-label','Fechar');node(popup,'p',oddText,'oddText')
 if(oddOpen?.art?.startsWith('exp')){
  const q=(state.enigmas?.expeditions||[]).find(o=>oddOpen.id.startsWith('exp-'+o.id+'-'))
  if(q){node(popup,'h3',q.title,'story-title');node(popup,'p',q.step+'/3 vestígios · '+(q.claimed?'Concluída':q.solved?'Relicário revelado':q.started?'Em exploração':'Nível '+q.level+'+'))
   if(q.fragments)node(popup,'p','Fragmentos: '+q.fragments.map(v=>v||'???').join(' · '))
   if(q.options&&oddOpen.art==='expArch'){node(popup,'p','Qual é a palavra do cartógrafo?');const row=node(popup,'div',null,'palActions');for(const word of q.options)masterButton(row,word,'riddle',{id:oddOpen.id,item:word})}
  }
  const back=node(popup,'button','Diário de expedições');back.type='button';back.onclick=()=>{realmTab=4;panel(28)};return
 }
 if(oddOpen?.art!=='tigela')return
 const now=(state.odd||[]).find(o=>o.id===oddOpen.id);if(now?.lit)return
 node(popup,'p','O que você coloca na tigela?');const row=node(popup,'div',null,'palActions');for(const [k,name,have] of [...[0,1,2,3,4,5,6].map(i=>['bag'+i,rules.items[i],p.bag[i]]),['stock0','Peixe',p.stock[0]],['stock1','Madeira',p.stock[1]]])masterButton(row,name+' · '+have,'riddle',{id:oddOpen.id,item:k},!have)
}
function syncMasters(old,request){
 for(const n of [p.masterNote]){if(n&&n.at!==masterToast){if(old&&state.now-n.at<9000)tell(n.text);masterToast=n.at}}
 const r=p.riddleNote;if(r&&r.at!==oddToast){if(old&&state.now-r.at<9000)tell(r.text);oddToast=r.at}
 const s=p.riddleTone;if(s&&s.at!==oddTone){if(old&&state.now-s.at<3000)tone([98,147,220,330,494,784][s.n],[96,146,219,329,492,780][s.n],.9);oddTone=s.at}
 if(request?.action?.op==='riddle'&&state.note&&oddOpen){oddText=state.note;if(oddOpen.art!=='pedra'){oddPanel();toast.textContent=''}}
}
