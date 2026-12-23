import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync, readFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'
import {DatabaseSync} from 'node:sqlite'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import {encounters} from './encounters.mjs'

const dummy={hp:120,x:0,y:0}
const threat={name:'Chefe',h:900,max:900,x:0,y:0,power:50}
const battle=encounters({players:new Map([[1,dummy]]),mobs:[threat],same:()=>true,stop:()=>{}})
battle.tickMobs(1000)
assert.equal(dummy.hp,120)
assert.equal(threat.blast.at,2900)
dummy.x=80
battle.tickMobs(3000)
assert.equal(dummy.hp,120)
threat.h=100
battle.tickMobs(8000)
assert.equal(threat.blast.damage,75)
battle.tickMobs(9500)
assert.equal(dummy.hp,45)
console.log('Área sinalizada, esquiva e fúria do chefe OK')

const DB=mkdtempSync(tmpdir()+'/valdora-rites-')+'/heroes.sqlite', PORT=3399
const env={...process.env,DB,PORT,ADMIN_FILE:DB+'.key',ACCOUNTS_ONLY:'1'}
delete env.PGHOST;delete env.DATABASE_URL;delete env.SECURE_COOKIE
let server
async function boot(){
 server=spawn(process.execPath,['server.mjs'],{env,stdio:'inherit'})
 for(let i=0;i<100;i++){assert.equal(server.exitCode,null);try{if((await fetch('http://127.0.0.1:'+PORT+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não ficou pronto')
}
async function stop(){
 const done=once(server,'exit')
 server.kill();await done
}
async function post(route,body,cookie='',status=200){
 const res=await fetch('http://localhost:'+PORT+'/'+route,{method:'POST',headers:{cookie,'X-Valdora':'staff'},body:JSON.stringify(body)})
 const data=await res.json();assert.equal(res.status,status,JSON.stringify(data.error))
 const auth=res.headers.get('set-cookie')
 if(auth)data.cookie=auth.split(';')[0]
 return data
}
const credentials={admin:randomUUID(),helper:randomUUID(),player:randomUUID()}
async function account(name,op='register'){
 return (await post('account',{op,name,password:credentials[name]})).cookie
}
const staff=(cookie,op,params={},status=200)=>post('staff',{op,...params},cookie,status)
const me=d=>d.players.find(a=>a.id===d.id)
try{
 await boot()
 let root=await account('admin'),gm=await account('helper'),visitor=await account('player')
 await staff('','read',{},401)
 await staff(visitor,'read',{},403)
 await staff(visitor,'bootstrap',{key:'x'},403)
 const r=await staff(root,'bootstrap',{key:readFileSync(env.ADMIN_FILE,'utf8')})
 assert.equal(r.rank,'admin');assert.equal(r.bosses.length,4)
 assert(!existsSync(env.ADMIN_FILE))
 await staff(root,'grant',{id:'helper'})
 await staff(gm,'grant',{id:'player'},403)
 const cfg={id:'boss0',hp:1900,damage:50,seconds:160}
 await staff(gm,'config',cfg,403)
 await staff(root,'config',{...cfg,hp:-1},400)
 await staff(root,'config',cfg)
 assert.equal((await staff(gm,'pause',cfg)).bosses[0].disabled,true)
 await staff(gm,'announce',{text:'Teste de evento'})
 const make=(job,name,cookie)=>post('sync',{create:{job,name,race:0,skin:0,color:job,hair:1}},cookie)
 const t=await make(4,'Luz',gm),n=await make(6,'Sombra',visitor),rune=await make(6,'Luar',root)
 const necro=args=>post('sync',{token:n.token,...args},visitor)
 const healer=args=>post('sync',{token:t.token,...args},gm)
 await staff(gm,'mute',{id:n.id})
 assert.match((await necro({msg:'teste'})).note,/suspenso/)
 await staff(gm,'unmute',{id:n.id})
 await stop()
 const db=new DatabaseSync(DB)
 db.prepare("UPDATE heroes SET data=json_set(data,'$.x',-98,'$.y',70,'$.hp',1) WHERE token=?").run(n.token)
 db.close()
 await boot()
 root=await account('admin','login');gm=await account('helper','login');visitor=await account('player','login')
 const info=await staff(gm,'read')
 assert(info.log.some(entry=>entry.actor==='helper'&&entry.op==='pause'));assert.equal(info.bosses[0].max,1900);assert(info.bosses[0].disabled);assert.equal(info.bosses[0].power,50)
 assert.equal((await staff(gm,'spawn',cfg)).bosses[0].h,1900)
 await staff(root,'revoke',{id:'helper'})
 await staff(gm,'spawn',cfg,403)
 console.log('Papéis, restrições, auditoria, chat e persistência dos chefes OK')
 await necro({})
 await wait(1150)
 let down=me(await necro({recall:true,rite:1}))
 assert(down.down>Date.now());assert.equal(down.hp,0)
 assert.match((await healer({rite:4,ally:n.id})).note,/classe/)
 assert.match((await post('sync',{token:rune.token,rite:3},root)).note,/classe/)
 const casting=await post('sync',{token:rune.token,rite:4,ally:n.id},root)
 assert.equal(casting.casting.name,'Ressurreição');assert.equal(me(casting).mp,155)
 await wait(910)
 const saved=await post('sync',{token:rune.token},root)
 const raised=saved.players.find(a=>a.id===n.id)
 assert.equal(raised.down,0);assert.equal(raised.hp,Math.ceil(raised.maxHp*.7))
 assert(me(saved).mp>=115&&me(saved).mp<=120)
 await wait(360)
 const cured=await healer({rite:1,ally:n.id})
 assert(cured.players.find(a=>a.id===n.id).hp>raised.hp)
 await wait(360)
 assert((await healer({rite:2,ally:n.id})).players.find(a=>a.id===n.id).hot)
 await wait(360)
 assert(me(await healer({rite:3})).cool[3]>Date.now())
 await necro({recall:true})
 await wait(360)
 assert.equal((await necro({rite:0})).casting.name,'Erupção de ossos')
 await wait(620)
 const aoe=me(await necro({}))
 assert(aoe.strikes.length>=2)
 await wait(360)
 assert(me(await necro({rite:5})).summon)
 await wait(740)
 assert(me(await necro({})).summon.hit)
 console.log('Nocaute, ressurreição, cura direta, regeneração, cura em área, AoE e servo OK')
}finally{if(server?.exitCode===null)await stop()}
