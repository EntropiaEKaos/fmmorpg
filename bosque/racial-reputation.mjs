// Contratos raciais: o cliente nunca envia contagens, raça, data, ou recompensas.
import './rules.js'
import './racial-reputation.js'

export function racialReputation({save}){
 const R=rules.racialRep,checked=new WeakSet()
 function prepare(p,t){
  if(p.level<R.level||!R.of(p))return null
  const q=p.racialRep,d=R.day(t),race=p.race
  if(!checked.has(p)||q?.race!==race||q.day!==d){
   checked.add(p)
   const points=R.points(p,race),list=R.progress(p,t)
   p.racialRep={race,points,day:d,progress:list.map(x=>x.n),claimed:list.map(x=>x.claimed)}
  }
  return p.racialRep
 }
 // Contagem só em caça aberta; partidas, alvos de treino, chefes de eventos
 // e cultivos particulares não rendem contratos.
 const eligible=p=>p.level>=R.level&&!p.down&&!p.out&&!p.aloft&&rules.challenge.open(p)
 function record(p,t,kind,target){
  if(!eligible(p))return false
  const q=R.of(p),i=q?.missions.findIndex(m=>m.kind===kind&&(kind!=='gather'||m.type===target.type))
  if(i==null||i<0)return false
  const r=prepare(p,t)
  if(!r||r.points>=R.max||r.claimed[i]||r.progress[i]>=q.missions[i].need)return false
  r.progress[i]++
  save(p)
  return true
 }
 function killed(p,m,t){
  if(!m||!Number.isFinite(m.tier)||m.tier<=0||!Number.isFinite(m.h)||m.h>0||m.scripted||m.dummy||m.design||m.runBoss||m.ward||m.name||m.hourly||m.match||m.event!=null||m.pack||m.colossus||m.giant||m.raid)return false
  return record(p,t,'kill',m)
 }
 function gathered(p,n,t){
  if(!n||n.garden||n.match||!Number.isInteger(n.type)||n.type<0||n.type>3)return false
  return record(p,t,'gather',n)
 }
 function action(p,{i},t){
  const q=R.of(p),m=Number.isInteger(i)?q?.missions[i]:null
  if(!m)return {note:'Contrato desconhecido.',changed:false}
  if(p.level<R.level)return {note:'Os contratos do povo abrem no nível '+R.level+'.',changed:false}
  if(!R.town(p))return {note:'Entregue o contrato em uma vila, porto ou capital, sem estar em partida ou caído.',changed:false}
  const r=prepare(p,t)
  if(r.points>=R.max)return {note:'Você já atingiu a reputação máxima.',changed:false}
  if(r.claimed[i])return {note:'Este contrato já foi entregue hoje.',changed:false}
  if(r.progress[i]<m.need)return {note:'O contrato ainda está incompleto.',changed:false}
  const old=R.rank(r.points),add=Math.min(R.rep,R.max-r.points)
  // Flags e recompensa em um único registro do herói: não há saldo separável.
  r.claimed[i]=true;r.points+=add;p.gold+=R.gold
  save(p)
  const rank=R.rank(r.points)
  return {note:'Contrato entregue: +'+add+' reputação, +'+R.gold+' ouro.'+(old!==rank?' Novo grau: '+rank.name+'!':''),changed:true}
 }
 return {prepare,killed,gathered,action}
}
export const isRacialRep=op=>op==='racialRepClaim'
