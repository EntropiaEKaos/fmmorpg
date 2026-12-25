// Integrated player-entry test for the class/race expansion.
// Runs against isolated SQLite; no production account or data.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
for (const f of ['rules','awakening','rites','attributes','grimoire','subclasses']) await import('./'+f+'.js')
assert.equal(rules.classes.length,15)
assert.equal(rules.races.length,7)
assert.equal(rules.branches.length,15)
assert.equal(rules.specialties.length,15)
assert.equal(rules.grimoire.length,15)
assert.equal(new Set(rules.grimoire.flat().map(s=>s.id)).size,45)
const choices=[[0,3,5,6,9],[1,2,10,11,12,13],[1,5,6,7,12,14]]
for (let race=0;race<7;race++) for(let job=0;job<15;job++) assert.equal(rules.raceAllows(race,job),race<4||choices[race-4].includes(job),[race,job].join(':'))
const dir=mkdtempSync(join(tmpdir(),'valdora-expansion-')),port=4089,base='http://127.0.0.1:'+port,ids=[]
let child
async function boot(){child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB:join(dir,'test.sqlite'),ACCOUNTS_ONLY:'0',VALDORA_DURABLE_LOCAL:'1',DATABASE_URL:'',PGHOST:''},stdio:'ignore'});for(let i=0;i<120;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não iniciou')}
async function stop(){if(child&&child.exitCode===null){const done=once(child,'exit');child.kill('SIGKILL');await done}}
async function sync(body){const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify(body)});assert.equal(r.status,200);return r.json()}
const hero=d=>d.players.find(h=>h.id===d.id)
async function creation(race,job,gender){const d=await sync({create:{race,job,gender,skin:0,hair:0,color:job,name:'QA '+race+' '+job+' '+gender}})
 const ok=rules.raceAllows(race,job)
 if(!ok){assert(!d.token,'Servidor autorizou combinação proibida: '+[race,job,gender]);assert(d.note);return}
 assert(d.token,d.note);const h=hero(d);assert(h);assert.deepEqual([h.race,h.job,h.gender],[race,job,gender]);assert(Number.isFinite(h.hp)&&Number.isFinite(h.mp)&&h.hp>0&&h.mp>0)
 const buffs=rules.raceCombat(h);for(const k of ['armor','ward','crit'])assert(Number.isFinite(buffs[k]))
 ids.push({token:d.token,id:h.id,race,job,gender})
}
try{
 for(const race of [4,5,6]) for(const gender of [0,1]){await boot();for(let job=0;job<15;job++)await creation(race,job,gender);await stop()}
 for(const gender of [0,1]){await boot();for(let race=0;race<4;race++)for(const job of [13,14])await creation(race,job,gender);await stop()}
 await boot();for(const a of ids){const r=await sync({token:a.token}),h=hero(r);assert.deepEqual([h.id,h.race,h.job,h.gender],[a.id,a.race,a.job,a.gender])}
 console.log('Expansão: 105 pares classe/raça, 106 requisições de criação (incluindo rejeições reais), '+ids.length+' heróis válidos preservados após reinício.')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
