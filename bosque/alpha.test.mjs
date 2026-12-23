import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {randomUUID} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import {prepare,drop,frontier} from './frontier.mjs'
const PORT=3398,DB=mkdtempSync(tmpdir()+'/valdora-test-')+'/data'
let server
async function boot(){
 server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB,PORT},stdio:'inherit'})
 for(let i=0;i<100;i++){assert.equal(server.exitCode,null);try{if((await fetch('http://127.0.0.1:'+PORT+'/ready')).ok)return}catch{}await wait(100)}throw Error('Servidor não ficou pronto')
}
async function shutdown(){
 const done=once(server,'exit');server.kill();await done
}
let cookie=''
async function call(body,path='sync',session=''){
 const res=await fetch('http://127.0.0.1:'+PORT+'/'+path,{method:'POST',headers:{cookie:session},body:JSON.stringify(body)})
 if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
 assert.equal(res.status,200);return res.json()
}
const hero=name=>({create:{name,job:1,race:0,hair:0,skin:0,color:1}})
const me=d=>d.players.find(a=>a.id===d.id)
try{
 await boot()
 const name=randomUUID().slice(0,10),password=randomUUID()
 let a=await call({op:'register',name,password},'account')
 assert(a.recovery)
 let d=await call(hero('Nova'),'sync',cookie)
 const token=d.token
 assert(!(await call({token})).id)
 const old=cookie
 const recovered=await call({op:'recover',name,password:password+'x',code:a.recovery},'account')
 assert.equal(recovered.heroes[0].token,token)
 assert(!(await call({token},'sync',old)).id)
 assert((await call({op:'recover',name,password,code:a.recovery},'account')).error)
 const act=async(op,i,id)=>call({token,action:{op,i,id}},'sync',cookie)
 const id=me(d).pack[0].id
 assert.equal(me(await act('equip',0,id)).worn[0],id)
 assert.equal(me(await act('socket',0,id)).pack[0].sockets.length,1)
 assert.equal(me(await act('enchant',1,id)).pack[0].charm,1)
 await shutdown();await boot()
 a=await call({op:'login',name,password:password+'x'},'account')
 assert.equal(a.heroes[0].token,token)
 assert.equal(me(await act('road',8)).worn[0],id)
 console.log('Conta, isolamento, recuperação, equipamento e reinício OK')
 const tokens=[]
 for(let i=0;i<10;i++)tokens.push((await call(hero('Arena'+i))).token)
 for(let n of [1,2,5]){
 const group=tokens.slice(0,2*n)
 for(let token of group)await call({token,action:{op:'queue',i:n}})
 await wait(150)
 d=await call({token:group[0]})
 assert.equal(d.players.length,n*2)
 assert.equal(d.players.filter(p=>p.team===0).length,n)
 assert.equal(me(d).room,14)
 for(let i=0;i<7;i++){await wait(960);for(let j=0;j<group.length;j+=2)d=await call({token:group[j]})}
 assert.equal(me(d).room,0)
 assert(d.front.ranking.some(a=>a.points>1000))
 console.log('Arena',n,'x',n,'e ranking OK')
 }
}finally{if(server?.exitCode===null)server.kill()}
const player={job:0,level:10,race:0,talents:[0,0,0],hits:0,bag:Array(20).fill(100),gold:10000,room:0,guild:'Lua',id:'1'}
prepare(player)
const world={data:{guilds:[{name:'Lua',members:['1']},{name:'Sol',members:[]}],castles:['Sol','']}},mobs=[],nodes=[]
const f=frontier(new Map([[1,player]]),mobs,nodes,world,[],()=>{},()=>{},()=>{})
for(let slot=0;slot<6;slot++){
 drop(player,0,slot);let item=player.pack.at(-1);item.set=1
 f.act(player,{op:'equip',id:item.id})
 for(let i=0;i<16;i++)f.act(player,{op:'refine',id:item.id})
 assert.equal(item.plus,15)
}
assert.equal(rules.loadout(player).sets[1],6)
f.act(player,{op:'war',id:'Sol'})
f.act(player,{op:'road',i:10});player.x=-110;player.last=0
for(let i=0;i<245;i++){player.last=i*50;f.tick(player.last)}
assert.equal(world.data.castles[0],'Lua')
f.tick(490000);assert(mobs.some(a=>a.raid));f.tick(601000);assert(!mobs.some(a=>a.raid))
console.log('Refino, conjunto, conquista e invasão OK')
