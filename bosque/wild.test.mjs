// Fauna viva: espécies, nascimento, hábitos, bestiário, arte e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings'])await import('./'+f+'.js')
const before=[...rules.provinces.flatMap(z=>z.species),...rules.realms.flatMap(r=>[...Object.values(r.creatures),...Object.values(r.giants)].map(a=>a[0]))]
await import('./wild.js')
const {wildlife}=await import('./wild.mjs'),{populate}=await import('./atlas.mjs'),{realmsWorld}=await import('./isles.mjs')
const W=rules.wild,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

// ---- Dados: nomes e chaves únicos, duas espécies por região selvagem.
assert.equal(W.all.length,326);assert.equal(new Set(W.all.map(q=>q.name)).size,326);assert.equal(new Set(W.all.map(q=>q.key)).size,326);const old=new Set(before);assert.deepEqual(W.all.filter(q=>old.has(q.name)).map(q=>q.name),[])
for(const z of rules.lands)assert([2,3].includes(z.wildlife.length),z.name)
for(const R of rules.realms)for(const z of R.islands)assert.equal(z.wildlife?.length||0,z.i?2:0,z.name)
for(const q of W.all){assert(W.ways[q.way],q.name);assert([null,'n','d'].includes(q.hour),q.name);for(const c of q.colors)assert.match(c,/^#[0-9a-f]{6}$/i,q.name)}
{const p={};for(const i of [0,3,4,77,227]){assert(!W.seen(p,i));p.fauna=W.mark(p,i);assert(W.seen(p,i))}assert.equal(p.fauna.length,76);const old={fauna:'f'.repeat(57)};assert(W.seen(old,227)&&!W.seen(old,228));old.fauna=W.mark(old,295);assert(W.seen(old,0)&&W.seen(old,227)&&W.seen(old,295)&&!W.seen(old,294));assert.equal(W.all.filter((q,i)=>W.seen(p,i)).length,5)}

// ---- Mundo com relógio controlado.
const mobs=[],nodes=[],players=new Map(),gained=[];populate(mobs,nodes);realmsWorld({players,mobs,nodes,messages:[],stop(){},save(){},earn(){},expeditions:{tick(){},view(){},runs:new Map()}})
let dice=.1;const life=wildlife({players,mobs,earn:(p,n)=>gained.push(n),random:()=>(dice=(dice*7.13+.317)%1)}),mine=mobs.filter(m=>m.way)
assert.equal(new Set(mobs.map(m=>m.id)).size,mobs.length);assert.equal(life.groups.length,149);for(const q of W.all)assert(mine.some(m=>m.sea===q.key),'não nasceu: '+q.name)
for(const g of life.groups)for(const m of g.own){assert(g.ok(m.x,m.y),m.label);assert(m.meek&&m.reach===0);for(const o of g.others)assert(dist(o,m)>25,m.label)}
for(const m of mine)for(const [x,y] of [...rules.realms.filter(r=>r.passage&&!r.passage.room).map(r=>[r.passage.x,r.passage.y])])if(m.atlas!=null)assert(Math.hypot(m.x-x,m.y-y)>120,m.label)
for(const v of rules.villages)for(const m of mine)if(m.atlas===v.i)assert(dist(m,v)>v.radius+20,m.label+' na vila')
const DAY=90000*Math.PI*200+90000*1.2,NIGHT=DAY+90000*Math.PI;assert(!W.night(DAY)&&W.night(NIGHT))
let T=DAY;const p={id:'p',x:0,y:0,room:0,hp:900};players.set('p',p)
const run=(ms,each)=>{for(const end=T+ms;T<end;){T+=100;life.tick(T);each?.()}}
const find=(way,test=()=>true)=>{for(const g of life.groups)for(const m of g.own)if(m.way===way&&!m.cub&&test(W.get(m.sea),g,m))return [g,m]}
const visit=(g,m,dx,dy=0)=>{Object.assign(p,{room:g.room||0,x:m.x+dx,y:m.y+dy})},away=()=>{Object.assign(p,{room:99,x:0,y:0});run(500)}
const fresh=g=>{for(const m of g.own){const s=life.minds.get(m);[m.x,m.y]=s.home;m.h=m.max;m.blast=null;Object.assign(s,{seen:0,angry:0,panic:0,full:T+1e7,hunt:null,eat:0,out:0,warn:0,goal:null,tired:false,from:null});delete m.flash}}
// Sem herói por perto, nada anda.
{const at=mine.map(m=>[m.x,m.y]);away();run(5000);mine.forEach((m,i)=>assert.deepEqual([m.x,m.y],at[i]))}
// Manso foge e leva o bando; filhote também. Nunca ataca.
{
 const [g,m]=find('m',q=>!q.hour);fresh(g);visit(g,m,60);const d0=dist(p,m);run(400);assert.equal(m.mood,'foge');run(2500);assert(dist(p,m)>d0+20);assert(m.meek&&m.reach===0&&!m.strike);const herd=g.own.filter(o=>o.sea===m.sea);assert(herd.some(o=>o.cub));away();assert.equal(m.mood,undefined)
}
// Curioso acompanha de longe.
{const [g,m]=find('c',q=>!q.hour);fresh(g);visit(g,m,170);let saw=false;run(26000,()=>{saw||=m.mood==='olha';p.x=m.x+170;p.y=m.y});assert(saw);away()}
// Bravo pasta em paz até alguém bater.
{
 const [g,m]=find('b',q=>!q.hour);fresh(g);visit(g,m,60);run(4000);assert(m.meek);m.flash=T;m.h-=5;visit(g,m,60);run(400);assert(!m.meek&&m.reach>0);assert.equal(m.prey,'p');for(const o of g.own.filter(o=>o.sea===m.sea&&!o.cub&&dist(o,m)<260))assert(!o.meek,'bando não ajudou');for(const o of g.own.filter(o=>o.sea===m.sea&&o.cub))assert(o.meek);away();assert(m.meek)
}
// Caçador pega uma presa, come e deixa outra nascer depois. Herói não ganha nada com isso.
{
 const [g,m]=find('h',(q,g)=>!q.hour&&!g.room&&g.own.some(o=>o.way==='m'&&!W.get(o.sea).hour)&&!g.zone.village);fresh(g);Object.assign(p,{room:0,x:g.x+(m.x>g.x?-430:430),y:g.y});life.minds.get(m).full=0;let hunted=false,ate=false,dead=null
 for(let i=0;i<30&&!ate;i++){life.minds.get(m).full=Math.min(life.minds.get(m).full,T);run(12000,()=>{hunted||=m.mood==='caca';ate||=m.mood==='come';dead||=g.own.find(o=>o.h<=0)})}
 assert(hunted&&ate&&dead,'não caçou');assert('mc'.includes(dead.way)&&dead.respawn>T-60000);away();dead.h=dead.max
}
// Caçador persegue o herói e chama o bando; longe de casa, desiste e se cura.
{
 const [g,m]=find('h',(q,g)=>!q.hour&&!g.room);fresh(g);visit(g,m,110);run(300);assert(!m.meek&&m.prey==='p');m.h=Math.ceil(m.max/2);const s=life.minds.get(m);p.x=s.home[0]-380;p.y=s.home[1];m.x=s.home[0]+361;m.y=s.home[1];const low=m.h;run(200);assert(m.h>low);assert(m.meek);assert(!m.prey);away()
}
// Tocaia: escondido até o herói pisar em cima; depois volta a se esconder.
{
 const [g,m]=find('t',q=>!q.hour);fresh(g);visit(g,m,150);run(1000);assert.equal(m.mood,'oculto');assert(m.meek);const i=W.index(m.sea);assert(!W.seen(p,i));visit(g,m,40);run(400);assert.notEqual(m.mood,'oculto');assert(!m.meek);assert(W.seen(p,i));visit(g,m,500);run(30000,()=>visit(g,m,500));assert.equal(m.mood,'oculto');away()
}
// Territorial: avisa, dá tempo de sair, e só então ataca.
{
 const [g,m]=find('r',q=>!q.hour);fresh(g);visit(g,m,130);run(1200);assert.equal(m.mood,'avisa');assert(m.meek);visit(g,m,260);run(4000,()=>visit(g,m,260));assert(m.meek);assert.notEqual(m.mood,'avisa');visit(g,m,120);run(3200,()=>{if(m.meek)visit(g,m,120)});assert(!m.meek);away()
}
// Noturno dorme de dia, acorda com passos e de noite fica de pé. No Submundo não há dia.
{
 const [g,m]=find('h',(q,g)=>q.hour==='n'&&!g.realm?.eternal);fresh(g);T=DAY+300000*0+(Math.ceil((T-DAY)/(180000*Math.PI))*180000*Math.PI);visit(g,m,240);run(500,()=>visit(g,m,240));assert(!W.night(T));assert.equal(m.mood,'dorme');assert(m.meek);visit(g,m,45);run(300);assert.notEqual(m.mood,'dorme');away();fresh(g);T+=90000*Math.PI;assert(W.night(T));visit(g,m,240);run(600,()=>visit(g,m,240));assert.notEqual(m.mood,'dorme');away()
 assert(!W.asleep({hour:'d'},T,rules.umbra.eternal))
}
// Longas caminhadas: ninguém sai do chão nem da região, em nenhum lugar.
for(const g of life.groups){Object.assign(p,{room:g.room||0,x:g.x,y:g.y});run(6000);for(const m of g.own)if(m.h>0)assert(g.ok(m.x,m.y),m.label+' em '+g.zone.name)}
// Quem visita todo mundo completa o bestiário, e cada espécie só rende uma vez.
for(const g of life.groups)for(const key of g.zone.wildlife){fresh(g);const m=g.own.find(o=>o.sea===key&&o.h>0);if(m){visit(g,m,40);run(1500,()=>visit(g,m,40))}}
assert.deepEqual(W.all.filter((q,i)=>!W.seen(p,i)).map(q=>q.name),[]);assert.equal(gained.length,326);assert(gained.every(n=>n>0))
// ---- Arte: todo corpo e toda peça citados existem na oficina.
{
 const art=readFileSync(new URL('wild-art.js',import.meta.url),'utf8'),plans=new Set([...art.matchAll(/^  (\w+)\(d,q\)\{/gm)].map(a=>a[1])),flags=new Set([...art.matchAll(/has\('(\w+)'\)|q\.has\('(\w+)'\)|k===?'(\w+)'/g)].flatMap(a=>a.slice(1).filter(Boolean)))
 const parts=new Set([...art.matchAll(/^  (\w+)[(:]/gm)].map(a=>a[1]));for(const k of ['nevoa','asa','asinha','membrana','brilho','bolsa'])parts.add(k)
 for(const q of W.all){const [plan,...list]=q.spec.split(' ');assert(plans.has(plan),'corpo '+plan);for(const k of list)assert(parts.has(k)||flags.has(k),q.name+' pede a peça '+k)}
}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'fauna-')),DB=join(dir,'t.sqlite'),PORT=3953,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(q=>q.id===d.id)
try{
 const [g,m]=find('m',q=>!q.hour),[x,y]=life.minds.get(m).home;await boot();const {token}=await post({token:null,create:{name:'Fauna',job:0,race:0,skin:0,hair:0,color:0}});await down()
 const db=new DatabaseSync(DB);db.prepare("UPDATE heroes SET data=json_set(data,'$.room',?,'$.x',?,'$.y',?,'$.gx',?,'$.gy',?,'$.level',60,'$.hp',900)").run(g.room||0,x+70,y,x+70,y);db.close();await boot()
 for(const f of ['wild.js','wild-art.js','wild-draw.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r;for(let i=0;i<12;i++){r=await post({token});await wait(100)}assert(r.mobs.some(a=>a.sea===m.sea));assert(W.seen(me(r),W.index(m.sea)),'não registrou');const kept=me(r).fauna;assert(me(r).sighting);await down();await boot();r=await post({token});assert(W.seen(me(r),W.index(m.sea)));assert(kept)
 for(const a of r.mobs)assert(!('home' in a&&a.way),'estado interno no ar')
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Fauna viva: 326 espécies, 149 regiões, fuga, caça, tocaia, aviso, sono, filhotes, bestiário e reinício OK')
