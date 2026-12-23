// Cache the walkable grid once per city. Paths stay out of saves and network snapshots.
const grids=new WeakMap(),paths=new WeakMap(),manual=new WeakSet()
const point=k=>[(k%125)*10-620,Math.floor(k/125)*10-440]
export function clearStreet(cap,x,y,u,v){
 const n=Math.ceil(Math.hypot(u-x,v-y)/2)
 for(let i=1;i<n;i++)if(!cap.open(x+(u-x)*i/n,y+(v-y)*i/n))return false
 return cap.open(u,v)
}
function grid(cap){
 if(grids.has(cap))return grids.get(cap)
 const links=Array.from({length:125*89},()=>[])
 for(let k=0;k<links.length;k++){
  const [x,y]=point(k)
  if(!cap.open(x,y))continue
  for(const d of [1,125,124,126]){
   if(clearStreet(cap,x,y,...point(k+d))){
    links[k].push(k+d)
    links[k+d].push(k)
   }
  }
 }
 grids.set(cap,links)
 return links
}
export function streetPath(cap,x,y,u,v){
 if(clearStreet(cap,x,y,u,v))return [[u,v]]
 const links=grid(cap),prev=new Int32Array(links.length).fill(-1)
 const start=Math.round((y+440)/10)*125+Math.round((x+620)/10)
 const queue=[]
 for(const d of [0,1,-1,125,-125,124,-124,126,-126]){
  const k=start+d
  if(links[k]?.length&&clearStreet(cap,x,y,...point(k))){
   prev[k]=k
   queue.push(k)
  }
 }
 if(!queue.length)return []
 let best=queue[0],distance=Infinity
 for(let i=0;i<queue.length;i++){
  const k=queue[i],[a,b]=point(k),cost=(u-a)**2+(v-b)**2
  if(cost<distance){best=k;distance=cost}
  if(!cost)break
  for(const next of links[k])if(prev[next]===-1){
   prev[next]=k
   queue.push(next)
  }
 }
 const route=[]
 if(distance&&clearStreet(cap,...point(best),u,v))route.push([u,v])
 for(let k=best;;k=prev[k]){
  route.push(point(k))
  if(prev[k]===k)break
 }
 return route.reverse()
}
export function cityGoal(p){
 const cap=rules.capital(p.room)
 if(!cap)return [p.gx,p.gy]
 if(!cap.open(p.x,p.y)){
  p.x=p.y=p.gx=p.gy=0
  paths.delete(p)
 }
 if(p.x===p.gx&&p.y===p.gy||manual.has(p))return [p.gx,p.gy]
 let path=paths.get(p)
 if(!path||path.room!==p.room||path.u!==p.gx||path.v!==p.gy){
  if(Math.hypot(p.gx-p.x,p.gy-p.y)<24)return [p.gx,p.gy]
  path={room:p.room,u:p.gx,v:p.gy,steps:streetPath(cap,p.x,p.y,p.gx,p.gy)}
  paths.set(p,path)
 }
 while(path.steps.length&&Math.hypot(path.steps[0][0]-p.x,path.steps[0][1]-p.y)<.01)path.steps.shift()
 if(path.steps.length)return path.steps[0]
 paths.delete(p)
 return [p.gx=p.x,p.gy=p.y]
}
export function cancelStreet(p){paths.delete(p);manual.delete(p)}
export function steerStreet(p){paths.delete(p);manual.add(p)}
