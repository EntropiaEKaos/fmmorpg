import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {finishStory,storyView} from './story.mjs'

const draft={x:-37,y:35,room:0,book:{'Limo verde':3},gathers:2,crafts:0,gold:0,xp:0}
const earn=(hero,n)=>{hero.xp+=n}
assert.deepEqual(storyView({room:0}).objectives.map(o=>o.count),[0,0,0])
assert.deepEqual(storyView({...draft,book:{'Limo rubro':999}}).objectives.map(o=>o.count),[0,2,0])
assert.match(finishStory(draft,100,earn),/Conclua/)
assert.match(finishStory({...draft,crafts:1,x:400},100,earn),/Aproxime/)
for(const invalid of [{room:3},{down:55},{match:'duel'},{out:true}]){
 assert.match(finishStory({...draft,crafts:1,...invalid},100,earn),/Aproxime/)
}
assert.equal(draft.gold,0)

const dir=await mkdtemp(join(tmpdir(),'valdora-story-'))
const path=join(dir,'story.sqlite')
const origin='http://127.0.0.1:3401'
let server
async function boot(){
 const env={...process.env,PORT:'3401',DB:path,ADMIN_FILE:join(dir,'admin-key'),ACCOUNTS_ONLY:'0'}
 delete env.DATABASE_URL;delete env.PGHOST
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let n=0;n<80;n++){
  if(server.exitCode!==null)throw Error('Servidor de teste terminou')
  try{if((await fetch(origin)).ok)return}catch{}
  await wait(25)
 }
 throw Error('Servidor de teste indisponível')
}
async function shutdown(){
 if(server?.exitCode==null){const closed=once(server,'exit');server.kill();await closed}
}
const send=async(body)=>(await fetch(origin+'/sync',{method:'POST',body:JSON.stringify(body)})).json()
const me=d=>d.players.find(a=>a.id===d.id)
try{
 await boot()
 const hero=await send({create:{name:'Prova Maia',job:0,race:0,skin:0,hair:0,color:0}})
 const token=hero.token
 const take=()=>send({token,action:{op:'finishStory',gold:9999,xp:9999}})
 assert.match((await take()).note,/Conclua/)
 assert.equal(me(hero).gold,0)
 await shutdown()
 const db=new DatabaseSync(path)
 const p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(token).data)
 // An old save has recorded combat and gathering but no new chapter field.
 p.book={'Limo verde':3};p.gathers=2;p.x=155;p.y=0
 db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),token)
 db.close()
 await boot()
 const warm=await send({token})
 const crafted=await send({token,recipe:0})
 assert.equal(me(crafted).crafts,1)
 assert.equal(crafted.story.ready,true)
 assert.equal(crafted.story.near,false)
 assert.match((await take()).note,/Aproxime/)
 await send({token,x:warm.story.guide.x,y:warm.story.guide.y})
 let near=false
 for(let n=0;n<60;n++){
  if((await send({token})).story.near){near=true;break}
  await wait(80)
 }
 assert(near,'Maia deve ser acessível caminhando no bosque')
 const response=await take()
 assert.equal(response.story.complete,true)
 assert.equal(me(response).gold,75)
 assert.equal(me(response).xp,76)
 assert.match((await take()).note,/já concluído/)
 await shutdown();await boot()
 const persisted=await take()
 assert.match(persisted.note,/já concluído/)
 assert.equal(persisted.story.complete,true)
 assert.equal(me(persisted).gold,75)
 assert.equal(me(persisted).xp,76)
 console.log('Capítulo I: objetivos, alcance, recompensa única e salvamento legado/reinício OK')
}finally{
 await shutdown()
 await rm(dir,{recursive:true,force:true})
}
