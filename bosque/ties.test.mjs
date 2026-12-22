// Laços: cerimônia, tarefas do casal, irmandade, carona, corrida, gestos, correio, dados salvos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','captures','taming','realmlife','riddles','wardrobe','ties'])await import('./'+f+'.js')
const {ties}=await import('./ties.mjs'),{publicHero}=await import('./hero-view.mjs'),T=rules.ties,R=rules.turf,G=rules.gestures,DAY=86400000,WEEK=7*DAY
// ---- Dados: pistas no chão firme, sem serra, vila ou PvP no caminho.
assert.equal(T.duties.length,7);assert.equal(T.steps.length,T.names.length);assert.equal(T.gifts.length,T.names.length);assert.equal(R.tracks.length,rules.seasons.list.length)
for(const k of R.tracks){assert.equal(k.gates.length,12);k.gates.forEach((a,i)=>{const b=k.gates[(i+1)%12];for(let q=0;q<1;q+=.05){const x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;assert(rules.inSouth(x,y)&&!rules.zone({x,y})&&!rules.peakAt(x,y,40),k.name+' '+i)}})}
assert(!rules.peakAt(T.altar.x,T.altar.y,100));for(const q of R.shop)assert(rules.wardrobe.tints.some(v=>v.k===q.id),q.id)
// ---- Mundo de mentira. Quinta-feira 1 de janeiro de 1970 é o dia zero.
let t;const make=(id,o={})=>({id,name:id.toUpperCase(),room:0,x:T.altar.x,y:T.altar.y,level:20,job:0,race:0,kills:0,gathers:0,crafts:0,hp:100,mp:10,gold:1000,xp:0,mount:-1,owned:[],talents:[0,0,0],bag:Array(22).fill(0),stock:[0,0],pack:[],worn:[],discipline:[],practice:Array(9).fill(0),last:t,...o})
function world(heroes,data={},friends=true){
 const news=[],saved=[],blocks=new Set(),players=new Map(heroes.map(p=>[p.id,p])),w=ties({data,players,messages:news,earn:(p,n)=>p.xp+=n,stop(p){p.gx=p.x;p.gy=p.y},save:p=>saved.push(p.id),persist(){w&&(w.persisted=(w.persisted||0)+1)},limit:()=>true,community:{friend:()=>friends,blocked:(a,b)=>blocks.has(a+b)||blocks.has(b+a),friends:id=>heroes.filter(p=>p.id!==id).map(p=>({id:p.id,name:p.name}))}})
 heroes.forEach(w.prepare);return Object.assign(w,{news,saved,blocks,data,players,run(ms,each){for(const end=t+ms;t<end;){t+=50;for(const p of players.values()){p.last=t;w.step(p,t)}each?.();w.tick(t)}}})
}
const go=(w,p,op,o={})=>w.action(p,{op,...o},t)
function marry(w,a,b){assert.match(go(w,a,'tieAsk',{id:b.id,kind:'par'}),/enviado/);assert.match(go(w,b,'tieYes',{id:a.id,kind:'par'}),/começou/);w.run(T.wedding.ms+1000)}
// ---- Casamento.
t=40*WEEK
{
 const a=make('a'),b=make('b'),c=make('c',{x:T.altar.x+200}),far=make('d',{x:T.altar.x+900}),w=world([a,b,c,far]);a.level=9;assert.match(go(w,a,'tieAsk',{id:'b',kind:'par'}),/nível 10/);a.level=20;a.gold=10;assert.match(go(w,a,'tieAsk',{id:'b',kind:'par'}),/custam/);a.gold=1000
 assert.match(go(w,a,'tieAsk',{id:'d',kind:'par'}),/perto/);assert.match(go(w,a,'tieAsk',{id:'a',kind:'par'}),/não está/);assert.match(go(w,a,'tieAsk',{id:'b',kind:'zz'}),/desconhecido/);assert.match(go(w,b,'tieYes',{id:'a',kind:'par'}),/não vale/)
 // Interrompida: ninguém paga.
 go(w,a,'tieAsk',{id:'b',kind:'par'});assert.equal(w.live(b,t).asks.length,1);go(w,b,'tieYes',{id:'a',kind:'par'});assert(w.calm(a,t)&&w.calm(c,t)&&!w.calm(far,t));w.run(5000);b.x+=400;w.run(1000);assert.match(a.tieNote.text,/interrompida/);assert.equal(a.gold,1000);assert.equal(w.world.pairs.length,0);b.x-=400
 marry(w,a,b);assert.equal(w.world.pairs.length,1);assert.equal(a.gold,500);assert.equal(b.gold,1000);assert.equal(c.bag[1],T.wedding.gift.n);assert.equal(far.bag[1],0);assert.equal(a.knot.w,'b');assert.match(w.news.at(-1),/1 convidado/);assert.match(go(w,a,'tieAsk',{id:'c',kind:'par'}),/já tem/)
 // Terminar avisa os dois e pede uma pausa.
 go(w,b,'pairEnd');assert.equal(a.knot,undefined);assert.equal(b.knot,undefined);assert.match(a.tieNote.text,/terminou/);assert.match(go(w,a,'tieAsk',{id:'c',kind:'par'}),/esperar/);t+=T.wedding.rest+1;w.run(100);w.world.rest={};c.x=a.x;marry(w,a,c);assert.equal(w.world.pairs.length,1);assert.equal(b.bag[1],T.wedding.gift.n)
 w.blocks.add('ba');assert.match(go(w,b,'tieAsk',{id:'a',kind:'irmao'}),/não está/)
}
{const a=make('a'),b=make('b'),w=world([a,b],{},false);assert.match(go(w,a,'tieAsk',{id:'b',kind:'par'}),/amigos/);assert.match(go(w,a,'postSend',{id:'b',text:'oi'}),/amigos/)}
// ---- As sete tarefas, uma por dia, pagas uma vez e aos dois.
{
 t=40*WEEK;const a=make('a'),b=make('b'),w=world([a,b]);marry(w,a,b);const q=w.world.pairs[0],seen=new Set()
 for(let i=0;i<7;i++){
  t=(Math.floor(t/DAY)+1)*DAY+1000;a.last=b.last=t;const duty=T.duties[T.dutyAt(t)];seen.add(duty.key);const gold=b.gold,done=q.done
  if(['caca','elite'].includes(duty.key)){const m={elite:duty.key==='elite'};b.x+=900;w.killed(a,m);b.x-=900;assert.equal(q.n,0,'contou de longe');for(let k=0;k<duty.need;k++)w.killed(k%2?a:b,m)}
  if(duty.key==='colheita'){w.run(600);for(let k=0;k<10;k++){(k%2?a:b).gathers++;w.run(500)}}
  if(duty.key==='descanso'){go(w,a,'gesture',{id:'sentar'});w.run(5000);assert.equal(q.n,0);go(w,b,'gesture',{id:'sentar'});w.run(61000)}
  if(duty.key==='danca'){go(w,a,'gesture',{id:'dancar'});go(w,b,'gesture',{id:'dancar'});w.run(46000)}
  if(duty.key==='passeio'){w.run(600);w.run(3000,()=>{a.x-=3;b.x-=3});assert.equal(q.n,0,'a pé não conta');a.mount=0;a.owned=[0];b.mount=0;b.owned=[0];w.run(14000,()=>{a.x+=6;b.x+=6});a.mount=b.mount=-1}
  if(duty.key==='viagem'){for(const z of [40,40,41,42,43]){for(const p of [a,b]){p.x=rules.provinces[z].x;p.y=rules.provinces[z].y}w.run(1100)}}
  a.x=b.x=T.altar.x;a.y=b.y=T.altar.y;assert(q.paid,duty.key+' '+q.n);assert.equal(q.done,done+1);assert.equal(b.gold,gold+T.prize.gold);w.killed(a,{elite:true});assert.equal(q.done,done+1)
 }
 assert.equal(seen.size,7);assert.equal(a.knot.s,1);assert.match(go(w,a,'gesture',{id:'valsa'}),/Prata/);q.done=10;w.prepare(a);w.prepare(b);assert.equal(go(w,a,'gesture',{id:'valsa'}),undefined);assert.equal(a.emote.k,'valsa');b.x+=300;w.run(100);assert.equal(a.emote,undefined)
}
// ---- Irmandade.
{
 t=41*WEEK;const h=['a','b','c','d','e','f','g'].map(k=>make(k)),w=world(h),[a,b]=h;for(const p of h.slice(1,6)){go(w,a,'tieAsk',{id:p.id,kind:'irmao'});assert.match(go(w,p,'tieYes',{id:'a',kind:'irmao'}),/Juramento/)}
 assert.match(go(w,a,'tieAsk',{id:'g',kind:'irmao'}),/até 6/);assert.match(go(w,b,'oathName',{name:'Lobos'}),/começou/);assert.match(go(w,a,'oathName',{name:'<b>'}),/3 a 22/);go(w,a,'oathName',{name:'Lobos do Sul'});assert.equal(b.vow.n,'Lobos do Sul')
 for(let i=0;i<100;i++)w.killed(b,{});assert.equal(a.vow.s,1);for(const p of h.slice(1,6)){p.x+=999}w.killed(a,{});assert.equal(w.world.oaths[0].deeds,100);go(w,a,'oathEnd');assert.equal(a.vow,undefined);assert.match(go(w,b,'oathName',{name:'Outros'}),/Outros/);for(const p of h.slice(1,5))go(w,p,'oathEnd');assert.equal(w.world.oaths.length,0);assert.equal(h[5].vow,undefined,'sobrou marca')
}
// ---- Carona.
{
 const a=make('a',{mount:0,owned:[0]}),b=make('b'),c=make('c'),w=world([a,b,c]);assert.match(go(w,b,'tieAsk',{id:'c',kind:'carona'}),/montado/);go(w,a,'tieAsk',{id:'b',kind:'carona'});assert.match(go(w,b,'tieYes',{id:'a',kind:'carona'}),/garupa/);assert.equal(b.lift,'a');assert(!rules.riding(b));w.run(1000,()=>{a.x+=5});assert(Math.abs(b.x-a.x)<=5)
 assert.match(go(w,a,'tieAsk',{id:'c',kind:'carona'}),/já leva/);assert.equal(w.fight(b,t),undefined);assert.equal(b.lift,undefined)
 const ride=()=>{b.x=a.x;b.y=a.y;b.room=a.room=0;b.aloft=undefined;a.mount=0;a.aloft=undefined;go(w,b,'tieAsk',{id:'a',kind:'carona'});go(w,a,'tieYes',{id:'b',kind:'carona'});assert.equal(b.lift,'a')};ride();w.moved(b);assert.equal(b.lift,undefined);ride();a.mount=-1;w.run(50);assert.equal(b.lift,undefined);ride();a.room=6;w.run(50);assert.equal(b.lift,undefined);assert.equal(b.room,0)
 ride();a.aloft={k:'pano',room:0};w.run(50);assert.equal(b.lift,undefined,'subiu voando');ride();b.x=0;b.y=0;w.run(50);assert.equal(b.lift,undefined);assert.equal(b.x,0,'puxou quem voltou para casa');ride();a.x=b.x=400;a.y=b.y=0;w.run(50);assert.equal(b.lift,undefined,'carona no PvP');a.x=-300;a.y=1000;ride();w.players.delete('a');w.run(50);assert.equal(b.lift,undefined)
}
// ---- Corrida.
{
 t=42*WEEK+1000;const i=R.at(t),k=R.track(i),[gx,gy]=k.gates[0],a=make('a',{mount:0,owned:[0],x:gx,y:gy}),b=make('b',{mount:0,owned:[0],x:gx+20,y:gy}),w=world([a,b]);w.run(600)
 // Anda até o próximo arco; dx desloca do meio.
 const drive=(p,dx=0)=>{const r=w.live(p,t).run;if(!r||t<r.at)return;const g=k.gates[r.next%12],X=g[0]+dx,Y=g[1],n=Math.hypot(X-p.x,Y-p.y),s=Math.min(1,w.speed(p,t)/n);p.x+=(X-p.x)*s;p.y+=(Y-p.y)*s}
 a.mount=-1;assert.match(go(w,a,'turfJoin'),/Monte/);a.mount=0;a.x+=300;assert.match(go(w,a,'turfJoin'),/largada/);a.x=gx;assert.match(go(w,a,'turfJoin'),/Largada em 12/);go(w,b,'turfJoin');assert.equal(w.speed(a,t),null);assert.equal(w.fight(a,t),undefined);w.run(R.wait+100);assert(w.racing(a,t));assert.match(w.fight(a,t),/Termine/);assert(w.calm(a,t))
 const start=t;w.run(120000,()=>{drive(a);drive(b,60)});const best=w.world.turf;assert.equal(best.board.length,2,'chegadas');assert.equal(best.board[0].id,'a');assert(best.board[0].ms>25000&&best.board[0].ms<60000,'volta em '+best.board[0].ms);assert(best.board[1].ms>best.board[0].ms,'o galope não ajudou');assert.equal(a.medals,1);assert.equal(b.medals,undefined);assert.equal(best.record[k.key].name,'A');assert.equal(a.gold,1070)
 // Sair do caminho ou teleportar tira da corrida, e arco pulado não conta.
 a.x=gx;a.y=gy;go(w,a,'turfJoin');w.run(R.wait+100);const r=w.live(a,t).run;a.x=k.gates[2][0];a.y=k.gates[2][1];w.run(50);assert.equal(w.live(a,t).run,undefined);assert.equal(r.next,1)
 // Vira a semana: pódio pago até para quem está fora.
 w.players.delete('b');t+=WEEK;w.run(61000);assert.equal(best.board.length,0);w.prepare(a);assert.equal(a.medals,1+R.podium[0]);assert.equal(best.prizes.b,R.podium[1]);w.prepare(b);assert.equal(b.medals,R.podium[1]);w.prepare(b);assert.equal(b.medals,R.podium[1])
 assert.match(go(w,a,'turfBuy',{id:'faixa'}),/Custa/);assert.match(go(w,a,'turfBuy',{id:'poeira'}),/liberada/);assert.equal(a.medals,3);assert(rules.wardrobe.open(a,rules.wardrobe.tints.findIndex(q=>q.k==='poeira')));assert.match(go(w,a,'turfBuy',{id:'poeira'}),/já tem/)
}
// ---- Gestos.
{
 const a=make('a'),w=world([a]);assert.match(go(w,a,'gesture',{id:'constructor'}),/desconhecido/);for(const q of G.list.filter(q=>q.love==null)){go(w,a,'gesture',{id:q.key});assert.equal(a.emote.k,q.key);w.run(5000);assert.equal(!!a.emote,!!q.hold,q.key);w.moved(a);assert.equal(a.emote,undefined)}
 go(w,a,'gesture',{id:'dancar'});a.x+=9;w.run(50);assert.equal(a.emote,undefined);a.mount=0;a.owned=[0];assert.match(go(w,a,'gesture',{id:'sentar'}),/Desça/)
}
// ---- Correio: nada se perde nem se duplica.
{
 t=43*WEEK;const a=make('a'),b=make('b'),w=world([a,b]);a.bag[2]=12;a.stock=[5,0];const send=o=>go(w,a,'postSend',{id:'b',text:'Oi',...o}),sum=()=>a.bag[2]+b.bag[2]+Object.values(w.world.post).flat().reduce((n,l)=>n+(l.gift?.key==='essencia'?l.gift.n:0),0)
 for(const [o,m] of [[{text:' '},/Escreva/],[{good:'nucleo',n:1},/não vai/],[{good:'constructor',n:1},/não vai/],[{good:'ouro',n:501},/até 500/],[{good:'ouro',n:-5},/até/],[{good:'ouro',n:1.5},/até/],[{good:'essencia',n:13},/não tem/],[{good:'essencia',n:'3'},/até/]])assert.match(send(o),m);assert.equal(a.gold,1000)
 assert.match(send({good:'essencia',n:7}),/enviada/);assert.equal(a.bag[2],5);send({good:'ouro',n:100});send({good:'peixe',n:5});assert.equal(a.stock[0],0);send({text:'x'.repeat(900)});assert.equal(w.world.post.b.at(-1).text.length,rules.post.text);send({});assert.match(send({}),/ainda tem 5/);assert.equal(w.live(b,t).mail,5);assert.equal(w.action(a,{op:'postSend',id:'b',text:'Oi'},t,true),'Envio suspenso pela equipe.')
 const id=w.world.post.b[0].id;assert.match(go(w,a,'postTake',{id}),/não encontrada/);assert.match(go(w,b,'postDrop',{id}),/presente/);assert.match(go(w,b,'postTake',{id}),/\+7/);assert.match(go(w,b,'postTake',{id}),/não traz/);assert.equal(b.bag[2],7);assert.equal(sum(),12);go(w,b,'postDrop',{id});assert.equal(w.world.post.b.length,4)
 // Presente esquecido volta para quem enviou; carta velha some.
 t+=rules.post.back+61000;w.run(61000);assert.equal(w.world.post.b.filter(l=>l.gift).length,0);assert.equal(w.world.post.a.length,2);assert.match(w.world.post.a[0].text,/voltou/);for(const l of [...w.world.post.a])go(w,a,'postTake',{id:l.id});assert.equal(a.gold,1000);assert.equal(a.stock[0],5);t+=rules.post.keep;w.run(61000);assert.equal(w.world.post.b,undefined)
}
// ---- Dados salvos: volta igual, e lixo não derruba.
{
 t=44*WEEK;const a=make('a'),b=make('b'),w=world([a,b]);marry(w,a,b);go(w,a,'tieAsk',{id:'b',kind:'irmao'});go(w,b,'tieYes',{id:'a',kind:'irmao'});go(w,a,'postSend',{id:'b',text:'Até logo',good:'ouro',n:50});const copy=JSON.parse(JSON.stringify(w.data)),v=world([make('a'),make('b',{gold:0})],copy);assert.deepEqual(JSON.parse(JSON.stringify(v.world)),JSON.parse(JSON.stringify(w.world)));const q=v.players.get('b');go(v,q,'postTake',{id:v.world.post.b[0].id});assert.equal(q.gold,50)
 for(const bad of [null,5,[],{pairs:5,oaths:{},post:[],turf:null},{pairs:[null,{who:[{id:1}]}],oaths:[{name:'x',who:[null]}],post:{b:[null,{id:'k',text:'oi',gift:{key:'__proto__',n:3}}]},turf:{week:'x',board:[{}],record:{petalas:5},prizes:{a:-4}},rest:{a:'x'}}]){const z=world([make('a',{lift:'zz',emote:5,medals:'x',turfGot:['zz']})],{ties:bad});z.run(700);z.view([...z.players.values()][0],t)}
 const seen=publicHero(a);assert(seen.knot&&seen.vow);for(const k of ['tieNote','medals','turfDay','guestDay'])assert.equal(seen[k],undefined,k+' é privado')
}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'lacos-')),DB=join(dir,'t.sqlite'),PORT=3971,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
const edit=(id,o)=>{const q=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))q.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?) WHERE json_extract(data,'$.id')=?").run(v,id);q.close()}
try{
 await boot();const [a,b]=await Promise.all(['Ana','Beto'].map(name=>post({token:null,create:{name,job:0,race:0,skin:0,hair:0,color:0}})));for(const f of ['ties.js','ties-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 await post({token:a.token,community:{action:{op:'request',id:b.id}}});await post({token:b.token,community:{action:{op:'accept',id:a.id}}});let r=await post({token:a.token,action:{op:'gesture',id:'dancar'}});assert.equal(me(r).emote.k,'dancar');r=await post({token:b.token});assert.equal(r.players.find(p=>p.id===a.id).emote.k,'dancar');r=await post({token:a.token,x:me(r).x+40,y:0});assert.equal(me(r).emote,undefined)
 await down();for(const q of [a,b])edit(q.id,{level:20,gold:900,x:T.altar.x,y:T.altar.y+30,gx:T.altar.x,gy:T.altar.y+30,guard:9e15});await boot();await post({token:a.token});await post({token:b.token})
 r=await post({token:a.token,action:{op:'tieAsk',id:b.id,kind:'irmao'}});assert.match(r.note,/enviado/);r=await post({token:b.token});assert.equal(r.tie.asks[0].name,'Ana');r=await post({token:b.token,action:{op:'tieYes',id:a.id,kind:'irmao'}});assert.match(r.note,/Juramento/);r=await post({token:a.token,action:{op:'postSend',id:b.id,text:'Guarde isto',good:'ouro',n:120}});assert.equal(me(r).gold,780)
 await down();await boot();r=await post({token:b.token});assert.equal(r.tie.mail,1);assert.equal(r.ties.oath.who.length,2);assert.equal(me(r).vow.n,'Irmandade de Ana');r=await post({token:b.token,action:{op:'postTake',id:r.ties.mail[0].id}});assert.equal(me(r).gold,1020);r=await post({token:a.token});assert.equal(me(r).gold,780)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Laços: casamento, 7 tarefas, irmandade, carona, corrida, gestos, correio, dados salvos e reinício OK')
