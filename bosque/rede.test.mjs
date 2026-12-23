// Rede: atualização incremental, privacidade entre jogadores, proxy e arquivos.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'
import {DatabaseSync} from 'node:sqlite'
import './delta.js'
import './walk-motion.js'

// Aplicar o patch tem que reproduzir a resposta completa, inclusive remoções.
{
 const first={id:'a',now:1,war:{x:1,y:[1]},casting:null,note:'oi',players:[{id:'a',hp:5,down:9},{id:'b',hp:7}],mobs:[{id:'m',h:3}],nodes:[]}
 const second={id:'a',now:2,war:null,casting:{k:1},players:[{id:'a',hp:4}],mobs:[{id:'m',h:3},{id:'n',h:1}],nodes:[]}
 const client=stateDelta.client()
 client.read({...first,rev:1})
 const patch=stateDelta.diff(stateDelta.snapshot(first),stateDelta.snapshot(second),second)
 assert.deepEqual(client.read(JSON.parse(JSON.stringify({id:'a',rev:2,patch}))),second)
 assert.equal(client.seen,2)
 assert.equal(stateDelta.snapshot({mobs:[{id:'x'},{id:'x'}]}).unique,false)
}
// Também na mesma ordem. Entradas, saídas e trocas de lugar sorteadas com semente fixa.
{
 let seed=7;const rnd=n=>(seed=seed*16807%2147483647)%n
 const world=()=>{
  const rows=Array.from({length:12},(_,i)=>({id:'h'+i,hp:rnd(3)})).filter(()=>rnd(3))
  if(!rnd(3))rows.sort(()=>rnd(3)-1)
  return {id:'a',players:rows,mobs:rows.slice(rnd(4)).reverse(),nodes:[]}
 }
 const client=stateDelta.client();let old=world();client.read({...old,rev:1})
 for(let i=0;i<500;i++){
  const now=world(),patch=stateDelta.diff(stateDelta.snapshot(old),stateDelta.snapshot(now),now)
  assert.deepEqual(client.read(JSON.parse(JSON.stringify({id:'a',rev:i,patch}))),now)
  old=now
 }
}
// O texto pronto e o patch comparado dizem o mesmo, com linhas em JSON ou em pedaços, e keep mantém o que já foi.
{
 const one={id:'a',v:{a:1,b:[1],c:'ç"'},w:3,adventure:{x:1},players:[{id:'a',hp:1,bag:[1,2]},{id:'b',hp:2}],mobs:[],nodes:[]},two={id:'a',v:{a:1,b:[2]},w:4,adventure:{x:9},players:[{id:'b',hp:3,novo:null},{id:'a',hp:1,bag:[1,3]}],mobs:[{id:'m',x:1.5}],nodes:[]}
 const own=row=>row.id==='a'?stateDelta.keys(row):JSON.stringify(row),A=stateDelta.snapshot(one,own),B=stateDelta.snapshot({...two,adventure:stateDelta.keep},own,A)
 const next=stateDelta.apply(structuredClone(one),JSON.parse(stateDelta.encode(A,B,two)))
 assert.deepEqual(next,{...two,adventure:one.adventure});assert.deepEqual(stateDelta.apply(structuredClone(one),stateDelta.diff(stateDelta.snapshot(one),stateDelta.snapshot(two),two)),two)
 assert.equal(stateDelta.encode(B,stateDelta.snapshot({...two,adventure:stateDelta.keep},own,B),two),'{"set":{},"part":{},"drop":[],"lists":{},"once":{}}')
}
// Quem anda a pé interpola entre amostras. Viagem salta e nada passa do último ponto.
{
 const walk=walkMotion.create()
 walk.ingest([{id:'a',x:0,y:0}],1000);walk.ingest([{id:'a',x:10,y:0}],1100)
 const {x}=walk.get('a',1130);assert(x>0&&x<10)
 assert.equal(walk.get('a',5000).x,10);assert.equal(walk.get('a',5000).energy,0)
 walk.ingest([{id:'a',x:900,y:0}],1200);assert.equal(walk.get('a',1210).x,900);assert.equal(walk.get('a',1210).energy,0)
}

