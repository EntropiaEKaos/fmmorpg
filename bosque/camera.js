globalThis.cameraView=Object.freeze({
 levels:Object.freeze([85,100,120]),
 normalize(zoom){return this.levels.includes(zoom)?zoom:100},
 step(zoom,direction){
 const i=this.levels.indexOf(this.normalize(zoom))
 return this.levels[Math.max(0,Math.min(this.levels.length-1,i+Math.sign(direction||0)))]
 },
 dimensions(width,height,zoom){
 const base=Math.max(1.42,Math.min(2.4,width/600))
 const scale=base*this.normalize(zoom)/100
 return {w:Math.max(1,Math.round(width/scale)),h:Math.max(1,Math.round(height/scale)),fixedRoom:Math.round(width/base)>=500}
 },
 pointer(clientX,clientY,bounds,w,h,ox,oy){
 return [(clientX-bounds.left)*w/bounds.width-ox,(clientY-bounds.top)*h/bounds.height-oy]
 },
 targetAt(candidates,u,v,project){
 let best=null,score=Infinity,depth=-Infinity
 for(const a of candidates){
 const [x,y]=project(a.x,a.y,a)
 const base=Math.hypot(x-u,y-v-((a.colossus||a.giant)?-48:a.name?20:a.hp?17:8))
 const d=a.hp&&typeof mountedHeight==='function'&&mountedHeight(a)?Math.min(base,Math.hypot(x-u,y-v-17-mountedHeight(a))):base
 if(d<((a.colossus||a.giant)?62:a.name?27:17)&&(d<score||d===score&&y>depth)){
 best=a;score=d;depth=y
 }
 }
 return best
 },
 basicRange(distance,range){
 if(distance<range-2)return ['Alcance básico','in']
 if(distance<range)return ['No limite','edge']
 return ['Fora do alcance básico','out']
 }
})
