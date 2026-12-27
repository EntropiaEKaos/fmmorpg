import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'
import {randomUUID} from 'node:crypto'
const dir=await mkdtemp(join(tmpdir(),'valdora-professions-')),dbPath=join(dir,'test.sqlite'),url='http://127.0.0.1:3334',password='isolated-test-only-123'
let server
async function boot(){
 const env={...process.env,PORT:'3334',DB:dbPath,ADMIN_FILE:join(dir,'key'),ACCOUNTS_ONLY:'1',VALDORA_DURABLE_LOCAL:'1'};delete env.DATABASE_URL;delete env.PGHOST
 server=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','ignore','inherit']})
 for(let i=0;i<150;i++){try{if((await fetch(url+'/ready')).ok)return}catch{}await wait(30)}
 throw Error('Servidor indisponível')
}
async function stop(){if(server?.pid&&server.exitCode===null){const exit=once(server,'exit');server.kill();await exit}}
const dbEdit=fn=>{const db=new DatabaseSync(dbPath);try{return fn(db)}finally{db.close()}}
async function auth(op,name){
 const r=await fetch(url+'/account',{method:'POST',body:JSON.stringify({op,name,password})}),data=await r.json()
 assert.equal(data.user,name,JSON.stringify(data));return {name,cookie:r.headers.get('set-cookie').split(';')[0]}
}
async function send(who,body={}){
 const r=await fetch(url+'/sync',{method:'POST',headers:{cookie:who.cookie},body:JSON.stringify({token:who.token,...body})})
 assert.equal(r.status,200);return r.json()
}
async function create(who,name,job=0){const r=await send(who,{token:null,create:{name,job,color:0,gender:0,skin:0,hair:0,race:0}});assert(r.token);return {...who,token:r.token,id:r.id}}
const own=r=>r.players.find(p=>p.id===r.id),action=(who,op,fields={})=>send(who,{action:{op,...fields}})
const orders=r=>r.realm.workOrders,profile=r=>r.realm.workProfile
const getOrder=(r,kind)=>orders(r).find(o=>o.kind===kind&&o.mine)
const fit=(db,w,modify)=>{const p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(w.token).data);modify(p);db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),w.token)}
const mkMaster=(job,xp=0,goods={})=>({job,xp:{[job]:xp},goods,fame:0,day:0,bought:0,drink:0})
const part={kind:'part',product:'liga',qty:2,reward:60}
const rare={kind:'piece',product:'espada',qty:1,set:2,reward:100}
try{
 await boot()
 let buyer=await create(await auth('register','buyer_private'),'Ayla Cliente'),alt=await create(buyer,'Outro Herói'),crafter=await create(await auth('register','crafter_private'),'Bram Ferreiro'),other=await create(await auth('register','other_private'),'Cora Artesã'),rareBuyer=await create(await auth('register','rarebuyer_private'),'Dália Cliente')
 await stop()
 dbEdit(db=>{
  fit(db,buyer,p=>{p.level=10;p.gold=500;p.bag[3]=30;p.bag[2]=20;p.master=mkMaster('joalheiro',0,{liga:8,couro:8,lapidada:8})})
  fit(db,alt,p=>{p.level=10;p.master=mkMaster('ferreiro',150)})
  fit(db,crafter,p=>{p.level=10;p.gold=0;p.master=mkMaster('ferreiro',129)})
  fit(db,other,p=>{p.level=10;p.gold=0;p.master=mkMaster('alquimista',150)})
  fit(db,rareBuyer,p=>{p.level=10;p.gold=500;p.master=mkMaster('tecelao',0,{liga:8,couro:8,lapidada:8});const piece=p.pack[0];p.pack=Array.from({length:36},()=>({...piece,id:randomUUID()}));p.worn=[]})
  // Existing, pre-expansion order with no account field.
  const row=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data)
  row.workBoard={list:[{id:'old-contract',item:3,qty:1,reward:10,owner:buyer.id,name:'Ayla Cliente',ends:Date.now()+86400000}],deliveries:{}}
  db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(row))
 })
 const relog=async who=>({...who,...await auth('login',who.name)})
 await boot();buyer=await relog(buyer);alt=await relog(alt);crafter=await relog(crafter);other=await relog(other);rareBuyer=await relog(rareBuyer)
 assert.match((await action(alt,'workAccept',{id:'old-contract'})).note,/mesma conta/)
 assert.match((await action(buyer,'workPostContract',{...part,qty:100})).note,/Confira/)
 assert.match((await action(buyer,'workPostContract',{...part,reward:1})).note,/Confira/)
 assert.match((await action(buyer,'workPostContract',{...part,product:'oleo',qty:10})).note,/Faltam materiais/)
 assert.match((await action(buyer,'workPostContract',{...rare,set:88})).note,/Confira/)
 let r=await action(rareBuyer,'workPostContract',rare),rareId=getOrder(r,'piece').id
 assert.equal(own(r).gold,400);assert.equal(own(r).master.goods.liga,5)
 assert.match((await action(crafter,'workAccept',{id:rareId})).note,/Oficial/)
 r=await action(buyer,'workPostContract',part);const id=getOrder(r,'part').id
 assert.equal(own(r).bag[3],26);assert.equal(own(r).bag[2],18);assert.equal(own(r).gold,440)
 assert.match((await action(alt,'workAccept',{id})).note,/mesma conta/)
 assert.match((await action(other,'workAccept',{id})).note,/Ferreiro/)
 assert.match((await action(crafter,'workFulfill',{id})).note,/Aceite/)
 assert.match((await action(crafter,'workAccept',{id})).note,/aceita/)
 assert.match((await action(buyer,'workCancel',{id})).note,/não reservada/)
 const before=own(await send(crafter)),both=await Promise.all([action(crafter,'workFulfill',{id,qty:999999,reward:999999}),action(crafter,'workFulfill',{id})])
 r=both.find(v=>/Ordem entregue/.test(v.note));assert(r);assert(both.some(v=>/encerrada/.test(v.note)))
 assert.equal(own(r).gold,60);assert.equal(own(r).master.xp.ferreiro,137);assert.equal(own(r).bag[3],before.bag[3]);assert.equal(profile(r).points,2)
 r=await send(buyer);assert.equal(own(r).master.goods.liga,10)
 assert.equal(own(await send(buyer)).master.goods.liga,10)
 // Same partnership can work again, but not farm reputation.
 r=await action(buyer,'workPostContract',part);let repeat=getOrder(r,'part').id;await action(crafter,'workAccept',{id:repeat})
 r=await action(crafter,'workFulfill',{id:repeat});assert.equal(profile(r).points,2)
 assert.equal(own(r).gold,120);assert.equal(own(r).master.xp.ferreiro,145)
 assert.match((await action(crafter,'workAccept',{id:rareId})).note,/aceita/)
 // Customer offline at fulfillment; grade and outputs survive reboot.
 await stop();await boot();crafter=await relog(crafter)
 r=await action(crafter,'workFulfill',{id:rareId,rank:5,plus:18})
 assert.match(r.note,/Ordem entregue/);assert.equal(profile(r).points,6);assert.equal(profile(r).rareDone,true);assert.equal(own(r).gold,220)
 assert(!JSON.stringify(r.realm).includes('buyer_private'));assert(!JSON.stringify(r.realm).includes('crafter_private'))
 await stop();await boot();rareBuyer=await relog(rareBuyer);crafter=await relog(crafter);buyer=await relog(buyer)
 r=await send(rareBuyer);assert.equal(own(r).pack.length,36);assert.equal(profile(r).pending.pieces,1);assert.equal(profile(r).rareReceived,true)
 const recycle=own(r).pack[0].id
 await action(rareBuyer,'recycle',{id:recycle})
 r=await send(rareBuyer);assert.equal(own(r).pack.length,36);assert.equal(profile(r).pending,null)
 const signed=own(r).pack.find(o=>o.byId===crafter.id);assert(signed);assert.equal(signed.rank,3);assert.equal(signed.plus,3);assert.equal(signed.set,2);assert.equal(signed.name,'Espada de Eclipse')
 assert.equal(own(await send(rareBuyer)).pack.filter(o=>o.byId===crafter.id).length,1)
 assert.match((await action(rareBuyer,'workPostContract',rare)).note,/recebida/)
 // Another buyer may post, but a crafter cannot finish a second rare that day.
 r=await action(buyer,'workPostContract',rare);const secondRare=getOrder(r,'piece').id
 assert.match((await action(crafter,'workAccept',{id:secondRare})).note,/uma obra rara/)
 const gold=own(r).gold,liga=own(r).master.goods.liga,couro=own(r).master.goods.couro
 r=await action(buyer,'workCancel',{id:secondRare})
 assert.match(r.note,/Ordem cancelada/);assert.equal(own(r).gold,gold+100);assert.equal(own(r).master.goods.liga,liga+3);assert.equal(own(r).master.goods.couro,couro+1)
 r=await action(buyer,'workPostContract',part);let expId=getOrder(r,'part').id
 const beforeExpiry=own(r)
 await stop();dbEdit(db=>{const row=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data);row.workBoard.list.find(o=>o.id===expId).ends=1;db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(row))})
 await boot();buyer=await relog(buyer);await wait(1100)
 r=await send(buyer);assert.equal(own(r).gold,beforeExpiry.gold+60);assert.equal(own(r).bag[3],beforeExpiry.bag[3]+4);assert.equal(own(r).bag[2],beforeExpiry.bag[2]+2)
 assert.equal(own(await send(buyer)).gold,own(r).gold)
 assert.equal(dbEdit(db=>db.prepare('PRAGMA quick_check').get().quick_check),'ok')
 console.log('Ordens de Ofício: 4 contas, 5 heróis, migração legado, especialização, escrow, replay concorrente, reputação por parceiro, rara diária, entrega offline e Arsenal cheio, cancelamento, expiração, reinício e integridade SQLite OK')
}finally{await stop();await rm(dir,{force:true,recursive:true})}
