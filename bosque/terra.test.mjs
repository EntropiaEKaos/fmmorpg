// Terra Partida: geometria, pontes vivas, voos, passagem, eventos, missões, Espinha, Gaia e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings'])await import('./'+f+'.js')
const {realmsWorld,eventAt}=await import('./isles.mjs')
const {expeditions,inHazard,kinds}=await import('./expeditions.mjs')
const S=rules.terra,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

// ---- Dados e geometria.
assert.equal(S.islands.length,12);assert.equal(Object.keys(S.creatures).length,25);assert.equal(Object.keys(S.giants).length,10)
const all=rules.realms.flatMap(r=>[...Object.values(r.creatures),...Object.values(r.giants)].map(a=>a[0])),old=new Set(rules.provinces.flatMap(z=>z.species));assert.equal(new Set(all).size,all.length,'nome repetido');assert(!all.some(n=>old.has(n)),'nome já usado: '+all.filter(n=>old.has(n)))
assert.equal(new Set(rules.realms.flatMap(r=>[...Object.keys(r.creatures),...Object.keys(r.giants)])).size,all.length)
assert.equal(new Set(rules.realms.map(r=>r.room)).size,rules.realms.length);rules.realms.forEach((r,i)=>assert.equal(r.index,i))
const flood=(ok,from=S.dock.land)=>{const seen=new Set(),q=[from];while(q.length){const [a,b]=q.pop(),k=a+','+b;if(seen.has(k)||!ok(a,b))continue;seen.add(k);q.push([a+10,b],[a-10,b],[a,b+10],[a,b-10])}return seen}
const reach=(land,x,y)=>[...land].some(k=>{const [a,b]=k.split(',').map(Number);return Math.hypot(a-x,b-y)<13})
{
 // Só com as pontes de pedra já se chega a tudo: as vivas e o vento são atalhos.
 const land=flood(S.solid);for(const z of S.islands)assert(reach(land,z.x,z.y),z.name)
 for(const q of [...S.treasures,...Object.values(S.gates),...Object.values(S.gates).map(g=>({x:g.x,y:g.y+44})),...S.ferries.flatMap(f=>[f.from,f.to].map(([x,y])=>({x,y}))),...S.folk.flatMap(n=>[...n.day,...n.night].map(([x,y])=>({x,y}))),{x:S.passage.exit[0],y:S.passage.exit[1]}])assert(S.solid(q.x,q.y)&&reach(land,q.x,q.y),JSON.stringify(q))
 // Cada pedaço é solto: sem ponte nenhuma, só se anda no próprio.
 const alone=flood((x,y)=>S.islands.some(z=>S.on(z,x,y,.95))&&S.solid(x,y));assert.equal(S.islands.filter(z=>reach(alone,z.x,z.y)).length,1)
}
for(const n of S.folk){let o=S.folkAt(n,0);for(let t=200;t<S.day*4;t+=200){const q=S.folkAt(n,t);assert(dist(q,o)<20,n.name);o=q}}
for(let k=0;k<400;k++)for(const q of S.lightsAt(k))assert(S.solid(q.x,q.y))
// Pontes vivas: avisam antes de cair, e nunca caem todas juntas.
for(let t=0;t<S.CYCLE*2;t+=500){const list=S.living.map(b=>S.bridgeAt(b.i,t));assert(list.some(b=>b.up));for(const b of list)assert(!b.shake||b.up)}
for(const b of S.living){let warned=0;for(let t=0;t<S.CYCLE;t+=100)if(S.bridgeAt(b.i,t).shake)warned+=100;assert(warned>=S.WARN-200)}
assert(rules.inSouth(S.passage.x,S.passage.y)&&rules.province(S.passage.x,S.passage.y).name===S.passage.outside)
for(const [x,y] of rules.landSpawns(rules.province(S.passage.x,S.passage.y)))assert(Math.hypot(x-S.passage.x,y-S.passage.y)>150,'bicho na passagem')

