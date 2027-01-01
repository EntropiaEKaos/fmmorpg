let c,seed=674,r=()=> (seed=seed*16807%2147483647)/2147483647,R=n=>Math.floor(r()*n)
const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(x,y,w,h,f){for(let i=-h;i<=h;i++){let a=Math.round(w*Math.sqrt(1-i*i/(h*h)));box(x-a,y+i,2*a+1,1,f)}}
function glow(x,y,d,f){let g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,f);g.addColorStop(1,'transparent');box(x-d,y-d,d*2,d*2,g)}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;c=a.getContext('2d');return a}
const ink='#101d29',gold='#ffca58',river=y=>243+37*Math.sin(y/72),road=x=>14*Math.sin(x/70)
let ground=canvas(1500,1100);c.translate(750,550)
for(let y=-550;y<550;y+=2)for(let x=-750;x<750;x+=2){
 let d=Math.abs(x-river(y))+R(4),path=Math.min(Math.abs(y-road(x)),Math.abs(x+35+25*Math.sin(y/53))*.85)+R(8)
 let i=R(3)
 box(x,y,2,2,d<39?['#156487','#196f91','#227c97'][i]:d<46?'#62c8c2':d<51?'#79654a':path<27?['#c59353','#cc9d5b','#d6a865'][i]:path<32?'#939043':['#528336','#568c39','#60963c','#649c40','#6da044'][Math.max(0,Math.min(4,Math.floor(2+Math.sin(x/23+y/31)+Math.sin(y/13)+r()-.5)))])
}
for(let i=0;i<36000;i++){
 let x=R(1500)-750,y=R(1100)-550
 if(Math.abs(x-river(y))<45){box(x,y,3+R(10),1,'#97f9ef61');continue}
 if(Math.abs(y-road(x))<26||Math.abs(x+35+25*Math.sin(y/53))<31){box(x,y,3,2,'#97673775');box(x,y,2,1,'#ffe19888');continue}
 box(x,y,4,1,'#326635');box(x+1,y-2,1,3,'#92b840');box(x+3,y-1,1,2,'#bcce54')
 if(R(16)==1){let f=['#fffbd0','#ffbb27','#e78afa','#f57442'][R(4)];for(let j=0;j<6;j++)box(x+R(10),y+R(6),2,2,f)}
}
box(181,-23,125,51,'#31272b')
for(let x=181;x<306;x+=7){box(x,-22,6,46,'#976035');box(x,-21,2,44,'#d69750');box(x+3,R(15)-19,1,22,'#72452b')}
for(let y of [-22,23]){box(179,y-6,130,4,'#563720');box(179,y-6,130,1,'#ffc976');for(let x=180;x<=306;x+=21){box(x-3,y-10,7,12,'#39262a');box(x-2,y-10,5,4,'#d8a05e')}}
function pine(x,y,h){
 oval(x+5,y,22,7,'#102d2899');box(x-4,y-19,9,20,'#392824');box(x-2,y-17,3,17,'#84502a')
 for(let j=0;j<4;j++){
 let w=Math.floor(h*(.39-j*.052)),b=y-9-j*h*.18
 for(let a=-w;a<=w;a++){
 let t=Math.abs(a)/w,l=b-t*7+Math.sin(a*.67)*2+R(3),n=Math.floor((1-t)*h*.38+5)
 box(x+a,l-n,1,n,'#103332')
 box(x+a,l-n,1,n-4,a>4?'#10503c':'#17643d')
 box(x+a,l-n,1,Math.floor(n*.57)+R(3),a>4?'#1e6942':'#338135')
 if(a<3)box(x+a,l-n,1,R(5)+1,j==3?'#93b742':'#579b39')
 }
 }
}
let trees=[]
for(let y=-485;y<530;y+=27)for(let x=-700;x<700;x+=32){
 let a=x+R(24),b=y+R(19)
 if(Math.abs(a-river(b))<58||Math.abs(b-road(a))<56||Math.abs(a+35+25*Math.sin(b/53))<55||a>-265&&a<-90&&b>-175&&b<0)continue
 if(Math.abs(a)>565||Math.abs(b)>403||Math.abs(b)>130||a<-215||a>320||r()<.065)trees.push([a,b,48+R(32)])
}
function house(x,y){
 oval(x,y,66,12,'#24352888');box(x-55,y-63,110,64,ink)
 for(let i=0;i<9;i++){box(x-53,y-i*6-6,106,5,'#93532c');box(x-52,y-i*6-6,104,1,'#da9450')}
 for(let a of [-52,-16,12,48])box(x+a,y-52,5,52,'#4f2d24')
 box(x-12,y-32,24,32,ink);box(x-9,y-29,18,29,'#562f24');box(x+5,y-13,3,3,gold)
 for(let a of [-34,32]){box(x+a-10,y-33,21,22,ink);for(let i of [-7,1])for(let j of [-30,-21])box(x+a+i,y+j,6,8,'#ffca59');glow(x+a,y-22,26,'#ff961c88')}
 box(x+27,y-105,14,36,'#6d6361');box(x+25,y-106,18,5,'#a59680')
 for(let i=0;i<9;i++){let w=48+i*2;box(x-w-2,y-92+i*6,w*2+4,11,ink)
 for(let j=-w;j<w-6;j+=8){box(x+j,y-92+i*6,8,7,'#772f25');box(x+j,y-92+i*6,7,5,['#b64625','#cb552b','#a53526'][R(3)]);box(x+j,y-92+i*6,6,1,'#f38841')}}
}
function lamp(x,y){box(x-2,y-25,5,26,'#412a20');box(x-4,y-32,9,12,ink);box(x-3,y-30,7,8,'#ffba24');glow(x,y-26,32,'#ffab10b0');box(x-1,y-29,3,6,'#ffffa2')}
for(let x of [-238,-213,-138,-113,58,83,108,133]){
 let y=x<0?-30:67;box(x,y-10,25,5,'#63381f');box(x,y-10,25,1,'#e1a158');box(x,y-15,5,16,'#55321f');box(x,y-15,4,12,'#b87835')
}
function icon(i){
 let a=canvas(24,24),f=['#68c7ff','#ff7b21','#ac77ff','#47f991','#fb4763','#bf874a','#c1d6e6','#e4bc63','#d4ad69'][i]
 box(0,0,24,24,ink);glow(12,12,17,f)
 const dot=(x,y,w,h,color)=>{box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,color)}
 if(i==0){for(let j=0;j<16;j++){box(3+j,18-j,4,4,ink);box(4+j,18-j,2,3,j<5?gold:'#cafaff');box(4+j,18-j,1,2,'white')}for(let j=0;j<8;j++)box(5+j,12+j,2,2,gold)}
 if(i==1){for(let j=0;j<12;j++)oval(15-j,9+j%3+j,Math.floor(6-j/2),2,j<7?'#ff4823':'#ffac18');oval(15,10,4,4,gold);oval(16,9,2,2,'#fffce2')}
 if(i==2)for(let j=0;j<5;j++){c.translate(12,12);c.rotate(1.257);c.translate(-12,-12);box(11,2,3,8,'#dbbbff');box(14,4,2,4,'white')} 
 if(i==3){box(9,4,6,16,'#abffcb');box(4,9,16,6,'#abffcb');box(11,5,2,14,'white');box(5,11,14,2,'white')}
 if(i==4){oval(12,15,7,7,'#ffdad0');oval(12,15,6,6,'#c91138');box(7,12,10,3,'#ff4263');box(9,5,6,5,'#ffe5ca');dot(9,3,6,3,gold);box(8,13,2,4,'white')}
 if(i==5){dot(8,3,8,6,'#845029');dot(4,7,16,14,'#8e5028');dot(4,7,16,6,'#cc843e');dot(11,12,3,4,gold)}
 if(i==6){dot(6,5,12,11,'#adc6d4');box(7,11,10,4,ink);box(11,8,2,11,gold);box(6,15,3,4,'#d2e4f2');box(15,15,3,4,'#d2e4f2')}
 if(i==7){for(let j=0;j<3;j++)dot(3+j*6,6-j%2*2,5,13,j==1?'#c4934c':'#f2d398');box(14,9,3,3,'#a13224')}
 if(i==8)for(let j=0;j<3;j++)dot(5,6+j*5,14,2,gold)
 return a
}
c=ground.getContext("2d");trees.push([-95,-57,66],[89,-55,72],[116,-49,55],[-163,92,72],[-136,111,65],[179,100,76],[156,118,57])
const {classes,items,recipes,runes,effects}=rules
let choice={job:0,race:0,gender:0,skin:0,hair:1,color:0},p,state,keys={},cmd={},token=localStorage.valdora,buttons=[],current=-1
function sprite(a,x,y,z,seated=false,pose=null){
 const ancestry=rules.raceInfo(a.race),goblin=a.race===2,ghost=a.race===3,zombie=a.race===4,gnome=a.race===5,voidborn=a.race===6
 let accent=rules.colors[a.color],skin=(ancestry.skin||rules.skin)[a.skin],hair=(ancestry.hair||rules.hair)[a.hair]
 const female=a.gender===1
 const step=seated?null:pose?walkMotion.gait(pose.phase,pose.energy):a.stride?walkMotion.gait(a.stride>0?.25:.75,.65):null
 const view=seated&&(female||goblin||ghost||zombie||gnome||voidborn)?'front-quarter':seated?'front':pose?.view??'front',rear=view==='back'||view==='back-quarter',profile=view==='profile',quarter=view.endsWith('-quarter')
 c.save();c.translate(x,y-(step?.bob||0)*z);c.scale((pose?.side??(a.facing!=null&&Math.cos(a.facing)<0?-1:1))*z,z*(gnome?.76:goblin?.84:1))
 // A flutuação dos fantasmas é só visual: o ponto no chão, a colisão e o
 // movimento autoritativo continuam exatamente os de qualquer herói.
 if(ghost){
  glow(0,-12,18,skin+'55')
  if(!seated){const bob=pose?.energy?Math.sin(pose.phase*Math.PI*2)*.55:0;c.translate(0,-2+bob)}
  c.globalAlpha*=.84
 }
 if(voidborn){glow(0,-15,20,'#9871ff44');box(-11,-22,1,1,'#bb94ff');box(11,-15,1,1,'#bb94ff')}
 if(a.bag?.[18])accent='#9a60dc'
 if(a.dye!=null)accent=rules.colors[a.dye]
 const tint=rules.wardrobe.hue;accent=tint(a,'a')||accent;hair=tint(a,'h')||hair
 if(a.familiar!=null){
  const tint=rules.colors[a.familiar]
  oval(-16,-4,5,4,tint);box(-20,-10,2,4,tint);box(-15,-10,2,4,tint);box(-16,-6,1,1,'white')
 }
 if(a.grade&&!a.cloakOff&&!rear)paintCloak(a,seated,pose)
 let pal={k:ghost?'#18304c':'#0b1224',a:accent,s:skin,g:tint(a,'g')||(ghost?'#b4effb':'#ffc562'),l:ghost?'#ecfdff':'#fff0ab',h:hair,b:ghost?'#49698c':'#344061',w:'#f4fbff',v:ghost?'#b1dafe':'#93b5d6',d:ghost?'#36517c':'#18233f',e:goblin?'#53683b':ghost?'#e4feff':'#fff0ab',m:goblin?'#4a5841':ghost?'#628fba':hair,p:'#d7a9ff',o:'#473f72',r:'#77605a',u:'#e2dca6'}
 function art(rows,x,y,feet=false){rows.forEach((line,j)=>[...line].forEach((ch,i)=>{
  if(!pal[ch]||ghost&&!seated&&feet&&j>=17)return
  const leg=feet&&j>=17?step?.legs[i<8?0:1]:null
  const weight=leg?Math.min(1,(j-16)/5):0
  const shift=leg?Math.round(leg.swing*weight*(pose?Math.abs(Math.cos(pose.facing)):1)):0
  const sweep=leg&&pose?Math.round(leg.swing*weight*Math.sin(pose.facing)*.65):0
  const lift=leg?Math.round(leg.lift*weight):0
  box(x+i+shift,y+j+sweep-lift,1,1,pal[ch])
 }))}
 // Perfil de três quartos e nuca desenhada à mão, na mesma paleta do herói.
 const frontHead=['     kkkkkkk','   kkhhhhhhhkk','  khhhllhhhhhhk','  khhhhhhhhhhhk',' khhhhhhsshhhhhkk',' khhhssssssshhhk',' khhskkssskkshhk','  khswkssswkshk','  khssssssssshk','  kkhssssssshkk']
 // A silhueta do nariz aponta para +x local. Espelhar o perfil troca
 // esquerda/direita; não se reaproveita um rosto frontal para andar de lado.
 const profileHead=['     kkkkkkk','   kkhhhhhhhkk','  khhhllhhhhhhk','  khhhhhhhhhhhk',' khhhhhhhhhsshhk',' khhhhhhhsssssk',' khhhhhskhsskskk','  khhhssksswsssk','  khhhhhssssssskk','   kkhhssssskkk']
 const frontQuarter=['     kkkkkkk','   kkhhhhhhhkk','  khhhllhhhhhhk','  khhhhhhhhhhhk',' khhhhhhhsshhhhk',' khhhsssssssshhk',' khhhskksskkssk','  khhswssswsssk','  khhsssssssssk','   kkhssssskkk']
 const backHead=['     kkkkkkk','   kkhhhhhhhkk','  khhllhhhhhhhk','  khhhhhhhhhhhk',' khhlhhhhhhhhhhk',' khhhhhhhhhhhhhk',' khhhhhhhhhhhhhk','  khhhhhhhhhhhk','  khhdhdhhhhhhk','   kkhhssshkk']
 const backQuarter=['     kkkkkkk','   kkhhhhhhhkk','  khhllhhhhhhhk','  khhhhhhhhhhhk',' khhlhhhhhhhhhhk',' khhhhhhhhhhhshk',' khhhhhhhhhhhssk','  khhhhhhhhhhsk','  khhdhdhhhhhhk','   kkhhssshkk']
 const head=view==='back'?backHead:view==='back-quarter'?backQuarter:view==='front-quarter'?frontQuarter:profile?profileHead:frontHead
 const lower=['  kggkaaaaakggk',' kgllgkgggkgllgk','kvvvvgkalakgvvvvk','kbbbkavvgvvakbbbk',' kddkaavvvaakddk',' kggkggglgggkggk',' ksskdddgdddkssk',' kkkkvvvkvvvkkkk',' kabkbbbkbbbkbak','kadkgggkkkgggkdak','kakkdddkkkdddkkak','kkkbbbbkkkbbbbkkk','  kkkkk   kkkkk']
 // As duas silhuetas usam a mesma escala, ponto dos pés, trilha e armamento.
 // Cabelos e armadura são pixels do próprio renderizador, não uma sobreposição de retrato.
 if(female){
  const style=[0,1,2,2,0,1,1,0,1,2,2,1][a.job]??0
  const fronts=[
   ['     kkkkkkk','   kkhhhhhhhkk','  khhlllhhhhhhk',' khhhhhhhhhhhhk',' khhhhhsshhhhhhk',' khhhsssssshhhk',' khhskksskkshhk',' khhswksswkshhk',' khhsssssssshhk',' khhhsssssshhhk'],
   ['     kkkkkkk','   kkhhhhhhhkk','  khlllhhhhhhhk',' khhhhhhhhhhhhk',' khhhhsssshhhhk',' khhhsssssshhhk',' khhskksskkshhk',' khhswksswkshhk',' khhsssssssshhk',' khhhsssssshhhk'],
   ['     kkkkkkk','   kkhhhhhhhkk','  khhhllhhhhhhk','  khhhhhhhhhhhk',' khhhhssshhhhhk',' khhhsssssshhhk',' khhskksskkshhk',' khhswksswkshhk','  khssssssssshk','   kkhssssshkk']
  ]
  const fq=['     kkkkkkk','   kkhhhhhhhkk','  khhllhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhssshhhhk',' khhhhsssssshhk',' khhhskksskkssk',' khhhsswssswssk',' khhhsssssssssk',' khhhhsssssskk']
  const prof=['     kkkkkkk','   kkhhhhhhhkk','  khllhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhsssk',' khhhhhhhsssssk',' khhhhhkhsskskk',' khhhhhhsswsssk',' khhhhhssssssskk',' khhhhhhsssskk']
  const bk=['     kkkkkkk','   kkhhhhhhhkk','  khlllhhhhhhhk',' khhlhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhdhdhhhhhhk',' khhhhhhhhhhhhk']
  const bq=['     kkkkkkk','   kkhhhhhhhkk','  khlllhhhhhhhk',' khhlhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhsk',' khhhhhhhhhhhsk',' khhhhhhhhhhhsk',' khhhdhdhhhhssk',' khhhhhhhhhskk']
  const fh=view==='back'?bk:view==='back-quarter'?bq:profile?prof:quarter?fq:fronts[style]
  const armor=['   kgkaaaaakgk','  kgllkgggkllgk',' kvvvgkalakgvvvk',' kbbkavvgvvakbbk','  kddkavvakddk','  kggkglgkggk','  kskdddgddksk',' kkkkvvvkvvvkkkk',' kabkbbbkbbbkbak','kadkgggkkkgggkdak','kakkdddkkkdddkkak','kkkbbbbkkkbbbbkkk','  kkkkk   kkkkk']
  // Trança, cabelo solto ou rabo preso conforme o traje de classe.
  const tail=style===2?[' khhk',' khhk',' kgk',' khhk',' khhk','  khk','   kk']:style===1?[' khhhk',' khhhk',' khhhk',' khhhk',' khhhk','  khhk','   khk']:[' khhk',' khhk',' kgk',' khhk','  khk','  kgk','   kk']
  if(profile||quarter||seated)art(tail,-9,-17)
  else if(!rear){art(tail,-9,-17);if(style===1)art(['khhk','khhk','khhk','khhk',' khk'],5,-17)}
  else art(tail,-3,-16)
  art([...fh,...armor],-8,-23,true)
  if(!rear&&!profile){art(['khk','khk',' khk',' khk','  kk'],-6,-15);if(style===1)art(['khk','khk','khk','khk','kk'],4,-15)}
 }else art([...head,...lower],-8,-23,true)
 // Goblins: cabeça mais larga, nariz anguloso, presas e orelhas próprias.
 // Fantasmas: rosto etéreo, olhos luminosos e corpo que termina em uma cauda.
 // O equipamento e as armas continuam sendo desenhados pela classe.
 if(goblin){
  const gFront=['    kkkkkkkkk','  kkhhhhhhhhhkk',' khhllhhhhhhhhhk',' khhhhhhhhhhhhhk',' kssssssssssssk',' ksskkssskksssk',' ksswesssewsssk',' ksssssmmsssssk','  kswsmmmmmswsk','   ksssssssskk']
  const gQuarter=['    kkkkkkkkk','  kkhhhhhhhhhkk',' khhllhhhhhhhhhk',' khhhhhhhhhhhhhk',' khhsssssssssssk',' khsskkssskksssk',' kssswssssewsssk',' kssssssmmsssskk','  kssswmmmmswk','   ksssssssskk']
  const gProfile=['    kkkkkkkkk','  kkhhhhhhhhhkk',' khhllhhhhhhhhhk',' khhhhhhhhhhhhhk',' khhhhhsssssssk',' khhhhhsskkssssk',' khhhhssswssssk',' khhhhssssssmssk','  khhhsssswsssk','   kkhssssskkk']
  const gBack=['    kkkkkkkkk','  kkhhhhhhhhhkk',' khhllhhhhhhhhhk',' khhhhhhhhhhhhhk',' khhhhhhhhhhhhhk',' khhhhhhhhhhhhhk',' khhhhhhhhhhhhhk','  khhhhhhhhhhhk','  khhhmhhhhhhhk','   kkhhssshkk']
  art(rear?gBack:profile?gProfile:quarter||seated?gQuarter:gFront,-8,-23)
  const ear=['k','kkk','ksskk','kseesk',' ksssk','  ksk']
  art(ear,-13,-21)
  if(!profile)art(ear.map(row=>[...row].reverse().join('')).map(row=>row.padStart(6)) ,7,-21)
  if(female){art(['khk','khk','kgk','khk',' kk'],-7,-15);if(!rear)art(['khk','khk',' khk'],4,-15)}
 }else if(ghost){
  const eFront=['     kkkkkkk','   kkhhhhhhhkk','  khhllhhhhhhhk',' khhsssssshhhhk',' khsssssssssssk',' khsseessseessk',' khssmssssmsssk',' khsssssssssssk','  khsssmssshhk','   kkhssssshkk']
  const eQuarter=['     kkkkkkk','   kkhhhhhhhkk','  khhllhhhhhhhk',' khhhssssshhhhk',' khhhsssssssssk',' khhsseessesssk',' khhssmssmssssk',' khhssssssssssk','  khhssssssshk','   kkhssssshkk']
  const eProfile=['     kkkkkkk','   kkhhhhhhhkk','  khhllhhhhhhhk',' khhhhhsssssssk',' khhhhhhssssssk',' khhhhhhsseessk',' khhhhhhssmsssk',' khhhhhsssssssk','  khhhsssssskk','   kkhssssshkk']
  const eBack=['     kkkkkkk','   kkhhhhhhhkk','  khhllhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhhk',' khhhhhhhhhhhhk','  khhhmhhmhhhk','   kkhhhhshkk']
  art(rear?eBack:profile?eProfile:quarter||seated?eQuarter:eFront,-8,-23)
  if(female&&!rear){art(['khhk',' khhk','  khk','   kk'],-8,-16);art(['khk','khk',' khk'],5,-16)}
  if(!seated){
   const drift=pose?.energy?Math.round(Math.sin(pose.phase*Math.PI*2)*1.5):0
   art([' kkkkkkkkk',' kvaaavvvk','  kvavvvk','   kvsvk','    kssk','     ksk','      kk'],-5+drift,-7)
   c.save();c.globalAlpha*=.6
   box(-8+drift,-3,1,2,pal.s);box(7+drift,-6,1,1,pal.e);box(-2+drift,1,1,1,pal.l)
   c.restore()
  }
 }
 if(zombie){
  // Carne desbotada e costuras: visíveis sem depender de uma cor de traje.
  if(!rear){
   art(profile?['  r',' rrr',' krk','  r']:['    r','   rr','  krk','   r'],-5,-17)
   art(profile?['uk','kk']:['uk    ku','kk    kk'],-4,-16)
   art(['krk',' rr',' k'],-2,-13)
  }else{art(['rrr',' k ','rrr'],-3,-16)}
  art(['rr','ur','rr'],-8,-7)
 }else if(gnome){
  // Engenheiros pequenos: óculos de cobre e lentes, com tira distinta na nuca.
  if(rear){art([' ggggggg','gaaaaaag',' ggggggg'],-5,-19)}
  else if(profile){art(['  gggg','  glog','  goog','   gg'],-1,-19)}
  else {art(['gggg gggg','gloggolog','goo g oog',' gg   gg'],-5,-19)}
  if(female){art(['ghg',' g ',' g '],-8,-15)}else if(!rear){art(['hhh',' h '],-2,-12)}
 }else if(voidborn){
  // Máscara mineral sem pupilas, cristais de vácuo e runas também na nuca.
  if(rear){art(['  pop',' pooop','  pop','   p'],-3,-21)}
  else{art(profile?['  koo','  opp','  koo','   o']:quarter?[' kooook',' koppok',' kooook','  ooo']:['kooookook','oppokoppo','kooookook',' ooooooo'],-5,-18)}
  art(['  p',' pop','pooop',' pop','  p'],-2,-27)
  if(female){art(['op','op','po'],-7,-15);if(!rear)art(['po','po','op'],5,-15)}
 }
 if(rear){
  // Placa dorsal com costura central e rebites, sem peitoral frontal.
  art([' kkkkkkkkk',' kvvaaaavk',' kvaaavavk',' kvvavavvk',' kvvaaaavk','  kgggggk'],-5,-12)
 }else if(profile||quarter){
  art(['  kgggk',' kvvaak',' kvaaak',' kgggak','  kkkk'], -2,-12)
 }
 if(female&&rear){
  const backHair=[0,4,7].includes(a.job)?[' khhhk',' khhhk','  kgk','  khk','  kgk','   kk']:['khhhhhhk','khhhhhhk',' khhhhkk','  khhhk','  khhhk','   khk','   kk']
  art(backHair,-4,-16)
 }
 if(seated){
 // Three-quarter profile and a bent arm on the near side of the saddle.
 if(!female&&!goblin&&!ghost&&!zombie&&!gnome&&!voidborn)art(['hhhhhsssssshh','hhhhskssswksh','hhhhskssssksk','khhhssssssss ',' khhhssssssk '],-6,-18)
 art(['kkgggkk    ','kglllgkk   ','kvvvvgvkk  ','kbbbkavvkgk',' kddkkggksk','  kkkk  kk '],-7,-13)
 }
 if(a.race===1){art(['ksk',' kssk','  kgk'],-10,-18);art(['  ksk',' kssk',' kgk'],6,-18)}
 if([1,5,6].includes(a.job))art(['      kk','    kkagk','   kaaaak','  kaagaaak',' kaggkggaak','kagk   kggak'],-6,-26)
 if(a.job===3&&!rear)art(['kaaaaaaaaak',' kdaaaaadk'],-5,-15)
 if(a.job===0||a.job===4)art(rear?['   kgggk','  kgvvvgk',' kgvdddvgk',' kgvdgdvgk','  kgdvdgk','   kgggk','     g']:['   kgggk','  kglllgk',' kgvaaavgk',' kgvaaavgk','  kgvavkg','   kgggk','     g'],-12,-12)
 if(!a.worn?.[0]&&[2,14].includes(a.job))art(['   g','  gw',' gw','gw','gw','gw','gw',' gw','  gw','   g'],-11,-15)
 if(!a.worn?.[0]&&[1,5,4,6,7].includes(a.job))art(['   g','  gag',' gaway'.replace('y','g'),'  gag',' ggggg','   g','   g','   g','   g','   g','   g','   g','   g','   g','   g','   g','   g','   g','   g'],6,-20)
 else if(!a.worn?.[0]&&![2,13,14].includes(a.job))art(['   w','  wv','  wv','  wv','  wv','  wv','  wv','gglgg','  g'],6,a.job===3?-13:-15)
 if(a.look||a.aurora||a.bag?.[11]||a.bag?.[17]){
 let f=a.look===1?'#6af6ff':a.look===2?'#ff833a':a.aurora?['','#8af','#e9f','#ffd54e'][a.aurora]:a.bag?.[17]?gold:'#6af6ff'
 glow(8,-15,7,f+'99')
 if(a.job===2){for(let j=0;j<12;j++)box(8+Math.round(Math.sin(j/4)*3),-17+j,1,1,f)}
 else if([1,4,5].includes(a.job))oval(9,-18,2,2,f)
 else box(9,-17,1,8,f)
 }
 if(!rear&&(a.bag?.[13]||a.bag?.[19]))oval(0,-10,1,1,a.bag[19]?gold:'#40ffdf')
 if(a.bag?.[12])for(let i of [-1,1])box(i*6-1,-12,4,2,gold)
 if(a.job===7){
 art(['w    g    w','vw  glg  wv',' vgggwgggv','  bbbgbbb','    wew'.replace('e','l')],-5,-25)
 glow(9,-18,7,'#40daffbb')
 art(['  wv',' wv','www',' v','v'],7,-21)
 }
 if(a.job===6){
 art(rear?['  g       g','  ag     ga','  kagaaagak',' kaaaaaaaaak','kaddaaaaaddak','kadadaaadadak','kadadaaadadak','kadadddddadak','kadaddaddadak',' kadaaaadak','  kdaaaadk','   kdaaadk']:profile?['  g       g','  ag     ga','  kagaaagak',' kaaaaaaaaak','kaddddwwwddak','kaddddwwwvdak','kadddkwwkvdak','kadddwwawwdak','kadddwwwwvdak',' kadwwwwvdak','  kdwwwwdk','   kdaaadk']:['  g       g','  ag     ga','  kagaaagak',' kaaaaaaaaak','kaddwwwwwddak','kadvwwwwwvdak','kadvkkwkkvdak','kadwkawakwdak','kadwwwkwwwdak',' kadwkwkwdak','  kdwwwwwdk','   kdaaadk'],-6,-26)
 glow(9,-18,6,'#41ffb4aa')
 }
 if(a.job>=8&&a.job<12)atlasHero(a,art,accent)
 if(a.job===12){
  // Faixa dourada, máscara escura, lenço e lâmina curta, mantendo anatomia e raça.
  art(rear?[' kgggggk',' kkkkkkk','     gg','     gg']:[' kgggggk','  kgagk','   kkk'], -4,-21)
  if(!rear)art([' kkkkkk',' kvvvvk','  kkkk'],-3,-14)
  art([' kggk',' kggk','  kgk','  kkk'],rear?4:-6,-13)
  if(!a.worn?.[0])art(['  w',' wv','wv',' g',' k'],8,-14)
 }
 if(a.job===13){
  // Faixa jade e dourada, quimono cruzado e bandagens nos punhos.
  if(!rear)art([' kgggggk','  kgggk',' kgggggk'],-4,-15)
  art(['  kaaak','  kggkk','  kggkk','  kkk'], -10,-10);art(['kaaak','kggkk','kggkk',' kkk'],7,-10)
  art(rear?['  kgk',' kgggk','  kgk']:[' kgggk','  kgk',' kgggk'],-3,-11)
  art(['kgagagagk',' kgggggk'],-4,-6)
  if(!a.worn?.[0]){box(10,-17,1,16,'#8d543c');box(10,-17,1,3,'#e9c07a');box(10,-3,1,2,'#e9c07a')}
 }else if(a.job===14){
  // Capuz de caça, sobretudo púrpura com prata e virote luminoso.
  art(rear?['  kkkkkkk',' kavvvvvak','kavvvvvvvak','kavvvvvvvak',' kavvvvavk']:['  kkkkkkk',' kavvvvvak','kavkkkkkvak','kavk   kvak','kavk   kvak'],-5,-25)
  art([' kggkk','kgvvkk',' kggkk'],rear?3:-7,-13)
  art([' kkkkkkkkk',' kvavvvavk',' kvavvvavk','kavv   vvak'],-5,-8)
  if(!a.worn?.[0]){art(['  g',' gw','gvw','gvw',' gv','  g'],-12,-13);glow(-10,-12,4,'#e7d6ff99')}
 }
 adorn(a,pose,step,seated)
 if(rear&&a.grade&&!a.cloakOff)paintCloak(a,seated,pose)
 c.restore()
}
function landscape(){
 sky.width=560;sky.height=340;c=sky.getContext('2d')
 let g=c.createLinearGradient(0,0,0,340)
 ;['#050e20','#1a3856','#44778b','#183346','#06121f'].forEach((s,i)=>g.addColorStop(i/4,s))
 box(0,0,560,340,g)
 for(let i=0;i<310;i++)box(R(560),R(170),1,1,'#f3f7ff80')
 for(let j=0;j<4;j++)for(let x=0;x<560;x++){
 let y=Math.round(137+j*39+Math.cos(x/49+j)*19+Math.sin(x/14)*7+R(4))
 box(x,y,1,340,['#254461','#203553','#122b40','#09182b'][j])
 if(R(5)===0){let h=R(40);for(let a=0;a<h;a++)box(x-Math.floor(a/6),y-h+a,1+2*Math.floor(a/6),2,['#254461','#203553','#122b40','#09182b'][j])}
 }
}
const feminineNames=['Guardiã','Arcanista','Patrulheira','Assassina','Templária','Ocultista','Necromante','Tempestária','Druida','Berserker','Artífice','Oráculo','Ninja','Monja','Caçadora de Criaturas Sombrias']
const creationName=i=>choice.gender===1?feminineNames[i]:classes[i][0]
const creationRoles=["Tanque","Magia","À distância","Assassino","Suporte","Drenagem","Invocação","Raio","Natureza","Fúria","Engenharia","Astros","Mobilidade","Artes marciais","Exorcismo"]
// Guia de escolha: descreve os papéis reais sem prometer habilidades ainda bloqueadas.
const creationGuides=[
 ['Defesa e resistência','Guerreiro de linha de frente com muita vida e proteção. Luta de perto, suporta pressão e abre espaço para o grupo.','Ideal para quem prefere sobreviver e proteger.'],
 ['Dano mágico em área','Conjurador de longo alcance com grande reserva de mana. Explode grupos de inimigos com Meteoro e Supernova, mas tem pouca vida.','Ideal para quem prefere magia e posicionamento.'],
 ['Ataques à distância','Arqueiro de longo alcance que usa flechas, perfuração e controle. Mantenha distância para explorar sua vantagem.','Ideal para quem prefere mobilidade e precisão.'],
 ['Dano explosivo corpo a corpo','Especialista em emboscadas e lâminas. Causa dano intenso de perto e depende de posicionamento e evasão.','Ideal para ataques rápidos e oportunistas.'],
 ['Cura, proteção e combate','Combatente sagrado resistente que usa martelo e magia de cura. Protege aliados com rituais de suporte.','Ideal para quem gosta de lutar e ajudar o grupo.'],
 ['Drenagem e suporte','Mago de maldições que combina dano, drenagem e recuperação. Pode apoiar aliados com rituais de cura.','Ideal para quem prefere controlar o ritmo da luta.'],
 ['Invocação e sobrevivência','Mago dos mortos-vivos que usa magia fúnebre, pode invocar um servo espectral e ressuscitar aliados.','Ideal para quem gosta de invocações e utilidade.'],
 ['Raios e conjuração rápida','Conjurador de tempestades que usa raios e ciclones. Tem conjuração de mira mais rápida e bom alcance.','Ideal para quem prefere magia ofensiva e velocidade.'],
 ['Natureza, controle e cura','Guardião da natureza que usa espinhos, cipós e floração. Combina controle de inimigos com cura de aliados.','Ideal para quem gosta de suporte versátil.'],
 ['Fúria e combate próximo','Guerreiro de machado com muita vida e bom dano de perto. Combina golpes fortes, roubo de vida e resistência.','Ideal para quem prefere avançar e manter a pressão.'],
 ['Engenharia e controle','Combatente de longo alcance com virotes, âncoras e minas. Usa engenhocas para controlar o espaço e atacar com segurança.','Ideal para quem prefere posicionamento tático.'],
 ['Magia astral e suporte','Conjurador de estrelas com grande reserva de mana. Combina dano mágico em área, proteção e rituais de cura.','Ideal para quem gosta de magia e suporte.'],
 ['Mobilidade e selos','Ninja de Éldor com lâminas, teleporte marcado, ecos de criaturas caídas e dominação temporária de monstros comuns.','Ideal para quem gosta de posicionamento, velocidade e controle.'],
 ['Artes marciais e Chi','Monge de punhos e bastão. Acumula Chi em golpes básicos que acertam monstros e libera técnicas de proteção, cura e dano em grupo.','Ideal para quem prefere cadência, combos e sobrevivência.'],
 ['Exorcismo e caça','Caçador de criaturas sombrias com virotes, selos de luz e purificação. Marca um inimigo, amplificando os golpes contra ele.','Ideal para quem prefere caçar à distância e confrontar criaturas de Sombra.']
]
const classTooltip=document.getElementById('classTooltip')
const classGuide=document.getElementById('classGuide')
let tooltipAnchor=null
function renderClassGuide(el,i){
 const [label,description,style]=creationGuides[i]
 el.replaceChildren()
 const heading=document.createElement('strong');heading.textContent=creationName(i)+' · '+label
 const detail=document.createElement('p');detail.textContent=description
 const preference=document.createElement('small');preference.textContent=style
 el.append(heading,detail,preference)
 if(!rules.raceAllows(choice.race,i)){
  const locked=document.createElement('p');locked.className='class-restricted';locked.textContent='Indisponível para '+rules.raceInfo(choice.race).name+'. Troque o povo para selecionar esta classe.';el.append(locked)
 }
}
// Um único painel e tooltip servem a criação e o menu Personagem.
function renderRaceGuide(el,i,{compact=false}={}){
 const race=rules.raceInfo(i),rows=rules.raceBenefits(i)
 el.replaceChildren();el.style.setProperty('--race-accent',race.color)
 const title=document.createElement('strong');title.textContent=race.name+' · Passivas raciais';el.append(title)
 for(const row of rows){
  const div=document.createElement('div');div.className='race-bonus'
  const label=document.createElement('span');label.textContent=row.name
  const value=document.createElement('b');value.textContent=row.value
  div.append(label,value);el.append(div)
  if(!compact){const detail=document.createElement('small');detail.textContent=row.detail;el.append(detail)}
 }
 const availability=document.createElement('small');availability.className='race-classes';availability.textContent=race.jobs?'Classes disponíveis: '+rules.raceJobs(i).map(j=>classes[j][0]).join(', ')+'.':'Todas as classes disponíveis.';el.append(availability)
 const note=document.createElement('small');note.textContent=compact?'Passe o mouse ou toque para ver os detalhes.':'Sempre ativas · não consomem pontos ou espaço na barra.';el.append(note)
}
function raceDetails(parent,i){
 const details=document.createElement('details');details.className='race-details'
 const summary=document.createElement('summary');summary.textContent='✦ Bônus raciais · '+rules.raceInfo(i).name
 summary.title=rules.raceBenefits(i).map(r=>r.name+' '+r.value+': '+r.detail).join('\n')
 const body=document.createElement('div');body.className='race-guide';renderRaceGuide(body,i);details.append(summary,body);parent.append(details);return details
}
function hideClassTooltip(){
 classTooltip.hidden=true;tooltipAnchor=null
}
function showClassTooltip(button,i,race=false){
 if(!matchMedia('(hover: hover) and (pointer: fine)').matches||createScreen.hidden)return
 tooltipAnchor=button;race?renderRaceGuide(classTooltip,i):renderClassGuide(classTooltip,i);classTooltip.hidden=false
 const r=button.getBoundingClientRect(),w=classTooltip.offsetWidth,h=classTooltip.offsetHeight
 classTooltip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2))+'px'
 classTooltip.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top-h-8>=8?r.top-h-8:r.bottom+8))+'px'
}
createScreen.addEventListener('scroll',hideClassTooltip,{passive:true})
window.addEventListener('resize',hideClassTooltip)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideClassTooltip()})
function refresh(){
 hideClassTooltip()
 let a=choice
 for(let [el,key,list] of [[genders,'gender',['Masculino','Feminino']],[races,'race',rules.races.map(r=>r.name)],[jobs,'job',classes.map((_,i)=>creationName(i))],[skins,'skin',rules.raceInfo(a.race).skin||rules.skin],[hairs,'hair',rules.raceInfo(a.race).hair||rules.hair],[colors,'color',rules.colors]]){
 el.replaceChildren()
 list.forEach((v,i)=>{
 let b=document.createElement('button');b.type='button';b.className=a[key]===i?'on':'';b.setAttribute('aria-pressed',String(a[key]===i))
 b.dataset.choice=key+'-'+i
 if(v[0]==='#'){
  b.classList.add('swatch');b.style.setProperty('--swatch',v);b.title=({skin:'Tom de pele',hair:'Cabelo',color:'Traje'}[key])+' '+(i+1);b.setAttribute('aria-label',b.title)
  if(key!=='color'){let pic=canvas(26,24);sprite({...a,[key]:i},13,28,1);b.append(pic)}
 }else{
  let pic=canvas(34,34);sprite({...a,...(el===jobs?{job:i,color:i}:{[key]:i})},17,30,1);b.append(pic)
  let name=document.createElement('div');name.textContent=v;b.append(name);b.setAttribute('aria-label',v)
  if(el===jobs){
   const locked=!rules.raceAllows(a.race,i)
   b.setAttribute('aria-disabled',String(locked));b.classList.toggle('race-locked',locked)
   let type=document.createElement('small');type.textContent=locked?'🔒 Indisponível':creationRoles[i];b.append(type)
   b.setAttribute('aria-description',creationGuides[i].join('. ')+(locked?' Classe indisponível para '+rules.raceInfo(a.race).name+'.':''))
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showClassTooltip(b,i)})
   b.addEventListener('pointerleave',()=>{if(tooltipAnchor===b)hideClassTooltip()})
   b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showClassTooltip(b,i)})
   b.addEventListener('blur',()=>{if(tooltipAnchor===b)hideClassTooltip()})
  }
  b.style.setProperty('--portrait-accent',el===jobs?rules.colors[i]:el===races?rules.races[i].color:rules.colors[a.color])
  if(el===races){
   b.setAttribute('aria-description',rules.raceBenefits(i).map(r=>r.name+' '+r.value+'. '+r.detail).join(' '))
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showClassTooltip(b,i,true)})
   b.addEventListener('pointerleave',()=>{if(tooltipAnchor===b)hideClassTooltip()})
   b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showClassTooltip(b,i,true)})
   b.addEventListener('blur',()=>{if(tooltipAnchor===b)hideClassTooltip()})
  }
 }
 b.onclick=()=>{
  if(el===jobs&&!rules.raceAllows(a.race,i)){renderClassGuide(classGuide,i);return}
  a[key]=i;if(el===jobs)a.color=i
  if(el===races&&!rules.raceAllows(a.race,a.job)){a.job=rules.raceJobs(a.race)[0];a.color=a.job}
  refresh();el.querySelector('[data-choice="'+key+'-'+i+'"]')?.focus({preventScroll:true})
 };el.append(b)
 })
 }
 trait.replaceChildren();raceDetails(trait,a.race)
 // A linha curta permanece visível mesmo com o painel recolhido, inclusive por toque.
 const selected=document.createElement('div');selected.className='race-preview';selected.textContent=rules.raceBenefits(a.race).map(r=>r.value).join(' · ')+' · '+rules.raceJobs(a.race).length+' classes disponíveis';trait.prepend(selected)
 renderClassGuide(classGuide,a.job)
 jobName.textContent=creationName(a.job)
 role.textContent=['Linha de frente • Defesa prolongada','Magia • Explosões em área','Longo alcance • Imobilização','Corpo a corpo • Dano explosivo','Suporte • Cura e proteção','Suporte • Cura e drenagem','Mortos-vivos • Drenagem de vida','Raio • Mira com conjuração 20% mais rápida','Natureza • Raízes e cura','Machado • Roubo de vida','Engenharia • Alcance e controle','Astros • Cura e dano em área','Véu • Teleporte e controle','Chi • Combos e meditação','Exorcismo • Marcas e purificação'][a.job]
 let s=rules.stats({...a,level:1,hits:0,talents:[0,0,0],bag:Array(16).fill(0)})
 classCount.textContent='CLASSE '+(a.job+1)+' DE '+classes.length
 stats.replaceChildren()
 const values=[['♥ Vida',s.hp,230,'#dd6865'],['✦ Mana',s.mp,220,'#65a8ea'],['⚔ Ataque',s.atk,50,'#e5b563']]
 for(const [label,value,max,color] of values){let item=document.createElement('div');item.className='creationStat';item.style.setProperty('--meter',color);let title=document.createElement('div');title.textContent=label+' · '+value;let meter=document.createElement('progress');meter.max=Math.max(max,value);meter.value=value;meter.setAttribute('aria-label',label);item.append(title,meter);stats.append(item)}
 classSkills.replaceChildren()
 for(let i=0;i<4;i++){let item=document.createElement('div');item.title=rules.skillName(a,i);item.append(icon(i));let name=document.createElement('div');name.textContent=rules.skillName(a,i);item.append(name);classSkills.append(item)}
 c=avatar.getContext('2d');c.clearRect(0,0,200,190)
 glow(100,99,99,rules.colors[a.color]+'bb')
 for(let j=0;j<2;j++){c.beginPath();c.arc(100,96,76-j*5,0,7);c.strokeStyle='#ffdb9177';c.stroke()}
 for(let i=0;i<24;i++)oval(100+Math.cos(i*Math.PI/12)*74,96+Math.sin(i*Math.PI/12)*74,i%3?1:2,i%3?1:2,gold)
 for(let [y,w,h,f] of [[168,76,19,'#070e1f'],[164,76,18,'#394057'],[159,68,17,'#a98959'],[158,67,16,'#192643'],[158,45,10,'#060f22']])oval(100,y,w,h,f)
 sprite(a,100,160,5)
}
function randomName(){nickname.value=['Aren','Lys','Nym','Eld','Val','Syr'][R(6)]+['ora','iel','ion','aris','en','wyn'][R(6)]}
landscape();refresh();randomName()
for(const [button,step] of [[prevJob,-1],[nextJob,1]])button.onclick=()=>{const available=rules.raceJobs(choice.race),i=available.indexOf(choice.job);choice.job=available[(i+step+available.length)%available.length];choice.color=choice.job;refresh()}
let creatingHero=false
function createSelectedHero(){
 if(accountRequired&&!accountName){showAccount();return}
 if(creatingHero)return
 if(!rules.raceAllows(choice.race,choice.job)){errorText.textContent='Escolha uma classe compatível com seu povo.';return}
 const name=nickname.value.trim()
 if(!/^[-\p{L}0-9 ]{2,16}$/u.test(name)){errorText.textContent='Escolha um nome de 2 a 16 letras ou números.';nickname.focus();return}
 errorText.textContent='Criando seu personagem…';cmd.create={...choice,name};creatingHero=true;start.disabled=true;quickEnter.disabled=true
}
start.onclick=createSelectedHero;quickEnter.onclick=createSelectedHero
nickname.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();createSelectedHero()}})
randomLook.onclick=()=>{choice.skin=R(rules.skin.length);choice.hair=R(rules.hair.length);choice.color=R(rules.colors.length);refresh()}

