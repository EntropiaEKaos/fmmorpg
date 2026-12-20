import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {surveyView,discoverLandmark,finishSurvey} from './story.mjs'
const earn=(p,xp)=>{p.xp+=xp}
const p={room:0,x:-153,y:93,gold:0,xp:0}
assert.equal(surveyView(p).unlocked,false)
assert.equal(discoverLandmark(p,100),null)
assert.match(finishSurvey(p,100,earn),/primeiro/)
p.storyEldor={completedAt:1}
assert.equal(surveyView(p).points.length,3)
assert.equal(surveyView({...p,room:1}).points[0].x,undefined)
assert.equal(discoverLandmark({...p,down:20},100),null)
assert.equal(discoverLandmark({...p,room:2},100),null)
assert.equal(discoverLandmark(p,100),'Marco do Cedro')
assert.equal(discoverLandmark(p,101),null)
assert.match(finishSurvey(p,100,earn),/três marcos/)

const dir=await mkdtemp(join(tmpdir(),'valdora-survey-'))
const path=join(dir,'survey.sqlite')
const origin='http://127.0.0.1:3404'
let server
async function boot(){
 const env={...process.env,DB:path,PORT:'3404',ADMIN_FILE:join(dir,'admin-key'),ACCOUNTS_ONLY:'0'}
 delete env.DATABASE_URL;delete env.PGHOST
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let i=0;i<80;i++){
  if(server.exitCode!==null)throw Error('Servidor de teste terminou')
  try{if((await fetch(origin)).ok)return}catch{}
  await wait(25)
 }
 throw Error('Servidor de teste indisponível')
}
async function shutdown(){
 if(server&&server.exitCode==null){const end=once(server,'exit');server.kill();await end}
}
const send=async(body)=>(await fetch(origin+'/sync',{method:'POST',body:JSON.stringify(body)})).json()
const player=d=>d.players.find(a=>a.id===d.id)
try{
 await boot()
 const {token}=await send({create:{name:'Cartografa',job:0,race:0,skin:0,hair:0,color:0}})
 assert.match((await send({token,action:{op:'finishSurvey'}})).note,/primeiro/)
 await shutdown()
 const db=new DatabaseSync(path)
 const existing=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(token).data)
 existing.storyEldor={completedAt:1};existing.x=-37;existing.y=35
 // Legacy character already finished the first chapter, with no survey data yet.
 db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(existing),token);db.close()
 await boot()
 const first=await send({token})
 assert.equal(first.survey.unlocked,true)
 assert.equal(first.survey.visited,0)
 const claim=()=>send({token,action:{op:'finishSurvey',visited:3}})
 assert.match((await claim()).note,/três marcos/)
 for(const [i,point] of first.survey.points.entries()){
  await send({token,x:point.x,y:point.y})
  let done=false
  for(let n=0;n<150;n++){
   if((await send({token})).survey.visited===i+1){done=true;break}
   await wait(65)
  }
  assert(done,point.name+' deve ser descoberto ao caminhar')
 }
 assert.match((await claim()).note,/Entregue as anotações/)
 await send({token,x:-37,y:35})
 let close=false
 for(let n=0;n<90;n++){
  if((await send({token})).survey.near){close=true;break}
  await wait(65)
 }
 assert(close,'Maia deve ser alcançável')
 const result=await claim()
 assert.equal(result.survey.complete,true)
 assert.equal(result.survey.reward.title,'Cartógrafo de Éldor')
 assert.equal(player(result).gold,120)
 assert.equal(player(result).level,2)
 assert.equal(player(result).xp,5)
 await shutdown();await boot()
 const restored=await claim()
 assert.match(restored.note,/já concluída/)
 assert.equal(player(restored).gold,120)
 assert.equal(restored.survey.visited,3)
 console.log('Capítulo II: desbloqueio, deslocamento real, recompensa única e reinício OK')
}finally{
 await shutdown()
 await rm(dir,{recursive:true,force:true})
}
