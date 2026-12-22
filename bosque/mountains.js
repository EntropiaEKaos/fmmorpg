// Montanhas das Terras do Sul: serras de maciços sólidos com passos entre eles.
// Compartilhado entre servidor e navegador. Carregue depois de lands.js. As bocas de caverna ficam em deep.js, a arte em mountains-art.js.
{
// serra | pedra | luz | topo | detalhe | maciços x,y,rx,ry. O primeiro maciço de cada serra tem a boca da caverna.
const ranges=`
Serra do Chá|#6c6a5c|#a8a488|relva|#7aa05a|-3320,1810,250,150 -3060,1470,210,130 -3160,2250,135,90 -2300,1810,250,150 -3820,1830,135,90
Serra dos Menires|#5e6468|#98a2a4|relva|#8a9a6a|-5040,1730,250,150 -5780,1790,170,110 -5080,1390,170,110 -6280,1790,250,150
Serra Rubra|#8a4a34|#d08a5c|mesa|#f0b878|-2360,3650,250,150 -1820,3630,210,130 -2120,4370,250,150 -2080,3130,135,90 -3140,3870,135,90
Serra do Vento|#586478|#94a4b8|neve|#f0f6fc|-6120,4430,250,150 -6900,4450,135,90 -6240,3670,250,150 -5200,4550,250,150 -6140,5370,250,150
Serra do Gelo Azul|#4a6a8c|#8ab8dc|gelo|#e4f6ff|-3120,5330,250,150 -3160,5650,135,90 -2680,5430,135,90 -2860,6150,170,110 -3840,5270,210,130
Serra de Fogo|#3a2c30|#6e4c48|lava|#ff8a3a|-1360,6250,250,150 -920,6150,135,90 -1120,6850,135,90 -1100,5710,135,90 -240,6210,135,90
Serra dos Olhos|#443a58|#7a6a98|musgo|#6a8a5a|-5120,7230,250,150 -5160,7650,135,90 -5080,6750,135,90 -5760,7130,170,110 -4340,7190,250,150
Serra de Ametista|#5a4478|#9a7cc4|cristal|#e8a8ff|-3240,7250,250,150 -3040,6890,170,110 -3020,7550,135,90 -2300,7210,250,150
Serra dos Ossos|#8a8070|#c8bca4|osso|#f4ecd8|-5120,8930,250,150 -5120,9290,210,130 -5780,8990,170,110 -5060,9770,170,110 -4220,9010,250,150
Serra do Céu Partido|#4c4a78|#8a88c4|estrela|#fff0b0|-2280,9070,250,150 -1800,8970,170,110 -2080,9750,210,130 -2220,8130,250,150 -1120,8950,250,150
`.trim().split('\n').map((line,i)=>{
 const [name,base,light,cap,accent,list]=line.split('|')
 return {i,name,base,light,cap,accent,peaks:list.split(' ').map((q,n)=>{const [x,y,rx,ry]=q.split(',').map(Number);return {id:i*10+n,range:i,n,x,y,rx,ry}})}
})
const peaks=ranges.flatMap(r=>r.peaks),inside=(q,x,y,m=0)=>((x-q.x)/(q.rx+m))**2+((y-q.y)/(q.ry+m))**2<1
// Busca por quadrante: só confere os maciços da vizinhança.
const SIZE=600,MARGIN=90,near=new Map(),slot=(x,y)=>Math.floor(x/SIZE)+':'+Math.floor(y/SIZE)
for(const q of peaks)for(let i=Math.floor((q.x-q.rx-MARGIN)/SIZE);i<=Math.floor((q.x+q.rx+MARGIN)/SIZE);i++)for(let j=Math.floor((q.y-q.ry-MARGIN)/SIZE);j<=Math.floor((q.y+q.ry+MARGIN)/SIZE);j++){const k=i+':'+j;near.set(k,[...near.get(k)||[],q])}
const none=[]
rules.mountains=ranges
rules.peaks=peaks
// Maciço que cobre este ponto do mundo aberto, com folga opcional.
rules.peakAt=(x,y,m=0)=>(m>MARGIN?peaks:near.get(slot(x,y))||none).find(q=>inside(q,x,y,m))||null
// Frente do maciço: o ponto da base mais perto de quem olha a tela. É onde ficam as bocas.
rules.peakFront=(q,k=1)=>{const a=Math.atan2(.65*q.ry,.42*q.rx);return [Math.round(q.x+q.rx*k*Math.cos(a)),Math.round(q.y+q.ry*k*Math.sin(a))]}
// Quem bate na montanha contorna pela base. O giro em volta do centro vai pelo lado mais curto e nunca volta atrás.
rules.peakSlide=(q,x,y,gx,gy)=>{
 const a=Math.atan2((y-q.y)/q.ry,(x-q.x)/q.rx),b=Math.atan2((gy-q.y)/q.ry,(gx-q.x)/q.rx),turn=Math.atan2(Math.sin(b-a),Math.cos(b-a)),side=turn>=0?1:-1
 // Destino dentro da pedra: para no ponto da base voltado para ele.
 if(inside(q,gx,gy)&&(Math.abs(turn)<.09||Math.hypot(gx-q.x,gy-q.y)<25))return [0,0]
 const nx=(x-q.x)/q.rx**2,ny=(y-q.y)/q.ry**2,n=Math.hypot(nx,ny)||1
 return [-ny/n*side+nx/n*.12,nx/n*side+ny/n*.12]
}
}
