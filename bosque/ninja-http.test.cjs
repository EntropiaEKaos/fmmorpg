const {spawn}=require('child_process'),assert=require('assert/strict'),fs=require('fs'),{once}=require('events');
const dir=fs.mkdtempSync('/tmp/ninja-http-'),port=4072,base='http://127.0.0.1:'+port;
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port,DB:dir+'/test.sqlite',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'inherit'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let token;const sync=async fields=>{const res=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token,...fields})});const d=await res.json();token=d.token||token;return d};
const hero=d=>d.players.find(a=>a.id===d.id);
(async()=>{try{
 for(let n=0;n<100;n++){try{if((await fetch(base+'/ready')).ok)break}catch{}await wait(100)}
 let d=await sync({create:{job:12,race:0,gender:0,skin:0,hair:1,color:12,name:'Kaien Test'}}),p=hero(d);
 console.log('create',p.job,p.x,p.y,p.mp,d.note);assert.equal(p.job,12)
 let m=d.mobs.filter(m=>m.id?.startsWith('m')&&!m.room&&m.h>0&&!m.elite&&!m.name&&Math.hypot(m.x-p.x,m.y-p.y)>42&&Math.hypot(m.x-p.x,m.y-p.y)<145).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];console.log('foe',m.id,m.x,m.y,m.h)
 const start={x:p.x,y:p.y};d=await sync({focus:m.id,rite:2});p=hero(d);console.log('teleport',p.x,p.y,p.mp,d.note,p.rite);assert(Math.hypot(p.x-start.x,p.y-start.y)>8,d.note)
 await wait(350);d=await sync({rite:3});p=hero(d);console.log('return',p.x,p.y,p.mp,d.note,p.rite);assert(Math.hypot(p.x-start.x,p.y-start.y)<1,d.note)
 // Move to target via ordinary movement, then hit twice to weaken if needed.
 d=await sync({x:m.x-30,y:m.y});for(let i=0;i<30;i++){await wait(100);d=await sync({});if(Math.hypot(hero(d).x-m.x,hero(d).y-m.y)<70)break}
 await sync({focus:m.id});
 for(let i=0;i<3;i++){d=await sync({k:0});let q=d.mobs.find(a=>a.id===m.id);console.log('hit',q.h,q.max);if(q.h<=q.max*.4&&q.h>0)break;await wait(650)}
 await wait(350);d=await sync({focus:m.id,rite:5});p=hero(d);console.log('domination',p.summon,d.note);assert.equal(p.summon?.ninja,'dominated',d.note);assert(d.mobs.find(a=>a.id===m.id).ninjaHeldUntil>d.now)
 await wait(700);d=await sync({});assert(hero(d).summon.hit>0,'o aliado deve atacar outro monstro');console.log('active after',hero(d).summon)
 // Keep the hero active until the source is released; then defeat it and use X.
 for(let i=0;i<13;i++){await wait(1000);d=await sync({})}
 assert(!hero(d).summon);const liberated=d.mobs.find(a=>a.id===m.id);assert(liberated.h>0&&!liberated.ninjaHeldUntil);
 d=await sync({focus:m.id,k:0});assert(d.mobs.find(a=>a.id===m.id).h<=0);await wait(350);d=await sync({rite:4});assert.equal(hero(d).summon?.ninja,'echo',d.note);console.log('HTTP Eco do Caído PASS')
 console.log('HTTP live Ninja PASS')
 }finally{const done=once(server,'exit');server.kill();await done;fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1})
