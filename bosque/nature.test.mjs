// Mundo que reage: população, escassez, colapso, ataque à vila, raro garantido, gravação e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','taming','nature'])await import('./'+f+'.js')
const {wildlife}=await import('./wild.mjs'),{nature}=await import('./nature.mjs'),N=rules.nature,W=rules.wild
let dice=.1;const random=()=>(dice=(dice*7.13+.317)%1),MIN=60000
let t=Date.now();while(W.night(t))t+=5000
function world(data={}){
 const players=new Map(),mobs=[],messages=[],xp=[],fauna=wildlife({players,mobs,random}),herds=Map.groupBy(mobs.filter(m=>m.atlas!=null),m=>m.atlas)
 const wilds=nature({data,players,mobs,herds,fauna,messages,earn:(p,n)=>xp.push([p.id,n]),save(){},random,start:t})
 const run=(ms,each)=>{for(const end=t+ms;t<end;){t+=50;fauna.tick(t);wilds.tick(t);for(const m of mobs)if(m.h<=0&&t>m.respawn)m.h=m.max;each?.()}}
 return {data,players,mobs,messages,xp,fauna,herds,wilds,run,group:k=>wilds.groups.get(k),slay(p,m){m.h=0;m.respawn=t+8500;wilds.killed(p,m,t)}}
}
const hero=(o={})=>({id:'p',name:'Eu',job:0,level:80,room:0,x:0,y:0,hp:900,gold:0,bag:Array(22).fill(0),...o})
const prey=g=>g.own.filter(m=>N.isPrey(m)&&!m.cub),other=g=>[...g.own.filter(m=>!N.isPrey(m)),...g.others]
let w=world();const village=[...w.wilds.groups.values()].find(g=>g.zone.village),K=N.key(village),count=()=>w.wilds.count(K,t)
// Regras de estado e de lugar.
assert.deepEqual([0,19,20,49,50,89,90].map(n=>N.stage(n)),[0,0,1,1,2,2,3]);assert.equal(N.stage(25,true),0);assert.equal(N.stage(30,true),1)
for(const g of w.wilds.groups.values()){assert(prey(g).length,g.zone.name);assert(other(g).length,g.zone.name);assert.equal(N.at({room:g.room||0,x:g.x,y:g.y})?.key,N.key(g))}
assert.equal(N.at({room:0,x:0,y:0}),null);assert.equal(N.at({room:5,x:0,y:0}),null);assert.deepEqual(w.wilds.view(hero({}),t),{seen:{}})
// Caçar baixa, tempo repõe, e a região em paz some do registro.
{
 const p=hero({x:village.x,y:village.y});w.players.set('p',p);const m=prey(village)[0];for(let i=0;i<10;i++)w.slay(p,m);assert.equal(count(),70);t+=5*MIN;assert.equal(count(),75);t+=9*MIN;assert.equal(count(),80);const cub=village.own.find(m=>m.cub);if(cub){w.slay(p,cub);assert.equal(count(),78);t+=5*MIN}w.run(1100);assert.deepEqual(w.data.fauna,{});m.h=m.max
}
// Escassa: aviso, presas demoram o dobro e caçadores famintos.
{
 const p=w.players.get('p'),m=prey(village)[0];while(count()>=50)w.slay(p,m);assert.equal(village.scarce,1);assert.match(p.natureNote.text,/acabando/);assert.equal(w.messages.length,0);Object.assign(p,{x:village.x,y:village.y});w.fauna.minds.get(m).dead=false;m.h=0;m.respawn=t+8500;w.run(200);assert(m.respawn>t+39000);assert.equal(w.wilds.view(p,t).stage,1);assert.equal(w.wilds.view(p,t).seen[K],1)
}
// Colapso: presas param de nascer e um bando ataca a vila.
{
 const p=w.players.get('p'),m=prey(village)[0];while(count()>=20)w.slay(p,m);assert.equal(village.stage,0);assert(w.messages.some(s=>/colapso/.test(s))&&w.messages.some(s=>/bando faminto/.test(s)));assert.equal(m.respawn,Infinity);assert(village.own.filter(N.isPrey).every(m=>m.h===0&&m.respawn===Infinity),'presas vivas no colapso')
 const v=village.zone.village,a=w.wilds.raids.get(K);assert.equal(a.size,5);p.x=v.x;p.y=v.y+200;const before=w.herds.get(village.atlas).length;w.run(4300);assert.equal(a.mobs.length,3);assert.equal(w.herds.get(village.atlas).length,before+3);assert(a.mobs.every(m=>m.pack&&m.tier&&m.strike));const far=Math.hypot(a.mobs[0].x-v.x,a.mobs[0].y-v.y)
 p.x=v.x+5000;w.run(4000);assert(Math.hypot(a.mobs[0].x-v.x,a.mobs[0].y-v.y)<far-60);w.run(9000);assert(a.food<100,'não comeu');Object.assign(p,{x:a.mobs[0].x+60,y:a.mobs[0].y});w.run(200);assert(a.mobs.some(m=>m.prey==='p'&&!m.meek))
 assert.equal(w.wilds.view({...p,x:v.x,y:v.y},t).raid.left,5)
 // Vencer: prêmio só para quem lutou, população de volta e nada sobra no mundo.
 const idle=hero({id:'q',x:v.x,y:v.y});w.players.set('q',idle);for(let n=0;n<2;n++){for(const m of [...a.mobs])w.slay(p,m);w.run(46000)}
 assert(!w.wilds.raids.size);assert(p.gold>=40*village.tier&&p.bag[1]===4);assert.equal(idle.gold,0);assert(w.xp.every(([id])=>id==='p'));assert(count()>=59);assert.equal(village.stage,2);assert.equal(w.herds.get(village.atlas).length,before);assert(!w.mobs.some(m=>m.pack));assert(m.respawn<Infinity);assert(!w.wilds.closed(idle,t));w.players.delete('q')
 // Não há segundo ataque antes de meia hora.
 w.messages.length=0;while(count()>=20)w.slay(p,m);assert(!w.wilds.raids.size);assert(!w.messages.some(s=>/bando/.test(s)));w.wilds.set(K,80,t);t+=31*MIN
 // Perder: sem defesa a feira fecha por dez minutos.
 while(count()>=20)w.slay(p,m);assert(w.wilds.raids.size);p.x=v.x+5000;w.run(150000);assert(!w.wilds.raids.size,'devia ter acabado');assert(w.messages.some(s=>/feira fecha/.test(s)));p.x=v.x;p.y=v.y;assert.match(w.wilds.closed(p,t),/sem estoque/);assert(w.wilds.view(p,t).shut>t);assert(!w.mobs.some(m=>m.pack));t+=10*MIN;assert(!w.wilds.closed(p,t))
}
// Gravação: reabrir mantém o colapso; dados ruins e regiões estranhas são descartados.
{
 w.wilds.set(K,5,t);const copy=JSON.parse(JSON.stringify(w.data));const b=world(copy);assert.equal(b.group(K).stage,0);assert(prey(b.group(K)).every(m=>m.h===0));b.run(30*MIN/60);assert(prey(b.group(K)).every(m=>m.h===0));t+=27*MIN;b.run(26000);assert(prey(b.group(K)).some(m=>m.h>0));assert.equal(b.group(K).stage,1)
 for(const fauna of [null,'x',[1],{'sul:9999':{n:1,at:1}},{[K]:null},{[K]:{n:'a',at:1}},{constructor:{n:1,at:1}}])assert.deepEqual(Object.keys(world({fauna}).data.fauna),[]);const odd=world({fauna:{[K]:{n:-50,at:t+1e9,rare:'x'}}});assert.equal(odd.wilds.count(K,t),0)
}
// Proteger: conter predadores enche a região e traz um raro, uma vez a cada 20 minutos.
{
 w=world();const p=hero({x:village.x-400,y:village.y});w.players.set('p',p);const g=w.group(K),foe=other(g)[0];for(let i=0;i<10;i++)w.slay(p,foe);assert.equal(g.stage,3);assert.match(p.natureNote.text,/cheia de vida/);for(let i=0;i<9;i++)w.slay(p,foe);assert(!w.messages.length);w.slay(p,foe);assert(w.messages.some(s=>/raro/.test(s)));Object.assign(p,{x:g.x,y:g.y});w.run(4000);const rare=g.own.filter(m=>m.rare&&m.h>0);assert(rare.length>=1);assert(rare[0].gold>0)
 w.messages.length=0;for(let i=0;i<40;i++)w.slay(p,foe);assert(!w.messages.length);t+=21*MIN;for(let i=0;i<40;i++)w.slay(p,foe);assert.equal(w.messages.length,1)
}
// Reinos: colapso sem vila não gera ataque.
{const g=[...w.wilds.groups.values()].find(g=>g.realm),p=hero({room:g.room,x:g.x,y:g.y});w.players.set('p',p);while(w.wilds.count(N.key(g),t)>=20)w.slay(p,prey(g)[0]);assert.equal(g.stage,0);assert(!w.wilds.raids.size);assert(!w.wilds.closed(p,t))}
// Servidor de verdade: feira fechada vale no reino salvo e reabre.
const dir=mkdtempSync(join(tmpdir(),'natureza-')),DB=join(dir,'t.sqlite'),PORT=3959,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(q=>q.id===d.id)
try{
 const v=village.zone.village,edit=fauna=>{const db=new DatabaseSync(DB),row=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get().data);row.fauna=fauna;db.prepare('UPDATE realm SET data=? WHERE id=1').run(JSON.stringify(row));db.prepare("UPDATE heroes SET data=json_set(data,'$.x',?,'$.y',?,'$.gx',?,'$.gy',?,'$.gold',900)").run(v.x,v.y+20,v.x,v.y+20);db.close()}
 await boot();const {token}=await post({token:null,create:{name:'Guardiã',job:0,race:0,skin:0,hair:0,color:0}});await down();const now=Date.now();edit({[K]:{n:12,at:now,sunk:true,raid:now,rare:0,shut:now+300000}});await boot()
 for(const f of ['nature.js','nature-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token});assert.equal(r.nature.key,K);assert.equal(r.nature.stage,0);assert(r.nature.shut>now);const gold=me(r).gold,item=rules.shop[0][0];r=await post({token,action:{op:'shop',item,qty:1}});assert.match(r.note,/sem estoque/);assert.equal(me(r).gold,gold)
 await down();edit({});await boot();r=await post({token,action:{op:'shop',item,qty:1}});assert(me(r).gold<900,r.note);assert.equal(r.nature.stage,2)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Mundo que reage: '+w.wilds.groups.size+' regiões, escassez, colapso, defesa da vila, raro protegido, gravação e reinício OK')
