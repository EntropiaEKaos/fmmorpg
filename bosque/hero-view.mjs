// O que um jogador pode saber sobre outro. É uma lista de permissão: campo novo
// no herói fica privado até ser incluído aqui de propósito.
const visible=['id','name','job','race','skin','hair','color','level',
 'x','y','gx','gy','facing','room','match','team','out','down','hp','root',
 'guild','squad','banner','bounty','mount','pet','transitUntil','cartographerCape','amberBanner',
 'farolAppearance','cryptLantern','dye','familiar','look','aurora','visual','tint',
 'seaTitle','jadeTitle','terraTitle','umbraTitle','skyTitle','aloft','gustAt','lume','lift','emote','kin','grade','cloakOff','stand','rod','guise','coat','cargo','seeker','orb','omen','astral','fateFx','opening','knot','vow','innerFx','spiritFx','powerFx','strikeFx','walking','pal','palHit','rowing','fx','at','tx','ty','flash','guard','blessed','sigil']
// Melhorias que mudam o desenho do herói. Só interessa se existem.
const shownGear=[11,12,13,17,18,19]

const near=(n,k)=>Math.round(n*k)/k

// Encapuzado do Último de Pé: todos iguais, sem nome, nível, classe nem equipamento.
function hooded(p){return {id:p.id,name:'Encapuzado',hood:true,job:0,race:0,skin:0,hair:0,color:0,level:1,x:near(p.x,10),y:near(p.y,10),gx:near(p.x,1),gy:near(p.y,1),room:p.room,match:p.match,team:p.team,out:p.out,down:p.down,hp:p.hp/rules.stats(p).hp,maxHp:1,reach:0,defense:{armor:0,ward:0},bag:rules.items.map(()=>0),worn:Array(6).fill(null),pack:[],at:p.at,tx:p.tx,ty:p.ty,fx:0,flash:p.flash}}

export function publicHero(p,t=Date.now()){
 if(p.hood)return hooded(p)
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
 if(p.hot)out.hot=true
 if(p.summon){const {tx,ty,hit}=p.summon;out.summon={tx,ty,hit}}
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
