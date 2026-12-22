// Submundo: anéis, rio, portal, eventos, missões, Tribunal, Nihil e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings'])await import('./'+f+'.js')
const {realmsWorld,eventAt}=await import('./isles.mjs')
const {expeditions,inHazard,kinds}=await import('./expeditions.mjs')
const S=rules.umbra,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

// ---- Dados e geometria.
assert.equal(S.islands.length,12);assert.equal(Object.keys(S.creatures).length,25);assert.equal(Object.keys(S.giants).length,9)
const flood=(ok,from=S.dock.land)=>{const seen=new Set(),q=[from];while(q.length){const [a,b]=q.pop(),k=a+','+b;if(seen.has(k)||!ok(a,b))continue;seen.add(k);q.push([a+10,b],[a-10,b],[a,b+10],[a,b-10])}return seen}
const reach=(land,x,y)=>[...land].some(k=>{const [a,b]=k.split(',').map(Number);return Math.hypot(a-x,b-y)<13})
{
 // O rio separa os anéis: a pé só se anda no de fora; do outro lado, tudo se liga pelas pontes de corrente.
 const out=flood(S.solid),deep=flood(S.solid,S.ferries[0].to);for(const z of S.islands){assert.equal(reach(out,z.x,z.y),!z.ring,z.name);assert.equal(reach(deep,z.x,z.y),!!z.ring,z.name);assert.equal(S.near(z.x,z.y),z)}
 for(const f of S.ferries){assert(reach(out,...f.from));assert(reach(deep,...f.to))}
 for(const q of [...S.treasures,...Object.values(S.gates),...Object.values(S.gates).map(g=>({x:g.x,y:g.y+44}))]){const z=S.near(q.x,q.y);assert(S.solid(q.x,q.y)&&reach(z.ring?deep:out,q.x,q.y),JSON.stringify(q))}
 for(const q of [...S.folk.flatMap(n=>[...n.day,...n.night].map(([x,y])=>({x,y}))),{x:S.passage.exit[0],y:S.passage.exit[1]}])assert(S.solid(q.x,q.y)&&reach(out,q.x,q.y),JSON.stringify(q))
 assert(S.quests.filter(q=>q.digs).every(q=>q.goal<=S.treasures.filter(t=>!S.islands[t.isle].ring).length),'braseiros demais do outro lado')
}
for(const n of S.folk){let o=S.folkAt(n,0);for(let t=200;t<S.day*4;t+=200){const q=S.folkAt(n,t);assert(dist(q,o)<20,n.name);o=q}}
for(let k=0;k<400;k++){const list=S.lightsAt(k);assert.equal(new Set(list.map(q=>q.x+','+q.y)).size,8);for(const q of list)assert(S.solid(q.x,q.y))}
assert.equal(S.passage.room,0)

