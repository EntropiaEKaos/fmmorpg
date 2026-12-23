// Povos: casas, entregas, placar por tamanho, virada, prova por função, duelo, loja sem cópia nem perda, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','evolution','captures','taming','realmlife','riddles','ties','feud','geodes','bellara','folk','destiny','wardrobe'])await import('./'+f+'.js')
const {folk,gradeStrike}=await import('./folk.mjs'),{stands}=await import('./stands.mjs'),{publicHero}=await import('./hero-view.mjs'),F=rules.folk,G=rules.grades,S=rules.stands,WEEK=7*86400000
assert.equal(rules.classes.length,12);assert.equal(G.masters.length,12);for(let job=0;job<12;job++){assert(G.role({job}).need.length===3);assert(/^#/.test(G.hue(job)))}for(const q of F.shop.filter(q=>q.tint))assert(rules.wardrobe.tints.some(v=>v.k===q.id))
let t=3000*WEEK+3*86400000;const make=(id,o={})=>({id,name:id.toUpperCase(),room:0,x:-300,y:100,level:20,job:0,race:0,hits:0,kills:0,hp:200,mp:50,gold:0,xp:0,mount:-1,owned:[],talents:[0,0,0],bag:Array(22).fill(0),stock:[0,0],pack:[],worn:[null,null,null,null,null,null],discipline:[],practice:Array(9).fill(0),cd:Array(11).fill(0),cool:Array(6).fill(0),last:t,...o})
function world(heroes,data={}){const mobs=[],news=[],players=new Map(heroes.map(p=>[p.id,p])),w=folk({data,players,mobs,messages:news,earn:(p,n)=>p.xp+=n,stop(p){p.gx=p.x;p.gy=p.y},save(){},persist(){},down(p){p.hp=0;p.out=true}});heroes.forEach(w.prepare);return Object.assign(w,{mobs,news,data,players,run(ms,each){for(const end=t+ms;t<end;){t+=100;for(const p of players.values())p.last=t;each?.();w.tick(t)}}})}
const go=(w,p,op,o={})=>w.action(p,{op,...o},t),foe=(o={})=>({tier:2,h:0,x:p0.x,y:p0.y,...o});let p0={x:-300,y:100}
// ---- Casas.
{
 const a=make('a',{level:5}),b=make('b'),c=make('c'),w=world([a,b,c]);w.run(200);assert.match(go(w,a,'folkJoin',{id:'luar'}),/nível 8/);a.level=20;assert.match(go(w,a,'folkJoin',{id:'constructor'}),/desconhecida/);assert.match(go(w,a,'folkGive',{good:'erva',n:1}),/Escolha/);go(w,a,'folkJoin',{id:'luar'});assert.equal(a.kin,'luar');assert.match(go(w,a,'folkJoin',{id:'tempera'}),/30 dias/);go(w,b,'folkJoin',{id:'tempera'});go(w,c,'folkJoin',{id:'tempera'})
 w.killed(a,foe(),t);w.killed(a,foe({elite:true}),t);w.killed(a,foe({colossus:true}),t);assert.equal(w.view(a).mine,20);assert.match(go(w,a,'folkGive',{good:'erva',n:5}),/cidades/);a.room=3;a.bag[1]=300;assert.match(go(w,a,'folkGive',{good:'ouro',n:5}),/não recebe/);assert.match(go(w,a,'folkGive',{good:'erva',n:-5}),/inválida/);assert.match(go(w,a,'folkGive',{good:'erva',n:150}),/150 pontos/);assert.equal(a.bag[1],150);go(w,a,'folkGive',{good:'erva',n:150});assert.equal(a.bag[1],100,'passou do teto do dia');assert.match(go(w,a,'folkGive',{good:'erva',n:1}),/bastam/);assert.equal(w.view(a).mine,220);a.room=0
 for(const p of [b,c])for(let i=0;i<120;i++)w.killed(p,foe(),t);assert.equal(F.score({sum:900,n:9}),300);assert(F.score({sum:600,n:4})>F.score({sum:900,n:16}))
 t+=WEEK;w.run(31000);assert.equal(w.world.winner,'tempera');for(const p of [a,b])w.prepare(p),w.prepare(p);assert.equal(b.folkSeals,F.won);assert.equal(a.folkSeals,F.lost);b.gold=0;w.killed(b,foe({gold:100}),t);assert.equal(b.gold,5);assert.match(go(w,b,'folkBuy',{id:'lunar'}),/não troca/);assert.match(go(w,b,'folkBuy',{id:'cobre'}),/Custa/);b.folkSeals=15;assert.match(go(w,b,'folkBuy',{id:'cobre'}),/Cobre/);assert(rules.wardrobe.open(b,rules.wardrobe.tints.findIndex(q=>q.k==='cobre')))
 // Trocar de casa leva os pontos embora, não os transfere.
 t+=F.rest;w.killed(a,foe(),t);go(w,a,'folkJoin',{id:'tempera'});assert.equal(w.view(a).mine,0);assert.equal(w.world.points.luar.a,undefined)
}
// ---- Tarefas de cada função.
{
 const kinds={escudo:0,magia:1,mira:2,sombra:3,cura:4},w0=job=>{const p=make('a',{job}),w=world([p]);return [p,w]}
 {const [p,w]=w0(kinds.escudo);p.hp=9999;w.killed(p,foe(),t);assert.equal(p.gradeTask.role,0);p.hp=10;w.killed(p,foe(),t);assert.equal(p.gradeTask.role,1)}
 {const [p,w]=w0(kinds.magia);for(let i=0;i<6;i++)w.killed(p,foe(),t);assert.equal(p.gradeTask.role,2);t+=9000;w.killed(p,foe(),t);t+=9000;w.killed(p,foe(),t);assert.equal(p.gradeTask.role,2)}
 {const [p,w]=w0(kinds.mira);w.killed(p,foe(),t);assert.equal(p.gradeTask.role,0);w.killed(p,foe({x:-200}),t);assert.equal(p.gradeTask.role,1)}
 {const [p,w]=w0(kinds.sombra);p.flash=t-1000;w.killed(p,foe(),t);assert.equal(p.gradeTask.role,0);p.flash=t-7000;w.killed(p,foe(),t);assert.equal(p.gradeTask.role,1)}
 {const [p,w]=w0(kinds.cura);w.healed(p,t);assert.equal(p.gradeTask,undefined);p.flash=t-1000;w.healed(p,t);assert.equal(p.gradeTask.role,1)}
}
// ---- Duelo: vitória, derrota, tempo, desconexão.
{
 const p=make('a',{gradeTask:{role:99,elite:99}}),w=world([p]);p.gradeTask.role=2;assert.match(go(w,p,'duelCall'),/tarefas/);p.gradeTask.role=99;p.room=2000001;assert.match(go(w,p,'duelCall'),/seguro/);p.room=0;assert.match(go(w,p,'duelCall'),/Brás/);assert.equal(p.room,14);assert.equal(w.mobs.length,1);for(let i=0;i<120&&p.match;i++)w.run(1000);assert(p.match===null,'parado, deveria perder');assert.equal(p.x,-300);assert.equal(p.grade,undefined);assert.equal(w.mobs.length,0);assert.match(go(w,p,'duelCall'),/espera/);t=p.duelAt+1
 go(w,p,'duelCall');w.run(1000);w.mobs[0].h=0;w.run(200);assert.equal(p.grade,1);assert.equal(p.gradeTask,undefined);assert.equal(p.geo[3],3);assert.equal(gradeStrike(p,1000),1020);p.x=400;p.y=0;assert.equal(gradeStrike(p,1000),1000);p.x=-300;assert(publicHero(p).grade===1);assert.match(go(w,p,'duelCall'),/tarefas/);assert.match(go(w,p,'cloak'),/guardado/);assert(p.cloakOff)
 p.level=40;p.gradeTask={role:99,elite:99};go(w,p,'duelCall');p.hp=1e9;w.run(G.duel.ms+500,()=>{p.hp=1e9});assert.equal(p.match,null);assert.equal(p.grade,1);t=p.duelAt+1;p.last=t;go(w,p,'duelCall');w.players.delete('a');w.run(500);assert.equal(w.mobs.length,0);assert.equal(w.duels.size,0)
}
// ---- Loja: nada se perde, nada se copia.
{
 const piece=(id,o={})=>({id,slot:1,rank:2,set:0,kind:0,plus:4,affix:0,roll:1,sockets:[],...o}),a=make('a',{room:3,x:0,y:0,pack:[piece('p1'),piece('p2')],worn:[null,'p2',null,null,null,null],geo:[5,0,0,0,0,0,0,0]}),b=make('b',{room:3,x:30,y:0,gold:1000}),far=make('f',{room:3,x:200,y:100,gold:1000}),players=new Map([['a',a],['b',b],['f',far]]),w=stands({players,stop(p){p.gx=p.x},persist(){w.saved=(w.saved||0)+1}});[a,b,far].forEach(w.prepare);a.bag[3]=10;const act=(p,o,muted)=>w.action(p,o,t,muted),open=items=>act(a,{op:'standOpen',title:'<b>Boa</b> loja',items}),G1={kind:'piece',ref:'p1',price:300},G2={kind:'good',ref:'lingote',n:6,price:20},G3={kind:'geo',ref:0,n:5,price:10}
 a.room=0;assert.match(open([G1]),/cidades/);a.room=3;for(const [q,m] of [[[],/1 a 8/],[[{...G1,ref:'p2'}],/não tem/],[[{...G1,price:0}],/preços/],[[{...G1,price:1.5}],/preços/],[[{...G2,n:11}],/não tem/],[[{...G2,ref:'ouro'}],/não se vende/],[[{...G2,ref:'__proto__'}],/não se vende/],[[{...G3,ref:9}],/não se vende/],[[G2,G2],/repita/],[[null],/preços/]])assert.match(open(q),m);assert.match(act(a,{op:'standOpen',title:'x',items:[G1]},true),/suspenso/)
 assert.match(open([G1,G2,G3]),/aberta/);assert.equal(a.stand.t,'b Boa /b  loja'.trim());assert.equal(a.pack.length,2,'tirou da bolsa cedo demais');const shop=w.view(b)[0];assert.equal(shop.items.length,3);assert.equal(shop.items[0].piece.id,'p1');assert.equal(w.view(far).length,0)
 const [i1,i2,i3]=shop.items.map(q=>q.id),buy=(p,item,n)=>act(p,{op:'standBuy',id:'a',item,n});assert.match(buy(far,i1),/perto/);assert.match(buy(a,i1),/fechou/);assert.match(buy(b,i2,7),/inválida/);assert.match(buy(b,i2,-1),/inválida/);assert.match(buy(b,i2,4),/Comprado/);assert.equal(b.bag[3],4);assert.equal(a.bag[3],6);assert.equal(b.gold,920);assert.equal(a.gold,80);assert.match(buy(b,i1),/Comprado/);assert.equal(b.pack[0].id,'p1');assert.equal(a.pack.length,1);assert.match(buy(b,i1),/já saiu/);assert.equal(b.pack.length,1)
 // O dono gastou o material por outro caminho: a venda não inventa nada.
 a.bag[3]=1;assert.match(buy(b,i2,2),/já saiu/);assert.equal(a.bag[3],1);b.gold=5;assert.match(buy(b,i3,1),/Custa/);b.gold=1000;assert.match(buy(b,i3,5),/Comprado/);assert.equal(b.geo[0],5);assert.equal(a.geo[0],0);assert.equal(a.stand,undefined);assert.match(a.standNote.text,/vendido/)
 a.bag[3]=5;open([{...G2,n:5}]);b.pack=Array.from({length:36},(_,i)=>piece('x'+i));a.x=20;w.step(a);assert.equal(a.stand,undefined);a.pack.push(piece('p9'));open([{...G1,ref:'p9'}]);assert.match(buy(b,w.view(b)[0].items[0].id),/cheia/);players.delete('a');w.tick(t);assert.equal(w.open.size,0)
}
for(const bad of [null,5,[],{points:{luar:{a:{n:'x'}}},winner:'zz',due:{a:-1}}]){const p=make('a',{folk:{side:'__proto__'},grade:99,gradeTask:'x',folkSeals:-3,folkGot:['pacote'],kin:'x'}),w=world([p],{folk:bad});assert.equal(p.folk,undefined);assert.equal(p.kin,undefined);assert.equal(p.grade,3);assert.equal(p.folkSeals,0);assert.deepEqual(p.folkGot,[]);w.killed(p,foe(),t);w.run(31000);w.view(p)}
{const v=publicHero(make('a',{folk:{},folkSeals:3,gradeTask:{},duelAt:5}));for(const k of ['folk','folkSeals','gradeTask','duelAt'])assert.equal(v[k],undefined,k+' é privado')}
// ---- Servidor de verdade: venda entre duas pessoas sobrevive ao reinício.
const dir=mkdtempSync(join(tmpdir(),'povos-')),DB=join(dir,'t.sqlite'),PORT=3976,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
try{
 await boot();const [a,b]=await Promise.all(['Ana','Beto'].map(name=>post({token:null,create:{name,job:0,race:0,skin:0,hair:0,color:0}})));for(const f of ['folk.js','folk-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);await down();const db=new DatabaseSync(DB);for(const q of [a,b])db.prepare("UPDATE heroes SET data=json_set(data,'$.room',3,'$.x',-60,'$.y',60,'$.gx',-60,'$.gy',60,'$.gold',500,'$.guard',9e15,'$.level',20,'$.geo',json('[9,0,0,0,0,0,0,0]')) WHERE json_extract(data,'$.id')=?").run(q.id);db.close();await boot()
 let r=await post({token:a.token,action:{op:'folkJoin',id:'luar'}});assert.equal(me(r).kin,'luar');r=await post({token:a.token,action:{op:'standOpen',title:'Pedras',items:[{kind:'geo',ref:0,n:9,price:25}]}});assert.match(r.note,/aberta/);r=await post({token:b.token});assert.equal(r.stands[0].t,'Pedras');assert.equal(r.players.find(q=>q.id===a.id).stand.t,'Pedras');r=await post({token:b.token,action:{op:'standBuy',id:a.id,item:r.stands[0].items[0].id,n:4}});assert.match(r.note,/Comprado/);assert.equal(me(r).gold,400)
 r=await post({token:a.token,x:-20,y:60});await wait(150);r=await post({token:a.token});assert.equal(me(r).stand,undefined,'andou e a loja ficou');await down();await boot();r=await post({token:a.token});assert.equal(me(r).gold,600);assert.equal(me(r).geo[0],5);assert.equal(me(r).kin,'luar');r=await post({token:b.token});assert.equal(me(r).geo[0],13)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Povos: casas, entregas, virada, 5 funções, duelo, loja, dados estranhos e reinício OK')
