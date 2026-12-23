import assert from 'node:assert/strict'
import {auction} from './auction.mjs'
const make=(id)=>({id,name:id,gold:200,bag:[10],hp:100})
const a=make('a'),b=make('b'),c=make('c'),d=make('d')
const book={orders:[],credit:{},castles:['Lorde',''],guilds:[{name:'Lorde',members:[d.id]}]}
const m=auction(book,['Minério'],()=>{})
const t=5000
function sell(rest={}){
 assert.equal(m.handle(a,{op:'sell',item:0,qty:2,price:40,mode:'auction',...rest},t),'Lote anunciado.')
 return book.orders.at(-1).id
}
let id=sell()
assert.match(m.handle(a,{op:'cancel',id},t),/devolvido/)
assert.equal(a.bag[0],10)
id=sell({buyout:70})
m.handle(b,{op:'bid',amount:60,id},t)
assert.equal(b.gold,140)
assert.equal(m.handle(c,{op:'buy',id},t),'Compra concluída.')
assert.equal(c.gold,130);assert.equal(c.bag[0],12)
assert.match(m.collect(b),/60 ouro/)
assert.equal(b.gold,200)
m.collect(a);m.collect(d)
assert.equal(a.gold,267);assert.equal(d.gold,203)
assert.equal(m.collect(d),null)
id=sell({hours:12})
assert.match(m.handle(b,{op:'bid',amount:40,id},t),/registrado/)
const edge=t+12*3600000
assert.equal(m.expire(edge-1),false)
assert.equal(m.expire(edge),true)
assert.equal(m.expire(edge),false)
assert.equal(m.handle(b,{op:'buy',id},edge),'Oferta encerrada.')
m.collect(b);m.collect(a);m.collect(d)
assert.equal(b.gold,160);assert.equal(b.bag[0],12)
assert.equal(a.gold,305);assert.equal(d.gold,205)
assert.equal(a.bag[0]+b.bag[0]+c.bag[0]+d.bag[0],40)
assert.equal(a.gold+b.gold+c.gold+d.gold,800)
console.log('Escrow e reembolso, taxa de castelo, vencimento exato e conservação de ouro/itens OK')
// GM cancellation is an administrative refund, not a sale or confiscation.
const before=[a.gold,b.gold,a.bag[0],b.bag[0]]
id=sell();assert.match(m.handle(b,{op:'bid',amount:55,id},t),/registrado/)
assert.equal(b.gold,before[1]-55)
assert.match(m.staffCancel(id,t),/Minério/)
assert.throws(()=>m.staffCancel(id,t),/encerrada/)
m.collect(a);m.collect(b)
assert.deepEqual([a.gold,b.gold,a.bag[0],b.bag[0]],before)
assert.equal(a.gold+b.gold+c.gold+d.gold,800)
console.log('Cancelamento administrativo: lote e lance devolvidos integralmente, sem duplicação.')
