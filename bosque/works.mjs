// Obras do reino no servidor: entregas de materiais, fases, placa com nomes e o que cada obra pronta faz.
import './rules.js'
import './realmlife.js'
export function works({data,nodes,veins,messages,earn,save,persist,stop}){
 const W=rules.works,num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,kept=data.works&&typeof data.works==='object'&&!Array.isArray(data.works)?data.works:{},all=data.works={}
 for(const w of W.list){
  const k=kept[w.key]||{},phase=Math.min(w.phases.length,num(k.phase)),given={};if(phase<w.phases.length)for(const [g,n] of Object.entries(w.phases[phase]))if(k.given?.[g])given[g]=Math.min(n,num(k.given[g]))
  all[w.key]={phase,given,who:Object.fromEntries(Object.entries(k.who&&typeof k.who==='object'?k.who:{}).filter(([,q])=>q&&typeof q.name==='string').map(([id,q])=>[id,{name:q.name,n:num(q.n)}])),...(k.at?{at:num(k.at)}:{})}
 }
 const ready=key=>all[key].phase>=W.get(key).phases.length
 // O jardim ganha oito pontos de coleta quando fica pronto.
 let grown=false
 function garden(){if(grown||!ready('jardim'))return;grown=true;const w=W.get('jardim'),z=rules.province(w.x,w.y);for(let i=0;i<8;i++){const a=i*.785,n={id:'jardim-'+i,atlas:z.i,garden:true,x:Math.round(w.x+104*Math.cos(a)),y:Math.round(w.y+88*Math.sin(a)),type:i%4,ready:0};nodes.push(n);if(!veins.has(z.i))veins.set(z.i,[]);veins.get(z.i).push(n)}}
 garden()
 function action(p,{op,id,key,n,i},t){
  const w=W.get(id);if(!w)return 'Obra desconhecida.'
  if(p.down||p.out||rules.inWar(p)||!W.near(p,w))return 'Chegue perto de '+w.name+'.'
  const s=all[w.key]
  if(op==='workGive'){
   if(ready(w.key))return 'Esta obra já está pronta.'
   if(!Object.hasOwn(w.phases[s.phase],key))return 'Esta fase não precisa disso.'
   const g=W.goods[key],need=w.phases[s.phase][key]-(s.given[key]||0);if(need<=0)return g.name+' suficiente para esta fase.'
   if(!Number.isInteger(n)||n<1||n>(g.gold?1000:W.most))return 'Quantidade inválida.'
   const q=Math.min(n,need,Math.floor(W.has(p,g)));if(q<1)return 'Você não tem '+g.name.toLowerCase()+'.'
   W.take(p,g,q);s.given[key]=(s.given[key]||0)+q;const pts=Math.max(1,Math.round(q*g.xp)),me=s.who[p.id]||{n:0};s.who[p.id]={name:p.name,n:me.n+pts};earn(p,pts)
   if(Object.entries(w.phases[s.phase]).every(([k,m])=>(s.given[k]||0)>=m)){
    s.phase++;s.given={};if(ready(w.key)){s.at=t;garden();messages.push(w.icon+' '+w.name+' está pronta! Obra de '+Object.keys(s.who).length+(Object.keys(s.who).length>1?' heróis.':' herói.'))}else messages.push(w.icon+' '+w.name+' chegou à fase '+(s.phase+1)+' de '+w.phases.length+'.')
   }
   save(p);persist();return '+'+q+' '+g.name.toLowerCase()+' para a obra · +'+pts+' XP'
  }
  if(!ready(w.key))return 'A obra ainda não terminou.'
  if(p.last-Math.max(p.flash||0,p.at||0,p.grimContact||0)<8000)return 'Espere 8 segundos sem combate.'
  if(op==='workRest'&&w.key==='estalagem'){const m=rules.stats(p);p.hp=m.hp;p.mp=m.mp;return 'Você descansou perto do fogo.'}
  if(op==='workGate'&&w.gates){const from=W.gate(p,w),to=Number.isInteger(i)?w.gates[i]:null;if(!to||i===from)return 'Escolha outro arco.';if(p.gold<w.toll)return 'A passagem custa '+w.toll+' moedas.';p.gold-=w.toll;p.x=to.x;p.y=to.y+34;stop(p);save(p);return 'Você saiu no '+to.name+'.'}
  return 'Nada a fazer aqui.'
 }
 // Lista pública: só nomes e pontos, os maiores primeiro.
 function view(p){
  return W.list.map(w=>{const s=all[w.key],names=Object.values(s.who).sort((a,b)=>b.n-a.n);return {key:w.key,phase:s.phase,given:s.given,people:names.length,...(W.near(p,w)?{names:names.slice(0,40).map(q=>q.name),mine:s.who[p.id]?.n||0}:{})}})
 }
 return {action,view,ready,state:all}
}
export const isWork=op=>['workGive','workRest','workGate'].includes(op)
