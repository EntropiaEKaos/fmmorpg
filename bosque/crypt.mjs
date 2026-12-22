import './rules.js'
export const CRYPT_START=1_000_000
const LIFE=12*60000, TITLE='Vigia das Raízes', LIA={x:22,y:84}
const roots=[{x:-78,y:-44},{x:-78,y:44}]
const lanterns=[{x:92,y:-51},{x:92,y:51}]
export const rootLanternRecipe=Object.freeze({0:3,2:2,4:1})
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const live=p=>p&&!p.down&&!p.out&&p.hp>0
const eligible=p=>live(p)&&p.level>=3&&!p.match&&!p.queue
const near=p=>eligible(p)&&p.room===3&&d(p,LIA)<=62

export function cryptRuns({players,stop,hub,save,damage}){
 let nextRoom=CRYPT_START
 const runs=new Map()
 const get=p=>runs.get(p.room)
 const party=r=>[...players.values()].filter(p=>p.room===r.room&&r.ids.has(p.id))
 const online=(p,t)=>live(p)&&t-p.last<=4500
 function leave(p,result){
  get(p)?.ids.delete(p.id)
  hub(p);p.room=3;p.x=LIA.x-30;p.y=LIA.y-12;stop(p)
  if(result)p.cryptLast=result
  save(p)
 }
 function boss(r,num,t){
  const count=r.ids.size
  const name=num===3?'Oráculo do Abismo':num===1?'Nó Ancestral':'Sentinela das Lanternas'
  const max=Math.ceil(((num===1?142:186)+(num===1?76:94)*(count-1))*(1+r.key*.10))
  r.boss={id:'cripta-'+num,room:r.room,tier:2,cryptBoss:true,label:name,x:num===1?-20:73,y:0,h:max,max,barrier:num!==3}
  r.stage=num;r.charge=[];r.need=num===1?2:Math.min(2,count);r.protected=0
  r.nextPulse=t+5200;r.nextAttack=t+4900
  r.attack=null;r.result=''
  if(num===2&&count===1)r.lamp=(r.lamp??-1)+1
 }
 function view(p,t){
  const r=get(p),v=p.cryptRecord
  return {key:p.ecos?.key??1,shards:p.ecos?.shards??0,eligible:p.level>=3,near:near(p),title:v?.title??null,forged:v?.lantern===true,equipped:p.cryptLantern===true,best:v?.best??{},recipe:rootLanternRecipe,canForge:v?.title===TITLE&&!v.lantern&&live(p)&&rules.isTown(p.room)&&!p.match&&!p.queue,last:p.cryptLast??null,
   active:r?.ids.has(p.id)?{key:r.key,pool:r.pool,solo:r.solo,stage:r.stage,end:r.end,name:r.boss.label,hp:r.boss.h,max:r.boss.max,barrier:r.boss.barrier,
    roots:r.stage===1?roots.map((q,i)=>({...q,ready:r.charge[i]?.until>t,near:d(p,q)<=32})):[],
    lanterns:r.stage===2?(r.solo?[lanterns[r.lamp%2]]:lanterns).map(q=>({...q,near:d(p,q)<=34})):[],
    nextPulse:r.nextPulse,protected:r.protected,result:r.result,attack:r.attack,won:r.won}:null}
 }
 function action(p,op,t,index){
  if(op==='cryptStart'){
   if(!near(p))return 'Leve um herói de nível 3 até Lia na Vila do Cedro.'
   const group=p.squad?[...players.values()].filter(a=>a.squad===p.squad):[p]
   if(group.length>3||group.some(a=>!near(a)||!online(a,t)))return 'Reúna os 1–3 aventureiros elegíveis junto a Lia.'
   const key=index==='abyss'?(p.ecos?.key||1):0
   if(key){
    if(!p.ecos?.shards||!p.cryptRecord?.title)return 'Vença a Cripta normal e reúna um fragmento.'
    p.ecos.shards--
   }
   const r={key,room:nextRoom++,ids:new Set(group.map(a=>a.id)),solo:group.length===1,end:t+LIFE,start:t,stage:1,won:false}
   runs.set(r.room,r);boss(r,1,t)
   group.forEach((a,i)=>{a.room=r.room;a.x=-119;a.y=(i-(group.length-1)/2)*24;a.hot=null;a.summon=null;a.target=null;a.cryptLast=null;stop(a)})
   return 'Cripta das Raízes · '+(r.solo?'aprendizado solo':'expedição de grupo')+'.'
  }
  if(op==='cryptForge'||op==='cryptLook'){
   if(!live(p)||!rules.isTown(p.room)||p.match||p.queue)return 'Use a Oficina em uma cidade.'
   if(p.cryptRecord?.title!==TITLE)return 'Conclua a Cripta para desbloquear a receita.'
   if(op==='cryptLook'){
    if(!p.cryptRecord.lantern)return 'Fabrique primeiro a Lanterna de Raiz.'
    p.cryptLantern=!p.cryptLantern;save(p);return p.cryptLantern?'Lanterna de Raiz equipada.':'Lanterna de Raiz guardada.'
   }
   if(p.cryptRecord.lantern)return 'A Lanterna de Raiz já foi fabricada.'
   if(Object.entries(rootLanternRecipe).some(([i,n])=>!(p.bag[i]>=n)))return 'Faltam materiais para a Lanterna de Raiz.'
   for(const [i,n] of Object.entries(rootLanternRecipe))p.bag[i]-=n
   p.cryptRecord.lantern=true;p.cryptLantern=true;save(p)
   return 'Lanterna de Raiz fabricada e equipada. Visual, sem atributos.'
  }
  const r=get(p)
  if(!r?.ids.has(p.id))return 'Você não está na Cripta.'
  if(op==='cryptLeave'){
   leave(p,r.won?'Cripta concluída.':'Você saiu da Cripta.')
   return 'De volta à Vila do Cedro.'
  }
  if(op!=='cryptRoot'||r.stage!==1||!r.boss.barrier||r.won||!live(p)||t>=r.end)return 'Nenhuma raiz pode ser separada agora.'
  if(!Number.isInteger(index)||!roots[index]||d(p,roots[index])>32)return 'Aproxime-se da raiz indicada.'
  r.charge[index]={id:p.id,until:t+(r.solo?12000:3700)}
  const a=r.charge[0],b=r.charge[1]
  if(a?.until>t&&b?.until>t&&(r.solo||a.id!==b.id)){
   r.boss.barrier=false;r.result='Raízes separadas. Ataque o Nó Ancestral!'
   return r.result
  }
  return 'Raiz contida. '+(r.solo?'Corra para a outra.':'Outro herói deve conter a outra antes que se juntem.')
 }
 function tick(t){
  for(const [room,r] of runs){
   const group=party(r),living=group.filter(p=>online(p,t))
   if(!r.ids.size||t>=r.end||!r.won&&!living.length){
    for(const p of group)leave(p,r.won?'Cripta concluída.':t>=r.end?'O tempo da Cripta se esgotou.':'O grupo caiu ou se desconectou.')
    runs.delete(room);continue
   }
   if(r.won)continue
   if(r.pool&&r.pool.until<=t)r.pool=null
   if(r.pool&&t>=r.pool.tick){
    for(const p of living)if(d(p,r.pool)<=26)damage(p,3,t)
    r.pool.tick=t+1000
   }
   if(r.stage===2&&t>=r.nextPulse){
    const spots=r.solo?[lanterns[r.lamp%2]]:lanterns
    r.protected=spots.filter(q=>living.some(p=>d(p,q)<=34)).length
    if(r.protected===r.need){
     r.boss.barrier=false;r.result='Lanternas protegidas. Ataque a Sentinela!'
    }else{
     r.boss.barrier=true;r.result='Uma lanterna apagou. Reúnam-se para o próximo pulso.'
     for(const p of living)if(!spots.some(q=>d(p,q)<=34))damage(p,r.solo?7:12,t)
    }
    if(r.solo)r.lamp++
    r.nextPulse=t+(r.solo?14000:12500)
   }
   if(r.attack&&t>=r.attack.at){
    for(const p of living)if(d(p,r.attack)<=r.attack.radius)damage(p,r.solo?9:15,t)
    if(r.key>=3)r.pool={x:r.attack.x,y:r.attack.y,until:t+4000,tick:t+1000}
    r.attack=null
   }
   if(!r.attack&&t>=r.nextAttack&&living.length){
    const p=living[Math.floor(t/2000)%living.length]
    r.attack={x:p.x,y:p.y,radius:r.key>=5?39:25,at:t+(r.key>=4?1400:1900)}
    r.nextAttack=t+(r.key>=4?4500:r.stage===1?7000:6100)
   }
  }
 }
 function hit(p,m,t){
  const r=get(p)
  if(!r?.ids.has(p.id)||r.boss!==m||m.h>0||r.won||t>=r.end)return
  if(r.stage===1){
   if(r.key>=2)for(const a of party(r))if(live(a)&&d(a,m)<50)damage(a,8,t)
   boss(r,2,t);r.nextPulse=t+7200;return}
  if(r.stage===2&&r.key===10){boss(r,3,t);return}
  r.won=true;r.end=t+45000;r.attack=null
  for(const a of party(r).filter(a=>t-a.last<=4500)){
   const record=a.cryptRecord??={};a.runs=(a.runs||0)+1
   record.title=TITLE;record.best??={}
   if(r.key){
    record.abyss=Math.max(record.abyss||0,r.key)
    a.gold=(a.gold||0)+r.key*15
    if(a.ecos)a.ecos.key=Math.max(a.ecos.key||1,Math.min(10,r.key+1))
    save(a);continue
   }
   const category=r.solo?'solo':'group'
   record.best[category]=Math.min(record.best[category]??Infinity,t-r.start)
   save(a)
  }
 }
 return {action,view,tick,hit,boss:p=>get(p)?.boss,recover(p){if(p.room>=CRYPT_START&&!rules.atSea?.(p.room)&&!get(p)?.ids.has(p.id))leave(p,'A sessão anterior da Cripta terminou.')}}
}
