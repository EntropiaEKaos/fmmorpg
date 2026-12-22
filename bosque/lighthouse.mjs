const lia={room:3,x:22,y:84}
const gate={room:0,x:-113,y:5}
const valley={room:0,x:-730,y:0}
const ruins={room:0,x:-955,y:8}
const title='Expedição ao Farol'
const reward={gold:140,xp:160,title:'Sentinela de Aster'}
const minimumLevel=3
const stage=p=>p.lighthouse?.stage??0
const distance=(p,m)=>Math.hypot(p.x-m.x,p.y-m.y)
const playable=p=>!p.match&&!p.down&&!p.out
const near=(p,m,r)=>playable(p)&&p.room===m.room&&distance(p,m)<=r

export function lighthouseView(p){
 const step=stage(p),unlocked=p.level>=minimumLevel
 const point=[p.room===0?gate:lia,valley,ruins,p.room===0?gate:lia,null][step]
 const objective=['Fale com Lia na Vila do Cedro','Siga a estrada até o Vale dos Raios','Derrote o Sentinela de Aster','Volte a Lia na Vila do Cedro','Sentinela de Aster'][step]
 return {title,step,objective,reward,unlocked,minimumLevel,near:near(p,lia,62),
  pin:unlocked&&point?.room===p.room?{x:point.x,y:point.y}:null}
}

export function lighthouseAction(p,op,t,earn){
 if(p.level<minimumLevel)return 'O Farol fica disponível no nível 3.'
 if(!near(p,lia,62))return 'Aproxime-se de Lia na Vila do Cedro.'
 if(op==='startLighthouse'&&stage(p)===0){
  p.lighthouse={stage:1,startedAt:t}
  return 'Expedição iniciada · Siga a trilha para oeste.'
 }
 if(op==='finishLighthouse'&&stage(p)===3){
  Object.assign(p.lighthouse,{stage:4,completedAt:t})
  p.gold+=reward.gold;earn(p,reward.xp)
  return 'Sentinela de Aster · +140 ouro · +160 XP'
 }
 return stage(p)===4?'Recompensa já recebida.':'Conclua a etapa atual da expedição.'
}

export function reachValley(p){
 if(stage(p)!==1||!near(p,valley,52))return false
 p.lighthouse.stage=2
 return true
}

// This encounter belongs to one hero. The open-world elemental combo rules stay unchanged.
const encounters=new WeakMap()
export function lighthouseGuardian(p){
 if(stage(p)!==2||!near(p,ruins,260)){encounters.delete(p);return null}
 if(!encounters.has(p))encounters.set(p,{
  ...ruins,id:'lighthouse-guardian',label:'Sentinela de Aster',farolGuardian:true,
  h:235,max:235,tier:1,west:true,barrier:true,next:0
 })
 return encounters.get(p)
}

export function strikeGuardian(m,k,result,t){
 if(!m.barrier)return result.damage
 if(k!==0&&k!==12){
  const type=result.type,previous=m.charge
  if(previous?.until>t){
   const combo=rules.reactions.find(([a,b])=>(a===previous.type&&b===type)||(b===previous.type&&a===type))
   if(combo){
    m.barrier=false;delete m.charge
    result.combo=combo[2]+' · Barreira quebrada'
    return Math.ceil(result.damage*1.3)
   }
  }
  m.charge={type,until:t+6500};m.sigil=m.charge
 }
 return Math.max(1,Math.ceil(result.damage*.58))
}

export function winLighthouse(p,m){
 if(stage(p)!==2||encounters.get(p)!==m||m.h>0)return false
 p.lighthouse.stage=3
 encounters.delete(p)
 return true
}

export function lighthousePulse(p,t){
 const m=lighthouseGuardian(p)
 if(!m)return 0
 if(p.aloft){delete m.blast;m.next=t+1000;return 0}
 if(m.sigil?.until<=t)delete m.sigil
 if(distance(p,m)>237){delete m.blast;m.next=t+1000;return 0}
 if(!m.next)m.next=t+1500
 if(m.blast){
  if(t<m.blast.at)return 0
  m.impact={...m.blast,at:t};delete m.blast;m.next=t+4250
  return distance(p,m.impact)<=m.impact.radius?22:0
 }
 if(t>=m.next)m.blast={x:p.x,y:p.y,radius:49,at:t+1450}
 return 0
}
