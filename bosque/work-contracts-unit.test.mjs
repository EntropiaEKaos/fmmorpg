import assert from 'node:assert/strict'
import './rules.js'
import './awakening.js'
import './masters.js'
import {workOrders} from './work-orders.mjs'
const start=Date.UTC(2026,11,27,21),next=start+86400000
const make=(id,account=id)=>({id,name:'Herói '+id,account,level:10,gold:1000,crafts:0,x:0,y:0,bag:Array(22).fill(100),stock:[0,100],pack:[],master:{job:'ferreiro',xp:{ferreiro:150},goods:{liga:99,couro:99,lapidada:99},fame:0}})
const data={},system=workOrders(data,rules,()=>{}, {account:p=>p.account})
const artisan=make('art','constructor'),guest=make('guest',null)
const submit=(p,fields,t=start)=>{assert.match(system.handle(p,{op:'workPostContract',...fields},t),/Ordem publicada/);return data.workBoard.list.at(-1)}
const finish=(p,o,t=start)=>{assert.match(system.handle(p,{op:'workAccept',id:o.id},t),/aceita/);return system.handle(p,{op:'workFulfill',id:o.id},t)}
const part={kind:'part',product:'liga',qty:1,reward:20},rare={kind:'piece',product:'espada',qty:1,set:1,reward:100}
assert.match(system.handle(guest,{op:'workPostContract',...part},start),/Entre na conta/)
for(const n of [1,2,3,4]){
 const buyer=make('buyer'+n),o=submit(buyer,part)
 assert.match(finish(artisan,o),/Ordem entregue/)
 const p=system.summary(artisan,start);assert.equal(p.points,Math.min(n,3)*2);assert.equal(p.credited,Math.min(n,3))
 // Existing cap stores excess as a parcel, never silently drops it.
 assert.equal(system.collect(buyer),null);assert.equal(system.summary(buyer,start).pending.goods[0].n,1)
 buyer.master.goods.liga=98;assert.match(system.collect(buyer),/Liga temperada/);assert.equal(buyer.master.goods.liga,99);assert.equal(system.collect(buyer),null)
}
const reBuyer=make('buyer1');assert.match(finish(artisan,submit(reBuyer,part,next),next),/reputação/);assert.equal(system.summary(artisan,next).points,8)
const buyer=make('rare'),o=submit(buyer,rare,next);assert.match(finish(artisan,o,next),/\+4 reputação/)
 assert.equal(system.summary(artisan,next).points,12);assert.equal(system.summary(artisan,next).title,'Artífice Credenciado')
assert.equal(system.summary(artisan,next+86400000).rareDone,false)
data.workBoard.renown.constructor.points=199
const finalPeer=make('lastPeer');assert.match(finish(artisan,submit(finalPeer,part,next+86400000),next+86400000),/\+1 reputação/)
assert.equal(system.summary(artisan,next+86400000).points,200)
const capPeer=make('capPeer');finish(artisan,submit(capPeer,part,next+86400000),next+86400000);assert.equal(system.summary(artisan,next+86400000).points,200)
// Reset only the fixture for the serialized pre-cap case.
data.workBoard.renown.constructor.points=12
assert.equal(system.summary(buyer,next+86400000).rareReceived,false)
const restored=workOrders(JSON.parse(JSON.stringify(data)),rules,()=>{}, {account:p=>p.account})
assert.equal(restored.summary(artisan,next).points,12)
assert.equal(restored.summary(artisan,next).leaders[0].name,'Herói art')
assert.equal(Object.keys(restored.summary(artisan,next)).includes('accountName'),false)
assert.equal(restored.summary(artisan,next).leaders.some(r=>JSON.stringify(r).includes('constructor')),false)
// Reservation expires separately, then full order expiry refunds exact materials.
const b=make('exp'),r=submit(b,{kind:'part',product:'viga',qty:2,reward:17},next),wood=b.stock[1],stone=b.bag[5],gold=b.gold
const carpenter=make('carpenter');carpenter.master.job='marceneiro';assert.match(system.handle(carpenter,{op:'workAccept',id:r.id},next),/aceita/)
assert(system.expire(next+15*60000));assert(!r.crafter);assert(system.expire(next+86400000));assert.match(system.collect(b),/Madeira/)
assert.equal(b.stock[1],wood+10);assert.equal(b.bag[5],stone+2);assert.equal(b.gold,gold+17)
 console.log('Ordens unit: limites de parceiros, UTC, título, nomes públicos sem conta, conta protótipo, peças/insumos guardados, vencimento e devolução exata OK')