let timer
function tell(s){toast.textContent=s;clearTimeout(timer);timer=setTimeout(()=>toast.textContent='',2100)}
const shortcuts='1234567890-'
function toggleMount(){
 if(p.favorite>=0)lifeAction('animal',p.favorite)
 else{current=8;popup.hidden=false;city(4)}
}
function cancelMagic(){
 if(!castHud.hidden)cmd.cancelCast=true
 aim=null
}
function syncTouchActions(){
 const busy=!popup.hidden||!!p.down||!!p.out||mobileControls.blocked()
 touchActions.toggleAttribute('hidden',busy)
 const magic=!!aim||!castHud.hidden
 touchCancel.hidden=!magic||busy
 if(magic||busy)setTouchMenu(false)
 touchToggle.hidden=magic
 mobileAttack.hidden=magic||busy||!mobileControls.mobile()
}
function setTouchMenu(open){
 touchToggle.setAttribute('aria-expanded',String(open))
 touchMenu.hidden=!open
}
function initTouchActions(){
 touchToggle.onclick=()=>setTouchMenu(touchMenu.hidden)
 mobileAttack.onclick=()=>{mobileControls.stop();if(p.target)autoTarget();else cycleTarget();syncTouchActions()}
 touchCancel.onclick=()=>{cancelMagic();syncTouchActions()}
 const actions={target:cycleTarget,attack:autoTarget,cross:useCrossing,mount:toggleMount,quest:()=>panel(4),journal:()=>panel(10)}
 touchMenu.onclick=e=>{
  const action=e.target.closest('button[data-touch]')?.dataset.touch
  if(!action||!p||p.down||p.out)return
  setTouchMenu(false);mobileControls.stop();actions[action]();syncTouchActions()
 }
}
function init(){
 createScreen.hidden=true
 c=face.getContext('2d');sprite(p,18,41,1.5)
 let skills=[...classes[p.job].slice(5),'Poção',...runes.map(k=>items[k])]
 skills.concat(['Oficina [C]','Personagem [B]','Mapa [M]','Guia [H]']).forEach((title,i)=>{
 let b=document.createElement('button')
 b.title=title+' '+(['Ataque básico','13 PM','22 PM • área','24 PM • cura e proteção','+45 PV',...effects][i]||'')
 if(i<11){b.dataset.skill=i;b.setAttribute("aria-label",title);b.removeAttribute("title")}
 if(i<5||i>=11)b.append(icon(i>=11?i-6:i))
 else{
 let a=canvas(24,24),f=['#ff7035','#79efff','#52ff82','#e779ff','#ffde58','#fff7a3'][i-5]
 box(0,0,24,24,ink);glow(12,12,17,f);oval(12,12,8,10,'#18213b')
 c.font='bold 15px serif';c.fillStyle=f;c.textAlign='center';c.fillText(['ᚱ','ᛉ','ᛟ','ᚾ','ᛋ','ᛞ'][i-5],12,17)
 b.append(a)
 }
 b.onclick=()=>{if(i<11)cmd.k=i;else panel(i-11)}
 if(i<11)b.insertAdjacentHTML('beforeend','<i>'+shortcuts[i]+'</i><u></u><span></span>')
 buttons.push(b);(i<11?bar:menus).append(b)
 })
}
function closePanel(){current=-1;popup.hidden=true;delete popup.dataset.view}
function inventory(){return p.bag.map((n,i)=>n?(gearIds.includes(i)?gearLabel(i):items[i])+' × '+n:'').filter(Boolean).join(' · ')}
function panel(i,details=false,npc){
 if(!p||mobileControls.blocked())return
 mobileControls.stop()
 current=i;popup.hidden=false;popup.dataset.view=i
 aim=null
 if(i===14)return openWalkingTalk(npc)
 if(i===38)return libraryJournal()
 if(i===37)return openImmortals(npc)
 if(i===16)return caravanPanel()
 if(i===36)return rareHuntPanel()
 if(i===24)return villagePanel()
 if(i===25)return seaPanel()
 if(i===2&&!details&&!state.war)return worldMap()
 if(i===2&&seaRoom())return seaMap()
 if(i===17)return vigiliaPanel()
 if(i===18)return companhiasPanel()
 if(i===29)return oddPanel()
 if(i===33)return standPanel()
 if(i===32)return geoPanel()
 if(i===31)return yardPanel()
 if(i===30)return tiesPanel()
 if(i===28)return realmPanel()
 if(i===27)return homePanel()
 if(i===22)return ecosPanel()
 if(i===21)return collectionPanel()
 if(i===20)return cryptPanel()
 if(i===19)return muralPanel()
 if(i===13)return openGrimoire()
 if(i===12)return socialPanel()
 if(i===5)return marketPanel()
 if(i===11)return adventure()
 if(i===10)return journal()
 if(i===9)return journey()
 if(i===4&&state.crypt?.active)return panel(20)
 if(i===4)return storyPanel(state.eldorStory?.step>0&&!state.eldorStory.complete&&!state.farol?.active?3:state.lighthouse.step>0?2:state.survey.unlocked?1:0)
 if(i===8)return city(0)
 if(i>=5)return expedition(i)
 popup.innerHTML='<button onclick="closePanel()">✕</button><b>'+['Oficina','Personagem','Mapa da região','Guia do aventureiro','Caçada'][i]+'</b><hr>'
 if(i===0){
 if(state.crypt?.title)popup.insertAdjacentHTML('beforeend','<button type=button onclick="panel(20)">Lanterna de Raiz</button>')
 popup.insertAdjacentHTML('beforeend','<div class=tome-entry><button onclick="panel(13)">Abrir Grimório de Ofício</button><p>Receitas exclusivas da sua classe, sem trocar as habilidades iniciais.</p></div>')
 cedarWorkshop(popup,state.caravan)
 popup.innerHTML+='<em>Ofício '+rules.craftLevel(p)+' · '+p.crafts%5+'/5 para subir</em><p>'+inventory()+'</p><hr>'
 recipes.forEach(([id,q,cost,l],j)=>{
 q=rules.yield(p,id,q)
 let mult=[11,12,13].includes(id)?p.bag[id]+1:1
 let desc=effects[runes.indexOf(id)]||({11:'+3 ataque',12:'+10 vida',13:'+10 mana',17:'+12 ataque',18:'+40 vida',19:'+40 mana'})[id]||''
 let req=Object.keys(cost).map(k=>items[k]+' × '+cost[k]*mult).join(' + ')
 popup.innerHTML+='<div class=row><div>'+(gearIds.includes(id)?gearLabel(id):items[id])+(q>1?' × '+q:'')+' <em>'+desc+'</em><small>'+req+'</small></div><button onclick="cmd.recipe='+j+'">'+(rules.craftLevel(p)<l?'Ofício '+l:'Criar')+'</button></div>'
 })
 }else if(i===1){
 gearScreen=details?'details':'gear'
 if(!details){renderEquipped(popup);return}
 popup.insertAdjacentHTML('beforeend','<button type=button class=kit-back aria-label="Voltar para equipamentos" onclick="panel(1)">← Equipamentos</button>')
 let s=rules.stats(p)
 popup.innerHTML+='<strong>EQUIPAMENTO · '+(rules.trades[p.trade]||'Sem profissão')+'</strong><p>'+gearIds.map(j=>gearLabel(j,items[j]+(p.bag[j]?' ◆':' ◇'))).join('　')+'</p><hr>'
 popup.innerHTML+=rules.raceInfo(p.race).name+' · '+classes[p.job][0]+' · Nível '+p.level+'<br>XP '+p.xp+' / '+rules.progression.need(p.level)+' · Ataque '+s.atk+' · Ouro '+p.gold+'<br>Abates '+p.kills+' · Honra PvP '+p.honor+'<hr>Domínio de combate +'+Math.floor(Math.sqrt(p.hits/5))+' · Coleta +'+Math.floor(Math.sqrt(p.gathers/10))+' · Ofício '+rules.craftLevel(p)
  const ranks=rules.attributeRanks(p),points=rules.attributePoints(p)
  popup.innerHTML+='<hr><strong>ATRIBUTOS DE COMBATE</strong><p>'+points+' pontos disponíveis · 2 por nível · máximo '+rules.attributeCap+' por atributo</p>'
  const bstats=rules.battleStats(p)
  popup.innerHTML+='<div class="codexCard">Crítico '+bstats.crit+'% · Perfuração '+bstats.pen+' pp<br>Armadura '+bstats.armor+'% · Égide '+bstats.ward+'%</div><div id="raceAttributes"></div>'
  raceDetails(document.getElementById('raceAttributes'),p.race)
  rules.attributeCatalog.forEach(([name,info],i)=>{
   popup.innerHTML+='<div class=row><div>'+name+' · '+ranks[i]+'<small>'+info+'</small></div><button aria-label="Investir em '+name+'" '+(points&&ranks[i]<rules.attributeCap?'':'disabled')+' onclick="spendAttribute('+i+')">+</button></div>'
  })
  {
   const profile=rules.aimedSkill(p,state.adventure?.signature||rules.signature(p.job)).classMastery
   if(profile){
    const allowed=points>0&&profile.rank<rules.specializationMasteryCap
    popup.innerHTML+='<div class="row"><div>Maestria de Especialização · '+profile.rank+'/'+rules.specializationMasteryCap+'<small>'+rules.specializationMasteryText(profile)+' Cada ponto custa 1 ponto de atributo.</small></div><button aria-label="Investir em Maestria de Especialização" '+(allowed?'':'disabled')+' onclick="send(&quot;mastery&quot;)">+</button></div>'
   }else popup.innerHTML+='<p>Maestria de Especialização: escolha sua subclasse em Jornada (I) → Treino a partir do nível 2.</p>'
  }
  const learned=p.discipline||[]
 popup.innerHTML+='<hr><em>Talentos · '+rules.signature(p.job).name+'</em><small class="talentNote">Uma escolha permanente por nível. O último talento exige um anterior do mesmo ramo.</small>'
 for(const [tier,level] of [3,6,10].entries()){
 popup.innerHTML+='<div class="talentTier"><b>Nv. '+level+'</b>'+rules.paths.map((path,i)=>{
 const [,label,n]=path[tier],active=learned[tier]===i
 const enabled=learned.length===tier&&p.level>=level&&(tier<2||learned.includes(i))
 return '<button '+(active?'class="chosen" ':'')+(enabled?'':'disabled ')+'onclick="send(&quot;learn&quot;,{i:'+i+'})">'+(active?'✓ ':'')+rules.disciplines[p.job][i]+'<small>'+label+' '+(n>1?'+':'')+Math.round((n-1)*100)+'%</small></button>'
 }).join('')+'</div>'
 }
 popup.innerHTML+='<hr><strong>INVENTÁRIO</strong><p>'+inventory()+'</p><hr><button onclick="cmd.recall=true;closePanel()">Voltar ao bosque</button><button onclick="newHero()">Trocar herói</button>'
  popup.innerHTML+='<hr><em>Especializações · '+rules.points(p)+' pts disponíveis</em>'
 rules.talents[p.job].forEach((v,j)=>{
 let n=[p.job===2||p.job===3?4:3,p.job===0||p.job===4?15:10,[1,5].includes(p.job)?2:1][j]
 popup.innerHTML+='<div class=row><div>'+v+' · '+p.talents[j]+'<small>+'+n+' '+['ataque','vida máxima','mana por segundo'][j]+' por ponto</small></div><button '+(rules.points(p)?'':'disabled')+' onclick="cmd.talent='+j+'">+</button></div>'
 })
 }else if(i===2){
 if(rules.isCapital(p.room))return capitalMap()
 popup.innerHTML+='<canvas id=atlas width=300 height=212></canvas>Branco · você　 Vermelho · inimigos　 Azul · minério　 Verde · erva　 Turquesa · peixe　 Âmbar · madeira<hr>Ao leste da ponte começa o PvP livre. Os limos vermelhos dão o triplo de XP.'
 if(!p.room)popup.innerHTML+='<hr>Oeste · Siga a estrada até o Vale dos Raios e as Ruínas do Farol. As criaturas resistem a raio e são vulneráveis a sombra.'
 popup.insertAdjacentHTML('beforeend','<hr>Rotas locais · Clique para caminhar. Use P ao chegar.<br>')
 for(const r of rules.routes.filter(r=>r.from===p.room)){
 const b=document.createElement('button')
 b.textContent=rules.isCapital(r.to)?'Caminhar até a passagem para '+rooms[r.to]:(r.kind==='boat'?'⚓ ':r.kind==='cave'?'▼ ':'♜ ')+rooms[r.to]
 b.onclick=()=>{closePanel();approach(r)}
 popup.append(b)
 }
 mini(atlas,p.room?0:state.war?-8500:p.x,p.room?0:state.war?-850:p.y,p.room?4:state.war?9:6.55)
 if(!p.room)atlasMenu()
 if(!p.room){
 node(popup,'p','Sul · Siga a estrada até os Campos de Âmbar. A ponte a leste leva à Torre da Vigília em PvP livre.')
 const go=node(popup,'button','Caminhar para o sul')
 go.onclick=()=>{closePanel();Object.assign(cmd,{x:-35,y:655,auto:null})}
 }
 }else if(i===3){
 popup.innerHTML+='Clique em um aliado para selecionar ou em você para curar a si. E socorre. R e F são de Templários, Ocultistas, Druidas e Oráculos. Necromantes ressuscitam aliados com X. Ninjas usam R/F para teleporte e retorno, X/Z para ecos e dominação em PvE. Monges acumulam Chi em ataques básicos; Q, R e F gastam Chi em PvE. Caçadores marcam com R e purificam com F. Y e U ativam a mira. O usa a mira da classe. M mostra as rotas. P atravessa uma passagem próxima. N abre as Crônicas. Q atinge inimigos ao redor. O Necromante invoca com Z. Saia das áreas vermelhas antes do impacto.<hr>K　Missões de Éldor<br>L　Diário, bestiário e estatísticas<br>Tab　Alternar alvo · Espaço　Atacar<br>Elites têm coroa, vida dobrada e deixam equipamento. Mantenha os abates em sequência por até 15 s para ganhar ouro adicional.<hr>WASD ou clique para andar. Clique em um inimigo para atacar ou em cristais e plantas para coletar. Atravesse o rio pela ponte.<hr>'+classes[p.job].slice(5).map((v,k)=>(k+1)+'　'+v+' · '+hintText(k)).join('<br>')+'<br>5　Poção<hr>'+runes.map((v,k)=>shortcuts[k+5]+'　'+items[v]+' · '+effects[k]).join('<br>')+'<hr>Shift + R　Montar ou desmontar<br>T　Cidades · V　Mercado · J　Expedições<br>C　Oficina · B　Personagem · M　Mapa · F2　Bolsa<br>Enter　Chat · Esc　Fechar<br>O equipamento criado é aplicado automaticamente. No PvP, vencer rende honra, ouro e experiência. Ao cair fora da arena, aguarde até 30 s por ressurreição ou volte ao bosque.'
 }else popup.innerHTML+='A cada três limos, ganhe 30 moedas e uma poção. Limos azuis ao norte e sul dão o dobro de experiência.<hr>Progresso　'+p.kills%3+' / 3'
}
function newHero(){
 localStorage.removeItem('valdora');location.reload()
}
onkeydown=e=>{
 if(!p||mobileControls.blocked())return
 let k=e.key.toLowerCase()
 if(k==='escape'){const modal=!popup.hidden;cancelMagic();setTouchMenu(false);closePanel();if(!modal&&!bagWindow.hidden&&!bagPrefs.pinned)showBag(false);document.activeElement.blur();return}
 if(k==='f2'){e.preventDefault();if(!e.repeat)showBag();return}
 if(e.target.tagName==='SELECT')return
 if(e.target.tagName==='INPUT')return
 if((k==='enter'||k===' ')&&e.target.id==='missions'){e.preventDefault();panel(4);return}
 if(k==='enter'&&e.target.tagName==='BUTTON')return
 if(k==='enter'){if(byEl('chatBody').hidden)byEl('chatFold').click();if(chat.disabled)chooseChannel('all');chat.focus();return}
 if(k===' '&&e.shiftKey&&popup.hidden&&e.target===document.body){e.preventDefault();if(!e.repeat)send('fly');return}
 if(k===' '&&popup.hidden&&e.target===document.body){e.preventDefault();autoTarget();return}
 if(k==='r'&&e.shiftKey){if(!e.repeat)toggleMount();return}
 if(k==='k'&&!e.repeat){current===4?closePanel():panel(4);return}
 if(k==='n'&&!e.repeat){current===11?closePanel():panel(11);return}
 if((e.code==='Semicolon'||k===';')&&!e.repeat){aimTome();return}
 if(k==='o'&&!e.repeat){beginAim(-1);return}
 if(k==='p'&&!e.repeat){useCrossing();return}
 if(k==='.'&&!e.repeat){send('power');return}
 if(k==='='&&!e.repeat){send('innerUse');return}
 if(k===']'&&!e.repeat){if(current===30)closePanel();else{tieTab=4;panel(30)}return}
 if((k==="'"||e.code==='Backquote')&&!e.repeat){send('fateUse');return}
 if(k==='['&&!e.repeat){send('spiritUse');return}
 if(k==='/'&&!e.repeat){e.preventDefault();send(essenceOpen()?'strikeTake':'strikeUse');return}
 if(k===','&&!e.repeat){tame();return}
 if((k==='y'||k==='u')&&!e.repeat){beginAim(k==='y'?0:1);return}
 const rite=rules.rites(p).findIndex((s,i)=>rules.allowed(p,i)&&s.key.toLowerCase()===k)
 if(rite>=0&&!e.repeat){castRite(rite);return}
 if(k==='l'&&!e.repeat){current===10?closePanel():panel(10);return}
 if(k==='tab'&&!e.repeat&&popup.hidden&&(e.target===document.body||e.target===world)){e.preventDefault();cycleTarget();return}
 if(k==='i'&&!e.repeat){current===9?closePanel():panel(9);return}
 if('vgjt'.includes(k)&&!e.repeat){panel(5+'vgjt'.indexOf(k));return}
 keys[k]=1
 if(shortcuts.includes(k))cmd.k=shortcuts.indexOf(k)
 if('cbmh'.includes(k)&&!e.repeat)current==='cbmh'.indexOf(k)?closePanel():panel('cbmh'.indexOf(k))
}
onkeyup=e=>delete keys[e.key.toLowerCase()]
onblur=()=>keys={}
let archive=JSON.parse(localStorage.heroes||'[]')
function roster(){
 document.querySelector('#roster')?.remove()
 if(!archive.length)return
 let div=document.createElement('div');div.id='roster';div.textContent='Continuar com '
 for(let h of archive){
 let b=document.createElement('button');b.textContent=h.name;b.onclick=()=>{token=h.token};div.append(b)
 }
 start.before(div)
}
roster()
const wire=stateDelta.client()
let keyboardWalking=false
mobileControls.mount({canMove:()=>!!p&&popup.hidden&&!p.down&&!p.out,onGate:()=>{keys={};delete cmd.walk;delete cmd.x;delete cmd.y;delete cmd.auto;if(p)syncTouchActions()}})
async function sync(){
 // No alpha online, não faça dezenas de pedidos sem sessão. A tela continua interativa.
 if(accountRequired&&!accountName&&!p){createScreen.hidden=false;start.disabled=false;setTimeout(sync,250);return}
 if(p){
 // The joystick shares the keyboard's bounded server-owned movement path.
 const [jx,jy]=mobileControls.vector(),blocked=mobileControls.blocked()
 let dx=blocked?0:jx||jy?jx:(keys.d||0)-(keys.a||0),dy=blocked?0:jx||jy?jy:(keys.s||0)-(keys.w||0)
 if(dx||dy){cmd.walk=[dx,dy];delete cmd.x;delete cmd.y;delete cmd.auto;keyboardWalking=true}
 else if(keyboardWalking){if(cmd.x==null&&cmd.y==null)cmd.walk=[0,0];keyboardWalking=false}
 }
 let request={...cmd,token,seen:wire.seen,ecoView:current===22&&(!state?.ecos||cmd.action||Date.now()-ecoUpdate>1500)?true:undefined};communityRequest(request)
 let body=JSON.stringify(request),lastSecond=Math.floor(state?.now/1000);cmd={}
 try{
 let data=wire.read(await (await fetch('/sync',{method:'POST',body})).json())
 if(!data.id){
 if(data.loginRequired){accountRequired=true;accountName='';syncAccountGate();if(popup.hidden)showAccount()}
 if(p){localStorage.removeItem('valdora');location.reload();return}
 if(request.create){creatingHero=false;quickEnter.disabled=false}start.disabled=creatingHero;if(data.note)errorText.textContent=data.note;createScreen.hidden=false
 if(request.token===token&&token){localStorage.removeItem('valdora');token=null;roster()}
 setTimeout(sync,180);return
 }
 if(!data.ecos)data.ecos=state?.ecos
 state=data
 if(current===22&&request.ecoView){ecoUpdate=Date.now();ecosPanel()}
 npcClock.ingest(data.now,performance.now())
 walkingSnapshot(performance.now())
 data.adventure.balance.forEach((stats,i)=>rules.classes[i].splice(1,4,...stats))
 let old=p;p=data.players.find(a=>a.id===data.id)
 if(old?.room!==p.room||request.recall){rideMotion.reset();footMotion.reset();ridePoses.clear()}
 rideMotion.ingest(data.players,performance.now(),data.now)
 footMotion.ingest([...data.players,...data.mobs],performance.now(),data.now)
 huntUpdate(old,request,lastSecond);syncAdventure(old,request)
 if(!old){
 token=localStorage.valdora=data.token
 if(!archive.some(h=>h.token===token)){archive.push({token,name:p.name});if(!accountName)localStorage.heroes=JSON.stringify(archive)}
 init();initBag();initSupport();initCommunity();if(mobileControls.mobile()&&!chatBody.hidden)chatFold.click();initTouchActions();awaken.hidden=false;applyHud();mobileControls.refresh()
 }else{
 if(current===9&&(request.action||old.room!==p.room||old.pack.length!==p.pack.length||journeyTab>0&&journeyTab<5&&lastSecond!==Math.floor(state.now/1000))){
 let top=popup.scrollTop;journey(journeyTab);popup.scrollTop=top
 }
 
 if(current===8&&tab===4&&lastSecond!==Math.floor(state.now/1000))updateStableProgress()
 if(current===8&&request.action?.op==='visit'&&rules.isCapital(p.room)&&old.room!==p.room)closePanel()
 if(current===8&&(request.action||old.room!==p.room)){
 let top=popup.scrollTop
 if(old.room!==5&&p.room===5)closePanel()
 else{city(old.room!==p.room?0:tab);popup.scrollTop=top}
 }
 if(current===7&&(request.action||Math.floor(state.now/1000)!==lastSecond)){
 let top=popup.scrollTop;panel(current);popup.scrollTop=top
 }
 if(current===6&&(request.action||guildShown!==guildFacts()))refreshGuilds(!request.action)
 
 if(!p.room&&!old.room&&p.x>175&&old.x<=175)tell('Atenção! PvP livre após a linha vermelha')
 if(rules.zone(p)&&!rules.zone(old))tell('⚔ PvP livre ativado')
 if(old.room!==p.room){keys={};mobileControls.stop()}
 renderWalkingTalk();renderImmortals()
 if(p.gathers>old.gathers)tell('Coleta concluída · +4 XP')
 if(p.kills>old.kills)tell('+'+(p.gold-old.gold)+' ouro · +Essência')
 if(p.honor>old.honor)tell('Vitória PvP · +1 honra')
 if(p.pack.length>old.pack.length)tell('Nova peça · '+pieceName(p.pack.at(-1))+' [F2]')
 if(rules.mounts.includes(p.mount)){
  const rank=rules.mountProgress(p,p.mount).rank
  if(rank>rules.mountProgress(old,p.mount).rank)tell(rules.animals[p.mount]+' · Vínculo '+rank+'/4. Velocidade melhorada!')
 }
 if(!old.owned.includes(0)&&p.owned.includes(0))tell('Corcel recebido! Shift + R para montar.')
 else if(p.level>old.level)tell('Nível '+p.level+' · B para especializar')
 if(current===1&&gearScreen==='gear'&&(request.action||p.pack.length!==old.pack.length||p.level!==old.level||p.worn.some((id,i)=>id!==old.worn[i])))panel(1)
 if(current===1&&gearScreen==='details'&&(p.discipline?.length!==old.discipline?.length||rules.points(p)!==rules.points(old)||rules.attributePoints(p)!==rules.attributePoints(old))){const top=popup.scrollTop;panel(1,true);popup.scrollTop=top}
 if(current===0&&(p.crafts!==old.crafts||p.gathers!==old.gathers||p.kills!==old.kills)){let top=popup.scrollTop;panel(0);popup.scrollTop=top}
 }
 if(data.note)tell(data.note)
 syncCastHud(data.casting,data.now);syncTouchActions();mobileControls.refresh()
 syncSupport();syncGrimoire(request.action);syncCaravan(request.action);syncBag();updateTip()
 storyTracker();landArrival(request)
 let s=rules.stats(p)
 document.querySelector('header div').textContent=state.hall?'RODADAS':p.match?(p.out?'ELIMINADO':p.team?'EQUIPE RUBRA':'EQUIPE AZUL'):state.front.raid?'⚔ INVASÃO NAS CIDADES':Math.sin(state.now/90000)<0?'☾ NOITE':'☀ DIA'
 syncCrypt()
 document.querySelector('header h2').textContent=state.crypt?.active?'Cripta das Raízes':state.farol?.active?'Farol · '+state.farol.active.name:p.room===5?'Casa de '+state.estate.name:p.room?rooms[p.room>=100&&p.room<1000?15+p.room%2:p.room]:state.war?'⚔ Guerra dos Três Reinos':rules.province(p.x,p.y)?.name??(p.y>405?(p.x>310?'⚔ Torre da Vigília':p.x>160?'Atenção • PvP a leste':'Campos de Âmbar'):rules.zone(p)?'⚔ Fronteira PvP':p.x>175?'Atenção • PvP a leste':p.x< -855?'Ruínas do Farol':p.x< -580?'Vale dos Raios':'Bosque de Éldor')
 syncIsles(old,request);syncEvolution(old,request);syncTaming(old,request);syncNature(old);syncHunt(old);syncRareHunts(old,request);syncStrikes(old,request);homeSync(old,request);syncRealm(old,request);syncMasters(old,request);syncLibrary(old,request);syncWings(old);syncInner(old,request);syncTies(old,request);syncFeud(old,request);syncDestiny(old,request);syncGeo(old,request);syncBella(old,request);syncFolk(old,request);syncRacialRep(old);syncPrimer(old,request)
 hero.textContent=p.name;lvl.textContent='Nv. '+p.level
 for(let [el,v,max,f] of [[life,p.hp,s.hp,'#de4044'],[mana,p.mp,s.mp,'#287dde']]){
 el.textContent=v+' / '+max;el.style.background='linear-gradient(90deg,'+f+' '+v/max*100+'%,#283037 0%)'}
 const need=rules.progression.need(p.level),percent=Math.max(0,Math.min(100,p.xp/need*100));xp.style.background='linear-gradient(90deg,#bd86ff '+percent+'%,#211930 0%)';xp.title='Nível '+p.level+' · XP '+Math.floor(p.xp).toLocaleString('pt-BR')+' / '+need.toLocaleString('pt-BR')+' · Sem limite de nível'
 online.textContent=data.players.length+' na área'
 communitySync(data)
 p.cd.forEach((t,i)=>{
 buttons[i].lastChild.textContent=t>data.now?Math.ceil((t-data.now)/1000):''
 if(i>=4)buttons[i].querySelector('u').textContent=p.bag[i===4?6:runes[i-5]]
 })
 }catch(err){mobileControls.stop();if(request.walk)keyboardWalking=true;console.error(err);online.textContent='Reconectando…';if(!p){creatingHero=false;start.disabled=false;quickEnter.disabled=false;errorText.textContent='Não foi possível entrar agora. Confira sua conexão e tente novamente.'}}
 setTimeout(sync,55)
}
function mini(a,x,y,z){
 let ctx=a.getContext('2d'),w=a.width,h=a.height
 ctx.fillStyle="#0d2429";ctx.fillRect(0,0,w,h)
 if(state.siege)siegeMini(ctx,w,h,x,y,z)
 else if(seaRoom())seaMini(ctx,w,h,x,y,z)
 else if(rules.isCapital(p.room))cityMini(ctx,w,h,x,y,z)
 else ctx.drawImage(floors[state.crypt?.active?1:state.farol?.active?15:p.room===23?1:p.room>=100?15+p.room%2:p.room],(p.room?750:1460)+x-w*z/2,550+y-h*z/2,w*z,h*z,0,0,w,h)
 if(!p.room){atlasMini(ctx,w,h,x,y,z);if(!state.war)mountainMini(ctx,w,h,x,y,z)}
 ctx.fillStyle='#071c2566';ctx.fillRect(0,0,w,h)
 if(!p.room){ctx.fillStyle=gold;ctx.font='14px Arial';ctx.fillText('⚑',w/2+(445-x)/z,h/2-y/z)}
 for(let m of [...state.nodes,...state.mobs,...state.players])if(m.h>0||m.hp||m.ready<=state.now){
 ctx.fillStyle=m===p?'white':m.type!=null?(['#68bcff','#83f67c','#48efd9','#e0a360'][m.type]||'#d1c6a0'):m.hp?'cyan':'#ff6556'
 if(m.tier&&(m.name||m.elite)){ctx.fillStyle=gold;ctx.font='12px Arial';ctx.fillText('◆',w/2+(m.x-x)/z-5,h/2+(m.y-y)/z+4);continue}
 ctx.fillRect(w/2+(m.x-x)/z-2,h/2+(m.y-y)/z-2,5,5)}
 const guide=state.story.guide
 if(guide&&!state.story.complete){ctx.fillStyle='#ffe17c';ctx.font='14px Arial';ctx.fillText('◆',w/2+(guide.x-x)/z-5,h/2+(guide.y-y)/z+4)}
 if(!p.room){
 ctx.fillStyle='#a8f9ff'
 ctx.fillText('⚑',w/2+(450-x)/z,h/2+(655-y)/z)
 for(const r of state.front.south?.routes||[]){
  ctx.fillStyle=r.occupied||r.readyAt>state.now?'#a6aab9':'#ffca71'
  ctx.fillText(r.id==='north'?'A':'B',w/2+(r.x-x)/z-3,h/2+(r.y-y)/z+4)
 }
 ctx.fillStyle='#a8f9ff'
 for(const n of [-726,-952])ctx.fillText('✦',w/2+(n-x)/z-5,h/2-y/z)
 }
 for(const r of rules.routes)if(r.from===p.room){
 ctx.fillStyle='#ffdc72';ctx.font='bold 12px Arial'
 ctx.fillText(r.kind==='boat'?'⚓':r.kind==='cave'?'▼':'♜',w/2+(r.x-x)/z-6,h/2+(r.y-y)/z+4)
 }
 drawSurveyMap(ctx,w,h,x,y,z,a===map)
 markWalker(ctx,w,h,x,y,z,a===map);immortalMap(ctx,w,h,x,y,z,a===map)
 lighthouseMap(ctx,w,h,x,y,z,a===map)
 eldorStoryMap(ctx,w,h,x,y,z,a===map)
 caravanMap(ctx,w,h,x,y,z);rareHuntMap(ctx,w,h,x,y,z);realmMini(ctx,w,h,x,y,z);tieMini(ctx,w,h,x,y,z);fateMini(ctx,w,h,x,y,z);hourMini(ctx,w,h,x,y,z)
}
function title(x,y,s,color='#fff'){
 c.font='bold 12px Arial';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#0b181c';c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
const project=(x,y)=>[.84*x-.54*y,.42*x+.65*y]
const inverse=(x,y)=>[(.65*x+.54*y)/.7728,(-.42*x+.84*y)/.7728]
let ox,oy,lastCameraWheel=-Infinity
function worldPointer(e){
 return cameraView.pointer(e.clientX,e.clientY,world.getBoundingClientRect(),world.width,world.height,ox,oy)
}
world.addEventListener('wheel',e=>{
 if(!p||e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaY)<Math.abs(e.deltaX))return
 e.preventDefault()
 const time=performance.now()
 if(time-lastCameraWheel<150)return
 lastCameraWheel=time
 const zoom=cameraView.step(hud.cameraZoom,e.deltaY<0?1:-1)
 if(setCameraZoom(zoom))tell('Câmera · '+zoom+'%')
},{passive:false})
world.onpointerdown=e=>{
 if(!p||mobileControls.blocked())return
 mobileControls.stop()
 document.activeElement.blur();setTouchMenu(false);closePanel()
 const [u,v]=worldPointer(e)
 let [x,y]=inverse(u,v)
 if(e.button===2){aim=null;return}
 if(aim){shoot(x,y);return}
 if(pickHome(u,v,x,y))return
 if(pickLibrary(u,v))return
 if(pickSea(u,v))return
 if(pickRealm(u,v)||pickTie(u,v)||pickYard(u,v)||pickStand(u,v))return
 if(pickCrossing(u,v))return
 if(state.adventure.lore.some(m=>m.x!=null&&Math.hypot(x-m.x,y-m.y)<20)){adventure(2);return}
 const guide=state.story.guide
 if(guide){const [gx,gy]=project(guide.x,guide.y);if(Math.hypot(u-gx,v-gy+23)<19){panel(4);return}}
 if(pickEldorStory(u,v))return
 if(pickCrypt(u,v))return
 if(pickWalker(u,v))return
 if(pickCaravan(u,v))return
 if(pickRareHunt(u,v))return
 if(pickVillager(u,v))return
 if(selectFriend(u,v))return
 if(rules.isCapital(p.room)){
  for(const npc of capitalObjects().filter(o=>o.service)){
   const [sx,sy]=project(npc.x,npc.y)
   if(Math.hypot(u-sx,v-sy+21)<26){current=8;popup.hidden=false;popup.dataset.view=8;city(npc.service);return}
  }
 }
 if(p.room>=3&&p.room<=5)for(let npc of townObjects()){
 const [sx,sy]=project(npc.x,npc.y)
 if(npc.service&&Math.hypot(u-sx,v-sy+15)<29){current=8;popup.hidden=false;if(npc.slot!=null)stand=npc.slot;city(npc.service);return}
 }
 const a=cameraView.targetAt([...state.players.filter(a=>a!==p&&!a.down&&!a.out&&rules.hostile(p,a)),
 ...state.mobs.filter(a=>a.h>0&&a.fort?.team!==(p.team??-1)&&(!a.caravan||state.caravan?.joined)&&(!a.livingWorld||state.livingWorld?.joined)),...state.nodes.filter(a=>a.ready<=state.now)],u,v,wingProjection)
 pointerMark=a?null:{x,y,time:state.now};Object.assign(cmd,{x,y,auto:a?.id||null})
}
c=ground.getContext('2d')
box(310,-510,380,1020,'#ad18213a');box(310,-410,2,820,'#ff7654')
trees=trees.filter(([x,y])=>Math.abs(x)>570||Math.abs(y)>410||r()<.21||x*x+y*y<16000)
embellish()
trees.push([-130,48,64],[120,-63,72],[198,72,71],[-224,-23,67],[55,-95,63])
const scenery=trees.map(([x,y,h],i)=>{
 let a=canvas(92,120)
 if(i%3===0||i>=trees.length-5)broadleaf(46,110,h,i%7===0||i===trees.length-4)
 else pine(46,110,h)
 return {x,y,paint:(u,v)=>c.drawImage(a,u-46,v-110)}
})
scenery.push({x:-175,y:-36,paint:house},...[-110,166,316].map(x=>({x,y:-23,paint:lamp})))
function resource(x,y,t){
 if(t===2){oval(x,y,16,9,'#196185');oval(x,y-1,12,6,'#37b8d6');oval(x,y-2,6,3,'#ffce74');box(x-8,y-4,3,5,gold);box(x+3,y-3,1,1,ink);return}
 if(t===3){box(x-10,y-10,21,11,'#724129');box(x-10,y-9,20,2,'#ce874b');oval(x+9,y-5,4,5,'#f2c076');return}
 oval(x,y,10,4,'#17293488')
 for(let i=-1;i<=1;i++){
 let u=x+5*i,v=y+Math.abs(i)*4
 if(t){for(let j=0;j<8;j++)box(u+i*j/2,v-j-5,3,7,j<4?'#156241':'#81d657')
 oval(u+i*4,v-12,3,3,'#ce375e');box(u+i*4-1,v-14,2,2,'#ffefa0')}
 else{for(let j=0;j<12;j++){let w=j>8?12-j:4;box(u-w,v-j,w*2,2,'#143558');box(u-w+1,v-j,w,1,'#36c9fe')}
 box(u-1,v-10,1,7,'#dcffff')}
 }
 glow(x,y-7,15,t?'#ffe84c44':'#44faff66')
}
const floors=[westlands(),dungeon(1),dungeon(2),village(3),village(4),village(5),...terrain.map((_,i)=>wildFloor(i)),dungeon(1),dungeon(2)]
scenery.push({x:445,y:0,paint:fortress})
function draw(frameMs){
 requestAnimationFrame(draw);if(!p)return
 const frameTime=frameMs??performance.now(),npcTime=npcClock.get(frameTime)
 ridePoses.clear()
 for(const a of [...state.players,...state.mobs]){const pose=(a.tier?null:rideMotion.get(a,frameTime))||footMotion.get(a.id,frameTime);if(pose)ridePoses.set(a.id,pose)}
 const {w,h,fixedRoom}=cameraView.dimensions(world.clientWidth,world.clientHeight,hud.cameraZoom)
 if(world.width!==w||world.height!==h){world.width=w;world.height=h}
 c=world.getContext('2d');c.imageSmoothingEnabled=false
 let [px,py]=riderProjection(tieLead(p).x,tieLead(p).y,tieLead(p))
 if(p.aloft)py-=wingHeight(p,state.now)*.6
 if(p.room&&!state.siege&&fixedRoom&&!rules.isCapital(p.room)&&!inIsles()){px*=.28;py*=.32}
 if(state.isle?.run&&tallBosses.has(state.mobs.find(m=>m.id===state.isle.run.boss?.id)?.sea))py-=62
 const [qx,qy]=landQuake(state.now)
 ox=Math.round(w/2-px)+qx;oy=Math.round(h/2-py+13)+qy
 box(0,0,w,h,'#132f2b');c.save();c.translate(ox,oy)
 if(state.siege)siegeFloor()
 else if(seaRoom())seaFloor(state.now)
 else{c.save();c.transform(.84,.42,-.54,.65,0,0);if(rules.isCapital(p.room))c.drawImage(cityFloor(p.room),-800,-600);else c.drawImage(floors[state.crypt?.active?1:state.farol?.active?15:p.room===23?1:p.room>=100?15+p.room%2:p.room],p.room?-750:-1460,-550);c.restore()}
 archiveFloor();homeFloor();if(p.room)seasonFloor(state.now)
 let now=state.now
 if(rules.capital(p.room)?.style)southAbyss(rules.capital(p.room))
 if(!p.room){if(p.x> -1350)water(now);atlasFloor();seasonFloor(now);mountainFloor()}
 if(state.echoMap){
  const {site,gate}=state.echoMap
  if(site){const [x,y]=project(...site);glow(x,y,17,'#fed45666');title(x,y-12,'◇ Escavação',gold)}
  if(gate){const [x,y]=project(...gate);marker(x,y,now,'#83ffc6');title(x,y-30,'⚑ Circuito','#83ffc6')}
 }
 if(p.ninjaSeal?.until>now){const [u,v]=project(p.ninjaSeal.x,p.ninjaSeal.y);marker(u,v,now,'#f7d365');glow(u,v,22,'#e8bd5477');title(u,v-14,'◇ Retorno '+Math.ceil((p.ninjaSeal.until-now)/1000)+' s','#f7d365')}
 areaEffects(now);drawCrypt(now);drawFarolFocus(now);drawAdventure(now);drawSurveyBeacons(now);drawEldorStory(now);drawImmortalTrial(now)
 if(pointerMark&&now-pointerMark.time<750)marker(...project(pointerMark.x,pointerMark.y),now,gold)
 let list=[]
 for(let a of [...(state.siege?[]:seaRoom()?seaObjects(now,npcTime):rules.isCapital(p.room)?capitalObjects(npcTime):p.room>=15?pillars:p.room>=6?wildObjects():p.room>=3?townObjects():p.room?pillars:scenery),...atlasObjects(),...mountainObjects(now),...villageObjects(npcTime),...crossingObjects(),...seaPorts(now),...supplyPosts(),...walkingNPCs(frameTime),...caravanObjects(frameTime),...eldorStoryObjects(now),...rareHuntObjects(),...palObjects(now),...primerObjects(now),...nestObjects(now),...festObjects(),...legionObjects(now),...workObjects(now),...oddObjects(now),...libraryObjects(),...tieObjects(now),...feudObjects(now),...fateObjects(now),...bellaObjects(now),...state.nodes,...state.mobs,...state.players,...(state.story.guide?[{...state.story.guide,paint:drawStoryGuide,service:true}]:[])]){
 let [x,y]=riderProjection(a.x,a.y,a)
 const m=a.wide||0
 if(x+ox<-80-m||x+ox>w+80+m||y+oy<-30-(a.low||0)||y+oy>h+115+m)continue
 list.push({a,x:Math.round(x),y:Math.round(y),z:a.floor?-1e6:a.aloft||a.air?1e4:0})
 }
 list.sort((a,b)=>a.y+a.z-b.y-b.z)
 for(let {a,x,y} of list){
 if(a.paint){
 if(!a.service&&a.paint!==fortress&&list.some(o=>!o.a.paint&&(o.a.hp||o.a.h>0||o.a.ready<=now)&&Math.abs(o.x-x)<(a.paint===house?55:28)&&o.y<=y&&o.y>y-(a.paint===house?98:63)))c.globalAlpha=.42
 a.paint(x,y);c.globalAlpha=1;continue
 }
 if(a.type!=null){if(a.ready<=now)resource(x,y,a.type);continue}
 if(a.h<=0)continue
 if(a.tier&&a.h<a.max*.35&&(a.elite||a.name||a.x0!=null&&a.tier>=3))glow(x,y-11,29,'#ff374394')
 if(a.id===p.target)marker(x,y,now,'#ffe076')
 if(a.ninjaHeldUntil>now&&a.tier){marker(x,y,now,'#f7d365');title(x,y-36,'◇ Dominado','#f7d365')}
 if(a.tier&&p.hunterMark?.id===a.id&&p.hunterMark.until>now){marker(x,y,now,'#e7dbff');title(x,y-36,'☀ Marcado','#f6dfa1')}
 if(a===p&&p.shadowWardUntil>now)glow(x,y-18,28,'#ceb2ff66')
 if(a.elite&&!a.colossus&&!a.sea&&!a.rareHunt)crown(x,y-(p.room?10:0))
 // A profissão do herói também usa master; só o monstro mestre de classe tem face.
 if(a.master!=null&&a.tier&&a.face){drawMaster(a,x,y,now);continue}
 if(a.bella!=null){drawBella(a,x,y,now);continue}
 if(a.fort||a.dummy||a.mimic){drawFeud(a,x,y,now);continue}
 if(a.legion){drawLegion(a,x,y,now);continue}
 if(a.way){wildBeast(a,x,y,now);continue}
 // No próprio herói, sea é o registro de expedições vencidas. Só bicho tem tier.
 if(a.sea&&a.tier){seaBeast(a,x,y,now);continue}
 if(a.siege){atlasColumn(a,x,y,now);continue}
 if(a.atlas!=null){atlasBeast(a,x,y,now);continue}
 if(a.name&&a.tier){boss(a,x,y);continue}
 if(a.ward||a.design){sentinel(a,x,y);title(x,y-50,a.label||"Guardião",gold);continue}
 if(a.cryptBoss){drawCryptBoss(a,x,y,now);continue}
 if(a.farolGuardian){westSpirit(a,x,y,now);title(x,y-58,a.label,a.barrier?'#83ebff':gold);if(a.barrier)title(x,y-77,'◇ Barreira','#83ebff');continue}
 if(a.immortalBoss){paintImmortalBoss(a,x,y,now);continue}
 if(a.eldorStoryBoss){paintEldorStoryBoss(a,x,y,now);continue}
 if(a.livingWorld){paintCedroInvader(a,x,y,now);continue}
 if(a.rareHunt){paintRareHunt(a,x,y,now);continue}
 if(a.native){drawNative(a,x,y,now);if(a.caravan)title(x,y-46,a.label,'#ffdc90');continue}
 if(a.tier&&p.room>=6){beast(a,x,y,now);continue}
 if(a.tier&&p.room){sentinel(a,x,y);continue}

 if(a.west){westSpirit(a,x,y,now);continue}
 if(a.tier){slime(a,x,y,now);continue}
 if(a.out||drawAlly(a,x,y,now))continue
 if(a.lift&&tieHero(a.lift))continue
 if(a.rowing?.fly){y-=flightLift(a,x,y,now);if(p.room===rules.sky.room)skyWhale(x,y+17,now,1,a.rowing.u<a.rowing.x)}
 const aloft=flightWings(a,x,y,now);y-=aloft
 companions(a,x,y,now);drawOmen(a,x,y,now);if(a.immortalAura)paintForgeMark(x,y,now)
 const visual=ridePoses.get(a.id),walking=visual?.moving??false
 const pose=mountedHeight(a)&&visual?.gait!=null?visual:undefined
 if(mountedHeight(a)&&mountSheet.naturalWidth){
  y-=paintMount(a,x,y,frameTime,pose?pose.gait>0:riderMoving(a),false,pose)
  drawPillion(pose?{...a,facing:pose.facing}:a,x,y,now);if(a.amberBanner)paintAmberBanner(a,x,y)
 }
 else if(rules.tame.riding(a)){y-=paintRide(a,x,y,frameTime,walking,visual);const rider=visual?{...a,facing:visual.facing}:a;drawPillion(rider,x,y,now);sprite(rider,x,y,1.6,true,visual)}
 else if(a.stand)drawStand(a,x,y,now)
 else if(!aloft&&drawGesture(a,x,y,now)){}
 else{
 if(!aloft)oval(x,y,17,6,'#101b2999')
 sprite(a,x,y,1.6,false,!aloft&&!a.rowing?visual:null)
 }
 const champion=a.guild&&state.realm.guilds.some(g=>g.name===a.guild&&g.vigiliaWins>0)
 drawPower(a,x,y,now);drawStrike(a,x,y,now);drawInner(a,x,y,now);drawKnot(a,x,y,now);drawOpening(a,x,y,now);drawFate(a,x,y,now);drawOrb(a,x,y,now)
 title(x,y-48,(a.level>60?'✹ ':'')+(a.banner!=null?['☀ ','❧ ','♨ '][a.banner]:'')+(a.auroraTitle?'✦ ':'')+(a.postcardTitle?'✉ ':'')+(a.libraryTitle?'▣ ':'')+(a.abyssTitle?'◉ ':a.skyTitle?'☁ ':a.umbraTitle?'☽ ':a.terraTitle?'◈ ':a.jadeTitle?'❖ ':a.seaTitle?'⚓ ':'')+(a.astral?'✧ ':'')+tieMark(a)+(a.guild&&a.guild===state.feud?.crown?'♛ ':'')+(a.guild&&a.guild===state.bella?.crown?'◈ ':'')+(a.kin?rules.folk.get(a.kin).icon+' ':'')+(champion?'⚑ ':'')+(a.bounty?'☠ '+a.bounty+' ':'')+(a.farolAppearance==='aurora'?'✷ ':a.farolAppearance?'✦ ':'')+(a.guild?'['+a.guild+'] ':'')+a.name,a===p?'#fff5c7':rules.zone(a)?'#ff7564':'#75eaff')
 if(a.rowing&&!a.rowing.fly){const {image,foot}=(realmArt()?.boat||isleArt.boat)();landScene.paint(image,x,y+7,foot,1.25);if(!realmArt()?.rail)for(const q of [-1,1])box(x+q*22-(q<0?9:0),y-4+Math.round(Math.sin(now/260)*4)*q,10,2,'#c89a5c')}
 if((a===p&&state.isle?.salvage?.active&&p.room===rules.isles.room)||p.room===rules.abyss?.room&&a.room===p.room){glow(x,y-15,31,'#70dfeb55');for(let i=0;i<6;i++){const f=(now/950+i/6)%1;oval(x+Math.sin(i*2.2+f*4)*11,y-8-f*42,2+f,2,'#adfff2aa')}}
 if(a.cryptLantern)drawRootLantern(x+19,y-9,now)
 if(a.match&&!state.hall&&!state.duel)title(x,y-61,a.team?'Rubro':'Azul',a.team?'#ff6855':'#81d3ff')
 if(a!==p){box(x-14,y-45,28,3,ink);box(x-14,y-45,Math.ceil(28*a.hp/a.maxHp),2,'#fd5851')}
 if(now-a.flash<230)glow(x,y-15,25,'#ff3322cc');if(a.guard>now)glow(x,y-20,30,'#6bfaff77')
 let t=(now-a.at)/410
 if(t>=0&&t<1&&a.fx!==11){
 let f=['white','#ff8328','#d59aff','#57fc91','#ff5941','#ff6820','#60eaff','#7fff62','#fc6aff','#ffee6a','#fff2a3'][a.fx]
 let [tx,ty]=project(a.tx,a.ty)
 let u=[0,1,6,8,9].includes(a.fx)?x+(tx-x)*t:x,v=[0,1,6,8,9].includes(a.fx)?y+(ty-y)*t:y
 for(let j=0;j<11;j++){
 let r=8+t*24
 box(u+Math.cos(j*2.4+t)*r,v-12+Math.sin(j*2.4+t)*r*.6-10*t,2,2,f)
 }
 if(a.fx===0&&(a.reach??rules.stats(a).range)<100)swordTrail(a,x,y,tx,ty,t,'#ffe9a2')
 glow(u,v-10,24,f);c.beginPath();c.ellipse(u,v-10,Math.max(2,t*([2,5,10].includes(a.fx)?105:20)),Math.max(2,t*([2,5,10].includes(a.fx)?78:15)),0,0,7);c.strokeStyle=f;c.lineWidth=2;c.stroke()
 }}
 drawLighthouseBeacon(now)
 landImpacts(now);drawShots(now)
 drawFeedback(now)
 if(aimLabel)title(...aimLabel)
 c.restore()
 ambience(w,h,now)
 let g=c.createRadialGradient(w/2,h/2,h*.23,w/2,h/2,Math.hypot(w,h)/2);g.addColorStop(0,'transparent');g.addColorStop(1,'#04121bf0');box(0,0,w,h,g)
 if(p.room<11&&p.room!==5||seaOutdoors()&&seaRealm().eternal==null){
 let light=Math.max(0,-Math.sin(now/90000))
 if(light){let shade=c.createRadialGradient(w/2,h/2,20,w/2,h/2,190);shade.addColorStop(0,'transparent');shade.addColorStop(1,'rgba(6,9,45,'+light*.49+')');box(0,0,w,h,shade)}
 }
 if(state.echoMap&&!state.war&&!rules.province(p.x,p.y)?.wild){
  const mode=state.echoMap.weather
  if(mode===0)box(0,0,w,h,'#c4dbeb10')
  else for(let i=0;i<60;i++){
   const x=(i*193+now/60)%w,y=(i*157+now/(mode===1?3:18))%h
   box(x,y,mode===1?1:2,mode===1?7:2,mode===1?'#9acfff77':'#ffffffaa')
  }
 }
 atlasSky(w,h,now)
 southAir(w,h);seaSky(w,h,now);natureSky(w,h,now);seasonSky(w,h,now)
 mini(map,p.x,p.y,3)
 if(current===8&&tab===4)drawStable(performance.now())
}
boot()

let ecoTab='Mundo',ecoUpdate=0
function ecosPanel(){
 const scroll=popup.scrollTop
 popup.replaceChildren()
 const close=node(popup,'button','✕')
 close.onclick=closePanel
 close.setAttribute('aria-label','Fechar Ecos')
 node(popup,'b','Ecos dos Ancestrais')
 const cards=state.ecos
 if(!cards){node(popup,'p','Consultando o reino…');return}
 const tabs=node(popup,'div')
 for(const tabName of new Set(cards.map(a=>a.tab))){
  const b=node(tabs,'button',tabName)
  b.disabled=tabName===ecoTab
  b.onclick=()=>{ecoTab=tabName;popup.scrollTop=0;ecosPanel()}
 }
 if(state.note)node(popup,'p',state.note)
 for(const a of cards.filter(a=>a.tab===ecoTab)){
  const card=node(popup,'div',null,'codexCard')
  node(card,'h3',a.title)
  node(card,'p',a.desc)
  for(const option of a.options){
   const b=node(card,'button',option.label,'story-action')
   b.disabled=!option.ok
   b.onclick=()=>{b.disabled=true;send('ecos',{key:option.id})}
  }
 }
 popup.scrollTop=scroll
}
