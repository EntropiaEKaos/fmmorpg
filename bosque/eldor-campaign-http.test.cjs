const {spawn}=require('node:child_process'),{once}=require('node:events'),{DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict'),fs=require('node:fs'),net=require('node:net')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const dir=fs.mkdtempSync('/tmp/eldor-story-'),DB=dir+'/heroes.sqlite';let server,base
async function freePort(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const port=s.address().port;await new Promise(r=>s.close(r));return port}
async function start(){const port=await freePort();base='http://127.0.0.1:'+port;server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port,DB,ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'inherit'});for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(100)}throw Error('not ready')}
async function stop(){if(!server)return;const end=once(server,'exit');server.kill();await end;server=null}
const sync=async(token,fields={})=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token,...fields})});assert.equal(r.status,200);return r.json()}
const hero=d=>d.players.find(a=>a.id===d.id)
const near=(p,x,y)=>Math.hypot(p.x-x,p.y-y)
async function move(token,x,y,r=25){let d=await sync(token,{x,y});for(let i=0;i<180;i++){if(near(hero(d),x,y)<=r)return d;await wait(80);d=await sync(token)}throw Error('Movement failed '+JSON.stringify({x,y,where:[hero(d).x,hero(d).y,hero(d).room]}))}
async function cross(token,id,x,y,room){await move(token,x,y);await wait(950);const d=await sync(token,{action:{op:'cross',id}});assert.equal(hero(d).room,room,d.note);return d}
async function act(token,name,id){return sync(token,{action:{op:'eldorStory'+name,id}})}
async function kill(token,id){let d=await sync(token,{focus:id,k:0});for(let i=0;i<45;i++){if(!d.mobs.find(a=>a.id===id&&a.h>0))return d;await wait(550);d=await sync(token,{focus:id,k:0})}throw Error('boss not killed '+id)}
;(async()=>{try{
 await start()
 const h=await sync(null,{create:{job:2,race:0,gender:1,skin:0,hair:1,color:2,name:'Lira Cronista'}})
 const spectator=await sync(null,{create:{job:2,race:0,gender:0,skin:0,hair:1,color:2,name:'Via Test'}});const token=h.token
 await stop();const db=new DatabaseSync(DB);let p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(token).data)
 Object.assign(p,{level:200,hp:1080,room:0,x:50,y:100,gx:50,gy:100});db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),token)
 p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(spectator.token).data);Object.assign(p,{level:200,hp:1080,room:0,x:-92,y:-225,gx:-92,gy:-225});db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),spectator.token);db.close()
 await start()
 let d=await sync(token);assert.equal(d.eldorStory.step,0);d=await sync(token,{action:{op:'eldorStoryClaim'},eldorStory:{step:6}});assert.equal(d.eldorStory.step,0)
 d=await act(token,'Start');assert.equal(d.eldorStory.step,1,d.note)
 await cross(token,'cedro',-113,5,3);await move(token,69,75,40)
 d=await act(token,'Choose','memoria');assert.equal(d.eldorStory.step,2,d.note)
 await cross(token,'cedro-back',-191,73,0)
 for(let i=0;i<3;i++){d=await sync(token);const p=hero(d),m=d.nodes.filter(a=>a.type<2&&!a.atlas&&!a.room&&a.ready<=d.now).sort((a,b)=>near(p,a.x,a.y)-near(p,b.x,b.y))[0];assert(m);d=await sync(token,{x:m.x,y:m.y,auto:m.id});for(let j=0;j<180&&d.eldorStory.count<=i;j++){await wait(80);d=await sync(token)}assert.equal(d.eldorStory.count,i+1)}
 assert.equal(d.eldorStory.step,3)
 await move(token,-92,-225,30);d=await act(token,'Trial');assert.equal(d.eldorStory.active?.name,'Sentinela dos Sussurros',d.note)
 const id=d.mobs.find(a=>a.eldorStoryBoss)?.id;assert(id);let outsider=await sync(spectator.token,{focus:id,k:0});assert(!outsider.mobs.some(a=>a.id===id))
 d=await kill(token,id);assert.equal(d.eldorStory.step,4,d.note)
 await cross(token,'porto',152,4,4);await move(token,-43,77,40);d=await act(token,'Speak');assert.equal(d.eldorStory.step,5,d.note)
 await cross(token,'porto-back',-192,73,0);await move(token,-570,80,32);d=await act(token,'Trial')
 assert.equal(d.eldorStory.active?.name,'O Esquecido de Éldor',d.note);d=await kill(token,d.mobs.find(a=>a.eldorStoryBoss).id);assert.equal(d.eldorStory.step,6)
 await move(token,50,100,32);const gold=hero(await sync(token)).gold
 d=await act(token,'Claim');assert.equal(d.eldorStory.complete,true);assert.equal(hero(d).gold,gold+320);assert.equal(d.eldorStory.earned,'Guardião da Memória')
 await stop();await start();d=await act(token,'Claim');assert.equal(d.eldorStory.complete,true);assert.equal(hero(d).gold,gold+320)
 console.log('HTTP campanha: fluxo completo real (NPCs, passagens, coleta, 2 chefes privados, isolamento e prêmio único após reinício) OK')
 }finally{await stop();fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
