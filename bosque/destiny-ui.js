// Destino na tela: Espelho do Crepúsculo, aura de cada lado, botão da habilidade, abas Estrelas e Destino.
let fateButton=null,fateToast=0,skyShown='cervo',destinySig=''
function fateObjects(t){
 const M=rules.fate.mirror;if(p.room||p.match||state.war||Math.abs(M.x-p.x)>900||Math.abs(M.y-p.y)>820)return []
 return [{x:M.x,y:M.y-14,wide:90,service:true,paint(u,v){
  const still=calmMotion.matches,T=still?0:t,day=!rules.wild.night(t);oval(u,v+8,63,20,'#08101f77');for(const [w,h,f] of [[57,17,'#4a4458'],[48,13,'#6a6478']])oval(u,v+7-(57-w)*.5,w,h,f)
  for(const d of [-1,1]){const lux=d<0,hue=lux?'#ffe08a':'#9a7aff';for(let j=0;j<49;j++){const w=5-j*.05;box(u+d*47-w,v-j,w*2,1,j%9?(lux?'#e8dcc0':'#3a3050'):(lux?'#b8a880':'#221a34'))}for(let i=0;i<5;i++){const h=8+9*Math.abs(Math.sin(T/170+i*2+d));box(u+d*47-6+i*3,v-49-h,3,h,i%2?hue:(lux?'#ffffff':'#4a2a9a'))}glow(u+d*47,v-57,(lux===day?47:29)+4*Math.sin(T/260),hue+'99')}
  // Moldura oval: metade clara, metade escura, e o reflexo do céu.
  for(let j=-46;j<=46;j++){const w=Math.sqrt(1-j*j/2116)*31;box(u-w-5,v-56+j,w+5,1,j%7?'#f0e0b8':'#c8b080');box(u,v-56+j,w+5,1,j%7?'#4a3a70':'#2a2048')}
  for(let j=-42;j<=42;j++){const w=Math.sqrt(1-j*j/1764)*27,s=Math.sin(T/700+j*.12)*4;box(u-w,v-56+j,w+s,1,'rgb('+(210-j)+','+(190-j)+',130)');box(u+s,v-56+j,w-s,1,'rgb('+(50+j*.3)+',34,'+(96+j*.4)+')')}
  for(let i=0;i<11;i++){const k=still?i/11:(T/3400+i/11)%1,x=u-23+(i*37%47),y=v-20-k*70;c.globalAlpha=Math.sin(3.14*k);box(x,y,2,2,x<u?'#fffbe0':'#c0a8ff')}c.globalAlpha=1;box(u-4,v-107,9,9,'#ffd86a');box(u-1,v-111,3,17,'#ffd86a')
  title(u,v+39,(rules.fate.near(p)?'[P] ':'')+M.name,'#e8d8ff')}}]
}
const fateUse=()=>{if(!rules.fate.near(p))return false;journey(12);return true}
function fateMini(ctx,w,h,x,y,z){if(p.room)return;const M=rules.fate.mirror;ctx.fillStyle='#e0c8ff';ctx.font='bold 13px Arial';ctx.fillText('◐',w/2+(M.x-x)/z-6,h/2+(M.y-y)/z+4)}
// Aura: auréola e penas de luz, ou fumaça que sobe do chão. Cresce com a devoção.
function drawOmen(a,x,y,t){
 const o=a.omen;if(!o||a.down)return;const T=calmMotion.matches?0:t,n=3+o.r*2
 if(o.k==='luz'){glow(x,y-22,27+o.r*5+2*Math.sin(T/420),'#ffe08a55');for(let i=0;i<n;i++){const k=(T/2700+i/n)%1,w=i*2.4;c.globalAlpha=Math.sin(3.14*k)*.9;box(x+19*Math.cos(w),y-4-46*k,2,4,i%2?'#fff6d0':'#ffd86a')}}
 else{glow(x,y-9,25+o.r*5,'#5a2ad066');for(let i=0;i<n+2;i++){const k=(T/2100+i/(n+2))%1,w=i*2.1+k*2;c.globalAlpha=.55*(1-k);oval(x+20*Math.cos(w),y+2-24*k,5+4*k,3+3*k,i%2?'#3a1a6a':'#6a4ab8')}}
 c.globalAlpha=1
}
function drawFate(a,x,y,t){
 const o=a.omen;if(o&&!a.down&&o.k==='luz'&&o.r>1){c.strokeStyle='#ffe9a0';c.lineWidth=2;c.beginPath();c.ellipse(x,y-43,11,4,0,0,7);c.stroke()}
 if(o&&!a.down&&o.k==='sombra'&&o.r>1)for(const d of [-1,1])for(let j=0;j<7;j++)box(x+d*(6+j*.7)-1,y-36-j,2,1,'#b89aff')
 const f=a.fateFx,k=f?(t-f.at)/(f.vow?1900:1100):-1;if(!(k>=0&&k<1))return
 const lux=f.k==='luz',R=lux?rules.fate.radius:70;c.save();for(let i=0;i<4;i++){const r=R*Math.max(0,Math.min(1,k*1.7-i*.15));c.globalAlpha=(1-k)*.8;c.strokeStyle=lux?(i%2?'#ffffff':'#ffd86a'):(i%2?'#2a1050':'#a88aff');c.lineWidth=7*(1-k)+1;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,7);c.stroke()}
 for(let i=0;i<12;i++){const w=i*.524,r=R*(lux?.25+.5*k:1-k);c.globalAlpha=1-k;box(x+r*Math.cos(w),y+r*.62*Math.sin(w)-(lux?90*k:10),4,lux?25*(1-k)+4:9,lux?(i%2?'#fff6d0':'#ffd86a'):(i%2?'#7a5ae0':'#2a1050'))}c.restore()
}
// ---- Céu: cada constelação em um canto da tela, com linhas e estrelas acesas.
function paintSky(v){
 const g=v.getContext('2d'),W=v.width,H=v.height,Z=rules.zodiac;g.fillStyle='#070a1c';g.fillRect(0,0,W,H);const q=g.createRadialGradient(W*.55,H*.4,10,W*.55,H*.4,W*.6);q.addColorStop(0,'#2a2a6a88');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,W,H)
 for(let i=0;i<210;i++){g.fillStyle=['#ffffff50','#a8b8ff44','#ffe8c844'][i%3];g.fillRect(realmHash(i,3)*W,realmHash(5,i)*H,i%9?1:2,i%9?1:2)}
 Z.list.forEach((z,i)=>{const [ox,oy]=skySpot(i),lit=z.stars.map(s=>Z.on(p,s)),whole=lit.every(Boolean),K=1.05,at=n=>[ox+z.at[n][0]*K,oy+z.at[n][1]*K];if(z.key===skyShown){g.strokeStyle='#ffe07a77';g.strokeRect(ox-7.5,oy-6.5,120,96)}
  for(const [a,b] of z.lines){const [x,y]=at(a),[u,w]=at(b),on=lit[a]&&lit[b];g.strokeStyle=whole?'#ffe9a0':on?'#9ab8ff':'#3a4468';g.lineWidth=on?1.6:1;g.setLineDash(on?[]:[2,3]);g.beginPath();g.moveTo(x,y);g.lineTo(u,w);g.stroke()}g.setLineDash([])
  z.stars.forEach((s,n)=>{const [x,y]=at(n);if(lit[n]){const r=g.createRadialGradient(x,y,0,x,y,whole?12:9);r.addColorStop(0,whole?'#ffe9a0':'#c8d8ff');r.addColorStop(1,'transparent');g.fillStyle=r;g.fillRect(x-12,y-12,24,24);g.fillStyle='#ffffff';g.fillRect(x-1,y-4,2,8);g.fillRect(x-4,y-1,8,2)}else{g.fillStyle='#56608a';g.fillRect(x-1,y-1,3,3)}})
  g.font='bold 11px Georgia';g.textAlign='center';g.fillStyle=whole?'#ffe9a0':'#a8b0d0';g.fillText(z.name+' '+lit.filter(Boolean).length+'/'+lit.length,ox+52,oy+85)})
}
const skySpot=i=>[14+i%4*124,16+Math.floor(i/4)*106]
function starsPanel(area){
 const Z=rules.zodiac,add=(tag,text,cls)=>node(area,tag,text,cls);destinySig=destinyKey();add('h3','✧ Mapa das estrelas · '+Z.sum(p)+'/'+Z.total,'story-title');add('p','Cada estrela acende sozinha com um feito seu. Constelação inteira dá um bônus pequeno, fora do PvP. Toque em uma para ver o que falta.')
 const v=add('canvas',null,'skyMap');v.width=510;v.height=228;v.setAttribute('role','img');v.setAttribute('aria-label','Mapa das estrelas');paintSky(v);v.onclick=e=>{const b=v.getBoundingClientRect(),x=(e.clientX-b.left)*510/b.width,y=(e.clientY-b.top)*228/b.height,i=Math.min(3,Math.floor(x/127))+(y>116?4:0);skyShown=Z.list[i].key;const top=popup.scrollTop;journey(11);popup.scrollTop=top}
 const tabs=add('div',null,'palActions');for(const q of Z.list){const b=node(tabs,'button',(Z.whole(p,q)?'✧ ':'')+q.name);b.type='button';if(q.key===skyShown)b.className='on';b.onclick=()=>{skyShown=q.key;const top=popup.scrollTop;journey(11);popup.scrollTop=top}}
 const q=Z.get(skyShown);add('h3',q.name,'story-title');add('p',(Z.whole(p,q)?'Completa: ':'Completa, dá ')+q.effect+'.');for(const s of q.stars){const n=s.of(p),r=add('div',null,'row'),d=node(r,'div',(n>=s.need?'✧ ':'◇ ')+s.text);node(r,'div',Math.min(n,s.need)+'/'+s.need);if(n>=s.need)d.style.color='#ffe9a0'}
}
function fatePanel(area){
 const F=rules.fate,add=(tag,text,cls)=>node(area,tag,text,cls),t=state.now,side=F.side(p),near=F.near(p),q=p.fate?.trial,button=(at,text,fn,off)=>{const b=node(at,'button',text);b.type='button';b.disabled=!!off;b.onclick=fn;return b};destinySig=destinyKey();add('h3','Luz ou Sombra','story-title')
 if(p.level<F.level)add('p','No nível '+F.level+', o '+F.mirror.name+' mostra dois caminhos. Você está no '+p.level+'.')
 if(side){const r=F.rank(p),next=F.steps[r+1],dev=p.fate.dev||0;add('p',side.icon+' '+F.names[r]+' da '+side.name+'. Devoção '+dev+(next?' de '+next:'')+': cresce com vitórias '+side.hour+'.');if(next){const m=add('progress');m.max=next;m.value=dev;m.style.width='100%';m.setAttribute('aria-label','Devoção')}add('p',side.passive(r));add('p',side.active+' (tecla \' ou o botão, recarga de '+F.cooldown/1000+' s): '+side.text(r));add('p',side.world)}
 const grid=add('div',null,'fateGrid');for(const s of Object.values(F.sides)){const mine=side===s,d=node(grid,'div',null,'fateCard '+s.key+(mine?' on':''));node(d,'b',s.icon+' '+s.name);node(d,'em',s.say);if(!mine){node(d,'small',s.passive(0));node(d,'small',s.active+': '+s.text(0));node(d,'small',s.world);if(q?.side===s.key){node(d,'small','Prova: '+q.n+'/'+q.need+' monstros fortes '+s.proof+(q.n<q.need?F.trying(s.key,t)?' · conta agora':' · espere a hora':''));if(q.n>=q.need)button(d,side?'Aceitar · '+F.again.gold+' ouro':'Aceitar este caminho',()=>send('fateVow'),!near||side&&p.gold<F.again.gold)}
   else if(p.level>=F.level)button(d,'Começar a prova',()=>send('fateTrial',{id:s.key}),!near||side&&t-p.fate.at<F.again.rest)}else node(d,'small','Seu caminho.')}
 add('p','A prova é vencer '+F.proof+' monstros de grau 3 ou mais na hora do outro lado: a Luz à noite, a Sombra de dia. Trocar depois pede '+F.again.rest/86400000+' dias de espera, '+F.again.proof+' vitórias e '+F.again.gold+' de ouro, e a devoção recomeça.');add('p','Nada disso vale contra outros heróis.')
 if(!near){add('p','O '+F.mirror.name+' fica no Vale dos Espelhos, nas Terras do Sul.');if(!p.room)button(add('div',null,'palActions'),'Caminhar até lá · '+F.mirror.x+', '+F.mirror.y,()=>{const {x,y}=F.mirror;closePanel();Object.assign(cmd,{x,y:y+45,auto:null});pointerMark={x,y:y+45,time:t}})}
}
const destinyKey=()=>JSON.stringify([rules.zodiac.sum(p),p.lit,p.fate,rules.fate.near(p),p.level,rules.wild.night(state.now)])
function syncDestiny(old,request){
 const F=rules.fate,n=p.fateNote;if(n&&n.at!==fateToast){if(old&&state.now-n.at<8000)tell(n.text);fateToast=n.at}
 if(!fateButton){fateButton=node(document.body,'button');fateButton.id='fateButton';fateButton.type='button';fateButton.onclick=()=>send('fateUse');node(fateButton,'b');node(fateButton,'span')}
 const s=F.side(p);fateButton.hidden=!s;if(s){const left=Math.max(0,Math.ceil(((p.fateAt||0)-state.now)/1000)),[b,q]=fateButton.children;if(b.textContent!==s.icon){b.textContent=s.icon;b.style.color=s.color;fateButton.title=s.active+": tecla '";fateButton.setAttribute('aria-label',s.active)}const text=left?String(left):'';if(q.textContent!==text)q.textContent=text;fateButton.classList.toggle('wait',left>0)}
 if(current===9&&journeyTab>10&&old&&destinyKey()!==destinySig){const top=popup.scrollTop;journey(journeyTab);popup.scrollTop=top}
}
