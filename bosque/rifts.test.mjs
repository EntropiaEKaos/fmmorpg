// Fendas e aliados: dados, graus, tarefas, mudanças, prêmio, laço, salário e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','grimoire','lands','isles','jade','terra','umbra','mountains','deep','sky','wings'])await import('./'+f+'.js')
const {expeditions}=await import('./expeditions.mjs'),S=rules.deep,G=rules.rifts,A=rules.allies,DAY=864e5,WEEK=7*DAY,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
// ---- Dados.
for(const z of G.themes){assert(S.islands[z.isle]);assert(z.crew.every(k=>S.creatures[k]));assert(S.giants[z.boss]);assert.equal(z.moves.length,3)}
for(let g=1;g<G.top;g++){const a=G.foe(g),b=G.foe(g+1);assert(b.hp>a.hp&&b.boss>a.boss&&b.power>a.power&&G.prize(g+1).xp>G.prize(g).xp);assert.notEqual(G.theme(g,0),G.theme(g,DAY))}
assert.deepEqual([1,2,3,5,6,8,9,12].map(G.count),[0,0,1,1,2,2,3,3]);assert.equal(new Set(G.twist(12,9*WEEK)).size,3);assert.notDeepEqual(G.twist(3,0),G.twist(3,WEEK))
{const g=S.gates.fenda;for(const [x,y] of [[g.x,g.y],[g.x,g.y+44]])assert(S.solid(x,y));assert(S.buildings.every(([,x,y,w,h])=>Math.abs(x-g.x)>w+30||Math.abs(y-g.y)>h+20));assert(S.mouths.every(m=>Math.hypot(m.exit[0]-g.x,m.exit[1]-g.y)>150));assert(S.tunnels.every(q=>!rules.realmTools.segment(g.x,g.y,q.line)))}
for(let i=0;i<20;i++)assert.equal(rules.realm(rules.realmTools.runRoom(i*7,i%5)),rules.realms[i%5]);assert.equal(rules.realm(2000000+4*9+1),rules.jade)
// ---- Partidas.
let T=30000*DAY+1000
const make=(id,o={})=>({id,name:id,room:70,x:S.gates.fenda.x,y:S.gates.fenda.y+40,gold:9000,level:30,job:0,race:0,xp:0,hits:0,kills:0,hp:340,mp:100,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],book:{},last:T,practice:Array(9).fill(0),discipline:[],...o})
const setup=(random,...heroes)=>{const players=new Map(heroes.map(p=>[p.id,p])),mobs=[],hurt=[],messages=[],exp=expeditions({players,mobs,stop:p=>{p.gx=p.x;p.gy=p.y},save(){},earn:(p,n)=>p.xp+=n,messages,random,leader:p=>heroes[0].id,damage(p,n){hurt.push(n)}})
 return {mobs,hurt,messages,exp,run(ms,each){for(const end=T+ms;T<end;){T+=50;for(const p of heroes)p.last=T;exp.tick(T);if(each?.()===false)return}}}}
