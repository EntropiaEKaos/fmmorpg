// Força interior e espírito guardião: medidor, centelha, doze explosões, seis espíritos, crescimento, dados salvos e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','rifts','realmlife','riddles','inner'])await import('./'+f+'.js')
const {inner,innerStrike,innerGuard}=await import('./inner.mjs'),{publicHero}=await import('./hero-view.mjs'),I=rules.inner,G=rules.spirits
// ---- Dados.
assert.equal(I.bursts.length,rules.classes.length);assert.equal(new Set(I.bursts.map(q=>q.name)).size,15);for(const q of I.bursts){assert(q.power&&q.radius&&q.text,q.name);assert(['eu','alvo'].includes(q.at));if(q.guard||q.boost)assert(q.ms);if(q.waves)assert(q.every)}
assert.equal(G.list.length,6);assert.equal(new Set(G.list.map(q=>q.key)).size,6);for(const q of G.list)assert(!/undefined|NaN/.test(q.text(G.force({},q))),q.name)
// Nenhuma classe explode muito mais forte que as outras: dano somado das ondas, contando o que mais ela dá.
{const worth=q=>q.power*(q.waves||1)+(q.heal||0)*(q.group?7:4)+(q.guard||0)*(q.group?6:3)+(q.boost||0)*(q.group?9:5)+(q.mana||0)*2+(q.rootMs||0)/20,list=I.bursts.map(worth);assert(Math.max(...list)/Math.min(...list)<2,'explosões desiguais: '+list.map(Math.round))}
let t=1e9,hits=[];const make=(id,o={})=>({id,name:id,room:0,x:-400,y:1000,level:30,job:0,race:0,hits:0,kills:0,hp:100,mp:10,gold:0,xp:0,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],discipline:[],practice:Array(9).fill(0),...o})
const world=(...heroes)=>{hits=[];const saved=[],prey={id:'m',tier:1,h:900,max:900,x:-350,y:1000},w=inner({players:new Map(heroes.map(p=>[p.id,p])),save:p=>saved.push(p.id),act:(p,k,s)=>{if(!prey.h)return 'Sem alvo ao alcance';hits.push({t,k,s})}});w.target((p,id)=>prey.h&&(!id||id===prey.id)?prey:null);return {...w,saved,prey,run(p,ms){for(const end=t+ms;t<end;){t+=50;w.step(p,t)}}}}
const go=(w,p,op,id)=>w.action(p,{op,id},t)
// ---- Medidor: enche com golpe e com dano, para em PvP, esvazia na calma.
{
 const p=make('a'),w=world(p);w.prepare(p);assert.match(go(w,p,'innerUse'),/enchem/);w.gain(p,1,t);assert.equal(I.now(p),7);w.gain(p,99,t);assert.equal(I.now(p),29);w.gain(p,0,t);assert.equal(I.now(p),29);for(let i=0;i<30;i++)w.gain(p,9,t);assert.equal(I.now(p),300)
 p.inner=50;p.flash=t+60;w.run(p,200);assert.equal(I.now(p),55);w.run(p,I.rest-500);assert.equal(I.now(p),55);w.run(p,5000);assert(I.now(p)<50&&I.now(p)>25)
 const low=make('b',{level:5}),pv=make('c',{x:400,y:0,inner:300});w.gain(low,3,t);assert.equal(I.now(low),0);assert.match(go(w,low,'innerUse'),/nível 6/);w.gain(pv,3,t);assert.match(go(w,pv,'innerUse'),/PvP/);assert.equal(pv.inner,300)
}
// Dano recebido precisa gerar a primeira centelha e ondas não atravessam camadas.
{const p=make('a',{inner:0}),w=world(p);w.prepare(p);p.flash=t+1000;w.run(p,1100);assert.equal(I.now(p),5);const q=make('b',{job:10,inner:300}),v=world(q);go(v,q,'innerUse');q.aloft={k:'pano',room:0};v.run(q,5000);assert.equal(hits.length,1)}
// Centelha: um golpe só, e vence sozinha.
{const p=make('a',{inner:150}),w=world(p);assert.match(go(w,p,'innerUse'),/\+90%/);assert.equal(I.now(p),50);assert.equal(innerStrike(p,100,t),190);assert.equal(innerStrike(p,100,t),100);p.inner=100;go(w,p,'innerUse');p.inner=100;assert.match(go(w,p,'innerUse'),/já está/);assert.equal(p.inner,100);assert.equal(innerStrike(p,100,t+6001),100);assert.equal(innerStrike({...p,x:400,y:0},100,t),100)}
// ---- Doze explosões.
for(const [job,q] of I.bursts.entries()){
 const p=make('a',{job,inner:300,squad:'x'}),mate=make('b',{squad:'x',x:-420}),other=make('c'),w=world(p,mate,other),hp=p.hp,mp=p.mp;assert.equal(go(w,p,'innerUse'),q.name+'!');assert.equal(p.inner,0);assert.equal(hits.length,1);assert.equal(hits[0].k,13);assert(hits[0].s.grimoire&&!hits[0].s.rootPvpMs);assert.equal(hits[0].s.damage,Math.round(rules.stats(p).atk*q.power/100))
 if(q.heal)assert(p.hp>hp);assert.equal(mate.hp>100,!!(q.group&&q.heal));assert.equal(other.hp,100);if(q.mana)assert(p.mp>mp);if(q.guard){assert.equal(innerGuard(p,100,t),100-q.guard);assert.equal(innerGuard(mate,100,t),100-q.guard);assert.equal(innerGuard(other,100,t),100);assert.equal(innerGuard(p,100,t+q.ms+1),100)}if(q.boost)assert.equal(innerStrike(mate,100,t),q.group?100+q.boost:100)
 w.prey.x+=30;w.run(p,6000);assert.equal(hits.length,q.waves||1,q.name);if(q.chase)assert.equal(hits.at(-1).s.x,w.prey.x);if(q.waves&&q.at==='alvo'&&!q.chase)assert.equal(hits.at(-1).s.x,hits[0].s.x);assert(w.saved.includes('a'))
}
{const p=make('a',{job:1,inner:300}),w=world(p);w.prey.h=0;assert.match(go(w,p,'innerUse'),/alvo/);assert.equal(p.inner,300,'gastou sem alvo');const q=make('d',{job:10,inner:300}),v=world(q);go(v,q,'innerUse');q.room=3;v.run(q,5000);assert.equal(hits.length,1,'onda atravessou de sala')}
// Quem voa e quem está no chão não se curam nem se protegem.
{const p=make('a',{job:4,inner:300,squad:'x'}),mate=make('b',{squad:'x',aloft:{k:'pano',room:0}}),w=world(p,mate);go(w,p,'innerUse');assert(p.hp>100);assert.equal(mate.hp,100,'curou em outra camada')}
// ---- Espíritos.
{
 const p=make('a',{level:9,job:1}),w=world(p);assert.match(go(w,p,'spiritPick','brasa'),/nível 10/);p.level=10;assert.match(go(w,p,'spiritUse'),/Escolha/);assert.match(go(w,p,'spiritPick','constructor'),/desconhecido/);assert.match(go(w,p,'spiritPick','faisca'),/grau 3/);p.riftBest=3;assert.match(go(w,p,'spiritPick','faisca'),/Faísca agora voa/);assert.deepEqual(p.lume,{k:'faisca',s:0})
 p.riddles=[rules.riddles.list[0].key];p.tower={best:5};for(const q of G.list){assert(G.open(p,q),q.name);p.spiritAt=0;go(w,p,'spiritPick',q.key);hits=[];const hp=p.hp=50;p.root=t+9999;p.inner=0;assert(go(w,p,'spiritUse').includes(q.skill));assert.equal(hits.length,q.power?1:0);if(q.heal)assert(p.hp>hp);if(q.guard)assert.equal(innerGuard(p,100,t),100-q.guard);if(q.free){assert.equal(p.root,0);assert.equal(p.inner,q.spark)}assert.match(go(w,p,'spiritUse'),/descansa por mais 30/);assert.match(go(w,p,'spiritPick','brasa'),/recarga/);t+=G.cooldown}
 // Cresce com vitórias, só o que está em uso, e a habilidade acompanha.
 go(w,p,'spiritPick','orvalho');const before=G.force(p,G.get('orvalho'));for(let i=0;i<120;i++)w.killed(p,{});assert.equal(G.stage(p,'orvalho'),1);assert.equal(p.lume.s,1);assert.match(p.spiritNote.text,/Desperto/);assert.equal(G.force(p,G.get('orvalho')),before+4);assert.equal(G.xp(p,'brasa'),0);for(let i=0;i<99;i++)w.killed(p,{colossus:true});assert.equal(G.stage(p,'orvalho'),3);assert.equal(G.xp(p,'orvalho'),1400)
 const seen=publicHero(p);assert(seen.lume);for(const k of ['spirit','inner','spiritAt','spiritNote'])assert.equal(seen[k],undefined,k+' é privado')
}
{for(const bad of [null,7,[],{use:'zz',xp:5},{use:'brasa',xp:{brasa:'x',faisca:-3,orvalho:9.7,lixo:4}}]){const p=make('a',{spirit:bad,inner:'q',spiritAt:'z'}),w=world(p);w.prepare(p);assert.equal(p.inner,0);assert.equal(p.spiritAt,undefined);if(p.spirit)assert.deepEqual(p.spirit.xp,bad.xp===5?{}:{orvalho:9})}}
// ---- Tela.
{const ui=readFileSync(new URL('inner-ui.js',import.meta.url),'utf8');for(const q of G.list)assert(ui.includes("'"+q.key+"'")||q.key==='orvalho',q.key)}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'forca-')),DB=join(dir,'t.sqlite'),PORT=3969,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
const edit=o=>{const d=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))d.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);d.close()}
try{
 await boot();const {token}=await post({token:null,create:{name:'Centelha',job:0,race:0,skin:0,hair:0,color:0}});await down();edit({x:90,y:36,gx:90,gy:36,level:12,hp:900,guard:9e15,inner:95});await boot();for(const f of ['inner.js','inner-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token});assert.equal(me(r).inner,95);r=await post({token,k:0});await wait(80);r=await post({token});assert(me(r).inner>95,'golpe não encheu: '+me(r).inner);r=await post({token,action:{op:'innerUse'}});assert.match(r.note,/Centelha/);r=await post({token,action:{op:'spiritPick',id:'musgo'}});assert.match(r.note,/Musgo/);assert.deepEqual(me(r).lume,{k:'musgo',s:0});r=await post({token,action:{op:'spiritUse'}});assert.match(r.note,/Abraço/)
 await down();edit({inner:300});await boot();r=await post({token});const foes=r.mobs.filter(m=>m.h>0&&Math.hypot(m.x-me(r).x,m.y-me(r).y)<110);assert.equal(me(r).lume.k,'musgo');assert(me(r).spiritAt>0);r=await post({token,action:{op:'innerUse'}});assert.match(r.note,/Muralha Viva/);assert.equal(me(r).inner,0);await wait(80);const after=(await post({token})).mobs;assert(foes.length&&foes.some(m=>(after.find(a=>a.id===m.id)?.h??0)<m.h),'explosão não feriu')
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Força interior e espíritos: medidor, 12 explosões, 6 espíritos, crescimento, privacidade e reinício OK')
