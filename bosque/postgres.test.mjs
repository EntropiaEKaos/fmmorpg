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
 // Gravação presa no banco durante o desligamento.
 const hold=async()=>{await admin.query('BEGIN');await admin.query('LOCK TABLE valdora_state IN ACCESS EXCLUSIVE MODE')}
 const status=(args)=>fetch('http://127.0.0.1:'+PORT+'/sync',{method:'POST',body:JSON.stringify({token,...args})}).then(r=>r.status,()=>0)
 await hold();await wait(2300)
 await sync(token,{recipe:0})
 // Este pedido já foi aceito e espera o banco. Precisa ser confirmado e salvo.
 const accepted=sync(token,{action:{op:'sell',item:1,qty:1,price:9}})
 await wait(200)
 let began=Date.now();server.kill('SIGTERM');await wait(200)
 assert.equal(await status({recipe:0}),503,'ação aceita depois do sinal')
 assert.equal((await fetch('http://127.0.0.1:'+PORT+'/version')).status,503)
 await admin.query('COMMIT')
 assert.equal((await accepted).id!=null,true)
 assert.equal(await ended(server),0);assert(Date.now()-began<8000)
 server=await boot()
 const kept=me(await sync(token))
 assert.equal(kept.bag[3],2);assert.equal(kept.bag[1],4,'o lote confirmado se perdeu')
 // Banco preso até o fim: sai no prazo, com código de falha.
 await hold();await wait(2300)
 began=Date.now();server.kill('SIGTERM')
 assert.equal(await ended(server),1)
 const took=Date.now()-began;assert(took>7500&&took<8700,'levou '+took+' ms')
 await admin.query('COMMIT');await wait(500)
 server=await boot()
 // Banco fora do ar no sinal: reconecta sem esperar o intervalo e grava.
 await sync(token,{action:{op:'cancel',id:(await sync(token)).realm.orders[0]?.id}})
 await cut();await wait(50);server.kill('SIGTERM');assert.equal(await ended(server),0)
 server=await boot()
 // Se outro servidor gravou no intervalo, este encerra em vez de sobrescrever.
 await wait(2500)
 await admin.query("UPDATE valdora_state SET snapshot=jsonb_set(snapshot,'{writer}','\"outro\"')")
 await cut()
 await admin.query("UPDATE valdora_state SET snapshot=jsonb_set(snapshot,'{writer}','\"outro\"')")
 assert.equal(await ended(server),1)
 console.log('PostgreSQL: queda, reconexão, progresso preservado e proteção contra outro servidor e desligamento no prazo OK')
}finally{server?.kill('SIGKILL');await admin.query('ROLLBACK').catch(()=>{});await admin.query('DROP TABLE IF EXISTS valdora_state');await admin.end()}
