// Fortaleza: geometria e dados públicos, sem aceitar progresso do cliente.
{
const DAY=86400000
const polygon=(points,x,y)=>{let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[c,d]=points[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
const halls=[
 {name:'Bifurcação dos Condenados',outline:[[-220,-126],[195,-126],[195,-38],[-70,-38],[-70,38],[195,38],[195,126],[-220,126]],accent:'#e7bd74'},
 {name:'Corredor das Lâminas',outline:[[-224,-92],[225,-92],[225,92],[-224,92]],accent:'#ffbd72'},
 {name:'Galeria dos Lamentos',outline:[[-224,-103],[-58,-103],[-58,-62],[67,-62],[67,-103],[224,-103],[224,103],[67,103],[67,62],[-58,62],[-58,103],[-224,103]],accent:'#c09cff'},
 {name:'Trono Acorrentado',outline:[[-219,-98],[-145,-145],[153,-145],[219,-98],[219,98],[153,145],[-145,145],[-219,98]],accent:'#ddab85'}
].map(h=>({...h,open:(x,y)=>polygon(h.outline,x,y)}))
rules.fortaleza={
 name:'Fortaleza dos Condenados',minLevel:12,min:2,max:3,limit:10*60000,cooldown:3*60000,prize:{gold:230,xp:660,rank:4},
 gate:{x:-155,y:-1060,isle:0},halls,
 routes:[
  {id:'ferro',name:'Lâminas de Ferro',hint:'Lâminas atravessam o corredor. Um herói segura a alavanca, outro alcança o guincho.',hall:5,x:154,y:-80,boss:'martelo',bossName:'Carrasco de Ferro',element:1,tint:'Ferro dos Condenados'},
  {id:'veu',name:'Lamentos do Véu',hint:'Fissuras amaldiçoadas surgem no chão. Um herói segura a alavanca, outro alcança o guincho.',hall:6,x:154,y:80,boss:'breu',bossName:'Arauto dos Lamentos',element:5,tint:'Véu dos Condenados'}
 ],
 lever:{x:-157,y:0},winch:{x:172,y:0},hold:1800,choice:1000,radius:31,
 record:(p,id)=>Array.isArray(p.sea?.fortalezaRoutes)&&p.sea.fortalezaRoutes.includes(id),
 next:p=>Math.max(0,Number(p.sea?.fortalezaNext)||0),rewarded:(p,t)=>p.sea?.fortalezaDay===Math.floor(t/DAY)
}
const F=rules.fortaleza
if(rules.deep){rules.deep.gates.fortaleza=F.gate;rules.deep.halls.push(...halls)}
}
