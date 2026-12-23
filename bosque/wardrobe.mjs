// Guarda-roupa no servidor. Aparência descoberta fica para sempre, mesmo que a peça seja vendida ou reciclada.
import './rules.js'
import './wardrobe.js'
export function wardrobe({save}){
 const W=rules.wardrobe,last=new WeakMap(),checked=new WeakSet()
 function collect(p){
  const keys=p.pack.map(W.code),tip=keys.join('|');if(last.get(p)===tip)return
  last.set(p,tip);const got=new Set(W.owned(p)),n=got.size
  for(const key of keys)if(W.valid(key))got.add(key)
  if(got.size>n){p.looks=[...got];save(p)}
 }
 const tint=v=>{const out={};if(v&&typeof v==='object')for(const q of W.parts)if(Number.isInteger(v[q.key])&&W.tints[v[q.key]])out[q.key]=v[q.key];return out}
 const visual=v=>{const out={};if(v&&typeof v==='object')for(let s=0;s<6;s++){const o=v[s];if(o?.hide)out[s]={hide:true};else if(o&&W.valid(W.code({...o,slot:s})))out[s]={slot:s,rank:o.rank,set:o.set,kind:o.kind}}return out}
 function prepare(p){
  if(checked.has(p))return;checked.add(p)
  const got=new Set(W.owned(p).filter(W.valid));for(const o of [...(Array.isArray(p.ecos?.wardrobe)?p.ecos.wardrobe:[]),...(p.gallery||[]).filter(o=>o&&!o.trophy)])if(W.valid(W.code(o)))got.add(W.code(o))
  p.looks=[...got];if(p.tint!==undefined)p.tint=tint(p.tint)
  if(p.outfits!==undefined)p.outfits=Array.from({length:W.outfits},(_,i)=>p.outfits?.[i]?{visual:visual(p.outfits[i].visual),tint:tint(p.outfits[i].tint)}:null)
  collect(p)
 }
 function action(p,{op,i,id}){
  if(p.match||p.down||p.out)return 'Troque de visual fora de partidas e de quedas.'
  if(op==='lookSet'){
   if(!Number.isInteger(i)||i<0||i>5)return 'Espaço desconhecido.'
   if(id==null){if(p.visual)delete p.visual[i];save(p);return rules.slots[i]+': visual original.'}
   if(id==='hide'){(p.visual??={})[i]={hide:true};save(p);return rules.slots[i]+': escondido.'}
   if(!W.owned(p).includes(id)||W.parse(id).slot!==i)return 'Você ainda não descobriu esta aparência.'
   ;(p.visual??={})[i]=W.parse(id);save(p);return rules.slots[i]+': '+W.name(id)+'.'
  }
  if(op==='tintSet'){
   const q=W.parts.find(q=>q.key===id);if(!q)return 'Parte desconhecida.'
   if(i==null){if(p.tint)delete p.tint[id];if(id==='a')delete p.dye;save(p);return q.name+': cor original.'}
   if(!Number.isInteger(i)||!W.tints[i])return 'Tinta desconhecida.'
   if(!W.open(p,i))return rules.unlock.text(W.tints[i])+' para usar esta tinta.'
   ;(p.tint??={})[id]=i;save(p);return q.name+': '+W.tints[i].name+'.'
  }
  if(!Number.isInteger(i)||i<0||i>=W.outfits)return 'Conjunto desconhecido.'
  if(op==='outfitSave'){if(i>=W.room(p))return 'Sua conta guarda '+W.room(p)+' conjuntos.';p.outfits=Array.from({length:W.outfits},(_,n)=>n===i?{visual:visual(p.visual),tint:tint(p.tint)}:p.outfits?.[n]||null);save(p);return 'Conjunto '+(i+1)+' salvo.'}
  const o=p.outfits?.[i];if(!o)return 'Este conjunto está vazio.'
  p.visual=visual(o.visual);p.tint=tint(o.tint);save(p);return 'Conjunto '+(i+1)+' vestido.'
 }
 return {collect,prepare,action}
}
export const isWardrobe=op=>['lookSet','tintSet','outfitSave','outfitUse'].includes(op)
