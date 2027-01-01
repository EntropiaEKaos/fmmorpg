const {spawn}=require('node:child_process'),{once}=require('node:events'),{DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict'),fs=require('node:fs')
const dir=fs.mkdtempSync('/tmp/living-http-'),dbFile=dir+'/test.sqlite',port=4193,url='http://127.0.0.1:'+port,wait=ms=>new Promise(r=>setTimeout(r,ms))
let server
// Relógio isolado para o HTTP real: a vigília não pode iniciar no fim de uma
// janela legada. Mantenha o tempo correndo na janela segura de teste.
const offset=10000-Date.now()%600000,clockFile=dir+'/clock.cjs'
fs.writeFileSync(clockFile,'const real=Date.now.bind(Date); Date.now=()=>real()+('+offset+');')
async function start(){
 server=spawn(process.execPath,['--require',clockFile,'server.mjs'],{env:{...process.env,PORT:port,DB:dbFile,ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'ignore'})
 for(let i=0;i<80;i++){try{if((await fetch(url+'/ready')).ok)return}catch{}await wait(100)}
 throw Error('server not ready')
}
async function stop(){if(server){const done=once(server,'exit');server.kill();await done;server=null}}
const sync=async(token,fields={})=>{const r=await fetch(url+'/sync',{method:'POST',body:JSON.stringify({token,...fields})});assert.equal(r.status,200);return r.json()}
;(async()=>{try{
 await start()
 const heroes=[]
 for(let i=0;i<2;i++)heroes.push(await sync(null,{create:{job:2,race:0,gender:0,skin:0,hair:1,color:2,name:'Vigia '+i}}))
 await stop()
 const {vigilTown}=await import('./living-world.mjs'),z=vigilTown(Date.now()+offset),db=new DatabaseSync(dbFile),day=new Date(Date.now()+offset).toISOString().slice(0,10),town=z.room
 const w=db.prepare('UPDATE heroes SET data=? WHERE token=?')
 for(const d of heroes){const p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(d.token).data);Object.assign(p,{level:30,hp:240,room:town,x:z.x,y:z.y,gx:z.x,gy:z.y});w.run(JSON.stringify(p),d.token)}
 const data=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data)
 data.livingWorld={day,points:12,contributors:{[heroes[0].id]:8,[heroes[1].id]:4},started:false,result:''}
 db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(data));db.close()
 await start();await wait(600);const token=heroes[0].token
 let d=await sync(token);assert.equal(d.livingWorld.phase,'defense')
 const foe=d.mobs.find(m=>m.livingWorld&&m.h>0)
 d=await sync(token,{focus:foe.id,k:0,livingWorld:{joined:true,points:999}});assert.equal(d.livingWorld.joined,false);assert.equal(d.mobs.find(m=>m.id===foe.id).h,foe.h)
 d=await sync(token,{action:{op:'joinCedroDefense'}});assert.equal(d.livingWorld.joined,true)
 for(let i=0;i<60&&d.livingWorld.phase!=='gather';i++){const m=d.mobs.find(m=>m.livingWorld&&m.h>0);await wait(600);d=await sync(token,m?{focus:m.id,k:0}:{})}
 assert.equal(d.livingWorld.result,'vitória');assert.equal(d.livingWorld.rewarded,true);const gold=d.players.find(p=>p.id===d.id).gold
 await stop();await start();d=await sync(token,{action:{op:'joinCedroDefense'}});assert.equal(d.livingWorld.rewarded,true);assert.equal(d.livingWorld.result,'vitória');assert.equal(d.players.find(p=>p.id===d.id).gold,gold)
 console.log('HTTP Vigília: estado forjado ignorado, entrada, combate, vitória e prêmio persistido no reinício OK')
 }finally{await stop();fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
