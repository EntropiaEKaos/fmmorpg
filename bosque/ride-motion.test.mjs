import assert from 'node:assert/strict'
import './rules.js'
import './ride-motion.js'
const horse=(x=0,y=0,other={})=>({id:'rider',mount:0,room:0,x,y,facing:0,...other})
let v=mountMotion.create()
function send(ms,actor){v.ingest([actor],ms,ms+10000)}
send(0,horse())
const a=horse(10);Object.freeze(a)
send(60,a)
assert.equal(v.get(a,86).x,0)
const first=v.get(a,122)
assert(first.x>0&&first.x<10)
assert(first.phase>0)
assert.strictEqual(v.get(a,122),first,'same frame has one pose for camera, sprite and picking')
assert.equal(a.x,10,'simulation coordinates were not modified')
send(120,horse(20))
const path=v.get(a,190);assert(path.x>10&&path.x<20)
send(180,horse(20,10))
for(let ms=200;ms<=500;ms+=10){
 const p=v.get(a,ms)
 assert(p.x<=20&&p.y<=10&&p.x>=0&&p.y>=0,'no extrapolation')
}
assert.equal(v.get(a,510).x,20)
assert.equal(v.get(a,510).y,10)
assert(v.get(a,510).energy<.15,'a stopped gait settles without jumping')
send(519,horse(22,10,{root:11000}))
assert.equal(v.get(a,530),null,'root snaps to the authoritative position')
send(560,horse(26,18))
assert.equal(v.get(a,561).x,26)
send(565,horse(150,-200))
assert.equal(v.get(a,566).x,150,'a teleport snaps')
send(621,horse(3,2,{room:6}))
assert.equal(v.get(a,622).x,3,'a portal snaps')
send(680,horse(5,2,{room:6,mount:1}))
assert.equal(v.get(a,681).x,5,'switching mounts resets the visual pose')
send(698,horse(6,2,{room:6,mount:-1}))
assert.equal(v.get(a,699),null,'dismount snaps back to server position')
send(740,horse(10,2,{room:6}))
assert.equal(v.get(a,1220),null,'a stalled connection stops holding stale visual tracks')
send(1300,horse(8,2))
assert.equal(v.get(a,1301).x,8)
send(1350,horse(8,2,{down:true}))
assert.equal(v.get(a,1351),null,'knockdown draws authoritative position immediately')
v.reset();assert.equal(v.get(a,1451),null)
console.log('Montarias: pose de câmera/cavaleiro, distância da passada, curva, parada, atraso, salto, troca de sala, imobilização, desmontagem e queda OK')

// Define a measured route in screen space; every mount uses confirmed world positions.
for(const mount of rules.mounts){
v=mountMotion.create()
let sx=0,sy=0,ms=0,sides=[]
const atScreen=(x,y)=>horse((.65*x+.54*y)/.7728,(-.42*x+.84*y)/.7728,{mount})
function segment(x,y,n){
 for(let i=0;i<n;i++){
  sx+=x;sy+=y;ms+=60
  const h=atScreen(sx,sy);send(ms,h)
  for(let t=ms;t<ms+60;t+=10)sides.push(v.get(h,t)?.side)
 }
}
send(0,horse(0,0,{mount}))
for(let i=0;i<12;i++)segment(i%2?-2:2,9,1)
assert(sides.every(dir=>dir===1),'alternating slight diagonals keep the same profile')
sides=[];segment(-4,0,1);segment(4,0,3)
assert(sides.every(dir=>dir===1),'one opposite sample does not turn the mount')
sides=[];segment(-7,0,7)
assert.equal(sides.filter((dir,i)=>i>0&&dir!==sides[i-1]).length,1,'a deliberate reverse turns once')
assert.equal(sides.at(-1),-1)
sides=[]
for(let i=0;i<10;i++)segment(i%2?-2:2,9,1)
segment(0,0,7)
assert(sides.every(dir=>dir===-1),'nearly vertical movement and rest preserve the new side')
assert.equal(v.get(atScreen(sx,sy),ms+62).gait,0)
}
console.log('Montarias: trepidação esquerda/direita rejeitada, retorno voluntário único e perfil mantido ao parar')
