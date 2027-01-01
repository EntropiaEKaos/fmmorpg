rooms[23]='Arquivo Velado'
// A estante física e o diário usam a mesma leitura autenticada pelo servidor.
const LIB_RANGE=62
let libObject=null,libPage=0,libMode='journal',libPending=false,libMessage=''
const libraryNearby=()=>(state?.library?.near||[]).filter(o=>Math.hypot(o.x-p.x,o.y-p.y)<=LIB_RANGE).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]
function libraryObjects(){
 return (state?.library?.near||[]).map(o=>({x:o.x,y:o.y,wide:24,paint(u,v){
  if(['Passagem','Inscrição','Relíquia','Selo'].includes(o.kind)){
  const color=o.on||o.solved?'#90ffc4':'#e8c387'
  oval(u,v,23,8,'#071314ab')
  if(o.kind==='Passagem'){box(u-23,v-52,46,48,'#514a50');box(u-18,v-46,36,40,'#27242f');box(u-10,v-38,20,32,'#141820');box(u-23,v-53,46,5,'#79646b')}
  else if(o.kind==='Selo'){glow(u,v-2,35,color+'55');oval(u,v-3,23,9,'#5a5360');oval(u,v-4,19,7,color);oval(u,v-4,13,4,'#2e3442')}
  else{box(u-18,v-22,36,22,'#71615b');box(u-15,v-26,30,6,'#b89978');glow(u,v-28,21,color+'66');box(u-8,v-34,16,14,color)}
  if(libraryNearby()?.id===o.id)title(u,v-58,'[P] · '+o.kind,color)
  return
 }
 const relic=o.kind==='Relicário',col=relic?'#a5deda':o.kind==='Manuscrito'?'#91bfe8':o.kind==='Grimório'?'#ba8ddd':'#eac477'
  oval(u,v,21,8,'#08191daa');box(u-6,v-20,12,20,'#483a37');box(u-4,v-20,3,18,'#806747');box(u-14,v-4,28,4,'#867459')
  box(u-19,v-25,38,6,'#674f43');box(u-18,v-26,36,3,'#b08c62')
  c.fillStyle=relic?'#22343e':'#583a36';c.beginPath();c.moveTo(u-17,v-32);c.lineTo(u,v-28);c.lineTo(u+17,v-32);c.lineTo(u+19,v-24);c.lineTo(u,v-20);c.lineTo(u-19,v-24);c.closePath();c.fill()
  c.fillStyle=relic?col:'#e9d7ae';c.beginPath();c.moveTo(u-15,v-32);c.lineTo(u-1,v-28);c.lineTo(u-1,v-22);c.lineTo(u-16,v-26);c.fill();c.beginPath();c.moveTo(u+15,v-32);c.lineTo(u+1,v-28);c.lineTo(u+1,v-22);c.lineTo(u+16,v-26);c.fill()
  for(let q=0;q<3;q++){box(u-12,v-29+q*2,8,1,'#785d4c');box(u+4,v-29+q*2,8,1,'#785d4c')}
  if(relic)glow(u,v-25,28,o.solved?'#91ffa044':'#87e8ff44')
  const near=libraryNearby();if(near?.id===o.id)title(u,v-43,(o.solved?'✓ ':o.read?'✓ ':'')+(relic?'[P] · Relicário':'[P] · Ler'),col)
 }}))
}
function libraryRequest(op,o,extra={}){
 if(libPending)return
 libPending=true;libMessage='';current=38;popup.hidden=false;popup.dataset.view=38;mobileControls.stop()
 libMode=op==='librarySolve'?'altar':'loading';if(op!=='librarySolve'){libObject=null;libPage=0}
 libraryRender();send(op,{id:o.id,...extra})
}
function libraryUse(){const o=libraryNearby();if(!o)return false;libraryRequest('libraryOpen',o);return true}
function pickLibrary(u,v){
 for(const o of state?.library?.near||[]){
  const [a,b]=project(o.x,o.y);if(Math.hypot(u-a,v-b+(o.kind==='Selo'?0:24))>27)continue
  if(Math.hypot(p.x-o.x,p.y-o.y)<=LIB_RANGE)libraryRequest('libraryOpen',o)
  else{Object.assign(cmd,{x:o.x,y:o.y,auto:null});pointerMark={x:o.x,y:o.y,time:state.now};tell('Aproxime-se e toque no livro ou pressione P.')}
  return true
 }return false
}
function libraryJournal(){libMode='journal';libPending=false;libObject=null;libMessage='';libraryRender()}
function libraryRender(){
 current=38;popup.hidden=false;popup.dataset.view=38;popup.replaceChildren()
 const button=(at,label,fn,off=false)=>{const b=node(at,'button',label);b.type='button';b.disabled=off;b.onclick=fn;return b}
 const head=node(popup,'div',null,'lib-head');node(head,'span','BIBLIOTECA VIVA DE ÉLDOR','lib-kicker')
 const close=button(head,'✕',()=>{libPending=false;closePanel()});close.setAttribute('aria-label','Fechar livro')
 if(libMode==='loading'){node(popup,'p',libMessage||'Abrindo o volume…');if(!libPending)button(popup,'Diário',libraryJournal);return}
 const facts=state?.library||{read:[],total:0,solved:0,mysteries:0}
 if(libMode==='journal'){
  node(popup,'h2','Meu diário de leitura');node(popup,'p',facts.read.length+' / '+facts.total+' volumes descobertos · '+facts.solved+' / '+facts.mysteries+' relicários')
  const progress=node(popup,'progress');progress.max=facts.total||1;progress.value=facts.read.length
  if(facts.chain){const z=facts.chain;node(popup,'p','Cadeia do Arquivo Velado: '+(z.gate?'passagem aberta':z.inscription?'inscrição lida':'siga o relato perdido após os três selos')+' · '+(Number(z.relic)+Number(z.twin))+'/2 relíquias');if(z.relic)node(popup,'p','✦ Lanterna das Memórias','lib-message');if(z.twin)node(popup,'p','✦ Selo da Concórdia','lib-message')}
  if(p.libraryTitle)node(popup,'p','▣ Guardião das Páginas · título conquistado','lib-message')
  node(popup,'p','Explore cidades, ruínas e bibliotecas. Os volumes descobertos podem ser relidos aqui; as pistas não aparecem no mapa.')
  if(!facts.read.length)node(popup,'p','Nenhum livro descoberto. Procure os púlpitos e pressione P ou toque.')
  const list=node(popup,'div',null,'lib-list');for(const b of facts.read){const item=button(list,'',()=>libraryRequest('libraryRecall',b));node(item,'b',b.title);node(item,'small',b.kind+' · '+b.place)}
  return
 }
 if(libMode==='book'&&libObject){
  const b=libObject,folio=node(popup,'div',null,'lib-folio');node(folio,'div',b.kind+' · '+b.place,'lib-small');node(folio,'h2',b.title);node(folio,'em',b.author||'Autoria desconhecida');node(folio,'p',b.pages[libPage],'lib-text');node(folio,'div',(libPage+1)+' / '+b.pages.length,'lib-pagination')
  const nav=node(popup,'div',null,'lib-nav');button(nav,'‹ Anterior',()=>{libPage--;libraryRender()},libPage===0);button(nav,'Diário',libraryJournal);button(nav,'Próxima ›',()=>{libPage++;libraryRender()},libPage===b.pages.length-1)
  return
 }
 if(libMode==='altar'&&libObject){
  const a=libObject;node(popup,'h2',a.title);node(popup,'p',a.hints);node(popup,'p',a.read+' / '+a.total+' registros encontrados'+(a.language?' · Léxico Nhar-Ssil incompleto':''))
  if(!a.gate)node(popup,'p',a.solved?'✓ Relicário aberto.':a.reward[0]+' ouro · '+a.reward[1]+' XP')
  if(libMessage)node(popup,'p',libMessage,'lib-message')
  if(!a.solved){const field=node(popup,'input');field.type='text';field.maxLength=96;field.placeholder=a.gate?'Palavra da inscrição':'Três palavras separadas por espaços';field.setAttribute('aria-label','Palavras do relicário');field.disabled=!a.ready||libPending
   const submit=()=>{if(field.value.trim())libraryRequest('librarySolve',a,{answer:field.value})}
   field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();submit()}}
   button(popup,'Sussurrar',submit,!a.ready||libPending)
  }
  button(popup,'Diário de leitura',libraryJournal)
 }
}
function syncLibrary(old,request){
 if(old&&!old.libraryChain?.twin&&p.libraryChain?.twin){
  tell('✦ Selo da Concórdia: dupla de leitores premiada!')
  if(current===38){libMessage='✦ Selo da Concórdia conquistado! Veja seu diário.';libraryRender()}
 }
 const op=request?.action?.op
 if(!['libraryOpen','libraryRecall','librarySolve'].includes(op))return
 libPending=false;if(current!==38)return
 const r=state.libraryRead||{note:state.note||'Não foi possível abrir agora.'}
 if(r.close){closePanel();return}
 libMessage=r.note||''
 if(r.book){libObject=r.book;libPage=0;libMode='book'}
 else if(r.altar){libObject=r.altar;libMode='altar'}
 libraryRender()
}

function archiveFloor(){
 if(p.room!==23)return
 const [u,v]=project(0,0)
 c.save();c.strokeStyle='#b59adc7a';c.lineWidth=2;c.beginPath();c.ellipse(u,v,102,40,-.03,0,Math.PI*2);c.stroke()
 c.strokeStyle='#e0c58f66';c.beginPath();c.ellipse(u,v,89,33,-.03,0,Math.PI*2);c.stroke()
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=u+102*Math.cos(a),y=v+40*Math.sin(a);box(Math.round(x)-2,Math.round(y)-2,4,4,i%2?'#b594df':'#e8c58b')}
 c.restore()
}
