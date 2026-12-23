import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
const dir=mkdtempSync(join(tmpdir(),'valdora-control-')),DB=join(dir,'world.sqlite'),PORT=3996,url='http://127.0.0.1:'+PORT,wait=ms=>new Promise(r=>setTimeout(r,ms))
const env={...process.env,DB,PORT,VALDORA_DURABLE_LOCAL:'1',DATABASE_URL:'',PGHOST:'',ACCOUNTS_ONLY:'1',SECURE_COOKIE:'0'}
let child
const cookies={}
async function boot(){child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env,stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(url+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não abriu')}
async function stop(){if(!child||child.exitCode!==null||child.signalCode!==null)return;const done=new Promise(r=>child.once('exit',r));child.kill('SIGKILL');await done}
async function post(actor,path,body,status=200){
 const r=await fetch(url+path,{method:'POST',headers:{'Content-Type':'application/json','X-Valdora':'staff',...(cookies[actor]?{Cookie:cookies[actor]}:{})},body:JSON.stringify(body)})
 assert.equal(r.status,status,path+' '+body.op);if(r.headers.has('set-cookie'))cookies[actor]=r.headers.get('set-cookie').split(';')[0];return r.json()
}
const staff=(actor,body,status)=>post(actor,'/staff',body,status),account=(actor,op)=>post(actor,'/account',{op,name:actor,password:'only-test-strong-password'})
try{
 await boot();await staff('guest',{op:'read'},401)
 for(const actor of ['adminuser','playeruser','gmuser'])assert.equal((await account(actor,'register')).user,actor)
 let out=await staff('adminuser',{op:'read'},403);assert(out.setup)
 out=await staff('adminuser',{op:'bootstrap',key:readFileSync(DB+'.admin-key','utf8')});assert.equal(out.rank,'admin')
 assert.equal(out.control.metrics.accounts,3);const defaults=out.control.config
 assert.deepEqual(defaults,{xpRate:100,respawnRate:100,ambientRate:100,monsterDamage:120,manaRest:3,lifeRest:2,deathXP:5})
 await staff('playeruser',{op:'read'},403)
 await staff('adminuser',{op:'grant',id:'gmuser'})
 out=await staff('gmuser',{op:'read'});assert.equal(out.rank,'gm');assert(!out.control)
 await staff('gmuser',{op:'worldConfig',record:defaults},403)
 await staff('gmuser',{op:'heroSearch',query:''},403)
 await staff('gmuser',{op:'mapRead',room:0,region:null},403)
 await staff('adminuser',{op:'worldConfig',record:{...defaults,respawnRate:0}},400)
 await staff('adminuser',{op:'worldConfig',record:{...defaults,unknown:1}},400)
 const changed={...defaults,xpRate:160,respawnRate:150,ambientRate:50,monsterDamage:140,manaRest:1,deathXP:7}
 out=await staff('adminuser',{op:'worldConfig',record:changed});assert.deepEqual(out.control.config,changed)
 out=await staff('adminuser',{op:'mapRead',room:0,region:null});assert(out.map.points.some(p=>p.type==='ambient'&&p.alive))
 await staff('adminuser',{op:'habitatConfig',region:-1,rate:0,reason:'Teste densidade regional'})
 out=await staff('adminuser',{op:'mapRead',room:0,region:null});assert(!out.map.points.some(p=>p.type==='ambient'&&p.alive));assert(out.map.points.some(p=>p.type==='common'&&p.alive))
 await staff('adminuser',{op:'mapRead',room:-1,region:null},400)
 const create=await post('playeruser','/sync',{create:{name:'Herói Offline',job:0,race:0,skin:0,hair:0,color:0}});const id=create.id,token=create.token;assert(token&&id)
 const before=create.players.find(p=>p.id===id)
 out=await staff('adminuser',{op:'heroSearch',query:'playeruser'});assert.equal(out.roster.rows.length,1);assert(!('token' in out.roster.rows[0]));assert.equal(out.roster.rows[0].id,id)
 assert.equal((await staff('adminuser',{op:'heroSearch',query:'%'})).roster.rows.length,0) // Escaped SQL LIKE.
 await staff('adminuser',{op:'heroAdjust',id,kind:'gold',amount:500,reason:'Reparação de teste'})
 await staff('adminuser',{op:'heroAdjust',id,kind:'gold',amount:-100000,reason:'Não pode negativo'},400)
 let now=await post('playeruser','/sync',{token});assert.equal(now.players.find(p=>p.id===id).gold,before.gold+500)
 await stop();await boot();for(const actor of ['adminuser','playeruser','gmuser'])await account(actor,'login')
 out=await staff('adminuser',{op:'read'});assert.deepEqual(out.control.config,changed);assert(out.log.some(o=>o.op==='heroAdjust'));assert.equal(out.control.regions.find(r=>r.room===0&&r.region===null).override,0)
 out=await staff('adminuser',{op:'heroSearch',query:'playeruser'});assert.equal(out.roster.rows[0].online,false)
 await staff('adminuser',{op:'heroAdjust',id,kind:'material',item:0,amount:3,reason:'Reparação offline'})
 await staff('adminuser',{op:'heroAdjust',id,kind:'xp',amount:250,reason:'Teste offline'})
 await staff('adminuser',{op:'warn',id,text:'Mensagem offline'})
 await staff('adminuser',{op:'ban',id,text:'Teste de moderação',hours:1})
 const denied=await post('playeruser','/sync',{token});assert(!denied.id);assert.match(denied.note,/suspenso/)
 await staff('adminuser',{op:'unban',id})
 now=await post('playeruser','/sync',{token});const after=now.players.find(p=>p.id===id);assert(after.level>before.level);assert.equal(after.bag[0],before.bag[0]+3);assert.equal(after.gold,before.gold+500)
 out=await staff('adminuser',{op:'worldReset'});assert.deepEqual(out.control.config,defaults);assert.equal(out.control.regions.find(r=>r.room===0&&r.region===null).override,null)
 await stop()
 const db=new DatabaseSync(DB,{readOnly:true});assert.equal(db.prepare('PRAGMA quick_check').get().quick_check,'ok');db.close()
 console.log('Admin: autorização, parâmetros, busca sem tokens, mudanças online/offline, moderação, histórico e reinício OK')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
