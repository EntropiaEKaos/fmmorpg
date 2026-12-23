// Guarda-roupa, casa decorada e bairro: dados, coleção, tintas, conjuntos, móveis, visitas com dono ausente, mutirão e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','taming','nature','realmlife','masters','riddles','hunt','rifts','captures','wardrobe','home'])await import('./'+f+'.js')
const {wardrobe}=await import('./wardrobe.mjs'),{homes}=await import('./home.mjs'),W=rules.wardrobe,H=rules.home,WEEK=604800000
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8')
// ---- Dados e desenho.
assert.equal(new Set(W.tints.map(q=>q.hex)).size,W.tints.length);assert.equal(W.all.length,162);for(const q of [...W.tints,...H.list])if(q.need&&!['bairro','festival'].includes(q.need))assert(rules.unlock.measure[q.need].text(q.n,q.k)&&!/undefined/.test(rules.unlock.text(q)),q.name)
{const art=file('home-ui.js')+file('realmlife-ui.js'),scene=file('lands-scene.js')+['isles','jade','terra','umbra','deep','sky'].map(n=>file(n+'-art.js')).join('');assert.equal(new Set(H.list.map(q=>q.key)).size,H.list.length)
 for(const q of H.list){if(q.art[0]==='=')assert(new RegExp('^ '+q.art.slice(1)+'\\(u,v','m').test(art),'sem desenho: '+q.name);else{assert.equal(q.colors.length,3,q.name);assert(new RegExp('^\\s+'+q.art+'\\(d,','m').test(scene),'sem desenho: '+q.name)}assert(q.price>0||['bairro','festival','patrono'].includes(q.need))}}
