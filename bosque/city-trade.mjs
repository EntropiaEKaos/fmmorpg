// Efeitos locais e temporários; nunca alteram preços de leilão ou moedas reais.
const MIN=60000,span=15*MIN
const rates={success:-15,raid:15,rescued:-5,failed:15,win:-10,lose:15}
export function cityTrade(data){
 function effect(room,source,result,t){
  if(!Object.hasOwn(rates,result)||!Number.isInteger(room)||![3,4,17,18,19,20,21,22].includes(room)||!['caravan','defense'].includes(source))return
  const ledger=data.cityTrade??={}
  ;(ledger[room]??={})[source]={result,pct:rates[result],until:t+span}
 }
 function local(room,t){
  const entries=Object.entries(data.cityTrade?.[room]||{}).filter(([k,e])=>['caravan','defense'].includes(k)&&Object.hasOwn(rates,e?.result)&&Number.isFinite(e.until)&&e.until>t)
  return {pct:Math.max(-20,Math.min(20,entries.reduce((n,[k,e])=>n+rates[e.result],0))),effects:entries.map(([source,e])=>({source,result:e.result,until:e.until}))}
 }
 return {effect,local,view:(p,t)=>({local:local(p.room,t),cities:[3,4,17,18,19,20,21,22].map(room=>({room,...local(room,t)})).filter(e=>e.effects.length)})}
}
