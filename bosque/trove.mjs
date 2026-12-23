// Coleção no servidor: achado de cartas, baralho, troca, caça ao tesouro e prêmios do diário.
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pvp=p=>rules.evolution?.pvp(p)??true
export const cardStrike=(p,damage)=>{const n=p.deck||p.cards?rules.cards?.sum(p).dano:0;return n&&damage>0&&!pvp(p)?Math.round(damage*(1+n/100)):damage}
export const cardGuard=(p,damage)=>{const n=p.deck||p.cards?rules.cards?.sum(p).guarda:0;return n&&damage>0&&!pvp(p)?Math.max(1,Math.round(damage*(1-n/100))):damage}
const gestures=['acenar','reverencia','aplaudir','rir','festejar','dancar'],points=['ao leste','ao sudeste','ao sul','ao sudoeste','ao oeste','ao noroeste','ao norte','ao nordeste']
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
export function trove({data,messages,earn,save,persist,open=()=>true,random=Math.random}){
 const C=rules.cards,T=rules.trail,L=rules.ledger,rnd=n=>Math.min(n-1,Math.floor(random()*n)),pick=l=>l[rnd(l.length)],checked=new WeakSet(),note=(p,text)=>{p.troveNote={text,at:Date.now()}}
 const kept=obj(data.trails),sound=q=>q&&T.grades[q.tier]&&Array.isArray(q.steps)&&q.steps.length&&q.steps.every(s=>s&&typeof s.text==='string')&&Number.isInteger(q.n)&&q.n>=0&&q.n<q.steps.length
 const world=data.trails=Object.fromEntries(Object.entries(kept).filter(([,q])=>sound(q)&&Date.now()-num(q.at)<60*86400000))
 function prepare(p){
  if(checked.has(p))return;checked.add(p);delete p.troveNote
  if(p.cards!==undefined)p.cards=Object.fromEntries(Object.entries(obj(p.cards)).filter(([k,n])=>rules.wild.get(k)&&num(n)).map(([k,n])=>[k,Math.min(999,num(n))]))
  if(p.deck!==undefined)p.deck=[...new Set(C.inDeck(p))].slice(0,C.deck)
  if(p.trails!==undefined)p.trails=T.done(p);if(p.ledger!==undefined)p.ledger=L.got(p)
 }
 function give(p,key){(p.cards??={})[key]=Math.min(999,C.count(p,key)+1);const q=rules.wild.get(key),s=C.setOf(key),first=p.cards[key]===1;return q.name+(first?' (nova)':'')+(first&&s.cards.every(k=>C.count(p,k))?', conjunto '+s.name+' completo':'')}
 // ---- Abates e coletas.
 function killed(p,m,t){
  if(pvp(p))return;const q=m.sea&&rules.wild.get(m.sea),b=C.sum(p),luck=1+(b.faro||0)*.05
  if(b.xp)earn(p,Math.ceil((m.xp??25*m.tier)*b.xp/100));if(b.ouro)p.gold+=Math.ceil((m.gold??5*m.tier)*b.ouro/100)
  // Sem carta desta espécie depois de muitos abates: ela vem com certeza.
  if(q&&(random()<(m.rare||m.elite?C.find.rare:C.find.common)*luck||!C.count(p,q.key)&&(p.book?.[q.name]||0)>=C.sure)){note(p,'▤ Carta: '+give(p,q.key)+'.');save(p)}
  const s=world[p.id]&&step(p);if(s?.kind==='caca'&&s.key===m.sea){s.left--;if(s.left>0)note(p,'Pista: faltam '+s.left+'.');else forward(p,t);persist()}
  else if(!world[p.id]&&random()<T.find*luck)start(p,t)
 }
 function gathered(p,t){if(!world[p.id]&&!pvp(p)&&random()<T.gather*(1+(C.sum(p).faro||0)*.05))start(p,t)}
 // ---- Pistas.
 const step=p=>world[p.id].steps[world[p.id].n]
 const zones=g=>rules.provinces.filter(z=>z.i>=36&&(z.tier||9)<=g.tier),towns=g=>rules.villages.filter(v=>rules.provinces[v.i].tier<=g.tier)
 const free=(x,y)=>x>-9400&&x<290&&y<rules.south.end-60&&!rules.peakAt(x,y)&&open({room:0,x,y,match:null},x,y)
 function spot(x,y,from,to){for(let i=0;i<60;i++){const a=random()*6.283,r=from+random()*(to-from),u=Math.round(x+r*Math.cos(a)),v=Math.round(y+r*Math.sin(a));if(free(u,v))return {x:u,y:v}}return {x:Math.round(x),y:Math.round(y)}}
 function shuffle(s){const l=[...plain(s).replace(/[^A-Z]/g,'')];for(let i=l.length-1;i>0;i--){const j=rnd(i+1);[l[i],l[j]]=[l[j],l[i]]}return l.join('')}
 const make={
  mapa(g){const v=pick(towns(g)),s=spot(v.x,v.y,260,640),a=Math.atan2(.42*(s.x-v.x)+.65*(s.y-v.y),.84*(s.x-v.x)-.54*(s.y-v.y)),n=Math.round(d(s,v)/10)*10;return {...s,range:T.dig,text:'Um risco no papel: cerca de '+n+' passos '+points[Math.round(a/(Math.PI/4)+8)%8]+' de '+v.name+'. Cave.'}},
  anagrama(g){const v=pick(towns(g));return {x:v.x,y:v.y,range:T.yard,text:'As letras do nome de uma vila, fora de ordem: '+shuffle(v.name)+'. Cave perto da feira.'}},
  regiao(g){const z=pick(zones(g));return {zone:z.i,text:'As letras do nome de uma região das Terras do Sul, fora de ordem: '+shuffle(z.name)+'. Cave em qualquer lugar dela.'}},
  gesto(g){const v=pick(towns(g)),k=pick(gestures);return {x:v.x,y:v.y,range:T.yard,gesture:k,text:'Os moradores de '+v.name+' só confiam em quem sabe os modos. Vá até lá, faça o gesto “'+rules.gestures.get(k).name+'” perto da feira.'}},
  faro(g){const z=pick(zones(g)),s=spot(z.x,z.y,0,330);return {...s,range:T.dig,smell:true,text:'Algo foi enterrado em '+z.name+'. Use Farejar para saber se está quente ou frio, e cave quando queimar.'}},
  caca(g){const z=pick(zones(g).filter(z=>rules.wild.all.some(q=>q.home==='sul'&&q.place===z.i&&q.season==null))),q=pick(rules.wild.all.filter(q=>q.home==='sul'&&q.place===z.i&&q.season==null));return {key:q.key,left:T.kills,text:'“Moro em '+z.name+', meu nome começa com '+q.name[0]+' e termina com '+q.name.at(-1)+'.” '+({h:'Caço em bando.',t:'Espero escondido.',m:'Fujo de gente.',c:'Sou curioso.',b:'Defendo o bando.',r:'Aviso antes de atacar.'})[q.way]+' Vença '+T.kills+' deles.'}}
 }
 function start(p,t,tier){
  const top=T.best(p),i=tier??Math.max(0,top-rnd(2)),g=T.grades[i],list=[],kinds=Object.keys(make);let last=''
  while(list.length<g.steps){const k=pick(kinds.filter(k=>k!==last&&(i||k!=='regiao')));list.push({kind:k,...make[k](g)});last=k}
  world[p.id]={tier:i,n:0,steps:list,at:t};note(p,'✕ Você achou uma pista de tesouro! Veja em Agenda → Coleção → Tesouro.');persist()
 }
 function forward(p,t){
  const q=world[p.id];q.n++;if(q.n<q.steps.length){note(p,'✕ Pista resolvida! Etapa '+(q.n+1)+' de '+q.steps.length+'.');return 'Pista resolvida! Leia a próxima.'}
  const g=T.grades[q.tier];delete world[p.id];p.trails=T.done(p)+1;p.gold+=g.gold;earn(p,g.xp*p.level);p.geo=rules.geo.have(p);const got=[g.gold+' de ouro'];for(const [k,n] of g.geo){p.geo[k]+=n;got.push(n+' geodo '+rules.geo.kinds[k].name)}
  // A carta do baú prefere uma que falta.
  for(let i=0;i<g.cards;i++){const miss=rules.wild.all.filter(q=>!C.count(p,q.key)),q=pick(random()<.5&&miss.length?miss:rules.wild.all);got.push('carta '+give(p,q.key))}
  const text='Tesouro '+g.name+': '+got.join(', ')+'.';note(p,'✕ '+text);if(q.tier>3)messages.push('✕ '+p.name+' abriu um tesouro '+g.name+'.');return text
 }
 const last=new WeakMap()
 function dig(p,t){
  const q=world[p.id];if(!q)return 'Você não tem uma pista.';if(p.room||p.match||p.down||p.out||p.aloft)return 'Cave no chão do mundo aberto.';if(t-(last.get(p)||0)<T.rest)return 'Recupere o fôlego.';last.set(p,t)
  const s=step(p);if(s.kind==='caca')return 'Esta pista pede uma caçada.'
  if(s.gesture)return 'Os moradores esperam um gesto, não um buraco.'
  if(s.zone!=null?rules.province(p.x,p.y)?.i!==s.zone:d(p,s)>s.range)return 'Só terra. Não é aqui.'
  const text=forward(p,t);save(p);persist();return text
 }
 // O gesto certo no lugar certo resolve sozinho.
 function pace(p,t){const s=p.emote&&world[p.id]&&step(p);if(s?.gesture&&p.emote.k===s.gesture&&!p.room&&!p.match&&!p.aloft&&d(p,s)<=s.range){note(p,forward(p,t));save(p);persist()}}
 function smell(p,t){const q=world[p.id],s=q&&step(p);if(!s?.smell)return 'Nada para farejar.';if(p.room||p.match)return 'Volte ao mundo aberto.';if(t-(last.get(p)||0)<900)return 'Respire fundo.';last.set(p,t);s.heat=T.heat(d(p,s));return s.heat}
 // ---- Ações.
 function action(p,{op,id,i,list},t){
  if(op==='trailDig')return dig(p,t);if(op==='trailSmell')return smell(p,t)
  if(op==='trailDrop'){if(!world[p.id])return 'Você não tem uma pista.';delete world[p.id];persist();return 'Pista jogada fora.'}
  if(op==='cardDeck'){
   if(p.match||p.down||p.out)return 'Mude o baralho fora de partidas.'
   if(!Array.isArray(list)||list.length>C.deck||new Set(list).size!==list.length||!list.every(k=>typeof k==='string'&&rules.wild.get(k)&&C.count(p,k)))return 'Escolha até '+C.deck+' cartas suas, sem repetir.'
   p.deck=[...list];save(p);return list.length?'Baralho pronto.':'Baralho vazio.'
  }
  if(op==='cardSwap'){
   const s=typeof id==='string'&&C.set(id);if(!s)return 'Conjunto desconhecido.';const miss=s.cards.filter(k=>!C.count(p,k));if(!miss.length)return 'Este conjunto já está completo.';if(miss.length===s.cards.length)return 'Ache pelo menos uma carta desta região primeiro.'
   if(C.spares(p)<C.swap)return 'A troca pede '+C.swap+' cartas repetidas.'
   for(let n=C.swap;n--;){const k=C.kept(p).sort((a,b)=>C.spare(p,b)-C.spare(p,a))[0];p.cards[k]--}
   const text=give(p,pick(miss));save(p);return 'Troca feita: '+text+'.'
  }
  const n=L.got(p),q=L.marks[n];if(i!==n||!q)return 'Este prêmio não está aberto.';if(L.score(p)<q.n)return 'Faltam '+(q.n-L.score(p))+' registros.'
  p.ledger=n+1;p.gold+=q.gold;p.geo=rules.geo.have(p);p.geo[q.geo[0]]+=q.geo[1];save(p);return 'Diário: '+q.gold+' de ouro e '+q.geo[1]+' geodos '+rules.geo.kinds[q.geo[0]].name+'.'
 }
 // Só o texto sai daqui. Lugar, bicho e gesto certos ficam no servidor.
 function view(p){const q=world[p.id];if(!q)return null;const s=step(p);return {tier:q.tier,n:q.n,total:q.steps.length,text:s.text,smell:!!s.smell,dig:s.kind!=='caca'&&!s.gesture,heat:s.heat||'',left:s.left||0}}
 return {prepare,killed,gathered,action,step:pace,view,start,world}
}
export const isTrove=op=>['trailDig','trailSmell','trailDrop','cardDeck','cardSwap','ledgerClaim'].includes(op)
