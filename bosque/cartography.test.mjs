import assert from 'node:assert/strict'
import './rules.js';import './attributes.js';import './lands.js';import './mountains.js'
const original=rules.provinces.map(z=>[z.i,z.x,z.y,z.monument.x,z.monument.y])
const routes=JSON.stringify(rules.routes)
await import('./cartography.js')
const {roads,hubs,route,clear,project}=rules.cartography
assert.deepEqual(rules.provinces.map(z=>[z.i,z.x,z.y,z.monument.x,z.monument.y]),original)
assert.equal(JSON.stringify(rules.routes),routes)
assert.equal(rules.provinces.length,106);assert.equal(hubs.size,24)
assert.ok(roads.length>105)
assert.equal(new Set(roads.map(e=>[e.a,e.b].sort().join(':'))).size,roads.length)
for(const e of roads){
 assert.deepEqual(e.points[0],[rules.provinces[e.a].x,rules.provinces[e.a].y])
 assert.deepEqual(e.points.at(-1),[rules.provinces[e.b].x,rules.provinces[e.b].y])
 for(let n=1;n<e.points.length;n++)assert.ok(clear(e.points[n-1],e.points[n]),'road passes mountain or outside land')
}
for(const z of rules.provinces){
 const path=route(0,z.i);assert.ok(path);assert.equal(path.at(-1)?.to??0,z.i)
 const [x,y]=project(z.x,z.y);assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=760&&y>=0&&y<=1050)
}
const start=[...hubs.keys()][0],seen=new Set([start]),queue=[start]
while(queue.length){const i=queue.shift();for(const e of roads.filter(e=>e.commercial)){const next=e.a===i?e.b:e.b===i?e.a:null;if(next!==null&&!seen.has(next)){seen.add(next);queue.push(next)}}}
for(const i of hubs.keys())assert.ok(seen.has(i),'settlement connected to commerce: '+i)
assert.equal(route(-1,0),null)
console.log('Cartography: 106 preserved provinces, '+roads.length+' roads, '+roads.filter(e=>e.commercial).length+' trade segments, 24 settlement gates, no mountain collisions')
