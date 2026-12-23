// Coliseu e relógio dos chefes: horários, inscrição, salas, avanço, desistência, prêmios, coroa, chefes, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','evolution','captures','taming','realmlife','riddles','ties','feud','geodes','bellara','destiny','wardrobe'])await import('./'+f+'.js')
const {bellara}=await import('./bellara.mjs'),{hourly}=await import('./hourly.mjs'),{publicHero}=await import('./hero-view.mjs'),B=rules.bella,H=rules.hourly,MIN=60000,WEEK=7*86400000
// ---- Relógio: oito chefes, um a cada meia hora, em lugar firme.
assert.equal(H.bosses.length,8);for(const b of H.bosses){assert(!rules.peakAt(b.x,b.y,100),b.name);assert.equal(rules.province(b.x,b.y).i,b.place);assert(rules.colossi[b.look]);const [king]=rules.landSpawns(rules.provinces[b.place]);assert(Math.hypot(b.x-king[0],b.y-king[1])>260,b.name+' em cima do colosso')}
{let t=5e11;for(const b of H.bosses){const at=H.next(b,t);assert(at>t&&at-t<=4*60*MIN&&at%H.every===0);assert.equal(H.of(H.slot(at)),b)}}
assert.equal(B.stages.length,3);assert.equal(B.prize.length,3);for(const q of B.themes)assert.equal(rules.provinces[q.z].fauna.length>=3,true);{const at=B.start(1e12);assert.equal(new Date(at).getUTCMinutes(),15);assert(B.open(at-MIN)&&!B.open(at-10*MIN))}for(const q of B.shop.filter(q=>q.tint))assert(rules.wardrobe.tints.some(v=>v.k===q.id))
let t=B.start(3000*WEEK+3*86400000)-4*MIN
const make=(id,o={})=>({id,name:id.toUpperCase(),room:0,x:-300,y:100,level:20,job:0,race:0,hits:0,kills:0,hp:200,mp:50,gold:0,xp:0,mount:-1,owned:[],talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],discipline:[],practice:Array(9).fill(0),cd:Array(11).fill(0),cool:Array(6).fill(0),last:t,...o})
function world(heroes,data={}){data.guilds=[...new Set(heroes.map(p=>p.guild).filter(Boolean))].map(name=>({name,members:heroes.filter(p=>p.guild===name).map(p=>p.id)}));const mobs=[],news=[],players=new Map(heroes.map(p=>[p.id,p])),w=bellara({data,players,mobs,messages:news,earn:(p,n)=>p.xp+=n,stop(p){p.gx=p.x;p.gy=p.y},save(){},persist(){},down(p){p.hp=0;p.out=true},random:()=>.5});heroes.forEach(w.prepare);return Object.assign(w,{mobs,news,data,players,run(ms,each){for(const end=t+ms;t<end;){t+=100;for(const p of players.values())p.last=t;each?.();w.tick(t)}}})}
const go=(w,p,op,o={})=>w.action(p,{op,...o},t),total=B.stages.reduce((n,s)=>n+s.rounds*(B.round+B.rest),0)
// ---- Inscrição.
{const a=make('a'),w=world([a]);t-=20*MIN;assert.match(go(w,a,'bellaSign'),/abrem/);t+=20*MIN;a.level=5;assert.match(go(w,a,'bellaSign'),/nível/);a.level=20;a.room=2000001;assert.match(go(w,a,'bellaSign'),/seguro/);a.room=0;assert.match(go(w,a,'bellaSign'),/Inscrito/);assert.equal(w.mine(a).n,1);assert.match(go(w,a,'bellaSign'),/cancelada/);assert.equal(w.mine(a),undefined)}
// ---- Uma partida inteira: sozinho contra três equipes do reino, limpando tudo.
{
 const a=make('a'),w=world([a]);go(w,a,'bellaSign');w.run(4*MIN+2000);assert.equal(w.runs.size,1);assert(a.match);assert.equal(a.room,B.room);const r=[...w.runs.values()][0];assert.equal(r.halls.filter(h=>h.ghost).length,3);assert.equal(w.live(a,t).halls.length,4);w.run(B.rest);a.hp=200;assert(w.mobs.length>0&&w.mobs.every(m=>m.match===a.match&&m.tier&&!m.fort));let most=0
 w.run(total+20000,()=>{a.hp=200;a.out=false;most=Math.max(most,w.mobs.length);if(t%700<100&&w.mobs[0])w.mobs[0].h=0});assert.equal(w.runs.size,0);assert(most<=B.crowd(1)+2,'lotou a sala: '+most);assert.equal(w.mobs.length,0);assert.equal(a.match,null);assert.equal(a.room,0);assert.equal(a.x,-300);assert.equal(a.laurels,B.prize[2].laurels,'não foi campeão');assert.equal(w.world.board[0].name,'A');assert.equal(w.world.board[0].guild,'');assert(a.bellaBest>1000);assert.match(w.news.at(-1),/venceu/)
}
// ---- Quem não mata nada sai na primeira etapa. Queda espera a rodada seguinte.
{const a=make('a'),w=world([a]);t=B.start(t)-MIN;go(w,a,'bellaSign');w.run(MIN+1000);w.run(B.rest+500);a.hp=0;a.out=true;w.run(B.rest+2000);assert(!a.out,'não voltou na rodada seguinte');w.run(total,()=>{if(a.match)a.hp=200});assert.equal(a.match,null);assert.equal(a.laurels,B.prize[0].laurels);assert.equal(w.runs.size,0)}
// ---- Grupo junto, solto preenche, saída e desconexão, coroa e escolha das criaturas.
{
 t=B.start(t)-MIN;const g=['a','b','c'].map(k=>make(k,{squad:'s',guild:'Lobos'})),s=[make('x'),make('y',{x:-900})],w=world([...g,...s]);for(const p of [...g,...s])go(w,p,'bellaSign');w.run(MIN+500);const r=[...w.runs.values()][0];assert.equal(new Set(g.map(p=>p.match)).size,1);assert.equal(r.halls.filter(h=>!h.ghost).length,2);assert.equal(r.halls[0].name,'Lobos');assert.equal(s[0].match,s[1].match);assert(!rules.hostile(g[0],g[1]));assert(!rules.sameSpace(g[0],s[0]))
 assert.match(go(w,s[1],'bellaLeave'),/deixou/);assert.equal(s[1].x,-900);const kill=()=>{for(const p of w.players.values())if(p.match){p.hp=200;p.out=false}if(t%500<100){const m=w.mobs.find(m=>m.match===g[0].match);if(m)m.h=0}};w.run(20000,kill);s[0].last=0;w.players.delete('x');w.run(total+30000,kill);assert.equal(w.runs.size,0);for(const p of g){assert.equal(p.laurels,6);assert.equal(p.match,null)}assert.equal(w.world.board[0].guild,'Lobos')
 assert.match(go(w,g[0],'bellaThemes',{list:['lava','lava','lava']}),/líder/);t+=WEEK;w.run(31000);assert.equal(w.world.crown,'Lobos');assert.equal(w.world.board.length,0);w.prepare(g[1]);w.prepare(g[1]);assert.equal(g[1].laurels,6+B.crown);assert.match(go(w,g[1],'bellaThemes',{list:['lava','lava','lava']}),/líder/);assert.match(go(w,g[0],'bellaThemes',{list:['lava','zz','lava']}),/três/);assert.match(go(w,g[0],'bellaThemes',{list:['lava','tinta','recife']}),/escolhidas/);assert.deepEqual(w.world.themes,['lava','tinta','recife'])
 assert.match(go(w,g[1],'bellaBuy',{id:'louro'}),/Custa/);assert.match(go(w,g[1],'bellaBuy',{id:'violetas'}),/Violeta/);assert.equal(g[1].geo[5],3);assert.match(go(w,g[1],'bellaBuy',{id:'areia'}),/Areia/);assert(rules.wardrobe.open(g[1],rules.wardrobe.tints.findIndex(q=>q.k==='areia')));assert.match(go(w,g[1],'bellaBuy',{id:'areia'}),/já tem/)
 const seen=publicHero(g[0]);for(const k of ['laurels','bellaNote','bellaBest','bossWins'])assert.equal(seen[k],undefined,k)
}
// ---- Mais de quatro equipes viram duas partidas.
{t=B.start(t)-MIN;const list=Array.from({length:18},(_,i)=>make('p'+i,{squad:'s'+Math.floor(i/3)})),w=world(list);for(const p of list)go(w,p,'bellaSign');w.run(MIN+500);assert.equal(w.runs.size,2);assert(list.every(p=>p.match))}
// ---- Chefe: aviso, chegada, vida com o público, prêmio justo e saída.
function clockworld(heroes,data={}){const mobs=[],herds=new Map(rules.provinces.map((_,i)=>[i,[]])),news=[],players=new Map(heroes.map(p=>[p.id,p])),w=hourly({data,players,mobs,herds,messages:news,earn:(p,n)=>p.xp+=n,save(){},persist(){}});return Object.assign(w,{mobs,herds,news,run(ms,each){for(const end=t+ms;t<end;){t+=500;for(const p of players.values())if(!p.gone)p.last=t;each?.();w.tick(t)}}})}
{
 t=(H.slot(t)+1)*H.every-6*MIN;const b=H.of(H.slot(t)+1),at={x:b.x,y:b.y+60},a=make('a',at),c=make('c',at),far=make('f',{x:0,y:0}),lazy=make('l',at),w=clockworld([a,c,far,lazy]);w.run(2*MIN);assert.equal(w.news.length,1);assert.match(w.news[0],/Em 5 min/);w.run(4*MIN+1000);const m=w.mobs[0];assert(m&&m.hourly.key===b.key);assert.equal(w.herds.get(b.place)[0],m);const base=m.max;w.hit(a,m,3000);m.h-=3000;assert.equal(m.max,base);w.hit(c,m,1000);assert.equal(m.max,Math.round(base*(1+H.each)));assert.equal(m.max-m.h,3000);w.hit(far,m,1000);w.hit(lazy,m,1);assert.equal(rules.captures.of(m),null);assert.equal(w.view().live.n,4)
 m.h=0;w.run(500);assert.equal(w.mobs.length,0);assert.equal(w.herds.get(b.place).length,0);assert.equal(a.geo.reduce((x,y)=>x+y),3);assert.equal(c.geo.reduce((x,y)=>x+y),2);assert.equal(far.geo,undefined,'pagou quem foi embora');assert.equal(lazy.geo,undefined,'pagou quem só encostou');assert.equal(w.world.last[b.key],'A');w.run(10*MIN);assert.equal(w.mobs.length,0,'voltou na mesma janela')
 w.run(20*MIN);assert.equal(w.mobs.length,1);w.run(H.stay+1000);assert.equal(w.mobs.length,0);assert.match(w.news.at(-1),/foi embora/)
}
for(const bad of [null,4,[],{week:'x',board:[null,{name:5}],themes:['zz','lava'],due:{a:-1},crown:3,best:{}}]){const a=make('a',{laurels:'x',bellaGot:['zz','violetas']}),w=world([a],{bella:bad});assert.equal(a.laurels,0);assert.deepEqual(a.bellaGot,[]);assert.deepEqual(w.world.themes,B.usual);w.view(a,t);const h=clockworld([a],{hourly:bad});h.run(1000);h.view()}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'bellara-')),DB=join(dir,'t.sqlite'),PORT=3975,wait=ms=>new Promise(r=>setTimeout(r,ms)),url='http://127.0.0.1:'+PORT,child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'}),post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json()
try{for(let i=0;i<80;i++){try{await fetch(url);break}catch{await wait(100)}}
 for(const f of ['bellara.js','bellara-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);const {token}=await post({token:null,create:{name:'Arena',job:0,race:0,skin:0,hair:0,color:0}}),r=await post({token,action:{op:'bellaSign'}});assert.match(r.note,/nível 10/);assert.deepEqual(r.bella.themes,B.usual);assert(r.hourly.last)
}finally{child.kill();await wait(300);rmSync(dir,{recursive:true,force:true})}
console.log('Coliseu e chefes: inscrição, salas, avanço, queda, coroa, loja, relógio, prêmio por participação e servidor OK')
