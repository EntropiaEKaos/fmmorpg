// Arquipélago Corsário: geometria, viagens, bichos, eventos, missões, expeditions e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles'])await import('./'+f+'.js')
const {islesWorld,eventAt}=await import('./isles.mjs')
const {expeditions,inHazard}=await import('./expeditions.mjs')
const S=rules.isles,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

// ---- Dados e geometria.
assert.equal(S.islands.length,12);S.islands.forEach((z,i)=>assert.equal(z.i,i))
assert.equal(Object.keys(S.creatures).length,25);assert.equal(Object.keys(S.giants).length,9)
const names=[...Object.values(S.creatures),...Object.values(S.giants)].map(a=>a[0])
assert.equal(new Set([...names,...rules.provinces.flatMap(z=>z.species)]).size,names.length+249,'nome de criatura repetido')
const flood=(x,y,step=12)=>{const seen=new Set(),q=[[x,y]];while(q.length){const [a,b]=q.pop(),k=a+','+b;if(seen.has(k)||!S.open(a,b))continue;seen.add(k);q.push([a+step,b],[a-step,b],[a,b+step],[a,b-step])}return seen}
const reaches=(land,[x,y])=>[...land].some(k=>{const [a,b]=k.split(',').map(Number);return Math.hypot(a-x,b-y)<14})
// Da Baía, com botes e restingas, chega-se a todas as ilhas, tesouros e entradas.
{
 const land=new Set(),todo=[[20,60]],used=new Set()
 while(todo.length){for(const k of flood(...todo.pop()))land.add(k);for(const f of S.ferries)if(!used.has(f.i)&&(reaches(land,f.from)||reaches(land,f.to))){used.add(f.i);todo.push(f.from,f.to)}}
 assert.equal(used.size,S.ferries.length)
 for(const z of S.islands)assert(reaches(land,[z.x,z.y]),z.name+' isolada')
 for(const q of [...S.treasures,...Object.values(S.gates)])assert(reaches(land,[q.x,q.y]))
 for(const n of S.folk)for(const q of [...n.day,...n.night])assert(reaches(land,q),n.name+' no mar')
}
// Moradores: de dia trabalham, à noite mudam de lugar, e nunca saltam.
for(const n of S.folk){let old=S.folkAt(n,0);for(let t=200;t<S.day*4;t+=200){const q=S.folkAt(n,t);assert(dist(q,old)<20,n.name+' saltou em '+t);old=q}}
assert(dist(S.folkAt(S.folk[2],S.day*.5),S.folkAt(S.folk[2],S.day*1.5))>150)

