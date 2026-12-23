// Each frame is registered to the seat, not the centre of the bounding box.
// Row metadata: top, bottom, scale, saddle height above ground, frame [left, right, seat X, seat Y].
const mounts={
 0:[0,247,.248,36,[[0,370,197,88],[371,766,583,91],[767,1145,971,96],[1146,1536,1356,84]]],
 1:[247,515,.244,34,[[0,370,187,363],[371,776,568,366],[777,1152,957,367],[1153,1536,1347,362]]],
 4:[515,758,.248,35,[[0,380,193,596],[381,767,575,595],[768,1152,965,599],[1153,1536,1348,596]]],
 5:[760,1024,.273,36,[[0,374,206,868],[375,764,590,866],[765,1145,975,871],[1146,1536,1358,851]]]
}
const mountSheet=new Image()
mountSheet.src='/mounts.png'
const mountCache=new Map()
function mountFrame(id,frame,resolution){
 const key=id+'-'+frame+'-'+resolution
 if(mountCache.has(key))return mountCache.get(key)
 const [top,bottom,scale,,frames]=mounts[id]
 const [left,right,sx,sy]=frames[frame],z=scale*resolution
 const image=document.createElement('canvas')
 image.width=Math.round((right-left)*z)
 image.height=Math.round((bottom-top)*z)
 const ctx=image.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(mountSheet,left,top,right-left,bottom-top,0,0,image.width,image.height)
 const result={image,x:Math.round((left-sx)*z),y:Math.round((top-sy)*z)}
 mountCache.set(key,result)
 return result
}
// Position changes, rather than a distant destination, drive the gait.
// Keep the stride between server updates and stop when blocked.
const strides=new Map()
const rideMotion=mountMotion.create(), footMotion=walkMotion.create(), ridePoses=new Map()
function riderProjection(x,y,a){
 const pose=a&&ridePoses.get(a.id)
 return project(pose?.x??x,pose?.y??y)
}
document.addEventListener('visibilitychange',()=>{rideMotion.reset();footMotion.reset();ridePoses.clear()})
function riderMoving(a){
 const now=performance.now()
 let s=strides.get(a.id)
 if(!s||s.room!==a.room||now-s.lastSeen>500){
   s={room:a.room,x:a.x,y:a.y,until:0}
   strides.set(a.id,s)
 }
 if(s.x!==a.x||s.y!==a.y){
   s.x=a.x;s.y=a.y;s.until=now+165
 }
 s.lastSeen=now
 if(strides.size>64)for(const [id,v] of strides)if(now-v.lastSeen>1000)strides.delete(id)
 return now<s.until&&!(a.root>state.now)
}
const gait=[1,0,2,3,2,0]
const walkGait=[0,2,0,1,0,2]
const lift=[3,0,0,2,1,0]
function mountedHeight(a){
 return rules.riding(a)&&mounts[a.mount]?mounts[a.mount][3]-10:0
}
function paintMount(a,x,y,t,moving,preview=false,pose=null){
 const id=a.mount,dir=pose?.side??(Math.cos(a.facing||0)<0?-1:1)
 const beat=pose?Math.floor(pose.phase)%gait.length:Math.floor(t*rules.stable[id][1]/480)%gait.length
 const frame=pose?(pose.gait===0?0:pose.gait===1?walkGait[beat]:gait[beat]):moving?gait[beat]:0
 const seat=-mounts[id][3]-(pose?Math.round(lift[beat]*pose.energy):moving?lift[beat]:0)
 const bounce=pose?Math.round(Math.sin(pose.phase*Math.PI/3)*1.5*pose.energy):moving?Math.round(Math.sin((beat+1)*Math.PI/3)*1.4):Math.round(Math.sin(t/480)*.7)
 const res=preview?2:1
 const art=a.coat!=null?coatFrame(mountFrame(id,frame,res),a.coat):mountFrame(id,frame,res)
 c.save()
 c.translate(x,y);c.scale(dir,1)
 oval(0,-1,moving?32:28,7,'#050e1a55')
 oval(0,-1,22,5,'#060c1b66')
 if(id===4||id===5){
 const ice=id===4,hue=ice?'#72dbff':'#ff8134'
 const tx=(art.x/res)+(ice?9:5),ty=seat+(ice?12:8)
 glow(tx,ty,14,hue+'68')
 for(let j=0;j<5;j++){
 const phase=(t/820+j*.2)%1
 c.globalAlpha=1-phase
 box(tx-4-phase*(moving?19:4)+3*Math.sin(j*4),ty-16*phase,1.6,1.6,hue)
 }
 c.globalAlpha=1
 }
 c.drawImage(art.image,art.x/res,seat+art.y/res,art.image.width/res,art.image.height/res)
 if(id===0&&a.cartographerCape){
  const cloth=['  DDDDDDDDDD  ',' DTTTTTTTTTTD ',' DTTGGGGTTTTD ',' DTTGTTGTTTTD ',' DTTGGGGTTTTD ','  DTTTTTTTTD  ','  DGGGGGGGGD  ','   D D  D D   '],pal={D:'#172431',T:'#368b83',G:'#e0bc67'}
  cloth.forEach((line,j)=>[...line].forEach((ch,i)=>{if(pal[ch])box(-25+i*1.7,seat+7+j*1.7,1.8,1.8,pal[ch])}))
 }
 // Reins lead to the neck guard and follow the rider's wrist.
 const endX=id===1?22:24,endY=id<2?-2:8
 for(let k=0;k<2;k++)for(let n=0;n<17;n++){
   const f=n/16
   const v=seat+(-3+bounce)*(1-f)+endY*f+4*Math.sin(f*Math.PI)
   box(7+(endX-7)*f,v+k,1.5,k?1:3,k?'#c58e50':ink)
 }
 // One boot hangs over the saddle blanket. The other is behind the mount.
 oval(-1,seat+1,7,4,ink);oval(-1,seat+1,6,3,'#455883')
 oval(3,seat+2,4,4,ink);oval(3,seat+1,3,3,'#8097b5')
 box(0,seat+4,6,7,ink);box(1,seat+4,4,5,'#734332')
 box(1,seat+5,4,1,gold);box(0,seat+8,9,4,ink);box(1,seat+8,6,2,'#ab6640')
 box(-1,seat+9,1,4,gold);box(-1,seat+12,9,1,'#ffcf73')
 c.restore()
 const baseline=y+seat+10+bounce
 c.save()
 c.beginPath();c.rect(x-40,baseline-56,80,48);c.clip()
 sprite(pose?{...a,facing:pose.facing,gx:a.x,gy:a.y}:a,pose?x:x-2*dir,baseline,1.6,true)
 c.restore()
 return y-baseline
}
let stableChoice=null,stableMoving=false
function stablePanel(town){
 if(stableChoice==null)stableChoice=mounts[p.favorite]?p.favorite:0
 const i=stableChoice,owned=p.owned.includes(i),active=p.mount===i
 const [price,base,desc]=rules.stable[i]
 const {distance,rank,bonus,next}=rules.mountProgress(p,i)
 const [ability,detail]=rules.mountPassives[i]
 const speed=Math.round((base*(1+bonus/100)/4-1)*1000)/10
 const format=n=>n.toLocaleString('pt-BR')
 const growth=owned?'<small>Vínculo '+rank+'/4 · +'+speed.toLocaleString('pt-BR')+'% vs. a pé, sem passiva</small>'+
   (next===null?'<small>Evolução máxima</small>':'<small id="stableDistance">Próximo grau: '+format(Math.floor(distance))+' / '+format(next)+' unidades</small><progress aria-label="Distância para o próximo grau" value="'+distance+'" max="'+next+'"></progress>'):''
 const passive='<small><strong>'+ability+'</strong> · '+detail+'</small>'

 const goals=rules.rideGoals(p,i)
 const progress=owned?'':goals.map(([label,n,total])=>'<small style="color:'+(n>=total?'#8aebc0':'#ffc589')+'">'+label+' · '+Math.min(n,total)+'/'+total+'</small>').join('')
 const controls=!owned&&(i===0||goals.some(([,n,total])=>n<total))?(i===0?'Grátis':price+' moedas'):owned?btn(active?'Desmontar':'Chamar','animal',i):town?btn('Comprar · '+price,'animal',i):price+' moedas na cidade'
 const manto=i===0&&town&&owned&&state.collection?.corcel?row('Manto do Cartógrafo','Visual da coleção de Éldor · sem bônus','<button type=button onclick="send(&quot;corcelCosmetic&quot;)">'+(p.cartographerCape?'Guardar manto':'Equipar manto')+'</button>'):''
 const options=Object.keys(mounts).map(id=>'<button aria-pressed="'+(+id===i)+'" onclick="stableChoice='+id+';city(4)">'+rules.animals[id]+'</button>').join('')
 return '<div class="stableChoices">'+options+'</div><div class="paddock"><canvas width="360" height="196" id="stableView" aria-label="Prévia de '+rules.animals[i]+'"></canvas><button onclick="stableMoving=!stableMoving;city(4)">'+(stableMoving?'Parar':'Galopar')+'</button></div>'+row(rules.animals[i]+(active?' · Ativa':''),(owned?'':desc+progress)+growth+passive,controls)+manto
}
function updateStableProgress(){
 const bar=document.querySelector('#stableDistance + progress')
 if(!bar)return
 const {distance,next}=rules.mountProgress(p,stableChoice)
 if(next!==Number(bar.max)){const top=popup.scrollTop;city(4);popup.scrollTop=top;return}
 bar.value=distance
 const label=bar.previousElementSibling
 label.textContent='Próximo grau: '+Math.floor(distance).toLocaleString('pt-BR')+' / '+next.toLocaleString('pt-BR')+' unidades'
}
function drawStable(t){
 const view=document.getElementById('stableView')
 if(!view||!mountSheet.naturalWidth)return
 const prev=c
 c=view.getContext('2d');c.clearRect(0,0,360,196)
 c.save();c.scale(2,2);c.imageSmoothingEnabled=false
 oval(90,83,67,12,'#101c28');oval(90,82,65,11,'#977349');oval(90,82,64,10,'#223447')
 for(let n=0;n<24;n++){
 const k=n*2*Math.PI/24
 box(90+Math.cos(k)*59,82+Math.sin(k)*9,2,1,gold)
 }
 paintMount({...p,mount:stableChoice,facing:0},90,82,t,stableMoving,true)
 c.restore();c=prev
}
