// Conta premium no servidor: dias por conta, presente do mês, descanso e estudo de ofício. Vale para todos os heróis da conta.
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},DAY=86400000,LONG=1100*DAY
// Herói sem conta (modo local) tem registro próprio. Nome de conta nunca tem dois-pontos.
export const premiumKey=(account,id)=>account||'heroi:'+id
export function premiumBook(data){
 if(data.premium?.ready)return data.premium.ready
 const kept=obj(obj(data.premium).accounts),accounts=Object.create(null)
 for(const [k,q] of Object.entries(kept))if(q&&typeof q==='object')accounts[k]={until:num(q.until),months:[...new Set((Array.isArray(q.months)?q.months:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<12))],log:(Array.isArray(q.log)?q.log:[]).filter(l=>l&&Number.isInteger(l.days)).slice(-30).map(l=>({at:num(l.at),days:l.days,why:String(l.why||'').slice(0,160)}))}
 data.premium={accounts}
 const book={accounts,until:key=>accounts[key]?.until||0,
  // Soma ou tira dias. Tirar nunca deixa a data no passado mais do que agora.
  grant(key,days,why,t){
   if(!Number.isSafeInteger(days)||!days||Math.abs(days)>365)throw Error('Use de 1 a 365 dias. Para tirar, use um número negativo.')
   const q=accounts[key]??={until:0,months:[],log:[]};if(days<0&&q.until<=t)throw Error('Esta conta não tem premium para tirar.')
   q.until=Math.min(t+LONG,Math.max(t,Math.max(t,q.until)+days*DAY));q.log=[...q.log,{at:t,days,why}].slice(-30);return q.until
  }}
 Object.defineProperty(data.premium,'ready',{value:book});return book
}
export function premium({data,save,account,learn}){
 const P=rules.premium,book=premiumBook(data),checked=new WeakSet(),beat=new WeakMap(),note=(p,text)=>{p.premiumNote={text,at:Date.now()}}
 function prepare(p,t){
  const first=!checked.has(p);if(first){checked.add(p);delete p.premiumNote;delete p.premium;if(p.rested!==undefined)p.rested={day:num(p.rested?.day),used:num(p.rested?.used)};if(p.study!==undefined)p.study={day:num(p.study?.day),n:num(p.study?.n)}}
  const key=premiumKey(account(p),p.id),q=book.accounts[key],until=q?.until||0,was=p.premium
  if(until>t){if(was!==until)p.premium=until;const m=P.month(t);if(!q.months.includes(m)){q.months.push(m);note(p,'❂ Presente de '+P.months[m]+': uma tinta, um móvel e uma pelagem.')}}
  else if(was!==undefined){delete p.premium;note(p,'❂ Seu premium terminou. Tudo o que você guardou continua seu.')}
  const mine=q?.months||[];if(mine.length?JSON.stringify(p.patron)!==JSON.stringify(mine):p.patron!==undefined){if(mine.length)p.patron=[...mine];else delete p.patron}
  if(p.coat!==undefined&&!P.got(p).includes(p.coat))delete p.coat
  away(p,t,until)
 }
 // Estudo: conta o tempo fora do jogo em que a conta tinha premium.
 function away(p,t,until){
  const old=num(p.seenAt);if(t-old>=60000||old>t)p.seenAt=t;const gap=Math.min(t,until)-old;if(!old||t-old<P.study.least||gap<=0||!rules.masters.job(p))return
  const day=Math.floor(t/DAY),used=p.study?.day===day?p.study.n:0,n=Math.min(P.study.day-used,Math.floor(gap/3600000*P.study.perHour));if(n<1)return
  p.study={day,n:used+n};learn(p,n);note(p,'❂ Enquanto você esteve fora: +'+n+' em '+rules.masters.job(p).name+'.');save(p)
 }
 // Descanso: gasta tempo só enquanto o herói está ganhando XP.
 function boost(p,xp,t){
  if(!p.premium)return xp;const day=Math.floor(t/DAY);if(p.rested?.day!==day)p.rested={day,used:0};if(p.rested.used>=P.rest.ms)return xp
  const last=beat.get(p)||0;beat.set(p,t);if(t-last<P.rest.idle)p.rested.used+=t-last;return xp*(1+P.rest.xp/100)
 }
 function action(p,{i}){
  if(i==null){delete p.coat;save(p);return 'Pelagem original.'}
  if(!Number.isInteger(i)||!P.coats[i])return 'Pelagem desconhecida.';if(!P.got(p).includes(i))return 'Esta pelagem é o presente de '+P.months[i]+'.';p.coat=i;save(p);return 'Pelagem '+P.coats[i].name+'.'
 }
 return {prepare,boost,action,book}
}
export const isPremium=op=>op==='coatSet'
