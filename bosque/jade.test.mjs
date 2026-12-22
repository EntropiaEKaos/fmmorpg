// Império de Jade: geometria, viagem, eventos, missões, torre, dragão e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings'])await import('./'+f+'.js')
const {realmsWorld,eventAt}=await import('./isles.mjs')
const {expeditions,inHazard,kinds}=await import('./expeditions.mjs')
const S=rules.jade,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

// ---- Dados e geometria.
assert.equal(S.islands.length,12);assert.equal(Object.keys(S.creatures).length,25);assert.equal(Object.keys(S.giants).length,10)
const all=rules.realms.flatMap(r=>[...Object.values(r.creatures),...Object.values(r.giants)].map(a=>a[0]));assert.equal(new Set([...all,...rules.provinces.flatMap(z=>z.species)]).size,all.length+249,'nome repetido')
assert.equal(new Set(rules.realms.flatMap(r=>[...Object.keys(r.creatures),...Object.keys(r.giants)])).size,all.length,'chave repetida entre reinos')
// Salas de um reino nunca colidem com as de outro nem com cidades, raids ou o Farol.
const rooms=rules.realms.flatMap(r=>[r.room,...Array.from({length:r.ships.length*2},(_,i)=>r.deck+i)]);assert.equal(new Set(rooms).size,rooms.length);assert(rooms.every(r=>r>22&&r<100&&!rules.isTown(r)))
const flood=block=>{const seen=new Set(),q=[S.dock.land];while(q.length){const [a,b]=q.pop(),k=a+','+b;if(seen.has(k)||!S.open(a,b)||block?.some(g=>Math.hypot(a-g.x,b-g.y)<70))continue;seen.add(k);q.push([a+10,b],[a-10,b],[a,b+10],[a,b-10])}return seen}
const reach=(land,x,y)=>{for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const a=S.dock.land[0],b=S.dock.land[1];if(land.has((a+Math.round((x-a)/10+i)*10)+','+(b+Math.round((y-b)/10+j)*10)))return true}return false}
{
 const land=flood(),spots=[...S.treasures,...S.bridges,...S.portals,...Object.values(S.gates).map(g=>({x:g.x,y:g.y+44})),...S.folk.flatMap(n=>[...n.day,...n.night].map(([x,y])=>({x,y}))),...S.islands.filter(z=>S.open(z.x,z.y))]
 for(const q of spots){assert(S.open(q.x,q.y)&&reach(land,q.x,q.y),'isolado: '+JSON.stringify(q))}
 // A Muralha separa mesmo: sem os portões, o norte fica fora de alcance. Sem as pontes, tudo além do rio.
 const north=S.islands.filter(z=>z.y<-100),beyond=S.islands.filter(z=>[3,4,5].includes(z.i))
 const noGate=flood(S.portals),noBridge=flood(S.bridges)
 for(const z of north){assert(reach(land,z.x,z.y));assert(!reach(noGate,z.x,z.y),z.name+' sem portão')}
 for(const z of beyond)assert(!reach(noBridge,z.x,z.y),z.name+' sem ponte')
 for(const x of [-1799,1799])for(let y=-1000;y<1200;y+=50)assert(!S.open(x,y))
}
for(const n of S.folk){let old=S.folkAt(n,0);for(let t=200;t<S.day*4;t+=200){const q=S.folkAt(n,t);assert(dist(q,old)<20,n.name+' saltou');old=q}}
for(let k=0;k<400;k++)for(const q of S.lightsAt(k))assert(S.open(q.x,q.y),'lanterna fora: '+k)
for(const s of S.ships)assert(s.room===30?rules.isles.open(s.x,s.y)&&rules.isles.open(s.x-4,s.y+18):rules.capital(s.room).open(s.x,s.y)&&rules.capital(s.room).open(s.x-4,s.y+18),s.name)

