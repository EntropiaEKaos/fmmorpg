// Mundo vivo: estações, festival, espécies visitantes, General Cinzento, obras, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','taming','nature','realmlife','hunt','rifts','captures','wardrobe','home'])await import('./'+f+'.js')
const {seasons}=await import('./seasons.mjs'),{legion}=await import('./legion.mjs'),{works}=await import('./works.mjs'),{wildlife}=await import('./wild.mjs')
const S=rules.seasons,L=rules.legion,W=rules.works,WEEK=604800000,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
let id=0;const make=(o={})=>({id:'h'+ ++id,name:'H'+id,job:0,race:0,level:30,room:0,x:0,y:0,hp:400,gold:0,xp:0,kills:0,gathers:0,crafts:0,bag:Array(22).fill(0),stock:Array(9).fill(0),pack:[],worn:[],talents:[0,0,0],practice:Array(9).fill(0),discipline:[],path:-1,depth:0,...o})
// ---- Estações.
assert.deepEqual([0,1,2,3,4,5].map(i=>S.at(i*WEEK+5)),[0,1,2,3,0,1]);assert.equal(new Set(S.list.map(s=>s.type)).size,4)
for(const q of S.shop){if(q.tint){const i=rules.wardrobe.tints.findIndex(v=>v.k===q.id);assert(i>0,q.id);const p=make();assert(!rules.wardrobe.open(p,i));p.fest={got:[q.id]};assert(rules.wardrobe.open(p,i));assert.match(rules.unlock.text(rules.wardrobe.tints[i]),new RegExp(S.list[q.season].name))}if(q.home){const h=rules.home.get(q.home);assert(h);assert.equal(h.n,q.season);assert(!rules.home.open(make(),h));assert.match(rules.home.why(h),/festival/)}}
{
 const p=make({room:3,x:S.x,y:S.y+20,kills:100}),data={},news=[],go=(op,o,t)=>f.action(p,{op,...o},t),f=seasons({data,players:new Map([[p.id,p]]),messages:news,save(){},persist(){}});let t=2900*WEEK+9;f.tick(t);assert.equal(news.length,0,'anunciou ao ligar');f.prepare(p,t);assert.equal(p.fest.coins,0,'contou o passado')
 p.kills+=43;f.step(p,t);assert.equal(p.fest.coins,10);f.step(p,t);assert.equal(p.fest.coins,10);p.gathers+=9999;f.step(p,t);assert.equal(p.fest.coins,S.cap);assert.match(go('festTree',{n:7},t),/5 ou 20/);for(let i=0;i<3;i++)go('festTree',{n:20},t);assert.equal(p.fest.coins,60);assert.equal(f.view(t).until,t+S.boon);assert.equal(f.xp(100,t),110);assert.equal(f.xp(100,t+S.boon+1),100);assert.equal(news.length,1)
 const q=S.shop.find(q=>q.season===S.at(t)&&q.tint),other=S.shop.find(q=>q.season===(S.at(t)+1)%4);assert.match(go('festBuy',{id:other.id},t),/não tem/);assert.match(go('festBuy',{id:q.id},t),/seu/);assert.equal(p.fest.coins,0);assert.match(go('festBuy',{id:q.id},t),/já tem/);assert.match(go('festBuy',{id:'cesta'},t),/custa/);for(const bad of [null,5,'constructor',{}])assert.match(go('festBuy',{id:bad},t),/não tem/)
 p.fest.coins=200;const h=S.shop.find(q=>q.season===S.at(t)&&q.home);go('festBuy',{id:h.id},t);assert.equal(rules.home.stock(p,h.home),1);p.x=0;assert.match(go('festTree',{n:5},t),/Vila do Cedro/);t+=WEEK;f.tick(t);assert.match(news.at(-1),/Chegou a estação/);const c=p.fest.coins;p.kills+=4;f.step(p,t);assert.equal(p.fest.earned,0);p.kills+=4;f.step(p,t);assert.equal(p.fest.coins,c+1)
 assert.equal([0,1,2,3].filter(k=>f.gather(k,t)).length,1);for(const bad of [5,{},{coins:-9,got:'x'},{week:'a',coins:1e400,got:['zz']}]){const z=make({fest:bad});f.prepare(z,t);assert(z.fest.coins===0&&z.fest.got.length===0)}
}
// Espécies visitantes só vivem na própria estação.
{
 const own=rules.wild.all.filter(q=>q.season!=null);assert.equal(own.length,8);assert.deepEqual([0,1,2,3].map(s=>own.filter(q=>q.season===s).length),[2,2,2,2]);assert(own.every((q,i)=>rules.wild.index(q.key)===296+i),'visitantes mudaram de posição')
 for(const q of own){const p=make({x:0,y:0}),players=new Map([[p.id,p]]),mobs=[],w=wildlife({players,mobs,random:()=>.4}),mine=()=>mobs.filter(m=>m.sea===q.key&&m.h>0).length,g=w.groups.find(g=>g.own.some(m=>m.sea===q.key));p.x=g.x;p.y=g.y;const run=t=>{for(let k=0;k<400;k++){t+=100;w.tick(t);for(const m of mobs)if(m.h<=0&&t>m.respawn)m.h=m.max}};let t=(2900*4+q.season)*WEEK+1000;run(t);assert(mine()>0,q.name+' não veio');run(t+WEEK);assert.equal(mine(),0,q.name+' ficou');run(t+4*WEEK);assert(mine()>0,q.name+' não voltou')}
 for(let s=0;s<4;s++)for(let i=0;i<60;i++)for(const o of rules.hunt.offer(make({level:40}),(2900*4+s)*WEEK+i*86400000%WEEK)){const q=rules.wild.get(o.key);assert(q.season==null||q.season===s)}
}
// ---- General.
const world=(list,data={},opt={})=>{const players=new Map(list.map(p=>[p.id,p])),mobs=[],herds=new Map(rules.lands.map(z=>[z.i,[]])),news=[];let t=opt.t||3e12;const g=legion({data,players,mobs,herds,messages:news,earn:(p,n)=>p.xp+=n,save(){},persist(){},works:opt.works||(()=>false),random:opt.random||(()=>.3),start:t});return {players,mobs,herds,news,data,g,get t(){return t},run(ms,each,step=100){for(const end=t+ms;t<end;){t+=step;g.tick(t);if(each?.(t)===false)return}}}}
for(const z of L.villages()){const q=L.post(z);assert.equal(rules.province(q.x,q.y),z);assert(d(q,z.village)>90&&!rules.peakAt(q.x,q.y))}
{ // Sem ninguém no jogo o tempo não corre; com alguém, marcha e cerca.
 const w=world([]);w.run(L.march*1.5,null,1000);assert.equal(w.g.state.phase,'marcha');const p=make();w.players.set(p.id,p);w.run(L.march+5000,null,1000);assert.equal(w.g.state.phase,'cerco');assert.match(w.news.at(-1),/cerca/);const boss=w.mobs.find(m=>m.legion==='general'),z=rules.provinces[w.g.state.target];assert.equal(boss.max,z.tier*L.hp)
 // Sem defesa, a vila cai, mas dá tempo de chegar gente.
 w.run(5*60000);assert.equal(w.g.state.phase,'cerco','caiu rápido demais');w.run(L.siege-5*60000+2000);assert(w.g.holds(z.i));assert.equal(w.mobs.length,0);assert.equal(w.herds.get(z.i).length,0);assert.match(w.news.at(-1),/caiu/);p.x=z.village.x;p.y=z.village.y;assert.match(w.g.shut(p),/legião tomou/)
 // Guarda aparece com herói perto, some sem ele, e vencer liberta e paga.
 w.run(1000);assert.equal(w.mobs.length,1+L.guard.many);p.x+=5000;w.run(47000);assert.equal(w.mobs.length,0);assert(w.g.holds(z.i));p.x-=5000;w.run(1000);for(const m of w.mobs){w.g.strike(p,m,1e5,0,w.t);m.h=0}w.run(300);assert(!w.g.holds(z.i));assert(p.gold===L.free.gold*z.tier&&p.xp===L.free.xp*z.tier);assert.equal(w.g.shut(p),null)
}
{ // Defesa: vencer paga quem lutou, ele lembra e aprende.
 const a=make({fest:{coins:0}}),b=make(),c=make(),w=world([a,b,c]);const siege=()=>{w.run(L.march+L.exile+L.warn,()=>w.g.state.phase!=='cerco',1000);const z=rules.provinces[w.g.state.target];Object.assign(a,{x:z.village.x+40,y:z.village.y+90});Object.assign(b,{x:z.village.x-40,y:z.village.y+90});return {z,boss:w.mobs.find(m=>m.legion==='general')}}
 let {z,boss}=siege();w.run(1000);assert.equal(boss.max,Math.ceil(Math.ceil(z.tier*L.hp)*(1+L.each)));w.run(16000);assert(d(boss,a)<60||d(boss,b)<60,'não avançou');assert(w.mobs.filter(m=>m.legion==='soldado').length>=6)
 assert.equal(w.g.strike(a,boss,500,2,w.t),500);boss.h-=500;w.g.strike(b,boss,100,1,w.t);boss.h=0;w.run(200);assert.equal(w.g.state.phase,'exilio');assert.equal(w.mobs.length,0);assert.equal(a.gold,L.prize.gold*z.tier);assert.equal(b.gold,a.gold);assert.equal(c.gold,0);assert.equal(a.fest.coins,L.prize.coins);assert.equal(w.g.state.rival.id,a.id);assert.equal(w.g.state.resist,2)
 ;({z,boss}=siege());assert.match(w.news.at(-1),new RegExp(a.name+', eu lembro'));assert.equal(w.g.strike(b,boss,100,2,w.t),70);assert.equal(w.g.strike(b,boss,100,1,w.t),100);w.run(20000,()=>{boss.h=boss.max});assert.equal(boss.prey,a.id,'não foi atrás do rival')
 // Reinício no meio do cerco: recua sem deixar bicho, e a memória fica.
 const again=world([a],structuredClone(w.data));assert.equal(again.g.state.phase,'marcha');assert.equal(again.g.state.rival.id,a.id);assert.equal(again.g.state.falls,1);assert(!('now' in boss),'campo de relógio vaza na rede')
}
{ // Torres avisam antes e dão mais tempo. No limite de vilas, ele não toma outra.
 const p=make(),w=world([p],{},{works:k=>k==='torres'});w.run(L.march-L.warn+2000,null,1000);assert.match(w.news.at(-1),/Fogo nas torres/);assert(w.g.view().target!=null);assert.equal(w.g.state.phase,'marcha');w.run(L.warn+2000,null,1000);assert.equal(w.g.state.phase,'cerco');assert(w.g.siege().end-w.t>L.siege+3*60000)
 const held=Object.fromEntries(L.villages().slice(0,L.most).map(z=>[z.i,{since:1}])),q=world([make()],{legion:{phase:'marcha',wait:1000,held}});q.run(L.march*3,null,1000);assert.equal(q.g.state.phase,'marcha');assert.equal(q.g.view().held.length,L.most)
}
for(const bad of [5,{phase:'x',wait:'a',held:[1],rival:5,resist:99},{held:{zz:{},36:null},at:-1,rival:{id:'a',name:'b',n:'x'}}]){const w=world([make()],{legion:bad});w.run(3000);assert(w.g.view().held.length===0);assert(Number.isFinite(w.g.state.wait))}
// ---- Obras.
const build=(data={})=>{const nodes=[],veins=new Map(),news=[],b=works({data,nodes,veins,messages:news,earn:(p,n)=>p.xp+=n,save(){},persist(){},stop(){}});return {b,nodes,veins,news,data}}
for(const w of W.list){assert.equal(w.phases.length,3);for(const f of w.phases)for(const [k,n] of Object.entries(f))assert(W.goods[k]&&n>0);for(const g of w.gates||[w]){assert(!rules.peakAt(g.x,g.y,60));assert(rules.province(g.x,g.y)?.wild)}}
{
 const x=build(),{b,news}=x,w=W.get('jardim'),p=make({x:w.x+20,y:w.y,last:1e9,bag:Array(22).fill(500),stock:[0,500,0,0,0,0,0,0,0],gold:9000}),give=(key,n)=>b.action(p,{op:'workGive',id:'jardim',key,n},1e9);assert.match(give('lingote',5),/não precisa/);for(const n of [0,-5,1.5,99,'3',null])assert.match(give('erva',n),/inválida/);for(const k of ['constructor','__proto__',null])assert.match(give(k,5),/não precisa/)
 assert.match(give('erva',50),/\+50 erva/);assert.equal(p.bag[1],450);give('erva',50);give('erva',50);assert.equal(b.state.jardim.given.erva,120);assert.equal(p.bag[1],380,'cobrou a mais');assert.match(give('erva',1),/suficiente/);give('madeira',40);assert.equal(b.state.jardim.phase,1);assert.match(news[0],/fase 2/)
 const again=build(structuredClone(x.data));assert.equal(again.b.state.jardim.phase,1);assert.equal(again.nodes.length,0);assert.match(b.action(p,{op:'workRest',id:'jardim'},1e9),/não terminou/);for(let i=0;i<40&&!b.ready('jardim');i++)for(const k of ['pedra','tinta','essencia'])give(k,20),give('ouro',1000);assert(b.ready('jardim'));assert.equal(x.nodes.length,8);assert.deepEqual([...new Set(x.nodes.map(n=>n.type))].sort(),[0,1,2,3]);assert.match(give('erva',1),/pronta/);assert.equal(build(structuredClone(x.data)).nodes.length,8);assert.deepEqual(b.view(p).find(s=>s.key==='jardim').names,[p.name]);p.x+=900;assert(!('names' in b.view(p).find(s=>s.key==='jardim')));assert.match(give('erva',1),/Chegue perto/)
}
{
 const done=Object.fromEntries(W.list.map(w=>[w.key,{phase:3,who:{}}])),{b}=build({works:done}),w=W.get('arcos'),p=make({x:w.x,y:w.y+20,gold:25,last:1e9,hp:5,mp:0}),go=o=>b.action(p,o,1e9);assert.match(go({op:'workGate',id:'arcos',i:0}),/outro arco/);for(const i of [9,-1,null,'1'])assert.match(go({op:'workGate',id:'arcos',i}),/outro arco/);assert.match(go({op:'workGate',id:'arcos',i:2}),/Espelhos/);assert.equal(p.gold,15);assert.equal(W.gate(p,w),2);go({op:'workGate',id:'arcos',i:1});assert.match(go({op:'workGate',id:'arcos',i:0}),/custa 10/);p.flash=1e9;assert.match(go({op:'workGate',id:'arcos',i:0}),/sem combate/)
 const e=W.get('estalagem');Object.assign(p,{x:e.x,y:e.y,flash:0});assert.match(go({op:'workRest',id:'estalagem'}),/descansou/);assert.equal(p.hp,rules.stats(p).hp)
}
for(const bad of [5,{jardim:5},{jardim:{phase:99,given:'x',who:[1]}},{jardim:{phase:1,given:{erva:9e9,pedra:'x'},who:{a:null,b:{name:'B',n:'x'}}}}]){const {b}=build({works:bad});assert(b.state.jardim.phase<=3);b.view(make())}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'reino-')),DB=join(dir,'t.sqlite'),PORT=3967,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
try{
 await boot();for(const f of ['realmlife.js','realmlife-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);const {token}=await post({token:null,create:{name:'Defensora',job:0,race:0,skin:0,hair:0,color:0}});await down()
 const z=rules.provinces[36],q=L.post(z),db=new DatabaseSync(DB),realm=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data);realm.legion={phase:'marcha',wait:9e8,at:36,held:{36:{since:1}}};realm.works={estalagem:{phase:2,given:{tinta:12,essencia:40,ouro:1190},who:{x:{name:'Antiga',n:5}}}};db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(realm))
 db.exec(`UPDATE heroes SET data=json_set(data,'$.x',${q.x+50},'$.y',${q.y},'$.gx',${q.x+50},'$.gy',${q.y},'$.level',60,'$.gold',100,'$.hp',400,'$.guard',9e15,'$.bag[17]',1,'$.talents[0]',900)`);db.close();await boot()
 let r;for(let i=0;i<260;i++){r=await post({token});if(!r.legion.held.length)break;const m=r.mobs.find(m=>m.legion);if(m)await post({token,focus:m.id,x:m.x+20,y:m.y,k:i%3});await wait(90)}assert.equal(r.legion.held.length,0,'não libertou');assert(me(r).legionWins===1&&me(r).gold>=100+L.free.gold*2)
 await down();const e=W.get('estalagem'),db2=new DatabaseSync(DB);db2.exec(`UPDATE heroes SET data=json_set(data,'$.x',${e.x},'$.y',${e.y+30},'$.gx',${e.x},'$.gy',${e.y+30})`);db2.close();await boot();r=await post({token,action:{op:'workGive',id:'estalagem',key:'ouro',n:50}});assert.match(r.note,/\+10 ouro/);assert.equal(r.works.find(s=>s.key==='estalagem').phase,3);assert.deepEqual(r.works.find(s=>s.key==='estalagem').names.sort(),['Antiga','Defensora']);await down();await boot();r=await post({token});assert.equal(r.works.find(s=>s.key==='estalagem').phase,3);assert.equal(r.legion.held.length,0);assert(r.season.ends>r.now)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Mundo vivo: 4 estações, 8 visitantes, festival, cerco, vila tomada, memória, torres, 4 obras, placa e reinício OK')
