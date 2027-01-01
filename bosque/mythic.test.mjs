import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wardrobe'])await import('./'+f+'.js')
const {expeditions}=await import('./expeditions.mjs')
const M=rules.mythic,G=rules.rifts,S=rules.deep,g=S.gates.fenda,WEEK=6048e5
let t=Date.parse('2026-12-28T00:00:00Z')
assert.equal(M.week(t),M.week(t-1)+1)
const mk=(id,extras={})=>({id,name:id,room:S.room,x:g.x,y:g.y+40,level:80,job:0,race:0,hp:1000000,mp:99,last:t,gold:500,xp:0,riftBest:3,sea:{},bag:Array(22).fill(0),pack:[],worn:[],book:{},talents:[0,0,0],practice:Array(9).fill(0),discipline:[],...extras})
function fixture(...team){
 const mobs=[],saved=new Map(),players=new Map(team.map(p=>[p.id,p])),hits=[]
 const exp=expeditions({players,mobs,stop:p=>{p.gx=p.x;p.gy=p.y},save:p=>saved.set(p.id,JSON.parse(JSON.stringify(p))),earn:(p,n)=>p.xp+=n,damage:(p,n)=>hits.push(n),messages:[],leader:p=>team[0].id,random:()=>.4})
 function step(ms,active=team,fn){for(let end=t+ms;t<end;){t+=50;for(const p of active)p.last=t;exp.tick(t);fn?.()}}
 const start=grade=>exp.start(team[0],'mitica',t,grade)
 function finish(r,active=team){
  for(let i=0;i<2000&&r.stage!==2;i++){
   const q=r.props?.find(q=>!q.on)
   if(q)Object.assign(team[0],{x:q.x,y:q.y})
   for(const m of mobs)if(!m.shield)m.h=0
   step(100,active)
  }
  assert.equal(r.stage,2)
  assert(r.boss.shield);assert.equal(r.anchors.length,2)
  for(const p of active)Object.assign(p,{x:r.boss.x,y:r.boss.y+15})
  step(4000,active);assert(r.boss.shield);assert(r.hazards.length||hits.length)
  for(const p of active)exp.mythicHit(p,r.anchors[0],1)
  for(const m of r.anchors)m.h=0
  step(100,active);assert(!r.boss.shield)
  r.boss.h=0;step(100,active);assert(r.won)
 }
 return {exp,mobs,saved,step,start,finish}
}
const themes=new Set(),twists=new Set()
for(let grade=1;grade<=10;grade++){
 t+=WEEK;const a=mk('a',{sea:{mythicBest:grade-1},hired:['brasa','nina']}),f=fixture(a)
 assert.match(f.start(grade),/Fendas Míticas/)
 const r=f.exp.runs.get(a.room);assert.equal(r.allies.length,0)
 assert(f.mobs.every(m=>m.cooperative&&!m.xp&&!m.gold))
 themes.add(r.theme.name);for(const z of r.twists)twists.add(z.key)
 if(grade>1)assert(M.foe(grade).boss>M.foe(grade-1).boss)
 f.finish(r);assert.equal(a.sea.mythicBest,grade);assert.equal(a.pack.length,1);assert.equal(a.gold,500+M.prize(grade,r.start).gold);assert.equal(a.xp,M.prize(grade,r.start).xp)
 assert.equal(a.seaPrize.tint,M.tints.find(q=>q.grade===grade)?.name||null)
 assert.equal(f.saved.get('a').sea.mythicWeek,M.week(t))
 for(const q of M.tints){const i=rules.wardrobe.tints.findIndex(z=>z.name===q.name);assert.equal(rules.wardrobe.open(a,i),grade>=q.grade)}
 f.exp.leave(a);assert.match(f.start(grade),/intervalo/)
 t+=M.cooldown;a.last=t
 assert.match(f.start(grade),/Míticas/);const r2=f.exp.runs.get(a.room);f.finish(r2)
 assert.equal(a.gold,500+M.prize(grade,r.start).gold);assert.equal(a.pack.length,1);assert.equal(a.seaPrize.first,false);assert.equal(a.riftBest,3)
}
assert.equal(twists.size,3);assert(themes.size>=4)
{
 const a=mk('a',{level:19}),f=fixture(a)
 assert.match(f.start(1),/nível 20/);a.level=20;a.riftBest=2;assert.match(f.start(1),/Fenda grau 3/)
 a.riftBest=3;for(const bad of [0,11,1.5,'1',null])assert.match(f.start(bad),/grau mítico/)
 assert.match(f.start(2),/grau mítico 1/)
 const b=mk('b',{squad:'s'});a.squad='s';a.sea.mythicBest=2;const q=fixture(a,b)
 assert.match(q.start(3),/grau mítico 2/)
 b.sea.mythicBest=2;assert.match(q.start(3),/Míticas/);const r=q.exp.runs.get(a.room)
 b.last=t-10000;q.finish(r,[a]);assert.equal(b.sea.mythicBest,2);assert.equal(b.gold,500)
}
const dir=mkdtempSync(tmpdir()+'/valdora-mythic-'),DB=dir+'/realm.sqlite',probe=createServer()
probe.listen(0,'127.0.0.1');await once(probe,'listening');const PORT=probe.address().port;await new Promise(resolve=>probe.close(resolve))
let child,output='';const base='http://127.0.0.1:'+PORT
const env={...process.env,DB,PORT,ACCOUNTS_ONLY:'0',ADMIN_FILE:dir+'/admin-key',DATABASE_URL:''};delete env.PGHOST
async function boot(){child=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','pipe','pipe']});for(const s of [child.stdout,child.stderr])s.on('data',v=>output+=v);for(let i=0;i<80;i++){try{if((await fetch(base+'/version')).ok)return}catch{}if(child.exitCode!==null)break;await wait(50)}throw Error(output)}
async function down(){if(child.exitCode!==null)return;const end=once(child,'exit');child.kill('SIGTERM');await end}
async function sync(h,fields={}){const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token:h?.token,...fields})});assert.equal(r.status,200,output);return r.json()}
try{
 await boot();const a=await sync(null,{create:{name:'MiticoTeste',job:0,race:0,skin:0,hair:0,color:1}});await down()
 const db=new DatabaseSync(DB);for(const [k,v] of Object.entries({room:S.room,x:g.x,y:g.y+40,gx:g.x,gy:g.y+40,level:30,hp:420,gold:500,riftBest:3}))db.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?) WHERE token=?").run(v,a.token);db.close();await boot()
 const bad=await sync(a,{action:{op:'expStart',id:'mitica',n:999}});assert.match(bad.note,/grau mítico/)
 const started=await sync(a,{action:{op:'expStart',id:'mitica',n:1}});assert(started.isle.run?.mythic);assert.equal(started.isle.run.grade,1);assert.equal(started.mobs.length,4)
 await down();await boot();const restored=await sync(a);assert.equal(restored.isle.run,null);assert(restored.isle.done.mythicNext>Date.now());assert.equal(restored.players.find(p=>p.id===a.id).room,S.room)
}finally{if(child&&child.exitCode===null)await down();rmSync(dir,{recursive:true,force:true})}
console.log('Fendas Míticas: 10 graus, rotação semanal, âncoras, tintas, limites, isolamento, prêmio sem repetição e entrada HTTP/reinício OK')
