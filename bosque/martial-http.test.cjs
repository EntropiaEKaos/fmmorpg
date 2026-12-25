const {spawn}=require('child_process'),assert=require('assert/strict'),fs=require('fs'),{once}=require('events')
const dir=fs.mkdtempSync('/tmp/martial-http-'),port=4082,base='http://127.0.0.1:'+port
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port,DB:dir+'/test.sqlite',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'inherit'})
const wait=ms=>new Promise(r=>setTimeout(r,ms));let token;
const sync=async fields=>{const res=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token,...fields})});assert.equal(res.status,200);const d=await res.json();token=d.token||token;return d}
const hero=d=>d.players.find(a=>a.id===d.id)
const make=job=>sync({create:{job,race:0,gender:0,skin:0,hair:1,color:job,name:'Teste '+job}})
;(async()=>{try{
 for(let n=0;n<100;n++){try{if((await fetch(base+'/ready')).ok)break}catch{}await wait(100)}
 let d=await make(13),p=hero(d);assert.equal(p.job,13)
 d=await sync({chi:5,rite:2});assert.match(d.note,/Chi/);assert.equal(hero(d).chi||0,0)
 let m=d.mobs.filter(m=>m.id?.startsWith('m')&&!m.room&&m.tier===1&&m.h>0&&!m.name).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]
 d=await sync({x:m.x-35,y:m.y});for(let i=0;i<30;i++){await wait(100);d=await sync({});if(Math.hypot(hero(d).x-m.x,hero(d).y-m.y)<60)break}
 d=await sync({focus:m.id,k:0});assert.equal(hero(d).chi,1,d.note)
 await wait(670);d=await sync({focus:m.id,k:0});assert.equal(hero(d).chi,2,d.note)
 await wait(350);d=await sync({rite:2});assert.equal(hero(d).chi,0,d.note);assert(hero(d).guard>d.now);assert(hero(d).cool[2]>d.now)
 console.log('HTTP Monge: Chi não forjado, dois golpes reais e guarda consumindo Chi OK')
 token=undefined;d=await make(14);p=hero(d);assert.equal(p.job,14)
 m=d.mobs.filter(m=>m.id?.startsWith('m')&&!m.room&&m.h>0&&!m.name&&Math.hypot(m.x-p.x,m.y-p.y)<160).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]
 d=await sync({focus:m.id,rite:2});assert.equal(hero(d).hunterMark?.id,m.id,d.note);assert(hero(d).hunterMark.until>d.now)
 const old=d.mobs.find(a=>a.id===m.id).h;await wait(350);d=await sync({k:0});assert(d.mobs.find(a=>a.id===m.id).h<old,d.note)
 await wait(350);d=await sync({rite:3});assert(hero(d).shadowWardUntil>d.now,d.note)
 console.log('HTTP Caçador: marca, golpe e purificação reais OK')
 }finally{const done=once(server,'exit');server.kill();await done;fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
