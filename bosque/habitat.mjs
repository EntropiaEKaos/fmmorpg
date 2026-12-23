// Deterministic gap-filling for ambient hunting populations. This runs only at startup.
// New spawns occupy underused ground without moving existing encounter IDs or mineral veins.
const sq=(x,y,u,v)=>(x-u)**2+(y-v)**2
const distance=(x,y,spots)=>spots.reduce((min,p)=>Math.min(min,sq(x,y,p[0],p[1])),Infinity)
function pick(candidate,occupied,count,min){
 const spots=[]
 // Maximin selection spreads encounters instead of creating another concentrated pack.
 const ranked=candidate.map(([x,y])=>({x,y,d:distance(x,y,occupied)}))
 for(let i=0;i<count;i++){
  const best=ranked.reduce((a,b)=>b.d>(a?.d??-1)?b:a,null)
  if(!best||best.d<min*min)break
  spots.push([best.x,best.y])
  for(const c of ranked)c.d=Math.min(c.d,sq(c.x,c.y,best.x,best.y))
 }
 return spots
}
// Approximate the exact map's winding roads using <= 25-unit samples.
function roads(regions){
 const points=[]
 for(const z of regions)for(const [dx,dy] of [[1000,0],[0,900]]){
  const other=rules.province(z.x+dx,z.y+dy)
  if(!other||(dy&&z.i%3===0&&z.x!==-1560&&z.x!==-6560))continue
  const s=z.i%2?1:-1,p1=[z.x+dx*.32+dy*.23*s,z.y+dy*.32-dx*.24*s],p2=[other.x-dx*.31+dy*.19*s,other.y-dy*.31-dx*.17*s]
  for(let i=0;i<=64;i++){
   const t=i/64,u=1-t
   points.push([u**3*z.x+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*other.x,u**3*z.y+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*other.y])
  }
 }
 return points
}
const routeSpots=()=>[...(rules.routes||[]).filter(r=>r.from===0).map(r=>[r.x,r.y]),...(rules.realms||[]).flatMap(r=>rules.doors(r)).filter(g=>!g.room).map(g=>[g.x,g.y])]
export function fillForest(mobs,nodes,walk){
 const candidate=[],doors=routeSpots(),anchors=mobs.filter(m=>!m.room&&!m.name).map(m=>[m.x,m.y]),veins=nodes.filter(n=>!n.room).map(n=>[n.x,n.y]),river=y=>243+37*Math.sin(y/72)
 // Four outdoor sectors beyond the tutorial ring. Keep roads, the river and crossings open.
 for(let x=-1010;x<=540;x+=47)for(let y=-360;y<880;y+=47){
  if(!walk(x,y)||sq(x,y,0,0)<205**2||Math.abs(x-river(y))<120||Math.abs(y-14*Math.sin(x/70))<120||Math.abs(x+35+25*Math.sin(y/53))*.85<107||Math.abs(y-655)<130||sq(x,y,-175,-90)<145**2||sq(x,y,-380,-150)<200**2||sq(x,y,485,235)<215**2||distance(x,y,doors)<170**2)continue
  if(distance(x,y,veins)<42**2)continue
  candidate.push([x,y])
 }
 const spots=pick(candidate,anchors,20,75)
 for(const [i,[x,y]] of spots.entries()){
  const west=x< -600,native=y>450,tier=west||native||x>310?3:Math.abs(y)>240?2:1
  // Common mobs only: no new elite or boss beside a regular player route.
  const max=west?245:native?310:tier*75
  mobs.push({id:'grove-'+i,x,y,tier,h:max,max,ambient:true,...(west?{west:true,label:'Fagulha errante'}:native?{native:true,label:'Vespa do âmbar'}:{})})
 }
 return spots
}
export function fillRegions(mobs){
 const allRoads=roads(rules.provinces),doors=routeSpots(),newMobs=[]
 for(const z of rules.provinces){
  const herd=mobs.filter(m=>m.atlas===z.i),occupied=herd.map(m=>[m.x,m.y]),path=allRoads.filter(([x,y])=>sq(x,y,z.x,z.y)<800**2),candidate=[]
  // Outer pockets of each province, no new mobs inside village or safe approach to survey marker.
  const dx=z.monument.x-z.x,dy=z.monument.y-z.y,L=dx*dx+dy*dy
  for(let u=-440;u<=440;u+=43)for(let v=-390;v<=390;v+=43){
   const x=z.x+u,y=z.y+v,k=Math.max(0,Math.min(1,(u*dx+v*dy)/L))
   if(u*u+v*v<(z.village?275:170)**2||sq(u,v,dx*k,dy*k)<155**2||distance(x,y,doors)<180**2||distance(x,y,path)<145**2||rules.peakAt?.(x,y,42)||![[0,0],[30,0],[-30,0],[0,30],[0,-30]].every(([a,b])=>rules.province(x+a,y+b)===z))continue
   if(herd.some(m=>m.colossus&&sq(x,y,m.x,m.y)<190**2))continue
   candidate.push([x,y])
  }
  // Cap the extra population; southern wildlife still needs ample room to graze and hunt.
  const spots=pick(candidate,occupied,z.wild?2:4,z.wild?120:108)
  for(const [i,[x,y]] of spots.entries()){
   const variant=i%2?0:2,tier=Math.min(z.tier,3),max=z.tier*(z.wild?[62,50,78][variant]:[60,48,76][variant])
   newMobs.push({id:'forage-'+z.i+'-'+i,atlas:z.i,x,y,h:max,max,tier,elite:false,variant,label:z.species[variant],xp:z.tier*24,gold:z.tier*5,power:10+5*z.tier,ambient:true})
  }
 }
 mobs.push(...newMobs);return newMobs
}
