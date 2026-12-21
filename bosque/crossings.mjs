export function cross(p,id,mobs,t,stop){
 const r=rules.routes.find(a=>a.id===id&&a.from===p.room)
 if(!r||Math.hypot(p.x-r.x,p.y-r.y)>32)return 'Aproxime-se da passagem.'
 if(p.match||p.down||p.out||p.root>t||p.transitUntil>t||rules.zone(p))return 'Travessia indisponível.'
 if(r.to>=12&&r.to<=13&&r.to>r.from&&mobs.some(m=>m.room===p.room&&m.h>0))return 'Derrote os guardiões deste andar para descer.'
 p.room=r.to;p.x=r.u;p.y=r.v;p.queue=0;p.target=null;p.transitUntil=t+900
 stop(p)
 return r.kind==='boat'?'Travessia concluída.':'Passagem atravessada.'
}
