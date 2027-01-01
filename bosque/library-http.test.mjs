import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {placements} from './library-world.mjs'
import './delta.js'
const wait=ms=>new Promise(r=>setTimeout(r,ms)),dir=mkdtempSync('/tmp/eldor-library-'),DB=dir+'/heroes.sqlite'
let server,base,token,visitor
async function boot(){const sock=createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;await new Promise(r=>sock.close(r));base='http://127.0.0.1:'+port;server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB,ADMIN_FILE:dir+'/key',ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(100)}throw Error('boot failed')}
async function stop(){if(!server)return;const end=once(server,'exit');server.kill();await end;server=null}
const sync=async(fields={},who=token)=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token:who,...fields})});assert.equal(r.status,200);return r.json()}
const me=d=>d.players.find(p=>p.id===d.id),act=(op,id,extra={})=>sync({action:{op,id,...extra}})
function seed(id,extra={}){const pos=placements.find(b=>b.id===id),db=new DatabaseSync(DB),p=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(token).data);Object.assign(p,{room:pos.room,x:pos.x,y:pos.y,gx:pos.x,gy:pos.y,auto:null,target:null,level:100,hp:1000,mount:-1,down:0,...extra});db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(p),token);db.close()}
const at=async(id,extra)=>{await stop();seed(id,extra);await boot();return sync()}
const read=async id=>{await at(id);const d=await act('libraryOpen',id);assert(d.libraryRead?.book,d.note);return d.libraryRead.book}
try{
 await boot();const create=name=>sync({create:{name,job:2,race:0,gender:0,skin:0,hair:1,color:2}},null);token=(await create('Leitor de Eldor')).token;visitor=(await create('Outro Leitor')).token
 let d=await act('libraryOpen','aur-1');assert.match(d.note,/Aproxime/);assert.equal(d.library.read.length,0)
 d=await act('libraryRecall','aur-1');assert.match(d.note,/não encontrou/)
 const s=await read('aur-1'),f=await read('for-1'),r=await read('raiz-1');await read('perdida-1');d=await at('selo');assert.equal(d.library.read.length,4);assert(!d.libraryRead)
 d=await act('libraryOpen','selo');assert(d.libraryRead.altar.ready)
 const gold=me(d).gold,answer=[s.pages[1].match(/selo do Sol: (\p{L}+)\./u)[1],f.pages[1].match(/responde por (\p{L}+)\./u)[1],r.pages[1].match(/Raízes: (\p{L}+)\./u)[1]].join(' ')
 d=await act('librarySolve','selo',{answer});assert(d.libraryRead.altar.solved,d.note);assert.equal(me(d).gold,gold+400)
 d=await act('librarySolve','selo',{answer});assert.match(d.note,/já abriu/);assert.equal(me(d).gold,gold+400)
 const v=await sync({},visitor);assert.equal(v.library.read.length,0);assert.equal(v.library.solved,0);assert(!v.libraryRead)
 const pre=await read('abyss-2');assert(pre.pages[1].includes('???'))
 await at('abyss-2',{abyssWords:{heard:['⟐7','∿2','⌁9','⊙4','◇6'],solved:true}})
 d=await act('libraryRecall','abyss-2');assert(!d.libraryRead.book.pages[1].includes('???'))
 const wire=stateDelta.client();d=wire.read(await sync({seen:-1}));d=wire.read(await sync({seen:wire.seen,action:{op:'libraryRecall',id:'aur-1'}}));assert(d.libraryRead.book.pages[1].includes(s.pages[1]));d=wire.read(await sync({seen:wire.seen}));assert(!d.libraryRead)
 assert.equal((await fetch(base+'/library-ui.js')).status,200);assert.equal((await fetch(base+'/library-world.mjs')).status,404)
 console.log('Biblioteca HTTP real: alcance, segredo, diário, tradução, persistência, isolamento, delta e recompensa única OK')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
