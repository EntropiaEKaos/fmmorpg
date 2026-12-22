// Aliados contratados dentro das expedições: seguir, desviar, bater, chamar atenção e curar.
// Eles existem só na sala do grupo. Não entram na lista de jogadores, não gastam conexão e não são salvos.
import './rifts.js'
const A=rules.allies,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),SPEED=3.8
export function hire(p,r,index,count){
 const h=A.get(p.hired[index]),power=A.power(p,h.key)
 const a={id:'aliado-'+r.room+'-'+h.key,ally:h.key,role:h.role,power,name:h.name,job:h.job,race:h.race,skin:h.skin,hair:h.hair,color:h.color,level:p.level,room:r.room,squad:p.squad||null,
  x:-170,y:(index*2+1-count)*30,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],gallery:[],discipline:[],path:-1,depth:0,practice:Array(9).fill(0),mount:-1,down:0,at:0,flash:0,next:0,care:0}
 a.gx=a.x;a.gy=a.y;a.hp=a.full=Math.round(rules.stats(a).hp*(h.role==='escudo'?1.5:1)*power);return a
}
export function stepAllies(r,t,group,{crew,open,inHazard}){
 if(!r.allies.length)return
 const lead=group[0];if(!lead)return
 const foes=r.won?[]:crew(r).filter(m=>!m.decoy),seen=foes.filter(m=>!m.shield)
 for(const a of r.allies){
  if(a.down){if(t<a.down)continue;a.down=0;a.hp=Math.ceil(a.full*.6);a.x=lead.x;a.y=lead.y}
  if(a.hp<=0){a.hp=0;a.down=t+15000;a.gx=a.x;a.gy=a.y;continue}
  const go=(x,y,keep=4)=>{const n=Math.hypot(x-a.x,y-a.y);if(n<=keep){a.gx=a.x;a.gy=a.y;return}const s=Math.min(SPEED,n-keep+.1);for(const w of [0,.8,-.8,1.6,-1.6]){const q=Math.atan2(y-a.y,x-a.x)+w,u=a.x+s*Math.cos(q),v=a.y+s*Math.sin(q);if(open(r,u,v)){a.x=Math.round(u*10)/10;a.y=Math.round(v*10)/10;a.gx=x;a.gy=y;return}}}
  // Desvia de golpe perto de acertar. Quem é pego longe da borda nem sempre escapa.
  const risk=r.hazards.filter(h=>h.at>t&&h.at-t<1100)
  if(risk.some(h=>inHazard(h,a))){
   if(!a.safe||risk.some(h=>inHazard(h,a.safe))){
    const spots=risk.flatMap(h=>h.safe||[]).map(s=>({x:s.x,y:s.y}));for(const n of [34,68,102])for(let i=0;i<10;i++)spots.push({x:a.x+n*Math.cos(i*.628),y:a.y+n*Math.sin(i*.628)})
    a.safe=spots.filter(s=>open(r,s.x,s.y)&&!risk.some(h=>inHazard(h,s))).sort((u,v)=>d(u,a)-d(v,a))[0]||null
   }
   if(a.safe)go(a.safe.x,a.safe.y,1);continue
  }
  a.safe=null
  if(t>=(a.bite||0)){a.bite=t+1000;const n=foes.filter(m=>!m.still&&d(m,a)<42).length;if(n){a.hp-=Math.ceil(n*(3+(foes[0].power||20)*.12)*(a.role==='escudo'?.5:1));a.flash=t}else a.hp=Math.min(a.full,a.hp+Math.ceil(a.full*.01))}
  if(a.role==='cura'&&t>=a.care){
   const worst=[...group,...r.allies.filter(o=>!o.down)].map(o=>({o,k:o.hp/(o.full||rules.stats(o).hp)})).filter(q=>q.k<.72&&d(q.o,a)<230).sort((x,y)=>x.k-y.k)[0]
   if(worst){const max=worst.o.full||rules.stats(worst.o).hp;worst.o.hp=Math.min(max,worst.o.hp+Math.ceil(max*.16*a.power));worst.o.blessed=t;a.care=t+5500;a.at=t;a.fx=3;a.tx=worst.o.x;a.ty=worst.o.y;continue}
  }
  const near=[...seen].sort((x,y)=>d(x,a.role==='escudo'?a:lead)-d(y,a.role==='escudo'?a:lead))[0],m=a.role!=='escudo'&&r.boss&&seen.includes(r.boss)&&seen.length<4?r.boss:near
  if(!m){const i=r.allies.indexOf(a);go(lead.x-34,lead.y+(i?30:-30),12);continue}
  const reach=a.role==='escudo'||a.job===3?40:145;go(m.x,m.y,reach-8)
  if(d(m,a)<=reach&&t>=a.next){
   a.next=t+1250;const n=Math.max(1,Math.round(rules.stats(lead).atk*{escudo:.5,dano:.95,cura:.35}[a.role]*a.power*(m.soft||1)))
   m.h-=n;m.flash=t;a.at=t;a.fx=0;a.tx=m.x;a.ty=m.y;a.facing=Math.atan2(m.y-a.y,m.x-a.x)
  }
 }
}
