import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import './rules.js'
import './legendary-hunts.js'
const dir=mkdtempSync('/tmp/rare-hunt-http-'),DB=dir+'/test.sqlite',wait=ms=>new Promise(r=>setTimeout(r,ms)),L=rules.legendHunts
const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const port=listener.address().port;await new Promise(r=>listener.close(r))
const url='http://127.0.0.1:'+port
let child
async function boot(){
 child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB,VALDORA_DURABLE_LOCAL:'1',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'ignore'})
 for(let i=0;i<100;i++){try{if((await fetch(url+'/ready')).ok)return}catch{}await wait(100)}
 throw Error('server unavailable')
}
async function stop(){if(child&&child.exitCode===null){const done=once(child,'exit');child.kill('SIGKILL');await done}child=null}
async function sync(token,fields={}){const r=await fetch(url+'/sync',{method:'POST',body:JSON.stringify({token,...fields})});assert.equal(r.status,200);const d=await r.json();return d}
const me=d=>d.players.find(p=>p.id===d.id)
async function walk(token,a){let d=await sync(token,{x:a.x,y:a.y});for(let i=0;i<100;i++){if(Math.hypot(me(d).x-a.x,me(d).y-a.y)<15)return d;await wait(150);d=await sync(token)}throw Error('walk timed out at '+JSON.stringify([me(d).x,me(d).y,a]))}
try{
 await boot()
 const a=await sync(null,{create:{name:'Rastreadora',job:2,race:0,gender:1,skin:0,hair:1,color:2}})
 const b=await sync(null,{create:{name:'Visitante',job:2,race:0,gender:0,skin:0,hair:1,color:2}})
 const q=L.offer(a.now),token=a.token
 await stop()
 const db=new DatabaseSync(DB)
 for(const h of [a,b]){
  const p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(h.token).data)
  const pos=h===a?L.npc:q.lair
  Object.assign(p,{level:200,room:0,hp:850,gold:0,xp:0,x:pos.x,y:pos.y,gx:pos.x,gy:pos.y})
  db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),h.token)
 }
 db.close()
 await boot();let d=await sync(token)
 assert.equal(d.rareHunts.id,q.id)
 d=await sync(token,{action:{op:'rareHuntTrace',id:q.id},rareHunt:{step:3,done:true,trophies:L.hunts.map(q=>q.id)}})
 assert.equal(d.rareHunts.step,0);assert.equal(d.rareHunts.done,false)
 d=await sync(token,{action:{op:'rareHuntAccept'}});assert.equal(d.rareHunts.step,1,d.note)
 d=await sync(token,{action:{op:'rareHuntTrace',id:q.id}});assert.equal(d.rareHunts.step,1)
 d=await walk(token,q.traces[0]);d=await sync(token,{action:{op:'rareHuntTrace',id:q.id}});assert.equal(d.rareHunts.step,2,d.note)
 d=await walk(token,q.traces[1]);d=await sync(token,{action:{op:'rareHuntTrace',id:q.id}});assert(d.rareHunts.boss,d.note);assert.equal(d.rareHunts.step,3)
 const monster=d.mobs.find(x=>x.rareHunt);assert(monster)
 let spy=await sync(b.token,{focus:monster.id,k:0})
 assert(!spy.mobs.some(x=>x.rareHunt));assert.equal(me(spy).target===monster.id,false)
 const gold=me(d).gold,xp=me(d).xp,kills=me(d).kills,hits=me(d).hits
 for(let i=0;i<20&&!d.rareHunts.done;i++){await wait(700);d=await sync(token,{focus:monster.id,k:0})}
 assert(d.rareHunts.done,d.note)
 assert.equal(me(d).gold,gold+q.reward[0]);assert.equal(me(d).xp,xp+q.reward[1]);assert.equal(me(d).kills,kills);assert(me(d).hits>hits)
 assert(!d.mobs.some(x=>x.rareHunt));assert(d.rareHunts.trophies.includes(q.id))
 await stop();await boot();d=await sync(token,{action:{op:'rareHuntTrace',id:q.id}})
 assert(d.rareHunts.done);assert.equal(me(d).gold,gold+q.reward[0]);assert.equal(me(d).xp,xp+q.reward[1]);assert(d.rareHunts.trophies.includes(q.id))
 console.log('HTTP Caçadas lendárias: rastros caminhados, dono exclusivo, combate autêntico, sem loot geral e prêmio persistido após SIGKILL, replay bloqueado OK')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
