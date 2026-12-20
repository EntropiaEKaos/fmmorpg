import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'

const root=mkdtempSync(tmpdir()+'/valdora-social-'),DB=root+'/realm.sqlite'
const probe=createServer()
probe.listen(0,'127.0.0.1');await once(probe,'listening')
const PORT=probe.address().port
await new Promise(resolve=>probe.close(resolve))
let server,output=''
const env={...process.env,DB,PORT,ACCOUNTS_ONLY:'1',SECURE_COOKIE:'0',ADMIN_FILE:root+'/admin-key'}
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
 const finished=once(server,'exit')
 server.kill('SIGTERM');await finished
}
const player=d=>d.players.find(p=>p.id===d.id)
async function post(path,body,cookie=''){
 const r=await fetch(site+path,{method:'POST',headers:{Cookie:cookie},body:JSON.stringify(body)})
 assert.equal(r.status,200,output)
 return [await r.json(),r.headers.get('set-cookie')?.split(';')[0]]
}
async function session(op,name){const [reply,cookie]=await post('/account',{op,name,password:'only-in-this-local-test'});assert.equal(reply.user,name);return cookie}
const sync=async(p,fields={})=>(await post('/sync',{token:p?.token,community:{},market:true,...fields},p?.cookie))[0]
async function create(account,name){
 const cookie=await session('register',account)
 const d=await sync({cookie},{create:{name,job:0,race:0,skin:0,hair:0,color:0}})
 return {cookie,token:d.token,id:d.id,account}
}
const action=(p,op,fields={})=>sync(p,{action:{op,...fields}})
const social=(p,op,q)=>sync(p,{community:{action:{op,id:q.id}}})
const chat=(p,channel,text,q)=>sync(p,{msg:{channel,text,target:q?.id}})
const read=(p,text)=>p.community.chat.find(m=>m.text===text)
const offer=(p,f={})=>action(p,'sell',{item:2,qty:1,price:12,...f})
const storeFile=fn=>{
 const db=new DatabaseSync(DB)
 try{fn(db)}finally{db.close()}
}
try{
 await boot()
 const a=await create('alice','Lívia'),b=await create('breno','Breno'),c=await create('caio','Caio')
 assert.equal((await sync(c,{community:{find:'livia'}})).community.people[0].id,a.id)
 assert.equal((await sync({...a,cookie:c.cookie})).id,undefined)
 assert.match((await chat(a,'private','antes do aceite',b)).note,/amigos/)
 await social(a,'request',b)
 assert.equal((await sync(b)).community.requests[0].id,a.id)
 assert.equal((await sync(c)).community.requests.length,0)
 assert.match((await social(a,'accept',b)).note,/indisponível/)
 await social(b,'accept',a)
 assert.equal((await sync(a)).community.friends[0].id,b.id)
 assert.equal((await sync(b)).community.friends[0].id,a.id)
 await chat(a,'private','sussurro entre amigos',b)
 assert.equal(read(await sync(b),'sussurro entre amigos').from.id,a.id)
 assert.equal(read(await sync(c),'sussurro entre amigos'),undefined)
 await chat(a,'local','mensagem do bosque')
 assert.ok(read(await sync(c),'mensagem do bosque'))
 await action(c,'travel',{room:1})
 assert.equal(read(await sync(c),'mensagem do bosque'),undefined)
 await action(a,'found',{name:'Guardiões'})
 await action(b,'join',{name:'Guardiões'})
 assert.match((await chat(c,'guild','sem guilda')).note,/Entre/)
 await chat(a,'guild','recado da guilda')
 assert.ok(read(await sync(b),'recado da guilda'))
 assert.equal(read(await sync(c),'recado da guilda'),undefined)
 await action(c,'travel',{room:0})
 await action(c,'join',{name:'Guardiões'})
 assert.equal(read(await sync(c),'recado da guilda'),undefined)
 await social(c,'request',b)
 await social(b,'decline',c)
 assert.equal((await sync(b)).community.requests.length,0)
 await end()
 storeFile(db=>{
  db.exec("UPDATE heroes SET data=json_set(data,'$.gold',100)")
  const {data}=db.prepare('SELECT data FROM realm WHERE id=1').get()
  const realm=JSON.parse(data);realm.orders.push({id:'legado',item:0,qty:1,price:7,seller:a.id,name:'Lívia'})
  db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(realm))
 })
 await boot()
 for(const p of [a,b,c])p.cookie=await session('login',p.account)
 let d=await sync(a)
 assert.deepEqual(d.community.friends,[{id:b.id,name:'Breno',online:false}])
 await sync(b)
 assert.equal((await sync(a)).community.friends[0].online,true)
 assert.equal(read(await sync(b),'sussurro entre amigos'),undefined)
 await chat(a,'private','mensagem nova',b)
 await social(b,'block',a)
 assert.equal((await sync(b)).community.friends.length,0)
 assert.equal(read(await sync(b),'mensagem nova'),undefined)
 assert.match((await social(a,'request',b)).note,/indisponível/)
 await social(b,'unblock',a)
 assert.equal((await sync(b)).community.friends.length,0)
 assert.equal(player(await action(b,'buy',{id:'legado'})).gold,93)
 assert.equal(player(await sync(a)).gold,107)
 d=await offer(a,{mode:'auction',buyout:35,hours:12})
 const id=d.realm.orders[0].id
 assert.equal(player(d).bag[2],3)
 assert.equal(d.realm.orders[0].buyout,35)
 assert.match((await action(a,'bid',{id,amount:12})).note,/próprio/)
 assert.equal(player(await action(b,'bid',{id,amount:15})).gold,78)
 assert.equal((await sync(c)).realm.orders[0].leading,false)
 assert.match((await action(a,'cancel',{id})).note,/lance/)
 assert.match((await action(c,'bid',{id,amount:15})).note,/mínimo/)
 assert.equal(player(await action(c,'bid',{id,amount:20})).gold,80)
 assert.equal(player(await sync(b)).gold,93)
 assert.equal(player(await action(c,'buy',{id})).gold,65)
 assert.equal(player(await sync(c)).bag[2],5)
 assert.equal(player(await sync(a)).gold,142)
 assert.match((await action(b,'buy',{id})).note,/encerrada/)
 await offer(a,{mode:'auction'})
 await offer(a,{mode:'fixed'})
 d=await sync(a)
 const win=d.realm.orders.find(o=>o.mode==='auction').id
 const unsold=d.realm.orders.find(o=>o.mode==='fixed').id
 assert.equal(player(await action(b,'bid',{id:win,amount:12})).gold,81)
 assert.equal(player(await sync(a)).bag[2],1)
 await end()
 storeFile(db=>{
  const {data}=db.prepare('SELECT data FROM realm WHERE id=1').get()
  const realm=JSON.parse(data)
  for(const offer of realm.orders)offer.ends=Date.now()-1
  db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(realm))
 })
 await boot()
 for(const p of [a,b,c])p.cookie=await session('login',p.account)
 await wait(100)
 assert.equal((await sync(c)).realm.orders.length,0)
 d=await sync(a);assert.equal(player(d).gold,154);assert.equal(player(d).bag[2],2)
 d=await sync(b);assert.equal(player(d).gold,81);assert.equal(player(d).bag[2],5)
 assert.equal(player(await sync(a)).gold,154)
 assert.equal(player(await sync(b)).bag[2],5)
 assert.match((await action(a,'cancel',{id:unsold})).note,/encerrada/)
 d=await offer(a,{price:5})
 const fixed=d.realm.orders[0].id
 const concurrent=await Promise.all([action(b,'buy',{id:fixed}),action(c,'buy',{id:fixed})])
 assert.equal(concurrent.filter(x=>x.note==='Compra concluída.').length,1)
 assert.equal(concurrent.filter(x=>x.note==='Oferta encerrada.').length,1)
 assert.equal(player(await sync(a)).gold,159)
 assert.equal((await sync(a,{market:false})).realm.orders,undefined)
 console.log('Chat privado/local/guilda, amizades, bloqueios, leilões, legado, compra concorrente e persistência OK')
}finally{await end();rmSync(root,{recursive:true,force:true})}
