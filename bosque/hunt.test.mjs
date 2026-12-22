// Caderno do Caçador: estudo, marcas, presa do dia, alfa, baú da semana, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','taming','nature'])await import('./'+f+'.js')
const {hunting,huntStrike,huntGuard}=await import('./hunt.mjs'),{wildlife}=await import('./wild.mjs')
const H=rules.hunt,W=rules.wild,DAY=86400000,WEEK=7*DAY
const make=(o={})=>({id:'p',name:'Eu',job:0,race:1,level:80,room:0,x:0,y:0,hp:900,xp:0,gold:0,talents:[0,0,0],bag:Array(22).fill(0),stock:Array(9).fill(0),pack:[],worn:[],path:-1,depth:0,practice:Array(9).fill(0),mount:-1,book:{},kills:0,gathers:0,crafts:0,...o})
const setup=p=>{const players=new Map([[p.id,p]]),mobs=[],saved=[],fauna=wildlife({players,mobs}),herds=Map.groupBy(mobs.filter(m=>m.atlas!=null),m=>m.atlas);return {players,mobs,saved,fauna,herds,hunt:hunting({players,mobs,herds,fauna,earn:(p,n)=>p.xp+=n,save:p=>saved.push(p),messages:[]})}}
let t=20000*DAY+5000
// Nomes sem repetição: o estudo conta pelo nome.
assert.equal(new Set(W.all.map(q=>q.name)).size,W.all.length)
// Presa: estável no dia, nova no outro, ao alcance do nível e fora de região escassa.
for(const level of [1,8,15,30,60,99])for(let i=0;i<40;i++){const p=make({id:'h'+i,level}),a=H.offer(p,t);assert.equal(new Set(a.map(o=>o.key)).size,3);assert.equal(new Set(a.map(o=>o.boon)).size,3);assert.deepEqual(a,H.offer(p,t+3e6));if(level>=8)for(const o of a)assert(H.level(W.get(o.key))<=level)}
{const p=make(),bad=new Set(H.offer(p,t).map(o=>H.region(W.get(o.key))));for(const o of H.offer(p,t,k=>!bad.has(k)))assert(!bad.has(H.region(W.get(o.key))))}
{const p=make(),w=setup(p);for(const q of W.all)assert(w.fauna.groups.some(g=>rules.nature.key(g)===H.region(q)),'região de '+q.name)}
// Estudo e marcas.
{
 const p=make(),w=setup(p),q=W.all[0],r=W.all[1],go=(op,o={})=>w.hunt.action(p,{op,...o},t);w.hunt.prepare(p,t)
 p.book[q.name]=9;assert.equal(H.earned(p),0);p.book[q.name]=10;assert.equal(H.earned(p),1);p.book[q.name]=60;assert.equal(H.earned(p),6)
 assert.match(go('markSet',{id:'gume',key:q.key}),/Aprenda/);assert.match(go('markBuy',{id:'sangria'}),/custa 16/);assert.match(go('markBuy',{id:'gume'}),/aprendida/);assert.equal(H.free(p),0);assert.match(go('markBuy',{id:'gume'}),/já tem/)
 assert.match(go('markSet',{id:'gume',key:r.key}),/completo/);assert.match(go('markSet',{id:'gume',key:q.key}),/marcada/)
 const foe={sea:q.key,h:1e5,max:1e5};assert.equal(huntStrike(p,foe,100,t),112);assert.equal(huntStrike(p,{sea:r.key},100,t),100);assert.equal(huntStrike(p,{},100,t),100);p.room=10;assert.equal(huntStrike(p,foe,100,t),100);p.room=0
 p.book[r.name]=60;assert.match(go('markSet',{id:'gume',key:r.key}),/80 moedas/);p.gold=100;assert.match(go('markSet',{id:'gume',key:r.key}),/marcada/);assert.equal(p.gold,20)
 for(const s of W.all.slice(2,12))p.book[s.name]=60;for(const m of ['couro','saber','bolsa','sangria'])assert.match(go('markBuy',{id:m}),/aprendida/)
 assert.match(go('markSet',{id:'couro',key:r.key}),/marcada/);assert.match(go('markSet',{id:'saber',key:r.key}),/duas marcas/);assert.equal(huntGuard(p,{sea:r.key},100,t),85)
 go('markSet',{id:'sangria',key:q.key});const hits=[1,2,3,4,5,6].map(()=>huntStrike(p,foe,100,t));assert.deepEqual(hits,[100,100,100,100,160,100])
 go('markSet',{id:'saber',key:q.key});go('markSet',{id:'bolsa',key:W.all[2].key});const xp=p.xp;w.hunt.killed(p,{sea:q.key,label:q.name,xp:100,gold:10},t);assert.equal(p.xp,xp+30)
 for(const id of [null,5,'x','constructor',{}]){assert.match(go('markBuy',{id}),/desconhecida/);assert.match(go('markSet',{id:'gume',key:id}),/completo/)}
}
// Presa do dia, bônus limitado e prêmio único.
{
 const p=make(),w=setup(p),go=(op,o={})=>w.hunt.action(p,{op,...o},t);w.hunt.prepare(p,t);assert.match(go('preyClaim'),/Escolha/);for(const i of [null,-1,3,'0'])assert.match(go('preyPick',{i}),/desconhecida/)
 const i=p.quarry.offer.findIndex(o=>o.boon==='dano');const j=i<0?0:i;assert.match(go('preyPick',{i:j}),/Presa do dia/);assert.match(go('preyPick',{i:j}),/já foi/);const key=p.quarry.offer[j].key,q=W.get(key)
 p.quarry.offer[j].boon='dano';assert.equal(huntStrike(p,{sea:key},100,t),118);p.hunter={marks:['gume'],on:{gume:key},extra:0};assert.equal(huntStrike(p,{sea:key},100,t),130)
 assert.match(go('preyClaim'),/não terminou/);for(let n=0;n<9;n++)w.hunt.killed(p,{sea:key,label:q.name,xp:1,gold:1},t);assert.equal(p.quarry.n,8);assert.match(go('preyClaim'),/ouro/);assert.equal(p.gold,560);assert.match(go('preyClaim'),/já recebido/)
 assert.equal(huntStrike(p,{sea:key},100,t+DAY),112,'bônus passou do dia');w.hunt.tick(t+DAY);assert.equal(p.quarry.pick,undefined);assert.equal(p.quarry.day,H.day(t+DAY))
}
// Alfa: aparece só na região, persegue, some se perder o rastro e só vale para o dono.
for(const home of ['sul','jade']){
 const p=make(),w=setup(p);w.hunt.prepare(p,t);const s=W.all.find(q=>q.home===home);p.quarry.offer[0]={key:s.key,boon:'xp'};w.hunt.action(p,{op:'preyPick',i:0,hard:true},t)
 const g=w.fauna.groups.find(g=>rules.nature.key(g)===H.region(s)),spot=g.own.find(m=>m.sea===s.key),run=ms=>{for(const end=t+ms;t<end;){t+=100;w.hunt.tick(t)}}
 run(20000);assert.equal(w.hunt.alphas.size,0,'alfa fora da região');Object.assign(p,{room:g.room||0,x:spot.x,y:spot.y});assert.equal(rules.nature.at(p).key,H.region(s));run(18000);assert.equal(w.hunt.alphas.size,1,home);const a=w.hunt.alphas.get('p').m
 assert(w.mobs.includes(a));run(9000);assert(Math.hypot(a.x-p.x,a.y-p.y)<60,'não perseguiu');const x=p.x;p.x+=900;run(200);assert.equal(w.hunt.alphas.size,0);assert(!w.mobs.includes(a));p.x=x;run(76000);const b=w.hunt.alphas.get('p').m
 const other=make({id:'z'});w.hunt.prepare(other,t);w.hunt.killed(other,b,t);b.h=0;w.hunt.killed(p,b,t);assert(p.quarry.alpha);run(200);assert(!w.mobs.includes(b));if(home==='sul')assert(!w.herds.get(b.atlas).includes(b));p.quarry.n=8;assert.match(w.hunt.action(p,{op:'preyClaim'},t),/2 pontos/);assert.equal(H.earned(p),2);p.quarry.alpha=false;p.quarry.paid=false;w.hunt.killed(p,{sea:s.key,label:s.name+' faminto',pack:'fome',xp:10,gold:2},t);assert(!p.quarry.alpha,'matilha comum contou como alfa')
}
// Baú: um por semana, guarda o que sobrou, exige espaço.
{
 const p=make({kills:500,runs:9}),w=setup(p);let u=3000*WEEK+9;const go=o=>w.hunt.action(p,{op:'vaultTake',...o},u);w.hunt.prepare(p,u);assert.deepEqual(H.tiers(p),[0,0,0],'contou o passado');assert.match(go({i:0}),/fechada/)
 p.kills+=130;p.runs+=6;p.gathers+=31;assert.deepEqual(H.tiers(p),[2,3,1]);for(const i of [null,-1,3,'1'])assert.match(go({i}),/fechada/);p.pack=Array(35).fill({});assert.match(go({i:1}),/espaço/);p.pack=[];assert.match(go({i:1}),/Baú/);assert.equal(p.pack.length,2);assert.match(go({i:0}),/já foi/)
 u+=WEEK;w.hunt.prepare(p,u);assert.equal(p.weekly.kept,undefined);p.kills+=40;u+=WEEK;w.hunt.prepare(p,u);assert.deepEqual(p.weekly.kept.tiers,[1,0,0]);assert.match(go({i:1,old:true}),/fechada/);assert.match(go({i:0,old:true}),/150 ouro/);assert.match(go({i:0,old:true}),/passada/);assert.equal(p.gold,150);p.crafts+=180;assert.match(go({i:2}),/28 minérios/);assert.equal(p.bag[7]+p.bag[8]+p.bag[9],4)
}
// O prêmio da semana passada vence na virada seguinte, inclusive após uma ausência longa.
{
 const p=make(),w=setup(p);let u=4000*WEEK+5;w.hunt.prepare(p,u);p.kills+=40;w.hunt.prepare(p,u+=WEEK);assert(p.weekly.kept);w.hunt.prepare(p,u+=WEEK);assert(!p.weekly.kept,'prêmio vencido ficou guardado')
 p.kills+=40;w.hunt.prepare(p,u+=2*WEEK);assert(!p.weekly.kept,'recompensa de semana antiga reapareceu')
}
// Dados estranhos não derrubam o herói.
for(const bad of [{hunter:5},{hunter:{marks:'x',on:[1]}},{hunter:{marks:['gume','x'],on:{gume:'nada'},extra:'9'}},{quarry:{day:H.day(t),offer:'x'}},{quarry:{day:H.day(t),offer:[1,2,3],pick:0}},{quarry:{day:H.day(t),offer:H.offer(make(),t),pick:999}},{weekly:7},{weekly:{week:1}}]){const p=make(bad),w=setup(p);w.hunt.prepare(p,t);w.hunt.tick(t+200);H.free(p);H.tiers(p);assert.equal(p.quarry.offer.length,3);assert.equal(huntStrike(p,{sea:W.all[0].key},100,t)>0,true)}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'caca-')),DB=join(dir,'t.sqlite'),PORT=3962,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
try{
 await boot();for(const f of ['hunt.js','hunt-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 const {token}=await post({token:null,create:{name:'Caçadora',job:0,race:0,skin:0,hair:0,color:0}});let r=await post({token});assert.equal(me(r).quarry.offer.length,3);r=await post({token,action:{op:'preyPick',i:1,hard:true}});assert.match(r.note,/alfa/)
 const key=me(r).quarry.offer[1].key,z=W.zone(W.get(key));assert.equal(me(r).quarry.hard,true);await down();const d=new DatabaseSync(DB);d.exec("UPDATE heroes SET data=json_set(data,'$.vault[1]',7,'$.bank',55,'$.quarry.n',8,'$.quarry.alpha',json('true'),'$.level',30)");d.close();await boot()
 r=await post({token,action:{op:'preyClaim'}});assert.match(r.note,/pontos de caçador/);const gold=me(r).gold;r=await post({token,action:{op:'preyClaim'}});assert.match(r.note,/já recebido/);await down();await boot();r=await post({token,action:{op:'preyClaim'}});assert.match(r.note,/já recebido/);assert.equal(me(r).gold,gold);assert.equal(me(r).hunter.extra,2)
 // O baú do banco é outro campo: nada do Caderno pode tocar nele.
 assert.equal(me(r).vault.length,20);assert.equal(me(r).vault[1],7);assert.equal(me(r).bank,55);assert(Array.isArray(me(r).weekly.from))
 const two=await post({token:null,create:{name:'Vizinha',job:0,race:0,skin:0,hair:0,color:0}});r=await post({token:two.token});const seen=r.players.find(p=>p.name==='Caçadora');assert(seen);for(const k of ['quarry','hunter','weekly','runs','book'])assert(!(k in seen),'vazou '+k)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Caderno do Caçador: estudo, 5 marcas, presa do dia, alfa, baú da semana, dados estranhos, privacidade e reinício OK')
