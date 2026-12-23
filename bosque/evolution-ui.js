// Painel de evolução (Jornada → Evolução), botão do poder de reino e seus efeitos na tela.
function evolutionPanel(area){
 const E=rules.evolution,add=(tag,text,cls)=>node(area,tag,text,cls)
 add('p','Marcos do nível 20 ao 60, poderes dos reinos e ascensão. Seu nível não tem limite; o XP necessário aumenta após o nível 10 e acelera após o 60. Os bônus desta aba não valem contra outros heróis.')
 E.marks.forEach((m,i)=>{
  const open=p.level>=m.level,pick=E.pick(p,i),box=add('div',null,'evoTier'+(open?'':' locked'))
  node(box,'b','Nível '+m.level+' · '+m.title);const row=node(box,'div',null,'evoPair')
  m.options.forEach((o,n)=>{const b=node(row,'button',null,pick===n?'chosen':'');b.type='button';node(b,'strong',(pick===n?'✓ ':'')+E.name(p,i,n));node(b,'small',o.text);b.disabled=!open||pick!=null;b.setAttribute('aria-pressed',String(pick===n));b.onclick=()=>send('evolve',{i,n})})
 })
 add('h3','Poderes dos reinos','story-title');add('p','Vença a raid de cada reino para despertar o poder. Um por vez, tecla ponto (.), recarga de '+E.cooldown/1000+' s.')
 for(const q of E.powers){const R=rules.realms.find(r=>r.key===q.realm),open=E.unlocked(p,q),on=E.power(p)===q,r=add('div',null,'row'),d=node(r,'div',q.icon+' '+q.name);d.style.color=open?q.color:'';node(d,'small',open?q.text:'Raid: '+(seaGates[q.boss]?.name||R.name)+' · '+R.name);const b=node(node(r,'div'),'button',on?'Em uso':open?'Usar':'Adormecido');b.type='button';b.disabled=on||!open;b.onclick=()=>send('powerPick',{id:q.key})}
 add('h3','Ascensão','story-title');const points=E.starPoints(p)
 add('p',p.level>60?points+(points===1?' ponto disponível':' pontos disponíveis')+'. Do nível 61 ao 160, cada nível concede um ponto; depois o nível e seus atributos básicos continuam evoluindo.':'Começa no nível 61. Cada nível até 160 concede um ponto.')
 E.stars.forEach((s,i)=>{const r=add('div',null,'row'),n=E.star(p,i),d=node(r,'div',s.name+' · '+n+'/'+E.cap);node(d,'small',s.text);const b=node(r,'button','+');b.type='button';b.setAttribute('aria-label','Investir em '+s.name);b.disabled=!points||n>=E.cap;b.onclick=()=>send('star',{i})})
 add('h3','Legado infinito','story-title');add('p','Nível '+p.level+' · Legado '+rules.progression.rank(p.level)+'. Um novo grau de reconhecimento a cada 10 níveis depois do 60; sem teto de nível. Próximo grau no nível '+(70+10*rules.progression.rank(p.level))+'.')
 const used=E.marks.filter((_,j)=>E.pick(p,j)!=null).length+E.starTotal(p)
 if(used){const b=add('button','Refazer escolhas · '+used*E.resetCost+' moedas');b.type='button';b.disabled=p.gold<used*E.resetCost;b.onclick=()=>{if(b.dataset.sure)send('evolveReset');else{b.dataset.sure=1;b.textContent='Tocar de novo para confirmar'}}}
}
let powerButton=null
function syncEvolution(old,request){
 const E=rules.evolution,q=E.power(p)
 if(!powerButton){powerButton=node(document.body,'button');powerButton.id='powerButton';powerButton.type='button';powerButton.onclick=()=>send('power');powerButton.hidden=true}
 powerButton.hidden=!q
 if(q){const left=Math.max(0,Math.ceil(((p.powerAt||0)-state.now)/1000)),text=left?String(left):q.icon;if(powerButton.textContent!==text)powerButton.textContent=text;powerButton.style.color=left?'#8fa3b0':q.color;powerButton.style.borderColor=q.color;powerButton.setAttribute('aria-label',q.name+(left?' · '+left+' s':'')+' · tecla ponto');powerButton.title=q.name+' [.]'}
 const open=E.open(p)+(E.starPoints(p)?1:0);awaken.classList.toggle('ready',open>0)
 if(old&&p.level>old.level){const i=E.marks.findIndex(m=>m.level>old.level&&m.level<=p.level);if(i>=0)tell('Novo marco: '+E.marks[i].title+'. Escolha em Jornada (I) → Evolução.');else if(rules.progression.rank(p.level)>rules.progression.rank(old.level))tell('Legado '+rules.progression.rank(p.level)+' alcançado!')}
 if(current===9&&journeyTab===6&&old&&(request.action||p.level!==old.level)){const top=popup.scrollTop;journey(6);popup.scrollTop=top}
}
function drawPower(a,x,y,t){
 const f=a.powerFx;if(!f||t-f.at>Math.max(700,f.ms)||t<f.at)return
 const q=rules.evolution.powers.find(q=>q.key===f.key),k=Math.min(1,(t-f.at)/700);if(!q)return
 c.save()
 if(q.power&&k<1)for(let i=0;i<3;i++){const r=q.radius*Math.max(0,k-i*.12);c.globalAlpha=.75*(1-k);c.strokeStyle=i%2?'#ffffff':q.color;c.lineWidth=7-i*2;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,7);c.stroke()}
 else if(!q.power){c.globalAlpha=.5+.2*Math.sin(t/160);c.strokeStyle=q.color;c.lineWidth=3;c.beginPath();c.ellipse(x,y-18,25,33,0,0,7);c.stroke();glow(x,y-18,40,q.color+'55')}
 c.restore()
}
