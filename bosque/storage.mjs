import {DatabaseSync} from 'node:sqlite'
import {randomUUID,randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
const derive=promisify(scrypt)
const hash=s=>createHash('sha256').update(s).digest('hex')
export const db=new DatabaseSync(process.env.DATABASE_URL||process.env.PGHOST?':memory:':process.env.DB||'valdora.sqlite')
db.exec(`CREATE TABLE IF NOT EXISTS heroes(token TEXT PRIMARY KEY,data TEXT);
CREATE TABLE IF NOT EXISTS realm(id INTEGER PRIMARY KEY,data TEXT);
CREATE TABLE IF NOT EXISTS accounts(name TEXT PRIMARY KEY,salt TEXT,secret TEXT,recovery TEXT);
CREATE TABLE IF NOT EXISTS owners(token TEXT PRIMARY KEY,name TEXT)`)
const tables=['heroes','realm','accounts','owners']
let client,flight=Promise.resolve()
if(process.env.DATABASE_URL||process.env.PGHOST){
 const {Client}=await import('pg')
 client=new Client({connectionString:process.env.DATABASE_URL})
 await client.connect()
 if(!(await client.query('SELECT pg_try_advisory_lock(881702) AS ok')).rows[0].ok)throw Error('Outro servidor já controla este reino')
 await client.query('CREATE TABLE IF NOT EXISTS valdora_state (id int primary key, snapshot jsonb, updated timestamptz default now())')
 const stored=(await client.query('SELECT snapshot FROM valdora_state WHERE id=1')).rows[0]?.snapshot
 if(stored){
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
export function checkpoint(){
 if(!client)return
 const json=JSON.stringify(Object.fromEntries(tables.map(t=>[t,db.prepare('SELECT * FROM '+t).all()])))
 flight=flight.catch(()=>{}).then(()=>client.query('INSERT INTO valdora_state VALUES (1,$1,now()) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot,updated=now()',[json]))
 return flight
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
export const owner=token=>typeof token==='string'?db.prepare('SELECT name FROM owners WHERE token=?').get(token)?.name:null
export function bind(token,name){if(name)db.prepare('INSERT INTO owners VALUES(?,?)').run(token,name)}
export async function account(req,res){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','no-store')
 const reply=data=>res.end(JSON.stringify(data))
 let body=''
 for await(const bytes of req){body+=bytes;if(body.length>3000)return reply({error:'Solicitação inválida'})}
 const {op,name:raw,password,code,token}=JSON.parse(body||'{}')
 const name=typeof raw==='string'?raw.trim().toLowerCase():''
 let current=user(req),recovery
 if(op==='logout'){sessions.delete(sid(req));current=null}
 if(op==='claim'&&current&&typeof token==='string'&&!owner(token)&&db.prepare('SELECT token FROM heroes WHERE token=?').get(token))bind(token,current)
 if(['register','login','recover'].includes(op)){
 if(!limit('auth'+req.socket.remoteAddress,20,60000))return reply({error:'Aguarde um minuto.'})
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
 reply({user:current,heroes,recovery})
}
