// Pedras: achado, junção, refino com risco, selo, misturas, receitas perdidas, orbe, PvP, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','evolution','captures','taming','geodes'])await import('./'+f+'.js')
const {geodes,geoStrike,geoGuard,geoLeech}=await import('./geodes.mjs'),{publicHero}=await import('./hero-view.mjs'),G=rules.geo
assert.equal(G.kinds.length,8);assert.equal(G.chance.length,G.top-G.safe);assert.equal(G.stones.length,G.top-G.safe);for(const q of G.mixes)assert(q.lost?!q.cost:q.cost,q.key+': receita perdida não pode ter custo no arquivo do navegador');for(let r=0;r<1;r+=.01)for(const tier of [1,5,12]){const k=G.pick(tier,r);assert(k>=0&&k<8)}assert(G.pick(1,.999)<=1)
let t=1e12;const piece=(o={})=>({id:'e'+(o.slot||0),slot:0,rank:2,set:0,kind:0,plus:9,affix:0,roll:1,sockets:[],...o}),make=(o={})=>({id:'a',name:'Ana',room:0,x:-300,y:0,level:20,job:0,race:0,hits:0,kills:0,hp:100,mp:50,gold:1e6,xp:0,mount:-1,talents:[0,0,0],bag:Array(22).fill(0),pack:[piece()],worn:['e0',null,null,null,null,null],discipline:[],practice:Array(9).fill(0),geo:Array(8).fill(500),last:t,...o})
function world(p,data={},rolls=[]){const news=[],w=geodes({data,messages:news,earn:(p,n)=>p.xp+=n,save(){},persist(){},random:()=>rolls.length?rolls.shift():.5});w.prepare(p);return Object.assign(w,{news,data,rolls})}
const go=(w,p,op,o={})=>w.action(p,{op,...o},t),foe=(o={})=>({tier:1,h:1000,...o})
// ---- Achado e junção.
{const p=make({geo:undefined}),w=world(p,{},[.99]);w.killed(p,foe(),t);assert.equal(p.geo,undefined);w.rolls.push(.01,0);w.killed(p,foe(),t);assert.equal(p.geo[0],1);w.rolls.push(0,0);w.killed(p,foe({colossus:true}),t);assert.equal(p.geo[1],2);p.geo[0]=4;assert.match(go(w,p,'geoMerge',{k:0}),/Claro/);assert.deepEqual(p.geo.slice(0,2),[1,3]);assert.match(go(w,p,'geoMerge',{k:0}),/Junte/);for(const k of [7,-1,1.5,'0',null])assert.match(go(w,p,'geoMerge',{k}),/não se junta/);p.x=400;p.y=0;w.rolls.push(0,0);w.killed(p,foe(),t);assert.equal(p.geo[0],1,'achou no PvP')}
// ---- Refino: acerto, falha com descida, piso em +9, paciência, selo, perfeito e limite.
{
 const p=make(),w=world(p),o=p.pack[0],q=G.age(o),had=p.gold;w.rolls.push(.5,.99);assert.match(go(w,p,'geoAge',{id:'e0'}),/Deu certo/);assert.equal(o.plus,10);assert.equal(p.gold,had-q.gold);assert.equal(p.geo[q.kind],500-q.n)
 w.rolls.push(.99);assert.match(go(w,p,'geoAge',{id:'e0'}),/desceu para \+9/);assert.equal(o.luck,1);w.rolls.push(.99);assert.match(go(w,p,'geoAge',{id:'e0'}),/segue em \+9/);assert.equal(o.plus,9);assert.equal(G.age(o).chance,90);for(let i=0;i<30;i++){w.rolls.push(.99);go(w,p,'geoAge',{id:'e0'})}assert.equal(G.age(o).chance,95);w.rolls.push(.5,.01);assert.match(go(w,p,'geoAge',{id:'e0'}),/perfeito/);assert.equal(o.plus,11);assert.equal(o.luck,undefined)
 const s=G.age(o),n=p.geo[s.seal];w.rolls.push(.99);assert.match(go(w,p,'geoAge',{id:'e0',seal:true}),/segue em \+11/);assert.equal(p.geo[s.seal],n-1);o.plus=17;w.rolls.push(.01,0);go(w,p,'geoAge',{id:'e0'});assert.equal(o.plus,18,'passou do limite');assert.equal(w.news.length,1);assert.match(go(w,p,'geoAge',{id:'e0'}),/limite/);o.plus=3;assert.match(go(w,p,'geoAge',{id:'e0'}),/Oficina/)
 o.plus=12;p.geo.fill(0);const gold=p.gold;assert.match(go(w,p,'geoAge',{id:'e0'}),/Faltam/);p.geo.fill(9);p.gold=0;assert.match(go(w,p,'geoAge',{id:'e0'}),/ouro/);assert.equal(o.plus,12);assert(gold>0)
 // O último selo é da mesma pedra do refino: precisa de três, não de duas.
 o.plus=17;p.gold=1e6;p.geo.fill(0);p.geo[7]=2;assert.match(go(w,p,'geoAge',{id:'e0',seal:true}),/Faltam/)
 const atk=n=>{o.plus=n;return rules.stats(p).atk};assert.equal(atk(9)-atk(8),1);assert.equal(atk(10)-atk(9),2)
}
// ---- Misturas: uma por peça, somam e não valem no PvP.
{
 const p=make({pack:[piece(),piece({slot:2,plus:0})],worn:['e0',null,'e2',null,null,null]}),w=world(p),hp=rules.stats(p).hp;assert.match(go(w,p,'geoMix',{id:'e0',key:'gume'}),/aplicada/);assert.equal(p.geo[1],497);assert.match(go(w,p,'geoMix',{id:'e0',key:'gume'}),/já tem/);assert.equal(geoStrike(p,foe(),1000,t),1020);p.x=400;p.y=0;assert.equal(geoStrike(p,foe(),1000,t),1000);p.x=-300;go(w,p,'geoMix',{id:'e2',key:'casca'});assert.equal(rules.stats(p).hp,Math.round(hp*1.02));go(w,p,'geoMix',{id:'e2',key:'couro'});assert.equal(rules.stats(p).hp,hp);assert.equal(geoGuard(p,1000),985);assert.match(go(w,p,'geoMix',{id:'e0',key:'constructor'}),/desconhecida/);assert.match(go(w,p,'geoMix',{id:'e0',key:'perdida1'}),/não descobriu/)
 p.worn[0]=null;assert.equal(geoStrike(p,foe(),1000,t),1000,'peça guardada ainda valia');p.worn[0]='e0';assert.equal(geoStrike(p,foe(),1000,t),1020);p.pack[0].mix='perdida4';p.hp=10;geoStrike(p,foe(),1000,t);assert.equal(p.hp,10);geoLeech(p,foe(),100);assert.equal(p.hp,11);geoLeech(p,foe(),0);assert.equal(p.hp,11)
}
// ---- Receitas perdidas: dica honesta, gasto e sigilo.
{
 const p=make(),w=world(p),code=w.world.codes.perdida1;w.world.codes.perdida1=[2,3,4,5,6];assert(code.every(k=>k>=2&&k<=6));assert.match(go(w,p,'mixTry',{key:'perdida1',list:[2,3,4,5]}),/Ponha/);assert.match(go(w,p,'mixTry',{key:'perdida1',list:[2,3,4,5,7]}),/Ponha/);assert.match(go(w,p,'mixTry',{key:'gume',list:[2,3,4,5,6]}),/perdida/);assert.match(go(w,p,'mixTry',{key:'perdida1',list:[2,2,2,4,3]}),/1 no lugar certo · 2 certas/);assert.equal(p.geo[2],497)
 assert(!JSON.stringify([w.view(p),p]).includes('codes":{"perdida1'),'vazou a receita');assert.deepEqual(w.view(p).codes,{});assert.match(go(w,p,'mixTry',{key:'perdida1',list:[2,3,4,5,6]}),/descoberta/);assert.equal(w.world.found.perdida1,'Ana');assert.deepEqual(w.view(p).codes,{perdida1:[2,3,4,5,6]});assert.match(go(w,p,'geoMix',{id:'e0',key:'perdida1'}),/aplicada/);assert.equal(geoStrike(p,foe(),1000,t),1035)
 // O mundo guarda os mesmos códigos ao reiniciar; o segundo a descobrir não toma o nome do primeiro.
 const b=make({name:'Bia'}),v=world(b,JSON.parse(JSON.stringify(w.data)));assert.deepEqual(v.world.codes,w.world.codes);go(v,b,'mixTry',{key:'perdida1',list:[2,3,4,5,6]});assert.equal(v.world.found.perdida1,'Ana');assert.equal(v.news.length,0)
}
// ---- Orbe.
{const p=make(),w=world(p);assert.match(go(w,p,'orbUse',{k:3}),/\+10%/);assert.equal(geoStrike(p,foe(),1000,t),1100);assert.match(go(w,p,'orbUse',{k:1}),/mais forte/);assert.equal(p.geo[1],500);go(w,p,'orbUse',{k:7});assert.equal(geoStrike(p,foe(),1000,t),1180);assert.equal(geoStrike(p,foe(),1000,t+G.orb.ms),1000);assert(publicHero(p).orb);for(const k of ['geo','mixes','mixTry','geoNote'])assert.equal(publicHero(p)[k],undefined,k+' é privado');for(const k of [8,-1,'2'])assert.match(go(w,p,'orbUse',{k}),/não tem/)}
for(const bad of [null,5,[],{codes:{perdida1:[1,2]},found:{perdida1:5}}]){const p=make({geo:'x',mixes:['zz','gume'],orb:{k:99,until:9e15},pack:[piece({mix:'zz',luck:-3})]}),w=world(p,{geo:bad});assert.deepEqual(p.geo,Array(8).fill(0));assert.deepEqual(p.mixes,[]);assert.equal(p.orb,undefined);assert.equal(p.pack[0].mix,undefined);assert.equal(w.world.codes.perdida1.length,5);w.step(p,t+1e6)}
// ---- Servidor de verdade: refino gasta, sobrevive ao reinício e a receita nunca sai.
const dir=mkdtempSync(join(tmpdir(),'pedras-')),DB=join(dir,'t.sqlite'),PORT=3974,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
try{
 await boot();const {token}=await post({token:null,create:{name:'Pedra',job:0,race:0,skin:0,hair:0,color:0}});for(const f of ['geodes.js','geodes-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);await down()
 const db=new DatabaseSync(DB),q=JSON.parse(db.prepare('SELECT data FROM heroes').get().data);Object.assign(q,{gold:50000,geo:Array(8).fill(20),pack:[piece()],worn:['e0',null,null,null,null,null]});db.prepare('UPDATE heroes SET data=?').run(JSON.stringify(q));db.close();await boot()
 let r=await post({token,action:{op:'geoAge',id:'e0'}});const a=me(r);assert.equal(a.geo[2],18);assert(a.pack[0].plus===10||a.pack[0].plus===11||a.pack[0].luck===1);r=await post({token,action:{op:'mixTry',key:'perdida2',list:[2,3,4,5,6]}});assert.match(r.note,/lugar|descoberta/);await down();const book=new DatabaseSync(DB),text=book.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().flatMap(q=>book.prepare('SELECT * FROM '+q.name).all()).flatMap(v=>Object.values(v)).find(v=>typeof v==='string'&&v.includes('"codes"'));book.close();const code=JSON.parse(text).geo.codes;await boot();r=await post({token});assert.deepEqual(me(r).pack,a.pack);assert.equal(me(r).geo[3],19);if(!me(r).mixes?.length)assert(!JSON.stringify(r).includes(JSON.stringify(code.perdida1)),'vazou');assert(!JSON.stringify(r).includes('"perdida3":['))
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Pedras: achado, junção, refino, selo, 6 misturas, 6 receitas perdidas, orbe, PvP e reinício OK')
