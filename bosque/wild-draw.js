// Fauna viva durante o jogo: humor de cada bicho e o bestiário ilustrado.
// Dados em wild.js, comportamento em wild.mjs, corpos em wild-art.js.
function wildBeast(a,x,y,t){
 const beat=t/1000+a.x*.01,alpha=typeof a.pack==='string'&&a.pack.startsWith('alfa:'),k=alpha?1.4:a.cub?.6:1,calm=calmMotion.matches
 if(a.mood==='oculto'){
  // Tocaia: um montinho que respira e dois olhos que piscam.
  const z=a.atlas!=null?rules.provinces[a.atlas]:rules.realms.find(r=>r.room===a.room)?.islands[a.isle],b=Math.round(Math.sin(t/700+a.x))
  oval(x,y,17,5,'#08101f66');oval(x,y-3,15,5+b,landArt.dark(z.base,.25));oval(x-2,y-5-b,10,3,z.light);for(let i=0;i<5;i++)box(x-12+i*6,y-7-i%2*2-b,2,4,z.light)
  if((t+a.x*13)%4200>500)for(const q of [-3,3]){box(x+q-1,y-5-b,3,2,'#14101f');box(x+q,y-5-b,1,1,z.accent)}
  if(a.id===p.target||a.h<a.max){title(x,y-22,a.label,z.accent);box(x-18,y-19,36,4,ink);box(x-17,y-18,34*a.h/a.max,2,z.accent)}
  return
 }
 if(a.mood==='come'){box(x-23,y-2,12,2,'#e8dcc8');for(let i=0;i<3;i++)box(x-22+i*4,y-6,1,4,'#e8dcc8');oval(x-25,y-3,3,3,'#f4ead8')}
 if(a.mood==='avisa'){const q=(t/900)%1;c.globalAlpha=.7*(1-q);c.strokeStyle='#ff9a4a';c.lineWidth=2;c.beginPath();c.ellipse(x,y,16+q*42,6+q*17,0,0,7);c.stroke();c.globalAlpha=1}
 // O alfa da caçada difícil é maior e tem uma aura própria.
 if(alpha){glow(x,y-22,54+4*Math.sin(t/190),'#ff5a4a66');title(x,y-84,a.label,a.pack==='alfa:'+p.id?'#ffb09a':'#c8b8b0')}
 c.save();c.translate(x,y)
 if(a.mood==='dorme')c.scale(k*1.04,k*(.8+.025*Math.sin(beat*1.6)))
 else{
  c.scale(k,k)
  if(a.mood==='avisa'&&!calm)c.translate(Math.round(Math.sin(t/28)*1.4),0)
  // Cabeça no pasto ou na presa, de tempos em tempos.
  if((a.mood==='pasta'&&(beat+a.y)%5<2.2||a.mood==='come')&&!calm){const face=seaPose.get(a.id)?.face||1;c.rotate(-face*(.07+.02*Math.sin(t/110)))}
 }
 // Quem voa pousa para dormir.
 if(a.mood==='dorme'&&/^voador| voa/.test(rules.wild.get(a.sea).spec))c.translate(0,11)
 c.translate(-x,-y);seaBeast(a,x,y,t);c.restore();drawTaming(a,x,y,t)
 const top=y-58*k
 if(a.mood==='dorme'){c.save();c.font='bold 12px Georgia';c.textAlign='center';for(let i=0;i<2;i++){const q=(t/2600+i*.5+a.x*.01)%1;c.globalAlpha=(1-q)*.9;c.fillStyle='#dfe8ff';c.fillText('z',x+9+q*13+i*3,y-27*k-q*24)}c.restore()}
 else if(a.mood==='foge'){for(const q of [-1,1])box(x+q*(12+(t/70)%6),y-36*k+(t/90)%5,2,4,'#a8e0ff');if((t+a.x*9)%260<130)oval(x+14,y-2,4,2,'#d8ccb088')}
 else if(a.mood==='caca'&&(t/300|0)%3)for(const q of [-4,4])oval(x+q,top+6,2,2,'#ff5a4a')
 else if(a.mood==='avisa')title(x,top-8,'Afaste-se!','#ffb06a')
 else if(a.mood==='olha')title(x,top+4+Math.round(Math.sin(t/250)*2),'?','#fff0a0')
 else if(a.mood==='come'&&(t/400|0)%2)box(x-15,y-10,2,2,'#c83a4a')
}
// ---- Bestiário.
const wildBook={place:'sul',way:''}
const wildRank=n=>[[rules.wild.all.length,'Guardião da Fauna'],[150,'Naturalista'],[80,'Rastreador'],[25,'Observador'],[0,'Curioso']].find(a=>n>=a[0])[1]
const wildPlaces=()=>[['sul','Terras do Sul'],...rules.realms.map(r=>[r.key,r.name])]
const wildWhere=q=>q.home==='sul'?rules.provinces[q.place].name:rules.realms.find(r=>r.key===q.home).islands[q.place].name
function wildPortrait(canvas,q,seen){
 const {image}=isleArt.frames(q.key)[0],g=canvas.getContext('2d');canvas.width=116;canvas.height=78;g.imageSmoothingEnabled=false
 g.drawImage(image,0,14,116,78,0,0,116,78)
 if(!seen){g.globalCompositeOperation='source-in';g.fillStyle='#31495c';g.fillRect(0,0,116,78)}
}
function wildPages(root){
 naturePages(root)
 const all=rules.wild.all,found=all.filter((q,i)=>rules.wild.seen(p,i)).length
 node(root,'p','Chegue perto de um bicho para registrar a espécie. Não precisa lutar. Cada descoberta rende XP.')
 node(root,'h3',found+' / '+all.length+' espécies · '+wildRank(found),'story-title');const bar=node(root,'progress');bar.max=all.length;bar.value=found;bar.setAttribute('aria-label','Espécies avistadas')
 const pickers=node(root,'div',null,'wildFilters'),make=(label,list,key)=>{const s=node(pickers,'select');s.setAttribute('aria-label',label);for(const [v,name] of list){const o=node(s,'option',name);o.value=v;o.selected=wildBook[key]===v}s.onchange=()=>{wildBook[key]=s.value;draw()}}
 make('Lugar',wildPlaces().map(([k,name])=>{const list=all.filter(q=>q.home===k);return [k,name+' · '+list.filter(q=>rules.wild.seen(p,rules.wild.index(q.key))).length+'/'+list.length]}),'place')
 make('Hábito',[['','Todos os hábitos'],...Object.entries(rules.wild.ways).map(([k,w])=>[k,w.name])],'way')
 const note=node(root,'p'),grid=node(root,'div',null,'wildGrid')
 // Os retratos entram aos poucos: desenhar 140 bichos de uma vez trava o celular.
 const queue=[];let busy=false
 function paint(){busy=false;for(let i=0;i<4&&queue.length;i++)wildPortrait(...queue.shift());if(queue.length&&grid.isConnected){busy=true;requestAnimationFrame(paint)}}
 function draw(){
  queue.length=0;grid.replaceChildren();note.textContent=wildBook.way?rules.wild.ways[wildBook.way].note:'';note.hidden=!wildBook.way
  for(const q of all)if(q.home===wildBook.place&&(!wildBook.way||q.way===wildBook.way)){
   const seen=rules.wild.seen(p,rules.wild.index(q.key)),card=node(grid,'div',null,'wildCard'+(seen?'':' unseen')),pic=node(card,'canvas');pic.setAttribute('aria-hidden','true');pic.width=116;pic.height=78;queue.push([pic,q,seen])
   node(card,'b',seen?q.name:'Não avistado');node(card,'small',wildWhere(q));if(seen)node(card,'small',rules.wild.ways[q.way].name+(q.hour?q.hour==='n'?' · noturno':' · diurno':'')+' · '+(p.book?.[q.name]||0)+' abates')
  }
  if(!busy)paint()
 }
 draw()
}
function wildNews(old){
 const s=p.sighting;if(!s||s.at===old?.sighting?.at)return
 const q=rules.wild.get(s.key);if(q)tell('Nova espécie: '+q.name+' · '+rules.wild.ways[q.way].name.toLowerCase())
}
