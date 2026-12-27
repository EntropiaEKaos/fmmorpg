import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'
const dir=mkdtempSync(tmpdir()+'/valdora-fortaleza-'),DB=dir+'/realm.sqlite',probe=createServer()
probe.listen(0,'127.0.0.1');await once(probe,'listening')
const PORT=probe.address().port;await new Promise(resolve=>probe.close(resolve))
const base='http://127.0.0.1:'+PORT
let child,output=''
const env={...process.env,DB,PORT,ACCOUNTS_ONLY:'0',ADMIN_FILE:dir+'/admin-key',DATABASE_URL:''};delete env.PGHOST
async function boot(){child=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','pipe','pipe']});for(const s of [child.stdout,child.stderr])s.on('data',v=>output+=v);for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}if(child.exitCode!==null)break;await wait(60)}throw Error(output)}
async function down(){if(child.exitCode!==null)return;const end=once(child,'exit');child.kill('SIGTERM');await end}
async function sync(h,fields={}){const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify({token:h?.token,...fields})});assert.equal(r.status,200,output);return r.json()}
const create=name=>sync(null,{create:{name,job:2,race:0,gender:0,skin:0,hair:0,color:1}})
const act=(h,op,fields={})=>sync(h,{action:{op,...fields}})
const me=h=>h.players.find(p=>p.id===h.id)
try{
 await boot();const a=await create('FortalezaA'),b=await create('FortalezaB'),c=await create('FortalezaC');await down()
 const db=new DatabaseSync(DB)
 for(const h of [a,b,c])for(const [k,v] of Object.entries({room:70,x:-155,y:-1016,gx:-155,gy:-1016,level:12,hp:300,gold:500}))db.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?) WHERE token=?").run(v,h.token)
 db.close();await boot()
 const team=[a,b];let views=[]
 async function beat(actions=[{},{}]){views=await Promise.all(team.map((h,i)=>sync(h,actions[i])));await wait(90);return views[0].isle.run}
 async function until(goal,actions,seconds=30){for(let i=0;i<seconds*10;i++){const r=await beat(actions);if(goal(r,views))return r}throw Error('Tempo esgotado: '+JSON.stringify(views.map(h=>({me:me(h),run:h.isle.run,note:h.note}))).slice(0,2400))}
 await beat()
 assert.match((await act(a,'expStart',{id:'fortaleza'})).note,/heróis reais/)
 assert.match((await act(a,'muralPost',{id:'fortaleza',i:0,first:true})).note,/publicado/)
 const post=await sync(a);assert(post.adventure.mural.activities.some(q=>q.id==='fortaleza'&&q.available))
 assert.match((await act(b,'muralApply',{id:post.adventure.mural.posts[0].id,i:0})).note,/Pedido enviado/)
 await act(a,'muralInvite',{id:b.id});assert.match((await act(b,'accept')).note,/entrou/)
 assert.match((await act(b,'expStart',{id:'fortaleza'})).note,/líder/)
 assert.equal((await act(a,'expStart',{id:'fortaleza'})).isle.run.hall,4)
 assert.equal((await sync(c)).isle.run,null)
 // The real movement interface follows the northern corridor, not through its solid middle.
 await until((r,h)=>h.every(q=>Math.abs(me(q).x+150)<8&&Math.abs(me(q).y+80)<8),[{x:-150,y:-80},{x:-150,y:-80}])
 await until(r=>r?.stage===1,[{x:154,y:-80},{x:154,y:-80}])
 await until((r,h)=>r?.props[0].on,[{x:-157,y:0},{x:-120,y:0}])
 await until(r=>r?.boss?.label==='Carrasco de Ferro',[{x:-157,y:0},{x:172,y:0}])
 await until(r=>r?.stage===2,[{x:-37,y:-45,k:0},{x:-37,y:45,k:0}],60)
 const result=await until(r=>r?.won,[{x:-37,y:-45,k:0},{x:-37,y:45,k:0}],60)
 assert.equal(result.prize.gold,230);assert.equal(result.prize.xp,660);assert(result.prize.piece)
 for(const h of views){assert.equal(me(h).gold,730);assert.deepEqual(h.isle.done.fortalezaRoutes,['ferro']);assert.equal(h.isle.run.prize.tint,'Ferro dos Condenados')}
 await down();await boot()
 const restored=await sync(a);assert.equal(me(restored).room,70);assert.equal(me(restored).x,-155);assert.equal(restored.isle.run,null);assert.equal(me(restored).gold,730);assert.deepEqual(restored.isle.done.fortalezaRoutes,['ferro'])
 assert.equal((await fetch(base+'/fortaleza-ui.js')).status,200);assert.equal((await fetch(base+'/fortaleza-boss.mjs')).status,404)
 console.log('Fortaleza HTTP: dupla nível 12, Mural, entrada, caminhada real, mecanismo, dois combates e prêmio persistido após reinício OK.')
}finally{if(child&&child.exitCode===null)await down();rmSync(dir,{recursive:true,force:true})}
