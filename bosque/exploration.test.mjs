// Expedições: mapa secreto, progressão legítima e persistência de recompensas.
// Reusa os enigmas sem misturar as seis descobertas antigas com as novas.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'node:net'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','realmlife','riddles','wardrobe'])await import('./'+f+'.js')
const {riddles}=await import('./riddles.mjs')
const make=(o={})=>({id:'player',name:'Explorador',level:42,x:0,y:0,room:0,gold:0,xp:0,mount:-1,...o})
const setup=seed=>{let saves=0;const data={riddles:{seed}},r=riddles({data,players:new Map(),messages:[],earn:(p,n)=>p.xp+=n,save(){saves++},persist(){}});return {r,count:()=>saves}}
const go=(p,o)=>Object.assign(p,{x:o.x,y:o.y})
const click=(r,p,o,item)=>{go(p,o);return r.touch(p,o.id,1,item)}
for(let i=1;i<=120;i++){
 const {r}=setup(i*7919),sites=r.secret.expeditions;assert.equal(sites.length,3)
 const {r:dup}=setup(i*7919);assert.deepEqual(sites,dup.secret.expeditions)
 const points=sites.flatMap(c=>[c.entrance,...c.stones,c.cache])
 assert.equal(new Set(points.map(o=>o.id)).size,15)
 for(const c of sites){const start=rules.landSpawns(c.z)[0];for(const o of [c.entrance,...c.stones,c.cache]){assert.equal(rules.province(o.x,o.y),c.z);assert(!rules.peakAt(o.x,o.y,30));if(start)assert(Math.hypot(o.x-start[0],o.y-start[1])>210);assert(r.secret.things.every(q=>Math.hypot(o.x-q.x,o.y-q.y)>95))}}
}
{
 const {r,count}=setup(7919),p=make(),[a,b,c]=r.secret.expeditions
 assert.equal(r.book(p,1).expeditions.filter(q=>q.started).length,0)
 assert(!r.view(p,1).some(q=>q.id.startsWith('exp-')))
 assert.match(r.touch(p,a.entrance.id,1),/Aproxime/)
 go(p,a.entrance);p.level=7;assert.match(r.touch(p,a.entrance.id,1),/nível 8/)
 p.level=42;p.room=1;assert.match(r.touch(p,a.entrance.id,1),/Aproxime/)
 p.room=0;p.aloft={};assert.match(r.touch(p,a.entrance.id,1),/Aproxime/)
 delete p.aloft;p.mount=rules.mounts[0];assert.match(r.touch(p,a.entrance.id,1),/a pé/);p.mount=-1
 p.down=true;assert.match(r.touch(p,a.entrance.id,1),/Aproxime/);delete p.down
 assert.match(click(r,p,a.stones[a.order[0]]),/arco/)
 assert.match(click(r,p,a.cache),/arco/);assert.equal(p.gold,0)
 assert.match(click(r,p,a.entrance),/descoberta/)
 assert(!r.view(p,1).some(o=>o.id===a.cache.id));assert.equal(p.gold,0)
 assert.match(click(r,p,a.stones[a.order[1]]),/falhou/);assert.equal(p.exploration.amber.step,0)
 assert.match(click(r,p,a.stones[a.order[0]]),/Eco aceso/);assert.match(click(r,p,a.stones[a.order[0]]),/registrado/);assert.equal(p.exploration.amber.step,1)
 assert.match(click(r,p,a.stones[a.order[2]]),/falhou/);assert.equal(p.exploration.amber.step,0)
 a.order.forEach(i=>click(r,p,a.stones[i]));assert(p.exploration.amber.solved);assert(r.view(p,1).some(o=>o.id===a.cache.id))
 assert.match(click(r,p,a.cache),/\+180 ouro/);assert.equal(p.gold,180);assert.equal(p.xp,520)
 assert.match(click(r,p,a.cache),/já recuperado/);assert.equal(p.gold,180)
 assert(!rules.riddles.done(p).length)
 const w=rules.wardrobe.tints.findIndex(o=>o.need==='exploracao');assert(rules.wardrobe.open(p,w));assert(!rules.wardrobe.open(p,w+1))
 assert.match(click(r,p,b.entrance,b.syllables.join('')),/descoberta/)
 assert(!r.book(p,1).expeditions[1].options);assert.match(click(r,p,b.entrance,b.syllables.join('')),/Leia os três/)
 for(const i of [2,0,1]){assert.match(click(r,p,b.stones[i]),new RegExp(b.syllables[i]));click(r,p,b.stones[i])}
 const k=r.book(p,1).expeditions[1];assert.deepEqual(k.fragments,b.syllables);assert.equal(k.options.length,3)
 assert.match(click(r,p,b.entrance,k.options.find(o=>o!==b.syllables.join(''))),/não reconhece/)
 assert(!p.exploration.atlas.solved);assert.match(click(r,p,b.entrance,b.syllables.join('')),/Palavra aceita/)
 assert.match(click(r,p,b.cache),/\+300 ouro/);assert.equal(p.gold,480)
 go(p,c.entrance);assert(!r.view(p,1).some(o=>o.id===c.stones[0].id));assert.match(click(r,p,c.entrance),/próxima marca/)
 assert(r.view(p,1).some(o=>o.id===c.stones[0].id));assert(!r.view(p,1).some(o=>o.id===c.stones[1].id))
 assert.match(click(r,p,c.stones[2]),/ainda não/);assert.equal(p.exploration.crown.step,0)
 c.stones.forEach(o=>click(r,p,o));assert.match(click(r,p,c.cache),/\+440 ouro/);assert.equal(p.gold,920);assert.equal(p.xp,2700);assert(rules.wardrobe.open(p,w+1))
 const after=JSON.parse(JSON.stringify(p)),restart=setup(7919).r;restart.prepare(after);for(const q of restart.secret.expeditions)assert.match(click(restart,after,q.cache),/já recuperado/)
 assert.equal(after.gold,920);assert(count()>14)
 const other=make();go(other,a.cache);assert(!r.view(other,1).some(o=>o.id===a.cache.id));assert.match(r.touch(other,a.cache.id,1),/arco/)
 const journal=r.book(other,1).expeditions;assert(journal.every(q=>!q.clue&&!q.options&&!q.fragments&&!Object.hasOwn(q,'x')))
 assert.equal(r.book(p,1).list.length,6)
}
{
 const {r}=setup(7919),p=make({exploration:{evil:{started:true},atlas:{started:true,seen:[0,'1',1,1,99],solved:true},crown:{started:true,step:999,seen:[],solved:false}}});r.prepare(p)
 assert(!p.exploration.evil);assert.deepEqual(p.exploration.atlas.seen,[0,1]);assert(!p.exploration.atlas.solved);assert(p.exploration.crown.step===3)
}
// HTTP real em porta livre: o banco fixa apenas a posição inicial e nível
// de um herói de teste. Os passos restantes usam movimento real do servidor.
const wait=ms=>new Promise(r=>setTimeout(r,ms)),net=createServer();await new Promise(r=>net.listen(0,'127.0.0.1',r));const PORT=net.address().port;await new Promise(r=>net.close(r))
const dir=mkdtempSync(join(tmpdir(),'expedicoes-')),DB=join(dir,'val.sqlite'),url='http://127.0.0.1:'+PORT;let child
const boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<120;i++){try{if((await fetch(url+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor de expedições não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end}
const req=async body=>{const r=await fetch(url+'/sync',{method:'POST',body:JSON.stringify(body)});assert.equal(r.status,200);return r.json()}
const dbCall=(fn)=>{const db=new DatabaseSync(DB);try{return fn(db)}finally{db.close()}}
try{
 await boot();const first=await req({create:{name:'Relicaria',job:0,race:0,skin:0,hair:0,color:0,gender:1}}),{token}=first;assert(token)
 await down();const seed=dbCall(db=>JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data).riddles.seed)
 const site=setup(seed).r.secret.expeditions[0]
 dbCall(db=>db.prepare("UPDATE heroes SET data=json_set(data,'$.x',?,'$.y',?,'$.gx',?,'$.gy',?,'$.room',0,'$.level',40,'$.hp',1300,'$.guard',9e15,'$.mount',-1,'$.primer',json_object('step',99)) WHERE token=?").run(site.entrance.x,site.entrance.y,site.entrance.x,site.entrance.y,token))
 await boot();assert.equal((await fetch(url+'/exploration.mjs')).status,404)
 let r=await req({token});assert(r.odd.some(o=>o.id===site.entrance.id));assert(!r.odd.some(o=>o.id===site.cache.id));assert(!r.enigmas.expeditions[0].clue)
 const me=q=>q.players.find(v=>v.id===q.id)
 const gold=me(r).gold
 async function move(o){for(let i=0;i<200;i++){const a=await req({token,x:o.x,y:o.y});if(Math.hypot(me(a).x-o.x,me(a).y-o.y)<=28)return;await wait(110)}throw Error('Não alcançou '+o.id)}
 const interact=async(o,item)=>req({token,action:{op:'riddle',id:o.id,item}})
 assert.match((await interact(site.cache)).note,/Aproxime|arco|selado/)
 assert.match((await interact(site.entrance)).note,/descoberta/)
 for(const i of site.order){await move(site.stones[i]);r=await interact(site.stones[i]);assert.match(r.note,/Eco aceso|3\/3 vestígios/)}
 assert(r.odd.some(o=>o.id===site.cache.id))
 await move(site.cache);r=await interact(site.cache);assert.match(r.note,/Relicário recuperado/);assert.equal(me(r).gold,gold+180)
 assert.match((await interact(site.cache)).note,/já recuperado/)
 await down();await boot();r=await req({token});assert(r.enigmas.expeditions[0].claimed);assert.equal(me(r).gold,gold+180);assert.match((await interact(site.cache)).note,/já recuperado/)
}finally{if(child&&child.exitCode===null){child.kill();await wait(250)}rmSync(dir,{recursive:true,force:true})}
console.log('Expedições: 120 sementes, três sítios, ordem/fragmentos/trilha, alcance, segurança, recompensas e reinício HTTP OK')
