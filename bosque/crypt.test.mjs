import assert from 'node:assert/strict'
import {cryptRuns,rootLanternRecipe} from './crypt.mjs'
const t0=10_000
const create=(id,squad=null,level=3)=>({id,squad,level,hp:100,last:t0,room:3,x:22,y:84,bag:Array(22).fill(5)})
const setup=(...group)=>{
 const players=new Map(group.map(p=>[p.id,p])),saves=[],damaged=[]
 const svc=cryptRuns({players,stop:p=>{p.gx=p.x;p.gy=p.y},hub:p=>{p.down=0;p.hp=100},save:p=>saves.push(JSON.stringify(p)),damage:(p,n)=>{damaged.push(p.id);p.hp-=n}})
 return {svc,saves,damaged}
}
function moved(p,{x,y},t){Object.assign(p,{x,y,last:t})}
function killed(s,p,t){const a=s.boss(p);a.h=0;s.hit(p,a,t)}
{
 const p=create('solo'),q=create('other'),newbie=create('new',null,2)
 const {svc:s,saves,damaged}=setup(p,q,newbie)
 assert.match(s.action(p,'cryptForge',t0),/Conclua/)
 assert.match(s.action(newbie,'cryptStart',t0),/nível 3/)
 assert.match(s.action(p,'cryptStart',t0),/aprendizado solo/)
 assert.ok(p.room>=2000);s.recover(p);assert.ok(p.room>=2000)
 assert.equal(s.boss(q),undefined);assert.equal(s.view(q,t0).active,null)
 assert.match(s.action(q,'cryptRoot',t0,0),/não está/)
 const [a,b]=s.view(p,t0).active.roots
 assert.match(s.action(p,'cryptRoot',t0,0),/Aproxime/)
 moved(p,a,t0+2000);assert.match(s.action(p,'cryptRoot',t0+2000,0),/Corra/)
 moved(p,b,t0+3000);assert.match(s.action(p,'cryptRoot',t0+3000,1),/Raízes separadas/)
 assert.equal(s.boss(p).barrier,false)
 killed(s,p,t0+3500);assert.equal(s.view(p,t0).active.stage,2)
 const {lanterns:[lamp],nextPulse:ts}=s.view(p,t0).active
 moved(p,lamp,ts);s.tick(ts);assert.equal(s.boss(p).barrier,false)
 const next=s.view(p,ts).active
 assert.notEqual(next.lanterns[0].y,lamp.y)
 p.last=next.nextPulse;s.tick(next.nextPulse);assert.equal(s.boss(p).barrier,true)
 p.last=s.view(p,ts).active.nextPulse;s.tick(p.last);assert.equal(s.boss(p).barrier,false)
 killed(s,p,p.last+200);assert.equal(s.view(p,p.last).active.won,true)
 assert.equal(p.cryptRecord.title,'Vigia das Raízes')
 assert.equal(damaged.length>=1,true)
 assert.match(s.action(p,'cryptLeave',p.last+500),/Vila do Cedro/)
 assert.match(s.action(p,'cryptForge',p.last+500),/fabricada e equipada/)
 for(const [i,q] of Object.entries(rootLanternRecipe))assert.equal(p.bag[i],5-q)
 assert.match(s.action(p,'cryptForge',p.last+510),/já foi/)
 assert.equal(p.cryptLantern,true)
 assert.match(s.action(p,'cryptLook',p.last+600),/guardada/)
 assert.ok(saves.some(x=>JSON.parse(x).cryptRecord?.lantern))
}
{
 const a=create('a','party'),b=create('b','party'),c=create('c','party')
 const {svc:s}=setup(a,b,c)
 s.action(a,'cryptStart',t0)
 assert.equal(a.room,b.room);assert.equal(a.room,c.room)
 const [x,y]=s.view(a,t0).active.roots
 moved(a,x,t0+1000);s.action(a,'cryptRoot',t0+1000,0)
 moved(a,y,t0+1200);s.action(a,'cryptRoot',t0+1200,1)
 assert.equal(s.boss(a).barrier,true)
 moved(b,x,t0+1250);s.action(b,'cryptRoot',t0+1250,0)
 assert.equal(s.boss(a).barrier,false)
 killed(s,a,t0+1300)
 const {lanterns:[l,r],nextPulse}=s.view(a,t0).active
 moved(a,l,nextPulse);moved(b,r,nextPulse);c.last=nextPulse
 s.tick(nextPulse);assert.equal(s.boss(a).barrier,false)
 killed(s,c,nextPulse+200);assert.ok([a,b,c].every(p=>p.cryptRecord.best.group>0))
}
{
 const p=create('exit')
 const {svc:s}=setup(p)
 s.action(p,'cryptStart',t0)
 const {svc:rebooted}=setup(p)
 rebooted.recover(p);assert.equal(p.room,3)
}
console.log('Cripta: acesso, duas instâncias, raízes solo/trio, pulsos simultâneos, saída, receita única e recuperação após reinício OK')
{
 const p=create('oracle'),{svc:s}=setup(p)
 assert.match(s.action(p,'cryptStart',t0,'abyss'),/fragmento/)
 p.ecos={key:10,shards:1};p.cryptRecord={title:'Vigia das Raízes'}
 s.action(p,'cryptStart',t0,'abyss')
 assert.equal(p.ecos.shards,0)
 assert.equal(s.boss(p).max,284)
 killed(s,p,t0+500)
 killed(s,p,t0+1000)
 assert.equal(s.view(p,t0+1200).active.stage,3)
 assert.equal(s.boss(p).barrier,false)
 killed(s,p,t0+1500)
 assert.equal(p.cryptRecord.abyss,10)
 assert.equal(p.gold,150)
}
