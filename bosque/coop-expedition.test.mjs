import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings'])await import('./'+f+'.js')
const {expeditions}=await import('./expeditions.mjs')
const C=rules.coopExpedition,S=rules.deep,g=S.gates.fenda,DAY=864e5
let t=30000*DAY+1000
const hero=(id,extras={})=>({id,name:id,room:70,x:g.x,y:g.y+40,level:12,job:0,race:0,hp:900,mp:99,last:t,squad:'s',gold:500,xp:0,bag:Array(22).fill(0),pack:[],worn:[],book:{},talents:[0,0,0],practice:Array(9).fill(0),discipline:[],...extras})
function fixture(...team){
 const mobs=[],saved=new Map(),players=new Map(team.map(p=>[p.id,p])),hits=[]
 const exp=expeditions({players,mobs,stop:p=>{p.gx=p.x;p.gy=p.y},save:p=>saved.set(p.id,JSON.parse(JSON.stringify(p))),earn:(p,n)=>p.xp+=n,damage:(p,n)=>hits.push(n),messages:[],leader:p=>team[0].id,random:()=>.4})
 const tick=(ms,active=team,fn)=>{for(let end=t+ms;t<end;){t+=50;for(const p of active)p.last=t;exp.tick(t);fn?.()}}
 const start=()=>exp.start(team[0],'concordia',t,0)
 const kill=()=>{for(const m of mobs)m.h=0;tick(100)}
 const enter=()=>{assert.match(start(),/Concórdia/);return exp.runs.get(team[0].room)}
 const objective=r=>{
  kill();kill();assert.equal(r.stage,1)
  if(r.coreList.length){assert.equal(r.coreList.length,3);tick(4200);assert(r.hazards.length||hits.length);kill()}
  assert.equal(r.props.length,team.length)
  // One hero, or sequential movement, cannot progress.
  team[0].x=r.props[0].x;team[0].y=r.props[0].y;tick(C.hold+200);assert.equal(r.hold,0);assert.equal(r.stage,1)
  for(const [i,p] of team.entries())Object.assign(p,{x:r.props[i].x,y:r.props[i].y})
  tick(1600);assert(r.hold>1000)
  team[0].x=0;team[0].y=-20;tick(100);assert.equal(r.hold,0)
  Object.assign(team[0],{x:r.props[0].x,y:r.props[0].y});tick(C.hold+100);assert.equal(r.stage,2)
 }
 return {exp,mobs,saved,players,tick,start,kill,enter,objective,hits}
}
const kinds=new Set(),themes=new Set(),twists=new Set()
for(let n=0;n<24;n++){
 t=(30000+n)*DAY+1000
 const contract=C.day(t);kinds.add(contract.task.key);themes.add(contract.theme.boss);twists.add(contract.twist.key)
 const team=['a','b',...(n%2?['c']:[])].map(id=>hero(id)),f=fixture(...team),r=f.enter()
 assert.equal(r.allies.length,0);assert.equal(r.count,team.length)
 assert.equal(f.saved.get('a').sea.concordiaNext,t+C.cooldown)
 for(const m of f.mobs){assert(m.cooperative);assert(m.h>0&&S.halls[r.hall].open(m.x,m.y))}
 f.objective(r);assert.equal(r.boss.sea,contract.theme.boss)
 f.tick(3900);assert(r.hazards.length||f.hits.length)
 for(const p of team)Object.assign(p,{x:r.boss.x,y:r.boss.y+15})
 r.boss.h=0;f.tick(100);assert(r.won)
 for(const p of team){
  const prize=p.seaPrize
  assert.deepEqual(prize,{gold:180,xp:520,first:true,piece:true})
  assert.equal(p.gold,680);assert.equal(p.xp,520);assert.equal(p.pack.length,1);assert.equal(p.runs,1)
  assert.equal(f.saved.get(p.id).sea.concordiaDay,Math.floor(t/DAY))
  f.exp.leave(p)
 }
 assert.equal(f.mobs.length,0);assert.match(f.start(),/esperar/)
 // Re-enter after cooldown from saved hero snapshots, simulating restart; no daily duplicate.
 t+=C.cooldown
 const revived=team.map(p=>({...f.saved.get(p.id),last:t,room:70,x:g.x,y:g.y+40}))
 const f2=fixture(...revived),r2=f2.enter();f2.objective(r2)
 for(const p of revived)Object.assign(p,{x:r2.boss.x,y:r2.boss.y+15})
 r2.boss.h=0;f2.tick(100)
 for(const p of revived){assert.equal(p.gold,680);assert.equal(p.xp,520);assert.equal(p.pack.length,1);assert.equal(p.runs,1);assert.equal(p.sea.concordia,2);assert.deepEqual(p.seaPrize,{gold:0,xp:0,first:false,piece:false})}
}
assert.equal(kinds.size,2);assert.equal(themes.size,8);assert.equal(twists.size,3)
{
 t=30000*DAY+1000
 const a=hero('a',{hired:['brasa','nina']}),f=fixture(a)
 assert.match(f.start(),/heróis reais/);assert.equal(a.gold,500)
 const b=hero('b'),c=hero('c'),q=fixture(a,b,c)
 assert.match(q.exp.start(b,'concordia',t),/líder/)
 b.level=7;assert.match(q.start(),/nível 8/);b.level=12
 b.x+=500;assert.match(q.start(),/junto à entrada/);b.x=g.x
 b.queue=2;assert.match(q.start(),/fila/);b.queue=0
 const r=q.enter();assert.equal(r.allies.length,0)
 const stranger=hero('intruso',{squad:'x'});q.players.set(stranger.id,stranger)
 assert.equal(q.exp.view(stranger,t),null);assert(!q.exp.open(stranger,0,0))
 q.objective(r)
 // A disconnected hero cannot receive the daily reward even if formerly on a seal.
 for(const p of [a,b,c])Object.assign(p,{x:r.boss.x,y:r.boss.y+15})
 c.last=t-6100;r.boss.h=0;q.tick(100,[a,b])
 assert(r.won);assert.equal(c.gold,500);assert.equal(c.xp,0);assert.equal(c.sea?.concordia,undefined);assert.equal(a.gold,680);assert.equal(b.gold,680)
}
{
 t=30000*DAY+1000
 const a=hero('a'),b=hero('b'),f=fixture(a,b),r=f.enter();b.last=t-7000
 f.tick(16000,[a]);assert.equal(f.exp.runs.size,0);assert.equal(f.mobs.length,0);assert.equal(a.room,70)
 const c=hero('c'),d=hero('d'),q=fixture(c,d),r2=q.enter();r2.end=t+100;q.tick(200)
 assert.equal(q.exp.runs.size,0);assert.equal(q.mobs.length,0);assert.equal(c.gold,500)
 const restored={...q.saved.get('c'),room:rules.realmTools.runRoom(20,4)}
 q.exp.recover(restored);assert.equal(restored.room,70);assert(restored.sea.concordiaNext>t)
}
// HTTP entry point and database persistence for a real server, not production.
const dir=mkdtempSync(tmpdir()+'/valdora-coop-'),DB=dir+'/realm.sqlite',probe=createServer()
probe.listen(0,'127.0.0.1');await once(probe,'listening')
const PORT=probe.address().port;await new Promise(resolve=>probe.close(resolve))
const base='http://127.0.0.1:'+PORT
let child,output=''
const env={...process.env,DB,PORT,ACCOUNTS_ONLY:'0',ADMIN_FILE:dir+'/admin-key',DATABASE_URL:''};delete env.PGHOST
async function boot(){child=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','pipe','pipe']});for(const s of [child.stdout,child.stderr])s.on('data',v=>output+=v);for(let i=0;i<80;i++){try{if((await fetch(base+'/version')).ok)return}catch{}if(child.exitCode!==null)break;await wait(50)}throw Error(output)}
async function down(){if(child.exitCode!==null)return;const end=once(child,'exit');child.kill('SIGTERM');await end}
async function sync(h,fields={}){const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token:h?.token,...fields})});assert.equal(r.status,200,output);return r.json()}
const create=name=>sync(null,{create:{name,job:0,race:0,skin:0,hair:0,color:1}})
const act=(h,op,fields={})=>sync(h,{action:{op,...fields}})
try{
 await boot();const a=await create('ConcordiaA'),b=await create('ConcordiaB'),c=await create('ConcordiaC');await down()
 const db=new DatabaseSync(DB)
 for(const h of [a,b,c])for(const [k,v] of Object.entries({room:70,x:g.x,y:g.y+40,gx:g.x,gy:g.y+40,level:20,hp:420,gold:500}))db.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?) WHERE token=?").run(v,h.token)
 db.close();await boot()
 await Promise.all([b,c].map(sync.bind(null)))
 assert.match((await act(a,'expStart',{id:'concordia'})).note,/heróis reais/)
 const post=await act(a,'muralPost',{id:'concordia',i:0,first:true})
 assert.match(post.note,/publicado/);assert(post.adventure.mural.activities.some(x=>x.id==='concordia'&&x.available));const id=post.adventure.mural.posts[0].id
 assert.match((await act(b,'muralApply',{id,i:0})).note,/Pedido enviado/)
 await act(a,'muralInvite',{id:b.id});assert.match((await act(b,'accept')).note,/entrou/)
 assert.match((await act(b,'expStart',{id:'concordia'})).note,/líder/)
 const started=await act(a,'expStart',{id:'concordia',n:999})
 assert.equal(started.isle.run.kind,'concordia');assert(started.isle.run.coop);assert.equal(started.mobs.length,3)
 const mate=await sync(b);assert.equal(mate.isle.run.kind,'concordia')
 assert.equal((await sync(c)).isle.run,null)
 assert.equal(started.players.find(p=>p.id===started.id).room,mate.players.find(p=>p.id===mate.id).room)
 await down();await boot()
 const restored=await sync(a);assert.equal(restored.players.find(p=>p.id===a.id).room,70);assert.equal(restored.isle.run,null)
 assert(restored.isle.done.concordiaNext>Date.now())
 assert.equal(restored.players.find(p=>p.id===a.id).race,0)
 assert.equal((await fetch(base+'/rifts-ui.js')).status,200)
}finally{if(child&&child.exitCode===null)await down();rmSync(dir,{recursive:true,force:true})}
console.log('Concórdia: 8 temas, 2 tarefas, 3 mudanças, selos simultâneos, recompensa diária, isolamento, queda, cooldown e reinício HTTP OK')
