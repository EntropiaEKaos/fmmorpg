// Guerra pelo mapa no servidor: convocação, campo de cerco, recrutas, catapultas, posse dos domínios e tributo.
import {randomUUID} from 'node:crypto'
import './rules.js'
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function feud({data,players,mobs,messages,earn,stop,save,persist,down}){
 const F=rules.feud,S=rules.siege,kept=obj(data.feud),guild=name=>(data.guilds||[]).find(g=>g.name===name)
 const world=data.feud={week:Number.isInteger(kept.week)?kept.week:null,own:F.domains.map((_,i)=>typeof kept.own?.[i]==='string'?kept.own[i]:''),rest:F.domains.map((_,i)=>num(kept.rest?.[i])),wins:Object.fromEntries(Object.entries(obj(kept.wins)).filter(([,n])=>num(n))),fought:Object.fromEntries(Object.entries(obj(kept.fought)).filter(([,g])=>typeof g==='string')),crown:typeof kept.crown==='string'?kept.crown:'',due:Object.fromEntries(Object.entries(obj(kept.due)).filter(([,n])=>num(n)))}
 const wars=new Map(),checked=new WeakSet(),byId=id=>{for(const a of players.values())if(a.id===id)return a}
 const online=(p,t)=>p&&t-p.last<6000,note=(p,text)=>{p.warNote={text,at:Date.now()}}
 const owner=i=>{if(world.own[i]&&!guild(world.own[i]))world.own[i]='';return world.own[i]},held=name=>F.domains.filter(q=>owner(q.i)===name)
 function prepare(p){
  if(!checked.has(p)){checked.add(p);delete p.warNote;if(p.warMarks!==undefined)p.warMarks=F.marks(p);if(p.warGot!==undefined)p.warGot=F.got(p).filter(id=>F.shop.some(q=>q.id===id))}
  const n=world.due[p.id];if(n){delete world.due[p.id];p.warMarks=F.marks(p)+n;note(p,'Sua guilda venceu a semana: +'+n+' marcas de guerra.');persist()}
 }
 const warOf=p=>{for(const w of wars.values())if(w.lists.some(l=>l.includes(p.id)))return w}
 const sideOf=(w,p)=>w.lists[0].includes(p.id)?0:w.lists[1].includes(p.id)?1:-1
 // ---- Convocação.
 function attack(p,i,t){
  const q=Number.isInteger(i)&&F.domains[i];if(!q)return 'Domínio desconhecido.'
  if(!p.guild)return 'A guerra é entre guildas. Entre em uma ou funde a sua.'
  if(p.level<F.level)return 'A guerra pede nível '+F.level+'.'
  if(!F.free(p)||!F.near(p,q))return 'Vá até '+q.name+' para declarar o ataque.'
  if(warOf(p)||[...wars.values()].some(w=>w.guilds.includes(p.guild)))return 'Sua guilda já tem uma batalha.'
  if([...wars.values()].some(w=>w.i===i))return 'Este domínio já está em disputa.'
  const lord=owner(i);if(lord===p.guild)return 'Este domínio já é da sua guilda.'
  if(world.rest[i]>t)return q.name+' está em trégua por mais '+Math.ceil((world.rest[i]-t)/3600000)+' h.'
  if(lord&&!F.inWindow(t))return 'Domínio com dono só se ataca das 19h às 22h de Brasília.'
  if(held(p.guild).length>=F.most)return 'Uma guilda governa até '+F.most+' domínios.'
  const w={id:'cerco-'+randomUUID(),i,guilds:[p.guild,lord],at:t+(lord?F.muster.held:F.muster.free),lists:[[p.id],[]],homes:new Map(),units:[],live:false};wars.set(w.id,w)
  messages.push('⚔ '+p.guild+' convoca para tomar '+q.name+(lord?', de '+lord+'. Defensores, às armas!':'!'));return 'Convocação aberta. A batalha começa em '+Math.round((w.at-t)/1000)+' s.'
 }
 function join(p,id,t){
  const w=wars.get(id);if(!w)return 'Esta batalha já terminou.'
  const s=p.guild?w.guilds.indexOf(p.guild):-1;if(s<0)return 'Só as guildas em guerra entram.'
  if(p.level<F.level)return 'A guerra pede nível '+F.level+'.'
  if(warOf(p))return 'Você já está na lista.'
  if(w.lists[s].length>=F.size)return 'Seu lado já tem '+F.size+' heróis.'
  if(w.live&&!F.free(p))return 'Fique em um lugar seguro, fora de expedições.'
  w.lists[s].push(p.id);if(w.live)enter(w,p,s,t);return w.live?'Você entrou na batalha.':'Você está na lista. Esteja em um lugar seguro na hora.'
 }
 // ---- Entrada e saída de um herói.
 function enter(w,p,s,t){
  w.homes.set(p.id,{room:p.room||0,x:p.x,y:p.y});Object.assign(p,{match:w.id,team:s,room:S.room,queue:0,out:false,summon:null,hot:null,root:0,guard:t+3000});delete p.aloft;delete p.emote;p.cool?.fill(0);p.cd?.fill(0)
  const m=rules.stats(p);p.hp=m.hp;p.mp=m.mp;base(p,s,w.lists[s].indexOf(p.id));const r=w.units.find(u=>u.fort.k==='soldado'&&u.fort.team===s);if(r)remove(w,r)
 }
 function base(p,s,n){const [x,y]=S.base(s);p.x=x;p.y=y+(n%5-2)*34;stop(p)}
 function release(w,p){
  const h=w.homes.get(p.id)||{room:0,x:0,y:0};Object.assign(p,{match:null,out:false,down:0,room:h.room,x:h.x,y:h.y,hot:null,summon:null,root:0,guard:0});w.homes.delete(p.id);stop(p);const m=rules.stats(p);p.hp=m.hp;p.mp=m.mp
 }
 function quit(p,t){const w=warOf(p);if(!w)return 'Você não está em batalha.';const s=sideOf(w,p);w.lists[s]=w.lists[s].filter(id=>id!==p.id);if(w.live&&p.match===w.id){release(w,p);save(p);recruit(w,s,t)}else if(!w.live&&!w.lists[0].length)wars.delete(w.id);return 'Você deixou a batalha.'}
 // ---- Campo.
 function unit(w,k,team,x,y,hp,extra={}){const m={id:w.id.slice(0,14)+w.units.length+k+Math.random().toString(36).slice(2,6),room:S.room,match:w.id,x,y,tier:1,reach:0,scripted:true,respawn:Infinity,label:S.names[k],fort:{k,team},...extra};m.h=m.max=Math.ceil(hp);w.units.push(m);mobs.push(m);return m}
 function remove(w,m){m.h=0;const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);w.units=w.units.filter(u=>u!==m)}
 const looks=[[0,0],[2,1],[8,0],[4,1],[9,0]]
 function recruit(w,s,t,delay=0){const n=w.slot=(w.slot||0)+1,[x]=S.base(s),[job,race]=looks[n%5],strong=s===1&&!w.guilds[1]&&!w.captain;if(strong)w.captain=true;const m=unit(w,'soldado',s,x,(n%5-2)*34,w.power*S.hp.soldado*(strong?2.4:1),{lane:(n%5-2)*19,wake:t+delay,face:{job,race,skin:n%4,hair:n%5,color:s?0:3}});if(strong){m.label='Capitão da vila';m.elite=true}}
 function begin(w,t){
  const q=F.domains[w.i];for(const s of [0,1])w.lists[s]=w.lists[s].filter(id=>{const p=byId(id);return online(p,t)&&F.free(p)&&p.guild===w.guilds[s]})
  if(!w.lists[0].length){wars.delete(w.id);messages.push('⚔ O ataque a '+q.name+' foi cancelado.');return}
  const all=w.lists.flat().map(byId);w.power=Math.max(20,all.reduce((n,p)=>n+rules.stats(p).atk,0)/all.length);w.tough=Math.max(1,all.reduce((n,p)=>n+p.level,0)/all.length/25);w.live=true;w.start=t;w.end=t+F.limit;w.forge={side:-1,by:-1,ticks:0,next:0};w.step=t
  for(const s of [0,1])for(const f of S.forts(s))unit(w,f.k,s,f.x,f.y,w.power*S.hp[f.k]*w.tough)
  for(const s of [0,1]){for(const id of w.lists[s])enter(w,byId(id),s,t);for(let n=w.lists[s].length;n<F.size;n++)recruit(w,s,t)}
  messages.push('⚔ Começou a batalha por '+q.name+'!')
 }
 const alive=(w,k,s)=>w.units.find(u=>u.h>0&&u.fort.k===k&&u.fort.team===s),gates=w=>[0,1].map(s=>!!alive(w,'portao',s))
 const next=(w,s)=>alive(w,'torre',s)||alive(w,'portao',s)||alive(w,'cristal',s)
 function harm(w,a,n,t,by){
  if(a.hp!=null){const m=rules.stats(a).hp,v=Math.ceil(m*n*(a.guard>t?.35:1));a.hp-=v;a.flash=t;if(a.hp<=0)down(a,t);return}
  a.h-=Math.ceil(w.power*n);a.flash=t
 }
 function walk(w,u,x,y,n){
  // Para cruzar a muralha, primeiro alinha com o portão.
  for(const s of [0,1]){const g=(s?1:-1)*S.wall;if((u.x-g)*(x-g)<0){if(Math.abs(u.y)>S.gap-22||Math.abs(u.x-g)>40&&Math.abs(u.y)>30){x=g-Math.sign(g-u.x)*30;y=Math.sign(u.y)*14}break}}
  const dx=x-u.x,dy=y-u.y,k=Math.hypot(dx,dy);if(k<1)return;const q=Math.min(1,n/k),a=u.x+dx*q,b=u.y+dy*q,G=gates(w);if(S.pass(u.fort.team,a,u.y,G))u.x=a;if(S.pass(u.fort.team,u.x,b,G))u.y=b
 }
 function fight(w,t){
  const heroes=[0,1].map(s=>w.lists[s].map(byId).filter(p=>p&&p.match===w.id&&!p.out)),foes=s=>[...heroes[1-s],...w.units.filter(u=>u.h>0&&u.fort.team===1-s&&['soldado','catapulta'].includes(u.fort.k)&&!(u.wake>t))]
  const near=(u,list,r)=>{let best=null,n=r;for(const a of list){const k=d(u,a);if(k<=n){n=k;best=a}}return best}
  for(const u of [...w.units]){
   if(u.wake)u.shield=u.wake>t;if(u.h<=0||u.wake>t)continue;const {k,team}=u.fort
   if(k==='cristal'){u.shield=!!alive(w,'portao',team);continue}
   if(k==='torre'||k==='vigia'){if(t<(u.nextShot||0)||u.root>t)continue;const a=near(u,foes(team),S.shot.range);if(!a)continue;u.nextShot=t+S.shot.every;u.shot={x:a.x,y:a.y,at:t};harm(w,a,a.hp!=null?S.shot.hero:2,t);continue}
   if(k==='portao'||u.root>t)continue
   if(k==='catapulta'){const a=next(w,1-team);if(!a)continue;if(d(u,a)>S.cat.range)walk(w,u,a.x,0,S.cat.speed);else if(t>=(u.nextShot||0)){u.nextShot=t+S.cat.every;u.shot={x:a.x,y:a.y,at:t};harm(w,a,S.cat.hit,t)}continue}
   const G=S.grunt,prey=near(u,foes(team),G.sight),a=prey||next(w,1-team);if(!a)continue
   if(d(u,a)>G.range)walk(w,u,a.x-(prey?0:Math.sign(a.x-u.x)*20),prey?a.y:u.lane,G.speed);else if(t>=(u.nextShot||0)){u.nextShot=t+G.every;u.hitAt=t;harm(w,a,a.hp!=null?G.hero:a.fort.k==='soldado'||a.fort.k==='catapulta'?G.hit:G.wall,t)}
  }
  // Oficina do meio: só heróis seguram, e ela passa a render catapultas.
  const f=w.forge,on=[0,1].filter(s=>heroes[s].some(a=>!a.out&&!a.down&&Math.hypot(a.x,a.y)<=S.forge.r))
  if(on.length===1&&on[0]!==f.side){if(f.by!==on[0]){f.by=on[0];f.ticks=0}f.ticks+=100;if(f.ticks>=S.forge.hold){f.side=on[0];f.by=-1;f.ticks=0;f.next=t+4000}}else if(on.length!==1||on[0]===f.side){f.by=-1;f.ticks=0}
  if(f.side>=0&&t>=f.next){f.next=t+S.forge.every;if(w.units.filter(u=>u.fort.k==='catapulta'&&u.fort.team===f.side).length<2)unit(w,'catapulta',f.side,(f.side?1:-1)*26,0,w.power*S.hp.catapulta)}
  for(const u of w.units.filter(u=>u.h<=0)){const {k,team}=u.fort;remove(w,u);if(k==='soldado')recruit(w,team,t,S.grunt.back)}
  // Heróis caídos voltam da base; quem caiu da rede cede a vaga.
  for(const s of [0,1])for(const [n,id] of w.lists[s].entries()){const p=byId(id);if(!online(p,t)||p.match!==w.id){w.lists[s]=w.lists[s].filter(v=>v!==id);if(p?.match===w.id){release(w,p);save(p)}recruit(w,s,t);break}if(p.out){p.warBack??=t+F.back;if(t>=p.warBack){delete p.warBack;const m=rules.stats(p);p.out=false;p.hp=m.hp;p.mp=m.mp;p.guard=t+3000;base(p,s,n)}}}
  const whole=s=>w.units.filter(u=>u.fort.team===s&&!['soldado','catapulta'].includes(u.fort.k)).reduce((n,u)=>n+Math.max(0,u.h)/u.max,0)
  if(!alive(w,'cristal',1))return finish(w,0,t);if(!alive(w,'cristal',0))return finish(w,1,t);if(!w.lists[0].length)return finish(w,1,t);if(t>=w.end)finish(w,whole(0)>whole(1)+.01?0:1,t)
 }
 function finish(w,win,t){
  const q=F.domains[w.i],name=w.guilds[win],day=Math.floor(t/86400000);wars.delete(w.id);for(const u of [...w.units])remove(w,u);world.rest[w.i]=t+F.rest
  if(!win&&guild(name)){world.own[w.i]=name;world.wins[name]=num(world.wins[name])+1}
  for(const s of [0,1])for(const id of w.lists[s]){const p=byId(id);if(!p)continue;release(w,p);delete p.warBack;const g=s===win?F.prize.win:F.prize.loss;if(p.warDay?.day!==day)p.warDay={day,n:0};world.fought[p.id]=p.guild
   if(p.warDay.n<F.prize.paid){p.warDay.n++;p.gold+=g.gold;earn(p,g.xp*p.level);p.warMarks=F.marks(p)+g.marks;note(p,(s===win?'Vitória':'Derrota')+' em '+q.name+': +'+g.gold+' ouro e '+g.marks+' marcas de guerra.')}else note(p,(s===win?'Vitória':'Derrota')+' em '+q.name+'. As recompensas de hoje já acabaram.');save(p)}
  messages.push(win?'⚔ '+q.name+' resistiu ao ataque de '+w.guilds[0]+'.':'⚔ '+name+' tomou '+q.name+'!');persist()
 }
 // Virada da semana: a guilda com mais domínios leva a coroa, e o mapa recomeça neutro.
 function turn(t){
  const week=F.week(t);if(world.week===week)return
  if(world.week!=null){const score=name=>held(name).reduce((n,q)=>n+q.tier,0),names=[...new Set(world.own.filter(Boolean))].filter(guild).sort((a,b)=>score(b)-score(a)||num(world.wins[b])-num(world.wins[a]));world.crown=names[0]||''
   if(world.crown){for(const [id,g] of Object.entries(world.fought))if(g===world.crown&&guild(g).members.includes(id))world.due[id]=num(world.due[id])+F.prize.week;messages.push('♛ '+world.crown+' venceu a guerra da semana com '+held(world.crown).length+(held(world.crown).length>1?' domínios.':' domínio.')+' O mapa recomeça livre.')}
   world.own.fill('');world.rest.fill(0);world.wins={};world.fought={}}
  world.week=week;persist()
 }
 let last=0,slow=0
 function tick(t){
  if(t-last<100)return;last=t
  for(const w of [...wars.values()])if(w.live)fight(w,t);else if(t>=w.at)begin(w,t)
  if(t>=slow){slow=t+30000;turn(t)}
 }
 // ---- Golpe de herói em peça do campo. Devolve o dano que vale.
 function strike(p,u,damage){return u.fort.team===p.team||u.shield?0:['soldado','catapulta'].includes(u.fort.k)?damage:Math.max(1,Math.round(damage*S.blunt))}
 const passes=(p,x,y)=>{const w=wars.get(p.match);return !!w&&S.pass(p.team,x,y,gates(w))},inField=p=>!!p.match&&wars.has(p.match)
 function action(p,{op,i,id},t){
  if(op==='warCall')return attack(p,i,t)
  if(op==='warJoin')return join(p,id,t)
  if(op==='warLeave')return quit(p,t)
  if(op==='warTribute'){const list=p.guild?held(p.guild):[],day=Math.floor(t/86400000);if(!list.length)return 'Sua guilda não governa domínios.';if(p.level<F.level)return 'O tributo pede nível '+F.level+'.';if(p.warPaid===day)return 'Você já recebeu o tributo de hoje.';const g=F.tribute(list);p.warPaid=day;p.gold+=g.gold;p.bag[2]+=g.essence;save(p);return 'Tributo: +'+g.gold+' ouro e '+g.essence+' essências.'}
  const q=F.shop.find(q=>q.id===id);if(!q)return 'Item desconhecido.'
  if(q.tint&&F.got(p).includes(id))return 'Você já tem.';if(F.marks(p)<q.price)return 'Custa '+q.price+' marcas de guerra.'
  p.warMarks-=q.price;if(q.tint)p.warGot=[...F.got(p),id];else for(const [k,n] of Object.entries(q.bag))p.bag[k]+=n;save(p);return q.name+'.'
 }
 function live(p,t){
  const w=wars.get(p.match);if(w)return {id:w.id,i:w.i,end:w.end,guilds:w.guilds,forge:{side:w.forge.side,by:w.forge.by,k:Math.round(w.forge.ticks/S.forge.hold*100)},gates:gates(w),back:p.warBack}
 }
 const calls=(p,t)=>{const q=p.guild&&[...wars.values()].find(w=>w.guilds.includes(p.guild));return q?{id:q.id,i:q.i,at:q.at,live:q.live,side:q.guilds.indexOf(p.guild),n:q.lists[q.guilds.indexOf(p.guild)].length,mine:sideOf(q,p)>=0}:undefined}
 function view(p,t){return {own:F.domains.map(q=>owner(q.i)),rest:world.rest.map(n=>n>t?n:0),busy:[...wars.values()].map(w=>w.i),crown:world.crown,wins:world.wins,paid:p.warPaid===Math.floor(t/86400000)}}
 return {prepare,action,tick,strike,passes,inField,live,calls,view,world,wars}
}
export const isFeud=op=>['warCall','warJoin','warLeave','warTribute','warBuy'].includes(op)
