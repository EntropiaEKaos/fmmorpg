// Campo: horta, estação, ajuda ao vizinho, cozinha, banquete, pesca, peixe da semana, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','grimoire','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','rifts','wild','evolution','captures','taming','nature','realmlife','masters','riddles','hunt','inner','destiny','geodes','bellara','ties','feud','folk','wardrobe','home','trove','agenda','field'])await import('./'+f+'.js')
const {field,mealStrike,mealGuard}=await import('./field.mjs'),{publicHero}=await import('./hero-view.mjs'),F=rules.farm,A=rules.angle,K=rules.kitchen
let t=3000*604800000+3*86400000
const make=(id,o={})=>({id,name:id.toUpperCase(),room:0,x:-300,y:100,level:40,job:0,race:0,hits:0,kills:0,gathers:0,crafts:0,hp:200,mp:50,gold:0,xp:0,mount:-1,owned:[],talents:[0,0,0],bag:Array(22).fill(0),stock:[0,0],pack:[],worn:Array(6).fill(null),discipline:[],practice:Array(9).fill(0),cd:Array(11).fill(0),cool:Array(6).fill(0),last:t,book:{},...o})
const NODE={id:'n',type:2,x:0,y:0,room:0,atlas:41}
const world=(heroes,data={},roll=()=>.5)=>{const news=[],players=new Map(heroes.map(p=>[p.id,p])),w=field({data,players,nodes:[NODE],messages:news,earn:(p,n)=>p.xp+=n,stop(p){p.gx=p.x;p.gy=p.y},save(){},persist(){},random:()=>roll()});heroes.forEach(w.prepare);return Object.assign(w,{news,data,players})}
const go=(w,p,op,o={})=>w.action(p,{op,...o},t)
// ---- Dados: chaves únicas, receitas possíveis, algum peixe em toda água, hora e estação.
assert.equal(new Set([...F.crops,...A.fish,...K.dishes].map(q=>q.key)).size,F.crops.length+A.fish.length+K.dishes.length);for(const q of K.dishes){for(const k of Object.keys(q.need))assert(k==='peixe'||F.get(k),q.key+' pede '+k);for(const k of Object.keys(q.gain))assert(K.effects[k])}for(const w of Object.keys(A.waters))for(let i=0;i<400;i++)assert(A.bites(w,t+i*3600000/7).length,'água vazia: '+w);for(let w=0;w<40;w++)assert(A.star(w).rank<3)
for(let c=0,n=0;c<K.dishes.length;c++){const q=[...K.dishes].sort((a,b)=>a.chef-b.chef)[c];assert(q.chef<=0||K.dishes.some(o=>o.chef<q.chef))}
// Vender a colheita rende pouco acima da semente: não é fábrica de ouro.
for(const q of F.crops){const gain=F.sell(q)*q.crop-q.price;assert(gain<=q.price&&gain*60000/q.ms<1,q.key+' rende demais')}
// ---- Horta.
{
 let v=.5;const p=make('a',{gold:100,house:1,room:5}),w=world([p],{},()=>v);p.room=0;assert.match(go(w,p,'farmPlant',{i:0,id:'trigo'}),/casa/);p.room=5;for(const [o,m] of [[{i:0,id:'zz'},/desconhecida/],[{i:0,id:'__proto__'},/desconhecida/],[{i:99,id:'trigo'},/desconhecido/],[{i:-1,id:'trigo'},/desconhecido/],[{i:.5,id:'trigo'},/desconhecido/]])assert.match(go(w,p,'farmPlant',o),m)
 assert.match(go(w,p,'farmPlant',{i:0,id:'trigo'}),/no chão/);assert.equal(p.gold,96);assert.match(go(w,p,'farmPlant',{i:0,id:'trigo'}),/já está/);assert.match(go(w,p,'farmPick'),/maduro/);const end=p.farm[0].end;assert.match(go(w,p,'farmWater'),/regado/);assert(p.farm[0].end<end);assert.match(go(w,p,'farmWater'),/Nada/);t+=F.get('trigo').ms;const right=rules.seasons.at(t)===2?1:0;assert.match(go(w,p,'farmPick'),/Colheita/);assert.equal(p.pantry.trigo,4+right);assert.match(go(w,p,'farmPick'),/maduro/)
 v=0;go(w,p,'farmPlant',{i:1,id:'trigo'});t+=F.get('trigo').ms;assert.match(go(w,p,'farmPick'),/gigante/);v=.5;p.level=1;assert.match(go(w,p,'farmPlant',{i:0,id:'sonho'}),/nível/);p.level=40;p.gold=1;assert.match(go(w,p,'farmPlant',{i:0,id:'trigo'}),/custa/)
 const q=make('q',{gold:50,room:3}),z=world([q]);go(z,q,'farmPlant',{i:0,id:'trigo'});go(z,q,'farmPlant',{i:1,id:'trigo'});assert.match(go(z,q,'farmPlant',{i:2,id:'trigo'}),/desconhecido/);assert.equal(q.farm.length,2)
}
// ---- Ajuda: uma vez por dia por casa, prêmio até o limite.
{
 const h=make('h',{house:1,publicHome:true,room:0,farm:[{k:'uva',at:t,end:t+1e7}]}),p=make('a',{room:5,visiting:'h'}),w=world([h,p]);const end=h.farm[0].end;assert.match(go(w,p,'farmHelp'),/regou/);assert(h.farm[0].end<end);assert.equal(p.gold,F.helpGold);assert.match(go(w,p,'farmHelp'),/já ajudou/);p.visiting='zz';assert.match(go(w,p,'farmHelp'),/Visite/);assert.match(go(w,p,'farmPick'),/horta/)
 p.farmHelp.who=['1','2','3','4','5'];p.visiting='h';const g=p.gold;go(w,p,'farmHelp');assert.equal(p.gold,g)
}
// ---- Cozinha: gasta o certo, começa pelos peixes comuns; efeito só fora do PvP.
{
 const p=make('a',{pantry:{trigo:4,p_lambari:1,p_dourado:3}}),w=world([p]);assert.match(go(w,p,'cook',{id:'cha',n:1}),/pratos a mais/);assert.match(go(w,p,'cook',{id:'pao',n:0}),/inválida/);assert.match(go(w,p,'cook',{id:'pao',n:3}),/Faltam/);assert.match(go(w,p,'cook',{id:'pao',n:2}),/despensa/);assert.equal(p.pantry.trigo,undefined);assert.match(go(w,p,'cook',{id:'grelhado',n:1}),/Peixe/);assert.equal(p.pantry.p_lambari,undefined);assert.equal(p.pantry.p_dourado,2);assert.equal(p.chef,3);assert.deepEqual(p.dishes,['pao','grelhado'])
 assert.match(go(w,p,'eat',{id:'curry'}),/não tem/);assert.match(go(w,p,'eat',{id:'grelhado'}),/dano/);assert.equal(mealStrike(p,1000,t),1040);p.x=400;p.y=0;assert.equal(mealStrike(p,1000,t),1000);assert.match(go(w,p,'eat',{id:'pao'}),/Agora/);p.x=-300;p.y=100;go(w,p,'eat',{id:'pao'});assert.equal(mealStrike(p,1000,t),1000);const xp=p.xp;w.killed(p,{tier:1,xp:100},t);assert.equal(p.xp,xp+6);t+=21*60000;w.step(p,t);assert.equal(p.fed,undefined)
 const a=make('b',{larder:{colheita:1},x:0}),near=make('n',{x:90}),far=make('f',{x:-300,y:900}),duel=make('d',{x:50,match:'m'}),z=world([a,near,far,duel]);for(const q of [a,near,far,duel])q.last=t;assert.match(go(z,a,'eat',{id:'colheita'}),/2 heróis/);assert(near.fed&&!far.fed&&!duel.fed);assert.equal(mealGuard(near,1000,t),950);assert.equal(a.larder.colheita,undefined)
}
// ---- Venda.
{const p=make('a',{room:3,pantry:{trigo:5,p_dourado:1}}),w=world([p]);for(const n of [0,-1,1.5,6,null])assert.match(go(w,p,'fieldSell',{id:'trigo',n}),/não tem/);go(w,p,'fieldSell',{id:'trigo',n:5});assert.equal(p.gold,5*F.sell(F.get('trigo')));go(w,p,'fieldSell',{id:'p_dourado',n:1});assert.equal(p.gold,5*F.sell(F.get('trigo'))+55);p.room=0;assert.match(go(w,p,'fieldSell',{id:'trigo',n:1}),/cidades/)}
// ---- Pesca: cedo, tarde, na hora, andar solta, recorde e semana.
{
 const p=make('a',{x:20,y:0}),b=make('b',{x:0,y:20}),w=world([p,b],{},Math.random);w.tick(t+=6000);const bite=q=>w.lines.get(q).at;assert.match(go(w,p,'rodPull'),/primeiro/);assert.match(go(w,p,'rodCast'),/água/);assert(publicHero(p).rod);assert.match(go(w,p,'rodPull'),/cedo/i);assert.match(go(w,p,'rodCast'),/Recolhendo/);t+=A.gap+1;go(w,p,'rodCast');t=bite(p)+10;w.step(p,t);assert.equal(p.rod.b,1);assert.match(go(w,p,'rodPull'),/≈/);assert.equal(Object.values(p.pantry).reduce((x,y)=>x+y),1);t+=A.gap+1;go(w,p,'rodCast');t=bite(p)+A.window+400;w.step(p,t);assert.equal(p.rod,undefined);t+=A.gap+1;go(w,p,'rodCast');p.x+=9;w.step(p,t);assert.equal(p.rod,undefined);p.x=900;assert.match(go(w,p,'rodCast'),/perto/)
 const seen=new Set();b.x=0;b.y=20;for(let i=0;i<4000;i++){t+=1000;const e=go(w,b,'rodCast');assert.match(e,/água/);t=bite(b)+500;go(w,b,'rodPull')}for(const [k,n] of Object.entries(b.angler)){const q=A.get(k);assert(n>=q.min&&n<=q.max);seen.add(k)}assert(seen.size>=3);for(const [k,q] of Object.entries(w.world.best))assert(q.cm>=(b.angler[k]||0))
 w.world.board={a:{name:'A',cm:30},b:{name:'B',cm:20}};t+=7*86400000;w.tick(t);const g=p.gold;w.prepare(p);assert.equal(p.gold,g+A.prize[0]);w.prepare(p);assert.equal(p.gold,g+A.prize[0]);w.prepare(b);assert.deepEqual(w.world.board,{})
}
for(const bad of [null,5,[],{best:{zz:{name:'x',cm:3},p_truta:5},board:'x',due:{a:-1}}]){const p=make('a',{farm:[{k:'zz'},{k:'trigo',at:1,end:'x'},5],pantry:{trigo:-4,zz:9},larder:'x',angler:{p_truta:9e9,zz:1},chef:-1,dishes:'x',fed:{k:'pao',until:9e15},rod:{}}),w=world([p],{angling:bad});assert.deepEqual(p.farm,[null,null,null]);assert.deepEqual(p.pantry,{});assert.deepEqual(p.larder,{});assert.deepEqual(p.angler,{p_truta:46});assert.equal(p.fed,undefined);assert.equal(p.rod,undefined);w.tick(t+=6000);w.view(p);w.look(p)}
{const v=publicHero(make('a',{farm:[],pantry:{},larder:{},fed:{},angler:{}}));for(const k of ['farm','pantry','larder','fed','angler','chef'])assert.equal(v[k],undefined,k+' é privado')}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'campo-')),DB=join(dir,'t.sqlite'),PORT=3978,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
try{
 await boot();const a=await post({token:null,create:{name:'Ana',job:0,race:0,skin:0,hair:0,color:0}});for(const f of ['field.js','field-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);await down();const db=new DatabaseSync(DB);db.prepare("UPDATE heroes SET data=json_set(data,'$.gold',100,'$.house',1,'$.room',5,'$.x',0,'$.y',60,'$.guard',9e15) WHERE json_extract(data,'$.id')=?").run(a.id);db.close();await boot()
 let r=await post({token:a.token,action:{op:'farmPlant',i:0,id:'trigo'}});assert.match(r.note,/no chão/);assert.equal(r.estate.farm[0].k,'trigo');await down();await boot();r=await post({token:a.token});assert.equal(me(r).farm[0].k,'trigo');assert.equal(me(r).gold,96);assert(r.angle.key)
 await down();{const db=new DatabaseSync(DB);db.prepare("UPDATE heroes SET data=json_set(data,'$.room',0,'$.x',190,'$.y',82,'$.gx',190,'$.gy',82) WHERE json_extract(data,'$.id')=?").run(a.id);db.close()}await boot();r=await post({token:a.token,action:{op:'rodCast'}});assert.match(r.note,/água/);for(let i=0;i<160&&!me(r).rod?.b;i++){await wait(50);r=await post({token:a.token})}assert.equal(me(r).rod?.b,1);r=await post({token:a.token,action:{op:'rodPull'}});assert.match(r.note,/≈/)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Campo: '+F.crops.length+' plantas, '+A.fish.length+' peixes, '+K.dishes.length+' pratos, ajuda, banquete, pesca pela rede, peixe da semana e reinício conferidos.')
