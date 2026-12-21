// Queda do PostgreSQL. Precisa de um banco vazio e descartável:
// VALDORA_TEST_PG=postgres://usuario@127.0.0.1:5432/teste node postgres.test.mjs
import assert from 'node:assert/strict'
const url=process.env.VALDORA_TEST_PG
if(!url){console.log('PostgreSQL: teste ignorado (defina VALDORA_TEST_PG)');process.exit()}
const {spawn}=await import('node:child_process'),{mkdtempSync}=await import('node:fs'),{tmpdir}=await import('node:os')
const {setTimeout:wait}=await import('node:timers/promises')
const pg=(await import('pg')).default,PORT=3432
const admin=new pg.Client({connectionString:url});await admin.connect()
assert.equal((await admin.query("SELECT to_regclass('valdora_state') AS t")).rows[0].t,null,'use um banco vazio')
const env={...process.env,DATABASE_URL:url,PORT,ADMIN_FILE:mkdtempSync(tmpdir()+'/valdora-pg-')+'/key'}
const boot=async()=>{const s=spawn(process.execPath,[import.meta.dirname+'/server.mjs'],{env,stdio:['ignore','inherit','ignore']});await wait(1500);assert.equal(s.exitCode,null);return s}
const sync=async(token,args={})=>(await fetch('http://127.0.0.1:'+PORT+'/sync',{method:'POST',body:JSON.stringify({token,...args})})).json()
const me=d=>d.players.find(p=>p.id===d.id)
const cut=()=>admin.query("SELECT pg_terminate_backend(pid) FROM pg_locks WHERE locktype='advisory' AND objid=881702")
const ended=s=>new Promise(done=>s.exitCode!==null?done(s.exitCode):s.on('exit',done))
let server
try{
 server=await boot()
 const {token}=await sync(null,{create:{name:'Ari',job:2,race:1,skin:0,hair:1,color:2}})
 await cut();await wait(150)
 assert.equal(server.exitCode,null,'o jogo caiu junto com o banco')
 assert.equal((await sync(token,{recipe:0})).note,'+1 Lingote')
 await wait(4000)
 server.kill('SIGTERM');assert.equal(await ended(server),0)
 server=await boot()
 assert.equal(me(await sync(token)).bag[3],1,'progresso feito durante a queda se perdeu')
 // Se outro servidor gravou no intervalo, este encerra em vez de sobrescrever.
 await wait(2500)
 await admin.query("UPDATE valdora_state SET snapshot=jsonb_set(snapshot,'{writer}','\"outro\"')")
 await cut()
 await admin.query("UPDATE valdora_state SET snapshot=jsonb_set(snapshot,'{writer}','\"outro\"')")
 assert.equal(await ended(server),1)
 console.log('PostgreSQL: queda, reconexão, progresso preservado e proteção contra outro servidor OK')
}finally{server?.kill('SIGKILL');await admin.query('DROP TABLE IF EXISTS valdora_state');await admin.end()}
