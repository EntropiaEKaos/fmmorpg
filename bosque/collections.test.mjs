import assert from 'node:assert/strict'
import './rules.js'
import {collectionAction,collectionView,TROPHY_LANTERN} from './collections.mjs'
import {life,prepareLife} from './life.mjs'
const p={level:3,room:3,pack:[],worn:[],house:3,mountDistance:{}}
prepareLife(p)
const collect=()=>collectionAction(p,{op:'corcelCosmetic'})
const display=(item,qty)=>life(p,{op:'display',item,qty})
assert.equal(collectionView(p).corcel,false)
assert.match(collect(),/Conclua a coleção/)
p.surveyEldor={completedAt:2000};p.book={'Limo verde':4,'Limo azul':3,'Limo rubro':2}
assert.equal(collectionView(p).corcel,false)
p.book['Limo rubro']++
assert.equal(collectionView(p).corcel,true)
assert.match(collect(),/equipado/)
assert.equal(p.cartographerCape,true)
assert.equal(collectionView(JSON.parse(JSON.stringify(p))).corcelEquipped,true)
assert.match(collect(),/guardado/)
p.room=0
assert.match(collect(),/estábulo/)
p.room=5
assert.match(display(0,TROPHY_LANTERN),/indisponível/)
p.farolRecord={best:{0:4500},veteranBest:{1:1600}}
assert.equal(collectionView(p).lantern,false)
p.farolRecord.best[1]=5000
assert.equal(collectionView(p).lantern,true)
p.visiting='outro'
assert.match(display(0,TROPHY_LANTERN),/proprietário/)
p.visiting=null
assert.match(display(0,TROPHY_LANTERN),/em exposição/)
assert.match(display(1,TROPHY_LANTERN),/já está/)
assert.match(display(0,TROPHY_LANTERN),/ocupado/)
assert.deepEqual(p.gallery[0],{trophy:TROPHY_LANTERN})
p.pack=Array(36).fill({id:'equipamento'})
assert.match(display(0,null),/guardada na coleção/)
assert.equal(p.pack.length,36)
assert.match(display(5,TROPHY_LANTERN),/em exposição/)
assert.deepEqual(JSON.parse(JSON.stringify(p)).gallery[5],{trophy:TROPHY_LANTERN})
p.cryptRecord={title:'Vigia das Raízes'}
assert.equal(collectionView(p).crypt,true)
console.log('Coleções: retroatividade, Corcel sem poder, rotações, troféu único, casa, visitante e persistência OK')