// ---- Mundo com relógio controlado.
let T=480000*8000+1000
const stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null}
const make=(id,o={})=>({id,name:id,room:60,x:-200,y:900,gold:900,level:62,job:0,race:0,xp:0,hits:0,kills:0,hp:600,mp:100,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],book:{},last:T,practice:Array(9).fill(0),discipline:[],...o})
const setup=(random,...heroes)=>{
 const players=new Map(heroes.map(p=>[p.id,p])),mobs=[],nodes=[],messages=[],hurt=[],earn=(p,n)=>p.xp+=n,save=()=>{}
 const exp=expeditions({players,mobs,stop,save,earn,messages,random,damage(p,n){hurt.push([p.id,n]);p.hp-=n;if(p.hp<=0)p.down=T+15000}})
 const world=realmsWorld({players,mobs,nodes,messages,stop,save,earn,expeditions:exp,random})
 return {players,mobs,nodes,messages,hurt,exp,world,run(ms,step=100,each){for(const end=T+ms;T<end;){T+=step;for(const p of players.values()){p.last=T;if(p.god)p.hp=1e6;world.step(p,T)}world.tick(T);each?.()}}}
}
// Portal com nível, distância e briga.
{
 const p=make('a',{room:0,x:S.passage.x,y:S.passage.y,level:59}),{world}=setup(()=>.4,p),go=r=>world.action(p,{op:'passage',r},T)
 assert.match(go(3),/nível 60/);p.level=60;p.x+=200;assert.match(go(3),/Aproxime/);p.x-=200;p.target='m';p.at=T-1000;assert.match(go(3),/briga/);p.target=null
 assert.match(go(3),/Submundo/);assert.equal(p.room,60);assert(S.solid(p.x,p.y));[p.x,p.y]=S.passage.exit;assert.match(go(3),/De volta/);assert.equal(p.room,0);assert(Math.hypot(p.x-S.passage.x,p.y-S.passage.y)<70)
}
// O barqueiro cruza o rio, ida e volta.
for(const f of S.ferries){const p=make('a'),w=setup(()=>.4,p);[p.x,p.y]=f.from;assert.match(w.world.action(p,{op:'row',i:f.i},T),/barqueiro/);assert(!p.rowing.fly);w.run(16000);assert(!p.rowing);assert(Math.hypot(p.x-f.to[0],p.y-f.to[1])<1);w.world.action(p,{op:'row',i:f.i},T);w.run(16000);assert(Math.hypot(p.x-f.from[0],p.y-f.from[1])<1)}
// Bichos em chão firme; dos quatro reinos juntos nenhum repete identificador.
{
 const p=make('a'),w=setup(Math.random,p),herd=w.world.worlds[3].herd;assert.equal(herd.length,92);assert.equal(new Set([...w.mobs,...w.nodes].map(a=>a.id)).size,w.mobs.length+w.nodes.length)
 for(const m of herd){assert(S.solid(m.x,m.y));assert(dist(m,S.haven)>250)}for(const n of w.nodes.filter(n=>n.room===60))assert(S.solid(n.x,n.y))
 for(const m of herd.slice(0,40)){p.x=m.x+60;p.y=m.y;p.room=60;w.run(1200);assert(S.solid(m.x,m.y),m.label+' caiu')}
}
// Eventos.
{
 assert.deepEqual([0,1,2,3].map(i=>eventAt(480000*(8000+i),S).kind),['perdidas','cobranca','feira','ocos'])
 T=480000*8000+1000;const p=make('a'),w=setup(()=>.4,p);S.lightsAt(8000).forEach((q,i)=>{Object.assign(p,{x:q.x,y:q.y});assert.match(w.world.action(p,{op:'isleLight',i},T),i<7?/Alma guiada/:/encontraram a luz/)});assert.equal(p.gold,1220);assert.equal(p.pack.length,1)
 for(const [n,count] of [[8001,8],[8003,9]]){T=480000*n+1000;const z=S.islands[eventAt(T,S).isle];Object.assign(p,{x:z.x,y:z.y,god:true});w.run(300);const crew=w.mobs.filter(m=>m.event===n&&m.room===60);assert(crew.length>=count-2,n+': '+crew.length);const gold=p.gold;for(const m of crew){m.h=0;m.respawn=Infinity}w.run(1500);assert.equal(p.gold,gold+360)}
}
// Missões.
{
 const p=make('a'),{world}=setup(()=>.4,p),at=id=>{const q=S.folkAt(S.folk.find(n=>n.id===id),T);p.x=q.x;p.y=q.y},give=()=>{at('vela');return world.action(p,{op:'isleQuest'},T)}
 for(const id of ['osso','mema','tristao']){at(id);world.action(p,{op:'isleTalk',id},T)}assert.match(give(),/nome/);p.book['Alma errante']=8;assert.match(give(),/paz/);for(const s of S.treasures.slice(0,6)){p.x=s.x;p.y=s.y;assert.match(world.action(p,{op:'isleDig',i:s.i},T),/acendeu/)}assert.match(world.action(p,{op:'isleDig',i:5},T),/já é seu/);assert.equal(p.umbraFires.length,6);assert.match(give(),/Caminho/);p.book['Cão do Flegetonte']=8;assert.match(give(),/lado do rio/);p.sea={tribunal:1};assert.match(give(),/peso/);p.sea.nihil=1;assert.match(give(),/Aquele que Voltou/);assert(p.umbraTitle)
}
const team=(ids,gate,o)=>ids.map((id,i)=>make(id,{squad:'x',x:gate.x+i*9,y:gate.y+40,hp:1e6,god:true,...o}))
const free=(hall,list)=>{let n=0;for(let x=-340;x<=340;x+=10)for(let y=-130;y<=205;y+=10)if(S.halls[hall].open(x,y)&&!list.some(h=>inHazard(h,{x,y})))n++;return n}
const escape=(r,hall)=>{let min=1e9;for(const at of new Set(r.hazards.map(h=>h.at)))min=Math.min(min,free(hall,r.hazards.filter(h=>Math.abs(h.at-at)<60)));return min}
// Sentença: parado poupa quem fica, corra poupa quem anda.
const verdict=(w,r,a,b,mode)=>{
 r.verdict=null;r.next=T+60000;r.hazards.length=0;w.run(100);const hurt=w.hurt;let min=T;r.turn=0;r.next=T;const seen=()=>r.verdict;w.run(200);assert(seen(),'sem sentença');r.verdict.mode=mode;r.hazards.length=0;r.next=T+60000;const end=r.verdict.at+200;hurt.length=0
 let k=0;w.run(end-T,100,()=>{k++;b.x=k%2?-40:40;b.y=60;a.x=-90;a.y=60;r.hazards.length=0});return new Set(hurt.filter(q=>q[1]>=60).map(q=>q[0]))
}
// Tribunal dos Mortos.
{
 let dice=.1;const [a,b]=team(['a','b'],S.gates.tribunal),w=setup(()=>(dice=(dice+.37)%1),a,b);w.exp.start(a,'tribunal',T);const r=w.exp.runs.get(a.room);assert.equal(rules.realm(a.room),S)
 // Cérbero: cada terço de vida apaga uma cabeça.
 assert.equal(r.heads,3);let min=1e9;w.run(20000,100,()=>min=Math.min(min,escape(r,0)));r.boss.h=r.boss.max*.6;w.run(200);assert.equal(r.heads,2);r.boss.h=r.boss.max*.2;w.run(200);assert.equal(r.heads,1);w.run(12000,100,()=>min=Math.min(min,escape(r,0)));assert(min>60,'Cérbero sem saída: '+min);r.boss.h=0;w.run(200)
 // Balança: azul que chega e vermelha derrubada contam; quatro erros recomeçam.
 assert.equal(r.hall,1);w.run(6000);assert(r.souls.length);let ok=0;w.run(200);const before=r.good;let fallen=0;w.run(20000,100,()=>{for(const m of r.souls)if(m.sea==='manchada'&&m.h>0){m.h=0;fallen++}});assert(fallen&&r.good>before&&!r.wrong,'azuis: '+r.good+' erros '+r.wrong);r.good=5;let reset=false;w.run(60000,100,()=>{for(const m of r.souls)if(m.sea==='justa')m.h=0;reset||=/recomeça/.test(r.text)});assert(reset);r.wrong=0;r.good=13;let next=false;w.run(30000,100,()=>{if(r.hall===1)for(const m of r.souls)if(m.sea==='manchada')m.h=0;next||=r.hall===2});assert(next)
 // Ceifador: a escuridão só poupa a lanterna, e a lanterna está dentro da sala.
 let dark=0;w.run(24000,100,()=>{for(const h of r.hazards.filter(h=>h.shape==='storm')){dark++;const s=h.safe[0];assert(S.halls[2].open(s.x,s.y));assert(!inHazard(h,s));assert(inHazard(h,{x:s.x>0?-230:230,y:0}))}});assert(dark);assert(w.world.view(a,T).run.extra.lamp);r.boss.h=0;w.run(200)
 // Minos.
 assert.equal(r.hall,3);assert.deepEqual([...verdict(w,r,a,b,'parado')],['b']);assert.deepEqual([...verdict(w,r,a,b,'corra')],['a']);r.next=T;min=1e9;w.run(20000,100,()=>min=Math.min(min,escape(r,3)));assert(min>40,'Minos sem saída: '+min);r.boss.h=0;w.run(200);assert(r.won);assert.equal(a.sea.tribunal,1);w.exp.leave(a);assert(S.solid(a.x,a.y));assert.equal(a.room,60)
}
// Nihil.
{
 let dice=.1;const [a,b]=team(['a','b'],S.gates.nihil),w=setup(()=>(dice=(dice+.37)%1),a,b);assert.match(w.exp.start(a,'nihil',T),/Tribunal/);a.sea={tribunal:1};w.exp.start(a,'nihil',T);const r=w.exp.runs.get(a.room);let min=1e9
 const watch=ms=>w.run(ms,100,()=>min=Math.min(min,escape(r,4)));watch(22000);assert.equal(r.phase,1)
 r.verdict={mode:'corra',start:T,watch:T+1700,at:T+3000,mark:null};r.extra={verdict:{...r.verdict}};
 r.boss.h=r.boss.max*.69;w.run(200);assert(r.phase===2&&r.boss.shield);assert(!r.verdict&&!r.extra.verdict,'sentença cancelada na troca de fase');w.run(3000);const sons=w.mobs.filter(m=>m.room===a.room&&m.sea==='filho'&&m.h>0);assert.equal(sons.length,4);w.run(8000);assert(r.phase===2);for(const m of sons)m.h=0;w.run(200);assert(r.phase===3&&!r.boss.shield)
 let halves=0;watch(20000);w.run(12000,100,()=>{halves=Math.max(halves,new Set(r.hazards.filter(h=>h.shape==='box').map(h=>Math.sign(h.x))).size)});assert.equal(halves,2)
 r.boss.h=r.boss.max*.2;w.run(200);assert.equal(r.phase,4);watch(60000);assert(r.edge>=112);assert(min>50,'Nihil sem saída: '+min);r.boss.h=0;w.run(200);assert(r.won);assert.equal(b.sea.nihil,1)
 const lost=make('z',{room:rules.realmTools.EXPEDITION+4*700+3});w.exp.recover(lost);assert.equal(lost.room,60)
}
assert(Object.values(kinds).every(k=>rules.realms[k.realm]))
// ---- Arte.
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8'),art=file('umbra-art.js'),scene=file('lands-scene.js')+art+file('terra-art.js')+file('jade-art.js')+file('isles-art.js'),land=file('lands-draw.js')
const has=(text,name,why)=>assert(new RegExp('^\\s+'+name+'\\(d','m').test(text),why+' sem desenho: '+name)
for(const a of [...Object.values(S.creatures),...Object.values(S.giants)])has(art,a[1],'Corpo')
for(const z of S.islands){for(const n of z.props)assert(new RegExp('^\\s+'+n+'\\(d,A','m').test(scene),'Objeto sem desenho: '+n);assert(scene.includes("case '"+z.ground+"'"),z.ground);assert(['nevoa','raio'].includes(z.weather)||new RegExp('^ '+z.weather+':\\[','m').test(land),z.weather)}
for(const n of S.folk)has(scene,n.kind,'Povo');for(const b of S.buildings)has(art,b[0],'Prédio')

// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'umbra-')),DB=join(dir,'t.sqlite'),PORT=3951,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
const edit=o=>{const d=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))d.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);d.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'Virgilia',job:0,race:0,skin:0,hair:0,color:0}});await down();edit({room:0,x:S.passage.x,y:S.passage.y-20,gx:S.passage.x,gy:S.passage.y-20,level:61,hp:300});await boot()
 for(const f of ['umbra.js','umbra-art.js','umbra-draw.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token,action:{op:'passage',r:3}});assert.equal(me(r).room,60,r.note);await down();await boot();r=await post({token});assert.equal(me(r).room,60)
 for(const action of [{op:'visit',item:3},{op:'atlas',i:3}]){r=await post({token,action});assert.equal(me(r).room,60);assert.match(r.note,/só se sai/);await wait(80)}
 // O rio segura quem tenta atravessar a nado, e a borda segura quem anda para o vazio.
 for(const [x,y] of [[0,0],[-900,2500]]){for(let i=0;i<60;i++){r=await post({token,x,y});await wait(50)}assert(S.solid(me(r).x,me(r).y));assert.equal(S.near(me(r).x,me(r).y).ring,0)}
 await down();edit({x:S.gates.tribunal.x,y:S.gates.tribunal.y+40,hp:300});await boot();r=await post({token,action:{op:'expStart',id:'tribunal'}});assert(me(r).room>=2e6,r.note);await down();await boot();r=await post({token});assert.equal(me(r).room,60)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Submundo: 12 círculos, rio, portal, 25 criaturas, 9 chefes, eventos, missões, Tribunal, Nihil e reinício OK')
