const kitGlyphs=['⚔','♛','⬟','✥','♟','◉']
const kitKey='valdora.bolsa.v1'
let bagPrefs={}
try{bagPrefs=JSON.parse(localStorage.getItem(kitKey))||{}}catch{}
let kitTab='gear',bagDrag=null,kitDrag=null,gearScreen='gear',bagData=''
const bagWindow=document.getElementById('bagWindow')
const bagBody=document.getElementById('bagBody')
const bagPin=document.getElementById('bagPin')
const bagHandle=document.getElementById('bagHandle')
const bagToggle=document.getElementById('bagToggle')
const bagSelection=document.getElementById('bagSelection')
function kitNode(parent,tag,text='',className=''){
 const el=document.createElement(tag)
 if(className)el.className=className
 if(text)el.textContent=text
 if(tag==='button')el.type='button'
 parent.append(el);return el
}
function kitButton(parent,text,callback,className=''){
 const button=kitNode(parent,'button',text,className);button.onclick=callback;return button
}
function rememberBag(){
 try{localStorage.setItem(kitKey,JSON.stringify(bagPrefs))}catch{}
}
function placeBag(){
 if(bagWindow.hidden)return
 const r=bagWindow.getBoundingClientRect(),mobile=innerWidth<=600
 const maxX=Math.max(6,innerWidth-r.width-6),maxY=Math.max(6,innerHeight-r.height-6)
 const coords=[Number.isFinite(bagPrefs.x)?bagPrefs.x:maxX-(mobile?0:16),Number.isFinite(bagPrefs.y)?bagPrefs.y:Math.min(maxY,mobile?108:181)]
 bagWindow.style.left=Math.round(Math.max(6,Math.min(maxX,coords[0])))+'px'
 bagWindow.style.top=Math.round(Math.max(6,Math.min(maxY,coords[1])))+'px'
}
function moveBag(x,y,save=true){
 bagPrefs.x=x;bagPrefs.y=y;placeBag()
 bagPrefs.x=parseInt(bagWindow.style.left);bagPrefs.y=parseInt(bagWindow.style.top)
 if(save)rememberBag()
}
function showBag(open=bagWindow.hidden){
 if(!p)return
 if(!open&&bagWindow.contains(document.activeElement))document.activeElement.blur()
 bagWindow.hidden=!open
 bagToggle.setAttribute('aria-expanded',String(open))
 bagPrefs.open=open;rememberBag()
 if(open){syncBag(true);placeBag()}
}
function initBag(){
 bagToggle.hidden=false;bagToggle.onclick=()=>showBag()
 bagPin.onclick=()=>{
  bagPrefs.pinned=!bagPrefs.pinned;syncBagPin();rememberBag()
 }
 document.getElementById('bagClose').onclick=()=>showBag(false)
 document.getElementById('bagReset').onclick=()=>{
  delete bagPrefs.x;delete bagPrefs.y;placeBag();rememberBag()
 }
 document.querySelectorAll('[data-bag-tab]').forEach(button=>{
  button.onclick=()=>{kitTab=button.dataset.bagTab;syncBag(true)}
 })
 const dragBar=document.getElementById('bagTop')
 dragBar.onpointerdown=e=>{
  if(e.target.closest('button')&&e.target.closest('button')!==bagHandle)return
  if(e.button!==0||!e.isPrimary)return
  const r=bagWindow.getBoundingClientRect()
  bagDrag={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top}
  dragBar.setPointerCapture(e.pointerId);e.preventDefault();keys={}
 }
 dragBar.onpointermove=e=>{
  if(bagDrag?.id===e.pointerId)moveBag(e.clientX-bagDrag.dx,e.clientY-bagDrag.dy,false)
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])dragBar.addEventListener(event,e=>{
  if(bagDrag?.id===e.pointerId){bagDrag=null;rememberBag()}
 })
 bagHandle.onkeydown=e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!d)return
  const r=bagWindow.getBoundingClientRect(),step=e.shiftKey?40:12
  moveBag(r.left+d[0]*step,r.top+d[1]*step);e.preventDefault();e.stopPropagation()
 }
 window.addEventListener('resize',placeBag)
 syncBagPin()
 if(bagPrefs.pinned&&bagPrefs.open)showBag(true)
}
function syncBagPin(){
 bagPin.setAttribute('aria-pressed',String(!!bagPrefs.pinned))
 bagPin.textContent=bagPrefs.pinned?'Fixada':'Fixar'
 bagPin.title='Mantém a bolsa aberta ao recarregar e ao pressionar Esc'
}
function kitTile(parent,o,i,{equipped=false,interactive=false}={}){
 const button=kitNode(parent,interactive?'button':'div','','kit-tile')
 if(!o&&!equipped)button.setAttribute('aria-hidden','true')
 button.classList.toggle('kit-empty',!o);button.dataset.kitSlot=i
 if(o){
  button.dataset.piece=o.id;button.style.setProperty('--rarity',rules.palette[o.rank])
  const name=pieceName(o)+(o.plus?' +'+o.plus:'');if(rules.legend.eligible(o))button.title=rules.legend.text(p,o)
  button.setAttribute('aria-label',name+' · '+rules.rarity[o.rank]+(equipped?' · Equipado':''))
  if(interactive){
   button.classList.toggle('kit-selected',selected===o.id)
   button.setAttribute('aria-pressed',String(selected===o.id))
   button.onclick=()=>selectKit(o.id)
   button.draggable=!equipped
   if(!equipped){
    button.ondragstart=e=>{kitDrag=o.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',o.id)}
    button.ondragend=()=>{kitDrag=null;document.querySelectorAll('.kit-target').forEach(x=>x.classList.remove('kit-target'));syncBag()}
   }
  }
 }else if(equipped){
  button.setAttribute('aria-label',rules.slots[i]+' · Espaço vazio')
 }
 if(i>=0)kitNode(button,'span',kitGlyphs[i],'kit-icon')
 if(equipped)kitNode(button,'div',rules.slots[i],'kit-label')
 else if(o&&o.plus)kitNode(button,'div','+'+o.plus,'kit-plus')
 if(equipped){
  const fits=()=>kitDrag&&p.pack.some(v=>v.id===kitDrag&&v.slot===i)&&!p.worn.includes(kitDrag)
  button.ondragover=e=>{if(fits()){e.preventDefault();e.dataTransfer.dropEffect='move';button.classList.add('kit-target')}}
  button.ondragleave=()=>button.classList.remove('kit-target')
  button.ondrop=e=>{
   e.preventDefault();button.classList.remove('kit-target')
   if(fits()&&e.dataTransfer.getData('text/plain')===kitDrag){selected=kitDrag;invoke('equip',0,kitDrag)}
   kitDrag=null
  }
 }
 return button
}
const geoShortcut=id=>{const b=document.createElement('button');b.type='button';b.textContent='Refinar com geodos';b.onclick=()=>{geoTab=1;geoPiece=id;panel(32)};return b}
function selectKit(id){
 selected=id
 if(!bagWindow.hidden)syncBag(true)
 if(current===1&&gearScreen==='gear')panel(1)
 if(current===9&&journeyTab===0){const top=popup.scrollTop;journey();popup.scrollTop=top}
}
function renderEquipped(parent,{workshop=false}={}){
 const head=kitNode(parent,'div','','kit-hero')
 kitNode(head,'strong',p.name)
 kitNode(head,'p',rules.raceInfo(p.race).name+' · '+classes[p.job][0]+' · Nível '+p.level)
 const grid=kitNode(parent,'div','','kit-paperdoll')
 for(const [side,slots] of [ ['left',[1,2,3]],['right',[0,4,5]] ]){
  const column=kitNode(grid,'div','','kit-side kit-'+side)
  slots.forEach(i=>{
   const item=p.pack.find(o=>o.id===p.worn[i])
   kitTile(column,item,i,{equipped:true,interactive:!!item})
  })
 }
 const art=kitNode(grid,'div','','kit-portrait')
 const pic=kitNode(art,'canvas');pic.width=184;pic.height=208
 pic.setAttribute('aria-label','Retrato de '+p.name)
 const previous=c;c=pic.getContext('2d')
 try{sprite({...p,gx:p.x,gy:p.y,facing:0},92,174,5.2)}finally{c=previous}
 const s=rules.stats(p),bs=rules.battleStats(p)
 const chips=kitNode(parent,'div','','kit-stats')
 for(const [name,value] of [['Ataque',s.atk],['Vida',s.hp],['Mana',s.mp],['Armadura',bs.armor+'%']]){
  const chip=kitNode(chips,'div');kitNode(chip,'em',String(value));kitNode(chip,'div',name)
 }
 raceDetails(parent,p.race)
 const active=rules.loadout(p).sets
 kitNode(parent,'p',active.some(n=>n)?'Conjuntos: '+active.map((n,i)=>n?rules.sets[i]+' '+n+'/6':'').filter(Boolean).join(' · '):'Nenhuma peça de conjunto equipada.','kit-hint')
 const buttons=kitNode(parent,'div','','kit-actions')
 kitButton(buttons,'Abrir bolsa [F2]',()=>showBag(true))
 kitButton(buttons,'◆ Pedras',()=>{geoTab=0;panel(32)});kitButton(buttons,'✦ Legado',()=>{geoTab=3;panel(32)});kitButton(buttons,'⚖ Minha loja',()=>panel(33))
 if(!workshop){
  kitButton(buttons,'Atributos e talentos',()=>panel(1,true))
  kitButton(buttons,'Forja de conjuntos',()=>panel(9))
 }
 const item=p.pack.find(o=>o.id===selected)
 if(item){
  const detail=kitNode(parent,'div','','kit-detail')
  kitNode(detail,'p',pieceName(item)+(item.plus?' +'+item.plus:'')+' · '+rules.rarity[item.rank]);if(rules.legend.eligible(item)){kitNode(detail,'p',rules.legend.text(p,item));kitButton(detail,'Legado da arma',()=>{geoTab=3;panel(32)})}
  const equip=kitButton(detail,p.worn.includes(item.id)?'Desequipar':'Equipar',()=>invoke('equip',0,item.id));equip.dataset.kitEquip=''
  if(workshop){
   detail.append(item.plus>=9?geoShortcut(item.id):control('Refinar · '+((item.plus+1)*5)+' ouro + 1 minério','refine',0,item.id),control('Reciclar','recycle',0,item.id))
   kitNode(detail,'p','Substituir encanto · 3 essências')
   rules.affixes.forEach((v,i)=>detail.append(control(v,'enchant',i,item.id)))
   kitNode(detail,'p','Gravar runa permanente · consome 1 carga')
   ;['Fogo · ATQ','Gelo · PV','Vital · PM'].forEach((v,i)=>detail.append(control(v,'socket',i,item.id)))
  }
 }
}
function syncBag(force=false){
 if(!p||bagWindow.hidden||kitDrag)return
 const data=JSON.stringify([p.pack,p.worn,p.bag,p.stock,p.gold,p.level,p.legend,kitTab,selected])
 if(!force&&bagData===data)return
 bagData=data
 const focus=document.activeElement
 const focusId=bagBody.contains(focus)?focus.dataset.piece:null
 const oldDetails=bagSelection.querySelector('details')?.open
 const focusedEquip=bagSelection.contains(focus)&&focus.hasAttribute('data-bag-equip')
 const top=bagBody.scrollTop
 document.querySelectorAll('[data-bag-tab]').forEach(el=>el.setAttribute('aria-pressed',String(kitTab===el.dataset.bagTab)))
 document.getElementById('bagCapacity').textContent=p.pack.length+' / 36 peças'
 document.getElementById('bagGold').textContent=p.gold+' ouro'
 bagBody.replaceChildren();bagSelection.replaceChildren();bagSelection.hidden=kitTab!=='gear'
 if(kitTab==='gear'){
  const free=p.pack.filter(o=>!p.worn.includes(o.id)),worn=p.pack.length-free.length
  kitNode(bagBody,'p',free.length+' na bolsa · '+worn+' equipadas','kit-hint')
  const grid=kitNode(bagBody,'div','','kit-bag-grid')
  for(let i=0;i<36-worn;i++)kitTile(grid,free[i],free[i]?.slot??-1,{interactive:!!free[i]})
  const item=p.pack.find(o=>o.id===selected)
  const detail=kitNode(bagSelection,'div','','kit-detail')
  if(item){
   const name=kitNode(detail,'b',pieceName(item)+(item.plus?' +'+item.plus:''))
   name.style.color=rules.palette[item.rank]
   kitNode(detail,'p',rules.slots[item.slot]+' · '+rules.rarity[item.rank]+' · '+rules.sets[item.set]+(item.by?' · feita por '+item.by:''));if(rules.legend.eligible(item)){kitNode(detail,'p',rules.legend.text(p,item));kitButton(detail,'Legado da arma',()=>{geoTab=3;panel(32)})}
   const equip=kitButton(detail,p.worn.includes(item.id)?'Desequipar':'Equipar',()=>invoke('equip',0,item.id));equip.dataset.bagEquip=''
   if(innerWidth<=600){
    const more=kitNode(detail,'details');more.open=!!oldDetails;kitNode(more,'summary','Comparar atributos');const content=kitNode(more,'div')
    content.innerHTML=comparison({dataset:{piece:item.id}})
   }
  }else kitNode(detail,'p','Selecione uma peça para equipar ou comparar.')
 }else{
  const grid=kitNode(bagBody,'div','','kit-materials')
  const list=p.bag.flatMap((qty,i)=>qty?[[items[i],qty]]:[])
  p.stock.forEach((qty,i)=>{if(qty)list.push([['Peixe','Madeira'][i],qty])})
  if(!list.length)kitNode(bagBody,'p','Sem materiais ou consumíveis.')
  for(const [name,qty] of list){const row=kitNode(grid,'div',name);kitNode(row,'em','×'+qty)}
 }
 if(focusId)[...bagBody.querySelectorAll('[data-piece]')].find(el=>el.dataset.piece===focusId)?.focus({preventScroll:true})
 if(focusedEquip)bagSelection.querySelector('[data-bag-equip]')?.focus({preventScroll:true})
 bagBody.scrollTop=top
 placeBag()
}
