import assert from 'node:assert/strict'
globalThis.matchMedia=()=>({matches:false})
await import('./mobile-controls.js')
const d=mobileMovement.direction
assert.deepEqual(d(0,0,40),[0,0]);assert.deepEqual(d(7,0,40),[0,0]);assert.deepEqual(d(NaN,1,40),[0,0]);assert.deepEqual(d(1,2,0),[0,0])
for(let i=0;i<8;i++){
 const a=i*Math.PI/4,expected=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]][i]
 assert.deepEqual(d(35*Math.cos(a),35*Math.sin(a),40),expected)
}
assert.deepEqual(d(7,0,40,[1,0]),[1,0],'holding uses a smaller release dead zone')
assert.deepEqual(d(5,0,40,[1,0]),[0,0])
assert.deepEqual(d(30,13,40,[1,0]),[1,0],'hysteresis prevents noisy turns')
assert.deepEqual(d(30,20,40,[1,0]),[1,1])
assert.deepEqual(d(0,-200,40),[0,-1])
console.log('Joystick: oito direções, zona morta, histerese, retorno ao centro e valores inválidos OK')
