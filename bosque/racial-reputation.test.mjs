// Contratos raciais e /sync real: progresso autoritativo, virada UTC, limites,
// privacidade, tintas sem comércio e recompensa persistida após reinício.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','evolution','captures','taming','realmlife','riddles','ties','feud','geodes','bellara','folk','destiny','racial-reputation','wardrobe'])await import('./'+f+'.js')
const {racialReputation,isRacialRep}=await import('./racial-reputation.mjs'),{publicHero}=await import('./hero-view.mjs'),{wardrobe}=await import('./wardrobe.mjs'),R=rules.racialRep
assert.equal(R.peoples.length,rules.races.length);assert(isRacialRep('racialRepClaim'));assert(!isRacialRep('racialRepProgress'))
let t=Date.UTC(2026,11,24,18),saved=0
const make=(race,x={})=>({race,job:0,level:10,room:0,x:-98,y:70,gx:-98,gy:70,gold:100,bag:Array(22).fill(0),talents:[0,0,0],practice:Array(9).fill(0),stock:[0,0],worn:[],pack:[],hp:100,mp:30,...x})
const w=racialReputation({save:()=>saved++}),act=(p,i,extra={})=>w.action(p,{op:'racialRepClaim',i,...extra},t),foe={tier:1,h:0}
for(const q of R.peoples){
 const p=make(q.race);w.prepare(p,t);assert.deepEqual(R.progress(p,t),[{n:0,claimed:false},{n:0,claimed:false}])
 assert(!w.killed(p,{...foe,h:1},t));assert(!w.killed(p,{...foe,dummy:true},t));assert(!w.killed(p,{...foe,scripted:true},t));assert(!w.killed(p,{...foe,hourly:true},t));for(const q of [{event:0},{pack:'faminto'},{design:'do editor'},{colossus:true},{raid:true},{giant:true}])assert(!w.killed(p,{...foe,...q},t))
 for(const [key,val] of [['room',14],['match','raid'],['down',10],['out',true],['x',450]]){const clone=make(q.race,{[key]:val});assert(!w.killed(clone,foe,t));assert(!w.gathered(clone,{type:q.missions[1].type},t))}
 for(let i=0;i<20;i++)w.killed(p,foe,t);assert.equal(R.progress(p,t)[0].n,8)
 const type=q.missions[1].type
 assert(!w.gathered(p,{type:(type+1)%4},t));assert(!w.gathered(p,{type,garden:true},t));for(let i=0;i<10;i++)w.gathered(p,{type},t);assert.equal(R.progress(p,t)[1].n,4)
 assert.match(act(p,0).note,/vila/);p.room=3
 for(const bad of [-1,2,'0',NaN,Infinity,'constructor'])assert(!act(p,bad).changed)
 const s=act(p,0,{points:120,race:(q.race+1)%rules.races.length,gold:999999,progress:[99,99]});assert(s.changed);assert.equal(R.points(p),5);assert.equal(p.gold,112)
 assert(!act(p,0).changed);assert(act(p,1).changed);assert.equal(R.points(p),10);assert.equal(p.gold,124);assert(!act(p,1).changed)
 p.racialRep=JSON.parse(JSON.stringify(p.racialRep));assert(!racialReputation({save(){}}).action(p,{i:0},t).changed)
 const t1=t+R.dayMs;w.prepare(p,t1);assert.equal(R.points(p),10);assert.deepEqual(R.progress(p,t1),[{n:0,claimed:false},{n:0,claimed:false}])
 p.racialRep.points=20
 for(const dye of R.peoples.flatMap(v=>v.dyes.map(d=>({...d,race:v.race})))){
  const i=rules.wardrobe.tints.findIndex(v=>v.name===dye.name);assert(i>=41);assert.equal(rules.wardrobe.tints[i].hex,dye.hex);assert.equal(rules.wardrobe.tints[i].n,dye.at);assert.equal(rules.wardrobe.tints[i].k,dye.race);assert.equal(rules.wardrobe.open(p,i),dye.race===q.race&&dye.at===20)
  const look=wardrobe({save(){}});if(dye.race!==p.race||dye.at>20)assert.match(look.action(p,{op:'tintSet',i,id:'a'}),/reputação/)
 }
 p.racialRep.points=119;p.racialRep.progress=[8,4];p.racialRep.claimed=[false,false];p.racialRep.day=R.day(t);assert(act(p,0).changed);assert.equal(R.points(p),120);assert(!act(p,1).changed);assert.equal(R.rank(R.points(p)).name,'Exaltado')
 assert.equal(publicHero(p).racialRep,undefined)
}
for(const bad of [null,3,[],{race:0,points:'999',day:R.day(t),progress:[-5,99],claimed:['x',false]},{race:'0',points:120}]){
 const p=make(0,{racialRep:bad});w.prepare(p,t);assert.equal(R.points(p),0);assert(R.progress(p,t).every((c,i)=>c.n<=R.of(p).missions[i].need))
}
const childP=make(0,{level:4,room:3});assert(!w.killed(childP,foe,t));assert.match(act(childP,0).note,/nível 5/)
assert(saved>0)

