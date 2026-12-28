// Shared, deterministic cartography. Coordinates/IDs and authoritative rules never change.
{
const byId=new Map(rules.provinces.map(z=>[z.i,z])),edges=[]
const hubs=new Map()
for(const z of rules.villages)hubs.set(z.i,[z.name])
for(const r of rules.routes.filter(r=>r.from===0&&rules.isCapital(r.to))){
 const z=rules.province(r.x,r.y);if(!z)continue
 const names=hubs.get(z.i)||[],name=rules.capital(r.to).name
 if(!names.includes(name))hubs.set(z.i,[...names,name])
}
const good=(x,y)=>!!rules.province(x,y)&&!rules.peakAt(x,y,16)
const clear=(a,b)=>{
 const length=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(length/12))
 for(let i=0;i<=n;i++)if(!good(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false
 return true
}
// Curving road segments, then a small bounded A* detour when a massif blocks the route.
function points(a,b){
 const start=[a.x,a.y],end=[b.x,b.y],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)
 const path=[start],bend=(a.i+b.i)%2?1:-1
 for(let i=1;i<12;i++){const t=i/12,offset=Math.sin(t*Math.PI)*Math.sin(t*Math.PI*2)*95*bend
  path.push([Math.round(a.x+dx*t-dy/L*offset),Math.round(a.y+dy*t+dx/L*offset)])}
 path.push(end)
 if(path.slice(1).every((q,i)=>clear(path[i],q)))return path
 const step=50,key=(x,y)=>x+':'+y,minX=Math.min(a.x,b.x)-300,maxX=Math.max(a.x,b.x)+300,minY=Math.min(a.y,b.y)-300,maxY=Math.max(a.y,b.y)+300
 const open=[{pt:start,g:0,f:L}],prev=new Map(),cost=new Map([[key(...start),0]]),seen=new Set()
 let found
 while(open.length){
  open.sort((x,y)=>y.f-x.f);const cur=open.pop(),[x,y]=cur.pt,k=key(x,y)
  if(seen.has(k))continue;seen.add(k)
  if(Math.hypot(x-b.x,y-b.y)<=step*1.5&&clear(cur.pt,end)){found=cur.pt;break}
  for(const [u,v] of [[step,0],[-step,0],[0,step],[0,-step],[step,step],[-step,-step],[step,-step],[-step,step]]){
   const q=[x+u,y+v],kk=key(...q),d=cur.g+Math.hypot(u,v)
   if(q[0]<minX||q[0]>maxX||q[1]<minY||q[1]>maxY||d>=(cost.get(kk)??Infinity)||!clear(cur.pt,q))continue
   cost.set(kk,d);prev.set(kk,cur.pt);open.push({pt:q,g:d,f:d+Math.hypot(q[0]-b.x,q[1]-b.y)})
  }
 }
 if(!found)return null
 const out=[end,found];while(key(...out.at(-1))!==key(...start))out.push(prev.get(key(...out.at(-1))))
 out.reverse()
 // Keep the bend but collapse collinear visibility-tested segments.
 for(let i=0;i<out.length-2;)if(clear(out[i],out[i+2]))out.splice(i+1,1);else i++
 return out
}
for(const a of rules.provinces)for(const [dx,dy] of [[1000,0],[0,900]]){
 const b=rules.province(a.x+dx,a.y+dy)
 if(!b||a===b)continue
 const p=points(a,b)
 if(p)edges.push({a:a.i,b:b.i,points:p,length:p.slice(1).reduce((n,q,i)=>n+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0)})
}
// Every province remains reachable. Prefer a sparse, winding tree and retain useful alternate trails.
const parent=new Map(rules.provinces.map(z=>[z.i,z.i])),root=i=>parent.get(i)===i?i:root(parent.get(i))
const rank=e=>e.length+(Math.abs(Math.sin(e.a*91.7+e.b*11.9))*270)-(hubs.has(e.a)||hubs.has(e.b)?135:0)
const roads=[]
for(const e of [...edges].sort((a,b)=>rank(a)-rank(b)||a.a-b.a||a.b-b.b)){
 const a=root(e.a),b=root(e.b)
 if(a!==b){parent.set(a,b);roads.push({...e,commercial:false})}
 else if((e.a*17+e.b*19)%7<2)roads.push({...e,commercial:false})
}
function route(from,to){
 if(!byId.has(from)||!byId.has(to))return null
 if(from===to)return []
 const q=[{i:from,d:0}],dist=new Map([[from,0]]),prev=new Map()
 while(q.length){q.sort((a,b)=>b.d-a.d);const cur=q.pop()
  if(cur.d!==dist.get(cur.i))continue
  if(cur.i===to){const out=[];let i=to;while(i!==from){const x=prev.get(i);out.unshift(x);i=x.from}return out}
  for(const edge of roads){const i=edge.a===cur.i?edge.b:edge.b===cur.i?edge.a:null;if(i==null)continue
   const d=cur.d+edge.length;if(d>=(dist.get(i)??Infinity))continue
   dist.set(i,d);prev.set(i,{from:cur.i,to:i,edge});q.push({i,d})
  }
 }
 return null
}
// Commerce uses the shortest connected road to another settlement, then a hub spanning tree.
const hubIds=[...hubs.keys()],connected=new Set([hubIds[0]])
while(connected.size<hubIds.length){
 let best
 for(const a of connected)for(const b of hubIds)if(!connected.has(b)){
  const path=route(a,b);if(!path)continue
  const d=path.reduce((s,l)=>s+l.edge.length,0)
  if(!best||d<best.d)best={d,b,path}
 }
 if(!best)break
 for(const l of best.path)l.edge.commercial=true
 connected.add(best.b)
}
const project=(x,y)=>{
 const u=(x+7060)/7220,v=(y+4490)/14400
 const coast=1+.13*Math.sin(v*17)+.075*Math.cos(v*37)+.04*Math.sin(v*71)
 return [360+(u-.5)*550*coast+38*Math.sin(v*12)+17*Math.cos(v*28),90+v*890+14*Math.sin(u*11+v*9)]
}
rules.cartography={roads,hubs,route,clear,project}
}