// ---- Mundo com relógio controlado.
let T=S.day*2+1000
const stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null}
const make=(id,o={})=>({id,name:id,room:30,x:20,y:60,gold:500,level:20,job:0,race:0,xp:0,hits:0,kills:0,hp:300,mp:100,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],book:{},last:T,practice:[0,0,0,0,0,0,0,0,0],discipline:[],...o})
const setup=(...heroes)=>{
 const players=new Map(heroes.map(p=>[p.id,p])),mobs=[],nodes=[],messages=[],hurt=[]
 const earn=(p,n)=>p.xp+=n,save=()=>{}
 const exp=expeditions({players,mobs,stop,save,earn,messages,random:()=>.4,damage(p,n){hurt.push([p.id,n]);p.hp-=n;if(p.hp<=0)p.down=T+15000}})
 const world=islesWorld({players,mobs,nodes,messages,stop,save,earn,expeditions:exp,random:()=>.4})
 return {players,mobs,nodes,messages,hurt,exp,world,run(ms,step=100,each){for(const end=T+ms;T<end;){T+=step;for(const p of players.values()){p.last=T;world.step(p,T)}world.tick(T);each?.()}}}
}
// Passagem: nível, distância, briga, tarifa e chegada.
{
 const p=make('a',{room:4,x:190,y:40,level:14}),{world}=setup(p),go=i=>world.action(p,{op:'sail',i},T)
 assert.match(go(0),/nível 15/);p.level=15;p.gold=39;assert.match(go(0),/custa 40/);p.gold=100
 p.x=0;assert.match(go(0),/capitania/);p.x=190;p.target='m1';p.at=T-1000;assert.match(go(0),/briga/);p.target=null
 assert.match(go(0),/Dama da Maré/);assert.equal(p.gold,60);assert.equal(p.room,31);assert(world.open(p,p.x,p.y));assert.equal(world.open(p,0,80),false)
 world.step(p,T+S.crossing-1);assert.equal(p.room,31);world.step(p,T+S.crossing);assert.equal(p.room,30);assert(S.open(p.x,p.y));assert.equal(p.voyage,undefined)
 // Sem moeda, volta trabalhando. Ondália é o outro porto.
 p.x=40;p.y=262;p.gold=0;assert.match(go(1),/esfregão/);world.action(p,{op:'sailSkip'},T);assert.equal(p.room,20);assert(rules.capital(20).open(p.x,p.y))
 p.room=33;delete p.voyage;world.step(p,T);assert.equal(p.room,30)
 for(const i of [2,-1,'0','length',null]){p.room=30;p.x=40;p.y=262;assert.match(go(i),/desconhecido/)}
}
for(const s of S.ships)assert(s.room===4||rules.capital(s.room).open(s.x,s.y))
// Botes: atravessam o mar e deixam na outra ilha, nos dois sentidos.
for(const f of S.ferries){
 const p=make('a'),w=setup(p);[p.x,p.y]=f.from;w.world.action(p,{op:'row',i:f.i},T);assert(p.rowing);w.run(30000)
 assert(!p.rowing);assert(Math.hypot(p.x-f.to[0],p.y-f.to[1])<1);w.world.action(p,{op:'row',i:f.i},T);w.run(30000);assert(Math.hypot(p.x-f.from[0],p.y-f.from[1])<1)
}
// Bichos: passeiam, perseguem, desistem, voltam e renascem.
{
 const p=make('a',{x:660,y:-60}),w=setup(p),m=w.world.herd.find(m=>m.sea==='saqueador');Object.assign(p,{x:m.x+90,y:m.y})
 if(!S.open(p.x,p.y))p.x=m.x-90
 const from=dist(p,m);w.run(1500);assert(dist(p,m)<from-20);assert.equal(m.prey,'a')
 p.x=S.port.x;p.y=S.port.y;p.x=660;p.y=-170;for(const h of w.world.herd)assert(S.open(h.x,h.y),h.label+' no mar')
 p.room=0;w.run(500);p.room=30;p.x=m.home[0];p.y=m.home[1]+240;w.run(12000);assert(Math.hypot(m.x-m.home[0],m.y-m.home[1])<300)
 m.h=0;m.respawn=Infinity;w.run(200);assert(m.respawn>T+70000&&m.respawn<=T+rules.respawn.sea);assert.deepEqual([m.x,m.y],m.home)
 assert(w.nodes.every(n=>S.open(n.x,n.y)));assert.equal(new Set([...w.mobs,...w.nodes].map(a=>a.id)).size,w.mobs.length+w.nodes.length)
}
// Eventos: nascem, acabam no prazo, pagam uma vez a quem ajudou.
{
 const kinds=new Set();for(let i=0;i<6;i++)kinds.add(eventAt(i*480000).kind);assert.deepEqual([...kinds],['abordagem','mercador','mare']);assert.equal(eventAt(240001),null)
 T=480000*6000+1000;const p=make('a',{x:660,y:-60}),far=make('b'),w=setup(p,far),e=eventAt(T);assert.equal(e.kind,'abordagem');const z=S.islands[e.isle];Object.assign(p,{x:z.x,y:z.y})
 w.run(300);const crew=w.mobs.filter(m=>m.event!=null);assert(crew.length>=5&&crew.some(m=>m.sea==='cobre'))
 for(const m of crew){m.h=0;m.respawn=Infinity}w.run(500);assert.equal(p.gold,590);assert.equal(p.pack.length,1);assert.equal(far.gold,500)
 w.run(3000);assert.equal(p.gold,590);const loaded=JSON.parse(JSON.stringify(p)),reboot=setup(loaded);reboot.run(300);for(const m of reboot.mobs.filter(m=>m.event===e.slot)){m.h=0;m.respawn=Infinity}reboot.run(500);assert.equal(loaded.gold,590);assert.equal(loaded.pack.length,1);T=(e.slot+.6)*480000;w.run(200);assert(!w.mobs.some(m=>m.event!=null))
 T=480000*6001+1000;Object.assign(p,{...S.folkAt(S.folk.find(n=>n.id==='zuca'),T)});p.gold=300;p.last=T
 assert.match(w.world.action(p,{op:'isleTrade',i:1},T),/fechado/);assert.equal(p.gold,20);p.gold=999;assert.match(w.world.action(p,{op:'isleTrade',i:0},T),/Uma compra/)
}
// Missões e tesouros.
{
 const p=make('a'),{world}=setup(p),at=id=>Object.assign(p,(({x,y})=>({x,y}))(S.folkAt(S.folk.find(n=>n.id===id),T))),give=()=>{at('moreia');return world.action(p,{op:'isleQuest'},T)}
 assert.match(give(),/Ainda falta/);for(const id of ['tibor','tibor','inês','brasa']){at(id);world.action(p,{op:'isleTalk',id},T)}
 p.book['Saqueador de praia']=5;assert.match(give(),/Terra à vista/);p.book['Saqueador de praia']=12;assert.match(give(),/falta/);p.book['Saqueador de praia']=13;assert.match(give(),/Praia limpa/)
 for(const s of S.treasures.slice(0,3)){p.x=s.x;p.y=s.y;assert.match(world.action(p,{op:'isleDig',i:s.i},T),/Tesouro/);assert.match(world.action(p,{op:'isleDig',i:s.i},T),/buraco/)}
 assert.match(give(),/Pedaços/);p.sea={galeao:1};assert.match(give(),/sino/);p.sea.trono=1;assert.match(give(),/Lobo do Mar/);assert.match(give(),/lenda/)
 const before=JSON.stringify(p);for(const i of [-1,99,'x','length',null,{}])assert.match(world.action(p,{op:'isleDig',i},T),/Chegue/);assert.equal(JSON.stringify(p),before)
}
// Cada grupo tem a própria sala; ninguém vê a do outro.
const team=(squad,ids,gate,o)=>ids.map((id,i)=>make(id,{squad,x:gate.x+i*8,y:gate.y+40,...o}))
{
 const [a,b]=team('lider',['a','b'],S.gates.galeao)
 const exp=expeditions({players:new Map([[a.id,a],[b.id,b]]),mobs:[],stop,save:()=>{},earn:()=>{},damage:()=>{},messages:[],leader:()=>a.id})
 assert.match(exp.start(b,'galeao',T),/líder/);assert.equal(a.room,S.room);assert.equal(b.room,S.room)
 assert.match(exp.start(a,'galeao',T),/Galeão/);assert.equal(a.room,b.room);assert(rules.atSea(a.room))
}

