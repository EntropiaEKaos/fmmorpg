// O que um jogador pode saber sobre outro. É uma lista de permissão: campo novo
// no herói fica privado até ser incluído aqui de propósito.
const visible=['id','name','job','race','gender','skin','hair','color','level',
 'x','y','gx','gy','facing','room','match','team','out','down','hp','root',
 'guild','squad','banner','bounty','mount','pet','transitUntil','cartographerCape','amberBanner',
 'farolAppearance','cryptLantern','dye','familiar','look','aurora','visual','tint',
 'immortalAura','auroraTitle','postcardTitle','libraryTitle','abyssTitle','seaTitle','jadeTitle','terraTitle','umbraTitle','skyTitle','aloft','gustAt','lume','lift','emote','kin','grade','cloakOff','stand','orb','omen','astral','fateFx','opening','knot','vow','innerFx','spiritFx','powerFx','strikeFx','walking','pal','palHit','rowing','fx','at','tx','ty','flash','guard','blessed','sigil']
// Melhorias que mudam o desenho do herói. Só interessa se existem.
const shownGear=[11,12,13,17,18,19]

const near=(n,k)=>Math.round(n*k)/k

export function publicHero(p,t=Date.now()){
 const out={}
 for(const key of visible)if(p[key]!==undefined)out[key]=p[key]
 // Um décimo de passo basta para desenhar os outros. Casas a mais só gastam rede.
 out.x=near(p.x,10);out.y=near(p.y,10);out.gx=near(p.gx,1);out.gy=near(p.gy,1)
 if(p.facing!=null)out.facing=near(p.facing,100)
 const {hp,range}=rules.stats(p),{armor,ward}=rules.battleStats(p)
 out.maxHp=hp;out.reach=range;out.defense={armor,ward}
 out.bag=rules.items.map((_,i)=>shownGear.includes(i)&&p.bag[i]>0?1:0)
 const worn=(p.worn||[]).map(id=>p.pack?.find(o=>o.id===id))
 out.worn=worn.map(o=>o?o.id:null)
 out.pack=worn.filter(Boolean).map(({id,slot,rank,kind,set,plus})=>({id,slot,rank,kind,set,plus,affix:0,roll:0,sockets:[]}))
 const aura=rules.legend?.aura(p);if(aura)out.legendAura=aura
 if(p.hot)out.hot=true
 if(p.summon){const {tx,ty,hit,ninja}=p.summon;out.summon={tx,ty,hit,...(ninja?{ninja}:{})}}
 if(p.rite&&t-p.rite.t<2000){
  const {radius,color}=rules.rites(p)[p.rite.i]||{}
  out.rite={...p.rite,radius,color}
 }
 return out
}

// Vistas e textos valem até algo mudar no mundo (época). Assim, 80 jogadores
// olhando para o mesmo monstro custam uma serialização, não 80.
export function views(){
 let epoch=0
 const heroes=new WeakMap(),texts=new WeakMap()
 return {
  touch(){epoch++},
  hero(p,t){
   const hit=heroes.get(p)
   if(hit?.epoch===epoch)return hit.view
   const view=publicHero(p,t)
   heroes.set(p,{epoch,view})
   return view
  },
  text(entity){
   const hit=texts.get(entity)
   if(hit?.epoch===epoch)return hit.json
   const json=JSON.stringify(entity)
   texts.set(entity,{epoch,json})
   return json
  }
 }
}
