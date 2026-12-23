// Agenda na tela: um botão, uma janela e os "livros" dos sistemas novos. Página nova: agendaBooks.push({key,name,pages:[{name,draw,sig}]}).
let agendaButton=null,agendaBook='hoje',agendaPage=0,agendaSig='',agendaReady=0
const agendaBooks=[{key:'hoje',name:'Hoje',pages:[{name:'Hoje',draw:agendaToday,sig:()=>JSON.stringify([agendaList(),Math.floor(state.now/20000)])}]}]
const agendaList=()=>rules.agenda.list(p,state,state.now)
// Ferramentas que toda página usa.
const pageKit=area=>{
 const add=(tag,text,cls)=>node(area,tag,text,cls),button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=typeof fn==='string'?()=>send(fn):fn;return b},actions=()=>add('div',null,'palActions')
 return {add,button,actions,head:text=>add('h3',text,'story-title'),row(name,text,color){const r=add('div',null,'row bossRow'),d=node(r,'div',name);if(color)d.style.color=color;for(const s of [text].flat())if(s)node(d,'small',s);return node(r,'div')},bar(max,value,label){const m=add('progress');m.max=max;m.value=value;m.style.width='100%';m.setAttribute('aria-label',label);return m}}
}
function agendaOpen(book,page=0){agendaBook=book;agendaPage=page;popup.scrollTop=0;panel(34)}
function agendaGo(go){
 if(go.xy){if(p.room||p.match){tell('Volte ao mundo aberto primeiro.');return}closePanel();const [x,y]=go.xy;Object.assign(cmd,{x,y,auto:null});pointerMark={x,y,time:state.now};tell('A caminho. Você pode parar quando quiser.');return}
 if(go.book)return agendaOpen(...go.book);if(go.realm!=null){realmTab=go.realm;return panel(28)}if(go.journal!=null){journalTab=go.journal;return panel(10)}if(go.journey!=null)return journey(go.journey);panel(go.panel)
}
function agendaToday(area){
 const {add,button,head,row}=pageKit(area),list=agendaList(),hour=new Date(state.now).getHours();add('p',(hour<5?'Boa madrugada':hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite')+', '+p.name+'. Aqui está o seu dia no reino. As tarefas diárias viram às '+new Date((Math.floor(state.now/86400000)+1)*86400000).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.')
 const names={agora:'Acontecendo agora',hoje:'Para fazer',breve:'Logo mais'}
 for(const when of ['agora','hoje','breve']){const part=list.filter(o=>o.when===when&&!o.done);if(!part.length){if(when==='hoje'){head(names.hoje);add('p','Tudo feito por hoje. Bom descanso!')}continue}head(names[when]);for(const o of part.sort((a,b)=>!!b.ready-!!a.ready)){const at=row(o.icon+' '+o.name,o.text,o.ready?'#baffab':when==='agora'?'#ffd86a':'');button(at,o.go.xy?'Ir':'Abrir',()=>agendaGo(o.go))}}
 const done=list.filter(o=>o.done);if(done.length){const d=add('details');node(d,'summary','Feitos · '+done.length);for(const o of done)node(d,'p','✓ '+o.name)}
}
function agendaPanel(){
 current=34;popup.hidden=false;popup.dataset.view=34;popup.replaceChildren();const close=node(popup,'button','✕');close.type='button';close.onclick=closePanel;close.setAttribute('aria-label','Fechar');node(popup,'b','Agenda');node(popup,'hr')
 const book=agendaBooks.find(b=>b.key===agendaBook)||agendaBooks[0],tabs=node(popup,'div',null,'palActions');agendaPage=Math.min(agendaPage,book.pages.length-1)
 for(const b of agendaBooks){const q=node(tabs,'button',b.name);q.type='button';if(b===book)q.className='on';q.onclick=()=>agendaOpen(b.key)}
 if(book.pages.length>1){const sub=node(popup,'div',null,'palActions agendaSub');book.pages.forEach((g,i)=>{const q=node(sub,'button',g.name);q.type='button';if(i===agendaPage)q.className='on';q.onclick=()=>agendaOpen(book.key,i)})}
 const g=book.pages[agendaPage];agendaSig=g.sig?.()||'';g.draw(node(popup,'div'))
}
const agendaRedraw=()=>{const top=popup.scrollTop,open=[...popup.querySelectorAll('details')].map(d=>d.open);agendaPanel();popup.scrollTop=top;popup.querySelectorAll('details').forEach((d,i)=>{if(open[i])d.open=true})}
function syncAgenda(old,request){
 if(!agendaButton){agendaButton=document.createElement('button');agendaButton.type='button';agendaButton.id='agendaButton';agendaButton.setAttribute('aria-keyshortcuts','\\');agendaButton.title='O seu dia no reino [\\]';agendaButton.onclick=()=>agendaOpen('hoje');document.getElementById('track').prepend(agendaButton)}
 if(state.now-agendaReady>1000){agendaReady=state.now;const list=agendaList(),n=list.filter(o=>o.ready).length;agendaButton.textContent='☰ Agenda'+(n?' · '+n:'');agendaButton.classList.toggle('ready',n>0)}
 if(current===34&&old){const book=agendaBooks.find(b=>b.key===agendaBook),typing=popup.contains(document.activeElement)&&['INPUT','SELECT'].includes(document.activeElement.tagName);if((book?.pages[agendaPage].sig?.()||'')!==agendaSig&&!typing)agendaRedraw()}
}