// ---- Mundo com relógio controlado.
let T=480000*8004+1000
const stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null}
const make=(id,o={})=>({id,name:id,room:40,x:0,y:880,gold:900,level:34,job:0,race:0,xp:0,hits:0,kills:0,hp:500,mp:100,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],book:{},last:T,practice:Array(9).fill(0),discipline:[],...o})
const setup=(random,...heroes)=>{
 const players=new Map(heroes.map(p=>[p.id,p])),mobs=[],nodes=[],messages=[],hurt=[],earn=(p,n)=>p.xp+=n,save=()=>{}
 const exp=expeditions({players,mobs,stop,save,earn,messages,random,damage(p,n){hurt.push([p.id,n]);p.hp-=n;if(p.hp<=0)p.down=T+15000}})
 const world=realmsWorld({players,mobs,nodes,messages,stop,save,earn,expeditions:exp,random})
 return {players,mobs,nodes,messages,hurt,exp,world,run(ms,step=100,each){for(const end=T+ms;T<end;){T+=step;for(const p of players.values()){p.last=T;if(p.god)p.hp=1e6;world.step(p,T)}world.tick(T);each?.()}}}
}
// Navio: sai da Baía ou de Ondália e volta para lá; cada reino cuida do próprio convés.
{
 const p=make('a',{room:30,x:-230,y:150,level:29}),{world}=setup(()=>.4,p),go=(r,i)=>world.action(p,{op:'sail',r,i},T)
 assert.match(go(1,0),/nível 30/);p.level=30;assert.match(go(0,0),/capitania/);assert.match(go(1,0),/Junco Dourado/);assert.equal(p.gold,810);assert.equal(p.room,41);assert(world.open(p,p.x,p.y));assert.equal(world.view(p,T).realm,1)
 world.step(p,T+S.crossing);assert.equal(p.room,40);assert(S.open(p.x,p.y))
 Object.assign(p,{x:S.dock.x,y:S.dock.y});assert.match(go(1,0),/Junco/);world.action(p,{op:'sailSkip'},T);assert.equal(p.room,30);assert(rules.isles.open(p.x,p.y))
 p.room=20;p.x=-556;p.y=-74;assert.match(go(1,1),/Garça/);assert.equal(p.room,43)
 for(const [r,i] of [[2,0],[-1,0],['1',0],[1,'0'],[1,2]]){p.room=40;Object.assign(p,{x:S.dock.x,y:S.dock.y});const out=go(r,i);assert(/desconhecido|capitania/.test(out),out)}
}
// Bichos ficam em terra firme, longe do porto, e o mundo dos dois reinos convive.
{
 const p=make('a'),w=setup(Math.random,p),herd=w.world.worlds[1].herd;assert.equal(herd.length,92);assert.equal(new Set([...w.mobs,...w.nodes].map(a=>a.id)).size,w.mobs.length+w.nodes.length)
 for(const m of herd){assert(S.open(m.x,m.y),m.label);assert(dist(m,S.haven)>250,m.label+' no porto')}for(const n of w.nodes.filter(n=>n.room===40))assert(S.open(n.x,n.y),n.id)
 for(const m of herd.slice(0,40)){p.x=m.x+60;p.y=m.y;w.run(1500);assert(S.open(m.x,m.y),m.label+' saiu do mapa')}
}
// Eventos: festival paga ao soltar as oito, só uma vez; caravana vende; jiangshi e sombras têm prêmio.
{
 const seen=[0,1,2,3].map(i=>eventAt(480000*(8004+i),S).kind);assert.deepEqual(seen,['festival','sombras','caravana','jiangshi'])
 T=480000*8004+1000;const p=make('a'),w=setup(()=>.4,p),slot=8004
 S.lightsAt(slot).forEach((q,i)=>{assert.match(w.world.action(p,{op:'isleLight',i},T),i||dist(p,q)>40?/perto/:/./);Object.assign(p,{x:q.x,y:q.y});assert.match(w.world.action(p,{op:'isleLight',i},T),i<7?/solta/:/Todas no céu/);assert.match(w.world.action(p,{op:'isleLight',i},T),/já soltou/)})
 assert.equal(p.gold,1040);assert.equal(p.xp,700);assert.equal(p.pack.length,1);for(const i of [8,-1,'length',null])assert.match(w.world.action(p,{op:'isleLight',i},T),/perto/)
 for(const [n,count] of [[8005,7],[8007,9]]){T=480000*n+1000;const e=eventAt(T,S),z=S.islands[e.isle];Object.assign(p,{x:z.x,y:z.y,hp:1e6});w.run(300);const crew=w.mobs.filter(m=>m.event===n&&m.room===40);assert(crew.length>=count-2,crew.length+'');assert(crew.every(m=>S.open(m.x,m.y)));const gold=p.gold;for(const m of crew){m.h=0;m.respawn=Infinity}w.run(1500);assert.equal(p.gold,gold+180)}
 T=480000*8006+1000;Object.assign(p,S.folkAt(S.folk.find(n=>n.id==='lian'),T));p.gold=1000;assert.match(w.world.action(p,{op:'isleTrade',i:0},T),/fechado/);assert.equal(p.bag[14],8);assert.match(w.world.action(p,{op:'isleTrade',i:0},T),/Uma compra/)
}
// Missões do império não se misturam com as do Arquipélago.
{
 const p=make('a',{isleTale:{n:5,start:0,talk:[]},digs:[0,1]}),{world}=setup(()=>.4,p),at=id=>{const q=S.folkAt(S.folk.find(n=>n.id===id),T);p.x=q.x;p.y=q.y},give=()=>{at('mei');return world.action(p,{op:'isleQuest'},T)}
 assert.match(give(),/falta/);for(const id of ['kenji','bao','lian']){at(id);world.action(p,{op:'isleTalk',id},T)}assert.match(give(),/Boas maneiras/)
 p.book['Sapo samurai']=8;assert.match(give(),/brejo/);for(const s of S.treasures.slice(0,5)){p.x=s.x;p.y=s.y;assert.match(world.action(p,{op:'isleDig',i:s.i},T),/sino respondeu/)}assert.match(give(),/Sinos/)
 p.book['Oni rubro']=8;assert.match(give(),/Máscaras/);p.sea={torre:1};assert.match(give(),/torre/);p.sea.tianlong=1;assert.match(give(),/Amigo do Dragão/);assert(p.jadeTitle&&!p.seaTitle);assert.equal(p.digs.length,2);assert.equal(p.isleTale.n,5)
}
const team=(ids,gate,o)=>ids.map((id,i)=>make(id,{squad:'x',x:gate.x+i*9,y:gate.y+40,hp:1e6,god:true,...o}))
// Torre de Jade, andar por andar.
{
 let dice=.1;const a=team(['a','b'],S.gates.torre),w=setup(()=>(dice=(dice+.37)%1),...a),view=()=>w.world.view(a[0],T).run
 w.exp.start(a[0],'torre',T);const room=a[0].room,r=w.exp.runs.get(room);assert.equal(rules.realm(room),S);assert(rules.atSea(room));assert.equal(r.boss,null)
 for(const m of w.mobs)if(m.room===room)m.h=0;w.run(200);assert.equal(r.boss.sea,'leao');const from={x:r.boss.x,y:r.boss.y};w.run(6000);assert(dist(from,r.boss)>40);assert(S.halls[0].open(r.boss.x,r.boss.y));r.boss.h=0;w.run(200)
 // Memória: errar repete a rodada e chama reflexos; acertar três rodadas abre a escada.
 assert.equal(r.hall,1);assert(view().show.order.length===3);const visit=i=>{Object.assign(a[0],{x:0,y:0});w.run(100);Object.assign(a[0],{x:r.lamps[i].x,y:r.lamps[i].y});w.run(100)}
 a[1].x=0;a[1].y=0;w.run(6000);assert.equal(r.show,null);const wrong=(r.order[0]+1)%4;visit(wrong);assert(r.show);assert(w.mobs.some(m=>m.sea==='reflexo'&&m.room===room))
 for(let n=0;n<3;n++){assert.equal(r.order.length,3+n);a[0].x=a[0].y=0;w.run(9000);for(const i of [...r.order])visit(i)}
 // Yin e Yang: um levanta o outro depois de 10 s.
 w.run(200);assert.equal(r.hall,2);assert.equal(view().pair.length,2);r.pair[0].h=0;w.run(9000);assert.equal(r.pair[0].h,0);Object.assign(r.pair[1],{x:225,y:0,root:T+5000});w.run(1500);assert(r.pair[0].h>0);assert(S.halls[2].open(r.pair[0].x,r.pair[0].y));r.pair[0].h=0;w.run(300);r.pair[1].h=0;w.run(200)
 // Raposa: quatro formas, uma com sombra; a ilusão acaba sozinha.
 assert.equal(r.hall,3);r.boss.h=r.boss.max*.7;w.run(200);let fakes=w.mobs.filter(m=>m.decoy&&m.h>0);assert.equal(fakes.length,3);assert(!r.boss.decoy);const hp=r.boss.h;fakes[0].h=0;w.run(100);assert(r.boss.h>hp);assert(r.hazards.some(h=>h.radius===86))
 r.boss.h=r.boss.max*.49;w.run(200);assert.equal(w.mobs.filter(m=>m.decoy&&m.h>0).length,3);
 w.run(15500);assert(!w.mobs.some(m=>m.decoy&&m.h>0));assert(!r.hazards.some(h=>h.radius===86));r.boss.h=0;w.run(200);assert(r.won);assert.equal(a[0].gold,1220);assert.equal(a[0].sea.torre,1);w.exp.leave(a[0]);assert.equal(a[0].room,40);assert(S.open(a[0].x,a[0].y))
}
// Tianlong: exige a torre; o leque e a tempestade sempre têm saída.
{
 let dice=.1;const a=team(['a','b'],S.gates.tianlong),w=setup(()=>(dice=(dice+.37)%1),...a);assert.match(w.exp.start(a[0],'tianlong',T),/Torre de Jade/);a[1].sea={torre:1};w.exp.start(a[0],'tianlong',T);const r=w.exp.runs.get(a[0].room);assert.equal(r.hall,4)
 const free=list=>{let n=0;for(let x=-330;x<=330;x+=10)for(let y=-130;y<=200;y+=10)if(S.halls[4].open(x,y)&&!list.some(h=>inHazard(h,{x,y})))n++;return n}
 w.run(3700);const fan=r.hazards.filter(h=>h.shape==='line');assert.equal(fan.length,6);assert(free(fan)>300)
 r.boss.h=r.boss.max*.69;w.run(200);assert.equal(r.phase,2);assert(r.boss.shield&&w.world.view(a[0],T).run.fly);let storms=0,ids=new Set();w.run(22000,100,()=>{for(const h of r.hazards)if(h.shape==='storm'&&!ids.has(h.id)){ids.add(h.id);storms++;assert(h.safe.length>=1);for(const s of h.safe)assert(S.halls[4].open(s.x,s.y));assert(free([h])>20)}})
 assert.equal(storms,3);assert.equal(r.phase,3);assert(!r.boss.shield);r.boss.h=r.boss.max*.2;w.run(9000);assert.equal(r.phase,4);r.boss.h=0;w.run(200);assert(r.won);assert.equal(a[0].gold,1600);assert.equal(a[0].sea.tianlong,1)
 const lost=make('z',{room:rules.realmTools.EXPEDITION+4*700+1});w.exp.recover(lost);assert.equal(lost.room,40);assert(S.open(lost.x,lost.y))
}
assert(Object.values(kinds).every(k=>rules.realms[k.realm]))
// ---- Arte: tudo o que os dados citam tem desenho.
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8'),art=file('jade-art.js'),scene=file('lands-scene.js')+art+file('isles-art.js'),land=file('lands-draw.js')
const has=(text,name,why)=>assert(new RegExp('^\\s+'+name+'\\(d','m').test(text),why+' sem desenho: '+name)
for(const a of [...Object.values(S.creatures),...Object.values(S.giants)])has(art,a[1],'Corpo')
for(const z of S.islands){for(const n of z.props)has(scene,n,'Objeto');assert(scene.includes("case '"+z.ground+"'"),z.ground);assert(['nevoa','raio'].includes(z.weather)||new RegExp('^ '+z.weather+':\\[','m').test(land),z.weather)}
for(const n of S.folk)has(scene,n.kind,'Povo');for(const b of S.buildings)has(art,b[0],'Prédio')

// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'jade-')),DB=join(dir,'t.sqlite'),PORT=3948,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
const edit=o=>{const d=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))d.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);d.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'Hanako',job:0,race:0,skin:0,hair:0,color:0}});await down();edit({room:30,x:-230,y:150,gx:-230,gy:150,level:31,gold:500});await boot()
 for(const f of ['jade.js','jade-art.js','jade-draw.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token,action:{op:'sail',r:1,i:0}});assert.equal(me(r).room,41,r.note);await down();await boot();r=await post({token});assert.equal(me(r).room,41);r=await post({token,action:{op:'sailSkip'}});assert.equal(me(r).room,40)
 for(const action of [{op:'visit',item:3},{op:'atlas',i:3},{op:'visit',item:40}]){r=await post({token,action});assert.equal(me(r).room,40);assert.match(r.note,/só se sai de barco/);await wait(80)}
 // A Muralha segura quem tenta atravessar andando.
 await down();edit({x:-250,y:120,gx:-250,gy:120});await boot();for(let i=0;i<45;i++){r=await post({token,x:-250,y:-200});await wait(50)}assert(me(r).y>60,'atravessou a Muralha')
 await down();edit({x:S.gates.torre.x,y:S.gates.torre.y+40,hp:400});await boot();r=await post({token,action:{op:'expStart',id:'torre'}});assert(me(r).room>=2e6&&r.isle.run.name==='Torre de Jade',r.note);assert.equal(r.mobs.length,6);await down();await boot();r=await post({token});assert.equal(me(r).room,40)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Império de Jade: 12 regiões, 25 criaturas, 10 chefes, rio, Muralha, eventos, missões, torre, dragão e reinício OK')
