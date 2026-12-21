import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'

const root=mkdtempSync(tmpdir()+'/valdora-mural-'),DB=root+'/realm.sqlite'
const probe=createServer()
probe.listen(0,'127.0.0.1');await once(probe,'listening')
const PORT=probe.address().port
await new Promise(resolve=>probe.close(resolve))
let server,output=''
const env={...process.env,DB,PORT,ACCOUNTS_ONLY:'0',ADMIN_FILE:root+'/admin-key'}
delete env.DATABASE_URL;delete env.PGHOST
const site='http://127.0.0.1:'+PORT
async function boot(){
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','pipe','pipe']})
 for(const s of [server.stdout,server.stderr])s.on('data',v=>{output+=v})
 for(let i=0;i<80;i++){
  try{if((await fetch(site+'/version')).ok)return}catch{}
  if(server.exitCode!==null)break
  await wait(50)
 }
 throw Error('Servidor não iniciou: '+output)
}
async function end(){
 if(!server||server.exitCode!==null)return
 const done=once(server,'exit');server.kill('SIGTERM');await done
}
async function sync(p,fields={}){
 const r=await fetch(site+'/sync',{method:'POST',body:JSON.stringify({token:p?.token,...fields})})
 assert.equal(r.status,200,output);return await r.json()
}
const create=name=>sync(null,{create:{name,job:0,race:0,skin:0,hair:1,color:0}})
const action=(p,op,{id,i,first}={})=>sync(p,{action:{op,id,i,first}})
try{
 await boot()
 const a=await create('Artemis'),b=await create('Breno'),c=await create('Caio'),d=await create('Diana')
 assert.match((await action(a,'muralPost',{id:'crypt',i:2,first:true})).note,/não está liberada/)
 await end()
 const db=new DatabaseSync(DB)
 try{
  for(const h of [a,b,c,d])db.prepare("UPDATE heroes SET data=json_set(data,'$.level',4) WHERE token=?").run(h.token)
 }finally{db.close()}
 await boot()
 await Promise.all([b,c,d].map(a=>sync(a)))
 const posted=await action(a,'muralPost',{id:'crypt',i:2,first:true}),id=posted.adventure.mural.posts[0].id
 assert.match(posted.note,/publicado/)
 assert.equal(posted.adventure.leader,a.id)
 assert.deepEqual(posted.adventure.mural.posts[0],{id,host:'Artemis',activity:'crypt',role:2,first:true,slots:2,mine:true,pending:false,canApply:false})
 assert.match((await action(a,'muralPost',{id:'crypt',i:2,first:true})).note,/Encerre/)
 assert.match((await action(b,'muralApply',{id,i:3})).note,/Pedido enviado/)
 assert.match((await action(c,'muralApply',{id,i:0})).note,/Pedido enviado/)
 assert.deepEqual((await sync(d)).adventure.mural.requests,[])
 assert.equal((await sync(a)).adventure.mural.requests.length,2)
 assert.match((await action(d,'muralInvite',{id:b.id})).note,/indisponível/)
 await action(a,'muralInvite',{id:b.id})
 assert.equal((await sync(b)).adventure.mural.invite,'Artemis')
 assert.equal((await sync(a)).adventure.party.length,1)
 assert.match((await action(b,'accept')).note,/entrou/)
 const started=await action(a,'muralReadyStart')
 assert.deepEqual(started.adventure.mural.ready.members.map(m=>m.status),['yes',null])
 assert.match((await action(d,'muralReady',{id:'yes'})).note,/indisponível/)
 assert.deepEqual((await action(b,'muralReady',{id:'yes'})).adventure.mural.ready.members.map(m=>m.status),['yes','yes'])
 assert.match((await action(c,'muralCancel',{id})).note,/cancelado/)
 assert.match((await action(b,'leaveGroup')).note,/saiu/)
 assert.equal((await sync(a)).adventure.mural.ready,null)
 const blocked=await sync(d,{community:{action:{op:'block',id:a.id}}})
 assert.match(blocked.note,/bloqueado/)
 assert.equal(blocked.adventure.mural.posts.length,0)
 assert.match((await action(d,'muralApply',{id,i:0})).note,/indisponível/)
 await action(c,'muralApply',{id,i:1})
 await action(a,'muralInvite',{id:c.id})
 await action(a,'muralClose')
 assert.match((await action(c,'accept')).note,/indisponível/)
 assert.equal((await sync(a)).adventure.party.length,1)
 console.log('Mural: requisitos, pedidos privados, convite expresso, prontidão e bloqueio passaram via /sync')
}finally{await end();rmSync(root,{recursive:true,force:true})}
