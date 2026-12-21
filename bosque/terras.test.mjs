// Terras do Sul: regiões, bichos, vilas, capitais e as peças de arte que elas pedem.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './journal.js'
const before=structuredClone(rules.provinces.map(({name,i,x,y,monument})=>({name,i,x,y,monument})))
await import('./lands.js')
const {atlas,populate}=await import('./atlas.mjs')
const {life,prepareLife}=await import('./life.mjs')
const {cross}=await import('./crossings.mjs')
const {streetPath,clearStreet}=await import('./city-motion.mjs')
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),stop=p=>{p.gx=p.x;p.gy=p.y}

// O Atlas antigo não muda: salvos guardam o índice das regiões.
assert.deepEqual(rules.provinces.slice(0,36).map(({name,i,x,y,monument})=>({name,i,x,y,monument})),before)
assert.equal(rules.lands.length,70)
rules.provinces.forEach((z,i)=>assert.equal(z.i,i))
assert.equal(new Set(rules.lands.map(z=>rules.biomes[z.biome])).size,70)
assert.equal(new Set(rules.biomes).size,82)

// 105 criaturas novas, nenhuma com nome repetido, 35 delas colossos.
const names=[...rules.lands.map(z=>z.native.name),...rules.colossi.map(a=>a.name)]
assert.equal(names.length,105)
assert.equal(new Set([...names,...rules.provinces.slice(0,36).flatMap(z=>z.species)]).size,249)
for(const n of rules.colossi)assert(rules.lands.some(z=>z.colossus===n.n),n.name+' não reina em lugar nenhum')

// Emenda sem buracos, inclusive com o Bosque e o Atlas ao norte.
for(let u=.057;u<7;u+=.13)for(let v=.057;v<10;v+=.13)assert.equal(rules.province(...rules.southPoint(u,v)),rules.lands[Math.floor(v)*7+Math.floor(u)])
for(let x=-7000;x<-100;x+=90)assert(rules.province(x,911)?.wild)
assert.equal(rules.province(-1560,460).i,0);assert.equal(rules.province(200,2000),null)

const mobs=[],nodes=[]
const patrol=populate(mobs,nodes)
assert.equal(new Set([...mobs,...nodes].map(a=>a.id)).size,mobs.length+nodes.length)
for(const z of rules.lands){
 const herd=mobs.filter(a=>a.atlas===z.i),veins=nodes.filter(a=>a.atlas===z.i)
 assert.equal(herd.length,13);assert.equal(herd.filter(a=>a.colossus).length,1);assert.equal(veins.length,6)
 assert(veins.some(n=>n.type===0)&&veins.some(n=>n.type===1),z.name)
 for(const a of [...herd,...veins])assert.equal(rules.province(a.x,a.y),z,z.name)
 // Chegada segura: o dano de proximidade alcança 117 unidades.
 for(const a of herd)assert(dist(a,z)>(z.village?117+135:117+40),z.name+' · '+a.label)
 if(z.village)assert(dist(herd.find(a=>a.colossus),z)>185+135,'colosso alcança '+z.village.name)
 for(let k=0;k<=20;k++){const q={x:z.x+(z.monument.x-z.x)*k/20,y:z.y+(z.monument.y-z.y)*k/20};for(const a of herd)assert(dist(a,q)>117+(a.variant===1?21:0),z.name)}
 assert.equal(rules.province(z.monument.x,z.monument.y),z)
 assert(rules.defenses(herd[0]).armor>=0&&rules.species(herd[0])===rules.colossi[z.colossus].name)
}
for(const t of [0,3000,6000])patrol(t)
for(const a of mobs)assert.equal(rules.province(a.x,a.y).i,a.atlas)

// Itens regionais continuam com a mesma força do Atlas.
assert.equal(rules.sundries.length,106*20)
rules.sundries.forEach((r,i)=>{assert.equal(r.id,i);assert.equal(r.region,Math.floor(i/20))})
const best=list=>Math.max(...list.filter(r=>r.atk).map(r=>r.atk*5+r.hp+r.mp))
assert(best(rules.sundries.slice(720))<=best(rules.sundries.slice(0,720)))