{
 const a=team('A',['a','b'],S.gates.galeao),b=team('B',['c'],S.gates.galeao),w=setup(...a,...b)
 for(const id of ['constructor',null,3])assert.match(w.exp.start(b[0],id,T),/desconhecida/);b[0].level=14;assert.match(w.exp.start(b[0],'galeao',T),/nível 15/);b[0].level=20
 w.exp.start(a[0],'galeao',T);w.exp.start(b[0],'galeao',T);assert.notEqual(a[0].room,b[0].room);assert.equal(a[0].room,a[1].room);assert.equal(rules.sameSpace(a[0],b[0]),false)
 assert.match(w.exp.start(a[0],'galeao',T),/Reúna/);assert.equal(w.world.view(b[0],T).run.name,'Galeão Fantasma')
 // Três andares; o canto da Carpideira só para com os dois sinos.
 const kill=r=>{for(const m of w.mobs)if(m.room===r&&!m.shield)m.h=0},room=a[0].room,run=w.exp.runs.get(room)
 for(const p of a)p.hp=1e6
 w.run(200);kill(room);w.run(200);assert.equal(run.boss.sea,'contramestre');w.run(3500);assert(run.hazards.length);kill(room);w.run(200);assert.equal(run.hall,1)
 kill(room);w.run(200);assert.equal(run.boss.sea,'carpideira');assert(run.boss.shield);w.run(6000,100);assert(run.boss.shield)
 run.bells.forEach((q,i)=>Object.assign(a[i],{x:q.x,y:q.y}));w.run(200);assert.equal(run.boss.shield,false);w.run(12000,100,()=>{a[0].x=0;a[1].x=0});assert(run.boss.shield)
 run.bells.forEach((q,i)=>Object.assign(a[i],{x:q.x,y:q.y}));w.run(200);kill(room);w.run(200);assert.equal(run.boss.sea,'vazio')
 run.boss.h=run.boss.max*.5;w.run(200);assert.equal(run.phase,2);kill(room);const gold=a[0].gold;w.run(200);assert(run.won);assert.equal(a[0].gold,gold+140);assert.equal(a[0].sea.galeao,1);assert.equal(a[0].pack.length,1)
 w.exp.leave(a[0]);assert.equal(a[0].room,30);assert(S.open(a[0].x,a[0].y));w.run(41000,500);assert.equal(a[1].room,30);assert(!w.exp.runs.has(room));assert(!w.mobs.some(m=>m.room===room))
 // Segunda vitória no mesmo dia vale 35%.
 b[0].sea={galeaoDay:Math.floor(T/86400000)};const r=w.exp.runs.get(b[0].room);r.end=T+1e6;r.stage=2;b[0].hp=1e6;for(let i=w.mobs.length-1;i>=0;i--)if(w.mobs[i].room===b[0].room)w.mobs.splice(i,1);r.boss={sea:'vazio',h:0,max:1};const g=b[0].gold;w.run(100);assert.equal(b[0].gold,g+49);assert.equal(b[0].pack.length,0)
}
// Rei dos Mares: precisa de grupo e de quem venceu o galeão; três fases.
{
 const a=team('A',['a','b'],S.gates.trono,{hp:1e6}),w=setup(...a)
 assert.match(w.exp.start(a[0],'trono',T),/Galeão/);a[1].sea={galeao:1};w.exp.start(a[0],'trono',T);const run=w.exp.runs.get(a[0].room);assert.equal(run.boss.sea,'rei')
 // A onda sempre deixa uma brecha por onde alguém consegue passar.
 run.turn=0;run.next=T;w.run(100);const waves=run.hazards.filter(h=>h.shape==='line');assert.equal(waves.length,4)
 let gap=0;for(let y=-90;y<170;y+=2)if(S.halls[3].open(0,y)&&!waves.some(h=>inHazard(h,{x:0,y})))gap++;assert(gap>=15,'onda sem brecha')
 run.boss.h=run.boss.max*.6;w.run(200);assert.equal(run.phase,2);assert(run.boss.shield);const arms=w.mobs.filter(m=>m.sea==='tentaculo');assert.equal(arms.length,4)
 a[0].x=100;a[0].y=0;const far=100;w.run(1000);assert(Math.hypot(a[0].x,a[0].y)<far);for(const m of arms)m.h=0;w.run(200);assert.equal(run.phase,3);assert.equal(run.boss.shield,false)
 // Grupo inteiro caído volta para a entrada, sem prêmio.
 const gold=a[0].gold;for(const p of a){p.hp=0;p.down=T+15000}w.run(200);for(const p of a){assert.equal(p.room,30);assert(p.hp>0&&!p.down)}assert.equal(a[0].gold,gold);assert(!w.mobs.some(m=>m.room>=S.expedition))
 const lost=make('z',{room:S.expedition+900});w.exp.recover(lost);assert.equal(lost.room,30)
}
// ---- Arte: tudo o que os dados citam tem desenho.
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8'),art=file('isles-art.js'),scene=file('lands-scene.js'),land=file('lands-draw.js')
const has=(text,name,why)=>assert(new RegExp('^\\s+'+name+'\\(d','m').test(text),why+' sem desenho: '+name)
for(const a of [...Object.values(S.creatures),...Object.values(S.giants)])has(art,a[1],'Corpo')
for(const z of S.islands){for(const n of z.props)has(scene,n,'Objeto');assert(scene.includes("case '"+z.ground+"'"),z.ground);assert(['nevoa','raio'].includes(z.weather)||new RegExp('^ '+z.weather+':\\[','m').test(land),z.weather)}
for(const n of S.folk)has(art,n.kind,'Povo');for(const b of S.buildings)has(art,b[0],'Prédio')

