import assert from 'node:assert/strict'
import {atlas} from './atlas.mjs'
import './rules.js'
import './awakening.js'
import {createEcos} from './ecos.mjs'
const make=id=>({id,name:'Hero'+id,x:0,y:0,hp:100,gold:200,level:3,bag:Array(20).fill(0),pack:[],worn:Array(6).fill(null),crafts:1})
const p=make(1),q=make(2),players=new Map([[1,p],[2,q]])
const data={guilds:[]}
let t=6000000
let game=createEcos(data,players)
game.tick(t)
const command=(key,h=p)=>game.menu(h,t+=400,key).note
const find=kind=>game.visible().find(a=>a.kind===kind)
command('seal')
assert.equal(p.ecos.seals.length,0)
const scout=find('batedor')
p.x=q.x=scout.x;p.y=q.y=scout.y
scout.h=50
command('tamebatedor')
assert.equal(p.familiar,0)
game.hit(q,scout,t,10)
scout.h=0;game.hit(p,scout,t,50)
assert.ok(find('chefe'))
assert.equal(q.ecos.shards,2)
command('seal')
command('fire0')
const boss=find('chefe')
game.damage(p,boss,t,10)
assert.equal(boss.root,t+5000)
command('forge')
assert.equal(p.ecos.stage,0)
t+=6100
command('forge')
assert.equal(p.ecos.stage,1)
assert.equal(p.ecos.shards,0)
t+=9000;p.job=0;p.race=0;p.practice=Array(9).fill(0);p.talents=[0,0,0];p.mp=50;command('spec0');command('save0');command('spec1');command('load0')
assert.equal(p.ecos.secondary,0)
data.ecos=JSON.parse(JSON.stringify(data.ecos))
game=createEcos(data,players)
game.tick(t)
assert.ok(find('chefe'))
assert.ok(!find('batedor'))
t=6840000;game.tick(t)
assert.ok(find('retomada'))
assert.ok(!find('batedor'))
command('flag0');command('flag1')
assert.equal(p.ecos.side,0)
command('supply')
assert.equal(p.ecos.shards,0)
p.x=q.x=p.y=q.y=0
for(let i=3;i<=10;i++)players.set(i,make(i))
for(const h of players.values())command('raid',h)
for(let j=0;j<6;j++)for(const h of players.values())command('strike'+((h.id-1)%2),h)
assert.equal(data.ecos.raid,undefined)
assert.equal(p.ecos.shards,5)
command('start')
for(let j=0;j<3;j++)command('abyss0')
assert.equal(p.ecos.key,2)
command('supply')
assert.equal(data.ecos.war.supply[0],4)
command('siege01')
assert.equal(data.ecos.war.points[0].h,12)
t+=31000;command('siege01')
assert.equal(data.ecos.war.points[0].h,12)
const lands=atlas(data,players,()=>{})
lands.tick(t+60000)
assert.equal(data.ecos.war.points[0].h,5)
p.down=1
command('spec1')
assert.equal(p.ecos.secondary,0)
console.log('Ecos: fases, captura, persistência, builds, cerco, chave e dez heróis OK')
p.down=0
p.guild=q.guild='Bosque'
data.guilds.push({name:p.guild,members:[p.id,q.id]})
for(let i=0;i<4;i++)command('give')
command('build',q)
assert.equal(data.guilds[0].hall.level,0)
command('build')
assert.equal(data.guilds[0].hall.level,1)
p.bag[0]=2
command('smith')
assert.equal(p.bag[3],1)
p.pack=[{id:'item',slot:0,set:1,rank:2,kind:1}]
p.worn[0]='item'
command('style0')
assert.equal(p.visual[0].rank,2)
command('save0')
p.pack=[];p.worn[0]=null
assert.match(command('load0'),/mochila/)
assert.equal(p.worn[0],null)
p.room=5;p.house=3
command('plant')
command('crop')
assert.equal(p.bag[1],0)
t+=120001;command('crop')
assert.equal(p.bag[1],2)
console.log('Sede, autoridade, visuais, peças ausentes e colheita OK')
