// Suaviza heróis a pé e monstros entre duas respostas do servidor.
// Só afeta o desenho. Montarias têm o próprio traçado em ride-motion.js.
globalThis.walkMotion=Object.freeze({
 create(){
  const tracks=new Map()
  let seen=-Infinity,cadence=60
  function reset(){tracks.clear();seen=-Infinity;cadence=60}
  function ingest(entities,ms){
   if(ms<=seen)return
   const gap=ms-seen
   if(gap>600)tracks.clear()
   else cadence+=(Math.max(40,Math.min(250,gap))-cadence)*.2
   seen=ms
   const active=new Set()
   for(const a of entities){
    active.add(a.id)
    const old=tracks.get(a.id),last=old?.at(-1),sample={x:a.x,y:a.y,ms}
    // Viagem, retorno e reaparecimento não deslizam pelo mapa.
    if(!last||Math.hypot(a.x-last.x,a.y-last.y)>40+gap*.12)tracks.set(a.id,[sample])
    else{
     old.push(sample)
     while(old.length>2&&old[1].ms<ms-600)old.shift()
    }
   }
   for(const id of tracks.keys())if(!active.has(id))tracks.delete(id)
  }
  function get(id,ms){
   const samples=tracks.get(id)
   if(!samples||samples.length<2)return null
   // Desenha um pouco no passado e nunca prevê além da última posição recebida.
   const target=ms-Math.max(70,Math.min(350,cadence*1.4))
   const i=samples.findIndex(s=>s.ms>=target)
   if(i<0){const {x,y}=samples.at(-1);return {x,y}}
   if(!i){const {x,y}=samples[0];return {x,y}}
   const a=samples[i-1],b=samples[i],k=(target-a.ms)/(b.ms-a.ms)
   return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}
  }
  return {reset,ingest,get}
 }
})
