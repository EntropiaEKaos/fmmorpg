import {DatabaseSync} from 'node:sqlite'
import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import './rules.js'
import './awakening.js'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
const DB=mkdtempSync(tmpdir()+'/valdora-')+'/test.sqlite',PORT=3397
let server
async function boot(){
 server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB,PORT},stdio:'inherit'})
 // Espera a porta abrir: o tempo de subida cresce com o mundo.
 for(let i=0;i<100;i++){try{await fetch('http://127.0.0.1:'+PORT);return}catch{await wait(50)}}
 throw Error('servidor não abriu')
 assert.equal(server.exitCode,null)
}
const sync=async(token,args={})=>(await fetch('http://127.0.0.1:'+PORT+'/sync',{method:'POST',body:JSON.stringify({token,...args})})).json()
const action=(token,op,rest)=>sync(token,{action:{op,...rest}})
const me=d=>d.players.find(a=>a.id===d.id)
const make=async name=>(await sync(null,{create:{name,job:2,race:1,skin:0,hair:1,color:2}})).token
try{
 await boot()
 const a=await make('Ari'),b=await make('Kai')
 const c=await make('Mira')
 await action(c,'visit',{item:3})
 await action(c,'trade',{item:0})
 await sync(c,{recipe:0})
 await sync(c,{recipe:0});await sync(c,{recipe:2});await sync(c,{recipe:3});await sync(c,{recipe:3})
 await sync(c,{recipe:8})
 const atk=await action(c,'visit',{item:0})
 const hit=await sync(c,{k:1,x:0,y:0,auto:'m0'})
 const expected=rules.skill(me(atk),1,atk.now)
 assert.equal(expected.power,10)
 assert.equal(75-hit.mobs[0].h,expected.damage)
 console.log('Dano do servidor confere com tooltip')
 let d=await action(a,'sell',{item:2,qty:3,price:15})
 const id=d.realm.orders[0].id
 assert.equal(me(d).bag[2],1)
 assert.equal((await action(b,'buy',{id})).note,'Ouro insuficiente.')
 await action(a,'found',{name:'Lobos'})
 await action(b,'join',{name:'Lobos'})
 server.kill();await wait(200)
 const db=new DatabaseSync(DB)
 db.exec("UPDATE heroes SET data=json_set(data,'$.gold',100,'$.level',55,'$.hp',370,'$.crafts',15)")
 db.close()
 await boot()
 d=await action(b,'buy',{id})
 assert.equal(me(d).bag[2],7)
 assert.equal(me(await action(b,'buy',{id})).gold,85)
 assert.equal(me(await sync(a)).gold,115)
 console.log('Mercado, entrega offline e persistência OK')
 await action(b,'travel',{room:1})
 for(let target of ['d10','d11','d12','boss2']){
 for(let i=0;i<28;i++){
 d=await sync(b,{x:0,y:0,auto:target})
 if(d.mobs.find(m=>m.id===target).h<=0)break
 await wait(300)
 }
 assert.ok(d.mobs.find(m=>m.id===target).h<=0,target)
 }
 assert.equal(me(d).bag[16],1)
 console.log('Masmorra e núcleo OK')
 await action(b,'travel',{room:0})
 await sync(b,{x:-50,y:-185});await wait(2800)
 await sync(b,{x:-380,y:-150,auto:'boss0'})
 for(let i=0;i<28;i++){
 await wait(350)
 d=await sync(b)
 if(me(d).bag[16]===2)break
 }
 assert.equal(me(d).bag[16],2)
 const before=me(d).bag[17]
 for(let i=0;i<3;i++){
 await sync(b,{recipe:0})
 }
 await sync(b,{recall:true})
 await sync(b,{x:49,y:-42,auto:'n0'})
 await wait(800)
 await sync(b,{recipe:0})
 d=await sync(b,{recipe:13})
 assert.equal(me(d).bag[17],before+1)
 console.log('Chefe mundial e fabricação rara OK')
 await Promise.all([a,b].map(t=>sync(t,{x:445,y:0})))
 for(let i=0;i<21;i++){
 await wait(1000)
 d=await sync(a);await sync(b)
 }
 assert.equal(d.realm.owner,'Lobos')
 assert.equal(me(d).guild,'Lobos')
 console.log('Conquista de território OK')
}finally{server?.kill()}