// ---- Mundo com relógio controlado.
let T=480000*8000+1000
const stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null}
const make=(id,o={})=>({id,name:id,room:50,x:0,y:760,gold:900,level:48,job:0,race:0,xp:0,hits:0,kills:0,hp:600,mp:100,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],book:{},last:T,practice:Array(9).fill(0),discipline:[],...o})
const setup=(random,...heroes)=>{
 const players=new Map(heroes.map(p=>[p.id,p])),mobs=[],nodes=[],messages=[],hurt=[],earn=(p,n)=>p.xp+=n,save=()=>{}
 const exp=expeditions({players,mobs,stop,save,earn,messages,random,damage(p,n){hurt.push([p.id,n]);p.hp-=n;if(p.hp<=0)p.down=T+15000}})
 const world=realmsWorld({players,mobs,nodes,messages,stop,save,earn,expeditions:exp,random})
 return {players,mobs,nodes,messages,hurt,exp,world,run(ms,step=100,each){for(const end=T+ms;T<end;){T+=step;for(const p of players.values()){p.last=T;if(p.god)p.hp=1e6;world.step(p,T)}world.tick(T);each?.()}}}
}
// Passagem a pé, com nível, distância e briga.
{
 const p=make('a',{room:0,x:S.passage.x,y:S.passage.y,level:44}),{world}=setup(()=>.4,p),go=r=>world.action(p,{op:'passage',r},T)
 assert.match(go(2),/nível 45/);p.level=45;p.x+=200;assert.match(go(2),/Aproxime/);p.x-=200;p.target='m';p.at=T-1000;assert.match(go(2),/briga/);p.target=null
 assert.match(go(2),/Terra Partida/);assert.equal(p.room,50);assert(S.solid(p.x,p.y));[p.x,p.y]=S.passage.exit;assert.match(go(2),/De volta/);assert.equal(p.room,0);assert(rules.inSouth(p.x,p.y))
 for(const r of [0,1,99,'2',null])assert.match(go(r),/desconhecido/);assert.match(world.action(p,{op:'sail',r:2,i:0},T),/desconhecido/)
}
// Voo entre pedaços, ida e volta; ponte que some derruba, machuca pouco e devolve ao chão.
for(const f of S.ferries){const p=make('a'),w=setup(()=>.4,p);[p.x,p.y]=f.from;assert.match(w.world.action(p,{op:'row',i:f.i},T),/vento/);assert(p.rowing.fly);w.run(16000);assert(!p.rowing);assert(Math.hypot(p.x-f.to[0],p.y-f.to[1])<1);w.world.action(p,{op:'row',i:f.i},T);w.run(16000);assert(Math.hypot(p.x-f.from[0],p.y-f.from[1])<1)}
{
 const b=S.living[0],p=make('a'),w=setup(()=>.4,p);while(!S.bridgeAt(b.i,T).up||S.bridgeAt(b.i,T).left<3000)T+=1000
 const [x,y,u,v]=b.line;for(let k=.3;k<.7;k+=.01){p.x=x+(u-x)*k;p.y=y+(v-y)*k;if(!S.solid(p.x,p.y))break}
 assert(!S.solid(p.x,p.y)&&S.open(p.x,p.y,T));const hp=p.hp;w.run(1000);assert.equal(p.hp,hp);w.run(S.bridgeAt(b.i,T).left+300);assert(S.solid(p.x,p.y));assert(p.hp<hp&&p.hp>hp*.5);assert(w.world.view(p,T).fell);p.hp=1;w.run(500);assert.equal(p.hp,1)
}
// Bichos em chão firme; dos três reinos juntos nenhum repete identificador.
{
 const p=make('a'),w=setup(Math.random,p),herd=w.world.worlds[2].herd;assert.equal(herd.length,92);assert.equal(new Set([...w.mobs,...w.nodes].map(a=>a.id)).size,w.mobs.length+w.nodes.length)
 for(const m of herd){assert(S.solid(m.x,m.y));assert(dist(m,S.haven)>250)}for(const n of w.nodes.filter(n=>n.room===50))assert(S.solid(n.x,n.y))
 for(const m of herd.slice(0,40)){p.x=m.x+60;p.y=m.y;p.room=50;w.run(1200);assert(S.solid(m.x,m.y),m.label+' caiu')}
}
// Eventos.
{
 assert.deepEqual([0,1,2,3].map(i=>eventAt(480000*(8000+i),S).kind),['meteoros','estouro','nomade','ritual'])
 T=480000*8000+1000;const p=make('a'),w=setup(()=>.4,p);S.lightsAt(8000).forEach((q,i)=>{Object.assign(p,{x:q.x,y:q.y});assert.match(w.world.action(p,{op:'isleLight',i},T),i<7?/Núcleo recolhido/:/Céu limpo/)});assert.equal(p.gold,1120);assert.equal(p.pack.length,1)
 for(const [n,count] of [[8001,8],[8003,8]]){T=480000*n+1000;const z=S.islands[eventAt(T,S).isle];Object.assign(p,{x:z.x,y:z.y,god:true});w.run(300);const crew=w.mobs.filter(m=>m.event===n&&m.room===50);assert(crew.length>=count-1);const gold=p.gold;for(const m of crew){m.h=0;m.respawn=Infinity}w.run(1500);assert.equal(p.gold,gold+260)}
}
// Missões.
{
 const p=make('a'),{world}=setup(()=>.4,p),at=id=>{const q=S.folkAt(S.folk.find(n=>n.id===id),T);p.x=q.x;p.y=q.y},give=()=>{at('oria');return world.action(p,{op:'isleQuest'},T)}
 for(const id of ['tek','nuru','kaela']){at(id);world.action(p,{op:'isleTalk',id},T)}assert.match(give(),/fogo/);p.book['Raptor listrado']=8;assert.match(give(),/Garras/);for(const s of S.treasures.slice(0,5)){p.x=s.x;p.y=s.y;assert.match(world.action(p,{op:'isleDig',i:s.i},T),/despertou/)}assert.match(give(),/seguram/);p.book.Magmar=8;assert.match(give(),/Sangue/);p.sea={espinha:1};assert.match(give(),/cava/);p.sea.gaia=1;assert.match(give(),/Filho da Fogueira/);assert(p.terraTitle)
}
const team=(ids,gate,o)=>ids.map((id,i)=>make(id,{squad:'x',x:gate.x+i*9,y:gate.y+40,hp:1e6,god:true,...o}))
const free=(hall,list)=>{let n=0;for(let x=-330;x<=330;x+=10)for(let y=-130;y<=200;y+=10)if(S.halls[hall].open(x,y)&&!list.some(h=>inHazard(h,{x,y})))n++;return n}
// Espinha do Mundo.
{
 let dice=.1;const a=team(['a','b'],S.gates.espinha),w=setup(()=>(dice=(dice+.37)%1),...a);w.exp.start(a[0],'espinha',T);const room=a[0].room,r=w.exp.runs.get(room),here=()=>w.mobs.filter(m=>m.room===room&&m.h>0);assert.equal(rules.realm(room),S)
 // Placas: sempre sobra chão, e as duas metades se alternam.
 w.run(3700);const tiles=r.hazards.filter(h=>h.shape==='box');assert.equal(tiles.length,9);assert(free(0,tiles)>100);for(let n=0;n<3;n++){for(const m of here())m.h=0;w.run(300)}
 // Tirano: quase imune até bater num pilar.
 assert.equal(r.hall,1);assert.equal(r.boss.soft,.3);const pilar=r.props[0];Object.assign(a[0],{x:-170,y:-86});Object.assign(a[1],{x:-170,y:-80});let hit=false;w.run(40000,100,()=>{hit||=r.boss.soft>2});assert(hit,'nunca bateu em pilar');r.boss.h=0;w.run(200)
 // Cristais seguram o escudo do Coração.
 assert.equal(r.hall,2);assert(r.boss.shield);w.run(3000);assert(r.boss.shield);r.crystals.forEach(m=>m.h=0);w.run(200);assert(!r.boss.shield);r.boss.h=0;w.run(200)
 // Ovos viram larvas; ovo quebrado não vira nada.
 assert.equal(r.hall,3);w.run(5000);const eggs=here().filter(m=>m.sea==='ovo');assert(eggs.length>=2);eggs[0].h=0;w.run(9500);const grubs=here().filter(m=>m.sea==='larva').length;assert(grubs>=1&&grubs>=eggs.length-1);let under=false;w.run(20000,100,()=>{under||=!!w.world.view(a[0],T).run.extra?.under});assert(under);w.run(8000);r.boss.shield=false;r.boss.h=0;r.burrow=0;w.run(300);assert(r.won);assert.equal(a[0].sea.espinha,1);w.exp.leave(a[0]);assert(S.solid(a[0].x,a[0].y))
}
// Gaia.
{
 let dice=.1;const a=team(['a','b'],S.gates.gaia),w=setup(()=>(dice=(dice+.37)%1),...a);assert.match(w.exp.start(a[0],'gaia',T),/Espinha/);a[0].sea={espinha:1};w.exp.start(a[0],'gaia',T);const r=w.exp.runs.get(a[0].room)
 assert(r.boss.shield);assert.equal(w.world.view(a[0],T).run.pair.length,2);let min=1e9;w.run(20000,100,()=>{for(const at of new Set(r.hazards.map(h=>h.at)))min=Math.min(min,free(4,r.hazards.filter(h=>h.at===at)))});assert(min>60,'golpe sem saída: '+min)
 r.fists.forEach(m=>m.h=0);w.run(200);assert(!r.boss.shield&&r.phase===2);w.run(33000);assert(r.boss.shield&&r.phase===1);r.fists.forEach(m=>m.h=0);w.run(200);r.boss.h=r.boss.max*.3;w.run(200);assert.equal(r.phase,4);Object.assign(a[0],{x:150,y:20});w.run(2000);assert(Math.hypot(a[0].x,a[0].y-20)<140,'não puxou');min=1e9;w.run(16000,100,()=>{for(const at of new Set(r.hazards.map(h=>h.at)))min=Math.min(min,free(4,r.hazards.filter(h=>h.at===at)))});assert(min>60);r.boss.h=0;w.run(200);assert(r.won);assert.equal(a[1].sea.gaia,1)
 const lost=make('z',{room:rules.realmTools.EXPEDITION+4*700+2});w.exp.recover(lost);assert.equal(lost.room,50)
}
assert(Object.values(kinds).every(k=>rules.realms[k.realm]))
// ---- Arte.
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8'),art=file('terra-art.js'),scene=file('lands-scene.js')+art+file('jade-art.js')+file('isles-art.js'),land=file('lands-draw.js'),props=file('lands-scene.js').slice(file('lands-scene.js').indexOf('const props={'))+art.slice(art.indexOf('landScene.props'))
const has=(text,name,why)=>assert(new RegExp('^\\s+'+name+'\\(d','m').test(text),why+' sem desenho: '+name)
for(const a of [...Object.values(S.creatures),...Object.values(S.giants)])has(art,a[1],'Corpo')
for(const z of S.islands){for(const n of z.props)assert(new RegExp('^\\s+'+n+'\\(d,A','m').test(props),'Objeto sem desenho: '+n);assert(scene.includes("case '"+z.ground+"'"),z.ground);assert(['nevoa','raio'].includes(z.weather)||new RegExp('^ '+z.weather+':\\[','m').test(land),z.weather)}
for(const n of S.folk)has(scene,n.kind,'Povo');for(const b of S.buildings)has(art,b[0],'Prédio')

// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'terra-')),DB=join(dir,'t.sqlite'),PORT=3949,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
const edit=o=>{const d=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))d.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);d.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'Oruam',job:0,race:0,skin:0,hair:0,color:0}});await down();edit({room:0,x:S.passage.x,y:S.passage.y-20,gx:S.passage.x,gy:S.passage.y-20,level:46,hp:300});await boot()
 for(const f of ['terra.js','terra-art.js','terra-draw.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token,action:{op:'passage',r:2}});assert.equal(me(r).room,50,r.note);await down();await boot();r=await post({token});assert.equal(me(r).room,50)
 for(const action of [{op:'visit',item:3},{op:'atlas',i:3}]){r=await post({token,action});assert.equal(me(r).room,50);assert.match(r.note,/uma saída/);await wait(80)}
 // O abismo segura quem anda para fora da borda.
 for(let i=0;i<60;i++){r=await post({token,x:0,y:1500});await wait(50)}assert(S.solid(me(r).x,me(r).y));assert(me(r).y<930)
 await down();edit({x:S.gates.espinha.x,y:S.gates.espinha.y+40,hp:300});await boot();r=await post({token,action:{op:'expStart',id:'espinha'}});assert(me(r).room>=2e6,r.note);await down();await boot();r=await post({token});assert.equal(me(r).room,50)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Terra Partida: 12 pedaços, pontes vivas, voos, 25 criaturas, 10 chefes, eventos, missões, Espinha, Gaia e reinício OK')
