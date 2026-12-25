// Seven race IDs, flat bonuses, restricted combinations and persistence.
import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
const dir=mkdtempSync(join(tmpdir(),'valdora-races-')),port=3990,base='http://127.0.0.1:'+port
let child
async function boot(){child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB:join(dir,'test.sqlite'),ACCOUNTS_ONLY:'0',VALDORA_DURABLE_LOCAL:'1',DATABASE_URL:'',PGHOST:''},stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não iniciou')}
async function stop(){if(child&&child.exitCode===null){const exit=once(child,'exit');child.kill('SIGKILL');await exit}}
async function sync(body){const res=await fetch(base+'/sync',{method:'POST',body:JSON.stringify(body)});assert.equal(res.status,200);return res.json()}
const hero=r=>r.players.find(h=>h.id===r.id)
const look={skin:0,hair:1,color:0,job:0}
assert.deepEqual(rules.races.map(r=>[r.name,r.hp,r.mp]),[['Humano',15,0],['Elfo',0,20],['Goblin',10,8],['Fantasma',-5,25],['Zumbi',16,-10],['Gnomo',-5,12],['Caminhante do Vácuo',-10,16]])
try{
 await boot()
 const human=await sync({create:{...look,race:0,name:'Legado humano'}})
 const elf=await sync({create:{...look,race:1,name:'Legado elfo'}})
 assert.equal(hero(human).hp-hero(elf).hp,15);assert.equal(hero(elf).mp-hero(human).mp,20)
 for(const race of [-1,7,2.5,'2',null]){const x=await sync({create:{...look,race,name:'Invalido'}});assert(!x.token)}
 const ids=[]
 // Restart between batches to keep the normal per-IP creation rate limit intact.
 for(const race of [2,3,4,5,6]){
  await stop();await boot()
  for(const gender of [0,1]){
  if(gender){await stop();await boot();for(const a of ids.filter(a=>a.race===race))await sync({token:a.token})}
  for(const job of rules.raceJobs(race)){
   const r=await sync({create:{...look,race,gender,job,color:job,name:'QA '+race+' '+gender+' '+job}})
   const h=hero(r);assert(r.token);assert.equal(h.race,race);assert.equal(h.gender,gender);assert.equal(h.job,job)
   if(job===0){assert.equal(h.hp-hero(human).hp,rules.races[race].hp-15);assert.equal(h.mp-hero(human).mp,rules.races[race].mp)}
   ids.push({token:r.token,id:r.id,race,gender,job})
  }
  for(const job of rules.classes.map((_,j)=>j).filter(j=>!rules.raceAllows(race,j))){
   const denied=await sync({create:{...look,race,gender,job,name:'Restrito'}})
   assert(!denied.token);assert.match(denied.note,/não está disponível/)
  }
  }
  // Other players see race as well as gender. Observer belongs to this batch.
  const view=await sync({token:ids.at(-1).token})
  for(const a of ids.filter(a=>a.race===race)){const h=view.players.find(h=>h.id===a.id);assert(h);assert.equal(h.race,a.race);assert.equal(h.gender,a.gender)}
 }
 await stop();await boot()
 for(const a of ids){const r=await sync({token:a.token}),h=hero(r);assert.equal(h.race,a.race);assert.equal(h.gender,a.gender);assert.equal(h.job,a.job);assert.equal(h.id,a.id);const forged=hero(await sync({token:a.token,create:{...look,race:0,job:0,gender:1},race:0,job:0}));assert.equal(forged.race,a.race);assert.equal(forged.job,a.job);assert.equal(forged.gender,a.gender)}
 assert.equal(hero(await sync({token:human.token})).race,0);assert.equal(hero(await sync({token:elf.token})).race,1)
 console.log('Raças: '+ids.length+' combinações goblin/fantasma/zumbi/gnomo/vácuo, bônus fixos, rejeição inválida, visibilidade pública e reinício OK; humano e elfo preservados.')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