const PORT=3431,home='http://127.0.0.1:'+PORT
const folder=mkdtempSync(tmpdir()+'/valdora-rede-')
// Iniciado de outra pasta de propósito: os arquivos não dependem do diretório atual.
const start=()=>spawn(process.execPath,[import.meta.dirname+'/server.mjs'],{cwd:folder,env:{...process.env,DB:folder+'/t.sqlite',PORT,TRUST_PROXY:'1'},stdio:'inherit'})
let server=start()
async function ready(){for(let i=0;i<100;i++){assert.equal(server.exitCode,null);try{if((await fetch(home+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não ficou pronto')}
const post=(url,body,headers)=>fetch(home+url,{method:'POST',headers,body:JSON.stringify(body)})
const sync=async(token,args={})=>(await post('/sync',{token,...args})).json()
const make=async name=>(await sync(null,{create:{name,job:2,race:1,skin:0,hair:1,color:2}})).token
const sorted=d=>({...d,...Object.fromEntries(['players','mobs','nodes'].map(k=>[k,[...d[k]].sort((a,b)=>a.id<b.id?-1:1)]))})
try{
 await ready()
 for(const url of ['/','/?ref=convite','/game.js?v=2','/delta.js','/walk-motion.js'])assert.equal((await fetch(home+url)).status,200,url)
 assert.equal((await fetch(home+'/server.mjs')).status,404)

 const a=await make('Ari'),b=await make('Kai')
 const seenByA=await sync(a),kai=seenByA.players.find(p=>p.id!==seenByA.id)
 for(const secret of ['gold','bank','xp','lore','quest','stock','practice','talents','attributes','vault','last','cd','mp','duels'])assert(!(secret in kai),secret+' vazou')
 assert(kai.maxHp>0&&kai.reach>0&&kai.bag.every(n=>n===0||n===1))
 assert('gold' in seenByA.players.find(p=>p.id===seenByA.id))

 const client=stateDelta.client()
 let raw=await sync(a,{seen:client.seen})
 assert(!raw.patch);client.read(raw)
 let full=0,small=0
 for(let i=0;i<25;i++){
 await sync(b,{x:20+i,y:-i*2})
 raw=await sync(a,{seen:client.seen,x:i,y:10,...(i===8?{recipe:0}:i===12?{k:4}:{})})
 assert(raw.patch,'deveria ser incremental')
 const got=client.read(raw)
 small+=JSON.stringify(raw).length;full+=JSON.stringify(got).length
 if(i===8)assert.equal(got.note,'+1 Lingote')
 if(i===9)assert.equal(got.note,undefined)
 // Compara com a resposta completa pedida logo em seguida, no que não muda com o tempo.
 const {mobs,nodes,realm,adventure,story}=sorted(await sync(a))
 const mine=sorted(got)
 assert.deepEqual(mine.nodes.map(n=>n.id),nodes.map(n=>n.id));assert.deepEqual(mine.mobs.map(n=>n.id),mobs.map(n=>n.id))
 assert.deepEqual(mine.realm.guilds,realm.guilds);assert.deepEqual(mine.adventure.balance,adventure.balance);assert.deepEqual(mine.story.objectives,story.objectives)
 await wait(30)
 }
 assert(small<full/10,'incremental '+small+' x completo '+full)
 // Resposta perdida: a revisão não bate e o servidor reenvia tudo.
 assert(!(await sync(a,{seen:client.seen-1})).patch)

 // Sair do alcance e voltar não muda a ordem em relação à resposta completa.
 const c=await make('Mira'),order=d=>d.players.map(p=>p.id)
 server.kill('SIGTERM');await new Promise(done=>server.on('exit',done))
 const db=new DatabaseSync(folder+'/t.sqlite')
 const place=(token,x)=>db.prepare("UPDATE heroes SET data=json_set(data,'$.x',?,'$.gx',?,'$.y',0,'$.gy',0) WHERE token=?").run(x,x,token)
 place(a,-700);place(b,335);place(c,-690);db.close()
 server=start();await ready()
 for(const t of [a,b,c])await sync(t)
 const near=stateDelta.client();near.read(await sync(a,{seen:0}))
 const look=async()=>{const d=near.read(await sync(a,{seen:near.seen}));return order(d)}
 assert.equal((await look()).length,2,'Kai deveria estar fora do alcance')
 let back=[]
 for(let i=0;i<60&&back.length<3;i++){await sync(b,{x:200,y:0});await sync(c);await wait(50);back=await look()}
 assert.equal(back.length,3,'Kai deveria ter voltado ao alcance')
 assert.deepEqual(back,order(await sync(a)))

 // O limite por IP usa o endereço que o proxy informou.
 const login=(ip,i)=>post('/account',{op:'login',name:'conta'+i,password:'x'.repeat(12)},{'X-Forwarded-For':'9.9.9.9, '+ip}).then(r=>r.json())
 let last;for(let i=0;i<21;i++)last=await login('10.0.0.1',i)
 assert.equal(last.error,'Aguarde um minuto.')
 assert.equal((await login('10.0.0.2',99)).error,'Credenciais inválidas.')
 assert.equal((await fetch(home+'/sync',{method:'POST',body:'{'})).status,400)
}finally{server.kill()}
console.log('Rede: incremental, privacidade, proxy, endereços e suavização OK')