const hero=()=>{const p={id:'a',room:0,x:0,y:0,gold:100,xp:0,level:1,job:0,race:0,hits:0,talents:[0,0,0],bag:Array(22).fill(0),hp:1,mp:1,last:20000};prepareLife(p);return p}
const act=(p,op,item,qty)=>life(p,{op,item,qty},(a,n)=>a.xp+=n,stop)
// Viagem e marcos.
{
 const p=hero(),lands=atlas({},new Map([[1,p]]),stop);let t=9e6,gold=p.gold
 for(const z of rules.lands){lands.travel(p,z.i,t);assert.equal(rules.province(p.x,p.y),z);Object.assign(p,z.monument);lands.tick(t+=500);lands.tick(t+=500);gold+=z.tier*10;assert.equal(p.gold,gold)}
 assert.equal(p.monuments.length,70)
}
// Vilas: descanso, boas-vindas únicas e feira só da própria região.
assert.equal(rules.villages.length,14)
for(const v of rules.villages){
 const p=hero();p.x=v.x+20;p.y=v.y
 assert.equal(rules.villageAt(p),v)
 p.at=15000;assert.match(act(p,'vilaRest'),/8 segundos/);assert.equal(p.hp,1)
 p.at=0;act(p,'vilaRest');assert.equal(p.hp,rules.stats(p).hp)
 act(p,'vilaGreet');assert.equal(p.gold,125);assert.equal(p.xp,40);act(p,'vilaGreet');assert.equal(p.gold,125)
 assert.equal(act(p,'shop',0,1),'+1 '+rules.items[0])
 const food=rules.sundries.find(r=>r.region===v.i&&r.type==='Provisão')
 assert.match(act(p,'supplyBuy',food.id),/concluída/);assert.match(act(p,'supplyBuy',10),/Feira/)
 assert.match(act(p,'bank',0,5),/cidade/)
 p.x+=400;assert.match(act(p,'vilaRest'),/Volte/);assert.match(act(p,'shop',0,1),/cidade/)
}
// Capitais: tudo alcançável a pé, passagens nos dois sentidos e passaporte.
const plans=new Set()
for(const cap of rules.capitals.slice(2)){
 const gates=rules.routes.filter(r=>r.from===cap.room)
 assert(gates.length>=2&&rules.isTown(cap.room)&&!rules.zone({room:cap.room,x:400}))
 const places=[[0,0],...cap.sites,...gates.map(r=>[r.x,r.y])]
 for(const from of places)for(const to of places){
  const path=streetPath(cap,...from,...to);assert.deepEqual(path.at(-1),to,cap.name)
  let a=from;for(const b of path){assert(clearStreet(cap,...a,...b));a=b}
 }
 for(const [x,y] of cap.houses)assert.equal(cap.open(x,y-8),false)
 assert.equal(cap.open(619,0),false)
 for(const r of gates){const a={room:r.from,x:r.x,y:r.y};cross(a,r.id,[],5000,stop);assert.equal(a.room,r.to);const back={room:a.room,x:a.x,y:a.y};cross(back,r.id+'-back',[],9000,stop);assert.equal(back.room,cap.room)}
 const p=hero();act(p,'visit',cap.room);assert.equal(p.room,cap.room)
 cap.sites.forEach(([x,y],i)=>{Object.assign(p,{x,y});act(p,'citySeal',i+1)});assert.equal(p.gold,180)
 plans.add(JSON.stringify([cap.pads,cap.lanes]))
}
assert.equal(plans.size,4)
for(const room of [23,17.5,'19']){
 const p=hero();assert.match(act(p,'visit',room),/indisponível/);assert.equal(p.room,0)
}

// Toda peça citada nos dados existe na arte. A arte precisa de navegador para desenhar.
const art=readFileSync(new URL('lands-art.js',import.meta.url),'utf8'),scene=readFileSync(new URL('lands-scene.js',import.meta.url),'utf8'),draw=readFileSync(new URL('lands-draw.js',import.meta.url),'utf8')
const has=(text,name,why)=>assert(new RegExp('^\\s+'+name+'\\(d','m').test(text),why+' sem desenho: '+name)
for(const z of rules.lands){
 has(art,z.native.body,'Corpo');for(const n of z.props)has(scene,n,'Objeto')
 assert(scene.includes("case '"+z.ground+"'"),'Chão sem desenho: '+z.ground)
 assert(['nevoa','aurora','raio'].includes(z.weather)||new RegExp('^ '+z.weather+':\\[','m').test(draw),'Clima sem desenho: '+z.weather)
}
for(const n of rules.colossi)has(art,n.body,'Colosso')
for(const v of rules.villages){has(scene,v.house,'Casa');has(scene,v.folk,'Povo')}
console.log('Terras do Sul: 70 biomas, 105 criaturas, 14 vilas, 4 capitais, emendas, feiras e arte OK')
