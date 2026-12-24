// Jornada → Povos. Cartões e explicações sempre visíveis, sem depender de hover.
let racialRepSig=''
const racialRepKey=()=>JSON.stringify([p.race,p.level,p.racialRep,p.room,p.match,p.down,p.out,rules.racialRep.town(p),rules.racialRep.day(state.now)])
function racialRepPanel(area){
 const R=rules.racialRep,q=R.of(p),add=(tag,text,cls)=>node(area,tag,text,cls)
 racialRepSig=racialRepKey()
 if(!q)return
 const points=R.points(p),rank=R.rank(points),next=R.next(points),color=rules.raceInfo(p.race).color
 add('h3',q.icon+' '+q.name,'story-title').style.color=color
 add('p',rules.raceInfo(p.race).name+' · “'+q.motto+'”')
 const meter=add('div',null,'fateCard');node(meter,'b',rank.name+' · '+points+'/'+R.max+' reputação').style.color=color
 const bar=node(meter,'progress');bar.max=R.max;bar.value=points;bar.style.width='100%';bar.style.accentColor=color;bar.setAttribute('aria-label','Reputação racial')
 node(meter,'small',next?'Próximo grau: '+next.name+' · faltam '+(next.at-points)+' pontos':'Grau máximo atingido; todas as tintas do povo foram liberadas.')
 add('h3','Contratos diários · renovação às 00h UTC','story-title')
 add('p','Nível '+R.level+'+: caça e coleta PvE. Entregue em vilas, portos ou capitais até a virada UTC (21h Brasília). Reputação permanente e cosmética.')
 if(p.level<R.level)add('p','◇ Disponível a partir do nível '+R.level+'. Você está no nível '+p.level+'.')
 const inTown=R.town(p),progress=R.progress(p,state.now)
 if(p.level>=R.level&&!inTown&&points<R.max)add('p','◇ Para receber, volte a uma cidade.')
 for(const [i,m] of q.missions.entries()){
  const v=progress[i],card=add('div',null,'fateCard'),label=node(card,'b',m.name+(v.claimed?' · ✓ entregue':''))
  label.title=m.text;node(card,'p',m.text)
  const bar=node(card,'progress');bar.max=m.need;bar.value=v.n;bar.style.width='100%';bar.style.accentColor=color;bar.setAttribute('aria-label',m.name)
  node(card,'small',v.n+'/'+m.need+' · recompensa: +'+R.rep+' reputação e '+R.gold+' ouro')
  const b=node(card,'button',points>=R.max?'Reputação máxima':v.claimed?'Entregue hoje':'Entregar contrato');b.type='button';b.disabled=points>=R.max||p.level<R.level||v.claimed||v.n<m.need||!inTown;b.onclick=()=>send('racialRepClaim',{i});b.title='Só ações de caça e coleta registradas pelo servidor contam. Cada contrato paga uma vez por dia.'
 }
 add('h3','Recompensas do povo','story-title')
 for(const dye of q.dyes){
  const row=add('div',null,'row'),left=node(row,'div'),swatch=node(left,'span','■');row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center';swatch.style.color=dye.hex;swatch.style.fontSize='1.3em'
  node(left,'b',' '+dye.name);node(left,'small','Tinta cosmética · '+dye.at+' reputação, em Jornada → Visual.')
  const status=node(row,'span',points>=dye.at?'✓ Liberada':'◇ Bloqueada');status.style.cssText='white-space:nowrap;font:600 12px Arial;color:'+(points>=dye.at?'#9ae399':'#c5b590')
 }
}
function syncRacialRep(old){
 if(current===9&&journeyTab===14&&old&&racialRepKey()!==racialRepSig){const top=popup.scrollTop;journey(14);popup.scrollTop=top}
}
