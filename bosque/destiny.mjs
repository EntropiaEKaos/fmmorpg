// Destino no servidor: prova, voto, devoção, habilidade do lado escolhido e constelações completas.
import './rules.js'
const live=new WeakMap(),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pvp=p=>rules.evolution?.pvp(p)??true
const state=p=>{let s=live.get(p);if(!s)live.set(p,s={boost:0,until:0,shell:0,look:0});return s}
// Dano que sai contra monstro: lado, constelações e a parte que volta em vida.
export function fateStrike(p,m,damage,t){
 if(damage<=0||pvp(p))return damage
 const side=rules.fate?.side(p),s=live.get(p),Z=rules.zodiac;let k=1,leech=0
 if(p.lit?.length)k+=(Z.bonus(p,'dano')+(m.elite||m.giant||m.colossus||m.name?Z.bonus(p,'chefe'):0))/100
 if(side?.key==='sombra'){const r=rules.fate.rank(p);k+=(4+r)/100;leech=1+.5*r;if(s?.until>t){k+=s.boost/100;leech+=10}}
 const n=k===1?damage:Math.round(damage*k);if(leech&&!m.dummy&&p.hp>0)p.hp=Math.min(rules.stats(p).hp,p.hp+Math.ceil(Math.min(n,Math.max(0,m.h))*leech/100))
 return n
}
export function fateGuard(p,damage,t){
 if(damage<=0||pvp(p))return damage;const side=rules.fate?.side(p),s=live.get(p);let k=1-(p.lit?.length?rules.zodiac.bonus(p,'guarda'):0)/100
 if(side?.key==='luz')k-=(4+rules.fate.rank(p))/100;if(s?.shell>t)k-=.2
 return k===1?damage:Math.max(1,Math.round(damage*k))
}
export function destiny({players,messages,earn,save}){
 const F=rules.fate,Z=rules.zodiac,note=(p,text)=>{p.fateNote={text,at:Date.now()}},checked=new WeakSet(),num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0
 function show(p){const s=F.side(p),r=s?F.rank(p):0;if(!s){if(p.omen)delete p.omen}else if(p.omen?.k!==s.key||p.omen.r!==r)p.omen={k:s.key,r}}
 // Refaz as constelações completas. A lista salva só serve para avisar o que é novo.
 function sky(p,quiet){
  const now=Z.list.filter(q=>Z.whole(p,q)).map(q=>q.key),had=Array.isArray(p.lit)?p.lit:[],fresh=now.filter(k=>!had.includes(k));if(now.length!==had.length||fresh.length){p.lit=now;save(p)}
  const all=now.length===Z.list.length;if(!!p.astral!==all){if(all)p.astral=true;else delete p.astral}
  if(fresh.length&&!quiet){const q=Z.get(fresh[0]);note(p,'✧ '+q.name+' brilha inteira: '+q.effect+'.');if(all)messages.push('✧ '+p.name+' acendeu o céu inteiro.')}
 }
 function prepare(p){
  if(checked.has(p))return;checked.add(p);for(const k of ['fateNote','fateFx','omen'])delete p[k]
  if(p.fate!==undefined){const f=p.fate&&typeof p.fate==='object'&&!Array.isArray(p.fate)?p.fate:{},side=F.side({fate:f}),q=f.trial;p.fate={...(side?{side:side.key,at:num(f.at),dev:num(f.dev)}:{}),...(q&&Object.hasOwn(F.sides,q.side??'')&&q.side!==side?.key?{trial:{side:q.side,n:num(q.n),need:q.need===F.proof&&!side?F.proof:F.again.proof}}:{})};if(!Object.keys(p.fate).length)delete p.fate}
  if(p.fateAt!==undefined&&!Number.isFinite(p.fateAt))delete p.fateAt
  if(p.lit!==undefined&&!Array.isArray(p.lit))delete p.lit;sky(p,!p.lit);show(p)
 }
 function action(p,{op,id},t){
  if(op==='fateUse')return use(p,t)
  if(p.down||p.out)return
  if(!F.near(p))return 'Vá até o '+F.mirror.name+', no Vale dos Espelhos.'
  if(p.level<F.level)return 'O espelho só responde a partir do nível '+F.level+'.'
  const side=F.side(p)
  if(op==='fateTrial'){
   const q=typeof id==='string'&&Object.hasOwn(F.sides,id)?F.sides[id]:null;if(!q)return 'Caminho desconhecido.'
   if(side===q)return 'Este já é o seu caminho.'
   if(p.fate?.trial?.side===id)return 'Esta prova já começou.'
   if(side&&t-p.fate.at<F.again.rest)return 'O espelho só aceita outra prova em '+Math.ceil((p.fate.at+F.again.rest-t)/86400000)+' dias.'
   p.fate={...p.fate,trial:{side:id,n:0,need:side?F.again.proof:F.proof}};save(p);return 'Prova da '+q.name+': vença '+p.fate.trial.need+' monstros fortes '+q.proof+' e volte.'
  }
  const q=p.fate?.trial;if(!q)return 'Escolha uma prova primeiro.'
  if(q.n<q.need)return 'Faltam '+(q.need-q.n)+' vitórias '+F.sides[q.side].proof+'.'
  if(side){if(p.gold<F.again.gold)return 'Trocar de caminho pede '+F.again.gold+' de ouro.';p.gold-=F.again.gold}
  p.fate={side:q.side,at:t,dev:0};show(p);p.fateFx={k:q.side,at:t,vow:true};save(p);messages.push(F.sides[q.side].icon+' '+p.name+' escolheu a '+F.sides[q.side].name+'.');return F.sides[q.side].say
 }
 function use(p,t){
  const s=F.side(p);if(!s)return p.level<F.level?'Luz e Sombra chamam a partir do nível '+F.level+'.':'Escolha Luz ou Sombra no '+F.mirror.name+'.'
  if(p.down||p.out)return
  if(pvp(p))return s.active+' não funciona em área PvP.'
  if((p.fateAt||0)>t)return s.active+' volta em '+Math.ceil((p.fateAt-t)/1000)+' s.'
  const r=F.rank(p)
  if(s.key==='sombra'){const z=state(p);z.boost=28+3*r;z.until=t+8000;p.blessed=t}
  else for(const a of players.values())if(!a.down&&!a.out&&!pvp(a)&&(a===p||p.squad&&a.squad===p.squad)&&rules.sameSpace(p,a)&&rules.wings.reach(p,a)&&d(a,p)<=F.radius){const m=rules.stats(a).hp;a.hp=Math.min(m,a.hp+Math.ceil(m*(20+3*r)/100));state(a).shell=t+6000;a.blessed=t}
  p.fateAt=t+F.cooldown;p.fateFx={k:s.key,at:t};save(p);return s.active+'!'
 }
 function killed(p,m,t){
  if(pvp(p))return;const f=p.fate,q=f?.trial
  if(q&&m.tier>=3&&q.n<q.need&&F.trying(q.side,t)&&++q.n===q.need){note(p,'A prova terminou. Volte ao '+F.mirror.name+'.');save(p)}
  const s=F.side(p);if(s&&F.good(s.key,t)){const was=F.rank(p);f.dev=num(f.dev)+(m.giant||m.colossus?8:m.elite?3:1);const now=F.rank(p);if(now>was){show(p);note(p,s.icon+' '+F.names[now]+' da '+s.name+'.');save(p)}}
  if(!p.lit?.length)return;const x=Z.bonus(p,'xp'),g=Z.bonus(p,'ouro'),h=Z.bonus(p,'folego');if(x)earn(p,Math.ceil((m.xp??25*m.tier)*x/100));if(g)p.gold+=Math.ceil((m.gold??5*m.tier)*g/100);if(h&&p.hp>0){const max=rules.stats(p).hp;p.hp=Math.min(max,p.hp+Math.ceil(max*h/100))}
 }
 function step(p,t){const s=state(p);if(t<s.look)return;s.look=t+4000;sky(p)}
 const pace=p=>p.lit?.length?1+Z.bonus(p,'passo')/100:1
 return {prepare,action,killed,step,pace}
}
export const isDestiny=op=>['fateTrial','fateVow','fateUse'].includes(op)
