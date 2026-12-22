// Caminhar Junto no servidor: o veterano luta com a força de quem acompanha. O estado vale por instantes e não é salvo.
const now=new WeakMap(),active=p=>{const s=now.get(p);return s&&rules.together.mate(p,[s.mate])?s:null}
export const walkOut=(p,damage)=>{const s=active(p);return s&&damage>0?Math.max(1,Math.round(damage*s.out)):damage}
export const walkIn=(p,damage)=>{const s=active(p);return s&&damage>0?Math.ceil(damage*s.in):damage}
export function together({players,earn,save}){
 const W=()=>rules.together,checked=new WeakSet();let last=0
 function look(p){
  const a=W().mate(p,players.values()),s=a?{...W().scale(p,a),mate:a}:null
  if(s)now.set(p,s);else now.delete(p)
  const level=s?s.level:undefined;if(p.walking!==level){if(level==null)delete p.walking;else p.walking=level}
 }
 return {
  prepare(p){if(!checked.has(p)){checked.add(p);delete p.walking;look(p)}},
  refresh(p){if(p.walking!=null&&!active(p))delete p.walking},
  tick(t){if(t-last<500)return;last=t;for(const p of players.values())if(p.walk||now.has(p)||p.walking!=null)look(p)},
  // O veterano ganha XP como se o monstro fosse do nível dele; quem é ajudado ganha um pouco mais.
  killed(p,m){
   const xp=m.xp??25*m.tier;for(const a of players.values()){const s=active(a);if(!s||a!==p&&s.mate!==p)continue;if(!rules.sameSpace(a,p))continue
    earn(a,Math.round(xp*(s.xp-1)*.5));if(!s.mate.down)earn(s.mate,Math.round(xp*W().bonus/100));break}
  },
  action(p){p.walk=!p.walk;if(!p.walk)delete p.walk;look(p);save(p);return p.walk?'Caminhar Junto ligado. Sua força se ajusta quando houver alguém '+W().gap+' níveis abaixo no grupo.':'Caminhar Junto desligado.'}
 }
}
