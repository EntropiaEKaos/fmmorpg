// Campo no servidor: plantar, regar, colher, ajudar vizinho, cozinhar, comer, banquete e pesca com placar da semana.
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pvp=p=>rules.evolution?.pvp(p)??true
export const mealStrike=(p,damage,t)=>{const n=p.fed&&rules.kitchen.fed(p,t)?.dano;return n&&damage>0&&!pvp(p)?Math.round(damage*(1+n/100)):damage}
export const mealGuard=(p,damage,t)=>{const n=p.fed&&rules.kitchen?.fed(p,t)?.guarda;return n&&damage>0&&!pvp(p)?Math.max(1,Math.round(damage*(1-n/100))):damage}
export function field({data,players,nodes,messages,earn,stop,save,persist,random=Math.random}){
 const F=rules.farm,A=rules.angle,K=rules.kitchen,checked=new WeakSet(),lines=new Map(),note=(p,text)=>{p.fieldNote={text,at:Date.now()}},byId=id=>{for(const a of players.values())if(a.id===id)return a}
 const kept=obj(data.angling),sized=o=>Object.fromEntries(Object.entries(obj(o)).filter(([,q])=>q&&typeof q.name==='string'&&num(q.cm)).map(([k,q])=>[k,{name:q.name,cm:num(q.cm)}]))
 const world=data.angling={week:Number.isInteger(kept.week)?kept.week:null,best:Object.fromEntries(Object.entries(sized(kept.best)).filter(([k])=>A.get(k))),board:sized(kept.board),due:Object.fromEntries(Object.entries(obj(kept.due)).filter(([,q])=>num(q?.gold)).map(([k,q])=>[k,{gold:num(q.gold),place:num(q.place)}])),last:typeof kept.last==='string'?kept.last:''}
 const stock=(o,ok)=>Object.fromEntries(Object.entries(obj(o)).filter(([k,n])=>ok(k)&&num(n)).map(([k,n])=>[k,Math.min(999,num(n))]))
 function prepare(p){
  if(!checked.has(p)){
   checked.add(p);delete p.fieldNote;delete p.rod;const good=k=>F.get(k)||A.get(k)
   if(p.farm!==undefined)p.farm=F.beds(p).slice(0,F.most+F.extra).map(q=>q&&F.get(q.k)&&Number.isFinite(q.at)&&Number.isFinite(q.end)?{k:q.k,at:q.at,end:Math.min(q.end,q.at+F.get(q.k).ms),...(q.w?{w:1}:{})}:null)
   if(p.pantry!==undefined)p.pantry=stock(p.pantry,good);if(p.larder!==undefined)p.larder=stock(p.larder,K.get);if(p.angler!==undefined)p.angler=Object.fromEntries(Object.entries(obj(p.angler)).filter(([k,n])=>A.get(k)&&num(n)).map(([k,n])=>[k,Math.min(A.get(k).max,num(n))]))
   if(p.chef!==undefined)p.chef=K.chef(p);if(p.dishes!==undefined)p.dishes=K.dishes.map(q=>q.key).filter(k=>Array.isArray(p.dishes)&&p.dishes.includes(k));if(p.fed!==undefined&&!(K.get(p.fed?.k)&&p.fed.until<=Date.now()+K.get(p.fed.k).ms*60000))delete p.fed
  }
  const q=world.due[p.id];if(q){delete world.due[p.id];p.gold+=q.gold;note(p,'≈ '+q.place+'º lugar no peixe da semana: +'+q.gold+' de ouro.');save(p);persist()}
 }
 const add=(p,k,n)=>{(p.pantry??={})[k]=Math.min(999,K.stock(p,k)+n)},take=(p,k,n)=>{p.pantry[k]-=n;if(p.pantry[k]<1)delete p.pantry[k]}
 // ---- Horta.
 function plant(p,i,id,t){
  if(!F.place(p))return p.house?'Plante na horta da sua casa.':'Os canteiros comuns ficam nas cidades e vilas.';const q=typeof id==='string'&&F.get(id);if(!q)return 'Semente desconhecida.';if(p.level<q.level)return q.name+' pede nível '+q.level+'.'
  if(!Number.isInteger(i)||i<0||i>=F.plots(p))return 'Canteiro desconhecido.';const beds=p.farm=Array.from({length:Math.max(F.plots(p),F.beds(p).length)},(_,n)=>F.beds(p)[n]||null);if(beds[i])return 'Este canteiro já está plantado.';if(p.gold<q.price)return 'A semente custa '+q.price+' de ouro.'
  p.gold-=q.price;beds[i]={k:q.key,at:t,end:t+q.ms};save(p);return q.name+' no chão. Pronto em '+rules.agenda.mins(q.ms)+'.'
 }
 function water(p,t){
  if(!F.place(p))return 'Vá até a sua horta.';let n=0;for(const q of F.beds(p))if(q&&!q.w&&!F.ripe(q,t)){q.w=1;q.end-=Math.round((q.end-t)*F.water);n++}
  if(!n)return 'Nada precisa de água.';save(p);return n+(n>1?' canteiros regados':' canteiro regado')+': crescem '+F.water*100+'% mais rápido.'
 }
 function harvest(p,t){
  if(!F.place(p))return 'Vá até a sua horta.';const got={},season=rules.seasons.at(t);let giant=0
  F.beds(p).forEach((q,i)=>{if(!F.ripe(q,t))return;const c=F.get(q.k),right=c.season===season;let n=c.crop+(right?1:0);if(random()<F.giant*(right?2:1)){n*=3;giant++}got[q.k]=(got[q.k]||0)+n;p.farm[i]=null;earn(p,8+Math.round(c.ms/60000/3))})
  const list=Object.entries(got);if(!list.length)return 'Nada maduro ainda.';for(const [k,n] of list)add(p,k,n);save(p);return 'Colheita: '+list.map(([k,n])=>n+' '+K.label(k)).join(', ')+(giant?'. Veio gigante!':'.')
 }
 // Visita rega a horta do anfitrião: uma vez por dia para cada casa.
 function help(p,t){
  const h=p.room===5&&p.visiting&&byId(p.visiting);if(!h)return 'Visite a casa de alguém que esteja no reino.';const day=Math.floor(t/86400000);if(p.farmHelp?.day!==day)p.farmHelp={day,who:[]};if(p.farmHelp.who.includes(h.id))return 'Você já ajudou aqui hoje.'
  const beds=F.beds(h).filter(q=>q&&!F.ripe(q,t));if(!beds.length)return 'A horta não precisa de ajuda agora.';for(const q of beds)q.end-=Math.round((q.end-t)*F.help);const paid=p.farmHelp.who.length<F.helps;p.farmHelp.who=[...p.farmHelp.who,h.id].slice(-50);if(paid)p.gold+=F.helpGold;save(p);save(h);note(h,'❧ '+p.name+' regou a sua horta.');return 'Você regou a horta de '+h.name+(paid?': +'+F.helpGold+' de ouro.':'.')
 }
 // ---- Cozinha.
 function cook(p,id,n){
  const q=typeof id==='string'&&K.get(id);if(!q)return 'Receita desconhecida.';if(p.match||pvp(p))return 'Cozinhe em um lugar tranquilo.';if(K.chef(p)<q.chef)return 'Prepare '+(q.chef-K.chef(p))+' pratos a mais para aprender.';if(!Number.isInteger(n)||n<1||n>10)return 'Quantidade inválida.'
  if(!Object.entries(q.need).every(([k,v])=>K.have(p,k)>=v*n))return 'Faltam ingredientes para '+q.name+'.';if(K.plate(p,id)+n>99)return 'A despensa está cheia deste prato.'
  for(const [k,v] of Object.entries(q.need)){let left=v*n;if(k!=='peixe'){take(p,k,left);continue}
   // Usa primeiro os peixes comuns.
   for(const f of K.fishes(p).sort((a,b)=>a.rank-b.rank)){const m=Math.min(left,K.stock(p,f.key));if(m)take(p,f.key,m);left-=m;if(!left)break}}
  (p.larder??={})[id]=K.plate(p,id)+n;p.chef=K.chef(p)+n;if(!p.dishes?.includes(id))p.dishes=[...(p.dishes||[]),id];earn(p,10*n*(q.feast?4:1));save(p);return n+' × '+q.name+' na despensa.'
 }
 const feed=(p,q,t)=>{p.fed={k:q.key,until:t+q.ms*60000};p.blessed=t}
 function eat(p,id,t){
  const q=typeof id==='string'&&K.get(id);if(!q||!K.plate(p,id))return 'Você não tem este prato.';if(p.match||p.down||p.out||pvp(p))return 'Agora não dá para comer.'
  if(--p.larder[id]<1)delete p.larder[id];if(!q.feast){feed(p,q,t);save(p);return q.name+': '+K.text(q)+' por '+q.ms+' min.'}
  let n=0;for(const a of players.values())if(!a.down&&!a.out&&!a.match&&!pvp(a)&&t-a.last<6000&&(a===p||rules.sameSpace(p,a)&&d(p,a)<=K.range)){feed(a,q,t);n++;if(a!==p)note(a,'♨ '+p.name+' serviu '+q.name+'! '+K.text(q)+'.');save(a)}
  messages.push('♨ '+p.name+' serviu '+q.name+(n>1?' para '+n+' heróis.':'.'));return q.name+' servido'+(n>1?' para '+n+' heróis':'')+': '+K.text(q)+' por '+q.ms+' min.'
 }
 function sell(p,id,n){
  if(!rules.isTown(p.room)&&!(!p.room&&rules.villageAt?.(p)))return 'Venda nas cidades e vilas.';const c=typeof id==='string'&&(F.get(id)||A.get(id));if(!c)return 'Isso ninguém compra aqui.';if(!Number.isInteger(n)||n<1||K.stock(p,id)<n)return 'Você não tem tudo isso.'
  const gold=n*(c.rank?A.price[c.rank]:F.sell(c));take(p,id,n);p.gold+=gold;save(p);return n+' '+c.name.toLowerCase()+' por '+gold+' de ouro.'
 }
 // ---- Pesca: joga a linha, espera a fisgada e puxa na hora.
 const free=p=>!p.match&&!p.down&&!p.out&&!p.aloft&&!p.lift&&!p.rowing&&!p.stand&&!rules.riding(p)&&!rules.tame.riding(p)
 function off(p,text){if(!lines.delete(p))return;delete p.rod;if(text)note(p,text)}
 function cast(p,t){
  if(lines.has(p)){off(p);return 'Linha recolhida.'}if(!free(p))return 'Desça da montaria e fique em terra firme para pescar.';if(rules.isTown(p.room)||p.room===5)return 'Aqui não há peixe.'
  const q=A.near(p,nodes);if(!q)return 'Chegue perto de um cardume ou pesqueiro.';if((p.rodAt||0)>t)return 'Recolhendo a linha…';stop(p);lines.set(p,{at:t+A.wait[0]+random()*(A.wait[1]-A.wait[0]),x:p.x,y:p.y,water:A.water(p)});p.rod={x:q.x,y:q.y};return 'Linha na água. Puxe quando a boia afundar.'
 }
 function pull(p,t){
  const l=lines.get(p);if(!l)return 'Jogue a linha primeiro.';off(p);p.rodAt=t+A.gap;if(t<l.at)return 'Cedo demais! O peixe se assustou.';if(t>l.at+A.window+300)return 'Tarde demais. Escapou.'
  const luck=1+(K.fed(p,t)?.pesca||0)/100,list=A.bites(l.water,t),odds=list.map(q=>A.odds[q.rank]*(q.rank>1?luck:1));let r=random()*odds.reduce((a,b)=>a+b,0),i=0;while(i<list.length-1&&(r-=odds[i])>=0)i++
  // A maioria fica no meio; peixe enorme é raro.
  const q=list[i],cm=Math.max(1,Math.round(q.min+(q.max-q.min)*Math.pow(random(),1.7))),old=A.best(p,q.key),top=world.best[q.key];add(p,q.key,1);p.gathers++;p.practice&&p.practice[6]++;earn(p,5*q.rank);let text=q.name+' de '+A.cm(cm)
  if(cm>old){(p.angler??={})[q.key]=cm;if(old)text+=' · seu recorde'}else if(!old)(p.angler??={})[q.key]=cm
  if(!top||cm>top.cm){world.best[q.key]={name:p.name,cm};if(top&&q.rank>1)messages.push('≈ '+p.name+' bateu o recorde do reino: '+q.name+' de '+A.cm(cm)+'.');text+=top?' · recorde do reino!':''}
  if(world.week!=null&&A.star(world.week).key===q.key&&cm>(world.board[p.id]?.cm||0))world.board[p.id]={name:p.name,cm}
  save(p);persist();return '≈ '+text+'!'
 }
 function step(p,t){
  const l=lines.get(p);if(!l)return;if(d(p,l)>4||!free(p)){off(p,'A linha se soltou.');return}
  if(t>=l.at&&!p.rod.b)p.rod={...p.rod,b:1};if(t>l.at+A.window+300)off(p,'O peixe escapou.')
 }
 const seen=new WeakMap()
 function pace(p,t){step(p,t);if(p.fed&&p.fed.until<=t&&t>(seen.get(p)||0)){seen.set(p,t+5000);delete p.fed;note(p,'O efeito da comida passou.')}}
 function killed(p,m,t){const g=p.fed&&!pvp(p)&&K.fed(p,t);if(!g)return;if(g.xp)earn(p,Math.ceil((m.xp??25*m.tier)*g.xp/100));if(g.ouro)p.gold+=Math.ceil((m.gold??5*m.tier)*g.ouro/100)}
 let next=0
 function tick(t){
  if(t<next)return;next=t+5000;for(const p of lines.keys())if(t-p.last>12000)off(p);const w=A.week(t);if(world.week===w)return
  if(world.week!=null){const rank=Object.entries(world.board).sort((a,b)=>b[1].cm-a[1].cm).slice(0,3),q=A.star(world.week);rank.forEach(([id],i)=>{world.due[id]={gold:num(world.due[id]?.gold)+A.prize[i],place:i+1}});if(rank.length){world.last=rank[0][1].name+', '+q.name+' de '+A.cm(rank[0][1].cm);messages.push('≈ Peixe da semana: '+world.last+'.')}}
  world.week=w;world.board={};persist()
 }
 function action(p,{op,i,id,n},t){
  if(op==='farmPlant')return plant(p,i,id,t);if(op==='farmWater')return water(p,t);if(op==='farmPick')return harvest(p,t);if(op==='farmHelp')return help(p,t);if(op==='cook')return cook(p,id,n);if(op==='eat')return eat(p,id,t);if(op==='fieldSell')return sell(p,id,n);if(op==='rodCast')return cast(p,t);return pull(p,t)
 }
 const view=p=>world.week==null?undefined:{key:A.star(world.week).key,mine:world.board[p.id]?.cm||0,top:Object.values(world.board).sort((a,b)=>b.cm-a.cm).slice(0,8),best:world.best,last:world.last}
 const look=p=>F.beds(p).filter(Boolean).length?F.beds(p).slice(0,F.most+F.extra).map(q=>q&&{k:q.k,at:q.at,end:q.end,w:q.w}):undefined
 return {prepare,action,step:pace,killed,tick,view,look,off,world,lines}
}
export const isField=op=>['farmPlant','farmWater','farmPick','farmHelp','cook','eat','fieldSell','rodCast','rodPull'].includes(op)
