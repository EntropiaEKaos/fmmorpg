// Laços no servidor: cerimônia, tarefa do casal, irmandade, carona, corrida, gestos e correio.
// Convites, corrida em andamento e carona vivem na memória. O resto fica em world.data.ties e nos heróis.
import {randomUUID} from 'node:crypto'
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},list=v=>Array.isArray(v)?v:[]
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),who=p=>({id:p.id,name:p.name}),okWho=q=>q&&typeof q.id==='string'&&typeof q.name==='string'
const clean=s=>s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim()
export function ties({data,players,messages,community,earn,stop,save,persist,limit}){
 const T=rules.ties,L=rules.lift,R=rules.turf,G=rules.gestures,M=rules.post,byId=id=>{for(const a of players.values())if(a.id===id)return a}
 const kept=obj(data.ties),world=data.ties={
  pairs:list(kept.pairs).filter(q=>list(q?.who).length===2&&q.who.every(okWho)).map(q=>({who:q.who.map(who),at:num(q.at),done:num(q.done),day:num(q.day),n:Number.isFinite(q.n)?Math.max(0,q.n):0,paid:!!q.paid,places:list(q.places).filter(Number.isInteger)})),
  oaths:list(kept.oaths).filter(q=>typeof q?.name==='string'&&list(q.who).filter(okWho).length>1).map(q=>({key:String(q.key||randomUUID()),name:q.name,who:q.who.filter(okWho).map(who),deeds:num(q.deeds),at:num(q.at)})),
  rest:Object.fromEntries(Object.entries(obj(kept.rest)).filter(([,v])=>Number.isFinite(v))),
  post:Object.fromEntries(Object.entries(obj(kept.post)).map(([id,q])=>[id,list(q).filter(l=>l&&typeof l.id==='string'&&typeof l.text==='string').map(l=>({id:l.id,from:okWho(l.from)?who(l.from):{id:'',name:'Correio'},text:l.text,at:num(l.at),...(l.read?{read:true}:{}),...(M.get(l.gift?.key)&&num(l.gift.n)?{gift:{key:l.gift.key,n:num(l.gift.n)}}:{})}))]).filter(([,q])=>q.length)),
  turf:{week:Number.isInteger(kept.turf?.week)?kept.turf.week:null,board:list(kept.turf?.board).filter(q=>okWho(q)&&num(q.ms)).map(q=>({...who(q),ms:num(q.ms)})),record:Object.fromEntries(R.tracks.map(k=>[k.key,obj(kept.turf?.record)[k.key]]).filter(([,q])=>typeof q?.name==='string'&&num(q.ms)).map(([k,q])=>[k,{name:q.name,ms:num(q.ms)}])),prizes:Object.fromEntries(Object.entries(obj(kept.turf?.prizes)).filter(([,n])=>num(n)).map(([k,n])=>[k,num(n)]))}
 }
 const asks=new Map(),seats=new WeakMap(),runs=new WeakMap(),heats=new Map(),marks=new WeakMap(),checked=new WeakSet()
 let altar=null
 const pairOf=id=>world.pairs.find(q=>q.who.some(a=>a.id===id)),oathOf=id=>world.oaths.find(q=>q.who.some(a=>a.id===id)),other=(q,id)=>q.who.find(a=>a.id!==id)
 const here=(p,t)=>p&&t-p.last<5000&&!p.down&&!p.out,close=(a,b,t,r=T.near)=>here(a,t)&&here(b,t)&&rules.sameSpace(a,b)&&rules.wings.reach(a,b)&&d(a,b)<=r
 const note=(p,text)=>{p.tieNote={text,at:Date.now()}}
 // ---- O que os outros veem: elo do casal e marca da irmandade.
 function show(p){
  const q=pairOf(p.id),o=oathOf(p.id),s=q?T.stage(q.done):0,w=q&&other(q,p.id).id
  if(!q){if(p.knot)delete p.knot}else if(p.knot?.w!==w||p.knot.s!==s)p.knot={s,w}
  const k=o?T.oath.stage(o.deeds):0;if(!o){if(p.vow)delete p.vow}else if(p.vow?.n!==o.name||p.vow.s!==k)p.vow={s:k,n:o.name}
 }
 function prepare(p){
  if(!checked.has(p)){
   checked.add(p);for(const k of ['lift','emote','tieNote'])delete p[k]
   if(p.medals!==undefined)p.medals=R.medals(p);if(p.turfGot!==undefined)p.turfGot=R.got(p).filter(id=>R.shop.some(q=>q.id===id))
   for(const q of [...world.pairs,...world.oaths])for(const a of q.who)if(a.id===p.id)a.name=p.name
  }
  const n=world.turf.prizes[p.id];if(n){delete world.turf.prizes[p.id];p.medals=R.medals(p)+n;note(p,'A corrida da semana rendeu '+n+' medalhas.');persist()}
  show(p)
 }
 // ---- Convites.
 const waiting=(p,t)=>{const q=(asks.get(p.id)||[]).filter(a=>a.until>t&&here(byId(a.id),t));if(q.length)asks.set(p.id,q);else asks.delete(p.id);return q}
 function ask(p,a,kind,t){const q=waiting(a,t);if(q.some(v=>v.id===p.id&&v.kind===kind))return 'Convite já enviado.';if(q.length>=8)return a.name+' tem convites demais agora.';asks.set(a.id,[...q,{...who(p),kind,until:t+T.ask}]);return 'Convite enviado a '+a.name+'.'}
 const atAltar=p=>!p.room&&!p.match&&!p.aloft&&d(p,T.altar)<=T.altar.range
 function weddingBar(p,a,t){
  for(const q of [p,a]){
   if(q.level<T.level)return q.name+' ainda não chegou ao nível '+T.level+'.'
   if(pairOf(q.id))return q.name+' já tem um par.'
   if(world.rest[q.id]>t)return q.name+' precisa esperar '+Math.ceil((world.rest[q.id]-t)/3600000)+' h para casar de novo.'
  }
  if(!atAltar(p)||!atAltar(a))return 'Fiquem os dois junto do '+T.altar.name+', no chão.'
  if(altar)return 'Outra cerimônia está acontecendo.'
 }
 function oathBar(p,a){
  const mine=oathOf(p.id);if(p.level<T.level||a.level<T.level)return 'O juramento pede nível '+T.level+' dos dois.'
  if(oathOf(a.id))return a.name+' já fez um juramento.'
  if(mine&&mine.who.length>=T.oath.most)return 'Uma irmandade tem até '+T.oath.most+' heróis.'
 }
 const known=(p,a)=>community.friend(p.id,a.id)||!!p.squad&&p.squad===a.squad
 function liftBar(p,a){
  const driver=L.drives(p)?p:L.drives(a)?a:null;if(!driver)return 'Um dos dois precisa estar montado, no chão e longe do PvP.'
  const guest=driver===p?a:p;if(!L.free(guest)||guest.lift||runs.has(guest)||runs.has(driver))return 'Agora não dá para dar carona.'
  if([...players.values()].some(q=>q.lift===driver.id))return driver.name+' já leva alguém.'
  if(!rules.sameSpace(p,a)||d(p,a)>L.range)return 'Cheguem mais perto.'
  return {driver,guest}
 }
 function invite(p,kind,id,t){
  const a=typeof id==='string'&&id!==p.id&&byId(id);if(!here(a,t)||community.blocked(p.id,a.id))return 'Esse herói não está por perto.'
  if(!limit('ties:'+p.id,8,20000))return 'Aguarde antes de convidar de novo.'
  if(kind==='carona'){if(!known(p,a))return 'Carona é para amigos ou para o grupo.';const q=liftBar(p,a);if(typeof q==='string')return q}
  else{
   if(!community.friend(p.id,a.id))return 'Vocês precisam ser amigos primeiro.'
   if(!close(p,a,t))return 'Cheguem mais perto um do outro.'
   const bar=kind==='par'?weddingBar(p,a,t):oathBar(p,a);if(bar)return bar
   if(kind==='par'&&p.gold<T.wedding.gold)return 'As alianças custam '+T.wedding.gold+' de ouro.'
  }
  return ask(p,a,kind,t)
 }
 function answer(p,id,kind,yes,t){
  const q=waiting(p,t).find(a=>a.id===id&&a.kind===kind);if(!q)return 'Este convite não vale mais.'
  asks.set(p.id,asks.get(p.id).filter(a=>a!==q));if(!yes)return 'Convite recusado.'
  const a=byId(id);if(community.blocked(p.id,id))return 'Este convite não vale mais.'
  if(kind==='carona'){const v=liftBar(p,a);if(typeof v==='string')return v;off(v.guest);stop(v.guest);v.guest.lift=v.driver.id;delete v.guest.emote;seats.set(v.guest,{x:v.guest.x,y:v.guest.y});if(v.guest!==p)note(v.guest,'Você subiu na garupa de '+v.driver.name+'. Ande para descer.');return v.guest===p?'Você subiu na garupa de '+v.driver.name+'. Ande para descer.':v.guest.name+' subiu na garupa.'}
  if(!community.friend(p.id,id)||!close(p,a,t))return 'Cheguem mais perto um do outro.'
  const bar=kind==='par'?weddingBar(a,p,t):oathBar(a,p);if(bar)return bar
  if(kind==='par'){if(a.gold<T.wedding.gold)return 'As alianças custam '+T.wedding.gold+' de ouro.';altar={a:a.id,b:p.id,names:[a.name,p.name],at:t,end:t+T.wedding.ms,guests:new Set()};messages.push('♥ '+a.name+' e '+p.name+' estão no '+T.altar.name+'. A cerimônia começou!');return 'A cerimônia começou. Fiquem junto do altar.'}
  let o=oathOf(a.id);if(o)o.who.push(who(p));else world.oaths.push(o={key:randomUUID(),name:('Irmandade de '+a.name).slice(0,22).trim(),who:[who(a),who(p)],deeds:0,at:t})
  show(a);show(p);persist();note(a,p.name+' fez o juramento.');return 'Juramento feito: '+o.name+'.'
 }
 function ceremony(t){
  if(!altar)return
  const a=byId(altar.a),b=byId(altar.b);if(!here(a,t)||!here(b,t)||!atAltar(a)||!atAltar(b)){for(const p of [a,b])if(p)note(p,'A cerimônia foi interrompida. Nada foi cobrado.');altar=null;return}
  for(const p of players.values())if(p!==a&&p!==b&&here(p,t)&&!p.room&&!p.match&&d(p,T.altar)<=T.altar.crowd)altar.guests.add(p.id)
  if(t<altar.end)return
  const guests=[...altar.guests].map(byId).filter(p=>here(p,t)&&!p.room&&!p.match&&d(p,T.altar)<=T.altar.crowd);altar=null
  if(a.gold<T.wedding.gold||pairOf(a.id)||pairOf(b.id)){for(const p of [a,b])note(p,'Faltou ouro para as alianças. A cerimônia não valeu.');return}
  a.gold-=T.wedding.gold;world.pairs.push({who:[who(a),who(b)],at:t,done:0,day:T.day(t),n:0,paid:false,places:[]});for(const p of [a,b]){delete world.rest[p.id];show(p);save(p);note(p,'Casados! Há uma tarefa a dois por dia no painel Laços.')}
  for(const p of guests)if(p.guestDay!==T.day(t)){const g=T.wedding.gift;p.guestDay=T.day(t);p.bag[1]+=g.n;earn(p,g.xp);save(p);note(p,'Lembrança do casamento: '+g.n+' ervas e '+g.xp+' XP.')}
  persist();messages.push('♥ '+a.name+' e '+b.name+' se casaram'+(guests.length?', com '+guests.length+(guests.length>1?' convidados':' convidado'):'')+'!')
 }
 // ---- Tarefa do casal e feitos da irmandade.
 function push(q,a,b,n,t){
  if(q.paid)return;const duty=T.duties[T.dutyAt(t)];q.n=Math.min(duty.need,q.n+n);if(q.n<duty.need)return
  q.paid=true;const was=T.stage(q.done);q.done++;const now=T.stage(q.done);for(const p of [a,b]){p.gold+=T.prize.gold;earn(p,T.prize.xp*p.level);show(p);save(p);note(p,now>was?T.names[now]+'! '+T.gifts[now]:duty.name+' feita: +'+T.prize.gold+' ouro e '+T.prize.xp*p.level+' XP.')}persist()
 }
 const today=(q,t)=>{const day=T.day(t);if(q.day!==day)Object.assign(q,{day,n:0,paid:false,places:[]});return T.duties[T.dutyAt(t)].key}
 function killed(p,m){
  const t=p.last,q=pairOf(p.id);if(q){const a=byId(other(q,p.id).id),k=today(q,t);if((k==='caca'||k==='elite'&&(m.elite||m.giant||m.colossus||m.name))&&close(p,a,t))push(q,p,a,1,t)}
  const o=oathOf(p.id);if(o&&o.who.some(w=>w.id!==p.id&&close(p,byId(w.id),t))){const was=T.oath.stage(o.deeds),now=T.oath.stage(++o.deeds);if(now>was){messages.push(T.oath.icons[now]+' A irmandade '+o.name+' chegou a '+T.oath.marks[now]+' vitórias juntas.');for(const w of o.who){const a=byId(w.id);if(a)show(a)}persist()}}
 }
 const mounted=p=>!!p.lift||rules.riding(p)||rules.tame.riding(p),holds=(p,...k)=>k.includes(p.emote?.k)
 function duet(t){
  for(const q of world.pairs){
   const [a,b]=q.who.map(w=>byId(w.id));if(!a||!b)continue
   const k=today(q,t),was=marks.get(q),now={x:a.x,y:a.y,g:num(a.gathers)+num(b.gathers),room:a.room};marks.set(q,now);if(q.paid||!was||!close(a,b,t))continue
   if(k==='colheita'&&now.g>was.g)push(q,a,b,now.g-was.g,t)
   if(k==='passeio'&&was.room===now.room&&mounted(a)&&mounted(b)){const n=d(was,now);if(n>1&&n<160)push(q,a,b,n,t)}
   if(k==='viagem'&&!a.room){const z=rules.province(a.x,a.y);if(z&&rules.inSouth(a.x,a.y)&&!q.places.includes(z.i)){q.places.push(z.i);push(q,a,b,1,t)}}
   if(k==='descanso'&&holds(a,'sentar')&&holds(b,'sentar')&&d(a,b)<=90)push(q,a,b,.5,t)
   if(k==='danca'&&holds(a,'dancar','valsa')&&holds(b,'dancar','valsa')&&d(a,b)<=90)push(q,a,b,.5,t)
  }
 }
 // ---- Carona.
 function off(p){if(!p.lift)return false;delete p.lift;seats.delete(p);p.gx=p.x;p.gy=p.y;return true}
 function carry(p,t){
  const s=seats.get(p),a=byId(p.lift);if(!s||!here(a,t)||!L.free(p)||!L.drives(a)||!rules.sameSpace(p,a)||d(p,s)>60||d(p,a)>420){off(p);return}
  p.x=p.gx=s.x=a.x;p.y=p.gy=s.y=a.y;p.facing=a.facing;p.auto=null
 }
 // ---- Corrida.
 const racing=(p,t)=>{const r=runs.get(p);return !!r&&t>=r.at},quit=(p,text)=>{const r=runs.get(p);if(!r)return;runs.delete(p);r.heat.live.delete(p.id);if(text)note(p,text)}
 function join(p,t){
  const i=R.at(t);if(runs.has(p)){quit(p);return 'Você saiu da corrida.'}
  if(!R.near(p,i))return 'A largada desta semana fica em '+rules.provinces[R.tracks[i].place].name+'.'
  if(p.down||p.out||p.aloft||p.lift||!mounted(p))return 'Monte primeiro. A corrida é no chão.'
  let h=heats.get(i);if(!h||h.at<=t||h.n>=R.most)heats.set(i,h={at:t+R.wait,n:0,live:new Set(),done:0,i});h.n++;h.live.add(p.id);if(p.ecos)delete p.ecos.race;delete p.emote
  runs.set(p,{i,at:h.at,next:1,far:1e9,boost:0,heat:h,x:p.x,y:p.y});return 'Largada em '+Math.ceil((h.at-t)/1000)+' s. Fique perto da linha.'
 }
 function race(p,t){
  const r=runs.get(p);if(!r)return
  if(p.room||p.match||p.down||p.out||p.aloft||p.lift||rules.zone(p)||!mounted(p)||d(p,r)>90)return quit(p,'Você deixou a corrida.')
  r.x=p.x;r.y=p.y
  if(t<r.at)return
  if(!r.go){r.go=true;r.rivals=r.heat.live.size;if(!R.near(p,r.i))return quit(p,'Você estava longe da largada.')}
  if(t-r.at>R.limit)return quit(p,'O tempo da corrida acabou.')
  const gates=R.track(r.i).gates,g=gates[r.next%gates.length],n=Math.hypot(p.x-g[0],p.y-g[1]);if(n>R.gate){r.far=1e9;return}
  // Pelo meio do arco, um galope. Pela beirada, só a passagem.
  const sweet=n<=R.sweet;if(!sweet&&n<r.far-.5){r.far=n;return}
  if(sweet)r.boost=t+R.boostMs;r.far=1e9;if(++r.next>R.total)finish(p,r,t)
 }
 function finish(p,r,t){
  const ms=t-r.at,place=++r.heat.done,W=world.turf,k=R.track(r.i),mine=W.board.find(q=>q.id===p.id),day=T.day(t),out=['Chegada em '+R.clock(ms)];quit(p)
  if(mine){if(ms<mine.ms)Object.assign(mine,{...who(p),ms})}else W.board.push({...who(p),ms})
  W.board.sort((a,b)=>a.ms-b.ms);W.board.length=Math.min(W.board.length,200)
  if(!W.record[k.key]||ms<W.record[k.key].ms){W.record[k.key]={name:p.name,ms};messages.push('⚑ '+p.name+' bateu o recorde da '+k.name+': '+R.clock(ms)+'.')}
  if(p.turfDay?.day!==day)p.turfDay={day,n:0};if(p.turfDay.n<R.daily.most){p.turfDay.n++;p.gold+=R.daily.gold;earn(p,R.daily.xp*p.level);out.push('+'+R.daily.gold+' ouro')}
  const week=rules.seasons.week(t);if(p.turfWins?.week!==week)p.turfWins={week,n:0}
  if(r.rivals>1){out.push(place+'º lugar');if(place===1&&p.turfWins.n<5){p.turfWins.n++;p.medals=R.medals(p)+R.win;out.push('+1 medalha')}}
  note(p,out.join(' · ')+'.');save(p);persist()
 }
 const speed=(p,t)=>{const r=runs.get(p);return r&&t>=r.at?R.speed*(r.boost>t?R.boost:1):null}
 function turnWeek(t){
  const W=world.turf,week=rules.seasons.week(t);if(W.week===week)return;const last=W.week!=null&&W.board.slice(0,3);W.week=week;W.board=[]
  if(last?.length){last.forEach((q,i)=>W.prizes[q.id]=num(W.prizes[q.id])+R.podium[i]);messages.push('⚑ Corrida da semana: '+last.map((q,i)=>(i+1)+'º '+q.name).join(', ')+'.')}
  persist()
 }
 // ---- Gestos.
 function gesture(p,id,t){
  const q=G.get(id);if(!q)return 'Gesto desconhecido.'
  if(p.match||p.down||p.out||p.lift||p.aloft||p.rowing||racing(p,t)||mounted(p))return 'Desça e pouse primeiro.'
  if(q.love!=null){const v=pairOf(p.id);if(!v||T.stage(v.done)<q.love)return 'A valsa se aprende nas '+T.names[q.love]+'.';if(!close(p,byId(other(v,p.id).id),t,90))return 'A valsa é a dois. Chame seu par para perto.'}
  if(q.hold&&p.emote?.k===q.key){delete p.emote;return}
  stop(p);p.emote={k:q.key,at:t};marks.set(p,{x:p.x,y:p.y})
 }
 // ---- Correio.
 const box=id=>Object.hasOwn(world.post,id)?world.post[id]:[],setBox=(id,q)=>{if(q.length)world.post[id]=q;else delete world.post[id]}
 function letter(p,{id,text,good,n},t,muted){
  if(typeof id!=='string'||!community.friend(p.id,id)||community.blocked(p.id,id))return 'Cartas são só para amigos.'
  if(muted)return 'Envio suspenso pela equipe.'
  const body=typeof text==='string'?clean(text).slice(0,M.text):'',g=good==null||good===''?null:M.get(good);if(good&&!g)return 'Isso não vai pelo correio.'
  if(!body&&!g)return 'Escreva algo ou anexe um presente.'
  if(g&&(!Number.isInteger(n)||n<1||n>g.most))return 'O correio leva até '+g.most+' de '+g.name.toLowerCase()+'.'
  if(g&&M.has(p,g)<n)return 'Você não tem '+n+' de '+g.name.toLowerCase()+'.'
  const q=box(id);if(q.length>=M.box)return 'A caixa de correio desse amigo está cheia.'
  if(q.filter(l=>l.from.id===p.id).length>=M.each)return 'Esse amigo ainda tem '+M.each+' cartas suas para ver.'
  if(!limit('post:'+p.id,6,60000))return 'Aguarde antes de enviar outra carta.'
  if(g)rules.works.take(p,g,n);setBox(id,[...q,{id:randomUUID(),from:who(p),text:body,at:t,...(g?{gift:{key:good,n}}:{})}]);persist()
  const a=byId(id);if(a)note(a,'✉ Chegou uma carta de '+p.name+'.');return 'Carta enviada.'
 }
 function mail(p,op,id){
  const q=box(p.id),l=q.find(l=>l.id===id);if(!l)return 'Carta não encontrada.'
  if(op==='postRead'){if(!l.read){l.read=true;persist()}return}
  if(op==='postTake'){if(!l.gift)return 'Esta carta não traz presente.';const g=M.get(l.gift.key),n=l.gift.n;M.give(p,g,n);delete l.gift;l.read=true;persist();return '+'+n+' '+g.name.toLowerCase()+'.'}
  if(l.gift)return 'Pegue o presente antes de apagar.'
  setBox(p.id,q.filter(v=>v!==l));persist();return 'Carta apagada.'
 }
 function sweep(t){
  let moved=false;for(const id of Object.keys(world.post)){
   const stay=[];for(const l of world.post[id]){const age=t-l.at
    if(l.gift&&l.from.id&&age>M.back){moved=true;setBox(l.from.id,[...box(l.from.id),{id:randomUUID(),from:{id:'',name:'Correio'},text:'Seu presente não foi retirado e voltou.',at:t,gift:l.gift}]);continue}
    if(!l.gift&&age>M.keep){moved=true;continue}stay.push(l)}
   setBox(id,stay)}
  for(const [id,until] of Object.entries(world.rest))if(until<=t){delete world.rest[id];moved=true}
  if(moved)persist()
 }
 // ---- Pedidos do jogador.
 function action(p,a,t,muted){
  const {op,id,kind,name}=a
  if(op==='tieAsk')return ['par','irmao','carona'].includes(kind)?invite(p,kind,id,t):'Convite desconhecido.'
  if(op==='tieYes'||op==='tieNo')return answer(p,id,kind,op==='tieYes',t)
  if(op==='liftOff'){const g=[...players.values()].find(q=>q.lift===p.id);if(g){off(g);note(g,'A carona terminou.');return 'A carona terminou.'}return off(p)?'Você desceu.':'Você não está de carona.'}
  if(op==='pairEnd'){const q=pairOf(p.id);if(!q)return 'Você não tem um par.';if(altar&&[altar.a,altar.b].includes(p.id))altar=null;world.pairs=world.pairs.filter(v=>v!==q);for(const w of q.who){world.rest[w.id]=t+T.wedding.rest;const v=byId(w.id);if(v){show(v);if(v.emote?.k==='valsa')delete v.emote;if(v!==p)note(v,'Seu casamento com '+p.name+' terminou.')}}persist();return 'O casamento terminou.'}
  if(op==='oathName'){const o=oathOf(p.id);if(!o||o.who[0].id!==p.id)return 'Só quem começou a irmandade muda o nome.';if(!T.name(name))return 'Use de 3 a 22 letras ou números.';o.name=name.trim();for(const w of o.who){const v=byId(w.id);if(v)show(v)}persist();return 'Agora vocês são '+o.name+'.'}
  if(op==='oathEnd'){const o=oathOf(p.id);if(!o)return 'Você não fez um juramento.';o.who=o.who.filter(w=>w.id!==p.id);if(o.who.length<2)world.oaths=world.oaths.filter(v=>v!==o);show(p);for(const w of o.who){const v=byId(w.id);if(v){show(v);note(v,p.name+' deixou a irmandade.')}}persist();return 'Você deixou a irmandade.'}
  if(op==='turfJoin')return join(p,t)
  if(op==='turfBuy'){const q=R.shop.find(q=>q.id===id);if(!q)return 'Item desconhecido.';if(R.got(p).includes(id))return 'Você já tem.';if(R.medals(p)<q.price)return 'Custa '+q.price+' medalhas.';p.medals-=q.price;p.turfGot=[...R.got(p),id];save(p);return q.name+' liberada no guarda-roupa.'}
  if(op==='gesture')return gesture(p,id,t)
  if(op==='postSend')return letter(p,a,t,muted)
  return mail(p,op,id)
 }
 // Lutar solta a carona e o gesto. Quem corre não luta.
 function fight(p,t){if(racing(p,t))return 'Termine a corrida primeiro.';off(p);if(p.emote)delete p.emote}
 const moved=p=>{off(p);if(p.emote&&G.get(p.emote.k)?.hold)delete p.emote}
 function step(p,t){
  if(p.lift)carry(p,t)
  if(p.emote){const q=G.get(p.emote.k),m=marks.get(p);if(!q||q.ms&&t-p.emote.at>q.ms||p.down||m&&d(p,m)>3||q.love!=null&&!close(p,byId(p.knot?.w),t,90))delete p.emote}
  race(p,t)
 }
 let half=0,minute=0
 function tick(t){
  if(t-half<500)return;half=t;ceremony(t);duet(t);if(t>=minute){minute=t+60000;turnWeek(t);sweep(t)}
 }
 const calm=(p,t)=>racing(p,t)||!!altar&&!p.room&&d(p,T.altar)<=T.altar.crowd
 // Muda a cada instante: convites, cerimônia e corrida em andamento.
 function live(p,t){
  const r=runs.get(p),i=R.at(t),h=heats.get(i),q=waiting(p,t).map(({id,name,kind})=>({id,name,kind}))
  return {...(q.length?{asks:q}:{}),...(altar&&!p.room&&d(p,T.altar)<900?{altar:{names:altar.names,at:altar.at,end:altar.end,guests:altar.guests.size}}:{}),...(h&&h.at>t&&R.near(p,i)?{heat:{at:h.at,n:h.live.size}}:{}),
   ...(r?{run:{i:r.i,at:r.at,next:r.next,boost:r.boost,...(r.heat.live.size+r.heat.done>1?{of:r.heat.n,place:r.heat.done+1+[...r.heat.live].filter(id=>{const a=byId(id),v=a&&runs.get(a);return v&&a!==p&&v.next>r.next}).length}:{})}}:{}),mail:box(p.id).filter(l=>!l.read).length}
 }
 function view(p,t){
  const q=pairOf(p.id),o=oathOf(p.id),W=world.turf,i=R.at(t),near=a=>a&&a!==p&&here(a,t)&&rules.sameSpace(p,a)&&d(p,a)<=T.near
  if(q)today(q,t)
  return {pair:q&&{...other(q,p.id),at:q.at,done:q.done,n:Math.floor(q.n),paid:q.paid,online:!!here(byId(other(q,p.id).id),t)},rest:world.rest[p.id]>t?world.rest[p.id]:undefined,
   oath:o&&{name:o.name,deeds:o.deeds,lead:o.who[0].id===p.id,who:o.who.map(w=>({name:w.name,online:!!here(byId(w.id),t)}))},
   friends:community.friends(p.id).map(a=>({id:a.id,name:a.name,near:!!near(byId(a.id)),free:!pairOf(a.id),loose:!oathOf(a.id)})),
   ride:[...players.values()].filter(a=>near(a)&&d(p,a)<=L.range&&known(p,a)).slice(0,8).map(who),mail:box(p.id),
   turf:{i,board:W.board.slice(0,R.board).map(({name,ms})=>({name,ms})),mine:W.board.find(v=>v.id===p.id)?.ms,record:W.record[R.tracks[i].key]}}
 }
 return {prepare,action,step,tick,killed,speed,calm,fight,moved,live,view,racing,world}
}
export const isTie=op=>['tieAsk','tieYes','tieNo','liftOff','pairEnd','oathName','oathEnd','turfJoin','turfBuy','gesture','postSend','postRead','postTake','postDrop'].includes(op)
