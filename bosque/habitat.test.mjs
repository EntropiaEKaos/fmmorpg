import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './lands.js'
import './isles.js'
import './jade.js'
import './terra.js'
import './umbra.js'
import './mountains.js'
import './deep.js'
import './sky.js'
import {populate} from './atlas.mjs'
import {fillRegions} from './habitat.mjs'
import {realmsWorld} from './isles.mjs'
import {wildlife} from './wild.mjs'
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const mobs=[],nodes=[]
populate(mobs,nodes)
const old=structuredClone(mobs),nodeCopy=structuredClone(nodes)
const fresh=fillRegions(mobs)
assert.equal(fresh.length,284)
assert.deepEqual(mobs.slice(0,old.length),old)
assert.deepEqual(nodes,nodeCopy)
assert.equal(new Set(mobs.map(m=>m.id)).size,mobs.length)
const duplicate=structuredClone(old);assert.deepEqual(fillRegions(duplicate),fresh,'os locais precisam ser estáveis no reinício')
const gates=[...rules.routes.filter(r=>r.from===0).map(g=>({x:g.x,y:g.y})),...rules.realms.flatMap(r=>rules.doors(r)).filter(g=>!g.room)]
for(const z of rules.provinces){
 const here=fresh.filter(m=>m.atlas===z.i)
 assert.equal(here.length,z.wild?2:4,z.name)
 for(const m of here){
  assert.equal(rules.province(m.x,m.y),z)
  assert(!rules.peakAt(m.x,m.y,42))
  assert(!m.elite&&!m.colossus)
  assert(d(m,z)>=(z.village?275:170),z.name)
  assert(gates.every(g=>d(m,g)>=180),z.name+' perto de uma passagem')
  for(let k=0;k<=20;k++){const q={x:z.x+(z.monument.x-z.x)*k/20,y:z.y+(z.monument.y-z.y)*k/20};assert(d(m,q)>=150,z.name+' perto do caminho ao marco')}
  assert(old.filter(o=>o.atlas===z.i).every(o=>d(m,o)>=(z.wild?120:108)),z.name)
  assert(here.every(o=>o===m||d(m,o)>=(z.wild?120:108)),z.name)
 }
}
const players=new Map()
realmsWorld({players,mobs,nodes,messages:[],stop(){},save(){},earn(){}})
const wildlifeState=wildlife({players,mobs})
assert.equal(wildlifeState.groups.length,149)
for(const q of rules.wild.all)assert(mobs.some(m=>m.sea===q.key),q.name+' sem fauna')
const dir=mkdtempSync(join(tmpdir(),'valdora-habitat-')),db=join(dir,'hero.sqlite'),port=3997,url='http://127.0.0.1:'+port,wait=ms=>new Promise(r=>setTimeout(r,ms))
const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,DB:db,PORT:port,DATABASE_URL:'',PGHOST:'',ACCOUNTS_ONLY:'0'},stdio:['ignore','ignore','inherit']})
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(url+'/version')).ok){ready=true;break}}catch{}await wait(100)}
 assert(ready,'servidor não abriu')
 const post=async body=>{const r=await fetch(url+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(r.status,200);return r.json()}
 let r=await post({create:{name:'Habitat QA',job:0,race:0,skin:0,hair:0,color:0}})
 const token=r.token
 assert(r.mobs.some(m=>m.id==='m0'&&m.h===75))
 const forest=r.mobs.filter(m=>m.id.startsWith('grove-'))
 assert(forest.length>=12&&forest.length<=20,forest.length+' novas criaturas no Bosque')
 assert(forest.every(m=>Math.hypot(m.x,m.y)>=205&&m.h===m.max&&!m.elite))
 for(const m of forest)assert(gates.every(g=>d(g,m)>=170))
 r=await post({token,action:{op:'atlas',i:0}})
 assert.match(r.note,/Travessia concluída/);assert(r.mobs.some(m=>m.id==='forage-0-0'))
 console.log('Habitat: '+forest.length+' novos no Bosque, 144 Atlas norte, 140 Sul; 149 ecossistemas intactos.')
}finally{const done=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');if(child.exitCode===null)await done;rmSync(dir,{recursive:true,force:true})}
