// Placar da Torre Sem Topo: prêmio de cada andar, recorde do herói e ranking da semana, salvo em world.data.tower.
import './tower-boss.mjs'
import {drop} from './frontier.mjs'
const T=rules.tower,WEEK=604800000,TOP=10,num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0
const rows=list=>(Array.isArray(list)?list:[]).filter(q=>q&&typeof q.id==='string'&&typeof q.name==='string').map(q=>({id:q.id,name:q.name,floor:num(q.floor),at:num(q.at)})).sort((a,b)=>b.floor-a.floor||a.at-b.at).slice(0,50)
export function tower({data,earn,save,messages,persist,now=Date.now}){
 const kept=data.tower&&typeof data.tower==='object'?data.tower:{},B=data.tower={week:num(kept.week)||Math.floor(now()/WEEK),rows:rows(kept.rows),last:rows(kept.last).slice(0,3),record:rows([kept.record])[0]||null}
 function turn(t){const w=Math.floor(t/WEEK);if(w===B.week)return;B.last=w===B.week+1?B.rows.slice(0,3):[];B.rows=[];B.week=w;persist();if(B.last[0])messages.push('☁ '+B.last[0].name+' foi quem subiu mais alto na Torre Sem Topo: andar '+B.last[0].floor+'.')}
 // Cada andar é pago e salvo na hora: cair depois não tira nada.
 function floor(p,n,t){
  turn(t);const best=T.best(p),fresh=n>best,q=T.prize(n,fresh)
  p.tower={best:Math.max(best,n)};p.gold+=q.gold;earn(p,q.xp);if(q.piece)drop(p,q.piece)
  if(n%5===0)p.runs=(p.runs||0)+1
  if(fresh&&n>=10)(p.sea??={}).torreceu=Math.floor(n/10)
  p.seaPrize={gold:q.gold,xp:q.xp,first:!!q.piece}
  let r=B.rows.find(r=>r.id===p.id);if(!r)B.rows.push(r={id:p.id,name:p.name,floor:0,at:t});if(n>r.floor){r.floor=n;r.at=t;r.name=p.name}
  B.rows=rows(B.rows);if(!B.record||n>B.record.floor){B.record={id:p.id,name:p.name,floor:n,at:t};if(n>=10)messages.push('☁ '+p.name+' chegou ao andar '+n+' da Torre Sem Topo. Ninguém foi mais alto!')}
  save(p);persist()
 }
 return {floor,tick:turn,view:p=>({best:T.best(p),from:T.from(p),rows:B.rows.slice(0,TOP).map(({name,floor})=>({name,floor})),mine:B.rows.findIndex(r=>r.id===p.id)+1,last:B.last.map(({name,floor})=>({name,floor})),record:B.record&&{name:B.record.name,floor:B.record.floor}})}
}
