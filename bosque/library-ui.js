// A estante física e o diário usam a mesma leitura autenticada pelo servidor.
const LIB_RANGE=62
let libObject=null,libPage=0,libMode='journal',libPending=false,libMessage=''
const libraryNearby=()=>(state?.library?.near||[]).filter(o=>Math.hypot(o.x-p.x,o.y-p.y)<=LIB_RANGE).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]
function libraryObjects(){
 return (state?.library?.near||[]).map(o=>({x:o.x,y:o.y,wide:24,paint(u,v){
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
  const [a,b]=project(o.x,o.y);if(Math.hypot(u-a,v-b+24)>23)continue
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
  node(popup,'p',a.solved?'✓ Relicário aberto.':a.reward[0]+' ouro · '+a.reward[1]+' XP')
  if(libMessage)node(popup,'p',libMessage,'lib-message')
  if(!a.solved){const field=node(popup,'input');field.type='text';field.maxLength=96;field.placeholder='Três palavras separadas por espaços';field.setAttribute('aria-label','Palavras do relicário');field.disabled=!a.ready||libPending
   const submit=()=>{if(field.value.trim())libraryRequest('librarySolve',a,{answer:field.value})}
   field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();submit()}}
   button(popup,'Sussurrar',submit,!a.ready||libPending)
  }
  button(popup,'Diário de leitura',libraryJournal)
 }
}
function syncLibrary(old,request){
 const op=request?.action?.op
 if(!['libraryOpen','libraryRecall','librarySolve'].includes(op))return
 libPending=false;if(current!==38)return
 const r=state.libraryRead||{note:state.note||'Não foi possível abrir agora.'}
 libMessage=r.note||''
 if(r.book){libObject=r.book;libPage=0;libMode='book'}
 else if(r.altar){libObject=r.altar;libMode='altar'}
 libraryRender()
}