// Real server: seed only a level and 7/8 + 3/4 progress in isolated SQLite;
// execute the two final activities through the actual /sync path, claim through
// town travel, reestablish session after process shutdown and reject replay.
const dir=mkdtempSync(join(tmpdir(),'valdora-racial-rep-')),DB=join(dir,'world.sqlite'),PORT=3988,base='http://127.0.0.1:'+PORT,wait=ms=>new Promise(r=>setTimeout(r,ms))
let child
const boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:'',ACCOUNTS_ONLY:'0'},stdio:['ignore','ignore','inherit']});for(let i=0;i<100;i++){try{if((await fetch(base+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não iniciou')}
const stop=async(signal='SIGTERM')=>{if(!child||child.exitCode!==null)return;const end=new Promise(r=>child.once('exit',r));child.kill(signal);await end}
const post=async b=>{const r=await fetch(base+'/sync',{method:'POST',body:JSON.stringify(b)});assert.equal(r.status,200);return r.json()},me=r=>r.players.find(p=>p.id===r.id)
try{
 await boot()
 const a=await post({create:{name:'Gruk',race:2,job:0,skin:0,hair:0,color:0}})
 const b=await post({create:{name:'Ayla',race:1,job:1,skin:0,hair:0,color:0}})
 assert(a.token&&b.token)
 for(const f of ['racial-reputation.js','racial-reputation-ui.js'])assert.equal((await fetch(base+'/'+f)).status,200)
 const mob=a.mobs.find(m=>m.id==='m1');assert(mob)
 const ore=a.nodes.filter(n=>n.type===0&&n.x<300).sort((x,y)=>Math.hypot(x.x-mob.x,x.y-mob.y)-Math.hypot(y.x-mob.x,y.y-mob.y))[0];assert(ore)
 await stop()
 const d=new DatabaseSync(DB),day=R.day(Date.now())
 const seed=d.prepare("UPDATE heroes SET data=json_set(data,'$.level',100,'$.x',?,'$.y',?,'$.gx',?,'$.gy',?,'$.gold',100,'$.racialRep',json(?),'$.guard',9e15) WHERE token=?")
 seed.run(mob.x,mob.y,mob.x,mob.y,JSON.stringify({race:2,points:15,day,progress:[7,3],claimed:[false,false]}),a.token)
 d.close()
 await boot()
 let r=await post({token:a.token,focus:mob.id,k:0});assert.equal(me(r).racialRep.progress[0],8,JSON.stringify(r.note))
 // Collect from a real ore node using world movement and auto interaction.
 r=await post({token:a.token,x:ore.x,y:ore.y,auto:ore.id})
 for(let i=0;i<80&&me(r).racialRep.progress[1]<4;i++){await wait(100);r=await post({token:a.token})}
 assert.equal(me(r).racialRep.progress[1],4,'A coleta real não contou')
 assert.match((await post({token:a.token,action:{op:'racialRepClaim',i:0}})).note,/vila/)
 await stop()
 const d2=new DatabaseSync(DB)
 d2.prepare("UPDATE heroes SET data=json_set(data,'$.room',3,'$.x',-60,'$.y',60,'$.gx',-60,'$.gy',60) WHERE token=?").run(a.token)
 d2.prepare("UPDATE heroes SET data=json_set(data,'$.room',3,'$.x',-52,'$.y',60,'$.gx',-52,'$.gy',60) WHERE token=?").run(b.token);d2.close()
 await boot()
 r=await post({token:a.token});const gold=me(r).gold
 r=await post({token:a.token,action:{op:'racialRepClaim',i:0,progress:8,points:120,gold:10000}})
 assert.match(r.note,/Contrato entregue/);assert.equal(me(r).racialRep.points,20);assert.equal(me(r).gold,gold+R.gold)
 const tint=rules.wardrobe.tints.findIndex(q=>q.name==='Bronze dos Túneis')
 r=await post({token:a.token,action:{op:'tintSet',id:'a',i:tint}});assert.equal(me(r).tint.a,tint)
 r=await post({token:b.token});assert.equal(r.players.find(p=>p.id===a.id).racialRep,undefined)
 r=await post({token:b.token,action:{op:'tintSet',id:'a',i:tint}});assert.match(r.note,/reputação/)
 await stop('SIGKILL')
 await boot();r=await post({token:a.token});assert.equal(me(r).racialRep.points,20);assert.equal(me(r).gold,gold+R.gold);assert.equal(me(r).tint.a,tint)
 r=await post({token:a.token,action:{op:'racialRepClaim',i:0}});assert.match(r.note,/já foi entregue/)
 r=await post({token:a.token,action:{op:'racialRepClaim',i:1}});assert.equal(me(r).racialRep.points,25);assert.equal(me(r).gold,gold+2*R.gold)
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
console.log('Reputação racial: sete povos, UTC, 14 tintas exclusivas, abate/coleta reais, /sync, anti-replay e SIGKILL OK')
