// Pedras no servidor: achado, junção, refino, misturas perdidas e orbe.
import {randomInt} from 'node:crypto'
import './rules.js'
const bonuses=p=>rules.geo&&p.pack?.some(o=>o.mix)?rules.geo.sum(rules.loadout(p).equipped):{},pvp=p=>rules.evolution?.pvp(p)??true
// Dano que sai contra monstro: orbe e misturas das peças vestidas.
export function geoStrike(p,m,damage,t){
 if(damage<=0||!rules.geo)return damage;const s=bonuses(p),o=rules.geo.orb.on(p,t);if(pvp(p))return damage
 const k=1+((!m.dummy?rules.legend.powers[rules.legend.stage(rules.legend.active(p))]||0:0)+(o?rules.geo.orb.power(o.k):0)+(s?.dano||0)+(m.elite||m.giant||m.colossus||m.name?s?.chefe||0:0))/100,n=k===1?damage:Math.round(damage*k)
 return n
}
export function geoLeech(p,m,applied){const n=bonuses(p).sede;if(n&&applied>0&&!m.dummy&&!pvp(p)&&p.hp>0)p.hp=Math.min(rules.stats(p).hp,p.hp+Math.ceil(applied*n/100))}
export function geoGuard(p,damage){const n=bonuses(p).guarda;return n&&damage>0&&!pvp(p)?Math.max(1,Math.round(damage*(1-n/100))):damage}
export function geodes({data,messages,earn,save,persist,random=Math.random,roll=randomInt}){
 const G=rules.geo,kept=data.geo&&typeof data.geo==='object'&&!Array.isArray(data.geo)?data.geo:{},num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0
 const okCode=c=>Array.isArray(c)&&c.length===G.slots&&c.every(k=>Number.isInteger(k)&&k>=G.first&&k<G.first+G.span)
 const world=data.geo={codes:Object.fromEntries(G.lost.map(q=>[q.key,okCode(kept.codes?.[q.key])?kept.codes[q.key]:Array.from({length:G.slots},()=>G.first+roll(G.span))])),found:Object.fromEntries(G.lost.filter(q=>typeof kept.found?.[q.key]==='string').map(q=>[q.key,kept.found[q.key]]))}
 const checked=new WeakSet(),note=(p,text)=>{p.geoNote={text,at:Date.now()}}
 function prepare(p){
  if(checked.has(p))return;checked.add(p);delete p.geoNote
  const q=p.legend,L=rules.legend;if(q&&(!p.pack?.some(o=>o.slot===0&&o.id===q.id&&o.rank>=4)||!Number.isInteger(q.stage)||q.stage<0||q.stage>3||!Number.isInteger(q.count)||q.count<0||q.count>=(L.need[q.stage]??1)))delete p.legend
  if(p.geo!==undefined)p.geo=Array.from({length:8},(_,i)=>num(p.geo?.[i]))
  if(p.mixes!==undefined)p.mixes=G.known(p).filter(k=>G.get(k)?.lost)
  if(p.orb!==undefined&&!(p.orb&&Number.isInteger(p.orb.k)&&p.orb.k>=0&&p.orb.k<8&&p.orb.until<=Date.now()+G.orb.ms))delete p.orb
  for(const o of p.pack||[]){if(o.mix!==undefined&&!G.get(o.mix))delete o.mix;if(o.luck!==undefined&&!(o.luck=Math.min(19,num(o.luck))))delete o.luck}
 }
 const add=(p,k,n)=>{p.geo=G.have(p);p.geo[k]+=n},pay=(p,cost)=>{for(const [k,n] of Object.entries(cost))p.geo[k]-=n}
 function killed(p,m,t){
  if(pvp(p))return;legendKilled(p,m,t);const s=bonuses(p),big=m.giant||m.colossus||m.runBoss||m.name
  if(s.xp)earn(p,Math.ceil((m.xp??25*m.tier)*s.xp/100));if(s.ouro)p.gold+=Math.ceil((m.gold??5*m.tier)*s.ouro/100)
  const chance=big?100:(m.elite?G.find.elite:G.find.common)*(1+(s.faro||0)/100);if(random()*100>=chance)return
  const k=Math.max(big?1:0,G.pick(m.tier||1,random())),n=big?2:1;add(p,k,n);note(p,'◆ '+(n>1?n+' × ':'')+'Geodo '+G.kinds[k].name)
 }
 // Somente a rotina de morte real chama este avanço; nenhum contador chega do cliente.
 const legendSeen=new WeakMap()
 function legendKilled(p,m,t){
  const L=rules.legend,q=L.active(p)
  if(!q||q.stage>=3||p.down||p.out||p.aloft||!rules.challenge?.open(p)||!Number.isFinite(m.h)||m.h>0||m.tier<3||!Number.isFinite(m.tier)||m.scripted||m.dummy||m.design||m.runBoss||m.ward||m.name||m.hourly||m.match||m.event!=null||m.pack||m.raid||m.caravan||m.cooperative||m.eco||m.siege||m.fort)return
  const kind=m.colossus||m.giant?2:m.elite?1:0
  if(kind!==q.stage||legendSeen.get(m)===t)return
  legendSeen.set(m,t);q.count++
  if(q.count>=L.need[q.stage]){q.stage++;q.count=0;note(p,'✦ Legado: '+L.names[q.stage]+'! +'+L.powers[q.stage]+'% de dano PvE.');messages.push('✦ '+p.name+' despertou '+L.names[q.stage]+' em sua arma lendária!')}
  save(p)
 }
 function bindLegend(p,id){
  const L=rules.legend,o=L.worn(p)
  if(pvp(p)||p.down||p.out||p.aloft)return 'O vínculo pede segurança, fora de partidas.'
  if(!L.eligible(o)||o.id!==id)return 'Equipe uma arma lendária ou mítica +9 primeiro.'
  if(p.legend?.id===id)return 'Esta arma já está vinculada.'
  if(p.legend&&p.pack.some(x=>x.id===p.legend.id))return 'Você já tem uma arma vinculada. O legado permanece nela.'
  p.legend={id:o.id,stage:0,count:0};save(p);return 'Vínculo criado. Cace criaturas para despertar a arma!'
 }
 function age(p,o,seal){
  const q=G.age(o);if(!q)return o.plus<9?'Até +9, use Refinar na Oficina.':'Esta peça já está no limite.'
  const cost={[q.kind]:q.n};if(seal)cost[q.seal]=(cost[q.seal]||0)+1
  if(p.gold<q.gold)return 'O refino pede '+q.gold+' de ouro.';if(!G.pays(p,cost))return 'Faltam geodos para este refino.'
  p.gold-=q.gold;pay(p,cost);const name=rules.slots[o.slot]
  if(random()*100<q.chance){const twice=o.plus<G.top-1&&random()*100<G.perfect;o.plus+=twice?2:1;delete o.luck;save(p);if(o.plus>=15)messages.push('◆ '+p.name+' refinou '+name.toLowerCase()+' até +'+o.plus+'!');return (twice?'Refino perfeito! ':'Deu certo! ')+name+' +'+o.plus+'.'}
  o.luck=Math.min(19,(o.luck||0)+1);const fell=!seal&&o.plus>9;if(fell)o.plus--;save(p);return 'Falhou. '+(fell?name+' desceu para +'+o.plus:name+' segue em +'+o.plus)+'. A próxima tentativa tem +'+G.patience+'% de chance.'
 }
 function mix(p,o,key){
  const q=typeof key==='string'&&G.get(key);if(!q)return 'Mistura desconhecida.'
  if(q.lost&&!G.known(p).includes(key))return 'Você ainda não descobriu esta mistura.';if(o.mix===key)return 'A peça já tem esta mistura.'
  const cost=q.lost?count(world.codes[key]):q.cost;if(!G.pays(p,cost))return 'Faltam geodos para '+q.name+'.'
  pay(p,cost);o.mix=key;const stats=rules.stats(p);p.hp=Math.min(p.hp,stats.hp);p.mp=Math.min(p.mp,stats.mp);save(p);return q.name+' aplicada: '+q.text+'.'
 }
 const count=list=>list.reduce((s,k)=>(s[k]=(s[k]||0)+1,s),{})
 // Tentativa: diz quantas pedras estão certas no lugar e quantas estão certas fora dele. Gasta as pedras.
 function attempt(p,key,list){
  const q=typeof key==='string'&&G.get(key);if(!q?.lost)return 'Escolha uma mistura perdida.'
  if(G.known(p).includes(key))return 'Você já sabe esta mistura.';if(!okCode(list))return 'Ponha '+G.slots+' geodos, de '+G.kinds[G.first].name+' a '+G.kinds[G.first+G.span-1].name+'.'
  const cost=count(list);if(!G.pays(p,cost))return 'Faltam geodos para esta tentativa.'
  pay(p,cost);const code=world.codes[key],right=list.filter((k,i)=>k===code[i]).length
  if(right===G.slots){p.mixes=[...G.known(p),key];const first=!world.found[key];if(first){world.found[key]=p.name;messages.push('◆ '+p.name+' descobriu a '+q.name+', perdida até hoje!');persist()}else save(p);p.mixTry={key,list,right,near:0};return q.name+' descoberta!'}
  const c=count(code),near=Object.entries(cost).reduce((n,[k,v])=>n+Math.min(v,c[k]||0),0)-right;p.mixTry={key,list,right,near};save(p);return right+' no lugar certo · '+near+' certas fora do lugar.'
 }
 function action(p,a,t){
  const {op,id,k,key,list,seal}=a;if(op==='legendBind')return bindLegend(p,id);p.geo=G.have(p)
  if(op==='geoMerge'){if(!Number.isInteger(k)||k<0||k>6)return 'Este geodo não se junta.';if(p.geo[k]<G.find.merge)return 'Junte '+G.find.merge+' iguais primeiro.';p.geo[k]-=G.find.merge;p.geo[k+1]++;save(p);return 'Três viraram um: Geodo '+G.kinds[k+1].name+'.'}
  if(op==='orbUse'){if(!Number.isInteger(k)||k<0||k>7||!p.geo[k])return 'Você não tem este geodo.';const now=G.orb.on(p,t);if(now&&now.k>k)return 'Um orbe mais forte ainda está ativo.';p.geo[k]--;p.orb={k,until:t+G.orb.ms};p.blessed=t;save(p);return 'Orbe '+G.kinds[k].name+': +'+G.orb.power(k)+'% de dano em monstros por 5 minutos.'}
  if(op==='mixTry')return attempt(p,key,list)
  const o=p.pack.find(o=>o.id===id);if(!o)return 'Peça inválida.'
  return op==='geoAge'?age(p,o,seal===true):mix(p,o,key)
 }
 const seen=new WeakMap()
 function step(p,t){if(t<(seen.get(p)||0))return;seen.set(p,t+1000);if(p.legend&&!p.pack?.some(o=>o.id===p.legend.id)){delete p.legend;save(p)}if(p.orb&&p.orb.until<=t)delete p.orb}
 // A receita só vai para quem já descobriu.
 const view=p=>({found:world.found,codes:Object.fromEntries(G.known(p).map(k=>[k,world.codes[k]]))})
 return {prepare,action,killed,step,view,world}
}
export const isGeo=op=>['geoMerge','geoAge','geoMix','mixTry','orbUse','legendBind'].includes(op)
