import assert from 'node:assert/strict'
import './rules.js';import './awakening.js';import './rites.js';import './attributes.js';import './lands.js';import './isles.js';import './jade.js';import './terra.js';import './umbra.js';import './mountains.js';import './deep.js';import './sky.js';import './abyss.js'
import {livingLibrary,placements} from './library-world.mjs'
const S={riddles:{seed:101}},l=livingLibrary({data:S,earn:(p,x)=>p.xp+=x,save(){}})
const p={room:0,x:0,y:0,hp:100,gold:0,xp:0},q={...p}
const find=id=>placements.find(b=>b.id===id)
const go=(p,id)=>{const {room,x,y}=find(id);Object.assign(p,{room,x,y})}
const open=(p,id,t=1000)=>l.action(p,{op:'libraryOpen',id},t)
const read=(p,id)=>{go(p,id);return open(p,id).book}
const say=(p,id,answer,t=10000)=>l.action(p,{op:'librarySolve',id,answer},t)
assert.equal(placements.length,26);assert.equal(new Set(placements.map(b=>b.id)).size,26)
for(const b of placements){assert(rules.isCapital(b.room)?rules.capital(b.room).open(b.x,b.y):rules.realm(b.room)?.open(b.x,b.y)??!rules.peakAt(b.x,b.y),b.id)}
assert.equal(l.view(p).total,24);assert.equal(l.view(p).read.length,0);assert(!l.view(p).near.some(b=>b.id==='aur-1'))
assert.match(open(p,'aur-1').note,/Aproxime/);assert.match(l.action(p,{op:'libraryRecall',id:'aur-1'},0).note,/não encontrou/)
go(p,'aur-1');p.down=true;assert.match(open(p,'aur-1').note,/Não é possível/);p.down=false
const sol=read(p,'aur-1');assert.equal(sol.pages.length,2);assert(read(q,'aur-1'));assert.equal(l.view(q).read.length,1);assert.equal(l.view(p).read.length,1)
const forge=read(p,'for-1'),root=read(p,'raiz-1'),cat=read(p,'perdida-1')
assert(cat.pages[0].includes('SOL, FORJA, RAÍZES'));assert.equal(l.view(p).read.length,4);assert.equal(l.view(q).read.length,1)
const ans=[sol.pages[1].match(/selo do Sol: (\p{L}+)\./u)[1],forge.pages[1].match(/responde por (\p{L}+)\./u)[1],root.pages[1].match(/Raízes: (\p{L}+)\./u)[1]].join(' ')
assert.equal(l.action(p,{op:'libraryRecall',id:'aur-1'},0).book.title,sol.title)
assert.match(say(p,'selo',ans).note,/Aproxime/);go(p,'selo');assert(open(p,'selo').altar.ready);assert.match(say(p,'selo','errado').note,/estremecem/);assert.match(say(p,'selo',ans,11000).note,/cinco segundos/);assert(say(p,'selo',ans,16000).altar.solved);assert.equal(p.gold,400);assert.equal(p.xp,1000);assert.match(say(p,'selo',ans,23000).note,/já abriu/);assert.equal(p.gold,400)
const a=read(p,'mar-1'),b=read(p,'atlan');read(p,'abyss-1');const locked=read(p,'abyss-2');assert(locked.pages[1].includes('???'))
go(p,'mares');assert(!open(p,'mares').altar.ready);assert.match(say(p,'mares','qualquer coisa',24000).note,/faltam/)
p.abyssWords={heard:rules.abyss.dialect.glyphs.slice()};const translated=l.action(p,{op:'libraryRecall',id:'abyss-2'},0).book;assert(!translated.pages[1].includes('???'))
const answer=[a.pages[0].match(/língua: (\p{L}+)\./u)[1],b.pages[1].match(/sentido de (\p{L}+)\./u)[1],translated.pages[1].match(/parcial: (\p{L}+)\./u)[1]].join(' ')
assert(open(p,'mares').altar.ready);assert(say(p,'mares',answer,30000).altar.solved);assert(p.libraryTitle);assert.equal(p.gold,900);assert.equal(p.xp,2400);assert.equal(l.view(p).solved,2)
const restarted=livingLibrary({data:S,earn(){throw Error('duplicated')},save(){}}),persisted=JSON.parse(JSON.stringify(p));assert.equal(restarted.view(persisted).solved,2);assert.equal(restarted.action(persisted,{op:'libraryRecall',id:'aur-1'},0).book.pages[1],sol.pages[1]);assert.match(restarted.action(persisted,{op:'librarySolve',id:'mares',answer},30000).note,/já abriu/)
console.log('Biblioteca Viva: 24 livros em 26 pontos válidos, leitura por proximidade, releitura, tradução, mistérios, isolamento e recompensas únicas OK')