const finish=(w,p)=>{const r=w.exp.runs.get(p.room);w.run(60000,()=>{if(r.won)return false;const q=r.stage===1&&r.props?.find(q=>!q.on);if(q){p.x=q.x;p.y=q.y}for(const m of w.mobs)if(m.room===r.room&&m.h>0&&!m.shield)m.h=0});assert(r.won);return r}
const seen={tasks:new Set(),themes:new Set()}
for(let g=1;g<=12;g++)for(let k=0;k<4;k++){
 T=(30000+g+k*3)*DAY+500;const p=make('a',{riftBest:g-1,level:8+g*5}),w=setup(Math.random,p);assert.match(w.exp.start(p,'fenda',T,g),/grau/);const r=w.exp.runs.get(p.room);assert(r);seen.themes.add(r.theme.name)
 let cool=0,most=0;w.run(G.limit-1000,()=>{
  if(r.won||p.room===70)return false
  const foes=w.mobs.filter(m=>m.room===p.room&&m.h>0&&!m.shield);for(const m of foes)assert(S.halls[r.hall].open(m.x,m.y),m.label+' fora do salão '+r.hall);most=Math.max(most,r.hazards.length)
  if(r.task)seen.tasks.add(r.task);const q=r.stage===1&&r.props?.find(q=>!q.on);if(q){p.x=q.x;p.y=q.y}
  if(T>=cool&&foes[0]){cool=T+600;foes[0].h-=90*1.15**g}for(const h of r.hazards)assert(Number.isFinite(h.x)&&Number.isFinite(h.at)&&h.at-h.start>=700)
 })
 assert(r.won,'grau '+g+' '+r.theme.name+' não terminou, etapa '+r.stage);assert.equal(p.riftBest,g);assert.equal(p.gold,9000+G.prize(g).gold);assert.equal(p.pack.length,1);assert.equal(p.runs,1);assert(most<60)
}
assert.equal(seen.tasks.size,2);assert(seen.themes.size>=6)
// Recusas, e prêmio menor na repetição do mesmo grau.
{
 const p=make('a',{level:7}),w=setup(()=>.4,p),go=(g=1)=>w.exp.start(p,'fenda',T,g);assert.match(go(),/nível 8/);p.level=9;for(const g of [null,0,13,1.5,'1'])assert.match(go(g),/grau/);assert.match(go(2),/grau 1 antes/)
 p.riftBest=3;p.sea={fendaDay:Math.floor(T/DAY),fenda:3};const gold=p.gold;go(2);finish(w,p);assert.equal(p.gold,gold+Math.round(G.prize(2).gold*.35));assert.equal(p.pack.length,0);assert.equal(p.riftBest,3)
}
// Mudanças: esporos estouram, eco repete.
{
 T=30000*DAY+1000;const p=make('a',{riftBest:11,hp:1e6}),w=setup(()=>.4,p);w.exp.start(p,'fenda',T,12);const r=w.exp.runs.get(p.room);assert.equal(r.twists.length,3);w.run(200);w.mobs.find(m=>m.room===p.room).h=0;w.run(100);assert(r.hazards.length>0,'sem esporo')
 for(const m of w.mobs)m.h=0;w.run(100);for(const m of w.mobs)m.h=0;w.run(100);assert.equal(r.stage,1);let echo=false;w.run(60000,()=>{if(r.stage===2){echo||=!!r.echo;return !echo}const q=r.props?.find(q=>!q.on);if(q){p.x=q.x;p.y=q.y}for(const m of w.mobs)m.h=0});assert(echo,'sem eco')
}
// Aliados: escolha, salário, limite, luta, desvio, cura, queda e laço.
{
 T=30000*DAY+1000;const p=make('a',{level:30}),w=setup(Math.random,p);for(const id of [null,5,'x','constructor'])assert.match(w.exp.ally(p,id),/desconhecido/)
 w.exp.ally(p,'brasa');w.exp.ally(p,'aurea');assert.match(w.exp.ally(p,'nina'),/dois/);assert.deepEqual(A.hired(p),['brasa','aurea']);p.gold=100;assert.match(w.exp.start(p,'fenda',T,1),/160 moedas/);assert.equal(p.gold,100);p.gold=200;assert.match(w.exp.start(p,'fenda',T,1),/2 aliados/);assert.equal(p.gold,40)
 const r=w.exp.runs.get(p.room),[tank,heal]=r.allies;assert.equal(r.allies.length,2);p.hp=80;w.run(9000);assert(p.hp>80,'não curou');const full=w.mobs.filter(m=>m.room===p.room).reduce((n,m)=>n+Math.max(0,m.h),0);assert(full<4*G.foe(1).hp*1.6,'não lutaram')
 for(const a of r.allies)assert(S.halls[r.hall].open(a.x,a.y))
 // Sozinho com aliados: quem fica parado ainda recebe ajuda, mas o prêmio depende do herói vivo.
 tank.hp=0;w.run(200);assert(tank.down);w.run(15200);assert(!tank.down&&tank.hp>0)
 finish(w,p);assert.deepEqual(p.bonds,{brasa:1,aurea:1});p.bonds.brasa=50;assert.equal(A.bond(p,'brasa'),5);assert.equal(A.power(p,'brasa'),1.3)
 w.exp.leave(p);assert.equal(p.room,70);assert.equal(w.exp.allies(p).length,0)
}
// Desvio: a maioria dos golpes comuns não pega um aliado saudável.
{
 T=30000*DAY+1000;const p=make('a',{hired:['nina']}),w=setup(Math.random,p);w.exp.start(p,'fenda',T,1);const r=w.exp.runs.get(p.room),a=r.allies[0];for(const m of w.mobs)m.power=0;let hit=0;for(let i=0;i<30;i++){a.hp=a.full;a.down=0;for(const m of w.mobs)m.h=m.max;r.hazards.push({id:9e5+i,start:T,at:T+1400,x:a.x,y:a.y,radius:38,element:0,damage:50});w.run(1450);if(a.hp<a.full-40)hit++}assert(hit<8,'desviou pouco: '+hit)
}
// Aliado completa a raid que pede dois; grupo de três não leva ninguém.
{
 T=30000*DAY+1000;const I=rules.isles.gates.trono,p=make('a',{room:30,x:I.x,y:I.y+40,level:40,sea:{galeao:1}}),w=setup(()=>.4,p);assert.match(w.exp.start(p,'trono',T),/2 a 12/);p.hired=['corvo'];assert.match(w.exp.start(p,'trono',T),/1 aliado/);const r=w.exp.runs.get(p.room);assert(Math.abs(r.boss.max-36000*1.12)<2)
 const team=['a','b','c'].map(id=>make(id,{squad:'g',hired:['nina','aurea']})),q=setup(()=>.4,...team);q.exp.start(team[0],'fenda',T,1);assert.equal(q.exp.runs.get(team[0].room).allies.length,0);assert.equal(team[0].gold,9000)
}
for(const bad of [5,'x',{0:'nina'},['nina','nina','zz',null]])assert(A.hired({hired:bad}).length<=1);assert.equal(A.wins({bonds:5},'nina'),0);assert.equal(G.best({riftBest:'zz'}),0)
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'fenda-')),DB=join(dir,'t.sqlite'),PORT=3963,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
try{
 await boot();for(const f of ['rifts.js','rifts-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);const {token}=await post({token:null,create:{name:'Fendeira',job:0,race:0,skin:0,hair:0,color:0}});await down()
 const db=new DatabaseSync(DB),g=S.gates.fenda;for(const [k,v] of Object.entries({room:70,x:g.x,y:g.y+40,gx:g.x,gy:g.y+40,level:20,hp:290,gold:500}))db.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);db.close();await boot()
 let r=await post({token,action:{op:'allyPick',id:'brasa'}});assert.match(r.note,/Brasa/);r=await post({token,action:{op:'expStart',id:'fenda',n:1}});assert.match(r.note,/grau 1/);assert.equal(r.isle.run.grade,1);await wait(600);r=await post({token})
 const ally=r.players.find(a=>a.ally==='escudo');assert(ally&&ally.hp>0&&ally.maxHp>=ally.hp);assert.equal(r.players.length,2);assert(!('hired' in ally));await down();await boot();r=await post({token});assert.equal(me(r).room,70);assert.equal(r.players.length,1)
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Fendas e aliados: 12 graus, 8 temas, duas tarefas, mudanças, prêmio, salário, desvio, cura, laço e reinício OK')
