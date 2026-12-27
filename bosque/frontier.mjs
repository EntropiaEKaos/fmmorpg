import {randomUUID} from 'node:crypto'
import {LEGACY_CYCLE_MS,LEGACY_START_MS,legacyInvasionAt} from './invasion-clock.mjs'
const rnd=n=>Math.floor(Math.random()*n)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const season=t=>new Date(t).toISOString().slice(0,7)
export function prepare(p){
 p.practice??=Array(9).fill(0);p.worn??=Array(6).fill(null)
 p.depth??=0;p.path??=-1;p.stock??=[0,0]
 if(!p.pack){p.pack=[];drop(p,0,0);drop(p,0,1);drop(p,0,2)}
 if(p.room===14&&!p.match){p.room=0;p.x=p.y=p.gx=p.gy=0}
}
export function drop(p,tier,slot=rnd(6)){
 if(p.pack.length>=36){p.gold+=6;return}
 const rank=Math.min(5,Math.max(0,Math.floor(-Math.log(Math.max(.00001,Math.random()))*.88+tier*.28)))
 const affix=rnd(3)
 const o={id:randomUUID(),slot,rank,set:rnd(3),kind:[0,1,2,4][rnd(4)],plus:0,affix,roll:(1+rnd(2+rank))*(affix?3:1),sockets:[]}
 p.pack.push(o)
}
import {southernFront} from './south.mjs'
export function frontier(players,mobs,nodes,world,messages,stop,home,earn){
 const data=world.data
 data.ladder??={};data.castles??=['',''];data.wars??=[]
 const south=southernFront(data,messages)
 const matches=new Map(),flags=[-110,110].map((x,i)=>({x,y:0,room:10,i,ticks:0,side:''}))
 let invasion=false
 const mob=(room,x,y,tier,i)=>({x,y,x0:x,y0:y,room,tier,id:'wild'+room+'-'+i,h:55*tier,max:55*tier})
 for(let room=6;room<=13;room++){
 const native=mob(room,107,-104,room<9?2:4,6)
 Object.assign(native,{label:rules.regional[room-6],native:true,elite:true,max:native.max*2,h:native.h*2,power:15+(room-6)*3})
 mobs.push(native)
 for(let j=0;j<6;j++){
 let x=[-165,-48,82,185,130,15][j],y=[-84,80,-67,20,95,-105][j]
 mobs.push(mob(room,x,y,1+Math.floor((room-6)/2),j))
 nodes.push({x:-125+j*54,y:j%2?48:-48,type:j%4,id:'g'+room+'-'+j,room,ready:0})
 }
 }
 const active=()=>[...players.values()]
 function go(p,n){p.room=n;p.x=p.y=0;stop(p);p.root=0}
 function finish(match,winner){
 for(const hero of match.members){
 const won=hero.team===winner
 const row=data.ladder[hero.id]??={name:hero.name,points:1000,wins:0}
 row.points=Math.max(0,row.points+(winner===null?0:won?20:-10))
 if(won){row.wins++;hero.gold+=30;hero.honor+=3}
 hero.match=null;hero.out=false;hero.queue=0;home(hero);hero.mp=rules.stats(hero).mp
 }
 matches.delete(match.id)
 messages.push('Arena · '+(winner===null?'empate':'vitória da equipe '+(winner?'rubra':'azul')))
 }
 function queue(size,t){
 const pool=active().filter(p=>p.queue===size&&!rules.zone(p)&&t-p.last<3000)
 if(pool.length<size*2)return
 const members=pool.slice(0,size*2),id=randomUUID()
 matches.set(id,{members,id,end:t+180000})
 members.forEach((p,i)=>{
 p.summon=null;p.hot=null;p.cool.fill(0);p.match=id;p.team=i%2;p.queue=0;p.out=false
 go(p,14);p.x=p.gx=p.team?150:-150;p.y=p.gy=(Math.floor(i/2)-(size-1)/2)*36
 p.hp=rules.stats(p).hp;p.mp=rules.stats(p).mp;p.cd.fill(0);p.guard=0
 })
 }
 function tick(t){
 if(data.month!==season(t)){data.month=season(t);data.ladder={}}
 const next=legacyInvasionAt(t)
 if(next!==invasion){
 invasion=next
 if(next){
 for(let room of [3,4])for(let j=0;j<4;j++)mobs.push({...mob(room,j%2?180:-180,j>1?95:-95,2,j),raid:true})
 messages.push('Invasão em Vila do Cedro e Porto da Lua!')
 }else{
 for(let i=mobs.length-1;i>=0;i--)if(mobs[i].raid)mobs.splice(i,1)
 messages.push('As cidades estão seguras novamente.')
 }
 }
 const online=active()
 south.tick(online,t)
 for(const a of mobs){
 if(a.x0==null||a.h<=0||a.root>t)continue
 const target=online.filter(p=>!p.down&&p.room===a.room&&distance(p,a)<155).sort((p,q)=>distance(a,p)-distance(a,q))[0]
 let x=target?.x??a.x0,y=target?.y??a.y0
 let d=Math.hypot(x-a.x,y-a.y)
 if(d>(target?26:2)){a.x+=(x-a.x)/d*1.65;a.y+=(y-a.y)/d*1.65}
 }
 for(let n of [1,2,5])queue(n,t)
 for(let m of matches.values()){
 const alive=[0,1].map(team=>m.members.filter(p=>p.team===team&&!p.out&&t-p.last<6000).length)
 if(!alive[0]||!alive[1]||t>m.end)finish(m,alive[0]===alive[1]?null:alive[0]>alive[1]?0:1)
 }
 for(let f of flags){
 const sides=[...new Set(online.filter(p=>!p.down&&p.room===10&&p.guild&&distance(p,f)<50&&t-p.last<2500).map(p=>p.guild))]
 let side=sides.length===1?sides[0]:'',owner=data.castles[f.i]
 if(!data.guilds.some(g=>g.name===owner))data.castles[f.i]=owner=''
 if(!side||side===owner||owner&&!war(side,owner)||side!==f.side){f.ticks=0;f.side=side;continue}
 if(++f.ticks>=240){data.castles[f.i]=side;f.ticks=0;messages.push(side+' conquistou o castelo '+(f.i+1))}
 }
 }
 function war(a,b){return data.wars.some(pair=>pair.includes(a)&&pair.includes(b))}
 function act(p,{op,i,id,n},t){
 if(p.match)return 'Termine a partida.'
 if(op==='southSupply')return south.action(p,id,t)
 if(op==='queue'){
 if(rules.zone(p)||![0,1,2,5].includes(i))return 'Entre na fila em uma área segura.'
 p.queue=i;return i?'Na fila da arena.':'Fila cancelada.'
 }
 if(op==='war'){
 if(!p.guild||!data.guilds.some(g=>g.name===id)||id===p.guild||war(p.guild,id))return 'Escolha outra guilda.'
 if(data.guilds.find(g=>g.name===p.guild)?.members[0]!==p.id)return 'Só o líder da guilda declara guerra.'
 data.wars.push([p.guild,id]);messages.push(p.guild+' declarou guerra a '+id+'!');return 'Guerra declarada.'
 }
 if(op==='road'){
 if(!Number.isInteger(i)||![0,6,7,8,9,10,11,12,13].includes(i))return
 if(rules.zone(p)&&!(p.room===10&&p.x< -190&&i===0))return 'Para sair da Caldeira, vá até a borda oeste (x < −190). Na fronteira, volte pela ponte.'
 if(i>=12&&(p.room!==i-1||mobs.some(m=>m.room===p.room&&m.h>0)))return 'Limpe o andar anterior antes de descer.'
 p.queue=0;go(p,i);return 'Viagem concluída.'
 }
 if(op==='branch'){
 if(p.level<2||p.path>=0||![0,1].includes(i))return 'Escolha disponível no nível 2.'
 p.path=i;return rules.branches[p.job][i]
 }
 if(op==='tech'){
 if(p.path<0||p.level<3||![0,1].includes(i)||p.tech!=null)return 'Escolha no nível 3, após a subclasse.'
 p.tech=i;return rules.node(p,i).name
 }
 if(op==='depth'){
 if(p.path<0||p.depth>=3||p.level<4+p.depth*2)return 'Nível insuficiente.'
 p.depth++;return 'Talento aprimorado.'
 }
 if(op==='forge'){
 if(!Number.isInteger(i)||i<0||i>5||!Number.isInteger(n)||n<0||n>2)return
 if(p.pack.length>=36||p.stock[1]<2||p.bag[0]<2||p.stock[0]<1)return 'Requer 2 madeiras, 1 peixe, 2 minérios e espaço.'
 p.stock[1]-=2;p.stock[0]--;p.bag[0]-=2
 drop(p,rules.craftLevel(p),i);p.pack.at(-1).set=n;p.crafts++;earn(p,10);return 'Peça forjada.'
 }
 const o=p.pack.find(a=>a.id===id)
 if(!o)return 'Peça inválida.'
 if(op==='equip')p.worn[o.slot]=p.worn[o.slot]===o.id?null:o.id
 else if(op==='recycle'){
 if(p.worn.includes(o.id))return 'Remova a peça antes.'
 p.pack.splice(p.pack.indexOf(o),1);p.bag[0]+=1+o.rank
 }else if(op==='refine'){
 const cost=5*(o.plus+1)
 if(o.plus>=9)return 'De +10 em diante o refino usa geodos, no painel Pedras.'
 if(p.gold<cost||!p.bag[0])return 'Confira o limite e os materiais.'
 p.gold-=cost;p.bag[0]--;o.plus++
 }else if(op==='enchant'&&[0,1,2].includes(i)){
 if(p.bag[2]<3)return 'Requer 3 essências.'
 p.bag[2]-=3;o.charm=i
 }else if(op==='socket'&&[0,1,2].includes(i)){
 if(!p.bag[7+i]||o.sockets.length>=1+Math.floor(o.rank/2))return 'Sem espaço ou runa.'
 p.bag[7+i]--;o.sockets.push(i)
 }
 const s=rules.stats(p);p.hp=Math.min(p.hp,s.hp);p.mp=Math.min(p.mp,s.mp)
 }
 function view(p,t){
 return {south:south.view(t,p),castles:data.castles,flags,wars:data.wars,season:data.month,ranking:Object.values(data.ladder).sort((a,b)=>b.points-a.points).slice(0,20),raid:invasion,remaining:Math.ceil(((invasion?LEGACY_CYCLE_MS:LEGACY_START_MS)-t%LEGACY_CYCLE_MS)/1000),queues:[1,2,5].map(i=>active().filter(p=>p.queue===i).length),end:matches.get(p.match)?.end}
 }
 return {tick,act,view,matches}
}
