import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {immortalPosition} from './immortals.mjs'
const wait=ms=>new Promise(r=>setTimeout(r,ms)),dir=mkdtempSync('/tmp/immortals-http-'),DB=dir+'/hero.sqlite'
let server,base,token,visitor
async function boot(){const sock=createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;await new Promise(r=>sock.close(r));base='http://127.0.0.1:'+port;server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB,ADMIN_FILE:dir+'/key',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'inherit'});for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(70)}throw Error('boot failed')}
async function stop(){if(!server)return;const end=once(server,'exit');server.kill();await end;server=null}
const sync=async(fields={},who=token)=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token:who,...fields})});assert.equal(r.status,200);return r.json()}
const me=d=>d.players.find(p=>p.id===d.id)
const quest=(d,id)=>d.immortals.roster.find(q=>q.id===id)
const act=(op,id,answer)=>sync({action:{op:'immortal'+op,id,answer}})
function seed(who,pos){const db=new DatabaseSync(DB),p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(who).data);Object.assign(p,{room:pos.room,x:pos.x,y:pos.y,gx:pos.x,gy:pos.y,auto:null,target:null,level:200,hp:1000,mount:-1,down:0});db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),who);db.close()}
async function at(id){await stop();const pos=typeof id==='string'?immortalPosition(id,Date.now()):id;seed(token,pos);await boot();const d=await sync();if(typeof id==='string')assert(quest(d,id).near,JSON.stringify([id,quest(d,id),me(d).room,me(d).x,me(d).y]));return d}
async function start(id){await at(id);const d=await act('Start',id);assert.equal(quest(d,id).step,1,d.note);return d}
async function claim(id){let d=await act('Claim',id);if(quest(d,id).step!==3){await at(id);d=await act('Claim',id)}assert.equal(quest(d,id).step,3,d.note);return d}
async function trial(id){let d=await act('Trial',id);if(!d.immortals.active){await at(id);d=await act('Trial',id)}assert.equal(d.immortals.active?.id,id,d.note);const m=d.mobs.find(a=>a.immortalBoss===id);assert(m);let o=await sync({focus:m.id,k:0},visitor);assert(!o.mobs.some(a=>a.id===m.id));const kills=me(d).kills;for(let i=0;i<40&&quest(d,id).step===1;i++){d=await sync({focus:m.id,k:0});await wait(550)}assert.equal(quest(d,id).step,2,d.note);assert.equal(me(d).kills,kills,'private bosses do not grant general kills');return d}
async function moveTo(d,point){d=await sync({x:point.x,y:point.y});for(let j=0;j<120;j++){if(Math.hypot(me(d).x-point.x,me(d).y-point.y)<25)return d;await wait(100);d=await sync()}throw Error('movement failed '+JSON.stringify(point))}
try{
 await boot();const h=await sync({create:{name:'Cora Imortal',job:2,race:0,gender:1,skin:0,hair:1,color:2}},null);token=h.token;visitor=(await sync({create:{name:'Vigia Imortal',job:2,race:0,gender:0,skin:0,hair:1,color:2}},null)).token
 assert.equal((await fetch(base+'/immortals.js')).status,200);assert.equal((await fetch(base+'/immortals-ui.js')).status,200);assert.equal((await fetch(base+'/immortals.mjs')).status,404)
 await start('kael');await trial('kael');await claim('kael');console.log('Kael real trial and private visibility OK')
 await start('nyx');let d=await at({room:0,x:-60,y:20})
 for(let i=0;i<3;i++){
  const q=d.nodes.filter(a=>!a.room&&a.type<2&&a.atlas==null&&a.isle==null&&a.ready<=d.now).sort((a,b)=>Math.hypot(a.x-me(d).x,a.y-me(d).y)-Math.hypot(b.x-me(d).x,b.y-me(d).y))[0];assert(q);d=await sync({x:q.x,y:q.y,auto:q.id});for(let j=0;j<140&&quest(d,'nyx').count<=i;j++){await wait(100);d=await sync()}assert.equal(quest(d,'nyx').count,i+1)
 }
 d=await claim('nyx');const g=me(d).gold;d=await act('Recipe','nyx');assert(d.immortals.recipe,d.note);assert.equal(me(d).gold,g-30);d=await act('Recipe','nyx');assert.equal(me(d).gold,g-30);console.log('Nyx real gathering and recipe purchase, no replay OK')
 await start('aelwyn');d=await act('Answer','aelwyn','ouro');assert.equal(quest(d,'aelwyn').step,1);await act('Answer','aelwyn','juramento');await claim('aelwyn')
 await start('tharok');d=await at({room:0,x:-75,y:20})
 for(let i=0;i<3;i++){
  const p=me(d),m=d.mobs.filter(m=>m.h>0&&m.tier>0&&!m.name&&!m.elite&&!m.scripted&&!m.design&&!m.room&&!m.ward&&!m.caravan&&!m.livingWorld&&!m.pack&&m.event==null&&m.x<120&&m.x> -600&&m.y> -300&&m.y<400).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];assert(m);d=await moveTo(d,m);
  for(let j=0;j<22&&quest(d,'tharok').count<=i;j++){d=await sync({focus:m.id,k:0});await wait(550)}assert.equal(quest(d,'tharok').count,i+1)
 }
 await at('tharok');await trial('tharok');await claim('tharok');console.log('Tharok real hunt + private colossus OK')
 await start('seraphine');await act('Answer','seraphine','povo');await claim('seraphine')
 await start('durgan');d=await sync({recipe:0});assert.equal(quest(d,'durgan').count,1,d.note);d=await sync({recipe:0});assert.equal(quest(d,'durgan').count,2,d.note);d=await claim('durgan');assert(d.immortals.aura);console.log('Durgan real recipes and visual unlock OK')
 await start('morrigan');await act('Answer','morrigan','libertar');await claim('morrigan');await start('ilyon');await act('Answer','ilyon','pacto');await claim('ilyon')
 d=await start('vaelkor');assert.equal(d.immortals.testimonies,8);await trial('vaelkor');d=await claim('vaelkor');assert(d.immortals.complete);assert.equal(d.immortals.title,'Guardião do Povo');const gold=me(d).gold
 await stop();await boot();d=await act('Claim','vaelkor');assert(d.immortals.complete);assert.equal(me(d).gold,gold);assert.equal((await sync({},visitor)).immortals.testimonies,0)
 console.log('Full HTTP campaign: 9 NPCs, 3 private bosses, real gathering/craft/kills, choices, two accounts, restart and unique reward OK')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
