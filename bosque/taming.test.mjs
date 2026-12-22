// Companheiros: domar com comida e com desafio, crescer, habilidades, montar, raros, PvP e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','taming'])await import('./'+f+'.js')
const {taming}=await import('./taming.mjs'),{wildlife}=await import('./wild.mjs'),{shelter}=await import('./evolution.mjs')
const T=rules.tame,W=rules.wild,make=(o={})=>({id:'p',name:'Eu',job:0,race:1,level:80,room:0,x:0,y:0,hp:900,xp:0,hits:0,gold:0,talents:[0,0,0],bag:Array(22).fill(0).map((_,i)=>i===1?60:0),pack:[],worn:[],path:-1,depth:0,practice:Array(9).fill(0),mount:-1,...o})
// Regras.
for(const [way,s] of Object.entries(T.skills)){assert(W.ways[way]);assert.equal(s.rank.length,3)}assert.deepEqual(Object.keys(T.skills).sort(),Object.keys(W.ways).sort())
const riders=W.all.filter(q=>T.rideable(q.key));assert(riders.length>=15,'poucas montarias: '+riders.length);assert.deepEqual([1,5,15,25].map(lv=>T.rank({lv})),[0,1,2,3]);assert(T.size({lv:1})<.6&&T.size({lv:30})<=1.1)
// Mundo.
let dice=.1;const players=new Map(),mobs=[],hits=[],saved=[],news=[],xp=[],random=()=>(dice=(dice*7.13+.317)%1),fauna=wildlife({players,mobs,random}),stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null}
let foes=[];const act=(p,k,s)=>{const m=mobs.concat(foes).find(m=>m.id===p.target);hits.push(s.damage);if(m)m.h-=s.damage;p.summon.tx=1}
const pals=taming({players,mobs,act,stop,earn:(p,n)=>xp.push(n),save:p=>saved.push(p),messages:news,fauna})
let t=9e7+90000*2;while(W.night(t))t+=5000
const hero=make();players.set('p',hero);const go=(op,o={})=>pals.action(hero,{op,...o},t),run=(ms,each)=>{for(const end=t+ms;t<end;){t+=50;fauna.tick(t);for(const m of mobs)if(m.h<=0&&t>m.respawn)m.h=m.max;pals.step(hero,t);each?.()}}
const pick=(way,test=()=>true)=>mobs.find(m=>m.way===way&&!m.cub&&!W.get(m.sea).hour&&m.atlas!=null&&test(m)),visit=(m,dx=60)=>Object.assign(hero,{room:m.room||0,x:m.x+dx,y:m.y,flash:0,target:null})
// Manso: parado, três porções; mexer ou apanhar espanta.
{
 const m=pick('m');visit(m);assert.match(go('tame',{id:m.id}),/Fique parado/);assert.equal(m.held,'p');assert.match(go('tame',{id:m.id}),/já está domando/);run(3000);assert(Math.hypot(m.x-hero.x,m.y-hero.y)<60,'não veio');assert.equal(hero.bag[1],58);hero.x+=30;run(100);assert(!hero.taming&&!m.held);assert.match(hero.tameNote.text,/mexeu/);assert.match(go('tame',{id:m.id}),/Espere/)
 run(5000);visit(m);go('tame',{id:m.id});run(500);hero.flash=t;run(100);assert.match(hero.tameNote.text,/briga/);run(5000)
 visit(m);const herbs=hero.bag[1];go('tame',{id:m.id});run(8000);assert.equal(hero.beasts.length,1);assert.equal(hero.bag[1],herbs-6);assert.equal(hero.beasts[0].key,m.sea);assert.equal(hero.beast,0);assert.equal(hero.pal.key,m.sea);assert.equal(m.h,0);assert(m.respawn>t+50000);assert(xp.length);assert(saved.length)
}
// Recusas.
{
 for(const id of [null,5,'x','constructor',{}])assert.match(go('tame',{id}),/Nenhum animal/);const cub=mobs.find(m=>m.cub&&m.atlas!=null);visit(cub);assert.match(go('tame',{id:cub.id}),/Filhote/)
 const m=pick('m',m=>m.h>0);visit(m,300);assert.match(go('tame',{id:m.id}),/mais perto/);visit(m);hero.level=1;assert.match(go('tame',{id:m.id}),/pede nível/);hero.level=80;hero.bag[1]=5;assert.match(go('tame',{id:m.id}),/Leve 6 ervas/);hero.bag[1]=300
 const beasts=hero.beasts;hero.beasts=Array(12).fill(beasts[0]);assert.match(go('tame',{id:m.id}),/cheio/);hero.beasts=beasts;const h=pick('t');visit(h,120);run(200);assert.match(go('tame',{id:h.id}),/escondido/)
}
// Caçador: só enfraquecido, e continua brigando durante os 5 s.
{
 const m=pick('h');visit(m,90);run(200);assert.match(go('tame',{id:m.id}),/Enfraqueça/);m.h=Math.floor(m.max*.3);visit(m,90);assert.match(go('tame',{id:m.id}),/firme/);let fought=false;run(4800,()=>{fought||=!m.meek;Object.assign(hero,{x:m.x+80,y:m.y})});assert(fought);assert.equal(hero.beasts.length,1);run(400,()=>Object.assign(hero,{x:m.x+80,y:m.y}));assert.equal(hero.beasts.length,2);assert.equal(hero.beasts[1].key,m.sea);assert.equal(hero.beast,0)
}
// Golpe: só quem luta, só no alvo, só fora do PvP; bônus cresce com o nível.
{
 foes=[{id:'f',room:0,x:hero.x+40,y:hero.y,h:1e6,max:1e6,tier:2}];mobs.push(foes[0]);hero.target='f';const fight=ms=>{hits.length=0;run(ms,()=>{hero.at=t;foes[0].x=hero.x+40;foes[0].y=hero.y});return hits.slice()}
 assert.equal(fight(6000).length,0,'manso não luta');assert.match(go('palCall',{i:1}),/veio/);const weak=fight(6000);assert(weak.length>=2&&weak.length<=3);hero.beasts[1].lv=30;const strong=fight(6000);assert(strong[0]>weak[0]*3);assert(!hero.summon);hero.x=400;assert.equal(fight(3000).length,0);hero.x=-3000;foes[0].h=0;assert.equal(fight(3000).length,0);foes[0].h=1e6
 hero.beasts.push({key:pick('t').sea,lv:5,xp:0});go('palCall',{i:2});foes[0].id=hero.target='g';const jump=fight(8000);assert(jump[0]>jump[1]*1.8);hero.beasts.push({key:pick('r').sea,lv:5,xp:0});go('palCall',{i:3});foes[0].root=0;fight(3000);assert(foes[0].root>t-3000);foes[0].name='Chefe';foes[0].root=0;fight(24000);assert.equal(foes[0].root,0);mobs.pop();hero.target=null
}
// Ajuda passiva: escudo, faro, fartura; nada no PvP.
{
 hero.beasts.push({key:pick('b').sea,lv:25,xp:0},{key:pick('c').sea,lv:15,xp:0});hero.room=0;hero.x=-3000;hero.y=2000;go('palCall',{i:4});assert.equal(shelter(hero,100,t),90);hero.x=400;assert.equal(shelter(hero,100,t),100);hero.x=-3000;go('palCall',{i:5});assert.equal(T.bonus(hero,'c'),7);assert.equal(T.bonus(hero,'b'),0);assert.equal(shelter(hero,100,t),100)
}
// Crescer, alimentar, montar, soltar.
{
 const big=riders[0].key,small=W.all.find(q=>q.spec.includes('mini')).key;hero.beasts=[{key:big,lv:9,xp:T.need(9)-1},{key:small,lv:20,xp:0}];hero.beast=0;delete hero.pal;run(50);assert.match(go('palRide'),/nível 10/);pals.killed(hero);assert.equal(hero.beasts[0].lv,10);assert.equal(hero.pal.lv,10);hero.mount=0;assert.match(go('palRide'),/montou/);assert.equal(hero.mount,-1);assert(T.riding(hero)&&T.speed(hero.pal)>6)
 hero.x=400;assert(!T.riding(hero));run(50);assert(!hero.pal.ride);assert.match(go('palRide'),/não dá/);hero.x=-3000;go('palRide');hero.room=rules.realmTools.EXPEDITION;run(50);assert(!hero.pal.ride);hero.room=0;go('palCall',{i:1});assert.match(go('palRide'),/não carrega/)
 hero.bag[1]=6;assert.match(go('palFeed',{i:0}),/experiência/);go('palFeed',{i:0});assert.match(go('palFeed',{i:0}),/Faltam/);hero.beasts[0].lv=30;assert.match(go('palFeed',{i:0}),/máximo/);assert.match(go('palFree',{i:0}),/voltou/);assert.equal(hero.beasts.length,1);assert.equal(hero.beast,0);assert.equal(hero.pal.key,small);assert.match(go('palCall',{i:-1}),/descansar/);assert(!hero.pal)
 for(const i of ['0',9,-2,null,'length'])for(const op of ['palCall','palFeed','palFree'])assert.match(go(op,{i}),/desconhecido/)
}
// Raros nascem de vez em quando, mais fortes, e continuam raros depois de domados.
{
 const m=pick('m',m=>m.h>0&&!m.rare),s=fauna.minds.get(m),base=m.max;visit(m,-300);m.h=0;m.respawn=t+1e5;run(200);s.lucky=true;m.respawn=t;run(300);assert(m.rare);assert.equal(m.max,Math.ceil(base*1.6));visit(m);hero.beasts=[];hero.beast=null;hero.bag[1]=30;go('tame',{id:m.id});run(8000);assert(hero.beasts[0]?.rare,hero.tameNote.text);assert(hero.pal.rare);assert(news.some(n=>/raro/.test(n)));m.respawn=t;run(300);if(!m.rare)assert.equal(m.max,base)
}
// Dados estranhos.
{const p=make({beasts:[{key:'constructor',lv:5},{key:W.all[0].key,lv:'x',xp:NaN},null,{key:W.all[1].key,lv:999,xp:-4}],beast:7});pals.prepare(p);assert.deepEqual(p.beasts,[{key:W.all[0].key,lv:1,xp:0},{key:W.all[1].key,lv:30,xp:0}]);assert.equal(p.beast,null);const q=make({beasts:'oi',beast:0});pals.prepare(q);assert.deepEqual(q.beasts,[])}
// Servidor de verdade: domar um manso e manter depois de reiniciar.
const dir=mkdtempSync(join(tmpdir(),'domar-')),DB=join(dir,'t.sqlite'),PORT=3957,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(q=>q.id===d.id)
try{
 const g=fauna.groups.find(g=>g.atlas!=null&&!g.zone.village&&g.own.some(m=>m.way==='m'&&!W.get(m.sea).hour)&&g.own.every(m=>m.way!=='h'&&m.way!=='r')),m=g.own.find(m=>m.way==='m'),[x,y]=fauna.minds.get(m).home
 await boot();const {token}=await post({token:null,create:{name:'Domador',job:0,race:0,skin:0,hair:0,color:0}});await down()
 const db=new DatabaseSync(DB);db.prepare("UPDATE heroes SET data=json_set(data,'$.x',?,'$.y',?,'$.gx',?,'$.gy',?,'$.level',80,'$.hp',9000,'$.bag[1]',90)").run(x+110,y,x+110,y);db.close();await boot()
 for(const f of ['taming.js','taming-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r,ok=false;for(let k=0;k<14&&!ok;k++){r=await post({token});const a=r.mobs.filter(a=>a.way==='m'&&!a.cub&&a.h>0).sort((a,b)=>Math.hypot(a.x-me(r).x,a.y-me(r).y)-Math.hypot(b.x-me(r).x,b.y-me(r).y))[0];if(a&&Math.hypot(a.x-me(r).x,a.y-me(r).y)<=T.range)await post({token,action:{op:'tame',id:a.id}});else if(a)await post({token,x:a.x+90,y:a.y});for(let i=0;i<42&&!ok;i++){r=await post({token});ok=!!me(r).beasts?.length;await wait(200);if(!me(r).taming&&i>8)break}}
 assert(ok,'não domou: '+me(r).tameNote?.text);assert(me(r).pal);await down();await boot();r=await post({token});assert.equal(me(r).beasts.length,1);assert.equal(me(r).pal.key,me(r).beasts[0].key)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Companheiros: '+riders.length+' montarias, comida, desafio, habilidades, crescimento, raros, PvP protegido e reinício OK')
