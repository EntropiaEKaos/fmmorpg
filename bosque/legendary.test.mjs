import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {DatabaseSync} from 'node:sqlite'
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','evolution','captures','taming','geodes'])await import('./'+f+'.js')
const {geodes,geoStrike}=await import('./geodes.mjs'),{publicHero}=await import('./hero-view.mjs')
const piece={id:'relic-1',slot:0,rank:4,set:0,kind:0,plus:9,affix:0,roll:1,sockets:[]}
const hero={id:'a',name:'Aurora',job:1,race:0,level:200,x:-637,y:-300,room:0,pack:[{...piece}],worn:[piece.id,null,null,null,null,null],gold:0,hp:100,mp:100,bag:Array(22).fill(0),practice:Array(9).fill(0),talents:[0,0,0]}
const w=geodes({data:{},messages:[],earn(){},save(){},persist(){},random:()=>.99})
const t=Date.now()
assert.match(w.action(hero,{op:'legendBind',id:'fake'},t),/Equipe/)
assert.match(w.action(hero,{op:'legendBind',id:piece.id,stage:3,count:100},t),/Vínculo/)
assert.deepEqual(hero.legend,{id:piece.id,stage:0,count:0})
const foe=(o={})=>({tier:3,h:0,...o})
for(const o of [{tier:2},{h:1},{dummy:true},{scripted:true},{event:0},{raid:true},{elite:true},{pack:true}])w.killed(hero,foe(o),t)
assert.equal(hero.legend.count,0)
hero.worn[0]=null;w.killed(hero,foe(),t);assert.equal(hero.legend.count,0);hero.worn[0]=piece.id
const same=foe();w.killed(hero,same,t);w.killed(hero,same,t);assert.equal(hero.legend.count,1)
for(let i=0;i<11;i++)w.killed(hero,foe(),t+i)
assert.equal(hero.legend.stage,1);assert.equal(geoStrike(hero,foe(),1000,t),1020)
for(let i=0;i<6;i++)w.killed(hero,foe({elite:true}),t+i)
assert.equal(hero.legend.stage,2);assert.equal(geoStrike(hero,foe(),1000,t),1040)
for(let i=0;i<3;i++)w.killed(hero,foe({giant:true}),t+i)
assert.equal(hero.legend.stage,3);assert.equal(geoStrike(hero,foe(),1000,t),1060)
hero.x=400;assert.equal(geoStrike(hero,foe(),1000,t),1000);hero.x=-637
hero.pack[0].plus=8;assert.equal(geoStrike(hero,foe(),1000,t),1000);hero.pack[0].plus=9
assert.equal(publicHero(hero).legendAura,3);assert.equal(publicHero(hero).legend,undefined)
assert.match(w.action(hero,{op:'legendBind',id:piece.id},t),/já está/)
const dir=mkdtempSync('/tmp/legend-http-'),DB=dir+'/test.sqlite',PORT=4198,url='http://127.0.0.1:'+PORT
let child,token;const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function boot(){child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT,DB,DATABASE_URL:'',ACCOUNTS_ONLY:'0'},stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(url+'/ready')).ok)return}catch{}await wait(100)}throw Error('boot')}
async function down(){const end=once(child,'exit');child.kill();await end}
async function sync(fields={}){const r=await (await fetch(url+'/sync',{method:'POST',body:JSON.stringify({token,...fields})})).json();token=r.token||token;return r}
const me=r=>r.players.find(a=>a.id===r.id)
try{
 await boot();await sync({create:{name:'Aurora Teste',job:1,race:0,gender:1,skin:0,hair:1,color:0}});await down()
 const db=new DatabaseSync(DB),p=JSON.parse(db.prepare('SELECT data FROM heroes').get().data)
 Object.assign(p,{level:200,hp:5000,mp:5000,x:-637,y:-307,gx:-637,gy:-307,pack:[piece],worn:[piece.id,null,null,null,null,null]})
 db.prepare('UPDATE heroes SET data=?').run(JSON.stringify(p));db.close()
 await boot();let r=await sync({action:{op:'legendBind',id:piece.id,stage:3,count:100}});assert.equal(me(r).legend.stage,0);assert.equal(me(r).legend.count,0)
 const m=r.mobs.find(a=>a.id==='west0');assert(m&&m.h>0);await sync({focus:m.id});for(let i=0;i<12;i++){r=await sync({k:0});if(me(r).legend.count>0)break;await wait(700)}
 assert.equal(me(r).legend.count,1,'abate real não avançou');await down();await boot();r=await sync();assert.equal(me(r).legend.count,1,'persistência')
 console.log('Legado HTTP: vínculo, payload forjado ignorado, abate real, persistência OK')
}finally{child?.kill();await wait(150);rmSync(dir,{recursive:true,force:true})}
console.log('Legado: três etapas, +2/4/6% PvE, exclusões, repetição, arma guardada/refino, aura pública OK')
