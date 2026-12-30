import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
const wait=ms=>new Promise(r=>setTimeout(r,ms)),dir=mkdtempSync('/tmp/nhal-veth-'),DB=dir+'/hero.sqlite'
let server,base,token,visitor
async function boot(){const sock=createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;await new Promise(r=>sock.close(r));base='http://127.0.0.1:'+port;server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB,ADMIN_FILE:dir+'/key',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(100)}throw Error('boot failed')}
async function stop(){if(!server)return;const end=once(server,'exit');server.kill();await end;server=null}
const sync=async(fields={},who=token)=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token:who,...fields})});assert.equal(r.status,200);return r.json()}
const me=d=>d.players.find(p=>p.id===d.id),act=(op,fields={})=>sync({action:{op,...fields}})
function seed(pos){const db=new DatabaseSync(DB),p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(token).data);Object.assign(p,{room:pos.room??90,x:pos.x,y:pos.y,gx:pos.x,gy:pos.y,auto:null,target:null,level:pos.level??100,hp:1000,mount:-1,down:0});db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),token);db.close()}
const at=async(pos)=>{await stop();seed(pos);await boot();return sync()}
try{
 await boot();const create=name=>sync({create:{name,job:2,race:0,gender:0,skin:0,hair:1,color:2}},null);token=(await create('Nhar Explorador')).token;visitor=(await create('Nhar Vigia')).token
 await at({room:30,x:102,y:763,level:24});let d=await act('passage',{r:6});assert.equal(me(d).room,30);assert.match(d.note,/nível 25/)
 await at({room:30,x:102,y:763,level:25});d=await act('passage',{r:6});assert.equal(me(d).room,90);assert.equal(d.isle.dialect.heard.length,0)
 d=await act('isleTalk',{id:'abyss-librarian'});assert.equal(d.isle.dialect.heard.length,0)
 for(const [id,x,y] of [['abyss-guardian',-60,30],['abyss-chorus',490,-70],['abyss-librarian',525,427],['abyss-oracle',55,435],['abyss-keeper',75,-32]]){await at({x,y});d=await act('isleTalk',{id});assert.match(d.note,/signo/);assert.ok(d.isle.dialect.heard.length)}
 assert.equal(d.isle.dialect.heard.length,5);const gold=me(d).gold;d=await act('isleDecode',{i:0});assert(d.isle.dialect.solved,d.note);assert.equal(me(d).gold,gold+350);d=await act('isleDecode',{i:0});assert.equal(me(d).gold,gold+350)
 d=await at({x:0,y:-125});assert(d.isle.dialect.solved);assert.equal(me(d).gold,gold+350);assert(!me(await sync({},visitor)).abyssTitle);d=await act('passage',{r:6});assert.equal(me(d).room,30);assert.equal(me(d).gold,gold+350)
 assert.equal((await fetch(base+'/abyss.js')).status,200);assert.equal((await fetch(base+'/abyss-draw.js')).status,200)
 console.log('Nhal’Veth HTTP real: nível, portal, 5 signos, posição, recompensa única, outros heróis, reinício e retorno OK')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
