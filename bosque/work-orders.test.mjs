import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'

const dir=await mkdtemp(join(tmpdir(),'valdora-work-orders-'))
const dbPath=join(dir,'test.sqlite'),url='http://127.0.0.1:3481'
let server
async function boot(){
 const env={...process.env,PORT:'3481',DB:dbPath,ADMIN_FILE:join(dir,'key'),ACCOUNTS_ONLY:'0'}
 delete env.DATABASE_URL;delete env.PGHOST
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let i=0;i<150;i++){try{if((await fetch(url)).ok)return}catch{}await wait(20)}
 throw Error('Servidor indisponível')
}
async function stop(){
 if(server?.pid&&server.exitCode===null){const exit=once(server,'exit');server.kill();await exit}
}
async function send(token,body={}){
 const r=await fetch(url+'/sync',{method:'POST',body:JSON.stringify({token,...body})})
 assert.equal(r.status,200);return r.json()
}
const own=r=>r.players.find(p=>p.id===r.id)
const action=(token,op,fields={})=>send(token,{action:{op,...fields}})
const orders=r=>r.realm.workOrders
function edit(sql,...args){
 const db=new DatabaseSync(dbPath)
 try{db.prepare(sql).run(...args)}finally{db.close()}
}
try{
 await boot()
 const create=async name=>(await send(null,{create:{name,job:0,color:0,skin:0,hair:0,race:0}})).token
 const buyer=await create('Compradora'),crafter=await create('Ferreira'),rival=await create('Outra')
 await stop()
 edit("UPDATE heroes SET data=json_set(data,'$.gold',100) WHERE token=?",buyer)
 edit("UPDATE heroes SET data=json_set(data,'$.trade',0) WHERE token=?",crafter)
 await boot()
 assert.match((await action(buyer,'workPost',{item:11,qty:1,reward:10})).note,/Confira/)
 assert.match((await action(buyer,'workPost',{item:3,qty:2,reward:101})).note,/Ouro insuficiente/)
 assert.match((await action(buyer,'workPost',{item:3,qty:2,reward:-1})).note,/Confira/)
 let b=await action(buyer,'workPost',{item:3,qty:3,reward:37})
 assert.equal(own(b).gold,63)
 const id=orders(b)[0].id
 assert.match((await action(buyer,'workAccept',{id})).note,/própria/)
 assert.match((await action(crafter,'workFulfill',{id})).note,/Aceite/)
 assert.match((await action(crafter,'workAccept',{id})).note,/aceita/)
 assert.match((await action(buyer,'workCancel',{id})).note,/não reservada/)
 assert.match((await action(rival,'workAccept',{id})).note,/reservada/)
 assert.match((await action(crafter,'workAbandon',{id})).note,/solta/)
 assert.match((await action(rival,'workAccept',{id})).note,/aceita/)
 assert.match((await action(rival,'workFulfill',{id})).note,/Faltam/)
 assert.match((await action(rival,'workAbandon',{id})).note,/solta/)
 assert.match((await action(crafter,'workAccept',{id})).note,/aceita/)
 // Restart removes buyer's session from memory and makes delivery truly offline.
 await stop();await boot()
 const ready=await send(crafter)
 assert.equal(orders(ready)[0].accepted,true)
 assert.deepEqual(orders(ready)[0].cost,[[0,4]],'profissão calcula o número de operações')
 const results=await Promise.all([action(crafter,'workFulfill',{id}),action(crafter,'workFulfill',{id})])
 const complete=results.find(r=>/entregue/.test(r.note))
 assert(complete);assert(results.some(r=>/encerrada/.test(r.note)))
 const hero=own(complete)
 assert.equal(hero.gold,37);assert.equal(hero.bag[0],1);assert.equal(hero.bag[3],1);assert.equal(hero.crafts,2)
 await stop();await boot()
 b=await send(buyer)
 assert.match(b.note,/\+3 Lingote/)
 assert.equal(own(b).bag[3],3);assert.equal(own(b).gold,63)
 assert.equal(own(await send(buyer)).bag[3],3)
 const retry=await action(buyer,'workPost',{item:6,qty:1,reward:20})
 assert.match((await action(buyer,'workCancel',{id:orders(retry)[0].id})).note,/voltou/)
 assert.equal(own(await send(buyer)).gold,63)
 await action(buyer,'workPost',{item:6,qty:1,reward:21})
 await stop()
 edit("UPDATE realm SET data=json_set(data,'$.workBoard.list[0].ends',1) WHERE id=1")
 await boot()
 await wait(500)
 b=await send(buyer)
 assert.equal(own(b).gold,63);assert.equal(orders(b).length,0)
 assert.equal(own(await send(buyer)).gold,63)
 console.log('Mural: ouro reservado, materiais e rendimento reais, exclusividade, cancelamento, vencimento e entrega offline persistente')
}finally{await stop();await rm(dir,{force:true,recursive:true})}
