import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
for(const f of ['rules','awakening','rites','attributes','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings'])await import('./'+f+'.js')
const file=fs.readFileSync(new URL('./isles-draw.js',import.meta.url),'utf8')
const source=file.slice(file.indexOf('let realmRoute=null'),file.indexOf('function syncIsles('))
for(const S of [rules.jade,rules.terra,rules.umbra,rules.deep]){
 let count=0
 for(const z of S.islands){
  const [x,y]=S.dock.land,p={x,y,room:S.room},cmd={},ctx=vm.createContext({p,cmd,seaRealm:()=>S,tell:()=>{}})
  vm.runInContext(source+'\nthis.start=walkRealm;this.step=stepRealmRoute;this.active=()=>realmRoute!==null',ctx)
  ctx.start(z)
  if(S===rules.umbra&&z.ring){assert(!ctx.active(),'rio não pode ser atravessado a pé');continue}
  assert(ctx.active(),z.name+' sem caminho')
  let gx=p.x,gy=p.y
  for(let i=0;ctx.active()&&i<12000;i++){
   ctx.step()
   if(cmd.x!=null){gx=cmd.x;gy=cmd.y;delete cmd.x;delete cmd.y}
   const dx=gx-p.x,dy=gy-p.y,s=4/Math.max(4,Math.hypot(dx,dy)),open=S.solid||S.open
   if(open(p.x+dx*s,p.y))p.x+=dx*s
   if(open(p.x,p.y+dy*s))p.y+=dy*s
  }
  assert(!ctx.active(),z.name+' travado no caminho')
  assert(Math.hypot(p.x-z.x,p.y-z.y)<15 || !(S.solid||S.open)(z.x,z.y),z.name+' não chegou')
  count++
 }
 console.log(S.name+': '+count+' rotas automáticas verificadas')
}
