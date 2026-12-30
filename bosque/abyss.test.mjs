import assert from 'node:assert/strict'
import './rules.js';import './awakening.js';import './rites.js';import './attributes.js';import './lands.js';import './isles.js';import './jade.js';import './terra.js';import './umbra.js';import './mountains.js';import './deep.js';import './sky.js';import './abyss.js';import './wild.js'
import {realmsWorld} from './isles.mjs'
const R=rules.abyss,t=Date.now(),mobs=[],nodes=[],players=new Map(),messages=[],p={id:'hero',room:30,x:R.passage.x,y:R.passage.y,level:24,hp:1000,gold:0,xp:0,mount:-1},other={...p,id:'other'}
players.set('h',p);players.set('o',other)
const w=realmsWorld({players,mobs,nodes,messages,stop(){},save(){},earn(p,x){p.xp+=x},expeditions:{view(){return null},tick(){},open(){return false}}})
const act=(op,extra={},now=t)=>w.action(p,{op,...extra},now)
assert.equal(rules.realms.length,7);assert.equal(rules.realm(90),R);assert(rules.isles.open(R.passage.x,R.passage.y));assert(R.open(...R.passage.land));assert.equal(new Set(rules.realms.map(r=>r.room)).size,7)
assert.match(act('passage',{r:6}),/nível 25/);p.level=25;p.x+=200;assert.match(act('passage',{r:6}),/Aproxime-se/);p.x=R.passage.x;p.mount=0;assert.match(act('passage',{r:6}),/Desmonte/);p.mount=-1;assert.match(act('passage',{r:6}),/entrou/);assert.equal(p.room,R.room);assert(!rules.riding({...p,mount:0}));assert.equal(w.view(p,t).dialect.heard.length,0)
for(const n of R.folk){assert(R.open(...n.day[0]));assert(R.open(...n.night[0]));const q=R.folkAt(n,t);p.x=q.x;p.y=q.y;assert.match(act('isleTalk',{id:n.id}),/signo/);act('isleTalk',{id:n.id})}
const v=w.view(p,t);assert.equal(v.dialect.heard.length,5);assert.equal(w.view({...other,room:90},t).dialect.heard.length,0)
assert.match(act('isleDecode',{i:1}),/conchas/);assert.match(act('isleDecode',{i:0}),/cinco segundos/);assert.match(act('isleDecode',{i:0},t+6000),/Intérprete/);assert.equal(p.gold,350);assert.equal(p.xp,900);assert.match(act('isleDecode',{i:0},t+7000),/já foi/);assert.equal(p.gold,350)
const h=mobs.filter(m=>m.room===90);assert(h.length>=20);assert(h.some(m=>m.giant));assert(h.every(m=>R.open(m.x,m.y)&&!R.salvageCoast(m.x,m.y)));assert.equal(new Set(h.map(m=>m.id)).size,h.length);w.tick(t);p.x=R.passage.exit[0];p.y=R.passage.exit[1];assert.match(act('passage',{r:6},t+8000),/Ruínas de Atlan/);assert.equal(p.room,30);assert.equal(p.abyssWords.heard.length,5)
console.log('Nhal’Veth: portal autenticado por posição e nível, 4 regiões, criaturas, 5 signos, recompensa única e ida/volta OK')
