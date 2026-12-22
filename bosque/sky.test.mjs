// Céu de Éldor: geometria, voo, duas camadas de luta, ninhos, torre, arte e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','evolution','captures'])await import('./'+f+'.js')
const {realmsWorld,eventAt}=await import('./isles.mjs'),{expeditions,kinds}=await import('./expeditions.mjs'),{wings}=await import('./wings.mjs'),{tower}=await import('./tower.mjs'),{encounters}=await import('./encounters.mjs'),{populate}=await import('./atlas.mjs')
const S=rules.sky,W=rules.wings,T=rules.tower,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
// ---- Geometria: ilhas soltas, baleias que ligam tudo, nada fora do chão.
assert.equal(S.islands.length,12);assert.equal(rules.realms[S.index],S);assert.equal(rules.realm(rules.realmTools.runRoom(7,5)),S);assert.equal(rules.realm(rules.realmTools.runRoom(7,4)),rules.deep)
for(const a of S.islands){assert(S.solid(a.x+40,a.y+60),a.name);for(const b of S.islands)if(a.i<b.i){let gap=false;for(let k=0;k<=1;k+=.01)if(!S.islands.some(z=>S.on(z,a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,1.02)))gap=true;assert(gap,a.name+' encosta em '+b.name)}}
{const seen=new Set([0]);for(let i=0;i<12;i++)for(const f of S.ferries)if(seen.has(f.a)||seen.has(f.b))seen.add(f.a).add(f.b);assert.equal(seen.size,12)}
for(const [x,y] of [...S.ferries.flatMap(f=>[f.from,f.to]),...S.treasures.map(t=>[t.x,t.y]),...S.folk.flatMap(n=>[...n.day,...n.night]),S.dock.land,S.passage.exit,[S.gates.torreceu.x,S.gates.torreceu.y+44],[S.port.x,S.port.y]])assert(S.solid(x,y),x+','+y)
for(const r of [...S.rings,...S.flocks,S.perch]){assert(S.air(r.x,r.y));assert(!S.islands.some(z=>S.on(z,r.x,r.y,1)),'no ar, mas em cima de ilha: '+r.x+','+r.y)}
assert.equal(new Set(S.treasures.map(t=>t.isle)).size,11);for(let k=0;k<400;k++)for(const q of S.lightsAt(k))assert(S.solid(q.x,q.y));for(const n of S.folk){let o=S.folkAt(n,0);for(let t=200;t<S.day*4;t+=200){const q=S.folkAt(n,t);assert(dist(q,o)<20,n.name);o=q}}
assert(!rules.peakAt(S.passage.x,S.passage.y,60)&&rules.inSouth(S.passage.x,S.passage.y));assert.equal(rules.province(S.passage.x,S.passage.y).name,S.passage.outside)
{const mobs=[],nodes=[];populate(mobs,nodes);for(const m of mobs)if(!m.room)assert(dist(m,S.passage)>150,'bicho na coluna')}
for(const q of S.quests)if(q.kill)assert([...Object.values(S.creatures),...Object.values(S.giants)].some(a=>a[0]===q.kill),q.kill)
// ---- Voo.
let now=1e9
const make=(id,o={})=>({id,name:id,room:80,x:S.port.x,y:S.port.y,gx:0,gy:0,gold:0,level:30,job:0,race:0,xp:0,hits:0,kills:0,hp:900,mp:100,talents:[0,0,0],bag:Array(22).fill(5),pack:[],worn:[],book:{},last:now,practice:Array(9).fill(0),discipline:[],...o})
const stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null},footed=(p,x,y)=>p.room===80?S.solid(x,y):!p.room&&W.free(x,y)&&!rules.peakAt(x,y)
const flight=()=>{const messages=[],w=wings({messages,save(){},stop,earn:(p,n)=>p.xp+=n,ground:footed});return {...w,messages,run(p,ms){for(const end=now+ms;now<end;){now+=50;w.step(p,now)}}}}
{
 const w=flight(),p=make('a',{room:0,x:0,y:1200});w.prepare(p);assert.match(w.action(p,{op:'fly'},now),/não tem asas/);Object.assign(p,{room:80,x:S.port.x,y:S.port.y});w.step(p,now);assert.equal(p.wings.use,'pano');assert.match(p.wingNote.text,/planador/)
 assert.match(w.action(p,{op:'fly'},now),/no ar/);assert(p.aloft&&rules.wings.high(p)&&!rules.riding({...p,mount:0}));w.run(p,4000);assert(p.wings.air<75&&p.wings.air>55,String(p.wings.air))
 // Pousar em ilha não machuca; pousar no vazio devolve à mais próxima, com dano e sem matar.
 const hp=p.hp;w.action(p,{op:"fly"},now);assert(!p.aloft&&p.hp===hp);w.run(p,9500);assert(p.wings.air>=99);w.action(p,{op:'fly'},now);Object.assign(p,{x:350,y:-120});w.action(p,{op:'fly'},now);assert(S.solid(p.x,p.y));assert(p.hp<hp&&p.hp>0);p.hp=1;w.action(p,{op:'fly'},now);Object.assign(p,{x:350,y:-120});w.action(p,{op:'fly'},now);assert.equal(p.hp,1)
 // Fôlego acaba sozinho; anel enche.
 w.run(p,10000);w.action(p,{op:'fly'},now);w.run(p,8000);const low=p.wings.air,r=S.rings[0];Object.assign(p,{x:r.x,y:r.y});w.run(p,100);assert(p.wings.air>low+30);const fast=w.speed(p,now);assert(fast>W.get('pano').speed);Object.assign(p,{x:0,y:80});w.run(p,14000);assert(!p.aloft);assert.match(p.wingNote.text,/fôlego acabou/)
 assert.match(w.action(p,{op:'fly'},now),/fôlego|no ar/);w.land(p,now)
}
{
 // Mundo aberto: briga segura a decolagem, serra e rio não seguram o voo, PvP fecha.
 const w=flight(),p=make('b',{room:0,x:-400,y:1018,wings:{use:'corvo',air:100,nests:[]}});p.flash=now-1000;assert.match(w.action(p,{op:'fly'},now),/briga/);p.umbraTale={n:3};assert.match(w.action(p,{op:'fly'},now),/Manto de corvo/)
 const q=rules.peaks[0];assert(W.sky(p,q.x,q.y));assert(!W.sky(p,200,0)&&!W.sky(p,-7500,0)&&!W.sky(p,-300,99999));Object.assign(p,{x:q.x,y:q.y});w.run(p,100);assert.deepEqual(p.wings.nests,[0]);assert.equal(p.gold,W.nest.gold);w.run(p,300);assert.equal(p.gold,W.nest.gold)
 const hp=p.hp;w.land(p,now);assert(footed(p,p.x,p.y));assert.equal(p.hp,hp);assert(dist(p,q)<290,'pousou longe')
 for(const n of W.nests.slice(1)){p.wings.air=100;w.prepare(p);Object.assign(p,{x:n.x,y:n.y});if(!p.aloft)p.aloft={k:'corvo',at:now,room:0};w.run(p,50)}assert.equal(p.wings.nests.length,10);assert(W.owns(p,W.get('roca')));assert.equal(w.messages.length,1)
 Object.assign(p,{x:400,y:0});w.run(p,50);assert(!p.aloft,'voou no PvP')
 // Trocar de sala desce sem punição. Cair em luta também.
 Object.assign(p,{x:-400,y:1018});p.aloft={k:'corvo',at:now,room:0};p.room=3;w.step(p,now);assert(!p.aloft)
}
// Dados salvos: lixo não derruba, voo interrompido acorda no chão.
{const w=flight();for(const bad of [null,5,[],{use:'x',air:'q',nests:[0,0,99,'a']}]){const p=make('c',{wings:bad});w.prepare(p);if(p.wings)assert.deepEqual(p.wings,{use:'pano',air:100,nests:[0]})}const p=make('d',{x:350,y:-120,aloft:{k:'pano',room:80},wings:{use:'pano',air:40,nests:[]}}),hp=p.hp;w.prepare(p);assert(!p.aloft&&S.solid(p.x,p.y)&&p.hp===hp)}
{const w=flight(),p=make('e',{wings:{use:'pano',air:100,nests:[]}});for(const k of W.list.slice(1))assert.match(w.action(p,{op:'wingPick',id:k.key},now),/não conquistou/);assert.match(w.action(p,{op:'wingPick',id:'zzz'},now),/desconhecida/);p.isleTale={n:3};assert.match(w.action(p,{op:'wingPick',id:'corsaria'},now),/pronta/);p.wings.use='eldor';assert.equal(W.active(p).key,'pano')}
// ---- Duas camadas: bicho do ar e do chão.
const setup=(random,...heroes)=>{const players=new Map(heroes.map(p=>[p.id,p])),mobs=[],nodes=[],messages=[],earn=(p,n)=>p.xp+=n,save=()=>{},data={},climb=tower({data,earn,save,messages,persist(){},now:()=>now});let hurt=0
 const exp=expeditions({players,mobs,stop,save,earn,messages,random,damage(p,n){hurt+=n},onFloor:(p,n,t)=>climb.floor(p,n,t)}),world=realmsWorld({players,mobs,nodes,messages,stop,save,earn,expeditions:exp,random});return {players,mobs,messages,world,exp,data,climb,hurt:()=>hurt,run(ms){for(const end=now+ms;now<end;){now+=100;for(const p of players.values()){p.last=now;p.hp=900;world.step(p,now)}world.tick(now)}}}}
{
 const p=make('f'),w=setup(()=>.4,p),flying=w.mobs.filter(m=>m.air);assert.equal(flying.length,S.flocks.reduce((n,f)=>n+f.n,0)+1);assert.equal(new Set(w.mobs.map(m=>m.id)).size,w.mobs.length);for(const m of w.mobs.filter(m=>m.room===80&&!m.air))assert(S.solid(m.x,m.y),m.label)
 const m=flying[0],g=w.mobs.find(m=>m.room===80&&!m.air&&m.isle===1&&!m.giant);assert(!W.reach(p,m)&&W.reach(p,g));p.aloft={k:'pano',room:80};assert(W.reach(p,m)&&!W.reach(p,g))
 Object.assign(p,{x:m.x+60,y:m.y});w.run(400);assert.equal(m.prey,'f');delete p.aloft;w.run(400);assert(!m.prey);Object.assign(p,{x:g.x+50,y:g.y});w.run(400);assert.equal(g.prey,'f');p.aloft={k:'pano',room:80};w.run(400);assert(!g.prey)
 const b=encounters({players:w.players,mobs:w.mobs,stop,home(){},same:rules.sameSpace,enemies:()=>[],act(){},messages:[]});g.nextBlast=0;b.tickMobs(now);assert(!g.blast,'mirou em quem voa');delete p.aloft;b.tickMobs(now);assert(g.blast);p.aloft={k:'pano',room:80};const hp=p.hp;b.tickMobs(g.blast.at+1);assert.equal(p.hp,hp,'acertou quem decolou')
}
// Aliados em camadas distintas não podem curar nem proteger um ao outro.
{const a=make('healer'),b=make('ally',{x:S.port.x+10,y:S.port.y});assert(rules.friend(a,b));a.aloft={k:'pano',room:80};assert(!rules.friend(a,b));b.aloft={k:'pano',room:80};assert(rules.friend(a,b))}
 // Interações no chão exigem pouso; não transfira fôlego para uma travessia.
{const p=make('flyer',{aloft:{k:'pano',room:80}}),w=setup(()=>.4,p);assert.match(w.world.action(p,{op:'row',i:0},now),/Pouse/);assert(!p.rowing);assert.match(w.world.action(p,{op:'expStart',id:'torreceu'},now),/Pouse/)}
// Passagem e eventos.
{const p=make('g',{room:0,x:S.passage.x,y:S.passage.y,level:19}),w=setup(()=>.4,p),go=()=>w.world.action(p,{op:'passage',r:5},now);assert.match(go(),/nível 20/);p.level=20;assert.match(go(),/Porto/.test(go())?/./:/Céu de Éldor/)}
{assert.deepEqual([0,1,2,3].map(i=>eventAt(480000*(8000+i),S).kind),['estrelas','esquadra','bazar','temporal']);for(const n of [8001,8003]){now=480000*n+1000;const p=make('h'),z=S.islands[eventAt(now,S).isle];Object.assign(p,{x:z.x,y:z.y});const w=setup(()=>.4,p);w.run(300);const crew=w.mobs.filter(m=>m.event===n&&m.room===80);assert(crew.length>=6);for(const m of crew)m.h=0;const gold=p.gold;w.run(300);assert(p.gold>gold)}}
// ---- Torre: vinte andares, prêmio único, recomeço na varanda e ranking.
{
 now=604800000*3000+5000;const p=make('i',{x:0,y:-76,squad:'x'}),mate=make('j',{squad:'x',x:0,y:-76}),w=setup(Math.random,p,mate);assert.match(w.world.action(p,{op:'expStart',id:'torreceu'},now),/1 herói/);assert.equal(mate.room,80,'levou o grupo');const r=[...w.exp.runs.values()][0];assert.equal(r.floor,1);assert.equal(rules.realm(p.room),S)
 const seen=new Set();let paid=0
 for(let floor=1;floor<=20;floor++){assert.equal(r.floor,floor);seen.add(r.plan.kind);if(floor%5===0){assert(r.boss.giant);w.run(9000)}for(let k=0;k<300&&r.floor===floor;k++){for(const m of w.mobs)if(m.room===p.room&&(k>3))m.h=0;if(r.props)for(const q of r.props)if(!q.on){p.x=q.x;p.y=q.y;break}w.run(100)}assert.equal(r.floor,floor+1,'parou no andar '+floor+' · '+r.plan.kind);assert.equal(T.best(p),floor);assert(p.gold>paid);paid=p.gold}
 assert.equal(seen.size,5);assert(w.hurt()>0);assert.equal(p.sea.torreceu,2);assert.equal(p.pack.length,4)
 w.world.action(p,{op:'expLeave'},now);assert.equal(p.room,80);assert.match(w.climb.view(p).rows[0].name,/i/);assert.deepEqual([w.climb.view(p).best,w.climb.view(p).from,w.climb.view(p).mine],[20,20,1])
 // Varanda, andar repetido e semana nova.
 p.tower.best=23;Object.assign(p,{x:0,y:-76});w.world.action(p,{op:'expStart',id:'torreceu'},now);const r2=[...w.exp.runs.values()].at(-1);assert.equal(r2.floor,21);const a=T.prize(21,true),b=T.prize(21,false);assert(b.gold<a.gold/4&&!b.piece)
 r2.end=now;w.run(100);assert.equal(p.room,80);assert.match(p.seaLast,/andar 21/)
 now+=604800000;w.climb.tick(now);const v=w.climb.view(p);assert.equal(v.rows.length,0);assert.deepEqual(v.last,[{name:'i',floor:20}]);assert.equal(v.record.floor,20)
 // Ranking salvo volta igual; lixo é descartado.
 const again=tower({data:JSON.parse(JSON.stringify(w.data)),now:()=>now});assert.deepEqual(again.view(p),v);const bad=tower({data:{tower:{rows:[null,{id:1},{id:'z',name:'Z',floor:'x'}],last:7,record:5}},now:()=>now,persist(){},messages:[]});assert.equal(bad.view(p).record,null)
 assert.deepEqual(T.plan(3,now),T.plan(3,now+1000));for(let f=1;f<=60;f++){const q=T.plan(f,now);assert(S.halls[q.hall]);for(const k of q.crew||[])assert(S.creatures[k]);if(q.guard)assert(S.giants[q.guard.key]&&rules.captures.giants[q.guard.key])}
}
// Cair para uma ameaça no mesmo ciclo do sino não paga nem registra o andar.
{
 now=604800000*3000+5000
 const p=make('fallen',{x:0,y:-76}),players=new Map([[p.id,p]]),mobs=[],messages=[],data={},climb=tower({data,earn:(p,n)=>p.xp+=n,save(){},persist(){},messages,now:()=>now})
 const exp=expeditions({players,mobs,stop,save(){},earn(){},messages,damage(p){p.hp=0;p.down=now+30000},onFloor:(p,n,t)=>climb.floor(p,n,t)})
 p.tower={best:0};assert.match(exp.start(p,'torreceu',now),/1 herói/);const r=[...exp.runs.values()][0]
 r.plan={kind:'corrida'};r.bell=now+100;r.hazards=[{at:now+100,x:p.x,y:p.y,radius:100,damage:999}];p.last=now+100;exp.tick(now+100)
 assert.equal(T.best(p),0);assert.equal(p.gold,0);assert.equal(r.floor,1)
}
// ---- Arte: tudo tem desenho.
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8'),art=file('sky-art.js'),scene=['lands-scene','umbra-art','terra-art','jade-art','isles-art','deep-art'].map(n=>file(n+'.js')).join('')+art,lands=file('lands-draw.js'),workshop=file('wild-art.js')
const has=(text,name,why)=>assert(new RegExp('^\\s+'+name+'\\(d','m').test(text),why+' sem desenho: '+name)
for(const [k,a] of Object.entries(S.giants))has(scene,a[1],'Corpo de '+k);for(const [k,a] of Object.entries(S.creatures)){assert.equal(a[1],'bicho',k);for(const part of a[3].split(' '))assert(new RegExp("\\b"+part+"\\b").test(workshop),k+': peça '+part)}
for(const z of S.islands){for(const n of z.props)assert(new RegExp('^\\s+'+n+'\\(d,A','m').test(scene),'Objeto sem desenho: '+n);assert(scene.includes("case '"+z.ground+"'"),z.ground);assert(['nevoa','raio'].includes(z.weather)||new RegExp('^ '+z.weather+':\\[','m').test(lands),z.weather)}
for(const n of S.folk)has(scene,n.kind,'Povo');for(const b of S.buildings)has(art,b[0],'Prédio');for(const w of W.list)assert(w.key==='pano'||art.includes("'"+w.key+"'")||w.key==='roca',w.key)
// ---- Servidor de verdade: sobe, voa por cima da serra, reinicia no ar.
const dir=mkdtempSync(join(tmpdir(),'ceu-')),DB=join(dir,'t.sqlite'),PORT=3967,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
const edit=o=>{const d=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))d.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);d.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'Voadora',job:0,race:0,skin:0,hair:0,color:0}});await down();const [bx,by]=S.passage.back;edit({room:0,x:bx,y:by,gx:bx,gy:by,level:20,hp:900,guard:9e15});await boot()
 for(const f of ['sky.js','sky-art.js','sky-draw.js','wings.js','wings-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token,action:{op:'fly'}});assert.match(r.note,/não tem asas/);r=await post({token,action:{op:'passage',r:5}});assert.equal(me(r).room,80,r.note);await wait(120);r=await post({token,action:{op:'fly'}});assert(me(r).aloft,r.note);assert(r.tower)
 // Do Porto ao Pomar, por cima do vazio.
 const z=S.islands[1];let ok=false;for(let i=0;i<220&&!ok;i++){r=await post({token,x:z.x-120,y:z.y+60});ok=Math.hypot(me(r).x-z.x+120,me(r).y-z.y-60)<6;await wait(50)}assert(ok,'não chegou voando: '+me(r).x+','+me(r).y);assert.equal(me(r).fallAt,undefined)
 // Voando no mundo aberto por cima de um maciço, e reinício no meio.
 const q=rules.peaks[0];await down();edit({room:0,x:q.x,y:q.y+q.ry+40,gx:q.x,gy:q.y+q.ry+40});await boot();await post({token});r=await post({token,action:{op:'fly'}});assert(me(r).aloft,r.note);ok=false;for(let i=0;i<80&&!ok;i++){r=await post({token,x:q.x,y:q.y});ok=Math.hypot(me(r).x-q.x,me(r).y-q.y)<6;await wait(50)}assert(ok,'a serra segurou o voo');assert.deepEqual(me(r).wings.nests,[0]);r=await post({token,k:0});assert.match(r.note||'',/Pouse/)
 await down();await boot();r=await post({token});assert(!me(r).aloft);assert(!rules.peakAt(me(r).x,me(r).y),'acordou dentro da serra');assert.deepEqual(me(r).wings.nests,[0])
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Céu de Éldor: 12 ilhas, 28 criaturas, 8 asas, 10 ninhos, duas camadas, torre, ranking e reinício OK')
