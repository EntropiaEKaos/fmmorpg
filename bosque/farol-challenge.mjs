import {CRYPT_START} from "./crypt.mjs"
const WEEK=7*24*60*60*1000
const MONDAY=4*24*60*60*1000
const LIMIT=12*60*1000
const names=['Tempestade de Aster','Focos da Vigília']
const title='Guardião do Farol'
const lia={x:22,y:84}
const focus=[{x:0,y:-61},{x:0,y:61}]
const modifier=mode=>mode===0?'Ritual da Centelha':'Focos Errantes'
const focusAt=(f,t)=>{
 if(!f.mobile)return {...f}
 const progress=Math.max(0,Math.min(1,(t-f.start)/(f.at-f.start)))
 return {...f,x:f.x+(f.toX-f.x)*progress,y:f.y+(f.toY-f.y)*progress}
}
const activeAppearance=p=>p.farolRecord?.veteranBest?'aurora':true
const access=p=>p.lighthouse?.stage===4
const alive=p=>!p.down&&!p.out
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const near=p=>alive(p)&&!p.match&&!p.queue&&p.room===3&&distance(p,lia)<=62

export function farolWeek(t){
 const key=Math.floor((t-MONDAY)/WEEK)
 return {key,mode:key%2===0?0:1,ends:MONDAY+(key+1)*WEEK}
}
export function farolChallenge({players,stop,hub,save,damage}){
 const runs=new Map()
 let nextRoom=1000
 const online=()=>[...players.values()]
 const members=r=>online().filter(p=>p.room===r.room&&r.ids.includes(p.id))
 const runFor=p=>runs.get(p.room)
 const detach=(p,last)=>{
  if(last)p.farolLast=last
  hub(p)
  p.room=3;p.x=lia.x-30;p.y=lia.y-12;stop(p);save(p)
 }
 function recover(p){
  if(p.room>=1000&&p.room<CRYPT_START&&!runFor(p)?.ids.includes(p.id))detach(p,'A sessão anterior do Farol terminou.')
 }
 function complete(r,t){
  r.won=true;r.end=t+45000;r.boss.blast=null;r.ritual=null
  for(const p of members(r)){
   const record=p.farolRecord??={};p.runs=(p.runs||0)+1
   const elapsed=t-r.started
   record.title=title
   if(r.veteran){
    record.veteranBest??={}
    record.veteranBest[r.mode]=Math.min(record.veteranBest[r.mode]??Infinity,elapsed)
    if(p.farolAppearance!==false)p.farolAppearance='aurora'
   }else{
    record.best??={}
    record.best[r.mode]=Math.min(record.best[r.mode]??Infinity,elapsed)
    p.farolAppearance??=true
   }
   record.wonAt=t
   save(p)
  }
 }
 function fortify(r){
  r.boss.barrier=true;r.mark=null;r.seals=0;r.focus=null
 }
 function strike(p,m,k,result,t){
  const r=runFor(p)
  if(!r||r.boss!==m||r.won||t>=r.end||!r.ids.includes(p.id)||m.h<=0)return 0
  if(m.barrier){
   if(r.mode===0&&k!==0&&k!==12&&(result.type===2||result.type===3))charge(r,result.type,t)
   if(m.barrier)return 0
  }
  // The second defense phase can't be skipped by an unusually strong hit.
  let applied=Math.min(m.h,Math.max(0,result.damage))
  const threshold=Math.floor(m.max*.55)
  if(!r.second&&m.h-applied<=threshold){
   applied=m.h-threshold;r.second=true;fortify(r)
  }
  return applied
 }
 function charge(r,element,t){
  const previous=r.mark
  if(previous&&previous.until>t&&previous.type!==element){
   r.boss.barrier=false;r.mark=null;return true
  }
  r.mark={type:element,until:t+6500};return false
 }
 function action(p,op,t){
  const r=runFor(p)
  if(op==='farolStart'||op==='farolVeteran'){
   const veteran=op==='farolVeteran'
   if(veteran&&!p.farolRecord?.title)return 'Vença um Desafio normal do Farol primeiro.'
   if(!access(p))return 'Conclua a Expedição ao Farol primeiro.'
   if(!near(p))return 'Reúna seu grupo vivo junto de Lia na Vila do Cedro.'
   if(p.farolStartAfter>t)return 'Aguarde alguns segundos antes de tentar novamente.'
   const group=p.squad?online().filter(a=>a.squad===p.squad):[p]
   if(group.length>3)return 'O Farol aceita de 1 a 3 participantes.'
   if(veteran&&group.some(a=>!a.farolRecord?.title))return 'Todos precisam ter vencido um Desafio normal.'
   if(group.some(a=>!near(a)||!access(a)||t-a.last>4000))return 'Todos precisam estar junto de Lia, fora da fila e com a expedição concluída.'
   let room=null
  for(let n=0;n<CRYPT_START-1000;n++){
   const candidate=nextRoom;nextRoom=candidate===CRYPT_START-1?1000:candidate+1
   if(!runs.has(candidate)){room=candidate;break}
  }
  if(room===null)return 'O Farol está lotado. Tente novamente em instantes.'
  const week=farolWeek(t),max=330+180*(group.length-1)
   const boss={id:'farol-desafio',room,x:76,y:0,h:max,max,tier:3,farolGuardian:true,challenge:true,label:'Sentinela de Aster',barrier:true}
   const run={room,started:t,end:t+LIMIT,mode:week.mode,veteran,boss,ids:group.map(a=>a.id),nextBlast:t+1400,nextFocus:t+2000,nextRitual:t+16000,seals:0,focusIndex:0,second:false}
   runs.set(room,run)
   group.forEach((a,i)=>{
    a.room=room;a.x=-100;a.y=(i-(group.length-1)/2)*32
    a.farolStartAfter=t+10000
    a.farolLast=null;a.target=null;a.summon=null;a.hot=null;stop(a)
   })
   return 'Farol · '+(veteran?modifier(week.mode):names[week.mode])+' iniciado!'
  }
  if(op==='farolAppearance'){
   if(!p.farolRecord?.title)return 'Conquiste o desafio para usar a insígnia.'
   p.farolAppearance=p.farolAppearance?false:activeAppearance(p);save(p)
   return p.farolAppearance?'Insígnia exibida.':'Insígnia ocultada.'
  }
  if(!r||!r.ids.includes(p.id))return 'Você não está num desafio do Farol.'
  if(op==='farolLeave'){
   const i=r.ids.indexOf(p.id);r.ids.splice(i,1);detach(p,r.won?'Desafio concluído.':'Você deixou o desafio.')
   return 'De volta à Vila do Cedro.'
  }
  if(op==='farolInterrupt'){
   if(r.won||!r.ritual||t>=r.ritual.at)return 'Nenhum ritual pode ser interrompido agora.'
   if(!alive(p)||distance(p,r.boss)>60)return 'Chegue perto do Sentinela para interromper.'
   r.ritual=null;r.ritualResult='Ritual interrompido!'
   return r.ritualResult
  }
  if(op!=='farolIce'&&op!=='farolLightning')return
  if(r.won||r.mode!==0||!r.boss.barrier)return 'A barreira elemental não está ativa.'
  if(!alive(p)||distance(p,r.boss)>195)return 'Aproxime-se do Sentinela.'
  if(p.farolRuneAfter>t)return 'A lente está recarregando.'
  p.farolRuneAfter=t+1700
  return charge(r,op==='farolIce'?2:3,t)?'Barreira rompida · Ataquem!':'Elemento aplicado · Alterne Gelo e Raio.'
 }
 function tick(t){
  for(const [room,r] of runs){
   const group=members(r)
   if(!group.length||t>=r.end||!r.won&&group.every(p=>!alive(p))){
    const result=r.won?'Desafio concluído.':!group.length||t>=r.end?'O tempo do Farol se esgotou.':'O grupo caiu no Farol.'
    for(const p of group)detach(p,result)
    runs.delete(room);continue
   }
   if(r.won)continue
   const b=r.boss
   if(b.h<=0){complete(r,t);continue}
   const living=group.filter(alive)
   if(r.mode===1&&b.barrier){
    if(r.focus&&t>=r.focus.at){
     const pulse=focusAt(r.focus,r.focus.at)
     const protectedFocus=living.some(p=>distance(p,pulse)<=pulse.radius)
     if(protectedFocus)r.seals++
     else r.seals=0
     r.focusResult=protectedFocus?'Foco protegido!':'Foco perdido. Proteja dois seguidos.'
     if(r.seals>=2){b.barrier=false;r.focusResult='Barreira rompida · Ataquem!'}
     r.focus=null;r.nextFocus=t+750
    }
    if(!r.focus&&b.barrier&&t>=r.nextFocus){
     const index=r.focusIndex++%focus.length
     r.focus=r.veteran?{x:focus[index].x-54,y:focus[index].y-14,toX:58,toY:focus[index].y+18,mobile:true,start:t,radius:30,at:t+5500}:
      {...focus[index],radius:33,at:t+5200}
    }
   }
   if(r.veteran&&r.mode===0){
    if(r.ritual&&t>=r.ritual.at){
     for(const p of living)if(distance(p,b)<=105)damage(p,24,t)
     if(!b.barrier)b.h=Math.min(r.second?Math.floor(b.max*.55):b.max,b.h+Math.ceil(b.max*.06))
     r.ritual=null;r.ritualResult='Ritual completo · o Sentinela recupera energia fora da barreira.'
    }else if(!r.ritual&&t>=r.nextRitual){
     r.ritual={x:b.x,y:b.y,at:t+3800}
     r.ritualResult=null;r.nextRitual=t+17000
    }
   }
   if(b.blast){
    if(t<b.blast.at)continue
    for(const p of living)if(distance(p,b.blast)<=b.blast.radius)damage(p,r.second?26:18,t)
    b.impact={...b.blast,at:t};b.blast=null;r.nextBlast=t+(r.second?4500:5400)
   }else if(t>=r.nextBlast){
    const target=living[Math.floor((t-r.started)/1000)%living.length]
    b.blast={x:target.x,y:target.y,radius:39,at:t+1700}
   }
  }
 }
 function view(p,t){
  const weekly=farolWeek(t),r=runFor(p)
  return {unlocked:access(p),near:near(p),rotation:names[weekly.mode],rotationEnds:weekly.ends,modifier:modifier(weekly.mode),unlockedVeteran:!!p.farolRecord?.title,
   veteranBest:names.map((_,i)=>p.farolRecord?.veteranBest?.[i]??null),aurora:!!p.farolRecord?.veteranBest,
   title:p.farolRecord?.title??null,best:names.map((_,i)=>p.farolRecord?.best?.[i]??null),appearance:!!p.farolAppearance,last:p.farolLast??null,
   active:r?{name:r.veteran?modifier(r.mode):names[r.mode],mode:r.mode,veteran:r.veteran,won:!!r.won,end:r.end,hp:r.boss.h,max:r.boss.max,barrier:r.boss.barrier,
    mark:r.mark?.until>t?r.mark.type:null,lensReady:alive(p)&&distance(p,r.boss)<=195&&!(p.farolRuneAfter>t),focus:r.focus?focusAt(r.focus,t):null,seals:r.seals,focusResult:r.focusResult??null,
    ritual:r.ritual??null,canInterrupt:!!r.ritual&&t<r.ritual.at&&alive(p)&&distance(p,r.boss)<=60,ritualResult:r.ritualResult??null}:null}
 }
 function win(p,m,t){
  const r=runFor(p)
  if(r&&m===r.boss&&!r.won&&m.h<=0&&t<r.end)complete(r,t)
 }
 const boss=p=>runFor(p)?.boss
 return {action,boss,recover,strike,tick,view,win}
}
