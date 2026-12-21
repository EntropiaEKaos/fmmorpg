import assert from 'node:assert/strict'
import './camera.js'
const cam=globalThis.cameraView

assert.equal(cam.normalize('120'),100)
assert.equal(cam.step(undefined,1),120)
assert.equal(cam.step(120,1),120)
assert.equal(cam.step(85,-1),85)
assert.equal(cam.step(120,-1),100)
assert.equal(cam.step(100,0),100)
for(const [w,h] of [[1440,900],[412,915],[920,720]]){
 const sizes=cam.levels.map(z=>cam.dimensions(w,h,z))
 assert(sizes[0].w>sizes[1].w&&sizes[1].w>sizes[2].w)
 assert(sizes.every(s=>s.fixedRoom===sizes[1].fixedRoom))
 for(const s of sizes){
 const left=12,top=18,ox=s.w/2-32,oy=s.h/2+16
 const px=41,py=-23
 const x=left+(ox+px)*w/s.w,y=top+(oy+py)*h/s.h
 const picked=cam.pointer(x,y,{left,top,width:w,height:h},s.w,s.h,ox,oy)
 assert(Math.abs(picked[0]-px)<1e-9&&Math.abs(picked[1]-py)<1e-9)
 }
}
const worldPos=(x,y)=>[x,y]
const moss={x:24,y:20,id:'far'},shade={x:30,y:25,id:'near'}
assert.equal(cam.targetAt([moss,shade],30,17,worldPos),shade)
assert.equal(cam.targetAt([moss,shade],200,100,worldPos),null)
assert.equal(cam.targetAt([{x:0,y:11},{x:0,y:14}],0,5,worldPos).y,14)
assert.deepEqual(cam.basicRange(40,50),['Alcance básico','in'])
assert.equal(cam.basicRange(48,50)[1],'edge')
assert.equal(cam.basicRange(50,50)[1],'out')
console.log('Zoom, ponteiro, seleção com sobreposição e alcance OK')

// A rider can be targeted both at the mount's feet and at the raised seat.
globalThis.mountedHeight=a=>a.mount===5?26:0
const rider={x:15,y:70,hp:80,name:'Alyra',mount:5}
assert.equal(cam.targetAt([rider],15,17,worldPos),rider)
assert.equal(cam.targetAt([rider],15,50,worldPos),rider)
assert.equal(cam.targetAt([{...rider,mount:-1}],15,17,worldPos),null)
delete globalThis.mountedHeight

// Pointer projection may use the visual anchor while retaining the same actor ID.
const animated={id:'corcel',x:10,y:0,hp:80,name:'Lyra',mount:0}
assert.equal(cam.targetAt([animated],92,63,(x,y,a)=>a===animated?[92,80]:[x,y]),animated)
assert.equal(animated.x,10)
