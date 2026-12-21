// Economia do PvP e autoridade nas guildas.
import assert from 'node:assert/strict'
process.env.DB=':memory:'
delete process.env.PGHOST;delete process.env.DATABASE_URL
await import('./rules.js');await import('./awakening.js')
const {justice,duelReward}=await import('./life.mjs')
const {realm}=await import('./realm.mjs')
const {frontier}=await import('./frontier.mjs')
const {db}=await import('./storage.mjs')

// Duas contas trocando abates não criam ouro.
{
 const a={id:'a',name:'A',gold:30,bank:40,bounty:0},b={id:'b',name:'B',gold:10,bank:0,bounty:0}
 for(let i=0;i<4;i++)justice(a,b,i*60000,[])
 assert.equal(a.bounty,200)
 justice(b,a,300000,[])
 assert.equal(a.gold+a.bank,0);assert.equal(b.gold,80);assert.equal(a.bounty,0)
 assert.equal(duelReward(a,b,1000),true);assert.equal(duelReward(a,b,500000),false);assert.equal(duelReward(a,b,602000),true)
}
const players=new Map(),messages=[],save={run(){}}
const world=realm(db,players,[],messages,()=>{},()=>{},save,()=>{})
const hero=(id,name)=>{const p={id,name,job:0,race:0,level:1,hits:0,talents:[0,0,0],bag:Array(rules.items.length).fill(0),gold:0,room:0,x:0,y:0};players.set(id,p);world.prepare(p);return p}
const act=(p,op,extra={},t=1000)=>world.handle(p,{op,...extra},t)
const a=hero('a','Ari'),b=hero('b','Kai'),c=hero('c','Mira')
act(a,'found',{name:'Lobos'});act(c,'found',{name:'Corvos'});act(b,'join',{name:'Lobos'})
assert.deepEqual(world.view(a,1,false).guild.members.map(m=>m.name),['Ari','Kai'])
const lands=frontier(players,[],[],world,messages,()=>{},()=>{},()=>{})
assert.match(lands.act(b,{op:'war',id:'Corvos'},1),/líder/)
assert.match(act(b,'guildKick',{id:'a'}),/líder/)
assert.equal(lands.act(a,{op:'war',id:'Corvos'},1),'Guerra declarada.')
// Expulsão vale também para quem está desconectado e impede a volta por 24 h.
players.delete('b');act(a,'guildKick',{id:'b'})
assert.equal(b.guild,'Lobos');players.set('b',b);world.prepare(b);assert.equal(b.guild,'')
assert.match(act(b,'join',{name:'Lobos'}),/expulso/)
assert.match(act(b,'join',{name:'Lobos'},1000+86400001),/entrou/)
act(a,'guildLead',{id:'b'});assert.equal(world.view(b,1,false).guild.leader,true)
act(b,'guildLock');const d=hero('d','Nilo');assert.match(act(d,'join',{name:'Lobos'}),/fechada/)
// Guildas salvas antes desta versão não têm nomes: eles aparecem no próximo login.
delete world.data.guilds[0].names
assert.equal(world.view(b,1,false).guild.members[0].name,null)
world.prepare(b);assert.equal(world.view(b,1,false).guild.members[0].name,'Kai')
console.log('Recompensas sem criação de ouro, liderança, expulsão e guilda fechada OK')
process.exit()
