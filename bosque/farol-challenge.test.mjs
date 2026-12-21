import assert from 'node:assert/strict'
import {farolChallenge,farolWeek} from './farol-challenge.mjs'

const t=Date.UTC(2026,11,21,9),week=7*86400000
assert.equal(farolWeek(t).mode,1-farolWeek(t+week).mode)
assert.equal(farolWeek(farolWeek(t).ends-1).mode,farolWeek(t).mode)
assert.equal(farolWeek(farolWeek(t).ends).mode,1-farolWeek(t).mode)
function setup(t,mode){
 if(farolWeek(t).mode!==mode)t+=week
 const players=new Map(),saved=new Map(),impacts=[]
 const game=farolChallenge({players,stop(){},hub(p){p.down=0},save(p){saved.set(p.id,structuredClone(p))},damage(p,d){impacts.push([p.id,d])}})
 const hero=(id,props={})=>{
  const p={id,room:3,x:22,y:84,last:t,lighthouse:{stage:4},...props}
  players.set(id,p)
  return p
 }
 return {t,players,saved,impacts,game,hero}
}
{
 const {t,game,hero,saved}=setup(Date.UTC(2026,11,21,9),0)
 const a=hero('a',{squad:'g'}),b=hero('b',{squad:'g',x:180}),c=hero('c',{squad:'other'}),d=hero('d',{lighthouse:{stage:3}})
 assert.match(game.action(d,'farolStart',t),/Conclua/)
 assert.match(game.action(a,'farolStart',t),/Todos/)
 b.x=22
 assert.match(game.action(a,'farolStart',t),/iniciado/)
 assert.equal(a.room,b.room)
 assert.notEqual(a.room,c.room)
 assert.match(game.action(c,'farolStart',t),/iniciado/)
 assert.notEqual(a.room,c.room)
 assert.equal(game.boss(a).max,510)
 assert.equal(game.boss(c).max,330)
 assert.notEqual(game.boss(a),game.boss(c))
 assert.equal(game.strike(c,game.boss(a),1,{type:3,damage:204},t),0)
 const boss=game.boss(a)
 assert.equal(game.strike(a,boss,0,{type:0,damage:24},t),0)
 assert.match(game.action(a,'farolIce',t),/Elemento/)
 assert.match(game.action(a,'farolLightning',t+10),/recarregando/)
 assert.match(game.action(b,'farolLightning',t+100),/rompida/)
 assert(!boss.barrier)
 const hit=(seconds,type,damage)=>{
  const then=t+seconds*1000
  boss.h-=game.strike(a,boss,1,{type,damage},then)
  game.win(a,boss,then)
 }
 hit(1,2,9999)
 assert.equal(boss.h,Math.floor(boss.max*.55))
 assert(boss.barrier)
 hit(2,3,10);hit(9,2,10);assert(boss.barrier)
 hit(10,3,9999)
 assert.equal(boss.h,0)
 assert(game.view(a,t+10_000).active.won)
 assert.equal(saved.get('a').farolRecord.best[0],10000)
 assert.equal(saved.get('b').farolRecord.title,'Guardião do Farol')
 assert(!saved.has('c'))
 game.action(a,'farolAppearance',t+11_000)
 assert.equal(saved.get('a').farolAppearance,false)
 assert.match(game.action(a,'farolLeave',t+12_000),/Vila do Cedro/)
 assert.equal(a.room,3)
 assert(!game.boss(a))
 game.tick(t+60_000)
 assert.equal(b.room,3)
 c.room=6000
 game.recover(c)
 assert.equal(c.room,3,'Uma instância ativa não é recuperada do save de uma execução anterior')
}
{
 const {t,game,hero,impacts,saved}=setup(Date.UTC(2026,11,21,9),1)
 const a=hero('solo')
 game.action(a,'farolStart',t)
 const r=()=>game.view(a,t).active
 const boss=game.boss(a)
 const pulse=(at,protect)=>{
  game.tick(at)
  assert(r().focus)
  const f=r().focus
  if(protect)Object.assign(a,{x:f.x,y:f.y})
  else Object.assign(a,{x:120,y:0})
  game.tick(f.at)
  return f.at+800
 }
 game.tick(t+1400)
 const firstImpact=boss.blast.at
 game.tick(firstImpact)
 assert.deepEqual(impacts,[['solo',18]])
 let now=pulse(firstImpact+800,true)
 assert.equal(r().seals,1)
 now=pulse(now,false)
 assert.equal(r().seals,0)
 now=pulse(now,true)
 now=pulse(now,true)
 assert(!boss.barrier)
 boss.h-=game.strike(a,boss,0,{type:0,damage:9999},now)
 assert(boss.barrier)
 now=pulse(now,true)
 now=pulse(now,true)
 assert(!boss.barrier)
 boss.h-=game.strike(a,boss,0,{type:0,damage:9999},now)
 game.win(a,boss,now)
 assert(r().won)
 assert(saved.get('solo').farolRecord.best[1]>0)
}
{
 const {t,game,hero,saved}=setup(Date.UTC(2026,11,21,9),0)
 const a=hero('solo')
 game.action(a,'farolStart',t)
 game.tick(t+12*60*1000)
 assert.equal(a.room,3)
 assert(!saved.get('solo').farolRecord)
 assert.match(a.farolLast,/tempo/)
}
{
 const {t,game,hero,saved,impacts}=setup(Date.UTC(2026,11,21,9),0)
 const a=hero('veteran'),b=hero('observer')
 assert.match(game.action(a,'farolVeteran',t),/normal.*primeiro/)
 a.farolRecord={title:'Guardião do Farol',best:{0:45_000}}
 a.squad=b.squad='grupo'
 assert.match(game.action(a,'farolVeteran',t),/Todos precisam ter vencido/)
 a.squad=null
 assert.match(game.action(a,'farolVeteran',t),/Ritual da Centelha/)
 assert(!game.view(b,t).active)
 const active=()=>game.view(a,t+16500).active
 game.tick(t+16000)
 assert(active().ritual)
 assert.match(game.action(a,'farolInterrupt',t+16500),/perto/)
 a.x=45
 a.y=0
 assert(active().canInterrupt)
 assert.match(game.action(a,'farolInterrupt',t+17000),/interrompido/)
 assert(!active().ritual)
 assert.match(game.action(a,'farolInterrupt',t+17100),/Nenhum/)
 const b0=game.boss(a)
 const hit=(at,type,damage)=>{
  b0.h-=game.strike(a,b0,1,{type,damage},at)
  game.win(a,b0,at)
 }
 hit(t+17800,2,0);hit(t+18000,3,100)
 assert.equal(b0.h,230)
 game.tick(t+33000)
 game.tick(t+36800)
 assert(impacts.some(([,d])=>d===24))
 assert.equal(b0.h,250,'Ritual concluído restaura PV fora da barreira')
 hit(t+37000,2,999);assert.equal(b0.h,181);assert(b0.barrier)
 hit(t+38000,2,0);hit(t+39000,3,999)
 assert(active().won)
 assert.equal(saved.get(a.id).farolRecord.best[0],45_000)
 assert.equal(saved.get(a.id).farolRecord.veteranBest[0],39_000)
 assert.equal(saved.get(a.id).farolAppearance,'aurora')
 game.action(a,'farolAppearance',t+39500);assert.equal(a.farolAppearance,false)
 game.action(a,'farolAppearance',t+40000);assert.equal(a.farolAppearance,'aurora')
}
{
 const {t,game,hero}=setup(Date.UTC(2026,11,21,9),1)
 const a=hero('veteran',{farolRecord:{title:'Guardião do Farol'}})
 assert.match(game.action(a,'farolVeteran',t),/Focos Errantes/)
 const at=t+2000
 game.tick(at)
 const f=game.view(a,at).active.focus
 assert.notEqual(game.view(a,at+1000).active.focus.x,f.x)
 Object.assign(a,{x:f.x,y:f.y})
 game.tick(f.at)
 assert.equal(game.view(a,f.at).active.seals,0,'Permanecer no início do caminho não protege o foco errante')
 let now=f.at+750
 for(let i=1;i<=2;i++){
  game.tick(now)
  const next=game.view(a,now).active.focus
  Object.assign(a,{x:next.toX,y:next.toY})
  game.tick(next.at)
  assert.equal(game.view(a,next.at).active.seals,i)
  now=next.at+750
 }
 assert.equal(game.boss(a).barrier,false)
}
console.log('Farol desafio: rotação, acesso, isolamento, Gelo/Raio, focos alternados, dano, reinício de defesa, vitória sem duplicação, recorde, insígnia e tempo limite OK')
