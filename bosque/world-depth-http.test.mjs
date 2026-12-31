import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {archivePlacements,ARCHIVE_ROOM} from './library-world.mjs'
const dir=mkdtempSync('/tmp/valdora-depth-http-'),DB=dir+'/heroes.sqlite'
let server,base,output=''
const pause=ms=>new Promise(r=>setTimeout(r,ms))
async function boot(){const sock=createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;await new Promise(r=>sock.close(r));base='http://127.0.0.1:'+port;server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB,ADMIN_FILE:dir+'/key',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:['ignore','pipe','pipe']});server.stderr.on('data',v=>output+=v);for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await pause(100)}throw Error('boot failed '+output)}
async function stop(){if(!server)return;const end=once(server,'exit');server.kill();await end;server=null}
const sync=async(token,fields={})=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token,...fields})});assert.equal(r.status,200,output);return r.json()}
const me=d=>d.players.find(p=>p.id===d.id),act=(token,id,op='libraryOpen',extra={})=>sync(token,{action:{op,id,...extra}})
const obj=id=>archivePlacements.find(o=>o.id===id)
async function move(token,id,friend){
 const {x,y}=obj(id);let d=await sync(token,{x,y,auto:null})
 for(let i=0;i<150&&Math.hypot(me(d).x-x,me(d).y-y)>30;i++){await pause(100);d=await sync(token);if(friend&&i%8===0)await sync(friend)}
 assert(Math.hypot(me(d).x-x,me(d).y-y)<=30,'walk to '+id+' failed: '+JSON.stringify([me(d).x,me(d).y]))
 return d
}
try{
 await boot();const create=name=>sync(null,{create:{name,job:2,race:0,gender:0,skin:0,hair:1,color:2}}),a=(await create('Leitor A')).token,b=(await create('Leitor B')).token,c=(await create('Mercador')).token,d=(await create('Intruso')).token
 await stop()
 const db=new DatabaseSync(DB),saved=db.prepare('SELECT data FROM heroes WHERE token=?'),update=db.prepare('UPDATE heroes SET data=? WHERE token=?')
 for(const [token,id] of [[a,'archive-inscription'],[b,'archive-inscription'],[d,'archive-gate']]){const h=JSON.parse(saved.get(token).data),j=obj(id);Object.assign(h,{level:30,hp:240,room:j.room,x:j.x,y:j.y,gx:j.x,gy:j.y,library:{read:token===d?[]:['perdida-2'],solved:token===d?[]:['selo']},mount:-1,down:0});update.run(JSON.stringify(h),token)}
 const h=JSON.parse(saved.get(c).data);Object.assign(h,{room:3,x:0,y:0,gx:0,gy:0,gold:100});update.run(JSON.stringify(h),c)
 const data=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data);data.cityTrade={'3':{caravan:{result:'success',pct:-15,until:Date.now()+600000}}};db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(data));db.close()
 await boot()
 assert.match((await act(d,'archive-gate','librarySolve',{answer:'xyz',libraryChain:{gate:true}})).note,/relato/)
 for(const token of [a,b]){
  const book=(await act(token,'archive-inscription')).libraryRead.book,word=book.pages[0].match(/é (\p{L}+)\./u)[1]
  await move(token,'archive-gate');assert((await act(token,'archive-gate')).libraryRead.altar.ready)
  let v=await act(token,'archive-gate','librarySolve',{answer:word});assert.equal(me(v).room,ARCHIVE_ROOM);assert(v.library.chain.gate)
  await move(token,'archive-relic');v=await act(token,'archive-relic');assert(v.library.chain.relic);const gold=me(v).gold
  v=await act(token,'archive-relic');assert.equal(me(v).gold,gold)
 }
 await move(b,'archive-east');await move(a,'archive-west',b);await sync(b)
 let u=await act(a,'archive-west');assert.match(u.note,/20 segundos/)
 let v=await act(b,'archive-east');assert(v.library.chain.twin,v.note)
 u=await sync(a);assert(u.library.chain.twin)
 const gold=me(u).gold,other=me(v).gold
 await act(a,'archive-west');await act(b,'archive-east')
 assert.equal(me(await sync(a)).gold,gold);assert.equal(me(await sync(b)).gold,other)
 v=await sync(c);assert.equal(v.cityTrade.local.pct,-15)
 v=await sync(c,{action:{op:'shop',item:6,qty:1,price:1,pct:-100}});assert.equal(me(v).gold,91)
 await stop();await boot()
 for(const [token,amount] of [[a,gold],[b,other]]){const v=await sync(token);assert(v.library.chain.relic&&v.library.chain.twin);assert.equal(me(v).room,ARCHIVE_ROOM);assert.equal(me(v).gold,amount)}
 assert.equal((await sync(c)).cityTrade.local.pct,-15)
 assert.equal((await fetch(base+'/library-world.mjs')).status,404)
 console.log('HTTP real: dois heróis caminham, abrem arquivo, relíquias cooperativas únicas, isolamento, preço autoritativo e persistência após reinício')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
