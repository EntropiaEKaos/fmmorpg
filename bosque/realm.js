const rooms=['Bosque de Éldor','Cripta das Cinzas','Salão Glacial']
function send(op,fields={}){cmd.action={op,...fields}}
function expedition(i){
 const {orders,guilds,fort,owner,bosses}=state.realm
 popup.innerHTML='<button onclick="closePanel()">✕</button><b>'+['Mercado','Guildas','Expedições'][i-5]+'</b><hr>'
 if(i===5){
 let goods=p.bag.map((n,j)=>n&&![11,12,13].includes(j)?'<option value="'+j+'">'+items[j]+' × '+n+'</option>':'').join('')
 popup.innerHTML+='<em>'+p.gold+' moedas</em> · Preço por lote<hr><select id=goods>'+goods+'</select><div class=deal><label>Quantidade<input type=number min=1 id=qty value=1></label><label>Preço total<input type=number min=1 id=price value=10></label></div><button onclick="sellLot()">Anunciar lote</button><hr><strong>OFERTAS</strong>'
 if(!orders.length)popup.innerHTML+='<p>O mercado está vazio. Anuncie o primeiro lote.</p>'
 for(let o of orders){
 const mine=o.seller===p.id
 popup.innerHTML+='<div class=row><div>'+items[o.item]+' × '+o.qty+'<small>'+o.name+' · '+o.price+' moedas</small></div><button data-order="'+o.id+'">'+(mine?'Retirar':'Comprar')+'</button></div>'
 }
 popup.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>send(b.textContent==='Comprar'?'buy':'cancel',{id:b.dataset.order}))
 }else if(i===6){
 popup.innerHTML+='<em>⚑ Forte do Sol · '+(owner||'Neutro')+'</em><p>Cruze a ponte e siga até a bandeira no leste. Mantenha o círculo por 12 s sem rivais. A guilda dominante recebe +5 ouro por monstro. Aliados não se atacam.</p><hr>'
 if(p.guild)popup.innerHTML+='Sua guilda · '+p.guild+' <button onclick="send(\'leave\')">Sair</button>'
 else popup.innerHTML+='<input id=gname maxlength=18 placeholder="Nome da guilda"><button onclick="send(\'found\',{name:gname.value})">Fundar guilda</button>'
 for(let g of guilds)popup.innerHTML+='<div class=row><div>'+g.name+'<small>'+g.size+' integrante(s)</small></div>'+(!p.guild?'<button data-guild="'+g.name+'">Entrar</button>':'')+'</div>'
 popup.querySelectorAll('[data-guild]').forEach(b=>b.onclick=()=>send('join',{name:b.dataset.guild}))
 }else{
 popup.innerHTML+='<strong>MASMORRAS COMPARTILHADAS</strong><p>Derrote os três sentinelas e depois o chefe. O tempo de retorno depende do encontro.</p>'
 for(let j of [1,2]){
 let a=bosses.find(b=>b.room===j)
 popup.innerHTML+='<div class="expedition '+(j===2?'ice':'')+'"><button onclick="travel('+(p.room===j?0:j)+')">'+(p.room===j?'Voltar':'Entrar')+'</button><em>'+rooms[j]+'</em><p>'+a.name+' · '+health(a)+'</p></div>'
 }
 popup.innerHTML+='<hr><strong>CHEFES MUNDIAIS</strong>'
 for(let a of bosses.filter(a=>!a.room))popup.innerHTML+='<div class=row><div>'+a.name+'<small>'+(a.x<0?'Noroeste do bosque':'Sudeste da fronteira · PvP')+'</small></div><em>'+health(a)+'</em></div>'
 popup.innerHTML+='<p>Os losangos dourados no mapa indicam chefes. Participe da luta e permaneça por perto para ganhar 65 moedas, 125 XP, um núcleo ancestral e 25% de chance de equipamento raro. Use os núcleos na oficina.</p>'
 }
}
function health(a){return a.disabled?'Suspenso':a.h>0?a.h+' / '+a.max+' PV':'Retorna em '+Math.ceil((a.respawn-state.now)/1000)+' s'}
function sellLot(){send('sell',{item:+document.getElementById('goods').value,qty:+qty.value,price:+price.value})}
function travel(room){send('travel',{room});closePanel()}
function dungeon(room){
 let a=canvas(1500,1100);c.translate(750,550)
 box(-750,-550,1500,1100,'#080e19')
 for(let y=-136;y<136;y+=16)for(let x=-232;x<232;x+=16){
 box(x,y,15,15,(room===1?['#483238','#533b41','#543637']:['#214459','#244c65','#2f526b'])[R(3)])
 box(x,y,15,1,'#ffffff20')
 }
 for(let x=-202;x<=210;x+=45)for(let y of [-116,116]){
 let f=room===1?'#ff9141':'#55e7ff'
 glow(x,y,62,f+'aa');oval(x,y,7,7,ink);oval(x,y,4,4,f)
 }
 for(let j of [52,62,68]){
 c.strokeStyle=room===1?'#c8794c':'#629cbc';c.beginPath();c.arc(110,0,j,0,7);c.stroke()
 }
 return a
}
function boss(a,x,y){
 let f=a.relic===17?'#f78c3e':a.relic===19?'#ff4962':'#57ddff'
 glow(x,y-20,48,f+'99')
 oval(x,y,28,7,'#090e1b99')
 for(let i of [-1,1]){
 for(let j=0;j<16;j++){
 box(x+i*(13+j)-5,y-31-j,10,20-j,ink)
 box(x+i*(13+j)-3,y-31-j,6,16-j,f)
 }
 oval(x+i*18,y-13,7,10,ink);oval(x+i*18,y-15,5,6,f)
 }
 oval(x,y-23,16,19,ink);oval(x,y-25,13,13,'#4c405c')
 for(let i of [-1,1]){box(x+6*i-4,y-30,8,5,f);box(x+6*i-1,y-30,2,4,'white')}
 box(x-8,y-19,16,5,ink);for(let i of [-6,-2,2,6])box(x+i,y-19,2,4,'white')
 title(x,y-57,a.name,gold);box(x-30,y-53,60,5,ink);box(x-29,y-52,Math.ceil(58*a.h/a.max),3,f)
 if(a.shield||!a.design&&[1,2].includes(p.room)&&state.mobs.some(m=>!m.name&&m.h>0)){title(x,y+15,'Escudo ativo','#88edff');glow(x,y-20,42,'#52cfff66')}
}
function fortress(x,y){
 let {owner,fort}=state.realm
 c.strokeStyle=fort.contested?'#ff6340':gold;c.lineWidth=2;c.beginPath();c.ellipse(x,y,60,46,0,0,7);c.stroke()
 box(x,y-54,4,54,'#693e30');box(x+1,y-54,1,54,gold)
 box(x+4,y-51,26,17,'#942942');box(x+4,y-51,26,2,gold);oval(x+16,y-43,3,4,gold)
 title(x,y-65,fort.contested?'Em disputa':fort.progress?fort.side+' '+Math.floor(fort.progress/2.4)+'%':owner||'Forte do Sol',gold)
}
const pillars=[]
for(let x=-215;x<=220;x+=72)for(let y of [-128,128]){
 pillars.push({x,y,paint(u,v){
 let f=p.room===1?'#ff9844':'#57e7ff'
 oval(u,v,17,6,'#05091399')
 for(let i=0;i<4;i++){
 let w=i===0||i===3?13:10
 box(u-w,v-i*9-10,2*w,11,'#131523')
 box(u-w+1,v-i*9-9,w,8,'#635360')
 box(u+1,v-i*9-9,w-2,8,'#342e41')
 box(u-w+1,v-i*9-9,w*2-2,1,'#947575')
 }
 oval(u,v-37,11,4,'#181626')
 glow(u,v-40,31,f+'aa')
 for(let j=0;j<10;j++)box(u-5+Math.floor(j/2),v-37-j,10-j,2,f)
 box(u-2,v-41,4,5,'#fff7bb')
 }})
}
function sentinel(a,x,y){
 const f=p.room===1?'#ff813e':'#41dbff'
 oval(x,y,14,5,'#0b0b19aa')
 for(let j of [-1,1]){
 box(x+j*7-4,y-15,8,14,ink);box(x+j*7-3,y-7,6,5,'#827581')
 oval(x+j*11,y-17,6,6,ink);oval(x+j*11,y-18,5,4,'#a7a0a7')
 }
 oval(x,y-17,10,12,ink);oval(x,y-22,8,8,'#847a90')
 box(x-8,y-24,17,4,ink);box(x-5,y-23,11,2,f);oval(x,y-11,3,3,f)
 box(x-13,y-36,26,4,ink);box(x-12,y-35,Math.ceil(24*a.h/a.max),2,'#fb6255')
}
