// Casa decorada e vizinhança. Dados compartilhados entre servidor e navegador. Nenhum móvel dá bônus.
// Carregue depois de wardrobe.js. Servidor em home.mjs, tela em home-ui.js.
{
// chave | nome | preço | desenho | cores | plano no chão | medida para liberar | quanto
const list=`
mesa|Mesa de carvalho|60|=mesa
cadeira|Cadeira|25|=cadeira
estante|Estante de livros|120|=estante
sofa|Sofá|140|=sofa
lareira|Lareira|260|=lareira
aquario|Aquário|320|=aquario
piano|Piano|600|=piano
vasoplanta|Vaso com folhagem|35|=vasoplanta
abajur|Luminária|45|=abajur
quadro|Cavalete com quadro|90|=quadro
tapete|Tapete redondo|70|=tapete|1
pele|Pele macia|110|=pele|1
bauzinho|Baú decorado|80|=bauzinho
cama|Rede de descanso|100|=rede
velas|Velas|20|vela|#e8dcc8,#fff0d0,#ffc85a
relogio|Relógio alto|180|relogio|#6a4630,#a87a50,#ffd86a
vitral|Vitral|220|vitral|#4a5a8a,#8ab0e0,#ffb0d8
harpa|Harpa|300|harpa|#b8862c,#ffe0a0,#fff6dc
flores|Canteiro de flores|40|flor|#4a7a3c,#8ac06a,#ffd84a
cerejeira|Cerejeira pequena|160|cerejeira|#6a4a3c,#ffb8d0,#ffe0ec
bambuzal|Bambu|60|bambu|#4a7a3c,#a8d070,#e8ffb0
cogumelos|Cogumelo aceso|90|cogumelao|#5a3c64,#e0a0d0,#ff9ae0||especies|40
cristais|Cristal lilás|150|cristalao|#5a3a8a,#b88af0,#f0c8ff||fenda|2
lanterna|Lanterna de jade|130|lanterna|#6a8a7a,#b8d8c0,#ffe08a||raid|1|tianlong
coral|Coral|110|coral|#d9605a,#ffb0a0,#ffe0d0||raid|1|trono
totem|Totem dos titãs|200|totemosso|#8a7a64,#e8dcc0,#ffc85a||raid|1|gaia
candelabro|Candelabro do fim|240|candelabro|#3a3048,#8a7aa8,#c8a0ff||raid|1|nihil
colunaana|Coluna anã|190|colunaana|#6a645a,#a89c88,#ffb050||fenda|6
diamante|Diamante bruto|400|diamante|#5a88a0,#c8f0ff,#ffffff||fenda|10
ninho|Ninho de ovos|70|ovos|#8a7050,#e8dcc0,#ffe0a0||estudo|3
estatua|Estátua antiga|280|estatua|#8a8a84,#c8c8c0,#e8e8e0||golpes|5
fonte|Fonte do bairro|0|=fonte|||bairro|1
coreto|Banco da praça|0|=banco|||bairro|2
varal|Varal de bandeirinhas|0|=varal|||bairro|3
pocodesejos|Poço dos desejos|0|=poco|||bairro|4
orbe|Orbe dos enigmas|200|=orbe|||enigmas|6
arcoflores|Arco de flores|0|=arcoflores|||festival|0
potevagalume|Pote de vagalumes|0|=potevagalume|||festival|1
mesacolheita|Mesa da colheita|0|=mesacolheita|||festival|2
boneconeve|Boneco de neve|0|=boneconeve|||festival|3
vitralaurora|Vitral da aurora|0|vitral|#2a5a6a,#5ae0c0,#c8a0ff||patrono|1|0
lanternafolia|Lanterna de folia|0|lanterna|#a03a8a,#ffc0f0,#ffe06a||patrono|1|1
cerejeiraoutono|Árvore de outono|0|cerejeira|#5a3a24,#e07a2c,#ffc05a||patrono|1|2
estatuaperola|Estátua de pérola|0|estatua|#b8b0c8,#e8e0f4,#ffffff||patrono|1|3
floresrosas|Canteiro de rosas|0|flor|#3a6a3c,#6aa05a,#e86a8a||patrono|1|4
candelabrofesta|Candelabro de junho|0|candelabro|#5a2a18,#c86a2c,#ffd05a||patrono|1|5
cristalgelo|Cristal de geada|0|cristalao|#3a6a9a,#9ad8ff,#f0fcff||patrono|1|6
ipe|Ipê-amarelo|0|cerejeira|#6a4a30,#ffd42a,#fff0a0||patrono|1|7
bambuflorido|Bambu florido|0|bambu|#4a8a4c,#a0e078,#ffd0e8||patrono|1|8
cogumeloassombro|Cogumelo assombrado|0|cogumelao|#2c1a40,#8a4ad8,#c8ff6a||patrono|1|9
orbenoturno|Diamante noturno|0|diamante|#1c2668,#5a78f0,#e0e8ff||patrono|1|10
harpadourada|Harpa dourada|0|harpa|#8a5a14,#ffcf4a,#fff8d8||patrono|1|11
`.trim().split('\n').map(l=>{const [key,name,price,art,colors,flat,need,n,k]=l.split('|');return {key,name,price:+price,art,colors:colors?.includes('#')?colors.split(','):null,flat:colors==='1'||flat==='1',need:need||undefined,n:+n||0,k}})
const floors=[['tabua','Tábuas',0],['pedra','Pedra clara',120],['xadrez','Xadrez',180],['tatame','Tatame',200],['musgo','Musgo',160],['marmore','Mármore',360],['noite','Céu noturno',500]].map(([key,name,price])=>({key,name,price}))
const rugs=[['rubro','Rubro',0],['nenhum','Sem tapete',0],['azul','Azul real',90],['verde','Verde folha',90],['ouro','Dourado',150],['roxo','Violeta',150]].map(([key,name,price])=>({key,name,price}))
const fixed=[[0,0,26],[-170,0,34],[171,0,28],[0,80,40],...[0,1,2,3,4,5].map(i=>[(i%3-1)*95,i<3?-84:87,25])]
const H=rules.home={list,floors,rugs,most:40,spare:20,sell:.5,W:206,H:112,
 ward:{size:8,cost:300,each:120,least:240,mine:20,gold:200,top:4},
 get:key=>list.find(q=>q.key===key),
 floor:key=>floors.find(q=>q.key===key),rug:key=>rugs.find(q=>q.key===key),
 at:p=>p.home&&typeof p.home==='object'&&!Array.isArray(p.home)?p.home:{},
 stock:(p,key)=>Math.max(0,Math.floor(H.at(p).own?.[key])||0),
 placed:p=>Array.isArray(H.at(p).set)?H.at(p).set:[],
 // Móvel de bairro não se compra: vem do mutirão.
 open:(p,q)=>!['bairro','festival'].includes(q.need)&&rules.unlock.ok(p,q),
 why:q=>q.need==='bairro'?'Prêmio do mutirão do bairro':q.need==='festival'?'Barraca do festival da '+rules.seasons.list[q.n].name:rules.unlock.text(q),
 // Onde um móvel cabe. O próprio móvel não conta quando é movido.
 fits(set,q,x,y,skip=-1){
  if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>H.W||Math.abs(y)>H.H)return 'Coloque dentro da sala.'
  if(q.flat)return null
  if(fixed.some(([u,v,r])=>Math.hypot(u-x,v-y)<r))return 'Este canto precisa ficar livre.'
  return set.some((o,i)=>i!==skip&&!H.get(o.k)?.flat&&Math.hypot(o.x-x,o.y-y)<18)?'Muito perto de outro móvel.':null
 }
}
}
