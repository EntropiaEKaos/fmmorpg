// Evolução do herói: marcos, poderes dos reinos, ascensão, limite no PvP e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import './rules.js'
import './awakening.js'
import './rites.js'
import './attributes.js'
import './evolution.js'
import {strikeBonus,shelter,killBonus,stormReady,evolution} from './evolution.mjs'
for(const f of ['journal','grimoire','lands','isles','jade','terra','umbra'])await import('./'+f+'.js')
const E=rules.evolution,make=(o={})=>({id:'a',name:'a',job:0,race:1,level:60,x:0,y:0,room:0,hp:500,mp:50,xp:0,hits:0,gold:9000,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],path:-1,depth:0,practice:Array(9).fill(0),discipline:[],book:{},...o})
// Dados: 13 classes, 5 marcos, 2 nomes, tudo único dentro da classe; cada poder aponta uma raid que existe.
assert.equal(E.names.length,rules.classes.length)
for(const [j,list] of E.names.entries()){assert.equal(list.length,5,rules.classes[j][0]);for(const two of list)assert.equal(two.length,2);assert.equal(new Set(list.flat()).size,10,rules.classes[j][0])}
const {kinds}=await import('./expeditions.mjs')
for(const q of E.powers){assert(kinds[q.boss],q.boss);assert.equal(rules.realms[kinds[q.boss].realm].key,q.realm);assert(kinds[q.boss].min>1)}
// Marcos: nível, escolha única, índices forjados.
{
 const p=make({level:29});assert.match(E.choose(p,1,0),/nível 30/);assert.match(E.choose(p,0,1),/Peso do aço/);assert(E.has(p,'gume'));assert.match(E.choose(p,0,0),/já escolheu/)
 for(const [i,n] of [['0',1],[-1,0],[9,0],[1.5,0],[null,0],[0,2],[0,'1'],['length',0],['constructor',0]])assert.match(E.choose(p,i,n),/desconhecido|já escolheu/)
 p.level=60;assert.equal(E.open(p),4);p.evolve=[7,'x',null,{},1];assert.equal(E.open(p),4);assert(E.has(p,'tempestade')&&!E.has(p,'gume'))
}
// Habilidades: recarga e raio mudam no PvE e somem em área PvP. O golpe básico não muda.
{
 const p=make(),a=rules.skill(p,1,0),b=rules.skill(p,2,0);p.evolve=[null,0];const c=rules.skill(p,1,0,true);assert.equal(c.cd,Math.round(a.cd*.82));assert(c.scaling.some(s=>s.source==='Evolução'));p.evolve=[null,1];const d=rules.skill(p,2,0);assert.equal(d.radius,Math.round(b.radius*1.2));assert(d.damage>b.damage);assert.equal(rules.skill(p,0,0).damage,rules.skill(make(),0,0).damage)
 for(const o of [{x:400},{room:10},{room:14,match:'m'}])assert.equal(rules.skill({...p,...o},2,0).radius,b.radius)
}
// Dano que sai e entra.
{
 const foe={h:100,max:100},p=make({evolve:[1,null,1,1,null]});assert.equal(strikeBonus(p,foe,100,0),106);assert.equal(strikeBonus(p,{h:30,max:100},100,0),124);killBonus(p,1000);assert.equal(strikeBonus(p,foe,100,2000),121);assert.equal(strikeBonus(p,foe,100,7000),106);assert.equal(strikeBonus({...p,x:400},foe,100,2000),100)
 const q=make({evolve:[0,null,0,0,0],hp:500});assert.equal(shelter(q,100,0),92);assert.equal(shelter({...q,room:10},100,0),100);assert.equal(shelter(q,0,0),0)
 const max=rules.stats(q).hp;q.hp=Math.ceil(max*.32);const was=q.hp;shelter(q,20,1000);assert.equal(q.hp,was+Math.ceil(max*.25));q.hp=was;shelter(q,20,30000);assert.equal(q.hp,was,'fôlego repetiu cedo');shelter(q,20,62000);assert(q.hp>was)
 q.hp=40;q.breathAt=1e9;assert.equal(shelter(q,900,70000),39);assert.equal(q.guard,72000);assert(shelter(q,900,80000)>q.hp);assert.equal(shelter(q,900,251000),39)
 q.hp=10;q.mp=0;killBonus(q,0);assert.equal(q.hp,10+Math.ceil(max*.04));assert(q.mp>0)
}
// Tempestade no oitavo golpe.
{const p=make({evolve:[null,null,null,null,1]});let n=0;for(let i=0;i<16;i++)if(stormReady(p,1))n++;assert.equal(n,2);assert(!stormReady(make(),50));assert(!stormReady({...p,room:10},50))}
// Ascensão: um ponto por nível acima do 60, teto por estrela e no total.
{
 const p=make();assert.match(E.invest(p,0),/61/);p.level=63;for(let i=0;i<3;i++)assert.match(E.invest(p,2),/Ímpeto/);assert.match(E.invest(p,2),/Sem pontos/);assert.equal(strikeBonus(p,{h:9,max:9},1000,0),1015);p.level=500;for(let i=0;i<17;i++)E.invest(p,2);assert.match(E.invest(p,2),/completa/);assert.equal(E.starPoints(p),80);for(const i of ['0',9,-1,null,'length'])assert.match(E.invest(p,i),/desconhecida/)
 assert.equal(E.bonus({...p,stars:[3,3,3,3,3],x:400},0),0);assert.equal(E.bonus({...p,stars:[3,3,3,3,3],room:10},4),0);p.stars=[99,-4,'x',1e9,null];assert.equal(E.starTotal(p),40);p.level=60;assert.equal(E.bonus(p,0),0)
}
// Poderes: só com a raid vencida, com recarga, nunca no PvP; casca protege o grupo.
{
 const a=make({squad:'s'}),b=make({id:'b',squad:'s',x:100}),far=make({id:'c',squad:'s',x:-400}),alone=make({id:'d',x:20}),players=new Map([a,b,far,alone].map(p=>[p.id,p])),hits=[],saved=[],H=evolution({players,act:(p,k,s)=>{hits.push([k,s])},save:p=>saved.push(p)}),go=(op,o={})=>H.action(a,{op,...o},go.t);go.t=1e6
 assert.match(go('power'),/Escolha/);assert.match(go('powerPick',{id:'mare'}),/raid/);assert.match(go('powerPick',{id:'constructor'}),/desconhecido/);a.power='mare';assert.match(go('power'),/Escolha/)
 a.sea={trono:1,gaia:1,nihil:1};assert.match(go('powerPick',{id:'mare'}),/pronto/);const savesBefore=saved.length;assert.match(go('power'),/Maré Cheia!/);assert.equal(saved.length,savesBefore+1,'recarga precisa ser salva ao usar');assert.equal(hits[0][0],13);assert.equal(hits[0][1].radius,160);assert(hits[0][1].grimoire);assert.match(go('power'),/volta em 75/);go.t+=75000
 go('powerPick',{id:'casca'});assert.match(go('power'),/Casca/);const cap=Math.ceil(rules.stats(b).hp*.3);assert.equal(shelter(b,50,go.t+100),0);assert.equal(shelter(b,1000,go.t+100),1000-(cap-50));assert.equal(shelter(far,50,go.t+100),50);assert.equal(shelter(alone,50,go.t+100),50);assert.equal(shelter(a,50,go.t+9000),50);go.t+=75000
 go('powerPick',{id:'veu'});a.x=400;assert.match(go('power'),/PvP/);a.x=0;go('power');assert.equal(shelter(a,100,go.t+1),40);assert.equal(strikeBonus(a,{h:9,max:9},100,go.t+1),125);assert.equal(shelter(a,100,go.t+7000),100)
 go('evolve',{i:0,n:1});go('evolve',{i:1,n:1});a.at=go.t;assert.match(go('evolveReset'),/combate/);go.t+=9000;const gold=a.gold;assert.match(go('evolveReset'),/400 moedas/);assert.equal(a.gold,gold-400);assert.equal(E.open(a),5);assert.match(go('evolveReset'),/não fez/);assert(saved.length>5)
}
// Servidor de verdade: escolher, usar o poder contra monstros, reiniciar e manter.
const dir=mkdtempSync(join(tmpdir(),'evolucao-')),DB=join(dir,'t.sqlite'),PORT=3955,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(q=>q.id===d.id)
try{
 await boot();const {token}=await post({token:null,create:{name:'Ascendente',job:1,race:0,skin:0,hair:0,color:0}});await down()
 const db=new DatabaseSync(DB);db.prepare("UPDATE heroes SET data=json_set(data,'$.level',62,'$.hp',900,'$.sea',json('{\"trono\":1}'),'$.x',80,'$.y',36,'$.gx',80,'$.gy',36)").run();db.close();await boot()
 for(const f of ['evolution.js','evolution-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token,action:{op:'evolve',i:4,n:1}});assert.match(r.note,/Nova arcana/);r=await post({token,action:{op:'star',i:0}});assert.match(r.note,/Fortuna/);r=await post({token,action:{op:'powerPick',id:'mare'}});r=await post({token});const foes=r.mobs.filter(m=>m.h>0&&m.tier&&Math.hypot(m.x-me(r).x,m.y-me(r).y)<155);assert(foes.length)
 r=await post({token,action:{op:'power'}});assert.match(r.note,/Maré/);const after=(await post({token})).mobs;assert(foes.some(m=>(after.find(a=>a.id===m.id)?.h??0)<m.h),'onda não feriu ninguém')
 await down();await boot();r=await post({token});assert.deepEqual(me(r).evolve,[null,null,null,null,1]);assert.equal(me(r).stars[0],1);assert(me(r).powerAt>r.now);r=await post({token,action:{op:'power'}});assert.match(r.note,/volta em/)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Evolução: marcos, 130 nomes, poderes, ascensão, PvP protegido e reinício OK')
