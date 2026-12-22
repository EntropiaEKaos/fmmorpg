// Destino: constelações, bônus, prova de cada lado, troca, habilidades, feira, bichos, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','rifts','wild','evolution','captures','taming','nature','realmlife','masters','riddles','inner','destiny','ties','feud','wardrobe'])await import('./'+f+'.js')
const {destiny,fateStrike,fateGuard}=await import('./destiny.mjs'),{publicHero}=await import('./hero-view.mjs'),{wardDamage}=await import('./grimoire.mjs'),Z=rules.zodiac,F=rules.fate,M=F.mirror
// ---- Dados: toda estrela é alcançável e está ligada ao desenho.
const full={fauna:'f'.repeat(Math.ceil(rules.wild.all.length/4)),riddles:rules.riddles.list.map(q=>q.key),explored:rules.provinces.map((_,i)=>i),tower:{best:99},riftBest:rules.rifts.top,runs:99,sea:{trono:1,tianlong:1,gaia:1,nihil:1},wings:{own:['pano'],nests:rules.wings.nests.map(n=>n.i),air:100},essences:rules.captures.list.flatMap(q=>rules.captures.bosses(q.key).map(b=>b.boss))}
assert.equal(Z.list.length,8);assert.equal(new Set(Z.list.map(q=>q.bonus)).size,8);for(const q of Z.list){assert.equal(q.at.length,q.stars.length,q.name);assert(q.lines.flat().every(n=>q.at[n]));assert.equal(new Set(q.lines.flat()).size,q.at.length,q.name+' tem estrela solta');assert(Z.whole(full,q),q.name+' é impossível')}
assert(!rules.peakAt(M.x,M.y,100));let day=1e9;while(rules.wild.night(day))day+=5000;let night=day;while(!rules.wild.night(night))night+=5000
let t=day;const make=(o={})=>({id:'a',name:'Ana',room:0,x:M.x,y:M.y+40,level:45,job:0,race:0,hits:0,kills:0,hp:100,mp:50,gold:0,xp:0,mount:-1,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],discipline:[],practice:Array(9).fill(0),last:t,...o})
function world(...heroes){const news=[],w=destiny({players:new Map(heroes.map(p=>[p.id,p])),messages:news,earn:(p,n)=>p.xp+=n,save(){}});heroes.forEach(w.prepare);return Object.assign(w,{news})}
const go=(w,p,op,id)=>w.action(p,{op,id},t),foe=(o={})=>({tier:3,h:1000,max:1000,...o})
// ---- Constelações: acendem sozinhas, avisam uma vez, e somem do PvP.
{
 const p=make(),w=world(p);assert.deepEqual(p.lit??[],[]);p.tower={best:30};t+=5000;w.step(p,t);assert.deepEqual(p.lit,['torre']);assert.match(p.fateNote.text,/A Torre/);const at=p.fateNote.at;t+=5000;w.step(p,t);assert.equal(p.fateNote.at,at);assert.equal(fateGuard(p,100,t),97);assert.equal(wardDamage(p,100,t),97);p.x=400;p.y=0;assert.equal(fateGuard(p,100,t),100,'bônus no PvP')
 const all=make({...full,lit:Z.list.map(q=>q.key)}),v=world(all);all.lit=Z.list.map(q=>q.key);assert.equal(fateStrike(all,foe(),1000,t),1030);assert.equal(fateStrike(all,foe({elite:true}),1000,t),1080);assert.equal(v.pace(all),1.06);all.hp=10;v.killed(all,foe({xp:200,gold:100}),t);assert.equal(all.xp,6);assert.equal(all.gold,6);assert(all.hp>10);assert.equal(Z.bonus(all,'coleta'),6)
 // Lista inventada no arquivo não vale: é refeita dos feitos.
 const fake=make({lit:Z.list.map(q=>q.key),astral:true});world(fake);assert.deepEqual(fake.lit,[]);assert.equal(fake.astral,undefined)
}
// ---- Prova, voto e troca.
{
 t=day;const p=make({level:39}),w=world(p);assert.match(go(w,p,'fateTrial','luz'),/nível 40/);p.level=45;p.x+=500;assert.match(go(w,p,'fateTrial','luz'),/Vá até/);p.x-=500;assert.match(go(w,p,'fateTrial','constructor'),/desconhecido/);assert.match(go(w,p,'fateVow'),/prova/);assert.match(go(w,p,'fateTrial','luz'),/40 monstros/)
 w.killed(p,foe(),day);assert.equal(p.fate.trial.n,0,'Luz se prova à noite');w.killed(p,foe({tier:1}),night);assert.equal(p.fate.trial.n,0);for(let i=0;i<60;i++)w.killed(p,foe(),night);assert.equal(p.fate.trial.n,F.proof);assert.match(p.fateNote.text,/terminou/);assert.equal(go(w,p,'fateVow'),F.sides.luz.say);assert.equal(p.omen.k,'luz')
 for(let i=0;i<150;i++)w.killed(p,foe(),day);assert.equal(p.omen.r,1);w.killed(p,foe(),night);assert.equal(p.fate.dev,150);assert.match(go(w,p,'fateTrial','luz'),/já é/);assert.match(go(w,p,'fateTrial','sombra'),/7 dias/);t+=F.again.rest;assert.match(go(w,p,'fateTrial','sombra'),/120/);for(let i=0;i<120;i++)w.killed(p,foe(),day);assert.match(go(w,p,'fateVow'),/3000 de ouro/);assert.equal(p.omen.k,'luz');p.gold=3000;go(w,p,'fateVow');assert.equal(p.gold,0);assert.equal(p.omen.k,'sombra');assert.equal(p.fate.dev,0)
}
// ---- O que cada lado muda.
{
 t=day;const l=make({fate:{side:'luz',at:1,dev:0}}),s=make({id:'b',fate:{side:'sombra',at:1,dev:5000}}),n=make({id:'c'}),w=world(l,s,n);l.squad=n.squad='x'
 assert.equal(fateGuard(l,100,t),96);assert.equal(fateGuard(s,100,t),100);s.hp=50;assert.equal(fateStrike(s,foe(),100,t),108);assert.equal(s.hp,54);assert.equal(fateStrike(s,foe({dummy:true}),100,t),108);assert.equal(s.hp,54,'boneco cura')
 assert(rules.skill(l,3,t).heal>rules.skill(n,3,t).heal);assert(rules.skill(l,3,t).cd<rules.skill(n,3,t).cd);assert(rules.skill(s,1,t).damage>rules.skill(n,1,t).damage);const pv={...s,x:400,y:0};assert.equal(rules.skill(pv,1,t).damage,rules.skill({...n,x:400,y:0},1,t).damage)
 // Alvorada cura o grupo na mesma camada; Crepúsculo só a si.
 l.hp=n.hp=50;assert.match(go(w,l,'fateUse'),/Alvorada/);assert(l.hp>50&&n.hp>50);assert.equal(s.hp,54);assert.equal(fateGuard(n,100,t),80);assert.match(go(w,l,'fateUse'),/volta em 90/);t+=F.cooldown;n.aloft={k:'pano',room:0};n.hp=50;go(w,l,'fateUse');assert.equal(n.hp,50,'curou quem voa');go(w,s,'fateUse');assert.equal(fateStrike(s,foe(),100,t),148);t+=8001;assert.equal(fateStrike(s,foe(),100,t),108);assert.match(go(w,n,'fateUse'),/Espelho/);s.x=400;s.y=0;s.fateAt=0;assert.match(go(w,s,'fateUse'),/PvP/)
 assert.equal(F.price(l,100,day),85);assert.equal(F.price(l,100,night),100);assert.equal(F.price(s,100,night),85);assert.equal(F.price(n,100,day),100);assert(F.tread(l,true)<1&&F.tread(l,false)===1&&F.tread(s,false)<1&&F.tread(null,true)===1)
 const seen=publicHero(l);assert.equal(seen.omen.k,'luz');for(const k of ['fate','fateAt','fateNote','lit'])assert.equal(seen[k],undefined,k+' é privado')
}
for(const bad of [null,5,[],{side:'zz',dev:9},{side:'__proto__'},{side:'luz',dev:'x',at:null,trial:{side:'luz',n:5}},{trial:{side:'sombra',n:-4,need:1}}]){const p=make({fate:bad,fateAt:'x',lit:7,omen:4,astral:3}),w=world(p);if(p.fate?.trial)assert(p.fate.trial.need>=F.proof&&p.fate.trial.n===0);w.killed(p,foe(),t);w.step(p,t+9000);assert(Array.isArray(p.lit??[]))}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'destino-')),DB=join(dir,'t.sqlite'),PORT=3973,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=r=>r.players.find(p=>p.id===r.id)
try{
 await boot();const {token}=await post({token:null,create:{name:'Vigia',job:0,race:0,skin:0,hair:0,color:0}});for(const f of ['destiny.js','destiny-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);await down()
 const db=new DatabaseSync(DB),q=JSON.parse(db.prepare('SELECT data FROM heroes').get().data);Object.assign(q,{level:45,x:M.x,y:M.y+40,gx:M.x,gy:M.y+40,guard:9e15,tower:{best:30},fate:{trial:{side:'sombra',n:40,need:40}}});db.prepare('UPDATE heroes SET data=?').run(JSON.stringify(q));db.close();await boot()
 let r=await post({token});assert.deepEqual(me(r).lit,['torre']);r=await post({token,action:{op:'fateVow'}});assert.equal(me(r).omen.k,'sombra');await down();await boot();r=await post({token});assert.equal(me(r).omen.k,'sombra');r=await post({token,action:{op:'fateUse'}});assert.match(r.note,/Crepúsculo/)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Destino: 8 constelações, bônus, provas, troca, Alvorada, Crepúsculo, feira, bichos e reinício OK')
