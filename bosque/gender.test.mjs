// Cosmetic variants must survive creation, public sync and restart without balance changes.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
const dir=mkdtempSync(join(tmpdir(),'valdora-gender-')),port=3989,base='http://127.0.0.1:'+port
let child
async function boot(){child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB:join(dir,'test.sqlite'),ACCOUNTS_ONLY:'0',VALDORA_DURABLE_LOCAL:'1',DATABASE_URL:'',PGHOST:''},stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não iniciou')}
async function stop(){if(child&&child.exitCode===null){const exit=once(child,'exit');child.kill('SIGKILL');await exit}}
async function sync(body){const res=await fetch(base+'/sync',{method:'POST',body:JSON.stringify(body)});assert.equal(res.status,200);return res.json()}
const hero=r=>r.players.find(h=>h.id===r.id)
const baseLook={race:0,skin:0,hair:1,color:0,job:0}
try{
 await boot()
 const legacy=await sync({create:{...baseLook,name:'Legado'}})
 assert.equal(hero(legacy).gender,0)
 const invalid=await sync({create:{...baseLook,name:'Invalida',gender:2}})
 assert(!invalid.token);assert.match(invalid.note,/Aparência inválida/)
 const girls=[]
 for(let job=0;job<15;job++){
  const r=await sync({create:{...baseLook,name:'Heroina '+job,job,color:job,race:job%2,gender:1}})
  assert(r.token);const self=hero(r);assert.equal(self.gender,1);assert.equal(self.job,job)
  girls.push({token:r.token,id:r.id,job})
 }
 // Verify another client gets each cosmetic value, and legacy remains masculine.
 const view=await sync({token:legacy.token})
 for(const g of girls){const seen=view.players.find(h=>h.id===g.id);assert(seen);assert.equal(seen.gender,1);assert.equal(seen.job,g.job)}
 assert.equal(hero(view).gender,0)
 // Compare same class/race: appearance does not change base health, mana or combat stats.
 const female0=await sync({token:girls[0].token})
 for(const k of ['hp','mp','level','job','race'])assert.equal(hero(female0)[k],hero(view)[k],k)
 await stop();await boot()
 for(const g of girls){const r=await sync({token:g.token});assert.equal(hero(r).gender,1);assert.equal(r.id,g.id);assert.equal(hero(r).job,g.job)}
 assert.equal(hero(await sync({token:legacy.token})).gender,0)
 console.log('Aparência: 15 classes femininas, dois povos, lista pública, rejeição inválida, legado, atributos e persistência OK.')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
