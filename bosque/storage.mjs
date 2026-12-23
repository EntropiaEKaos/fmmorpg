import {DatabaseSync} from 'node:sqlite'
import {randomUUID,randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import {isIP} from 'node:net'
const derive=promisify(scrypt)
const hash=s=>createHash('sha256').update(s).digest('hex')
export const durableLocal=process.env.VALDORA_DURABLE_LOCAL==='1'
const pgEnabled=!!(process.env.DATABASE_URL||process.env.PGHOST)
if(durableLocal&&(pgEnabled||!process.env.DB?.startsWith('/')))throw Error('O perfil alpha exige um arquivo SQLite absoluto e exclusivo, sem PostgreSQL.')
export const db=new DatabaseSync(pgEnabled?':memory:':process.env.DB||'valdora.sqlite')
if(durableLocal){
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000')
 if(db.prepare('PRAGMA quick_check').all().some(x=>x.quick_check!=='ok'))throw Error('Banco local não passou na verificação de integridade.')
}
db.exec(`CREATE TABLE IF NOT EXISTS heroes(token TEXT PRIMARY KEY,data TEXT);
CREATE TABLE IF NOT EXISTS realm(id INTEGER PRIMARY KEY,data TEXT);
CREATE TABLE IF NOT EXISTS accounts(name TEXT PRIMARY KEY,salt TEXT,secret TEXT,recovery TEXT);
CREATE TABLE IF NOT EXISTS owners(token TEXT PRIMARY KEY,name TEXT)`)
const tables=['heroes','realm','accounts','owners']
// Modo PostgreSQL: o reino vive em memória e uma cópia inteira vai para o banco.
// Perder a conexão não derruba o jogo. Ele segue em memória e grava ao reconectar.
const persistent=!!(process.env.DATABASE_URL||process.env.PGHOST)
const writer=randomUUID()
let Client,client=null,loadedWriter=null,running=null,queued=null
const pause=ms=>new Promise(done=>setTimeout(done,ms))
let hurry=false,wake=()=>{}
function lost(c,error){
 if(client!==c)return
 client=null
 console.error('PostgreSQL desconectado. O jogo continua em memória:',error?.message||'conexão encerrada')
 c.end().catch(()=>{})
 reconnect()
}
async function open(){
 const c=new Client({connectionString:process.env.DATABASE_URL,keepAlive:true,connectionTimeoutMillis:5000,query_timeout:15000,statement_timeout:14000})
 c.on('error',error=>lost(c,error))
 c.on('end',()=>lost(c))
 try{
 await c.connect()
 const locked=(await c.query('SELECT pg_try_advisory_lock(881702) AS ok')).rows[0].ok
 return {c,locked}
 }catch(error){c.end().catch(()=>{});throw error}
}
async function reconnect(){
 let blocked=0
 for(let delay=1000;;delay=Math.min(delay*2,10000)){
 await Promise.race([pause(hurry?500:delay),new Promise(done=>{wake=done})])
 let c
 try{
 const attempt=await open();c=attempt.c
 if(!attempt.locked){
 // A trava da conexão antiga pode demorar a expirar.
 c.end().catch(()=>{})
 if(++blocked<8)continue
 console.error('Outro servidor assumiu este reino. Encerrando para não sobrescrever o progresso.')
 process.exit(1)
 }
 // Se outro processo gravou durante a queda, a nossa cópia ficou para trás.
 const current=(await c.query("SELECT snapshot->>'writer' AS writer FROM valdora_state WHERE id=1")).rows[0]?.writer??null
 if(current!==writer&&current!==loadedWriter){
 console.error('O reino foi gravado por outro servidor durante a queda. Encerrando para não sobrescrever o progresso.')
 process.exit(1)
 }
 client=c
 console.log('PostgreSQL reconectado')
 await checkpoint()
 return
 }catch(error){
 c?.end().catch(()=>{})
 console.error('PostgreSQL ainda indisponível:',error.message)
 }
 }
}
if(persistent){
 Client=(await import('pg')).default.Client
 const first=await open()
 if(!first.locked)throw Error('Outro servidor já controla este reino')
 client=first.c
 await client.query('CREATE TABLE IF NOT EXISTS valdora_state (id int primary key, snapshot jsonb, updated timestamptz default now())')
 const stored=(await client.query('SELECT snapshot FROM valdora_state WHERE id=1')).rows[0]?.snapshot
 if(stored){
 loadedWriter=stored.writer??null
 db.exec('BEGIN')
 for(const table of tables){
 db.exec('DELETE FROM '+table)
 for(const row of stored[table]){
 const keys=db.prepare('PRAGMA table_info('+table+')').all().map(c=>c.name)
 db.prepare('INSERT INTO '+table+' VALUES ('+keys.map(()=>'?')+')').run(...keys.map(k=>row[k]))
 }
 }
 db.exec('COMMIT')
 }
 console.log('PostgreSQL conectado')
}
async function write(){
 const c=client
 const json=JSON.stringify({writer,...Object.fromEntries(tables.map(t=>[t,db.prepare('SELECT * FROM '+t).all()]))})
 try{
 await c.query('INSERT INTO valdora_state VALUES (1,$1,now()) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot,updated=now()',[json])
 return true
 }catch(error){
 console.error('Falha no checkpoint:',error.message)
 // Sem SQLSTATE, a falha foi da conexão e não do comando.
 if(!/^[0-9A-Z]{5}$/.test(error.code||''))lost(c,error)
 return false
 }
}
// Nunca rejeita. Devolve false quando a cópia ainda não chegou ao banco.
// Pedidos feitos durante uma gravação compartilham a próxima, que já os inclui.
export function checkpoint(){
 if(!persistent)return
 if(!client)return Promise.resolve(false)
 if(running)return queued??=running.then(()=>{queued=null;return checkpoint()})
 running=write().finally(()=>{running=null})
 return running
}
// Gravação final. Insiste até conseguir: o prazo é de quem chama, porque uma
// consulta presa no banco não devolve o controle para conferir o relógio aqui.
export async function flush(){
 hurry=true;wake()
 while(persistent&&!await checkpoint())await pause(250)
}
// Atrás de um proxy, todos chegam com o IP dele. TRUST_PROXY=1 usa o endereço que
// o proxy acrescentou por último. Não ative se o jogo estiver exposto diretamente.
export function address(req){
 if(process.env.TRUST_PROXY==='1'){
 const last=String(req.headers['x-forwarded-for']||'').split(',').at(-1).trim()
 if(isIP(last))return last
 }
 return req.socket.remoteAddress
}
const sessions=new Map(),rates=new Map()
export function limit(key,max,period){
 const t=Date.now()
 let rec=rates.get(key)
 if(!rec||rec.end<t){rec={end:t+period,n:0};rates.set(key,rec)}
 return ++rec.n<=max
}
setInterval(()=>{for(const map of [sessions,rates])for(const [k,v] of map)if(v.end<Date.now())map.delete(k)},60000).unref()
function sid(req){return req.headers.cookie?.match(/(?:^|; *)valdora=([a-f0-9-]+)/)?.[1]}
export function user(req){
 const s=sessions.get(sid(req))
 return s?.end>Date.now()?s.name:null
}
// Consultado a cada /sync. Só bind() muda o dono, e ele limpa o que estava guardado.
const owned=new Map(),ownerOf=db.prepare('SELECT name FROM owners WHERE token=?')
export function owner(token){
 if(typeof token!=='string')return null
 let name=owned.get(token)
 if(name===undefined){name=ownerOf.get(token)?.name??null;if(owned.size>5000)owned.clear();owned.set(token,name)}
 return name??undefined
}
export function bind(token,name){owned.delete(token);if(name)db.prepare('INSERT INTO owners VALUES(?,?)').run(token,name)}
export async function account(req,res,body){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','no-store')
 const reply=data=>res.end(JSON.stringify(data))
 const {op,name:raw,password,code,token}=JSON.parse(body||'{}')
 const name=typeof raw==='string'?raw.trim().toLowerCase():''
 let current=user(req),recovery
 if(op==='logout'){sessions.delete(sid(req));current=null}
 if(op==='claim'&&current&&typeof token==='string'&&!owner(token)&&db.prepare('SELECT token FROM heroes WHERE token=?').get(token))bind(token,current)
 if(['register','login','recover'].includes(op)){
 if(!limit('auth'+address(req),20,60000))return reply({error:'Aguarde um minuto.'})
 if(!/^[a-z0-9_-]{3,24}$/.test(name)||typeof password!=='string'||password.length<10||password.length>128)return reply({error:'Use 3–24 letras ou números no usuário e 10–128 caracteres na senha.'})
 const old=db.prepare('SELECT * FROM accounts WHERE name=?').get(name)
 const salt=op==='login'&&old?old.salt:randomUUID()
 const secret=await derive(password,salt,64)
 if(op==='login'){
 if(!old||!timingSafeEqual(secret,Buffer.from(old.secret,'hex')))return reply({error:'Credenciais inválidas.'})
 }else{
 recovery=randomBytes(20).toString('hex')
 if(op==='register'){
 if(!db.prepare('INSERT OR IGNORE INTO accounts VALUES(?,?,?,?)').run(name,salt,secret.toString('hex'),hash(recovery)).changes)return reply({error:'Usuário indisponível.'})
 }else{
 if(typeof code!=='string'||!db.prepare('UPDATE accounts SET salt=?,secret=?,recovery=? WHERE name=? AND recovery=?').run(salt,secret.toString('hex'),hash(recovery),name,hash(code.trim())).changes)return reply({error:'Código inválido.'})
 for(const [k,v] of sessions)if(v.name===name)sessions.delete(k)
 }
 }
 const id=randomUUID()
 sessions.set(id,{name,end:Date.now()+86400000})
 res.setHeader('Set-Cookie','valdora='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400'+(process.env.SECURE_COOKIE==='1'?'; Secure':''))
 current=name
 }
 if(op!=='status')await checkpoint()
 const heroes=current?db.prepare('SELECT heroes.token AS token,heroes.data AS data FROM owners JOIN heroes USING(token) WHERE owners.name=?').all(current).map(h=>({token:h.token,name:JSON.parse(h.data).name})):[]
 reply({user:current,heroes,recovery,accountsOnly:process.env.ACCOUNTS_ONLY==='1'})
}