// ---- Servidor de verdade: embarque, bloqueio de atalhos, sala privada e reinício.
const dir=mkdtempSync(join(tmpdir(),'ilhas-')),DB=join(dir,'t.sqlite'),PORT=3947,wait=ms=>new Promise(r=>setTimeout(r,ms))
let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end}
const post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
const edit=o=>{const d=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))d.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);d.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'Maruja',job:0,race:0,skin:0,hair:0,color:0}});await down()
 edit({room:4,x:190,y:40,gx:190,gy:40,level:15,gold:300});await boot()
 for(const f of ['isles.js','isles-art.js','isles-draw.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token,action:{op:'visit',item:30}});assert.notEqual(me(r).room,30);r=await post({token,action:{op:'visit',item:4}})
 await wait(300);await down();edit({room:4,x:190,y:40,gx:190,gy:40});await boot()
 r=await post({token,action:{op:'sail',i:0}});assert.equal(me(r).room,31);assert(r.isle.voyage)
 // Reinício no meio da travessia: a viagem continua.
 await down();await boot();r=await post({token});assert.equal(me(r).room,31)
 r=await post({token,action:{op:'sailSkip'}});assert.equal(me(r).room,30)
 for(const action of [{op:'visit',item:3},{op:'atlas',i:3},{op:'road'},{op:'cross',id:'x'}]){r=await post({token,action});assert.equal(me(r).room,30);assert.match(r.note,/só se sai de barco/);await wait(80)}
 r=await post({token,recall:true});assert.equal(me(r).room,30)
 // Reinício dentro da masmorra: volta à entrada.
 await down();edit({x:S.gates.galeao.x,y:S.gates.galeao.y+40});await boot();r=await post({token,action:{op:'expStart',id:'galeao'}});assert(me(r).room>=S.expedition,r.note);assert(r.isle.run&&r.mobs.length===5)
 await down();await boot();r=await post({token});assert.equal(me(r).room,30);assert(S.open(me(r).x,me(r).y))
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Arquipélago: 12 ilhas, 25 criaturas, 9 chefes, navios, botes, eventos, missões, masmorra, raid e reinício OK')
// O herói também tem um campo sea (expedições vencidas): o desenho não pode tratá-lo como bicho.
assert(readFileSync(new URL('game.js',import.meta.url),'utf8').includes('if(a.sea&&a.tier){seaBeast('),'herói com expedição vencida quebraria a tela')
