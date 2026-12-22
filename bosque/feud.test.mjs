// Disputas: domínios, cerco inteiro, posse, virada da semana, tributo, baú da arena, bonecos, dados salvos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','captures','taming','realmlife','riddles','ties','feud','wardrobe'])await import('./'+f+'.js')
const {feud}=await import('./feud.mjs'),{yard}=await import('./yard.mjs'),{publicHero}=await import('./hero-view.mjs'),F=rules.feud,S=rules.siege,C=rules.chest,D=rules.dummy,DAY=86400000,WEEK=7*DAY
// ---- Dados: cada região do sul tem um domínio, o campo é igual dos dois lados, a muralha fecha.
assert.equal(F.domains.length,14);for(const z of rules.provinces.filter(z=>rules.inSouth(z.x,z.y)))assert(F.of({room:0,x:z.x,y:z.y}));assert.equal(F.of({room:3,x:0,y:0}),null);assert(!F.free({room:0,x:-400,y:1000,aloft:{k:'pano',room:0}}))
assert.deepEqual(S.forts(0).map(f=>[f.k,-f.x,f.y]),S.forts(1).map(f=>[f.k,f.x,f.y]));for(const y of [-200,-70,0,70,200])for(const x of [-S.wall,S.wall])assert.equal(S.pass(x<0?1:0,x,y,[true,true]),false);assert(S.pass(0,-S.wall,0,[true,true])&&S.pass(0,S.wall,0,[true,false])&&!S.pass(0,S.wall,100,[true,false])&&!S.pass(0,S.w+1,0,[false,false]))
for(const s of [0,1])for(const f of S.forts(s))assert(Math.abs(f.x)<S.w&&Math.abs(f.y)<S.h);for(const q of F.shop.filter(q=>q.tint))assert(rules.wardrobe.tints.some(v=>v.k===q.id))
const noon=(Math.floor(3000*WEEK/DAY))*DAY+12*3600000,prime=noon+11*3600000;assert(!F.inWindow(noon)&&F.inWindow(prime)&&F.inWindow(prime+3600000)&&!F.inWindow(prime+2*3600000))
let t=noon;const make=(id,g,o={})=>({id,name:id.toUpperCase(),guild:g,room:0,x:F.domains[0].x,y:F.domains[0].y+40,level:20,job:0,race:0,kills:0,gathers:0,crafts:0,hits:0,hp:200,mp:50,gold:0,xp:0,mount:-1,owned:[],talents:[0,0,0],bag:Array(22).fill(0),stock:[0,0],pack:[],worn:[],discipline:[],practice:Array(9).fill(0),cd:Array(11).fill(0),cool:Array(6).fill(0),last:t,...o})
function world(heroes,data={}){
 data.guilds=[...new Set(heroes.map(p=>p.guild).filter(Boolean))].map(name=>({name,members:heroes.filter(p=>p.guild===name).map(p=>p.id)}));const mobs=[],news=[],players=new Map(heroes.map(p=>[p.id,p]))
 const w=feud({data,players,mobs,messages:news,earn:(p,n)=>p.xp+=n,stop(p){p.gx=p.x;p.gy=p.y},save(){},persist(){},down(p){p.hp=0;p.out=true}});return Object.assign(w,{mobs,news,data,players,run(ms,each){for(const end=t+ms;t<end;){t+=100;for(const p of players.values())p.last=t;each?.();w.tick(t)}}})
}
const go=(w,p,op,o={})=>w.action(p,{op,...o},t),fort=(w,k,s)=>w.mobs.find(m=>m.fort?.k===k&&m.fort.team===s)
// ---- Quem pode atacar.
{
 const a=make('a','Lobos'),n=make('n',''),w=world([a,n]);assert.match(go(w,n,'warCall',{i:0}),/guildas/);assert.match(go(w,a,'warCall',{i:5}),/Vá até/);assert.match(go(w,a,'warCall',{i:'x'}),/desconhecido/);a.level=3;assert.match(go(w,a,'warCall',{i:0}),/nível/);a.level=20;assert.match(go(w,a,'warCall',{i:0}),/45 s/);assert.match(go(w,a,'warCall',{i:0}),/já tem/);assert.equal(w.calls(a,t).mine,true)
 // Quem está fora de lugar seguro na hora perde a vez, e sem ninguém o ataque cai.
 a.room=2000001;w.run(46000);assert.equal(w.wars.size,0);assert.equal(a.room,2000001);assert.match(w.news.at(-1),/cancelado/)
}
// ---- Um cerco completo, sozinho contra a guarda.
{
 const a=make('a','Lobos'),w=world([a]);go(w,a,'warCall',{i:0});w.run(45200);assert.equal(a.match,[...w.wars.keys()][0]);assert.equal(a.room,S.room);assert.equal(a.team,0);const count=(k,s)=>w.mobs.filter(m=>m.fort.k===k&&m.fort.team===s).length;assert.equal(count('soldado',0),4);assert.equal(count('soldado',1),5);assert(w.mobs.every(m=>m.match===a.match))
 const gate=fort(w,'portao',1),core=fort(w,'cristal',1);w.run(200);assert(core.shield);assert.equal(w.strike(a,core,99),0);assert.equal(w.strike(a,fort(w,'torre',0),99),0,'feriu o próprio lado');assert.equal(w.strike(a,gate,100),60);assert(w.passes(a,-S.wall,0));assert(!w.passes(a,S.wall,0))
 // Oficina, catapulta, queda e volta.
 a.x=0;a.y=0;w.run(S.forge.hold+6000,()=>{a.hp=200;a.out=false;a.x=a.y=0});assert.equal(w.live(a,t).forge.side,0);assert(count('catapulta',0)>=1);const before=fort(w,'torre',1).h;w.run(30000,()=>{a.hp=200;a.out=false;a.x=a.y=0});assert((fort(w,'torre',1)?.h??0)<before,'catapulta não feriu')
 a.hp=0;a.out=true;w.run(F.back+500);assert.equal(a.out,false);assert(a.hp>1);assert(a.x<-400)
 gate.h=0;w.run(200);assert(w.passes(a,S.wall,0));assert(!core.shield);core.h=0;w.run(200);assert.equal(w.wars.size,0);assert.equal(w.mobs.length,0,'sobrou peça no mundo');assert.equal(a.match,null);assert.equal(a.room,0);assert.equal(a.y,F.domains[0].y+40);assert.equal(w.view(a,t).own[0],'Lobos');assert.equal(a.warMarks,F.prize.win.marks);assert.equal(a.gold,F.prize.win.gold)
 assert.match(go(w,a,'warTribute'),/50 ouro/);assert.match(go(w,a,'warTribute'),/já recebeu/);assert.equal(a.bag[2],1);assert.match(go(w,a,'warBuy',{id:'cerco'}),/Custa/);go(w,a,'warBuy',{id:'provisao'});assert.equal(a.bag[6],5);assert.equal(a.warMarks,2)
 // Limite de prêmio por dia.
 for(let n=1;n<5;n++){a.x=F.domains[n].x;a.y=F.domains[n].y;go(w,a,'warCall',{i:n});w.run(45200);fort(w,'cristal',1).h=0;w.run(200)}assert.equal(a.warDay.n,F.prize.paid);a.x=F.domains[6].x;a.y=F.domains[6].y;assert.match(go(w,a,'warCall',{i:6}),/até 5/)
 // Virada: coroa, marcas para quem lutou e mapa livre.
 const marks=a.warMarks;t+=WEEK;w.run(31000);assert.equal(w.view(a,t).crown,'Lobos');assert(w.view(a,t).own.every(n=>!n));w.prepare(a);w.prepare(a);assert.equal(a.warMarks,marks+F.prize.week)
}
// ---- Guilda contra guilda: horário, trégua, defesa, desconexão e tempo esgotado.
{
 t=noon;const a=make('a','Lobos'),b=make('b','Corvos',{x:-300,y:0}),c=make('c','Corvos'),w=world([a,b,c]);w.world.own[0]='Corvos';assert.match(go(w,a,'warCall',{i:0}),/19h/);t=prime;a.last=b.last=c.last=t;w.world.rest[0]=t+5000;assert.match(go(w,a,'warCall',{i:0}),/trégua/);w.world.rest[0]=0;assert.match(go(w,a,'warCall',{i:0}),/120 s/)
 const id=w.calls(b,t).id;assert.equal(w.calls(b,t).side,1);assert.match(go(w,b,'warJoin',{id}),/lista/);assert.match(go(w,b,'warJoin',{id}),/já está/);w.run(120200);assert.equal(b.team,1);assert.equal(c.match,undefined);assert(rules.hostile(a,b));assert.match(go(w,c,'warJoin',{id}),/entrou/);assert.equal(c.team,1);assert.equal(w.mobs.filter(m=>m.fort.k==='soldado'&&m.fort.team===1).length,3)
 assert.match(go(w,c,'warLeave'),/deixou/);assert.equal(c.match,null);assert.equal(c.x,F.domains[0].x);b.last=0;const tick=t+7000;while(t<tick){t+=100;a.last=c.last=t;w.tick(t)}assert.equal(b.match,null,'preso no cerco');assert.equal(b.x,-300);w.run(F.limit,()=>{for(const m of w.mobs)if(m.fort.k==='cristal')m.h=m.max;fort(w,'torre',0)&&(fort(w,'torre',0).h=0)});assert.equal(w.wars.size,0);assert.equal(w.world.own[0],'Corvos');assert.equal(a.warMarks,F.prize.loss.marks);assert(w.world.rest[0]>t)
}
// ---- Baú da arena.
{
 t=noon;const a=make('a','',{match:'m',room:14,team:0,x:0,y:10}),b=make('b','',{match:'m',room:14,team:1,x:0,y:-10}),match={id:'m',members:[a,b]},matches=new Map([['m',match]]),mobs=[];let luck=0;const y=yard({data:{},players:new Map([['a',a],['b',b]]),mobs,matches,messages:[],persist(){},down(p){p.out=true},random:()=>luck}),run=ms=>{for(const e=t+ms;t<e;){t+=50;y.tick(t)}}
 run(500);assert.match(y.open(a,t),/Não há/);run(C.first);assert.match(y.open(a,t),/Abrindo/);assert.match(y.open(b,t),/Alguém/);assert.equal(y.vex(a,100,t),135);assert.equal(y.vex(b,100,t),100);assert(publicHero(a).opening);y.halt(a);run(100);assert.equal(a.opening,undefined);assert.match(y.open(a,t),/Abrindo/);a.x=9;run(100);assert.equal(a.opening,undefined,'andou e continuou abrindo');a.x=0
 a.hp=10;y.open(a,t);run(C.ms+100);assert(a.hp>10);assert(match.chest.at>t);luck=.5;run(C.every);a.x=match.chest.x;a.y=match.chest.y;a.mp=0;a.cd[1]=t+9e9;y.open(a,t);run(C.ms+100);assert(a.mp>0);assert.equal(a.cd[1],0);luck=.95;run(C.every);a.x=match.chest.x;a.y=match.chest.y;a.hp=200;y.open(a,t);run(C.ms+100);assert(match.mimic);run(3000);assert(a.hp<200);assert.equal(b.hp,200);match.mimic.h=0;run(100);assert.equal(mobs.filter(m=>m.mimic).length,0)
 luck=.95;run(C.every);a.hp=200;a.x=match.chest.x;a.y=match.chest.y;y.open(a,t);run(C.ms+50);assert.equal(mobs.filter(m=>m.mimic).length,1);matches.clear();run(100);assert.equal(mobs.filter(m=>m.mimic).length,0,'mímico ficou no mundo')
}
// ---- Bonecos.
{
 t=noon;const a=make('a','',{room:3,x:D.spots[0].x,y:D.spots[0].y+30}),b=make('b','',{room:3,x:a.x,y:a.y}),mobs=[],data={},y=yard({data,players:new Map([['a',a],['b',b]]),mobs,matches:new Map(),messages:[],persist(){},down(){}}),doll=mobs[0],run=ms=>{for(const e=t+ms;t<e;){t+=50;y.tick(t)}};run(300);assert.equal(mobs.length,D.spots.length);y.hit(a,doll,50,t);y.hit(a,doll,30,t);y.hit(b,doll,70,t);assert.deepEqual(y.view(a,t).hit.map(r=>r.n),[70,50]);assert.equal(doll.h,doll.max)
 y.start(a,t);y.hit(a,doll,40,t);y.hit(a,doll,60,t);run(D.ms+500);assert.equal(a.dollLast.sum,100);assert.equal(y.view(a,t).sum[0].n,100);y.start(a,t);a.x=0;a.y=-100;run(300);assert.match(a.yardNote.text,/afastou/);assert.equal(y.view(a,t).hit,undefined);t+=WEEK;run(300);assert.equal(y.world.hit.length,0);assert.equal(y.world.best.n,70)
}
// ---- Dados estranhos.
for(const bad of [null,4,[],{own:'x',rest:{},wins:[1],due:{a:-3},crown:7,week:'q'},{own:[5,null,'Fantasma'],fought:{a:5}}]){t=noon;const p=make('a','Lobos',{warMarks:'x',warGot:[1,'zz']}),w=world([p],{feud:bad});w.prepare(p);w.run(200);assert(w.view(p,t).own.every(n=>n===''));assert.equal(p.warMarks,0);yard({data:{yard:bad},players:new Map(),mobs:[],matches:new Map(),messages:[],persist(){},down(){}})}
{const s=publicHero(make('a','L',{warMarks:4,warNote:{},dollLast:{},warPaid:3}));for(const k of ['warMarks','warNote','dollLast','warPaid'])assert.equal(s[k],undefined,k+' é privado')}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'disputas-')),DB=join(dir,'t.sqlite'),PORT=3972,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
const edit=o=>{const q=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))q.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);q.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'Marechal',job:0,race:0,skin:0,hair:0,color:0}});for(const f of ['feud.js','feud-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);await post({token,action:{op:'found',name:'Lobos'}});await down();const at=D.spots[0];edit({room:3,x:at.x,y:at.y+24,gx:at.x,gy:at.y+24,level:20});await boot()
 let r=await post({token});assert.equal(r.mobs.filter(m=>m.dummy).length,2);const hits=me(r).hits,xp=me(r).xp;r=await post({token,action:{op:'dummyStart'}});assert(r.yard.run);r=await post({token,k:0});await wait(60);r=await post({token});assert(r.yard.run.sum>0);assert.equal(r.yard.hit[0].name,'Marechal');assert.equal(me(r).hits,hits,'boneco rendeu prática');assert.equal(me(r).xp,xp)
 await down();const v=F.domains[0];edit({room:0,x:v.x,y:v.y+40,gx:v.x,gy:v.y+40});await boot();r=await post({token,action:{op:'warCall',i:0}});assert.match(r.note,/Convocação/);assert.equal(r.call.mine,true)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Disputas: 14 domínios, cerco, horário, virada da semana, tributo, baú, bonecos e reinício OK')
