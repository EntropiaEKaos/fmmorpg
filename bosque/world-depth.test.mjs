import assert from 'node:assert/strict'
import './rules.js';import './awakening.js';import './rites.js';import './attributes.js';import './lands.js';import './isles.js';import './jade.js';import './terra.js';import './umbra.js';import './mountains.js';import './deep.js';import './sky.js';import './abyss.js';import './rifts.js'
import {archivePlacements,livingLibrary,libraryAccess,ARCHIVE_ROOM} from './library-world.mjs'
import {vigilTown,livingWorld} from './living-world.mjs'
import {cityTrade} from './city-trade.mjs'
import {life} from './life.mjs'
const time=Date.UTC(2026,11,28),data={riddles:{seed:101}},players=new Map(),saved=[]
let t=time
const make=(id,have=true)=>({id,account:id,room:0,x:0,y:0,last:t,hp:200,level:30,gold:0,xp:0,library:{solved:have?['selo']:[],read:have?['perdida-2']:[]}})
const a=make('a'),b=make('b'),c=make('c',false)
for(const p of [a,b,c])players.set(p.id,p)
const setup=()=>livingLibrary({data,players,account:p=>p.account,earn:(p,n)=>p.xp+=n,save:p=>saved.push(p.id),persist:()=>saved.push('atomic')})
let library=setup()
const pos=(p,id)=>{const o=archivePlacements.find(o=>o.id===id);Object.assign(p,{room:o.room,x:o.x,y:o.y,last:t})}
const act=(p,id,op='libraryOpen',answer)=>library.action(p,{id,op,answer},t)
assert(!library.view(c).near.some(o=>o.id==='archive-gate'));pos(c,'archive-gate');assert.match(act(c,'archive-gate','librarySolve','any').note,/relato/)
for(const p of [a,b]){
 pos(p,'archive-inscription');const book=act(p,'archive-inscription').book;const word=book.pages[0].match(/é (\p{L}+)\./u)[1]
 assert(!libraryAccess(p));pos(p,'archive-gate');assert(act(p,'archive-gate').altar.ready);assert.match(act(p,'archive-gate','librarySolve','errado').note,/imóvel/)
 t+=5001;p.last=t;assert(act(p,'archive-gate','librarySolve',word).close);assert.equal(p.room,ARCHIVE_ROOM)
 pos(p,'archive-relic');assert.match(act(p,'archive-relic').note,/Lanterna/);assert.equal(p.gold,300)
 assert.match(act(p,'archive-relic').note,/já/);assert.equal(p.gold,300)
}
pos(a,'archive-west');assert.match(act(a,'archive-west').note,/20 segundos/)
pos(a,'archive-east');assert.match(act(a,'archive-east').note,/20 segundos/);assert(!a.libraryChain.twin)
pos(a,'archive-west');act(a,'archive-west');pos(b,'archive-east');b.account='a';assert.match(act(b,'archive-east').note,/segunda|segundo/);assert(!a.libraryChain.twin)
b.account='b';a.last=t;b.last=t;assert.match(act(b,'archive-east').note,/relíquia dupla/);assert(a.libraryChain.twin&&b.libraryChain.twin);assert(saved.includes('atomic'));assert.equal(a.gold,750);assert.equal(b.gold,750)
library=setup();pos(a,'archive-west');act(a,'archive-west');pos(b,'archive-east');act(b,'archive-east');assert.equal(a.gold,750);assert.equal(b.gold,750)
pos(a,'archive-exit');assert(act(a,'archive-exit').close);assert.equal(a.room,0)
const M=rules.mythic,week=604800000
for(let g=1;g<=10;g++){
 const route=M.route(g,time)
 assert.deepEqual(route,M.route(g,time+86400000*6));assert.notEqual(route.hall,M.route(g,time+week).hall)
 assert.notEqual(M.theme(g,time),M.theme(g,time+week))
 assert.notEqual(M.prize(g,time).bonus,M.prize(g,time+week).bonus)
}
const towns=new Set()
for(let i=0;i<8;i++){const z=vigilTown(time+i*86400000);towns.add(z.room);if(rules.isCapital(z.room))for(const [x,y] of [[-24,-30],[24,-26],[0,28],[0,-20],[0,0]])assert(rules.capital(z.room).open(z.x+x,z.y+y),z.label)}
assert.equal(towns.size,8)
const market=cityTrade(data);market.effect(3,'caravan','success',time);assert.equal(market.local(3,time).pct,-15);market.effect(3,'defense','win',time);assert.equal(market.local(3,time).pct,-20)
market.effect(3,'caravan','raid',time);assert.equal(market.local(3,time).pct,5);assert.equal(market.local(4,time).pct,0)
const shopper={room:3,gold:100,bag:Array(30).fill(0)}
life(shopper,{op:'shop',item:6,qty:5},()=>{},()=>{},[],market.local(3,time).pct);assert.equal(shopper.gold,45);assert.equal(shopper.bag[6],5)
assert.equal(cityTrade(JSON.parse(JSON.stringify(data))).local(3,time).pct,5)
market.effect(3,'caravan','rescued',time);assert.equal(market.local(3,time).pct,-15)
assert.equal(market.local(3,time+15*60000).pct,0)
console.log('Arquivo Velado, cooperação sem duplicação ou mesma conta, rotação de 10 graus e 8 cidades, comércio localizado e persistido OK')
