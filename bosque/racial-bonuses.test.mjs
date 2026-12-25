import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {elementalHit} from './elements.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
const hero=(race,job=1)=>({race,job,id:'race'+race,gender:0,level:10,room:0,x:0,y:0,hits:0,attributes:Array(10).fill(0),talents:[0,0,0],bag:Array(22).fill(0),worn:[],pack:[]})
const a=hero(0),e=hero(1),g=hero(2),f=hero(3),z=hero(4,0),n=hero(5),v=hero(6)
assert.deepEqual(rules.raceCombat(a),{armor:3,cast:0,crit:0,ward:0})
assert.deepEqual(rules.raceCombat(e),{armor:0,cast:4,crit:0,ward:0})
assert.deepEqual(rules.raceCombat(g),{armor:0,cast:0,crit:3,ward:0})
assert.deepEqual(rules.raceCombat(f),{armor:0,cast:0,crit:0,ward:3})
assert.deepEqual(rules.raceCombat(z),{armor:3,cast:0,crit:0,ward:0})
assert.deepEqual(rules.raceCombat(n),{armor:0,cast:2,crit:2,ward:0})
assert.deepEqual(rules.raceCombat(v),{armor:0,cast:2,crit:0,ward:4})
assert.equal(rules.raceRest(z),1)
assert.equal(rules.raceRest(n),0)
assert.equal(rules.battleStats(z).armor,3)
assert.equal(rules.battleStats(n).crit,2)
assert.equal(rules.battleStats(v).ward,4)
assert.equal(rules.skill(n,2,0).cast,490)
assert.equal(rules.skill(v,2,0).cast,490)
assert.equal(rules.resisted(100,rules.battleStats(v),1),96)
assert.deepEqual(rules.raceCombat({}),{armor:0,cast:0,crit:0,ward:0})
assert.equal(rules.battleStats(a).armor,3)
assert.equal(rules.battleStats(e).armor,0)
assert.equal(rules.resisted(100,rules.battleStats(a),0),97)
assert.equal(rules.resisted(100,rules.battleStats(a),0,3),100,'perfuração reduz armadura racial')
assert.equal(rules.battleStats(f).ward,3)
assert.equal(rules.resisted(100,rules.battleStats(f),1),97)
assert.equal(rules.resisted(100,rules.battleStats(f),0),100)
assert.equal(rules.battleStats(g).crit,3)
const dummy={tier:1,room:0,id:'dummy'}
assert.equal(elementalHit(g,dummy,0,{},100,1,()=>.029).damage,150)
assert.equal(elementalHit(g,dummy,0,{},100,2,()=>.03).damage,100)
const rival={...hero(1),id:'other',match:'arena',team:2};Object.assign(g,{match:'arena',team:1})
assert.equal(elementalHit(g,rival,0,{},100,3,()=>.029).damage,125)
assert.equal(rules.skill(e,2,0).cast,480)
assert.equal(rules.skill(e,4,0).cast,0)
assert.equal(rules.skill(e,2,0).cd,rules.skill(a,2,0).cd)
assert.equal(rules.rites(e)[0].cast,480)
assert.equal(rules.aimedSkill(e,{name:'Mira',power:120,cd:1000,cost:10,shape:0}).cast,336)
e.attributes[2]=20;e.attributes[3]=20
const cast=rules.skill(e,2,0,true)
assert.equal(cast.cast,360)
assert.deepEqual(cast.scaling.find(r=>r.label==='Conjuração racial'),{label:'Conjuração racial',from:375,value:360,unit:' ms',source:'Elfo · −4% depois dos atributos'})
for(let race=0;race<rules.races.length;race++){const text=JSON.stringify(rules.raceBenefits(race));assert.match(text,/PV|PM/);assert(text.includes(['3 pp armadura','4% conjuração','3 pp crítico','3 pp Égide','1 PV/s em repouso','2 pp crítico','4 pp Égide'][race]));assert(text.includes('PvE'))}
// Server uses shared stats; verify race effects in public data and in a real cast.
const dir=mkdtempSync(join(tmpdir(),'valdora-racial-')),port=3992,url='http://127.0.0.1:'+port
const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),DB:join(dir,'test.sqlite'),ACCOUNTS_ONLY:'0',DATABASE_URL:'',PGHOST:''},stdio:'ignore'})
const sync=async data=>(await (await fetch(url+'/sync',{method:'POST',body:JSON.stringify(data)})).json())
try{
 for(let i=0;i<100;i++){try{if((await fetch(url+'/ready')).ok)break}catch{}await wait(50)}
 const made=[]
 for(let race=0;race<rules.races.length;race++){const d=await sync({create:{race,job:race===4?0:1,skin:0,hair:1,color:1,name:'Racial '+race}});assert(d.token);made.push(d)}
 const view=await sync({token:made[1].token})
 for(const [race,def] of [[0,'armor'],[3,'ward'],[4,'armor'],[6,'ward']]){const p=view.players.find(a=>a.id===made[race].id);assert.equal(p.defense[def],race===6?4:3)}
 const cast=await sync({token:made[1].token,k:2})
 assert(cast.casting);assert.equal(cast.casting.end-cast.casting.start,480)
 console.log('Passivas raciais: mitigação, perfuração, crítico PvE/PvP, conjuração, fontes da tooltip e /sync autoritativo OK.')
}finally{const exit=once(child,'exit');child.kill();await exit;rmSync(dir,{recursive:true,force:true})}
