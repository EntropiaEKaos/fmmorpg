// Nhal’Veth: coral, luz filtrada, cúpulas de nácar e habitantes anfíbios.
{
const S=rules.abyss;rooms[S.room]='Nhal’Veth · Reino Abissal';for(const z of S.islands)z.art={...z,i:900+z.i}
const paths=new Map(),path=(z,k=.95)=>{const id=z.i+':'+k;if(!paths.has(id)){const q=new Path2D();for(let i=0;i<90;i++)q.lineTo(...S.shore(z,i*Math.PI/45,k));q.closePath();paths.set(id,q)}return paths.get(id)}
function abyssFloor(t){
 const g=c.createRadialGradient(p.x,p.y,30,p.x,p.y,840);g.addColorStop(0,'#123d57');g.addColorStop(1,'#041426');c.fillStyle=g;c.fillRect(p.x-1200,p.y-1100,2400,2200)
 c.lineCap='round';for(const [x,y,u,v,w] of S.bars){for(const [width,col] of [[w*2+18,'#487780'],[w*2,'#1b465b'],[w*2-14,'#285a70']]){c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}}
 for(const z of S.islands){if(Math.hypot(z.x-p.x,z.y-p.y)>1100)continue;c.fillStyle=z.light;c.fill(path(z,1));c.fillStyle=seaPattern(z,1900+z.i);c.fill(path(z,.92));c.lineWidth=4;c.strokeStyle=z.accent+'77';c.stroke(path(z,.94));c.save();c.clip(path(z,.93));for(let i=0;i<95;i++){const x=z.x+Math.sin(i*75.7+z.seed)*z.rx,y=z.y+Math.cos(i*39.4+z.seed)*z.ry;c.fillStyle=i%4===0?z.accent+'44':'#a3eff51e';c.fillRect(x,y,4+i%12,2)}c.restore()}
 // Samambaias de luz se movem independentemente das colisões.
 c.globalAlpha=.14;for(let i=0;i<12;i++){const x=p.x-800+i*155+Math.sin(t/2900+i)*32;c.fillStyle='#a3fff0';c.beginPath();c.moveTo(x,p.y-900);c.lineTo(x+22,p.y-900);c.lineTo(x+290,p.y+900);c.lineTo(x+180,p.y+900);c.closePath();c.fill()}c.globalAlpha=1
}
function abyssGate(u,v,t){oval(u,v,42,13,'#071e2a');glow(u,v-29,85,'#7bffed66');for(let i=0;i<12;i++){const a=i*Math.PI/11;oval(u+Math.cos(a)*34,v-10-Math.sin(a)*48,8,8,i%2?'#777ba2':'#a7dfdf')}for(let i=0;i<9;i++){const f=(t/2000+i/9)%1;oval(u+Math.sin(i*4+f*6)*22,v-8-f*55,2+f*3,2+f*3,'#b3ffedbb')}}
function abyssObject(x,y,paint){return {x,y,service:true,paint}}
function abyssObjects(t,npcTime){
 const list=[...islesFolk(npcTime)],far=(x,y)=>Math.abs(x-p.x)>780||Math.abs(y-p.y)>720
 for(const z of S.islands)for(let i=0;i<14;i++){const a=i*2.39996+z.seed,r=.70+(i%2)*.13,x=z.x+Math.cos(a)*z.rx*r,y=z.y+Math.sin(a)*z.ry*r;if(far(x,y))continue;list.push(abyssObject(x,y,(u,v)=>{const name=z.props[i%z.props.length],sprite=landScene.prop(z.art,name,i%4);landScene.paint(sprite,u,v,8,.9+i%3*.12);if(i%3===0)glow(u,v-20,30+4*Math.sin(t/300+i),z.accent+'44')}))}
 for(const z of S.islands){if(far(z.x,z.y))continue;list.push(abyssObject(z.x,z.y-70,(u,v)=>{oval(u,v,38,13,'#091c35aa');for(const d of [-1,1]){box(u+d*29-5,v-46,10,46,'#45677b');box(u+d*29-2,v-49,4,44,'#a4d5d9');oval(u+d*29,v-51,9,7,z.accent);glow(u+d*29,v-50,36,z.accent+'55')}c.strokeStyle='#9fc9ce';c.lineWidth=8;c.beginPath();c.ellipse(u,v-45,29,23,0,Math.PI,Math.PI*2);c.stroke();title(u,v-78,z.name,z.accent);title(u,v-30,S.dialect.glyphs[z.i],z.accent)}))}
 return list
}
function abyssSky(w,h,t){box(0,0,w,h,'#0a456536');for(let i=0;i<36;i++){const f=(t/(2600+i*89)+i*.071)%1,x=(i*113.71+w*.2+Math.sin(f*8+i)*9)%w,y=h*(1-f);c.strokeStyle='#b3effb3b';c.lineWidth=1;c.beginPath();c.arc(x,y,1+i%4,0,Math.PI*2);c.stroke()}const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.24,w/2,h/2,Math.max(w,h)*.73);v.addColorStop(0,'#05172f00');v.addColorStop(1,'#021225aa');c.fillStyle=v;c.fillRect(0,0,w,h)}
function abyssMini(ctx){ctx.lineCap='round';ctx.strokeStyle='#719999';for(const [x,y,u,v,w] of S.bars){ctx.lineWidth=w*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}for(const z of S.islands){ctx.fillStyle=z.light;ctx.fill(path(z));ctx.strokeStyle=z.accent;ctx.lineWidth=3;ctx.stroke(path(z))}}
const {robe,face}=landScene.wear
landScene.folk.abyssfolk=(d,k,pose)=>{const hues=['#46a9a8','#7d91c6','#6bb8ae','#a589bd','#79d8d4'],f=hues[k%hues.length];robe(d,'#28566a','#a4d3d1');face(d,f);for(const q of [-1,1]){d.p([[q*6,-27],[q*15,-33],[q*10,-19],[q*6,-20]],f);d.l(q*6,-15,q*11,-8,3,f)}d.o(0,-30,3,4,'#dbfff3');if(!pose?.back)d.b(-2,-22,4,2,'#e7faff')}
realmDraw.abyss={floor:abyssFloor,objects:abyssObjects,sky:abyssSky,mini:abyssMini,gate:abyssGate,marks:'◉',back:'#09273d',shape:()=>null,map:{k:.44,cx:220,cy:149,height:530,paper:'#8ec4c5',lore(g){g.font='italic 14px Georgia';g.textAlign='center';g.fillStyle='#163f51';g.fillText('Nhal’Veth · siga as correntes de pedra',330,510)}}}
}
function abyssDialogue(n,info){
 const S=rules.abyss,v=info||{heard:[],solved:false},known=new Map(v.heard);node(popup,'p','Nhar-Ssil · '+n.hint);node(popup,'p','Leitura parcial: '+n.say.split(' · ').map(g=>known.get(g)||'???').join(' · '));node(popup,'h3','Léxico da maré · '+v.heard.length+'/5');for(const [glyph,meaning] of v.heard)node(popup,'p',glyph+'  =  '+meaning)
 if(v.solved){node(popup,'p','◉ Intérprete das Marés — inscrição decifrada!');return}
 if(n.id===S.dialect.speaker){node(popup,'h3','Inscrição das Pérolas');node(popup,'p',S.dialect.inscription);node(popup,'p','Escute os cinco habitantes e escolha a leitura. A ordem é agente · verbo · objeto.');S.dialect.choices.forEach((text,i)=>seaRow(text,'','Interpretar',()=>send('isleDecode',{i}),v.heard.length!==5))}
 else node(popup,'p','Compare as palavras repetidas nos diálogos. Volte a Nhaari após ouvir os cinco habitantes.')
}
