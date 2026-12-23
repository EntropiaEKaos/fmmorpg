// Simula encerramento abrupto logo após receber sucesso em conta e alteração de herói.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
const dir=mkdtempSync(join(tmpdir(),'valdora-alpha-durable-')),DB=join(dir,'alpha.sqlite'),PORT=3988,url='http://127.0.0.1:'+PORT,wait=ms=>new Promise(r=>setTimeout(r,ms))
let child,cookie
const env={...process.env,DB,PORT,VALDORA_DURABLE_LOCAL:'1',DATABASE_URL:'',PGHOST:'',ACCOUNTS_ONLY:'1',SECURE_COOKIE:'1',VALDORA_RELEASE_SHA:'8bb5231'}
async function boot(){child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env,stdio:'ignore'});for(let i=0;i<100;i++){try{if((await fetch(url+'/version')).ok)return}catch{}await wait(100)}throw Error('Servidor não abriu')}
async function kill(){if(child.exitCode!==null)return;const done=new Promise(r=>child.once('exit',r));child.kill('SIGKILL');await done}
async function post(path,body){const r=await fetch(url+path,{method:'POST',headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(body)});assert.equal(r.status,200);if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return r.json()}
try{
 await boot();assert.equal((await fetch(url+'/ready')).status,200);assert.equal((await (await fetch(url+'/version')).json()).revision,'8bb5231');let blocked=await post('/sync',{create:{name:'Guest',job:0,race:0,skin:0,hair:0,color:0}});assert(!blocked.token);assert.equal(blocked.loginRequired,true);assert.equal((await post('/account',{op:'status'})).accountsOnly,true);let r=await post('/account',{op:'register',name:'alphauser',password:'example-only-long-pass'});assert.equal(r.user,'alphauser');await kill()
 await boot();r=await post('/account',{op:'login',name:'alphauser',password:'example-only-long-pass'});assert.equal(r.user,'alphauser')
 r=await post('/sync',{create:{name:'Alpha',job:0,race:0,skin:0,hair:0,color:0}});const token=r.token,id=r.id;assert(token&&id);await kill()
 await boot();r=await post('/account',{op:'login',name:'alphauser',password:'example-only-long-pass'});assert(r.heroes.some(h=>h.token===token))
 r=await post('/sync',{token});const p=r.players.find(a=>a.id===id);assert(p);await kill()
 const db=new DatabaseSync(DB);const hero=JSON.parse(db.prepare('SELECT data FROM heroes WHERE token=?').get(token).data);hero.level=20;hero.gold=700;hero.bag[0]=25;hero.bag[1]=25;hero.bag[2]=25;db.prepare('UPDATE heroes SET data=? WHERE token=?').run(JSON.stringify(hero),token);db.close()
 await boot();await post('/account',{op:'login',name:'alphauser',password:'example-only-long-pass'});r=await post('/sync',{token,action:{op:'attribute',i:0}});const after=r.players.find(a=>a.id===id);assert.equal(after.attributes[0],1);await kill()
 await boot();await post('/account',{op:'login',name:'alphauser',password:'example-only-long-pass'});r=await post('/sync',{token});const saved=r.players.find(a=>a.id===id);assert.equal(saved.attributes[0],1)
 const dest=join(dir,'backup.sqlite');execFileSync(process.execPath,['backup.mjs',dest],{cwd:new URL('.',import.meta.url),env})
 const copy=new DatabaseSync(dest,{readOnly:true});assert.equal(copy.prepare('SELECT COUNT(*) AS n FROM accounts').get().n,1);assert.equal(copy.prepare('SELECT COUNT(*) AS n FROM heroes').get().n,1);assert.equal(copy.prepare('PRAGMA quick_check').get().quick_check,'ok');copy.close()
 await kill();env.DB=dest;await boot();r=await post('/account',{op:'login',name:'alphauser',password:'example-only-long-pass'});assert(r.heroes.some(h=>h.token===token));r=await post('/sync',{token});assert.equal(r.players.find(a=>a.id===id).attributes[0],1);console.log('Alpha: conta, herói, atributos sobrevivem a SIGKILL; backup online restaurado em banco separado.')
}finally{await kill();rmSync(dir,{recursive:true,force:true})}
