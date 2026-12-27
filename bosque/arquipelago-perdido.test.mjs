// Nova rota sul: geometria, salvamento, ar, persistência real e erros.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles'])await import('./'+f+'.js')
const {islesWorld,isIsle}=await import('./isles.mjs')
const S=rules.isles,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),sleep=ms=>new Promise(r=>setTimeout(r,ms)),T=Date.now()
const stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null}
const make=(id,o={})=>({id,name:id,room:30,x:0,y:0,gold:500,level:21,job:0,race:0,xp:0,hp:200,mp:100,bag:Array(22).fill(0),pack:[],worn:[],talents:[0,0,0],practice:Array(9).fill(0),book:{},last:T,...o})
const a=make('a'),b=make('b'),players=new Map([[a.id,a],[b.id,b]]),mobs=[],nodes=[]
let saves=0
const world=islesWorld({players,mobs,nodes,messages:[],stop,save(){saves++},earn(p,n){p.xp+=n},expeditions:{view(){},tick(){},open(){}}})
const go=(p,op,i,t=T)=>world.action(p,{op,i},t)
for(const op of ['isleWreck','isleDive','isleSalvage','isleSurface'])assert(isIsle(op))
assert.equal(S.islands.length,15);assert.deepEqual(S.ferries.slice(-3).map(f=>[f.a,f.b]),[[6,12],[12,13],[13,14]])
for(const q of S.salvage){
 const z=S.islands[q.isle]
 assert(S.open(q.x,q.y)&&S.open(q.cache.x,q.cache.y))
 for(let i=0;i<=10;i++)assert(S.open(q.x+(q.cache.x-q.x)*i/10,q.y+(q.cache.y-q.y)*i/10))
 assert(dist(q,q.cache)>42&&dist(q,q.cache)<100)
 assert.equal(world.herd.filter(m=>m.isle===z.i).length,4)
}
for(const f of S.ferries.slice(-3)){
 Object.assign(a,{x:f.from[0],y:f.from[1]});assert.match(go(a,'row',f.i),/Remando/)
 world.step(a,T+30000);assert.deepEqual([a.x,a.y],f.to);go(a,'row',f.i,T+31000);world.step(a,T+60000);assert.deepEqual([a.x,a.y],f.from)
}
for(const q of S.salvage){
 Object.assign(a,{room:30,x:q.x,y:q.y,level:q.level-1})
 assert.match(go(a,'isleWreck',q.i),/nível/)
 a.level=q.level
 assert.match(go(a,'isleDive',q.i),/Examine/)
 assert.match(go(a,'isleWreck',q.i),/examinados/)
 assert.match(go(a,'isleSalvage',q.i),/Mergulhe/)
 assert.match(go(a,'isleDive',q.i),/iniciado/)
 assert.match(go(a,'isleDive',q.i),/já está/)
 assert.match(go(a,'isleSalvage',q.i),/aproxime/)
 Object.assign(a,q.cache)
 assert.match(go(a,'isleSalvage',q.i,T+25000),/ar acabe/)
 Object.assign(a,{x:q.x,y:q.y,at:T-1000});assert.match(go(a,'isleDive',q.i),/combate/)
 a.at=T-10000;a.mount=0;assert.match(go(a,'isleDive',q.i),/Desmonte/)
 a.mount=-1;assert.match(go(a,'isleDive',q.i),/iniciado/)
 a.flash=T+1000;Object.assign(a,q.cache);assert.match(go(a,'isleSalvage',q.i,T+2000),/Mergulhe/)
 Object.assign(a,{x:q.x,y:q.y});a.flash=T-10000;assert.match(go(a,'isleDive',q.i),/iniciado/)
 Object.assign(a,q.cache);Object.assign(b,q.cache)
 assert.match(go(b,'isleSalvage',q.i),/Mergulhe/)
 const before=[a.gold,a.xp]
 assert.match(go(a,'isleSalvage',q.i,T+1500),/recuperado/)
 assert.deepEqual([a.gold,a.xp],[before[0]+q.gold,before[1]+q.xp])
 assert.match(go(a,'isleSalvage',q.i,T+1500),/já recuperada/)
 assert.equal(world.view(a,T+1500).salvage.active,null)
}
assert.deepEqual(a.lostSalvage,{seen:[0,1,2],found:[0,1,2]});assert.equal(a.gold,1190);assert.equal(a.xp,1640);assert.equal(saves,12)
const q=S.salvage[0];Object.assign(b,{x:q.x,y:q.y});go(b,'isleWreck',q.i);go(b,'isleDive',q.i)
assert.equal(world.view(JSON.parse(JSON.stringify(b)),T).salvage.active,null)
Object.assign(b,{x:q.x+200,y:q.y});world.step(b,T+100);assert.equal(world.view(b,T+100).salvage.active,null)
for(const i of [-1,3,null,'0',{},'constructor'])assert.match(go(b,'isleWreck',i),/nível/)
console.log('Arquipélago Perdido: três ilhas, seis monstros, três botes, três relíquias; geometria, oxigênio, combate, distância, isolamento OK')
const dir=mkdtempSync(join(tmpdir(),'arquipelago-')),DB=join(dir,'test.sqlite'),PORT=3311,url='http://127.0.0.1:'+PORT
let child
async function boot(){child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:'',ACCOUNTS_ONLY:'0'},stdio:['ignore','ignore','inherit']});for(let i=0;i<160;i++){try{if((await fetch(url+'/ready')).ok)return}catch{}await sleep(100)}throw Error('servidor não abriu')}
async function down(){if(!child||child.exitCode!==null)return;const ex=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await ex}
const post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
const edit=o=>{const db=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))db.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);db.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'MarujaSal',job:2,race:0,skin:0,hair:0,color:0,gender:1}});await down()
 const ferry=S.ferries[8],q=S.salvage[0]
 edit({room:30,x:ferry.from[0],y:ferry.from[1],gx:ferry.from[0],gy:ferry.from[1],level:15,gold:500,hp:1000,mount:-1})
 await boot()
 const sync=extra=>post({token,...extra}),action=(op,i)=>sync({action:{op,i}})
 let r=await action('isleWreck',0);assert.match(r.note,/Aproxime/)
 r=await action('row',8);assert(me(r).rowing)
 for(let i=0;i<60&&me(r).rowing;i++){await sleep(200);r=await sync({})}
 assert(!me(r).rowing);assert(dist(me(r),{x:ferry.to[0],y:ferry.to[1]})<2)
 assert(r.mobs.some(m=>m.label==='Caranguejo-jade'||m.label==='Marulho do recife'))
 async function walk(point){let r=await sync({x:point.x,y:point.y});for(let i=0;i<160&&dist(me(r),point)>12;i++){await sleep(100);r=await sync({})}assert(dist(me(r),point)<14);return r}
 await walk(q)
 r=await action('isleWreck',0);assert.match(r.note,/examinados/)
 r=await action('isleDive',0);assert.match(r.note,/iniciado/)
 assert(r.isle.salvage.active);r=await walk(q.cache);assert(r.isle.salvage.active)
 const gold=me(r).gold
 r=await action('isleSalvage',0);assert.match(r.note,/recuperado/);assert.equal(me(r).gold,gold+150)
 r=await action('isleSalvage',0);assert.equal(me(r).gold,gold+150)
 await down();await boot();r=await sync({});assert.equal(me(r).gold,gold+150);assert.deepEqual(r.isle.salvage.found,[0]);assert(!r.isle.salvage.active)
 assert.equal((await fetch(url+'/isles.mjs')).status,404)
 console.log('HTTP real: nível 15 · travessia, caminhada, salvamento +150 ouro, anti-replay e reinício OK')
}finally{await down();rmSync(dir,{recursive:true,force:true})}
