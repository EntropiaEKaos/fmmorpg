import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {auroraGuide,auroraRoute,placements,postcardPlacements} from './library-world.mjs'
const dir=mkdtempSync('/tmp/valdora-depth-http-'),DB=dir+'/heroes.sqlite'
let server,base,output=''
const pause=ms=>new Promise(r=>setTimeout(r,ms))
async function boot(){const sock=createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;await new Promise(r=>sock.close(r));base='http://127.0.0.1:'+port;server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB,ADMIN_FILE:dir+'/key',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:['ignore','pipe','pipe']});server.stderr.on('data',v=>output+=v);for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await pause(100)}throw Error('boot failed '+output)}
async function stop(){if(!server)return;const end=once(server,'exit');server.kill();await end;server=null}
const sync=async(token,fields={})=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token,...fields})});assert.equal(r.status,200,output);return r.json()}
const me=d=>d.players.find(p=>p.id===d.id),act=(token,id,op='libraryOpen',extra={})=>sync(token,{action:{op,id,...extra}})
const obj=id=>[auroraGuide,...auroraRoute(Date.now()),...placements].find(o=>o.id===id)
async function move(token,id,friend){
 const {x,y}=obj(id);let d=await sync(token,{x,y,auto:null})
 for(let i=0;i<150&&Math.hypot(me(d).x-x,me(d).y-y)>30;i++){await pause(100);d=await sync(token);if(friend&&i%8===0)await sync(friend)}
 assert(Math.hypot(me(d).x-x,me(d).y-y)<=30,'walk to '+id+' failed: '+JSON.stringify([me(d).x,me(d).y]))
 return d
}

function stage(token,o){const db=new DatabaseSync(DB),q=db.prepare('SELECT data FROM heroes WHERE token=?'),h=JSON.parse(q.get(token).data);Object.assign(h,{room:o.room,x:o.x,y:o.y,gx:o.x,gy:o.y,level:30,hp:240,down:0,mount:-1});db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(h),token);db.close()}
try{
 await boot();const a=(await sync(null,{create:{name:'Leitor Aurora',job:2,race:0,gender:0,skin:0,hair:1,color:2}})).token,b=(await sync(null,{create:{name:'Segundo Leitor',job:2,race:0,gender:0,skin:0,hair:1,color:2}})).token
 await stop();stage(a,auroraGuide);await boot()
 let v=await act(a,auroraGuide.id);assert(v.library.aurora.started,v.note)
 const route=auroraRoute(Date.now())
 for(const [i,o] of route.entries()){
  await stop();stage(a,obj(o.bookId));await boot()
  v=await act(a,o.id);assert.match(v.note,/Aproxime/)
  assert((await act(a,o.bookId)).libraryRead.book)
  await move(a,o.id);v=await act(a,o.id,'libraryOpen',{n:3,claimed:true})
  assert.equal(v.library.aurora.n,i+1,v.note)
 }
 const gold=me(v).gold;assert(v.library.aurora.claimed);assert.equal(v.library.aurora.complete,1)
 assert.equal(me(await act(a,route[2].id)).gold,gold)
 await stop();await boot();v=await sync(a);assert(v.library.aurora.claimed);assert.equal(me(v).gold,gold)
 assert(!((await sync(b)).library.aurora.started))
 assert.match((await act(a,postcardPlacements[0].id)).note,/Aproxime/)
 for(const o of postcardPlacements){await stop();stage(a,o);await boot();assert((await act(a,o.id)).libraryRead.postcard.title)}
 v=await sync(a);assert.equal(v.library.postcards.items.length,6);assert.equal(me(v).gold,gold)
 await stop();await boot();assert.equal((await sync(a)).library.postcards.items.length,6);assert.equal((await sync(b)).library.postcards.items.length,0)
 console.log('Aurora HTTP: caminhada real da leitura às chamas, ações forjadas ignoradas, progresso e ouro persistidos após reinício, isolamento')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
