// Infinite hero levels, shared XP curve and longer world-mob respawn (real server).
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import './rules.js'
import {encounters} from './encounters.mjs'
const P=rules.progression,R=rules.respawn
assert.equal(P.need(1),100);assert.equal(P.need(10),1000);assert.equal(P.need(60),11000)
assert.equal(P.need(61),11305);assert.equal(P.need(100),31000);assert.equal(P.need(200),151000)
for(const level of [60,100,160,1000,10000]){const p={level,xp:P.need(level)-1};assert.equal(P.gain(p,1),1);assert.equal(p.level,level+1);assert.equal(p.xp,0);assert(P.need(p.level)>P.need(level))}
const p={level:59,xp:0};assert.equal(P.gain(p,P.need(59)+P.need(60)+7),2);assert.deepEqual(p,{level:61,xp:7});assert.equal(P.rank(161),10);assert.equal(P.rank(1000),94)
assert.equal(R.base({}),30000);assert.equal(R.base({elite:true}),60000)
assert.equal(R.region({}),60000);assert.equal(R.region({elite:true}),120000);assert.equal(R.region({room:11}),180000)
assert.equal(R.sea,75000);assert.equal(R.colossus,300000)
assert.equal(R.boss({}),240);assert.equal(R.boss({room:1}),120)
const C=rules.challenge,easy={level:4,x:0,room:0,xp:25},hard={level:20,x:0,room:0,xp:10}
assert.equal(C.damage(easy,10),10);assert.equal(C.damage(hard,10),12);assert.equal(C.mana(hard),3);assert.equal(C.life(hard),2)
assert.equal(C.lose(easy),0);assert.equal(C.lose({...hard,x:450}),0)
const lost=C.lose(hard);assert.equal(lost,110);assert.equal(hard.level,19);assert.equal(hard.xp,P.need(19)-100)
assert.equal(C.lose({level:10,x:0,room:0,xp:0}),0)
const target={level:20,x:0,y:0,room:0,xp:10,talents:[18,1,0],hp:5}
let saves=0;const battle=encounters({players:new Map(),mobs:[],stop(){},onDown(){saves++}})
battle.down(target,1000);assert.equal(target.deathLoss.xp,110);assert.equal(target.level,19);assert.equal(rules.points(target),0);assert.equal(saves,1)
battle.down(target,1001);assert.equal(saves,1)
const duel={level:20,x:0,y:0,room:0,xp:10,hp:5}
battle.down(duel,1000,true);assert.equal(duel.level,20);assert.equal(duel.xp,10);assert.equal(duel.deathLoss,null)


const dir=mkdtempSync(join(tmpdir(),'valdora-level-')),DB=join(dir,'level.sqlite'),PORT=3989,url='http://127.0.0.1:'+PORT
const wait=ms=>new Promise(r=>setTimeout(r,ms));let child
async function start(){child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,DB,PORT,DATABASE_URL:'',PGHOST:'',ACCOUNTS_ONLY:'0'},stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(url+'/version')).ok)return}catch{}await wait(100)}throw Error('server not ready')}
async function stop(){if(child.exitCode!==null)return;const done=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await done}
async function post(body){const res=await fetch(url+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(res.status,200);return res.json()}
try{
 await start();let r=await post({create:{name:'Legado QA',job:0,race:0,skin:0,hair:0,color:0}});const token=r.token,id=r.id;await stop()
 const d=new DatabaseSync(DB);const hero=JSON.parse(d.prepare('SELECT data FROM heroes WHERE token=?').get(token).data);Object.assign(hero,{level:160,xp:P.need(160)-1,x:90,y:36,gx:90,gy:36,hp:1e5,guard:9e15});d.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(hero),token);d.close()
 await start();r=await post({token});const initial=r.mobs.find(m=>m.id==='m0');assert(initial.h>0);r=await post({token,focus:'m0',k:0});const m=r.mobs.find(a=>a.id==='m0'),h=r.players.find(a=>a.id===id);assert(m.h<=0);assert.equal(h.level,161,'o nível 160 não deve limitar o herói');assert(m.respawn-r.now>29000&&m.respawn-r.now<=R.ordinary)
 // A reposição antiga de 8,5 segundos já teria ocorrido. A nova precisa continuar esperando.
 for(let i=0;i<10;i++){await wait(1000);r=await post({token})}
 assert(r.mobs.find(a=>a.id==='m0').h<=0,'respawn voltou cedo')
 await stop();await start();r=await post({token});assert.equal(r.players.find(a=>a.id===id).level,161)
 console.log('Progressão: curva sem teto, nível 161 real persistido, respawn não retorna em 10 s.')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
