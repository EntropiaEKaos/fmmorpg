import {ARCHIVE_ROOM,libraryAccess} from './library-world.mjs'
import {randomUUID} from 'node:crypto'
import {groupBoard,inRecruitment,isMural} from './group-board.mjs'
import {templates,edit,running,prize} from './content.mjs'
import {db,owner} from './storage.mjs'
import {drop} from './frontier.mjs'
import {prepareGrimoire,findTome,usableTome,grimoireView,grimoireAction,tomeAid} from './grimoire.mjs'
import {beginCast,casting} from './casting.mjs'
const dist=(p,a)=>Math.hypot(p.x-a.x,p.y-a.y)
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
const safe=s=>typeof s==='string'&&s.trim().length>0&&s.length<=240
export function campaign({players,mobs,world,messages,earn,home,stop,act,same,limit=()=>true,canFight=()=>true}){
 const data=world.data
 const catalog=data.catalog??=templates()
 catalog.seal??=templates().seal
 const imbue=(p,s)=>rules.imbue(p,s,catalog.seal.find(o=>o.id===p.seal&&p.seals?.includes(o.id)))
 catalog.balance??=rules.classes.map(([name,hp,mp,reach,atk],i)=>({id:'job'+i,name,hp,mp,reach,atk}))
 for(const [i,[name,hp,mp,reach,atk]] of rules.classes.entries()){
 if(!catalog.balance.some(c=>c.id==='job'+i))catalog.balance.push({id:'job'+i,name,hp,mp,reach,atk})
 }
 const balance=()=>catalog.balance.forEach(({hp,mp,reach,atk},i)=>rules.classes[i].splice(1,4,hp,mp,reach,atk))
 balance()
 const desk=data.desk??={tickets:[],bans:[],mail:[]}
 const all=()=>[...players.values()]
 const find=id=>all().find(p=>p.id===id)
 const group=p=>p.squad?all().filter(a=>a.squad===p.squad):[p]
 const groups=new Map(),runs=new Map(),shots=[]
 const groupLeader=p=>groups.get(p.squad)?.lead
 const createGroup=p=>{
  p.squad=randomUUID();groups.set(p.squad,{lead:p.id,turn:0});p.invite=null
 }
 const blocked=(a,b)=>[[a,b],[b,a]].some(([from,to])=>data.social?.blocked?.[from]?.some(q=>q.id===to))
 const board=groupBoard({group,find,leader:groupLeader,create:createGroup,blocked,limit})
 let active=[],next=0
 function leave(p){
 const g=groups.get(p.squad)
 const id=p.squad;p.squad=null
 if(!g)return
 const rest=all().filter(a=>a.squad===id)
 if(!rest.length)groups.delete(id)
 else if(g.lead===p.id)g.lead=rest[0].id
 board.prune(Date.now())
 }
 function init(p){
 if(!groups.has(p.squad))p.squad=null
 if(p.invite&&(!groups.has(p.invite.id)||p.invite.until<=Date.now()))p.invite=null
 if(p.room>=15&&!rules.isCapital(p.room)&&!rules.atSea?.(p.room)&&p.room<1000&&!(p.room===ARCHIVE_ROOM&&libraryAccess(p))&&!runs.get(p.room)?.ids.includes(p.id))home(p)
 prepareGrimoire(p)
 p.lore??={}
 p.shotCD??={}
 p.seals??=[]
 if(p.seal&&!catalog.seal.some(s=>s.id===p.seal))p.seal=null
 }
 function eligible(p){return group(p).filter(a=>same(p,a)&&!a.down&&!a.out&&dist(p,a)<240)}
 function distribute(p,m){
 const members=eligible(p),n=Math.max(members.length,1)
 const xp=Math.max(0,Math.ceil((m.xp??25*m.tier)*(1+.15*(n-1))*(active.length?Math.max(...active.map(e=>e.xp)):100)/100/n))
 const gold=Math.ceil((m.gold??5*m.tier)*(active.length?Math.max(...active.map(e=>e.gold)):100)/100/n)
 for(const a of members){earn(a,Math.round(xp*(1+(rules.evolution?.bonus(a,1)||0)/100)));a.gold+=Math.round(gold*(1+((rules.evolution?.bonus(a,0)||0)+(rules.tame?.bonus(a,'c')||0))/100))}
 const g=groups.get(p.squad)
 const receiver=g&&n>1?members[g.turn++%n]:p
 receiver.bag[2]+=m.tier;receiver.bag[p.kills%2]++
 if(m.item)prize(receiver,catalog.item.find(o=>o.id===m.item))
 else if(m.name||m.raid||m.elite||p.kills%3===0)drop(receiver,m.name?6:m.elite?4:m.tier)
 if(m.runBoss){
 const run=runs.get(m.room)
 if(run&&!run.won){
 run.won=true
 for(const a of all().filter(a=>a.room===m.room&&run.ids.includes(a.id))){
 a.runs=(a.runs||0)+1;a.gold+=run.cfg.gold;earn(a,run.cfg.xp);prize(a,catalog.item.find(i=>i.id===run.cfg.item))
 }
 messages.push('Vitória na raid · '+m.name+'!')
 }
 }
 }
 function launch(p,id){
 const g=groups.get(p.squad),cfg=catalog.raid.find(m=>m.id===id)
 if(!cfg||g?.lead!==p.id)return 'Somente o líder pode iniciar.'
 const members=group(p),cap=cfg.size?20:10
 // Cada grupo tem a própria sala. As extras vão de 100 a 999, e a paridade guarda o tamanho.
 let room=15+cfg.size
 if(runs.has(room)){room=100+cfg.size;while(runs.has(room)&&room<1000)room+=2}
 if(room>=1000)return 'Todas as salas de raid estão ocupadas.'
 if(members.length<cfg.min||members.length>cap)return 'Reúna de '+cfg.min+' a '+cap+' participantes.'
 if(members.some(a=>a.room!==p.room||a.down||a.match||a.queue||a.room>=15&&!rules.isCapital(a.room)||rules.zone(a)||Date.now()-a.last>4000))return 'Reúnam o grupo vivo na mesma área segura e fora das filas.'
 const boss={name:cfg.name,id:randomUUID(),room,tier:4,h:cfg.hp,max:cfg.hp,power:cfg.power,x:84,y:0,runBoss:true,phase:1,respawn:Infinity}
 mobs.push(boss)
 runs.set(room,{boss,cfg,ids:members.map(a=>a.id),end:Date.now()+900000})
 members.forEach((a,i)=>{a.room=room;a.x=-155+Math.floor(i/5)*22;a.y=(i%5-2)*31;stop(a)})
 return 'Raid iniciada!'
 }
 function raidTick(t){
 for(const [room,run] of runs){
 const people=all().filter(a=>a.room===room)
 if(!people.length||t>=run.end){
 for(const a of people)home(a)
 for(let i=mobs.length-1;i>=0;i--)if(mobs[i].room===room)mobs.splice(i,1)
 runs.delete(room);continue
 }
 const b=run.boss
 if(run.won)continue
 if(b.phase===1&&b.h<=.7*b.max){
 b.phase=2;b.shield=true;b.blast=null
 for(let i of [-1,1])mobs.push({id:randomUUID(),room,x:15,y:68*i,max:Math.ceil(b.max*.07),h:Math.ceil(b.max*.07),tier:3,elite:true,ward:true})
 }
 if(b.phase===2){
 b.shield=mobs.some(m=>m.room===room&&m.ward&&m.h>0)
 if(!b.shield&&b.h<=.35*b.max){b.phase=3;b.power=Math.ceil(b.power*1.25)}
 }
 }
 }
 function fire(p,{id,x,y},t,finished=false){
 const signature=rules.signature(p.job)
 const tome=findTome(p,id)
 if(tome&&!usableTome(p))return 'O Grimório está disponível apenas fora das zonas PvP e da arena.'
 const raw=tome??(id===signature.id?signature:catalog.shot.find(o=>o.id===id))
 const def=tome?rules.tomeProfile(p,tome):raw&&rules.aimedSkill(p,imbue(p,raw))
 if(!def||!Number.isFinite(x)||!Number.isFinite(y)||p.down||p.out||p.shotCD[id]>t||p.lock>t)return
 if(casting(p))return 'Já está conjurando.'
 if(p.mp<def.cost)return 'Mana insuficiente.'
 let dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)
 if(!Number.isFinite(d)||d<1)return 'Aponte para outro local.'
 if(!finished&&def.cast){
   if(p.root>t)return 'Imobilização impede a conjuração.'
   stop(p)
   return beginCast(p,def,t,when=>fire(p,{id,x,y},when,true))
 }
 const len=def.shape?Math.min(d,def.reach):def.reach
 const shot={...def,source:p.id,room:p.room,match:p.match,start:t,at:t+def.delay,x:p.x,y:p.y,u:p.x+dx/d*len,v:p.y+dy/d*len}
 shots.push(shot);p.mp-=def.cost;p.lock=t+200;p.shotCD[id]=t+def.cd;stop(p)
 }
 function tick(t){
 board.prune(t)
 for(let j=shots.length-1;j>=0;j--){
 const s=shots[j]
 if(t<s.at)continue
 shots.splice(j,1)
 const p=find(s.source)
 if(!p||!canFight(p,t)||p.down||p.out||p.room!==s.room||p.match!==s.match)continue
 if(s.grimoire&&(!usableTome(p)||tomeAid(p,s,all(),t)))continue
 act(p,13,s)
 }
 raidTick(t)
 if(t<next)return
 next=t+500
 const events=catalog.event.filter(e=>running(e,t))
 for(const e of events)if(!active.some(a=>a.id===e.id))messages.push('Evento iniciado · '+e.name)
 active=events
 for(let i=mobs.length-1;i>=0;i--){
 const m=mobs[i]
 if(m.design&&!catalog.beast.some(a=>a.id===m.design&&a.rev===m.rev&&enabled(a)))mobs.splice(i,1)
 }
 for(const a of catalog.beast)if(enabled(a)&&!mobs.some(m=>m.design===a.id)){
 const m={...a,h:a.hp,max:a.hp,room:mapIndex[a.room],design:a.id,label:a.name,elite:true}
 if(!a.boss){delete m.name;m.x0=m.x;m.y0=m.y}
 mobs.push(m)
 }
 }
 function enabled(a){return !catalog.event.some(e=>e.beast===a.id)||active.some(e=>e.beast===a.id)}
 function action(p,a,t){
 if(isMural(a.op))return board.edit(p,a,t)
 if(['craftTome','equipTome'].includes(a.op))return casting(p)?'Aguarde o fim da conjuração.':grimoireAction(p,a,t)
 const q=find(a.id),g=groups.get(p.squad)
 if(a.op==='seal'){
 if(casting(p))return "Aguarde o fim da conjuração."
 if(p.down||p.out||p.match)return 'Forja indisponível.'
 if(a.id===null){p.seal=null;return 'Selo desativado.'}
 const s=catalog.seal.find(o=>o.id===a.id)
 if(!s)return 'Selo desconhecido.'
 if(!p.seals.includes(s.id)){
 if((p.book?.['Lobo glacial']||0)<s.wolves)return 'Continue a caçada na Tundra Azul.'
 if(!(p.bag[7+s.rune]>=s.qty&&p.bag[2]>=s.essence))return 'Faltam materiais.'
 p.bag[7+s.rune]-=s.qty;p.bag[2]-=s.essence
 p.seals.push(s.id);p.crafts++;earn(p,10)
 }
 p.seal=s.id;return s.name+' ativado.'
 }
 if(a.op==='squad'){
 if(p.squad)return 'Você já está em um grupo.'
 createGroup(p);return 'Grupo criado.'
 }
 if(a.op==='invite'){
 if(g?.lead!==p.id||!inRecruitment(p,t)||!inRecruitment(q,t)||q.squad||q.invite?.until>t||blocked(p.id,q.id)||group(p).length>=20)return 'Convite indisponível.'
 q.invite={id:p.squad,by:p.name,until:t+60000};return 'Convite enviado.'
 }
 if(a.op==='declineInvite'){p.invite=null;return 'Convite recusado.'}
 if(a.op==='accept'){
 const inv=p.invite,host=find(groups.get(inv?.id)?.lead)
 if(p.squad||!host||!inRecruitment(host,t)||!inRecruitment(p,t)||inv.until<=t||blocked(p.id,host.id)||group(host).length>=20||inv.mural&&!board.confirmInvite(p,inv,host,t)){
  p.invite=null;return 'Convite expirado ou indisponível.'
 }
 p.squad=inv.id;p.invite=null;board.prune(t);return 'Você entrou no grupo.'
 }
 if(a.op==='leaveGroup'){if(p.room>=15&&!rules.isCapital(p.room)&&!rules.atSea?.(p.room))home(p);leave(p);return 'Você saiu do grupo.'}
 if(a.op==='launch')return launch(p,a.id)
 if(a.op==='exitRaid'&&p.room>=15&&!rules.isCapital(p.room)&&!rules.atSea?.(p.room)){home(p);return 'Você voltou ao bosque.'}
 if(a.op==='mystery'){
 const m=catalog.mystery.find(o=>o.id===a.id)
 if(!m)return
 let step=p.lore[m.id]||0
 if(step===2)return 'Mistério resolvido.'
 if(!step){
 if(p.room!==3+m.town)return 'Visite a cidade indicada.'
 if(norm(a.text)!==norm(m.word))return m.npc+' ainda não confia em você.'
 p.lore[m.id]=1;return 'Uma nova pista foi registrada.'
 }
 if(p.room!==mapIndex[m.room]||dist(p,m)>40)return 'Aproxime-se da relíquia.'
 if(norm(a.text)!==norm(m.answer))return 'A pedra permanece em silêncio.'
 p.lore[m.id]=2;p.gold+=m.gold;earn(p,m.xp);prize(p,catalog.item.find(o=>o.id===m.item));return 'Mistério resolvido! +'+m.gold+' ouro · +'+m.xp+' XP'
 }
 if(a.op==='report'){
 if(!safe(a.text))return 'Escreva uma mensagem de até 240 caracteres.'
 if(t-p.lastReport<30000)return 'Aguarde 30 segundos para abrir outro chamado.'
 p.lastReport=t
 desk.tickets.unshift({id:randomUUID(),author:p.name,from:p.id,target:q?.name||'',targetId:q?.id||'',text:a.text,at:t})
 desk.tickets.length=Math.min(300,desk.tickets.length)
 return 'Chamado registrado.'
 }
 }
 function view(p,t){
 const g=groups.get(p.squad),run=runs.get(p.room)
 const lore=catalog.mystery.map(m=>{
 const step=p.lore[m.id]||0
 const seen=step===1&&mapIndex[m.room]===p.room&&dist(p,m)<=55
 return {id:m.id,name:m.name,npc:m.npc,step,town:m.town+3,hint:step?m.clue:m.start,...(seen?{x:m.x,y:m.y,riddle:dist(p,m)<=40?m.riddle:null}:{})}
 })
 return {balance:catalog.balance.map(c=>[c.hp,c.mp,c.reach,c.atk]),lore,leader:g?.lead,party:group(p).map(a=>({id:a.id,name:a.name,room:a.room,hp:a.hp})),invite:p.invite?.until>t?p.invite.by:null,
 online:all().map(a=>({id:a.id,name:a.name,group:!!a.squad})),raids:catalog.raid,run:run&&{phase:run.boss.phase,end:run.end,shield:run.boss.shield,won:run.won,name:run.boss.name},
 mural:board.view(p,t),grimoire:grimoireView(p,t),signature:imbue(p,rules.signature(p.job)),seals:catalog.seal,spells:catalog.shot.map(s=>imbue(p,s)),shots:shots.filter(s=>same(p,{id:s.source,room:s.room,match:s.match})),events:active.map(e=>e.name),
 inbox:desk.tickets.filter(o=>o.from===p.id).slice(0,10),mail:desk.mail.filter(m=>m.id===p.id).slice(0,8)}
 }
 function banned(p,key){return desk.bans.find(a=>a.until>Date.now()&&(a.id===p?.id||a.account&&a.account===owner(key)))}
 function manage(req,actor,rank,role){
 const {op,id,text,kind}=req
 if(['save','remove'].includes(op)){
 if(rank!=='admin')throw Error('Apenas administrador.')
 const detail=edit(catalog,req)
 if(kind==='balance')balance()
 if(op==='save'&&kind==='beast')(id?catalog.beast.find(o=>o.id===id):catalog.beast.at(-1)).rev=randomUUID()
 next=0
 return kind+' · '+detail
 }
 if(op==='reply'){
 const ticket=desk.tickets.find(o=>o.id===id)
 if(!ticket||!safe(text))throw Error('Confira o chamado e a resposta.')
 ticket.reply=text;ticket.agent=actor
 return ticket.author
 }
 if(op==='unban'){
 if(rank!=='admin')throw Error('Apenas administrador.')
 desk.bans=desk.bans.filter(b=>b.id!==id);return id
 }
 let pair=[...players].find(([,a])=>a.id===id)
 if(!pair&&rank==='admin'&&['warn','ban'].includes(op)&&typeof id==='string'&&id.length<=100){const row=db.prepare("SELECT token,data FROM heroes WHERE json_extract(data,'$.id')=? LIMIT 1").get(id);if(row)pair=[row.token,JSON.parse(row.data)]}
 if(!pair)throw Error('Personagem desconectado ou inexistente.')
 const [key,q]=pair
 if(op==='goto'){
 const gm=[...players].find(([k,a])=>owner(k)===actor&&a.id===req.hero)?.[1]
 if(!gm||[gm,q].some(a=>a.room>=14||a.room===5||a.down||rules.zone(a)))throw Error('Escolha seu herói online. Destino ou origem restrita.')
 gm.room=q.room;gm.x=q.x;gm.y=q.y;stop(gm);return q.name
 }
 if(role(owner(key))||!safe(text))throw Error('Informe um motivo e selecione um jogador.')
 if(op==='warn'){
 desk.mail.unshift({id:q.id,actor,text,at:Date.now()});desk.mail.length=Math.min(500,desk.mail.length)
 }else if(op==='ban'){
 if(rank!=='admin'||![1,24,168,720].includes(req.hours))throw Error('Banimento restrito ao administrador.')
 desk.bans.push({id:q.id,name:q.name,account:owner(key),text,until:Date.now()+req.hours*3600000})
 for(const [k,a] of players)if(banned(a,k)){leave(a);a.last=0;stop(a)}
 }else throw Error('Operação inválida.')
 return q.name+' · '+text
 }
 function staffView(actor,rank){
 return {catalog:rank==='admin'?catalog:null,tickets:desk.tickets,bans:desk.bans.filter(b=>b.until>Date.now()).map(({account,...rest})=>rest),heroes:[...players].filter(([k])=>owner(k)===actor).map(([,a])=>a.id)}
 }
 return {tick,view,init,leave,fire,action,manage,staffView,banned,distribute,groupLeader}
}

export const inside=(s,a)=>rules.inside(s,a)
