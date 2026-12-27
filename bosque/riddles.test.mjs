// Mistérios: semente própria, lugares firmes, seis soluções, nada vaza para o navegador, dados estranhos e servidor de verdade.
// O teste usa sementes de mentira. Ele não diz nada sobre a resposta de um reino de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','realmlife','riddles'])await import('./'+f+'.js')
const {riddles}=await import('./riddles.mjs'),R=rules.riddles;let id=0
const make=(o={})=>({id:'h'+ ++id,name:'H'+id,room:0,x:0,y:0,gold:0,xp:0,bag:Array(22).fill(5),stock:Array(9).fill(5),mount:-1,at:0,...o}),setup=(seed,...list)=>{const data={riddles:{seed}},news=[],players=new Map(list.map(p=>[p.id,p]));return {data,news,players,r:riddles({data,players,messages:news,earn:(p,n)=>p.xp+=n,save(){},persist(){}})}}
const night=()=>{let t=3e12;while(Math.sin(t/90000)>-.5)t+=1000;return t},go=(p,o)=>Object.assign(p,{x:o.x,y:o.y})
for(let seed=1;seed<=60;seed++){
 const {r}=setup(seed*7919),{things,word,trail}=r.secret;assert.equal(things.length,6+1+4+1+1+3+3);assert.equal(new Set(things.map(o=>o.id)).size,things.length);assert.equal(new Set(word).size,4);for(const o of things){assert(rules.inSouth(o.x,o.y)&&!rules.peakAt(o.x,o.y),o.id);for(const z of rules.lands)if(z.village)assert(Math.hypot(z.village.x-o.x,z.village.y-o.y)>200)}assert(trail.length>=6);for(const [x,y] of trail)assert(!rules.peakAt(x,y))
}
// Nenhum enigma pede para ficar parado ao alcance de um colosso.
{const {populate}=await import('./atlas.mjs'),mobs=[];populate(mobs,[]);const giants=mobs.filter(m=>m.colossus);for(let k=1;k<=40;k++){const {things}=setup(k*331).r.secret;for(const o of things)for(const g of giants)assert(Math.hypot(g.x-o.x,g.y-o.y)>195,o.id+' ao alcance de colosso, semente '+k*331)}}
{const a=setup(5).r.secret,b=setup(5).r.secret,c=setup(6).r.secret;assert.deepEqual(a.things,b.things);assert.notDeepEqual(a.things,c.things);const seeds=new Set(Array.from({length:12},()=>{const w=setup(0);return w.data.riddles.seed}));assert(seeds.size===12&&[...seeds].every(n=>n>0))}
// Coro: ordem certa resolve, errada cala.
{
 const p=make(),{r,news}=setup(77,p),st=r.secret.things.filter(o=>o.art==='pedra').sort((a,b)=>a.n-b.n);for(const i of [0,1,3]){go(p,st[i]);r.touch(p,st[i].id,1)}assert.deepEqual(R.done(p),[]);for(const o of st){go(p,o);assert.match(r.touch(p,o.id,1),/pedra/)}assert.deepEqual(R.done(p),['pedras']);assert.equal(p.gold,R.gold);for(const o of st){go(p,o);r.touch(p,o.id,1)}assert.equal(p.gold,R.gold,'pagou duas vezes');assert.match(news[0],/primeira pessoa/);assert(!/Coro/.test(news[0]));p.x+=500;assert.match(r.touch(p,st[0].id,1),/nada/)
}
// Poço: só a palavra certa, só perto, com ou sem acento e espaço.
{
 const p=make(),{r}=setup(78,p),w=r.secret.word.join('');go(p,r.secret.well);p.x+=300;r.heard(p,w,1);assert.deepEqual(R.done(p),[]);p.x-=300;r.heard(p,'socorro',1);r.heard(p,w+'x',1);assert.deepEqual(R.done(p),[]);r.heard(p,w.toUpperCase().split('').join(' ')+'!',1);assert.deepEqual(R.done(p),['palavra'])
}
// Relógio: de noite, parado, a pé e sem lutar.
{
 const p=make(),{r}=setup(79,p),run=(t,ms,f)=>{for(let k=0;k<ms;k+=250){f?.(k);r.tick(t+k)}};go(p,r.secret.dial);const n=night();run(n-300000*0-Math.PI*90000,30000);assert.deepEqual(R.done(p),[],'resolveu de dia');run(n,30000,k=>{p.x=r.secret.dial.x+k%7});assert.deepEqual(R.done(p),[]);go(p,r.secret.dial);run(n+40000,19000);assert.deepEqual(R.done(p),[]);run(n+59250,3000);assert.deepEqual(R.done(p),['sombra'])
}
// Sair do alcance interrompe a espera, mesmo que o herói volte ao mesmo ponto.
{
 const p=make(),{r}=setup(79,p),run=(t,ms)=>{for(let k=0;k<ms;k+=250)r.tick(t+k)},n=night();go(p,r.secret.dial);run(n,15000);p.x+=500;run(n+15000,1000);go(p,r.secret.dial);run(n+16000,10000);assert.deepEqual(R.done(p),[]);run(n+26000,12000);assert.deepEqual(R.done(p),['sombra'])
}
// Tigelas: oferenda errada some, certa acende, nada além do que se tem.
{
 const p=make(),{r}=setup(80,p),bowls=r.secret.things.filter(o=>o.art==='tigela');for(const bad of ['bag99','constructor',5,{}]){go(p,bowls[0]);assert.match(r.touch(p,bowls[0].id,1,bad),/não aceita/)}
 for(const o of bowls){go(p,o);assert.match(r.touch(p,o.id,1),/borda/);const key=o.gift[0]+o.gift[1],wrong=key==='bag0'?'bag1':'bag0',was=p.bag[+wrong.slice(3)];assert.match(r.touch(p,o.id,1,wrong),/pó/);assert.equal(p.bag[+wrong.slice(3)],was-1);const [w,i]=o.gift,keep=p[w][i];p[w][i]=0;assert.match(r.touch(p,o.id,1,key),/não tem/);p[w][i]=keep;assert.match(r.touch(p,o.id,1,key),/acende/)}assert.deepEqual(R.done(p),['oferta'])
}
// Ventos: três pessoas ao mesmo tempo. Uma só, ou duas, não basta.
{
 const a=make(),b=make(),c=make(),{r}=setup(81,a,b,c),pl=r.secret.things.filter(o=>o.art==='vento'),run=(t,ms)=>{for(let k=0;k<ms;k+=250)r.tick(t+k)};go(a,pl[0]);go(b,pl[1]);run(1e6,9000);assert.deepEqual(R.done(a),[]);go(c,pl[2]);run(2e6,4000);assert.deepEqual(R.done(c),[]);run(2004000,2000);for(const p of [a,b,c])assert.deepEqual(R.done(p),['ventos'])
}
// Trocar um participante não transfere segundos de espera ao substituto.
{
 const a=make(),b=make(),c=make(),d=make(),{r}=setup(81,a,b,c,d),pl=r.secret.things.filter(o=>o.art==='vento'),run=(t,ms)=>{for(let k=0;k<ms;k+=250)r.tick(t+k)};go(a,pl[0]);go(b,pl[1]);go(c,pl[2]);run(1e6,4500);c.x+=500;go(d,pl[2]);run(1004500,1000);assert.deepEqual(R.done(d),[]);run(1005500,4500);assert.deepEqual(R.done(d),['ventos']);assert.deepEqual(R.done(c),[])
}
// Cervo: seguir de perto até o fim. Golpear espanta; de longe não vale.
{
 const p=make(),far=make(),mean=make(),{r}=setup(82,p,far,mean);let t=1e9;while(!r.secret.deer(t))t+=500;const s=t;for(;t<s+r.secret.WALK+3000;t+=250){const a=r.secret.deer(t);if(a){go(p,a);far.x=a.x+300;far.y=a.y;go(mean,a);if(t-s>40000)mean.at=t}r.tick(t)}assert.deepEqual(R.done(p),['cervo']);assert.deepEqual(R.done(far),[]);assert.deepEqual(R.done(mean),[])
}
// Nada vaza: nem a semente, nem a ordem, nem a palavra.
{
 const p=make(),{r,data}=setup(83,p);for(const o of r.secret.things){go(p,o);const v=r.view(p,5).filter(o=>!o.id.startsWith('exp-'));assert(v.length&&v.every(q=>Object.keys(q).every(k=>['id','art','x','y','lit'].includes(k))));}const b=JSON.stringify(r.book(p,5));assert(!b.includes(String(data.riddles.seed)));assert(r.book(p,5).list.every(q=>q.title===null));go(p,{x:0,y:0});assert.deepEqual(r.view(p,5).filter(o=>o.art!=='cervo'),[])
 const ui=readFileSync(new URL('masters-ui.js',import.meta.url),'utf8');for(const o of r.secret.things)assert(new RegExp('^ '+o.art+'\\(u,v','m').test(ui),o.art);assert(/^ cervo\(u,v/m.test(ui))
}
for(const bad of [5,{seed:'x',first:[1],count:9},{seed:-4,first:{pedras:5,zz:{name:'a'}}}]){const w={riddles:bad},r=riddles({data:w,players:new Map(),messages:[],earn(){},save(){},persist(){}});assert(w.riddles.seed>0);assert.deepEqual(w.riddles.first,{});const p=make({riddles:['zz','pedras','pedras',null]});r.prepare(p);assert.deepEqual(p.riddles,['pedras'])}
// ---- Servidor de verdade: a semente nasce uma vez, fica no banco e não aparece na resposta.
const dir=mkdtempSync(join(tmpdir(),'enigma-')),DB=join(dir,'t.sqlite'),PORT=3969,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),seed=()=>{const d=new DatabaseSync(DB),s=JSON.parse(d.prepare('SELECT data FROM realm WHERE id=1').get().data).riddles.seed;d.close();return s}
try{
 await boot();assert.equal((await fetch(url+'/riddles.js')).status,200);assert.equal((await fetch(url+'/riddles.mjs')).status,404);const {token}=await post({token:null,create:{name:'Curiosa',job:0,race:0,skin:0,hair:0,color:0}});await wait(2300);await down();const s=seed();assert(s>0);const w=setup(s).r.secret,db=new DatabaseSync(DB);db.exec(`UPDATE heroes SET data=json_set(data,'$.x',${w.well.x+20},'$.y',${w.well.y},'$.gx',${w.well.x+20},'$.gy',${w.well.y},'$.guard',9e15,'$.hp',900)`);db.close();await boot();assert.equal(seed(),s)
 let r=await post({token});assert(r.odd.some(o=>o.art==='poco'));assert(!JSON.stringify(r).includes('"seed"'));r=await post({token,action:{op:'riddle',id:'poco'}});assert.match(r.note,/voz/);r=await post({token,msg:{channel:'local',text:w.word.join('')}});r=await post({token});assert.deepEqual(r.players.find(p=>p.id===r.id).riddles,['palavra']);assert.equal(r.enigmas.list[1].title,'O Poço que Escuta')
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Mistérios: semente por reino, 60 mapas conferidos, seis soluções, segredo guardado e reinício OK')
