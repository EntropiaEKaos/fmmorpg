// Coliseu e relógio dos chefes na tela: arena, criaturas, placar das quatro salas e páginas do painel Reino.
let bellaBox=null,bellaSig='',bellaToast=0,bossToast=0,bellaPageSig='',bellaPick=null
const untilText=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?h+' h '+String(m).padStart(2,'0')+' min':m?m+':'+String(s%60).padStart(2,'0'):s+' s'}
function drawBella(a,x,y,t){
 const boss=a.bella===3,z=rules.provinces[a.show],lunge=t-(a.hitAt||0)<220?(p.x*.84-p.y*.54>a.x*.84-a.y*.54?6:-6):0
 if(boss){const hurt=t-(a.flash||0)<130,n=rules.colossi[z.colossus],{image,foot}=landArt.colossus(n,t+a.x);oval(x,y,45,13,'#08101f88');glow(x,y-38,62,n.colors[2]+'44');c.save();c.translate(x+lunge,y);c.scale((lunge<0?1:-1)*.72,.72);if(hurt)c.filter='brightness(1.8)';landScene.paint(image,0,0,foot);c.restore();title(x,y-106,a.label,n.colors[2]);box(x-39,y-101,78,6,ink);box(x-38,y-100,76*Math.max(0,a.h)/a.max,4,n.colors[2]);return}
 landBeast({...a,atlas:a.show,variant:a.bella,colossus:false,flash:a.flash||0},x+lunge,y,t)
}
function bellaObjects(t){
 const list=[]
 if(state.hall){
  // Arquibancada: bandeiras das quatro salas e braseiros na borda.
  const hue=['#e8c050','#5ab8ff','#ff6855','#7ade8a'];for(let i=0;i<10;i++){const a=i*.628+.31,x=232*Math.cos(a),y=134*Math.sin(a),q=i%4;list.push({x,y,service:true,paint(u,v){oval(u,v,12,4,'#08101f77');if(i%2){box(u-2,v-59,4,59,'#5a3a24');for(let j=0;j<31;j++)box(u-10+Math.round(Math.sin(t/240+j*.16+i)*j*.07),v-57+j,21-(j>24?(j-24)*2:0),1,j%31<3?'#fff0c0':hue[q])}else{box(u-7,v-17,15,17,'#6a6478');box(u-10,v-21,21,5,'#8a8498');for(let j=0;j<4;j++){const h=7+8*Math.abs(Math.sin(t/150+j*2+i));box(u-7+j*4,v-21-h,3,h,j%2?'#ffd84a':'#ff6a2c')}glow(u,v-27,27,'#ff9a3a66')}}})}
 }
 return list
}
function hourMini(ctx,w,h,x,y,z){if(p.room||!state.hourly?.live)return;const b=rules.hourly.bosses[state.hourly.live.i];ctx.fillStyle='#ff6a5a';ctx.font='bold 14px Arial';ctx.fillText('☠',w/2+(b.x-x)/z-7,h/2+(b.y-y)/z+5)}
function syncBella(old,request){
 const B=rules.bella,t=state.now;for(const [n,seen,set] of [[p.bellaNote,bellaToast,v=>bellaToast=v],[p.bossNote,bossToast,v=>bossToast=v]])if(n&&n.at!==seen){if(old&&t-n.at<8000)tell(n.text);set(n.at)}
 if(!bellaBox){bellaBox=node(document.body,'div');bellaBox.id='bellaBox';bellaBox.setAttribute('role','status');bellaBox.hidden=true}
 const v=state.hall,sig=v?JSON.stringify([Math.ceil((v.until-t)/1000),v.stage,v.round,v.fight,v.combo,v.halls]):'';bellaBox.hidden=!v
 if(v&&sig!==bellaSig){bellaBox.replaceChildren();const S=B.stages[v.stage];node(bellaBox,'b',(v.fight?'Rodada ':'Prepare-se · rodada ')+Math.min(S.rounds,v.fight?v.round:v.round+1)+'/'+S.rounds+' · '+untilText(v.until-t));node(bellaBox,'span',['Primeira etapa: duas salas avançam','Segunda etapa: uma sala avança','Final: faça o maior placar'][v.stage]);const d=node(bellaBox,'div',null,'halls'),top=Math.max(1,...v.halls.map(h=>h.score));for(const h of v.halls){const r=node(d,'div',null,(h.me?'me ':'')+(h.in?'':'off'));node(r,'span',h.name);const m=node(r,'progress');m.max=top;m.value=h.score;m.setAttribute('aria-label','Pontos de '+h.name);node(r,'strong',String(h.score))}
  if(v.combo>1)node(bellaBox,'em','Sequência ×'+(1+v.combo*B.combo.step).toFixed(2).replace('.',','));const b=node(bellaBox,'button','Sair');b.type='button';b.onclick=()=>{if(b.dataset.sure)send('bellaLeave');else{b.dataset.sure=1;b.textContent='Sair mesmo?'}}}
 bellaSig=sig;if(v)document.querySelector('header h2').textContent='Coliseu de Bellara'
 if(current===28&&realmTab>5&&old&&bellaKey()!==bellaPageSig&&!popup.contains(document.activeElement?.closest?.('select'))){const top=popup.scrollTop;realmPanel();popup.scrollTop=top}
}
const bellaKey=()=>JSON.stringify([state.sign,state.bella,state.hourly?.live&&[state.hourly.live.i,Math.round(state.hourly.live.h*20),state.hourly.live.n],state.hourly?.last,p.laurels,p.bellaGot,rules.bella.open(state.now),Math.floor(state.now/10000)])
function hourPage(area){
 const H=rules.hourly,t=state.now,v=state.hourly||{last:{}},add=(tag,text,cls)=>node(area,tag,text,cls);bellaPageSig=bellaKey();add('h3','⏰ Relógio dos chefes','story-title');add('p','Um chefe chega a cada 30 minutos, na hora cheia e na meia. Ele fica '+H.stay/60000+' minutos. Quanto mais gente luta, mais vida ele tem, e todos que lutaram ganham o prêmio.')
 const list=H.bosses.map(b=>({b,live:v.live?.i===b.i,at:H.next(b,t)})).sort((a,z)=>z.live-a.live||a.at-z.at)
 for(const {b,live,at} of list){const z=rules.provinces[b.place],q=H.prize(b),r=add('div',null,'row bossRow'),d=node(r,'div',(live?'☠ ':'')+b.name);node(d,'small',z.name+' · nível sugerido '+b.level+'+');node(d,'small',live?'Está lá agora: '+Math.ceil(v.live.h*100)+'% da vida, '+v.live.n+(v.live.n===1?' herói':' heróis')+' na luta. Vai embora em '+untilText(v.live.end-t)+'.':'Chega às '+new Date(at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+', em '+untilText(at-t)+'.');node(d,'small','Prêmio: '+q.gold+' ouro e geodos '+q.geo.map(k=>rules.geo.kinds[k].name).join(' e ')+(v.last?.[b.key]?' · última vitória: '+v.last[b.key]:''));const a=node(node(r,'div'),'button','Ir');a.type='button';a.disabled=!!p.room;a.onclick=()=>{closePanel();Object.assign(cmd,{x:b.x,y:b.y+70,auto:null});pointerMark={x:b.x,y:b.y+70,time:t}}}
 add('p','O maior dano ganha um geodo a mais. Você já ajudou a vencer '+(p.bossWins||0)+'.')
}
function bellaPage(area){
 const B=rules.bella,t=state.now,v=state.bella||{board:[],themes:B.usual},add=(tag,text,cls)=>node(area,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b},row=(name,text)=>{const r=add('div',null,'row'),d=node(r,'div',name);if(text)node(d,'small',text);return node(r,'div')};bellaPageSig=bellaKey()
 add('h3','◈ Coliseu de Bellara','story-title');add('p','Quatro salas lutam ao mesmo tempo, cada uma com até '+B.size+' heróis. Ninguém fere ninguém: vence quem soma mais pontos matando criaturas.')
 const at=B.start(t),open=B.open(t),in_=state.sign&&!state.sign.out,box=add('div',null,'geoAge');node(box,'strong','Próxima partida em '+untilText(at-t));node(box,'small',(open?'Inscrições abertas':'As inscrições abrem 5 minutos antes')+(state.sign?' · '+state.sign.n+(state.sign.n===1?' inscrito':' inscritos'):'')+'. Uma partida por hora, aos '+B.minute+' minutos.');button(box,in_?'Cancelar inscrição':'Inscrever-se',()=>send('bellaSign'),!open||p.level<B.level);if(p.level<B.level)node(box,'small','Pede nível '+B.level+'.')
 for(const s of ['Etapa 1: quatro salas, três rodadas de '+B.round/1000+' s. As duas melhores ficam.','Etapa 2: mais três rodadas. Só a melhor fica.','Final: duas rodadas para fechar o placar.','Matar em sequência multiplica os pontos, até ×'+(1+B.combo.most*B.combo.step)+'. O campeão de cada rodada vale '+B.boss.points+'.','Quem cai volta na rodada seguinte. Quem está em grupo fica na mesma sala. Salas vazias recebem equipes do reino.'])add('p',s)
 add('h3','Criaturas desta semana','story-title');if(v.lead){bellaPick??=[...v.themes];const d=add('div',null,'palActions');bellaPick.forEach((k,i)=>{const s=node(d,'select');s.setAttribute('aria-label','Etapa '+(i+1));for(const q of B.themes)node(s,'option',(i+1)+'. '+q.name).value=q.key;s.value=k;s.onchange=()=>bellaPick[i]=s.value});button(d,'Definir',()=>send('bellaThemes',{list:bellaPick}))}else add('p',v.themes.map((k,i)=>(i+1)+'. '+B.theme(k).name).join(' · ')+(v.crown?' · escolha de '+v.crown:'')+'.')
 add('p','A melhor guilda da semana, com pelo menos '+B.crownSize+' membros na sala, ganha a coroa ◈ e o líder dela escolhe as criaturas da semana seguinte.')
 add('h3','Placar da semana','story-title');const o=add('ol',null,'towerRank');for(const r of v.board)node(o,'li',r.name+' · '+r.score,r.guild&&r.guild===p.guild?'me':'');if(!v.board.length)node(o,'li','Vago');if(v.best)add('p','Recorde: '+v.best.name+', '+v.best.score+'. Seu melhor: '+(p.bellaBest||0)+'.')
 add('h3','Louros · '+B.laurels(p),'story-title');add('p','Etapa 1 dá '+B.prize[0].laurels+', etapa 2 dá '+B.prize[1].laurels+' e a vitória, '+B.prize[2].laurels+', nas '+B.paid+' primeiras partidas do dia.');for(const s of B.shop){const got=B.got(p).includes(s.id);button(row(s.name,s.price+' louros'),got?'Seu':'Trocar',()=>send('bellaBuy',{id:s.id}),got||B.laurels(p)<s.price)}
}
