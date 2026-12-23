// Primeira hora na tela: a fala de quem guia, a trilha de luz até o próximo passo e os botões que aparecem aos poucos.
let primerBox=null,primerSig='',primerMin=false
const primerLooks={Maia:{job:2,race:1,skin:1,hair:0,color:2},'Capitã Lia':{job:4,race:0,skin:0,hair:1,color:4},'Dona Firmina':{job:8,race:0,skin:2,hair:2,color:3}}
const primerParts={oficina:['#menus>button:nth-of-type(2)'],personagem:['#menus>button:nth-of-type(3)'],mapa:['#menus>button:nth-of-type(4)'],diario:['#diary'],jornada:['#awaken'],cronicas:['#chronicle'],mercado:['#realmMenu>button:nth-child(1)'],guildas:['#realmMenu>button:nth-child(2)'],expedicoes:['#realmMenu>button:nth-child(3)'],cidades:['#realmMenu>button:nth-child(4)'],social:['#chatDock'],reino:['#realmButton','#tieButton','#agendaButton']}
// Para onde a luz leva. Devolve um ponto do chão na sala atual, ou nada.
function primerGoal(){
 const s=rules.primer.step(p);if(!s||p.match||p.down)return null
 const near=list=>list.map(a=>({a,d:Math.hypot(a.x-p.x,a.y-p.y)})).sort((u,v)=>u.d-v.d)[0]?.a,door=to=>rules.routes.find(r=>r.from===p.room&&r.to===to)
 if(['luz','golpe','magia','colheita','maia'].includes(s.key)&&p.room)return door(0)
 if(s.key==='luz')return state.story.guide
 if(s.key==='golpe'||s.key==='magia')return near(state.mobs.filter(m=>m.h>0&&m.tier===1&&!m.sea&&!m.label))
 if(s.key==='colheita')return near(state.nodes.filter(n=>n.ready<=state.now&&n.type<2))
 if(s.key==='maia')return state.story.ready?state.story.guide:near(state.mobs.filter(m=>m.h>0&&m.tier===1&&!m.sea&&!m.label))
 if(s.key==='vila')return p.room===0?door(3):null
 if(s.key==='contrato')return p.room===3?{x:22,y:84}:p.room===0?door(3):null
 if(s.key==='sul'||s.key==='bichos'){if(p.room)return door(0);const z=rules.provinces[36].village;if(s.key==='sul'||p.y<1000)return p.y>930?z:rules.primer.onward(p)||z;return near(state.mobs.filter(m=>m.h>0&&m.way&&!rules.wild.seen(p,rules.wild.index(m.sea))))}
 return null
}
function primerObjects(t){
 const g=primerGoal();if(!g)return []
 const dx=g.x-p.x,dy=g.y-p.y,n=Math.hypot(dx,dy),list=[];if(n<34)return list
 const still=calmMotion.matches,reach=Math.min(n-18,230)
 for(let i=0;i<8;i++){const k=still?i/8:(t/2600+i/8)%1,q=16+k*reach,x=p.x+dx/n*q,y=p.y+dy/n*q;list.push({x,y,service:true,paint(u,v){const h=11+4*Math.sin(t/260+i);c.globalAlpha=Math.sin(Math.PI*Math.min(1,k*1.05))*.95;glow(u,v-h,11,'#ffe89a');box(u-1,v-h-1,3,3,'#fff8d8');c.globalAlpha=1}})}
 if(n<460)list.push({x:g.x,y:g.y,service:true,floor:true,paint(u,v){const k=still?.5:(t/1300)%1;c.strokeStyle='#ffe89a';c.lineWidth=2;c.globalAlpha=.9-.7*k;c.beginPath();c.ellipse(u,v,14+k*17,6+k*8,0,0,7);c.stroke();c.globalAlpha=1}})
 return list
}
function syncPrimer(old,request){
 const G=rules.primer
 if(!primerBox){primerBox=node(document.body,'div');primerBox.id='primerBox';primerBox.setAttribute('role','status');primerBox.hidden=true}
 for(const [key,list] of Object.entries(primerParts)){const hide=!G.shows(p,key);for(const q of list){const e=document.querySelector(q);if(e)e.classList.toggle('primerHide',hide)}}
 const s=G.step(p),pick=G.choosing(p),gift=G.gift(p),on=G.on(p);if(s){storyName.textContent=s.title;storyHint.textContent=primerGoal()?'Siga a luz dourada.':s.hint;storyCount.textContent=s.count?G.progress(p,s)+' / '+s.goal:''}else if(pick){storyName.textContent='Escolha um caminho';storyHint.textContent='Caçar, criar ou explorar';storyCount.textContent=''}
 const busy=!popup.hidden||!!state.isle?.run||!!p.match,sig=on||gift?[p.primer.n,p.primer.end,s&&G.progress(p,s),gift?.key,primerMin].join():''
 primerBox.hidden=!sig||busy;if(sig===primerSig)return
 primerSig=sig;primerBox.replaceChildren();if(!sig)return
 const who=s?.who||(p.primer.n>8?'Capitã Lia':'Maia'),face=node(primerBox,'canvas');face.width=44;face.height=44;face.setAttribute('aria-hidden','true');const back=c;c=face.getContext('2d');c.imageSmoothingEnabled=false;try{sprite({...primerLooks[who],facing:0,bag:[]},22,52,1.9)}finally{c=back}
 const body=node(primerBox,'div'),top=node(body,'div',null,'primerTop');node(top,'b',who);if(s)node(top,'small',(p.primer.n+1)+' de '+G.steps.length)
 const fold=node(top,'button',primerMin?'Abrir':'–');fold.type='button';fold.setAttribute('aria-label',primerMin?'Abrir guia':'Recolher guia');fold.onclick=()=>{primerMin=!primerMin;syncPrimer()}
 if(primerMin)return
 const acts=()=>{const row=node(body,'div',null,'palActions');if(gift){const b=node(row,'button','🎁 Receber presente','gift');b.type='button';b.onclick=()=>send('primerGift')}return row}
 if(pick){
  node(body,'p','“A fumaça vai voltar, e você já sabe o bastante para fazer do seu jeito. Por onde quer começar?”');const row=acts()
  for(const q of G.paths){const b=node(row,'button',q.name);b.type='button';b.title=q.text;b.onclick=()=>send('primerPath',{id:q.key})}
  for(const q of G.paths)node(body,'small',q.name+': '+q.text);return
 }
 if(!s){node(body,'p','Tem algo guardado para você.');acts();return}
 node(body,'p','“'+s.say+'”');node(body,'strong',s.hint)
 if(s.count&&s.goal>1){const m=node(body,'progress');m.max=s.goal;m.value=G.progress(p,s);m.setAttribute('aria-label',s.title)}
 const row=acts()
 const go={oficina:['Abrir Oficina',()=>panel(0)],peca:['Abrir Personagem',()=>panel(1)],maia:['Ver missão',()=>panel(4)],caderno:['Abrir Caderno',()=>journal(5)],contrato:p.room===3?['Falar com Lia',()=>{current=8;popup.hidden=false;city(5)}]:null}[s.key];if(go){const b=node(row,'button',go[0]);b.type='button';b.onclick=go[1]}
 const skip=node(row,'button','Já sei jogar','quiet');skip.type='button';skip.onclick=()=>{if(skip.dataset.sure)send('primerSkip');else{skip.dataset.sure=1;skip.textContent='Tocar de novo para pular'}}
}
