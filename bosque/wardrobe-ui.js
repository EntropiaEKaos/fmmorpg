// Aba Visual da Jornada: provador, aparências, tintas e conjuntos.
let lookSlot=0
function wardrobePanel(area){
 const W=rules.wardrobe,got=W.owned(p),add=(tag,text,cls)=>node(area,tag,text,cls),button=(at,text,op,fields,off,on)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;if(on)b.className='on';b.onclick=()=>send(op,fields);return b}
 const top=add('div',null,'lookTop'),pic=node(top,'canvas');pic.width=66;pic.height=84;pic.setAttribute('role','img');pic.setAttribute('aria-label','Seu visual');const old=c;c=pic.getContext('2d');c.imageSmoothingEnabled=false;try{sprite({...p,facing:0,gx:p.x,gy:p.y},32,72,2.1)}finally{c=old}
 const side=node(top,'div');node(side,'b',got.length+' / '+W.all.length+' aparências');node(side,'p','Toda peça que passa pela sua mochila entra na coleção para sempre. Só muda o visual, nunca os atributos.')
 const sets=node(side,'div',null,'palActions');for(let i=0;i<W.outfits;i++){if(i>=W.room(p)&&!p.outfits?.[i])continue;button(sets,'Vestir '+(i+1),'outfitUse',{i},!p.outfits?.[i]);if(i<W.room(p))button(sets,'Salvar '+(i+1),'outfitSave',{i})}
 add('h3','Peças','story-title');const tabs=add('div',null,'palActions');rules.slots.forEach((s,i)=>{const b=node(tabs,'button',s);b.type='button';if(i===lookSlot)b.className='on';b.onclick=()=>{lookSlot=i;journey(8)}})
 const now=p.visual?.[lookSlot],worn=rules.loadout(p).equipped.some(o=>o.slot===lookSlot);if(!worn)add('p','Equipe uma peça neste espaço para ver a aparência.')
 const row=add('div',null,'palActions');button(row,'Original','lookSet',{i:lookSlot,id:null},!now,!now);button(row,'Esconder','lookSet',{i:lookSlot,id:'hide'},!!now?.hide,!!now?.hide)
 const mine=got.filter(k=>W.parse(k).slot===lookSlot).sort((a,b)=>W.parse(b).rank-W.parse(a).rank),total=W.all.filter(k=>W.parse(k).slot===lookSlot).length;add('p',mine.length+' de '+total+' descobertas neste espaço.')
 const grid=add('div',null,'lookGrid');for(const key of mine){const o=W.parse(key),on=now&&!now.hide&&W.code({...now,slot:lookSlot})===key,b=button(grid,W.name(key),'lookSet',{i:lookSlot,id:key},on,on);b.style.borderLeft='5px solid '+rules.palette[o.rank]}
 add('h3','Tintas','story-title')
 for(const q of W.parts){
  add('p',q.name+' · '+(p.tint?.[q.key]!=null?W.tints[p.tint[q.key]].name:'cor original'));const line=add('div',null,'tintRow');const none=button(line,'↺','tintSet',{id:q.key,i:null},p.tint?.[q.key]==null&&!(q.key==='a'&&p.dye!=null));none.title='Cor original';none.setAttribute('aria-label',q.name+': cor original')
  W.tints.forEach((v,i)=>{const open=W.open(p,i),on=p.tint?.[q.key]===i,b=button(line,open?'':'🔒','tintSet',{id:q.key,i},!open||on,on);b.classList.add('tint');b.style.background=v.hex;b.title=v.name+(open?'':' · '+rules.unlock.text(v));b.setAttribute('aria-label',q.name+': '+b.title)})
 }
 const shut=W.tints.filter((_,i)=>!W.open(p,i));if(shut.length){const d=add('details');node(d,'summary','Como liberar mais '+shut.length+' tintas');for(const v of shut)node(d,'p',v.name+': '+rules.unlock.text(v)+' ('+Math.min(v.n,rules.unlock.measure[v.need].of(p,v.k))+'/'+v.n+')')}
}
