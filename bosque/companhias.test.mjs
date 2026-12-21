import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as sleep} from 'node:timers/promises'

const dir=mkdtempSync(tmpdir()+'/valdora-companhias-')
const DB=dir+'/realm.sqlite'
const probe=createServer().listen(0,'127.0.0.1')
await once(probe,'listening')
const PORT=probe.address().port
await new Promise(resolve=>probe.close(resolve))
const base='http://127.0.0.1:'+PORT
const env={...process.env,PORT,DB,ACCOUNTS_ONLY:'0',SECURE_COOKIE:'0',ADMIN_FILE:dir+'/staff'}
delete env.DATABASE_URL;delete env.PGHOST
let server,output=''
async function boot(){
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','pipe','pipe']})
 for(const pipe of [server.stdout,server.stderr])pipe.on('data',chunk=>output+=chunk)
 for(let i=0;i<80;i++){
  try{if((await fetch(base+'/version')).ok)return}catch{}
  await sleep(50)
 }
 throw Error(output)
}
async function stop(){
 if(!server||server.exitCode!==null)return
 const exited=once(server,'exit');server.kill('SIGTERM');await exited
}
async function sync(token,extra={}){
 const response=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token,market:false,...extra})})
 assert.equal(response.status,200,output)
 return response.json()
}
const action=(token,op,fields={})=>sync(token,{action:{op,...fields}})
const self=d=>d.players.find(p=>p.id===d.id)
try{
 await boot()
 const heroes=await Promise.all(['Lira','Nilo','Caio'].map(name=>sync(null,{create:{name,job:0,race:0,skin:0,hair:0,color:0}})))
 const [a,b,observer]=heroes.map(h=>h.token)
 await stop()
 const db=new DatabaseSync(DB)
 try{
  const read=db.prepare('SELECT data FROM heroes WHERE token=?')
  const write=db.prepare('UPDATE heroes SET data=? WHERE token=?')
  for(const token of [a,b,observer]){
   const p=JSON.parse(read.get(token).data)
   Object.assign(p,{level:3,room:3,x:22,y:84,gx:22,gy:84,pack:p.pack??[]})
   write.run(JSON.stringify(p),token)
  }
 }finally{db.close()}
 await boot()
 await Promise.all([a,b,observer].map(token=>sync(token)))
 for(const file of ['companhias-ui.js','mural-ui.js'])assert.ok((await fetch(base+'/'+file)).ok,file)
 const created=await action(a,'muralPost',{id:'crypt',i:0,first:true})
 assert.match(created.note,/publicado/)
 const seen=(await sync(b)).adventure.mural.posts.find(post=>post.activity==='crypt')
 assert.equal(seen.first,true)
 assert.match((await action(b,'muralApply',{id:seen.id,i:2})).note,/Pedido enviado/)
 const request=(await sync(a)).adventure.mural.requests[0]
 assert.equal(request.role,2)
 assert.equal((await sync(observer)).adventure.mural.requests.length,0)
 assert.match((await action(a,'muralInvite',{id:request.id})).note,/Convite enviado/)
 assert.equal((await sync(b)).adventure.mural.invite,'Lira')
 assert.equal((await sync(observer)).players.find(hero=>hero.name==='Nilo')?.invite,undefined)
 assert.match((await action(b,'accept')).note,/entrou/)
 assert.match((await action(a,'muralReadyStart')).note,/45 segundos/)
 assert.match((await action(b,'muralReady',{id:'yes'})).note,/confirmada/)
 assert.equal((await sync(a)).adventure.mural.ready.members.filter(r=>r.status==='yes').length,2)
 const started=await action(a,'cryptStart')
 assert.match(started.note,/Cripta/)
 assert.equal(started.crypt.active.solo,false)
 const grouped=await sync(b),outsider=await sync(observer)
 assert.equal(self(started).room,self(grouped).room)
 assert.equal(grouped.crypt.active.name,'Nó Ancestral')
 assert.equal(grouped.farol.active,null)
 assert.equal(outsider.crypt.active,null)
 assert.ok(!outsider.players.some(p=>p.id===started.id))
 assert.ok(!outsider.mobs.some(m=>m.cryptBoss))
 assert.match((await action(a,'cryptLeave')).note,/Vila do Cedro/)
 assert.equal((await sync(b)).crypt.active.stage,1)
 await stop(); await boot()
 const returned=await sync(b)
 assert.equal(self(returned).room,3,'instâncias interrompidas voltam em segurança para Lia')
 assert.equal(returned.crypt.active,null)
 assert.equal(returned.farol.active,null)
 console.log('Companhias: pedido, convite, prontidão, entrada conjunta, isolamento e retorno seguro após reinício OK')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
