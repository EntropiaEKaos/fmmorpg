import {geoGuard} from './geodes.mjs'
import {cardGuard} from './trove.mjs'
import {mealGuard} from './field.mjs'
import {fateGuard} from './destiny.mjs'
import {strikeGuard} from './captures.mjs'
import {innerGuard} from './inner.mjs'
import {walkIn} from './together.mjs'
import {shelter} from './evolution.mjs'
import './rules.js'
const recipes=p=>rules.grimoire?.[p.job]??[]
export function prepareGrimoire(p){
 const entries=recipes(p),state=p.grimoire??{}
 const known=entries.filter(s=>Array.isArray(state.known)&&state.known.includes(s.id)).map(s=>s.id)
 p.grimoire={known,equipped:known.includes(state.equipped)?state.equipped:null}
}
const city=(p,t)=>rules.isTown(p.room)&&!p.down&&!p.out&&!p.match&&!p.queue&&t-Math.max(p.at||0,p.flash||0,p.grimContact||0)>=8000
export const usableTome=p=>!(p.match||p.out||p.down||rules.zone(p))
export function findTome(p,id){
 return p.grimoire?.equipped===id&&p.grimoire.known.includes(id)?recipes(p).find(s=>s.id===id):undefined
}
// Keep the old recipe; resina is an optional alternative to two units of the
// largest base ingredient in a chapter I tome.
function amberRecipe(s){
 if(s.chapter!==1)return null
 const primary=Object.keys(s.materials).sort((a,b)=>s.materials[b]-s.materials[a])[0]
 return {...s.materials,[primary]:s.materials[primary]-2,20:2}
}
export const chapterDone=(p,n)=>n===1?!!p.storyEldor?.completedAt:n===2?!!p.surveyEldor?.completedAt:!!p.farolRecord?.veteranBest
export function grimoireView(p,t){
 return {city:city(p,t),usable:usableTome(p),equipped:p.grimoire.equipped,
  recipes:recipes(p).map(s=>({...s,amber:amberRecipe(s),chapterDone:chapterDone(p,s.chapter),known:p.grimoire.known.includes(s.id)}))}
}
export function grimoireAction(p,{op,id,variant},t=Date.now()){
 const s=recipes(p).find(r=>r.id===id)
 if(!s)return 'Receita não pertence à sua classe.'
 if(!city(p,t))return 'Ajuste o Grimório em uma cidade, fora da fila e do combate.'
 const g=p.grimoire
 if(op==='equipTome'){
  if(!g.known.includes(s.id))return 'Aprenda este tomo primeiro.'
  g.equipped=s.id;return 'Equipado · '+s.name
 }
 if(op!=='craftTome')return 'Ação desconhecida.'
 if(g.known.includes(s.id))return 'Tomo já aprendido.'
 if(!chapterDone(p,s.chapter))return s.chapter===3?'Vença o Farol Veterano para descobrir a receita.':'Conclua primeiro o Capítulo '+(s.chapter===1?'I':'II')+'.'
 const cost=variant==='amber'?amberRecipe(s):s.materials
 if(!cost||variant!=null&&variant!=='amber')return 'Variante de receita indisponível.'
 if(p.gold<s.gold||Object.entries(cost).some(([i,n])=>!(p.bag[i]>=n)))return 'Faltam materiais ou ouro.'
 p.gold-=s.gold
 for(const [i,n] of Object.entries(cost))p.bag[i]-=n
 g.known.push(s.id)
 g.equipped??=s.id
 return 'Tomo fabricado e aprendido · '+s.name
}
export function tomeAid(caster,shot,people,t){
 if(shot.effect!=='heal'&&shot.effect!=='ward')return false
 const targets=[...people].filter(p=>!p.down&&!p.out&&rules.friend(caster,p)&&Math.hypot(p.x-shot.u,p.y-shot.v)<=shot.radius)
 targets.sort((a,b)=>Math.hypot(a.x-shot.u,a.y-shot.v)-Math.hypot(b.x-shot.u,b.y-shot.v))
 if(shot.effect==='ward'){
  const ally=targets.find(a=>a!==caster)??targets[0]
  if(ally){ally.grimWard={value:shot.ward,until:t+4000,room:ally.room};ally.blessed=t}
 }else for(const a of targets.slice(0,8)){a.hp=Math.min(rules.stats(a).hp,a.hp+shot.heal);a.blessed=t}
 return true
}
export function wardDamage(p,damage,t){
 damage=mealGuard(p,cardGuard(p,geoGuard(p,fateGuard(p,innerGuard(p,strikeGuard(p,walkIn(p,shelter(p,damage,t)),t),t),t))),t)
 const shield=p.grimWard
 if(!shield||shield.until<=t||shield.room!==p.room||!usableTome(p)||damage<=0)return damage
 delete p.grimWard
 return Math.max(1,damage-Math.min(shield.value,Math.ceil(damage*.65)))
}
