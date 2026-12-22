// Golpes de chefe e Caminhar Junto: cobertura de chefes, captura, grau, efeitos, PvP protegido, nível ajustado e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','taming','nature','hunt','rifts','captures'])await import('./'+f+'.js')
const {captures,strikeBoost,strikeGuard}=await import('./captures.mjs'),{together,walkOut,walkIn}=await import('./together.mjs'),{expeditions}=await import('./expeditions.mjs')
const C=rules.captures,W=rules.together
// Todo colosso e chefe ensina um golpe, menos os que já dão poder de reino.
for(const c of rules.colossi)assert(C.get(C.bodies[c.body]),c.name);const raids=['rei','tianlong','gaia','punho','nihil'];for(const R of rules.realms)for(const k of Object.keys(R.giants))assert.equal(!!C.get(C.giants[k]),!raids.includes(k),k)
for(const k of Object.keys(C.giants))assert(rules.realms.some(R=>R.giants[k]),k);for(const q of C.list){assert(C.bosses(q.key).length>=3,q.name+' com poucos chefes');assert(q.power||q.heal||q.guard||q.boost)}
assert.equal(C.of({atlas:0,colossus:false}),null);assert.equal(C.of({sea:'constructor'}),null);assert.equal(C.of({sea:'rei'}),null);const z=rules.provinces.findIndex(z=>z.colossus!=null&&rules.colossi[z.colossus]);assert(C.of({atlas:z,colossus:true}))
const make=(id,o={})=>({id,name:id,job:0,race:1,level:60,room:0,x:0,y:0,hp:300,mp:20,xp:0,hits:0,gold:0,talents:[0,0,0],bag:Array(22).fill(20),pack:[],worn:[],path:-1,depth:0,practice:Array(9).fill(0),mount:-1,...o})
let t=1e9;const setup=(...list)=>{const players=new Map(list.map(p=>[p.id,p])),acts=[],xp=[];return {acts,xp,s:captures({players,act:(p,k,x)=>void acts.push(x),save(){}}),w:together({players,earn:(p,n)=>{p.xp+=n},save(){}})}}
// Captura: quem lutou e está perto, dentro do tempo, pagando.
{
 const a=make('a'),b=make('b',{x:100}),far=make('c',{x:900}),{s}=setup(a,b,far),boss={sea:'tambu',giant:true,label:'Tambú',x:0,y:0,room:0};s.hit(a,boss,t);s.hit(far,boss,t);s.killed(boss,t);assert(a.essence);assert(!b.essence);assert(!far.essence)
 a.bag[2]=3;assert.match(s.action(a,{op:'strikeTake'},t),/pede 4/);a.bag[2]=9;assert.match(s.action(a,{op:'strikeTake'},t),/aprendeu Pisada/);assert.equal(a.bag[2],5);assert.equal(C.equipped(a).key,'pisada');assert.match(s.action(a,{op:'strikeTake'},t),/Não há/)
 s.hit(a,boss,t);s.killed(boss,t);assert(!a.essence,'mesmo chefe de novo');for(const [i,k] of ['reioni','leao','rex'].entries()){s.offer(a,{sea:k,giant:true,label:k},t);assert.match(s.action(a,{op:'strikeTake'},t),i<2?/grau/:/coleção/);a.bag[2]=9}assert.equal(C.rank(a,'pisada'),3);assert.equal(C.force(a,'pisada'),1.3)
 s.offer(a,{sea:'drusa',giant:true,label:'Drusa'},t);assert.match(s.action(a,{op:'strikeTake'},t+46000),/Não há/);a.room=10;s.offer(a,{sea:'drusa',giant:true},t);assert(!a.essence)
}
// Efeitos: dano, cura do grupo, brado, cristal, carapaça e recarga; nada em PvP.
{
 const a=make('a',{squad:'g',hp:100}),b=make('b',{squad:'g',x:60,hp:100}),o=make('o',{x:50,hp:100}),{s,acts}=setup(a,b,o),all=C.list.flatMap(q=>C.bosses(q.key)[0].boss);a.essences=all;s.target(()=>({x:70,y:0}));const go=k=>{t+=41000;assert.match(s.action(a,{op:'strikePick',id:k},t),/pronto/);return s.action(a,{op:'strikeUse'},t)}
 for(const q of C.list){const n=acts.length;assert.equal(go(q.key),q.name+'!');assert.equal(acts.length-n,q.power?1:0);if(q.power)assert.equal(acts.at(-1).x,q.at==='alvo'?70:0);assert.match(s.action(a,{op:'strikeUse'},t+1),/volta em 40/);assert.match(s.action(a,{op:'strikePick',id:'sopro'},t+1),/recarga/)}
 a.hp=b.hp=o.hp=100;go('seiva');assert(a.hp>100&&b.hp>100);assert.equal(o.hp,100);go('brado');assert.equal(strikeBoost(b,100,t+10),115);assert.equal(strikeBoost(o,100,t+10),100);assert.equal(strikeBoost(b,100,t+8000),100);t+=9000
 go('prisma');assert.deepEqual([1,2,3,4].map(()=>strikeBoost(a,100,t+10)),[160,160,160,100]);go('carapaca');assert.equal(strikeGuard(a,100,t+10),65);a.room=10;assert.equal(strikeGuard(a,100,t+10),100);t+=41000;assert.match(s.action(a,{op:'strikeUse'},t),/PvP/)
 a.room=0;s.target(()=>null);s.action(a,{op:'strikePick',id:'sopro'},t);assert.match(s.action(a,{op:'strikeUse'},t),/Escolha um alvo/);assert(!(a.strikeAt>t),'gastou recarga à toa');for(const id of [null,5,'x','constructor'])assert.match(s.action(a,{op:'strikePick',id},t),/não capturou/)
}
for(const bad of [{essences:'x'},{essences:{}},{essences:['zz','tambu','tambu',null]},{strike:'zz'},{strikeAt:'x'}]){const p=make('a',bad),{s}=setup(p);s.prepare(p);C.equipped(p);assert(C.taken(p).length<=1);assert.match(s.action(p,{op:'strikeUse'},t),/Capture/)}
// Expedição oferece a essência ao vencer.
{
 const got=[],p=make('a',{room:70,x:rules.deep.gates.fenda.x,y:rules.deep.gates.fenda.y+20,last:t}),mobs=[],e=expeditions({players:new Map([['a',p]]),mobs,stop(){},save(){},earn(){},damage(){},messages:[],onWin:(p,b)=>got.push(b.sea)});e.start(p,'fenda',t,1);const r=e.runs.get(p.room)
 for(let i=0;i<4000&&!r.won;i++){t+=50;p.last=t;const q=r.props?.find(q=>!q.on);if(q&&r.stage===1){p.x=q.x;p.y=q.y}for(const m of mobs)m.h=0;e.tick(t)}assert.deepEqual(got,[r.theme.boss])
}
// Caminhar Junto: só com alguém bem abaixo, por perto, no mesmo grupo e fora do PvP.
{
 const v=make('v',{level:60,squad:'g',talents:[20,20,0]}),n=make('n',{level:10,squad:'g',x:200}),{w}=setup(v,n),tick=()=>w.tick(t+=600);tick();assert.equal(walkOut(v,100),100);assert.match(w.action(v),/ligado/);tick();assert.equal(v.walking,10);const k=walkOut(v,1000);assert(k<1000,'não ajustou: '+k);assert(walkIn(v,100)>100);assert.equal(walkOut(n,100),100);v.room=10;assert.equal(walkOut(v,1000),1000,'PvP antes do tick');assert.equal(walkIn(v,100),100,'defesa PvP antes do tick');v.room=0;w.prepare(v);w.prepare(v);assert.equal(v.walking,10,'status sumiu durante sync')
 const mine=rules.stats(v).atk*k/1000,his=rules.stats(n).atk;assert(mine<=his*1.3&&mine>=his*.9||k===150);w.killed(v,{xp:100,tier:1});assert.equal(v.xp,150);assert.equal(n.xp,25);w.killed(n,{xp:100,tier:1});assert.equal(v.xp,300);n.squad='x';w.killed(v,{xp:100,tier:1});assert.equal(v.xp,300,'XP fora do grupo antes do tick');n.squad='g'
 for(const [who,change,back] of [[n,{x:2000},{x:200}],[n,{squad:'z'},{squad:'g'}],[n,{level:55},{level:10}],[n,{down:1},{down:0}],[v,{room:10},{room:0}],[n,{room:3},{room:0}]]){Object.assign(who,change);tick();assert.equal(walkOut(v,1000),1000,JSON.stringify(change));assert(!('walking' in v));Object.assign(who,back);tick();assert.equal(v.walking,10)}
 assert.match(w.action(v),/desligado/);assert.equal(walkOut(v,1000),1000)
}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'golpe-')),DB=join(dir,'t.sqlite'),PORT=3964,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
try{
 await boot();for(const f of ['captures.js','captures-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);const {token}=await post({token:null,create:{name:'Captora',job:0,race:0,skin:0,hair:0,color:0}});await down()
 const i=rules.provinces.findIndex(z=>z.colossus!=null&&rules.colossi[z.colossus]&&z.tier===2),q=rules.provinces[i],db=new DatabaseSync(DB);db.exec("UPDATE heroes SET data=json_set(data,'$.x',"+(q.x+60)+",'$.y',"+q.y+",'$.gx',"+(q.x+60)+",'$.gy',"+q.y+",'$.level',60,'$.hp',400,'$.guard',9e15,'$.bag[2]',50,'$.bag[17]',1,'$.talents[0]',900)");db.close();await boot()
 let r=await post({token}),boss=r.mobs.find(m=>m.colossus);assert(boss,'sem colosso');await down();const db2=new DatabaseSync(DB);db2.exec("UPDATE heroes SET data=json_set(data,'$.x',"+(boss.x+45)+",'$.y',"+boss.y+",'$.gx',"+(boss.x+45)+",'$.gy',"+boss.y+",'$.guard',9e15)");db2.close();await boot()
 for(let n=0;n<200;n++){r=await post({token});boss=r.mobs.find(m=>m.colossus);if(me(r).essence)break;if(boss)await post({token,focus:boss.id,k:n%3});await wait(120)}
 assert(me(r).essence,'não ofereceu a essência');r=await post({token,action:{op:'strikeTake'}});assert.match(r.note,/aprendeu/);await down();await boot();r=await post({token,action:{op:'strikeUse'}});assert(r.note);assert.equal(me(r).essences.length,1);assert.equal(C.rank(me(r),me(r).strike),1);r=await post({token,action:{op:'walkTogether'}});assert.match(r.note,/ligado/)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Golpes de chefe: 10 golpes, '+C.list.reduce((n,q)=>n+C.bosses(q.key).length,0)+' chefes, captura, grau, efeitos, PvP protegido, Caminhar Junto e reinício OK')
