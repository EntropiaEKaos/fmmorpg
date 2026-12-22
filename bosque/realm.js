const rooms=['Bosque de Éldor','Cripta das Cinzas','Salão Glacial']
function send(op,fields={}){cmd.action={op,...fields}}
// O que o painel de guildas mostra. Se mudar no servidor, a tela precisa mudar também.
const guildFacts=()=>JSON.stringify([p.guild,state.realm.guild,state.realm.guilds,state.realm.owner])
let guildShown=''
// Redesenha sem perder o que a pessoa está fazendo: rolagem, nome digitado,
// botão em foco e a confirmação pendente do mesmo membro.
function refreshGuilds(keepPending){
 const top=popup.scrollTop,typed=document.getElementById('gname'),name=typed?.value,range=typed&&[typed.selectionStart,typed.selectionEnd]
 const active=popup.contains(document.activeElement)?document.activeElement:null
 const same=b=>b.dataset.kick?'[data-kick="'+b.dataset.kick+'"]':b.dataset.lead?'[data-lead="'+b.dataset.lead+'"]':b.id?'#'+b.id:null
 const focus=active&&same(active),pending=keepPending?[...popup.querySelectorAll('[data-sure]')].map(same):[]
 expedition(6)
 for(const key of pending){const b=popup.querySelector(key);if(b)armGuildButton(b)}
 const field=document.getElementById('gname')
 if(field&&name)field.value=name
 if(focus)popup.querySelector(focus)?.focus({preventScroll:true})
 if(field&&typed&&active===typed)field.setSelectionRange(...range)
 popup.scrollTop=top
}
function armGuildButton(b){b.dataset.sure=1;b.textContent='Confirmar?'}
function expedition(i){
 const {guilds,fort,owner,bosses}=state.realm
 popup.innerHTML='<button onclick="closePanel()">✕</button><b>'+['Guildas','Expedições'][i-6]+'</b><hr>'
 if(i===6){
 guildShown=guildFacts()
 popup.innerHTML+='<em>⚑ Forte do Sol · '+(owner||'Neutro')+'</em><p>Cruze a ponte e siga até a bandeira no leste. Mantenha o círculo por 12 s sem rivais. A guilda dominante recebe +5 ouro por monstro. Aliados não se atacam.</p><hr>'
 popup.innerHTML+='<div class=palActions><button type=button onclick="realmTab=5;panel(28)">⚔ Guerra pelo mapa</button></div>'
 if(p.guild){
 popup.innerHTML+='Sua guilda · '+p.guild+' <button onclick="send(\'leave\')">Sair</button>'
 const own=state.realm.guild
 if(own){
 if(own.leader)popup.innerHTML+='<button onclick="send(\'guildLock\')">'+(own.closed?'Abrir para novos membros':'Fechar para novos membros')+'</button>'
 popup.innerHTML+='<p><strong>MEMBROS</strong> · Só o líder declara guerra, expulsa e passa a liderança.</p>'
 for(const m of own.members)popup.innerHTML+='<div class=member>'+'<span>'+(m.leader?'♛ ':'')+(m.name||'Herói ausente')+'</span>'+(own.leader&&m.id!==p.id?' <button data-lead="'+m.id+'">Passar liderança</button><button data-kick="'+m.id+'">Expulsar</button>':'')+'</div>'
 popup.innerHTML+='<hr>'
 }
 }
 else popup.innerHTML+='<input id=gname maxlength=18 placeholder="Nome da guilda"><button onclick="send(\'found\',{name:gname.value})">Fundar guilda</button>'
 for(let g of guilds)popup.innerHTML+='<div class=row><div>'+g.name+'<small>'+g.size+' integrante(s)</small></div>'+(p.guild?'':g.closed?'<em>Fechada</em>':'<button data-guild="'+g.name+'">Entrar</button>')+'</div>'
 popup.querySelectorAll('[data-guild]').forEach(b=>b.onclick=()=>send('join',{name:b.dataset.guild}))
 // O segundo toque confirma. As duas ações são difíceis de desfazer.
 for(const [key,op] of [['lead','guildLead'],['kick','guildKick']])popup.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>{
 if(!b.dataset.sure){armGuildButton(b);return}
 send(op,{id:b.dataset[key]})
 })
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
 if(a.eco&&a.cast){
  const seconds=Math.max(0,Math.ceil((a.cast-state.now)/1000))
  title(x,y+21,'Pulso · '+seconds+' s',seconds<=2?'#ff8368':'#ffde98')
  glow(x,y,seconds<=2?51:28,'#ff673d60')
 }
 let f=a.eco?rules.colors[a.index]:a.relic===17?'#f78c3e':a.relic===19?'#ff4962':'#57ddff'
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