let id=0;const make=(o={})=>({id:'h'+ ++id,name:'H'+id,job:0,race:0,level:10,room:0,x:0,y:0,gold:5000,house:3,publicHome:true,gallery:Array(6).fill(null),bag:Array(22).fill(0),pack:[],worn:[],talents:[0,0,0],practice:Array(9).fill(0),discipline:[],path:-1,depth:0,book:{},kills:0,gathers:0,crafts:0,...o}),piece=(slot,rank,set,kind=0)=>({id:'p'+ ++id,slot,rank,set,kind,plus:0,sockets:[]})
// ---- Guarda-roupa.
{
 const p=make({pack:[piece(0,2,1,4),piece(2,5,0,3)],gallery:[piece(3,1,1),{trophy:'farol-lantern'}],ecos:{wardrobe:[{slot:1,rank:3,set:2,kind:0}]}}),w=wardrobe({save(){}}),go=(op,o={})=>w.action(p,{op,...o});w.prepare(p)
 assert.deepEqual([...p.looks].sort(),['0.2.1.4','1.3.2.0','2.5.0.0','3.1.1.0']);p.pack=[];w.collect(p);assert.equal(p.looks.length,4,'perdeu ao vender');p.pack.push(piece(4,0,0));w.collect(p);assert.equal(p.looks.length,5);p.pack.push(piece(4,1,0));w.collect(p);p.pack[0]=piece(4,2,0);w.collect(p);assert(p.looks.includes('4.2.0.0'),'substituição na mochila não registrada')
 assert.match(go('lookSet',{i:2,id:'2.5.0.0'}),/:/);assert.deepEqual(p.visual[2],{slot:2,rank:5,set:0,kind:0});assert.match(go('lookSet',{i:1,id:'2.5.0.0'}),/não descobriu/);for(const bad of ['2.4.0.0','9.9.9.9',{},5,'constructor'])assert.match(go('lookSet',{i:2,id:bad}),/não descobriu/);assert.match(go('lookSet',{i:7,id:null}),/desconhecido/)
 go('lookSet',{i:0,id:'hide'});assert(p.visual[0].hide);assert.match(go('tintSet',{id:'a',i:2}),/Jade/);assert.match(go('tintSet',{id:'h',i:8}),/Aviste 25/);p.fauna='f'.repeat(8);assert.match(go('tintSet',{id:'h',i:8}),/Musgo/);assert.match(go('tintSet',{id:'z',i:1}),/desconhecida/);for(const i of [99,-1,'1'])assert.match(go('tintSet',{id:'a',i}),/desconhecida/)
 assert.match(go('outfitUse',{i:1}),/vazio/);go('outfitSave',{i:1});go('tintSet',{id:'a',i:null});go('lookSet',{i:0,id:null});assert(!p.visual[0]);go('outfitUse',{i:1});assert(p.visual[0].hide);assert.equal(p.tint.a,2);assert.equal(W.hue(p,'a'),W.tints[2].hex);assert.equal(W.hue({},'a'),null);assert.match(go('outfitSave',{i:10}),/desconhecido/);p.match='x';assert.match(go('tintSet',{id:'a',i:1}),/partidas/)
 for(const bad of [{looks:5},{looks:['x',null,'0.0.0.0']},{tint:[1]},{tint:{a:999}},{outfits:'x'},{outfits:[{visual:{0:{rank:99}},tint:5}]}]){const q=make(bad);wardrobe({save(){}}).prepare(q);assert(q.looks.every(W.valid));for(const o of q.outfits||[])assert(!o||!o.visual[0])}
}
// ---- Casa.
const setup=(...list)=>{const players=new Map(list.map(p=>[p.id,p])),data={},news=[];let saves=0;const h=homes({data,players,messages:news,stop(){},save(){},persist(){saves++}});return {players,data,news,h,saves:()=>saves}}
{
 const p=make({room:5}),{h}=setup(p),go=(op,o={})=>h.action(p,{op,...o},WEEK*2900);h.prepare(p);assert.match(go('homePut',{id:'mesa',x:60,y:0}),/não tem/);assert.match(go('homeBuy',{id:'mesa'}),/comprado/);assert.equal(p.gold,4940);assert.match(go('homePut',{id:'mesa',x:0,y:0}),/livre/);for(const [x,y] of [[999,0],[NaN,0],[null,5],['1',2]])assert.match(go('homePut',{id:'mesa',x,y}),/dentro da sala/)
 assert.match(go('homePut',{id:'mesa',x:60.4,y:-20}),/no lugar/);assert.deepEqual(p.home.set,[{k:'mesa',x:60,y:-20}]);assert.equal(H.stock(p,'mesa'),0);go('homeBuy',{id:'cadeira'});assert.match(go('homePut',{id:'cadeira',x:64,y:-20}),/perto/);go('homePut',{id:'cadeira',x:100,y:-20});go('homeTurn',{i:1});assert(p.home.set[1].f);assert.match(go('homeMove',{i:0,x:62,y:-20}),/no lugar/);assert.match(go('homeMove',{i:0,x:98,y:-20}),/perto/)
 go('homeBuy',{id:'tapete'});assert.match(go('homePut',{id:'tapete',x:0,y:0}),/no lugar/);assert.match(go('homeTake',{i:0}),/guardado/);assert.equal(H.stock(p,'mesa'),1);h.action(p,{op:'homePut',id:'mesa',x:60,y:-20},WEEK*2900);p.home.own.mesa=H.spare;assert.match(go('homeTake',{i:p.home.set.findIndex(o=>o.k==='mesa')}),/Abra espaço/);assert.equal(H.stock(p,'mesa'),H.spare);p.home.own.mesa=0;go('homeTake',{i:p.home.set.findIndex(o=>o.k==='mesa')});assert.equal(H.stock(p,'mesa'),1);assert.match(go('homeSell',{id:'mesa'}),/\+30/);assert.match(go('homeSell',{id:'mesa'}),/Nada/);assert.match(go('homeBuy',{id:'fonte'}),/mutirão/);assert.match(go('homeBuy',{id:'cristais'}),/grau 2/);p.riftBest=2;assert.match(go('homeBuy',{id:'cristais'}),/comprado/)
 for(const bad of [null,5,{},'constructor'])assert.match(go('homeBuy',{id:bad}),/desconhecido/);for(const i of [-1,99,'0',null])assert.match(go('homeTake',{i}),/desconhecido/);const gold=p.gold;assert.match(go('homeFloor',{id:'xadrez'}),/180/);go('homeFloor',{id:'tabua'});go('homeFloor',{id:'xadrez'});assert.equal(p.gold,gold-180);assert.match(go('homeRug',{id:'zz'}),/desconhecido/)
 p.gold=1e6;let n=0;for(let y=-110;y<=110;y+=20)for(let x=-200;x<=200;x+=20){if(H.stock(p,'velas')<1)go('homeBuy',{id:'velas'});if(/no lugar/.test(go('homePut',{id:'velas',x,y})))n++}assert.equal(p.home.set.length,H.most);p.visiting='z';assert.match(go('homeBuy',{id:'mesa'}),/sua casa/);p.visiting=null;p.room=3;assert.match(go('homeBuy',{id:'mesa'}),/sua casa/)
 for(const bad of [5,[],{set:'x'},{set:[null,{k:'zz'},{k:'mesa',x:'a'},{k:'mesa',x:1e9,y:0}],own:{mesa:-5,zz:9,velas:1e9},floor:'zz'}]){const q=make({home:bad}),{h}=setup(q);h.prepare(q);assert(q.home.set.length<=1&&q.home.floor==='tabua');for(const o of q.home.set)assert(Math.abs(o.x)<=H.W);assert(!(q.home.own.velas>H.spare))}
}
// ---- Bairro.
{
 const a=make({room:3}),b=make({room:3}),c=make({room:3,house:0}),{h,data,players,news}=setup(a,b,c);let t=WEEK*2900+5;const go=(p,op,o={})=>h.action(p,{op,...o},t),tick=()=>h.tick(t+=3100)
 assert.match(go(c,'wardFound',{id:'Vila'}),/Compre uma casa/);for(const bad of ['ab','<b>oi</b>',null,'x'.repeat(30)])assert.match(go(a,'wardFound',{id:bad}),/letras/);assert.match(go(a,'wardFound',{id:' Vila  do Sol '}),/Vila do Sol/);assert.equal(a.gold,4700);assert.match(go(b,'wardFound',{id:'vila do sol'}),/Já existe/);const w=data.wards[0]
 assert.deepEqual(h.view(b).open.map(o=>o.name),['Vila do Sol']);go(a,'wardLock');assert.match(go(b,'wardJoin',{id:w.id}),/indisponível/);go(a,'wardLock');assert.match(go(b,'wardJoin',{id:w.id}),/Bem-vindo/);assert.match(go(b,'wardKick',{id:a.id}),/cuida/)
 // Visita com o dono fora do jogo; casa fechada some.
 a.room=5;h.prepare(a);go(a,'homeBuy',{id:'mesa'});go(a,'homePut',{id:'mesa',x:60,y:0});a.room=3;tick();players.delete(a.id);assert.match(go(b,'wardVisit',{id:a.id}),/Visitando/);assert.equal(b.room,5);const g=h.ghost(b,a.id);assert.deepEqual(h.look(g).set,a.home.set);assert.equal(h.ghost(c,a.id),null,'estranho entrou');assert(!JSON.stringify(w.homes).includes('"gold"'))
 assert.match(go(b,'wardClap',{id:a.id}),/aplaudiu/);assert.match(go(b,'wardClap',{id:a.id}),/já aplaudiu/);t+=864e5;go(b,'wardClap',{id:a.id});assert.equal(h.view(b).members[0].claps,2);b.room=3;b.visiting=null;players.set(a.id,a);a.publicHome=false;assert.equal(h.ghost(b,a.id),null,'acesso após fechar visitas antes do tick');h.sync(a);assert(!w.homes[a.id]);tick();assert.match(go(b,'wardVisit',{id:a.id}),/fechada/);assert.match(go(b,'wardVisit',{id:b.id}),/fechada/)
 // Mutirão: só conta o que foi feito depois de entrar; paga uma vez.
 assert.equal(h.view(a).total,0);a.kills+=200;tick();assert.match(go(a,'wardClaim'),/não terminou/);b.gathers+=10;a.kills+=60;tick();assert(h.view(a).won);assert.equal(w.level,1);assert.match(go(b,'wardClaim'),/Ajude/);const gold=a.gold;assert.match(go(a,'wardClaim'),/200 ouro/);assert.equal(a.gold,gold+200);assert.equal(H.stock(a,'fonte'),1);assert.match(go(a,'wardClaim'),/já recebido/);assert.equal(news.length,1)
 t+=WEEK;tick();assert.equal(h.view(a).total,0);assert.equal(h.view(a).won,false);assert.equal(h.view(a).paid,false)
 // Reinício e saída: quem funda pode sair, o bairro segue; vazio, some.
 const again=homes({data:structuredClone(data),players,messages:[],stop(){},save(){},persist(){}});assert.equal(again.view(a).level,1);go(a,'wardLeave');assert.equal(w.founder,b.id);assert.match(go(b,'wardKick',{id:a.id}),/desconhecido/);go(b,'wardLeave');assert.equal(data.wards.length,0)
 for(const bad of [5,{},[null,5,{id:'x'},{id:'y',members:[{id:'q',name:'Q'}]}]])assert(homes({data:{wards:bad},players,messages:[],stop(){},save(){},persist(){}}).wards.length<=1)
}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'casa-')),DB=join(dir,'t.sqlite'),PORT=3965,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
try{
 await boot();for(const f of ['wardrobe.js','wardrobe-ui.js','home.js','home-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 const one=await post({token:null,create:{name:'Dona',job:0,race:0,skin:0,hair:0,color:0}}),two=await post({token:null,create:{name:'Vizinho',job:0,race:0,skin:0,hair:0,color:0}});await down()
 const db=new DatabaseSync(DB);db.exec("UPDATE heroes SET data=json_set(data,'$.room',5,'$.house',3,'$.publicHome',json('true'),'$.gold',2000,'$.x',0,'$.y',0)");db.close();await boot()
 const act=(q,op,o={})=>post({token:q.token,action:{op,...o}});let r=await act(one,'homeBuy',{id:'sofa'});assert.match(r.note,/comprado/);r=await act(one,'homePut',{id:'sofa',x:70,y:30});assert.match(r.note,/no lugar/);assert.equal(r.estate.home.set.length,1);await act(one,'homeFloor',{id:'marmore'});r=await act(one,'tintSet',{id:'a',i:3});assert.match(r.note,/Safira/);assert(Array.isArray(me(r).looks));r=await act(one,'wardFound',{id:'Rua do Teste'});assert.match(r.note,/fundado/)
 r=await act(two,'visit',{item:3});r=await post({token:two.token});assert.equal(r.ward.open.length,1);r=await act(two,'wardJoin',{id:r.ward.open[0].id});assert.match(r.note,/Bem-vindo/);await wait(3500);await down();await boot()
 // A dona não entrou desde o reinício: a casa ainda recebe a visita, com móvel e piso.
 r=await act(two,'wardVisit',{id:one.id});assert.match(r.note,/Visitando Dona/);assert.equal(r.estate.name,'Dona');assert.equal(r.estate.home.floor,'marmore');assert.equal(r.estate.home.set[0].k,'sofa');r=await act(two,'homeTake',{i:0});assert.match(r.note,/sua casa/);r=await act(two,'wardClap',{id:one.id});assert.match(r.note,/aplaudiu/)
 r=await act(one,'visit',{item:3});r=await act(two,'visit',{item:3});r=await post({token:two.token});const seen=r.players.find(p=>p.name==='Dona');assert.deepEqual(seen.tint,{a:3});for(const k of ['home','looks','outfits','wardMark','gold'])assert(!(k in seen),'vazou '+k)
 // Fechamento deve ser imediato e sobreviver a reinício sem esperar o tick de três segundos.
 await act(one,'visit',{item:5});r=await act(one,'publicHome');assert.match(r.note,/encerradas/);r=await act(two,'wardVisit',{id:one.id});assert.match(r.note,/fechada/);await down();await boot();r=await act(two,'wardVisit',{id:one.id});assert.match(r.note,/fechada/)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Guarda-roupa e casa: '+W.all.length+' aparências, '+W.tints.length+' tintas, '+H.list.length+' móveis, bairro, visita com dono ausente, mutirão, privacidade e reinício OK')
