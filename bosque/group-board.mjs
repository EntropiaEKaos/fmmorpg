import './rules.js'
const activities=Object.freeze({
 farol:{name:'Farol em modo Desafio',eligible:p=>p.lighthouse?.stage===4},
 veteran:{name:'Farol Veterano',eligible:p=>p.lighthouse?.stage===4&&!!p.farolRecord?.best&&Object.values(p.farolRecord.best).some(Number.isFinite)},
 crypt:{name:'Cripta das Raízes',eligible:p=>p.level>=3},
 concordia:{name:'Prova da Concórdia · Vila Candeia',eligible:p=>p.level>=8},
 fortaleza:{name:'Fortaleza dos Condenados · Vila Candeia',eligible:p=>p.level>=12}
})
const roles=Object.freeze(['Qualquer papel','Vanguarda','Cura','Dano'])
const POST=10*60_000,REQUEST=2*60_000,INVITE=60_000,READY=45_000
export const isMural=op=>['muralPost','muralClose','muralApply','muralCancel','muralInvite','muralDecline','muralReadyStart','muralReady'].includes(op)
export const inRecruitment=(p,t)=>!!p&&t-p.last<=5000&&!p.down&&!p.out&&!p.match&&!p.queue&&(p.room<15||rules.isCapital(p.room)||rules.inRealm?.(p.room))&&!rules.zone(p)
export function groupBoard({group,find,leader,create,blocked,limit}){
 const posts=new Map(),checks=new Map()
 const own=p=>posts.get(p.squad)
 const playable=(p,id)=>Object.hasOwn(activities,id)&&activities[id].eligible(p)
 function prune(t){
  for(const [id,post] of posts){
   const host=find(post.host)
   if(!host||host.squad!==id||leader(host)!==host.id||!inRecruitment(host,t)||post.end<=t||group(host).length>=3||group(host).some(p=>!playable(p,post.activity))){
    posts.delete(id)
    continue
   }
   for(const [id,request] of post.requests){
    const candidate=find(id)
    if(!inRecruitment(candidate,t)||candidate.squad||request.until<=t||blocked(host.id,id))post.requests.delete(id)
   }
  }
  for(const [id,check] of checks){
   const host=find(check.host)
   if(check.end<=t||!host||host.squad!==id||leader(host)!==host.id||group(host).length!==check.members.size||group(host).some(p=>!check.members.has(p.id)||!inRecruitment(p,t)))checks.delete(id)
  }
 }
 function edit(p,a,t){
  prune(t)
  if(!inRecruitment(p,t))return 'Abra o mural fora de combate PvP, fila ou instância.'
  if(!limit('mural:'+p.id,10,10000))return 'Aguarde antes de usar o mural novamente.'
  const post=own(p)
  const isLeader=leader(p)===p.id
  if(a.op==='muralPost'){
   if(!playable(p,a.id))return 'Esta atividade ainda não está liberada para você.'
   if(p.squad&&!isLeader)return 'Somente o líder publica pelo grupo.'
   if(group(p).length>=3)return 'O grupo já está cheio: máximo de três.'
   if(group(p).some(m=>!playable(m,a.id)))return 'Todos do grupo precisam liberar a atividade.'
   if(!Number.isInteger(a.i)||!roles[a.i]||typeof a.first!=='boolean')return 'Escolha as opções do anúncio.'
   if(post)return 'Encerre o anúncio aberto antes de criar outro.'
   if(posts.size>=80)return 'O mural está cheio, tente novamente em instantes.'
   if(!p.squad)create(p)
   posts.set(p.squad,{host:p.id,activity:a.id,role:a.i,first:a.first,end:t+POST,requests:new Map()})
   return 'Anúncio publicado no mural por até 10 minutos.'
  }
  if(a.op==='muralClose'){
   if(!isLeader||!post)return 'Você não tem anúncio aberto.'
   posts.delete(p.squad)
   return 'Anúncio encerrado.'
  }
  if(a.op==='muralApply'||a.op==='muralCancel'){
   const target=posts.get(a.id),host=find(target?.host)
   if(!target||!host||blocked(p.id,host.id))return 'Anúncio indisponível.'
   if(a.op==='muralCancel')return target.requests.delete(p.id)?'Pedido cancelado.':'Pedido indisponível.'
   if(p.squad||!playable(p,target.activity))return 'Saia do seu grupo e libere a atividade para pedir vaga.'
   if(target.requests.has(p.id))return 'Já existe um pedido pendente.'
   if(!Number.isInteger(a.i)||!roles[a.i]||target.requests.size>=12||[...posts.values()].filter(v=>v.requests.has(p.id)).length>=4)return 'Limite de pedidos atingido ou papel inválido.'
   target.requests.set(p.id,{role:a.i,until:t+REQUEST})
   return 'Pedido enviado ao líder. Aguarde o convite para entrar.'
  }
  if(a.op==='muralInvite'||a.op==='muralDecline'){
   if(!isLeader||!post||!post.requests.has(a.id))return 'Pedido indisponível.'
   if(a.op==='muralDecline'){post.requests.delete(a.id);return 'Pedido recusado.'}
   const q=find(a.id)
   if(!inRecruitment(q,t)||q.squad||!playable(q,post.activity)||blocked(p.id,q.id)||group(p).length>=3)return 'Herói indisponível para este anúncio.'
   if(q.invite?.until>t)return 'Esse herói já tem um convite pendente.'
   q.invite={id:p.squad,by:p.name,until:t+INVITE,mural:post.activity}
   post.requests.delete(q.id)
   return 'Convite enviado. O herói ainda precisa aceitar.'
  }
  if(a.op==='muralReadyStart'){
   const members=group(p)
   if(!isLeader||members.length<2||members.length>3||members.some(m=>!inRecruitment(m,t)))return 'A confirmação pede um líder e 2 a 3 membros disponíveis.'
   if(checks.has(p.squad))return 'Já existe uma confirmação em andamento.'
   checks.set(p.squad,{host:p.id,end:t+READY,members:new Map([[p.id,'yes'],...members.filter(m=>m.id!==p.id).map(m=>[m.id,null])])})
   return 'Checagem iniciada por 45 segundos.'
  }
  if(a.op==='muralReady'){
   const check=checks.get(p.squad)
   if(!check?.members.has(p.id)||!['yes','no'].includes(a.id)||check.members.get(p.id)!==null)return 'Confirmação indisponível.'
   check.members.set(p.id,a.id)
   return a.id==='yes'?'Prontidão confirmada.':'Você avisou que ainda não está pronto.'
  }
 }
 function confirmInvite(p,inv,host,t){
  const post=posts.get(inv.id)
  return post?.activity===inv.mural&&post.end>t&&post.host===host.id&&leader(host)===host.id&&inRecruitment(host,t)&&inRecruitment(p,t)&&playable(p,inv.mural)&&group(host).length<3
 }
 function view(p,t){
  const self=own(p),check=checks.get(p.squad)
  return {roles,activities:Object.entries(activities).map(([id,a])=>({id,name:a.name,available:playable(p,id)})),
   available:inRecruitment(p,t),invite:inRecruitment(p,t)&&p.invite?.until>t?p.invite.by:null,
   posts:[...posts].flatMap(([id,b])=>{
    const host=find(b.host)
    if(!host||b.end<=t||blocked(p.id,host.id))return []
    return [{id,host:host.name,activity:b.activity,role:b.role,first:b.first,slots:Math.max(0,3-group(host).length),mine:b===self,pending:b.requests.has(p.id),canApply:!p.squad&&inRecruitment(p,t)&&playable(p,b.activity)}]
   }),
   requests:self?.host===p.id?[...self.requests].map(([id,r])=>({id,name:find(id)?.name,role:r.role})).filter(r=>r.name):[],
   ready:check?{members:[...check.members].map(([id,status])=>({id,name:find(id)?.name,status})),end:check.end}:null}
 }
 return {prune,edit,view,confirmInvite}
}
