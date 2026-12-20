import assert from 'node:assert/strict'
import './rules.js'
import {life,prepareLife,justice} from './life.mjs'
const p={room:3,bag:Array(20).fill(0),gold:500,level:1,job:0,race:0,talents:[0,0,0],hits:0,id:'a',kills:0}
prepareLife(p)
const run=(op,item,qty)=>life(p,{op,item,qty},()=>{},()=>{})
run('trade',0);assert.equal(rules.yield(p,3,1),2)
run('shop',0,5);run('vault',0,4);assert.equal(p.bag[0],1)
run('bank',0,100);assert.equal(p.gold,380)
run('house');run('visit',5);assert.equal(p.room,5)
run('rest');assert.equal(p.hp,195)
run('bank',0,-100);run('vault',0,-4);assert.equal(p.bag[0],5)
run('visit',4);run('animal',0);assert(!p.owned.includes(0))
p.level=3;const coins=p.gold;prepareLife(p);prepareLife(p)
assert.equal(p.gold,coins);assert.deepEqual(p.owned,[0]);assert.equal(p.favorite,0)
run('animal',0);run('animal',2)
assert.equal(p.mount,0);assert.equal(p.pet,2)
run('quest',0);p.kills=5;run('quest',0);assert.equal(p.completed,1)
p.bag[11]=1;p.bag[12]=1;p.iceUntil=4000
assert.equal(rules.skill(p,1,1000).power,65)
assert.equal(rules.skill(p,1,4000).power,30)
p.bag[13]=1;assert.equal(rules.skill(p,2,1).cost,17)
const a={id:'b',gold:0,bounty:0}
justice(p,a,0,[]);assert.equal(p.bounty,50)
justice(a,p,1,[]);assert.equal(a.gold,50);assert.equal(p.bounty,0)
a.defense={a:30001};justice(a,p,25000,[]);assert.equal(a.bounty,0)
console.log('Profissão, cofre, banco, casa, companheiros, missão, sinergias e justiça OK')

p.room=3;p.gold=1000;p.level=5;run('animal',1);assert(!p.owned.includes(1))
p.completed=2;run('animal',1);assert.equal(p.mount,1)
p.level=8;p.book={'Lobo glacial':11};p.bag[16]=2
run('animal',4);assert(!p.owned.includes(4))
p.book['Lobo glacial']++;run('animal',4);assert.equal(p.mount,4)
run('animal',5);assert.equal(p.bag[16],2)
p.level=12;p.lore={bell:2,salt:2};run('animal',5);assert.equal(p.bag[16],0);assert.equal(p.mount,5)
run('animal',5);assert.equal(p.mount,-1);assert.equal(p.favorite,5)
run('visit',5)
const relic={id:'rare',rank:5,plus:4,sockets:[2]}
p.pack=[relic];p.worn=['rare']
run('display',0,'rare');assert.equal(p.gallery[0],null)
p.worn=[];run('display',0,'rare');run('display',1,'rare')
assert.equal(p.pack.length,0);assert.equal(p.gallery[1],null)
const guest={room:3,id:'guest',pack:[],house:4}
prepareLife(guest)
const visit=(op,item,qty)=>life(guest,{op,item,qty},()=>{},()=>{},[p])
visit('tour',p.id);assert.equal(guest.room,3)
run('publicHome');visit('tour',p.id);assert.equal(guest.room,5)
visit('display',0,null);assert.equal(guest.pack.length,0)
p.pack=Array(36).fill({});run('display',0,null)
assert.deepEqual(p.gallery[0],relic)
p.pack=[];run('display',0,null);run('display',0,null)
assert.deepEqual(p.pack,[relic])
console.log('Montarias, galeria privada, visitas, retirada e mochila cheia OK')
