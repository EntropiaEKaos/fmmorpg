// Montanhas e Profundezas: serras, desvio, bocas, túneis, vagonetes, bichos, eventos, missões, arte e servidor de verdade.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','journal','lands','mountains','isles','jade','terra','umbra','deep','sky','wings','wild'])await import('./'+f+'.js')
const {realmsWorld,eventAt}=await import('./isles.mjs'),{expeditions}=await import('./expeditions.mjs'),{populate}=await import('./atlas.mjs'),{wildlife}=await import('./wild.mjs')
const S=rules.deep,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
// ---- Montanhas: não cobrem nada do que já existia, e sempre dá para passar entre elas.
{
 const mobs=[],nodes=[];populate(mobs,nodes);wildlife({players:new Map(),mobs});assert.equal(rules.mountains.length,10);assert.equal(rules.peaks.length,48)
 for(const m of [...mobs,...nodes])if(!m.room)assert(!rules.peakAt(m.x,m.y,12),'na montanha: '+m.id)
 for(const z of rules.lands){assert(!rules.peakAt(z.x,z.y,90),z.name);assert(!rules.peakAt(z.monument.x,z.monument.y,40),z.monument.name)}
 for(const r of rules.routes)if(!r.from)assert(!rules.peakAt(r.x,r.y,60));for(const R of rules.realms)for(const g of rules.doors(R)){assert(!g.room);assert(!rules.peakAt(...g.back),'sai dentro da pedra: '+g.name)}
 for(const a of rules.peaks)for(const b of rules.peaks)if(a!==b)for(let i=0;i<48;i++){const t=i*.131;assert(!(((a.x+a.rx*Math.cos(t)-b.x)/(b.rx+36))**2+((a.y+a.ry*Math.sin(t)-b.y)/(b.ry+36))**2<1),'passo fechado')}
 // A margem de colisão também precisa funcionar nas fronteiras dos quadrantes.
 for(const q of rules.peaks)for(const margin of [0,14,30,60,90,120])for(let a=0;a<Math.PI*2;a+=.04){const x=q.x+(q.rx+margin-.01)*Math.cos(a),y=q.y+(q.ry+margin-.01)*Math.sin(a);assert(rules.peakAt(x,y,margin),'margem ignorada '+q.id)}
 assert.equal(rules.peakAt(0,0),null)
}
// O mesmo passo do servidor: quem anda em linha reta contorna qualquer maciço, de qualquer lado.
const stroll=(x,y,gx,gy,speed=4,max=700)=>{
 for(let n=0;n<max;n++){let dx=gx-x,dy=gy-y,s=speed/Math.max(speed,Math.hypot(dx,dy));if(Math.hypot(dx,dy)<1)return {x,y,n,ok:true};const wall=rules.peakAt(x+dx*s,y+dy*s);if(wall){const [u,v]=rules.peakSlide(wall,x,y,gx,gy);dx=u*speed;dy=v*speed;s=1;if(!dx&&!dy)return {x,y,n,stop:true}}if(!rules.peakAt(x+dx*s,y))x+=dx*s;if(!rules.peakAt(x,y+dy*s))y+=dy*s;assert(!rules.peakAt(x,y))}
 return {x,y,n:max}
}
for(const q of rules.peaks)for(const speed of [4,9])for(let i=0;i<12;i++){
 const t=i*.5236+.03,at=(k,o=0)=>[q.x+(q.rx+k)*Math.cos(t+o),q.y+(q.ry+k)*Math.sin(t+o)],from=at(30),to=at(30,Math.PI+.02);assert(stroll(...from,...to,speed).ok,'preso na montanha '+q.id+' lado '+i)
 const end=stroll(...from,q.x,q.y,speed);assert(end.stop||end.n<700,'não para na base')
}
// ---- Geometria do subterrâneo.
assert.equal(S.islands.length,25);assert.equal(Object.keys(S.creatures).filter(k=>S.creatures[k]&&!rules.wild.get(k)).length,48);assert.equal(Object.keys(S.giants).length,10);assert.equal(rules.realms[S.index],S)
const flood=from=>{const seen=new Set(),q=[from];while(q.length){const [a,b]=q.pop(),k=a+','+b;if(seen.has(k)||!S.solid(a,b))continue;seen.add(k);q.push([a+10,b],[a-10,b],[a,b+10],[a,b-10])}return [...seen].map(k=>k.split(',').map(Number))}
const land=flood(S.dock.land),reach=(x,y)=>S.solid(x,y)&&land.some(([a,b])=>Math.hypot(a-x,b-y)<13)
for(const z of S.islands){assert(reach(z.x+30,z.y+60),z.name);assert.equal(S.near(z.x,z.y),z);assert.equal(S.at(z.x+30,z.y+60),z)}
for(const [x,y] of [...S.mouths.flatMap(m=>[m.exit,m.land]),...S.ferries.flatMap(f=>[f.from,f.to]),...S.treasures.map(t=>[t.x,t.y]),...S.folk.flatMap(n=>[...n.day,...n.night])])assert(reach(x,y),x+','+y)
assert.equal(S.at(3000,3000),null);assert(!S.solid(5000,0)&&!S.solid(-5000,0)&&!S.solid(0,9000)&&!S.solid(NaN,0));assert.equal(new Set(S.treasures.map(t=>t.isle)).size,24)
for(const n of S.folk){let o=S.folkAt(n,0);for(let t=200;t<S.day*4;t+=200){const q=S.folkAt(n,t);assert(dist(q,o)<20,n.name);o=q}}
for(let k=0;k<400;k++)for(const q of S.lightsAt(k))assert(S.solid(q.x,q.y))
// Quanto mais ao sul, mais fundo: a boca e o salão ficam do mesmo lado, e o nível acompanha.
for(const m of S.mouths.slice(1)){assert(rules.inSouth(m.x,m.y));assert.equal(m.level,S.islands[m.isle].level)}assert.deepEqual(S.mouths.map(m=>m.level),[...S.mouths.map(m=>m.level)].sort((a,b)=>a-b));assert(S.islands.every((z,i)=>!i||S.islands.every(o=>!o.i||o.row<=z.row||o.tier>z.tier)))
// ---- Mundo com relógio controlado.
let T=480000*8000+1000
const stop=p=>{p.gx=p.x;p.gy=p.y;p.auto=null}
const make=(id,o={})=>({id,name:id,room:70,x:S.port.x,y:S.port.y,gold:900,level:50,job:0,race:0,xp:0,hits:0,kills:0,hp:600,mp:100,talents:[0,0,0],bag:Array(22).fill(0),pack:[],worn:[],book:{},last:T,practice:Array(9).fill(0),discipline:[],...o})
const setup=(random,...heroes)=>{
 const players=new Map(heroes.map(p=>[p.id,p])),mobs=[],nodes=[],messages=[],earn=(p,n)=>p.xp+=n,save=()=>{},exp=expeditions({players,mobs,stop,save,earn,messages,random,damage(){}})
 const world=realmsWorld({players,mobs,nodes,messages,stop,save,earn,expeditions:exp,random})
 return {players,mobs,nodes,messages,world,run(ms,step=100){for(const end=T+ms;T<end;){T+=step;for(const p of players.values()){p.last=T;p.hp=1e6;world.step(p,T)}world.tick(T)}}}
}
// Cada boca pede o próprio nível, leva ao próprio salão e devolve para o mesmo lugar.
for(const m of S.mouths){
 const p=make('a',{room:0,x:m.x,y:m.y,level:m.level-1}),{world}=setup(()=>.4,p),go=()=>world.action(p,{op:'passage',r:4},T)
 assert.match(go(),new RegExp('nível '+m.level));p.level++;p.x+=200;assert.match(go(),/Aproxime/);p.x-=200;p.target='m';p.at=T-1000;assert.match(go(),/briga/);p.target=null
 assert(go().includes(S.islands[m.isle].name));assert.equal(p.room,70);assert.equal(S.near(p.x,p.y).i,m.isle);[p.x,p.y]=m.exit;assert(go().includes(m.name));assert.equal(p.room,0);assert.deepEqual([p.x,p.y],m.back)
}
// Atravessar por baixo: entra por uma boca e sai por outra.
{const p=make('a',{room:0,x:S.mouths[5].x,y:S.mouths[5].y}),{world}=setup(()=>.4,p);world.action(p,{op:'passage',r:4},T);[p.x,p.y]=S.mouths[8].exit;assert(world.action(p,{op:'passage',r:4},T).includes(S.mouths[8].name));assert.deepEqual([p.x,p.y],S.mouths[8].back)}
// Vagonete 1 passa perto da Boca do Vento durante a viagem. Não deve permitir trocar de sala em movimento.
{const p=make('a'),w=setup(()=>.4,p),f=S.ferries[1],g=S.mouths[4];[p.x,p.y]=f.from;assert.match(w.world.action(p,{op:'row',i:f.i},T),/vagonete/);let near=false;while(p.rowing){w.run(100);if(p.rowing&&Math.hypot(p.x-g.exit[0],p.y-g.exit[1])<=70){near=true;assert.match(w.world.action(p,{op:'passage',r:4},T),/fim da travessia/);assert.equal(p.room,70)}}assert(near);assert(Math.hypot(p.x-f.to[0],p.y-f.to[1])<1)}
for(const f of S.ferries){const p=make('a'),w=setup(()=>.4,p);[p.x,p.y]=f.from;assert.match(w.world.action(p,{op:'row',i:f.i},T),/vagonete/);assert(p.rowing);w.run(16000);assert(!p.rowing,'vagonete lento');assert(Math.hypot(p.x-f.to[0],p.y-f.to[1])<1)}
{
 const p=make('a'),w=setup(Math.random,p),herd=w.world.worlds[4].herd;assert(herd.length>=194,'bichos: '+herd.length);assert.equal(new Set([...w.mobs,...w.nodes].map(a=>a.id)).size,w.mobs.length+w.nodes.length)
 for(const m of herd){assert(S.solid(m.x,m.y));assert(dist(m,S.haven)>250);for(const g of S.mouths)assert(Math.hypot(g.exit[0]-m.x,g.exit[1]-m.y)>=100||m.giant,m.label+' na saída')}for(const n of w.nodes.filter(n=>n.room===70))assert(S.solid(n.x,n.y))
 for(const m of herd.filter((_,i)=>i%5===0)){p.x=m.x+60;p.y=m.y;w.run(1200);assert(S.solid(m.x,m.y),m.label+' entrou na parede')}
}
// Eventos.
{
 assert.deepEqual([0,1,2,3].map(i=>eventAt(480000*(8000+i),S).kind),['soterrados','saque','feira','breu']);T=480000*8000+1000
 const p=make('a'),w=setup(()=>.4,p);S.lightsAt(8000).forEach((q,i)=>{Object.assign(p,{x:q.x,y:q.y});assert.match(w.world.action(p,{op:'isleLight',i},T),i<7?/resgatado/:/a salvo/)});assert.equal(p.gold,1060)
 for(const n of [8001,8003]){T=480000*n+1000;const z=S.islands[eventAt(T,S).isle];Object.assign(p,{x:z.x,y:z.y});w.run(300);const crew=w.mobs.filter(m=>m.event===n&&m.room===70);assert(crew.length>=6,n+': '+crew.length);assert(crew.some(m=>m.giant));const gold=p.gold;for(const m of crew)m.h=0;w.run(300);assert(p.gold>gold,'sem prêmio');T+=300000;w.run(300);assert(!w.mobs.some(m=>m.event===n&&m.room===70))}
}
// Missões e veios.
{
 T=480000*8000+1000;const p=make('a'),{world}=setup(()=>.4,p),at=id=>{const q=S.folkAt(S.folk.find(n=>n.id===id),T);p.x=q.x;p.y=q.y},give=()=>{at('lume');return world.action(p,{op:'isleQuest'},T)}
 for(const q of S.quests)if(q.kill)assert([...Object.values(S.creatures),...Object.values(S.giants)].some(a=>a[0]===q.kill),q.kill)
 assert.match(give(),/Ainda falta/);for(const id of ['trilho','ferrugem','granito']){at(id);world.action(p,{op:'isleTalk',id},T)}assert.match(give(),/escuro/);p.book['Kobold catador']=8;assert.match(give(),/Mãos/)
 for(const s of S.treasures.slice(0,6)){p.x=s.x;p.y=s.y;assert.match(world.action(p,{op:'isleDig',i:s.i},T),/Veio raro/)}assert.match(world.action(p,{op:'isleDig',i:5},T),/já tirou/);assert.match(give(),/Cada salão/);p.book['Leviatã Cego']=1;assert.match(give(),/nada no escuro/);p.book['Autômato a vapor']=8;assert.match(give(),/anões/);p.book['Titã da Montanha']=1;assert.match(give(),/Coração de Pedra/);assert(p.deepTitle);assert.match(give(),/lenda/)
 for(const bad of ['x',-1,99,null,{}])assert.match(world.action(p,{op:'isleDig',i:bad},T),/perto do veio/)
}
// ---- Arte.
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8'),art=file('deep-art.js'),scene=file('lands-scene.js')+art+file('umbra-art.js')+file('terra-art.js')+file('jade-art.js')+file('isles-art.js'),lands=file('lands-draw.js')
const has=(text,name,why)=>assert(new RegExp('^\\s+'+name+'\\(d','m').test(text),why+' sem desenho: '+name)
for(const [k,a] of [...Object.entries(S.creatures),...Object.entries(S.giants)])if(a[1]!=='bicho')has(art,a[1],'Corpo de '+k)
for(const z of S.islands){for(const n of z.props)assert(new RegExp('^\\s+'+n+'\\(d,A','m').test(scene),'Objeto sem desenho: '+n);assert(scene.includes("case '"+z.ground+"'"),z.ground);assert(['nevoa','raio'].includes(z.weather)||new RegExp('^ '+z.weather+':\\[','m').test(lands),z.weather)}
for(const n of S.folk)has(scene,n.kind,'Povo');for(const b of S.buildings)has(art,b[0],'Prédio')
{const keys=rules.realms.flatMap(r=>[...Object.keys(r.creatures),...Object.keys(r.giants)]);assert.equal(new Set(keys).size,keys.length,'chave repetida entre reinos')}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'fundo-')),DB=join(dir,'t.sqlite'),PORT=3961,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
const edit=o=>{const d=new DatabaseSync(DB);for(const [k,v] of Object.entries(o))d.prepare("UPDATE heroes SET data=json_set(data,'$."+k+"',?)").run(v);d.close()}
try{
 const m=S.mouths[3],q=rules.peaks.find(q=>q.id===m.peak);await boot();const {token}=await post({token:null,create:{name:'Mineira',job:0,race:0,skin:0,hair:0,color:0}});await down();edit({room:0,x:m.back[0],y:m.back[1],gx:m.back[0],gy:m.back[1],level:14,hp:900,guard:9e15});await boot()
 for(const f of ['mountains.js','mountains-art.js','deep.js','deep-art.js','deep-draw.js'])assert.equal((await fetch(url+'/'+f)).status,200)
 let r=await post({token,action:{op:'passage',r:4}});assert.match(r.note,/nível 15/)
 // Clicar no alto da montanha para na base; clicar do outro lado dá a volta.
 for(let i=0;i<50;i++){r=await post({token,x:q.x,y:q.y});assert(!rules.peakAt(me(r).x,me(r).y));await wait(50)}
 const far=[q.x-q.rx-45,q.y-40];let ok=false;for(let i=0;i<260&&!ok;i++){r=await post({token,x:far[0],y:far[1]});ok=Math.hypot(me(r).x-far[0],me(r).y-far[1])<6;await wait(50)}assert(ok,'não contornou: '+me(r).x+','+me(r).y)
 await down();edit({x:m.back[0],y:m.back[1],gx:m.back[0],gy:m.back[1],level:15});await boot();r=await post({token,action:{op:'passage',r:4}});assert.equal(me(r).room,70,r.note);await down();await boot();r=await post({token});assert.equal(me(r).room,70)
 for(let i=0;i<40;i++){r=await post({token,x:5000,y:me(r).y});await wait(50)}assert(S.solid(me(r).x,me(r).y),'atravessou a parede')
 // Quem ficou salvo dentro de uma montanha consegue sair andando.
 await down();edit({room:0,x:q.x+60,y:q.y,gx:q.x+60,gy:q.y});await boot();for(let i=0;i<150;i++){r=await post({token,x:q.x+q.rx+60,y:q.y});await wait(40);if(!rules.peakAt(me(r).x,me(r).y))break}assert(!rules.peakAt(me(r).x,me(r).y),'preso dentro da montanha')
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Montanhas e Profundezas: 48 maciços, desvio, 11 bocas, 25 salões, 48 criaturas, 10 chefes, vagonetes, eventos, missões e reinício OK')
