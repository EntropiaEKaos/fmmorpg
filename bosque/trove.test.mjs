// Coleção e agenda: cartas, baralho, troca, venda na praça, caça ao tesouro sem vazar resposta, diário, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','grimoire','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','rifts','wild','evolution','captures','taming','nature','realmlife','masters','riddles','hunt','inner','destiny','geodes','bellara','ties','feud','folk','wardrobe','home','trove','agenda'])await import('./'+f+'.js')
const {trove,cardStrike,cardGuard}=await import('./trove.mjs'),{stands}=await import('./stands.mjs'),{publicHero}=await import('./hero-view.mjs'),C=rules.cards,T=rules.trail,L=rules.ledger
let t=3000*604800000+3*86400000
const make=(id,o={})=>({id,name:id.toUpperCase(),room:0,x:-300,y:100,level:40,job:0,race:0,hits:0,kills:0,gathers:0,crafts:0,hp:200,mp:50,gold:0,xp:0,mount:-1,owned:[],talents:[0,0,0],bag:Array(22).fill(0),stock:[0,0],pack:[],worn:Array(6).fill(null),discipline:[],practice:Array(9).fill(0),cd:Array(11).fill(0),cool:Array(6).fill(0),last:t,book:{},...o})
const world=(heroes,data={},roll=()=>.99)=>{const news=[],w=trove({data,messages:news,earn:(p,n)=>p.xp+=n,save(){},persist(){w&&(w.saved=(w.saved||0)+1)},random:()=>roll()});heroes.forEach(w.prepare);return Object.assign(w,{news,data})}
const go=(w,p,op,o={})=>w.action(p,{op,...o},t+=3000)
// ---- Regras: toda espécie tem carta, conjunto e efeito; as posições não se repetem.
assert.equal(C.sets.reduce((n,s)=>n+s.cards.length,0),rules.wild.all.length);for(const q of rules.wild.all){assert(C.setOf(q.key)&&C.kinds[C.kind(q)]&&[1,2,3].includes(C.rank(q)),q.key)}assert.equal(new Set(C.sets.map(s=>s.key)).size,C.sets.length)
// ---- Achado, garantia, efeito, PvP.
{
 let v=.99;const p=make('a'),w=world([p],{},()=>v),q=rules.wild.all[0],m={sea:q.key,tier:2,h:0,xp:100,gold:100};w.killed(p,m,t);assert.equal(C.count(p,q.key),0);v=.001;w.world.a={tier:0,n:0,at:t,steps:[{kind:'mapa',text:'x',x:0,y:0,range:60}]};w.killed(p,m,t);assert.equal(C.count(p,q.key),1);v=.99
 const r=rules.wild.all[5],b=make('b',{book:{[r.name]:C.sure}}),z=world([b]);z.killed(b,{sea:r.key,tier:2},t);assert.equal(C.count(b,r.key),1,'garantia');z.killed(b,{sea:r.key,tier:2},t);assert.equal(C.count(b,r.key),1,'garantia só vale para a primeira')
 const hunter=rules.wild.all.filter(q=>C.kind(q)==='dano'&&C.rank(q)===2).slice(0,3);p.cards=Object.fromEntries(hunter.map(q=>[q.key,1]));assert.match(go(w,p,'cardDeck',{list:hunter.map(q=>q.key)}),/pronto/);const n=C.sum(p).dano;assert(n>=6&&n<=C.cap);assert.equal(cardStrike(p,1000),1000+n*10);p.x=400;p.y=0;assert.equal(cardStrike(p,1000),1000,'PvP não');p.x=-300;p.y=100
 for(const bad of [null,'x',[hunter[0].key,hunter[0].key],['nada'],['__proto__'],['constructor'],[1],hunter.map(q=>q.key).concat('sul0a')])assert.match(go(w,p,'cardDeck',{list:bad}),/Escolha/)
 p.cards=Object.fromEntries(rules.wild.all.map(q=>[q.key,2]));const all=C.sum(p);for(const [k,n] of Object.entries(all))assert(n<=C.cap,k+' passou do teto');assert.equal(C.full(p).length,C.sets.length);const g=make('g',{cards:{}});g.cards=p.cards;g.deck=rules.wild.all.filter(q=>C.kind(q)==='guarda').slice(0,3).map(q=>q.key);assert(cardGuard(g,1000)<1000&&cardGuard(g,1000)>=900);assert(cardGuard(g,1)===1)
}
// ---- Troca: nunca gasta a última cópia.
{
 const s=C.sets[0],p=make('a',{cards:{[s.cards[0]]:4}}),w=world([p]);assert.match(go(w,p,'cardSwap',{id:s.key}),/pede 4/);assert.equal(p.cards[s.cards[0]],4);p.cards[s.cards[0]]=5;assert.match(go(w,p,'cardSwap',{id:C.sets[1].key}),/pelo menos uma/);assert.match(go(w,p,'cardSwap',{id:'zz'}),/desconhecido/);assert.match(go(w,p,'cardSwap',{id:s.key}),/feita/);assert.equal(p.cards[s.cards[0]],1);assert.equal(C.kept(p).length,2)
}
// ---- Venda na praça: a carta do baralho não sai, e a cópia muda de dono uma vez só.
{
 const k=rules.wild.all[3].key,a=make('a',{room:3,x:0,y:0,cards:{[k]:2},deck:[k]}),b=make('b',{room:3,x:20,y:0,gold:500}),players=new Map([['a',a],['b',b]]),w=stands({players,stop(p){p.gx=p.x},persist(){}}),open=n=>w.action(a,{op:'standOpen',title:'x',items:[{kind:'card',ref:k,n,price:50}]},t);t=a.last=b.last=t+1;assert.match(open(2),/não tem/);assert.match(w.action(a,{op:'standOpen',title:'x',items:[{kind:'card',ref:'__proto__',n:1,price:5}]},t),/não se vende/);assert.match(open(1),/aberta/);const id=w.view(b)[0].items[0].id;assert.match(w.action(b,{op:'standBuy',id:'a',item:id,n:1},t),/Comprado/);assert.equal(a.cards[k],1);assert.equal(b.cards[k],1);assert.equal(b.gold,450);assert.equal(a.gold,50);assert.match(w.action(b,{op:'standBuy',id:'a',item:id,n:1},t),/fechou/)
}
// ---- Tesouro: 300 trilhas completas, em todos os graus, sempre possíveis e sem mostrar a resposta.
{
 const p=make('a',{level:70}),w=world([p],{},Math.random),seen=new Set()
 for(let i=0;i<300;i++){
  w.start(p,t,i%6);const g=T.grades[i%6];assert.equal(w.world.a.steps.length,g.steps);let guard=0
  while(w.world.a&&guard++<9){
   const q=w.world.a,s=q.steps[q.n],v=w.view(p);seen.add(s.kind);for(const k of ['x','y','key','gesture','zone','range'])assert.equal(v[k],undefined,'vazou '+k);if(s.key)assert(!v.text.includes(rules.wild.get(s.key).name))
   if(s.x!=null){assert(!rules.peakAt(s.x,s.y));assert(s.y<rules.south.end&&s.x<310&&s.y>-4500,'fora do mundo: '+s.y)}
   Object.assign(p,{x:-300,y:100});if(v.dig)assert.match(go(w,p,'trailDig'),/Só terra/)
   if(s.smell){assert.match(go(w,p,'trailSmell'),/./);p.x=s.x;p.y=s.y;assert.match(go(w,p,'trailSmell'),/Queimando/)}
   if(s.kind==='caca'){for(let j=0;j<T.kills;j++){w.killed(p,{sea:'nada',tier:1},t);w.killed(p,{sea:s.key,tier:1},t)}}
   else if(s.gesture){Object.assign(p,{x:s.x,y:s.y});p.emote={k:'sentar',at:t};w.step(p,t);assert.equal(w.world.a,q);assert.match(go(w,p,'trailDig'),/gesto/);p.emote={k:s.gesture,at:t};w.step(p,t);delete p.emote}
   else{if(s.zone!=null){const z=rules.provinces[s.zone];p.x=z.x;p.y=z.y}else{p.x=s.x;p.y=s.y}assert(!/Só terra/.test(go(w,p,'trailDig')),s.kind)}
  }
  assert.equal(w.world.a,undefined);assert.equal(p.trails,i+1)
 }
 assert.deepEqual([...seen].sort(),['anagrama','caca','faro','gesto','mapa','regiao']);assert(p.gold>1000&&C.kept(p).length>40);assert(rules.wardrobe.open(p,rules.wardrobe.tints.findIndex(q=>q.name==='Dobrão')))
 assert.match(go(w,p,'trailDig'),/não tem/);w.start(p,t,2);p.room=30;assert.match(go(w,p,'trailDig'),/mundo aberto/);p.room=0;assert.match(go(w,p,'trailDrop'),/fora/);assert.equal(w.view(p),null)
}
// ---- Diário: cada prêmio uma vez, na ordem.
{
 const p=make('a',{cards:Object.fromEntries(rules.wild.all.slice(0,120).map(q=>[q.key,1]))}),w=world([p]);assert(L.score(p)>=75);assert.match(go(w,p,'ledgerClaim',{i:1}),/não está aberto/);assert.match(go(w,p,'ledgerClaim',{i:0}),/ouro/);assert.match(go(w,p,'ledgerClaim',{i:0}),/não está/);const gold=p.gold;assert.match(go(w,p,'ledgerClaim',{i:1}),/ouro/);assert(p.gold>gold);assert(L.marks.at(-1).n<=L.total(),'último prêmio impossível')
}
// ---- Agenda: nunca quebra com dados pela metade e marca o que está pronto.
{
 const p=make('a',{day:{key:0,initial:[0,0,0],claimed:[1]},kills:9}),s={hourly:{last:{}},legion:{phase:'cerco',target:36,end:t+60000}},q=rules.agenda.list(p,s,t);assert.equal(q[0].when,'agora');assert(q.some(o=>o.name==='Diário: Caçada'&&o.ready));assert(q.some(o=>o.name==='Diário: Coleta'&&o.done));assert(q.every(o=>o.name&&o.text&&o.go));assert.doesNotThrow(()=>rules.agenda.list({},{},t))
}
for(const bad of [null,5,[],{a:{tier:99}},{a:{tier:1,n:9,steps:[{text:'x'}],at:Date.now()}},{a:null}]){const p=make('a',{cards:{sul0a:-3,zz:4,sul0b:'9',__proto__:{x:1}},deck:['zz',5],trails:-2,ledger:99}),w=world([p],{trails:bad});assert.deepEqual(p.cards,{});assert.deepEqual(p.deck,[]);assert.equal(p.trails,0);assert.equal(p.ledger,L.marks.length);assert.equal(w.view(p),null)}
{const v=publicHero(make('a',{cards:{},deck:[],trails:3,ledger:2}));for(const k of ['cards','deck','trails','ledger','troveNote'])assert.equal(v[k],undefined,k+' é privado')}
// ---- Servidor de verdade: baralho e pista sobrevivem ao reinício.
const dir=mkdtempSync(join(tmpdir(),'colecao-')),DB=join(dir,'t.sqlite'),PORT=3977,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
try{
 await boot();const a=await post({token:null,create:{name:'Ana',job:0,race:0,skin:0,hair:0,color:0}});for(const f of ['trove.js','trove-ui.js','agenda.js','agenda-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);await down();const db=new DatabaseSync(DB);db.prepare("UPDATE heroes SET data=json_set(data,'$.cards',json('{\"sul0a\":2,\"sul0b\":1}'),'$.guard',9e15) WHERE json_extract(data,'$.id')=?").run(a.id);db.close();await boot()
 let r=await post({token:a.token,action:{op:'cardDeck',list:['sul0a','sul0b']}});assert.match(r.note,/pronto/);assert.equal(r.trail,null);r=await post({token:a.token,action:{op:'trailDig'}});assert.match(r.note,/não tem/);await down();await boot();r=await post({token:a.token});assert.deepEqual(me(r).deck,['sul0a','sul0b'])
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Coleção: '+rules.wild.all.length+' cartas em '+C.sets.length+' conjuntos, 300 tesouros resolvidos sem vazar resposta, diário, venda na praça, agenda e reinício conferidos.')
