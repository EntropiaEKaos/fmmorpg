import {randomUUID} from 'node:crypto'
export function realm(db,players,mobs,messages,earn,stop,save){
 db.exec('CREATE TABLE IF NOT EXISTS realm(id INTEGER PRIMARY KEY,data TEXT)')
 const write=db.prepare('INSERT OR REPLACE INTO realm VALUES (1,?)')
 const data=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get()?.data||'null')||
 {orders:[],guilds:[],credit:{},owner:'',conquests:0}
 const fort={x:445,y:0,side:'',progress:0}
 const bosses=[]
 function spawn(name,x,y,room,max,relic){
 const a={name,x,y,room,h:max,max,tier:3,id:'boss'+bosses.length,relic}
 mobs.push(a);bosses.push(a)
 }
 spawn('Tharos',-380,-150,0,850,17)
 spawn('Vesper',485,235,0,1250,18)
 for(let room of [1,2]){
 for(let [i,[x,y]] of [[-72,-68],[-70,65],[44,0]].entries()){
 let max=room*95
 mobs.push({room,x,y,h:max,max,tier:room+1,id:'d'+room+i})
 }
 spawn(room===1?'Vigia de cinzas':'Rainha do gelo',153,0,room,room*425,room===1?19:18)
 }
 function persist(){
 db.exec('BEGIN IMMEDIATE')
 try{
 for(let [key,p] of players)save.run(key,JSON.stringify(p))
 write.run(JSON.stringify(data))
 db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 }
 function prepare(p){
 p.room??=0;p.guild??=''
 while(p.bag.length<rules.items.length)p.bag.push(0)
 if(data.credit[p.id]){p.gold+=data.credit[p.id];delete data.credit[p.id];persist()}
 }
 function clamp(p){
 const s=rules.stats(p);p.hp=Math.min(p.hp,s.hp);p.mp=Math.min(p.mp,s.mp)
 }
 function handle(p,{op,item,qty,price,id,name,room}){
 if(op==='sell'){
 if(!Number.isInteger(item)||item<0||item>=p.bag.length||[11,12,13].includes(item)||!Number.isInteger(qty)||qty<1||qty>p.bag[item]||!Number.isInteger(price)||price<1||price>999999)return 'Confira o lote e o preço.'
 if(data.orders.filter(o=>o.seller===p.id).length>=10)return 'Limite de dez anúncios.'
 p.bag[item]-=qty;clamp(p)
 data.orders.push({item,qty,price,id:randomUUID(),seller:p.id,name:p.name})
 return 'Lote anunciado.'
 }
 if(op==='buy'||op==='cancel'){
 const o=data.orders.find(o=>o.id===id)
 if(!o)return 'Oferta encerrada.'
 if((op==='cancel')!==(p.id===o.seller))return 'Operação indisponível.'
 if(op==='buy'){
 if(o.price>p.gold)return 'Ouro insuficiente.'
 p.gold-=o.price
 const seller=[...players.values()].find(a=>a.id===o.seller)
 if(seller)seller.gold+=o.price
 else data.credit[o.seller]=(data.credit[o.seller]||0)+o.price
 const lords=data.castles.filter(Boolean)
 const tax=Math.floor(o.price*.05)
 if(lords.length&&tax){
 if(seller)seller.gold-=tax;else data.credit[o.seller]-=tax
 const guild=data.guilds.find(g=>g.name===lords[o.item%lords.length])
 if(guild){
 const id=guild.members[0],lord=[...players.values()].find(a=>a.id===id)
 if(lord)lord.gold+=tax;else data.credit[id]=(data.credit[id]||0)+tax
 }
 }
 }
 p.bag[o.item]+=o.qty;data.orders.splice(data.orders.indexOf(o),1)
 return op==='buy'?'Compra concluída.':'Lote devolvido.'
 }
 if(op==='found'){
 if(p.guild||typeof name!=='string'||!/^[-\p{L}0-9 ]{3,18}$/u.test(name.trim())||data.guilds.some(g=>g.name.toLowerCase()===name.trim().toLowerCase()))return 'Escolha outro nome de 3 a 18 caracteres.'
 p.guild=name.trim();data.guilds.push({name:p.guild,members:[p.id]})
 return 'Guilda fundada.'
 }
 if(op==='join'&&!p.guild){
 const g=data.guilds.find(g=>g.name===name)
 if(!g)return 'Guilda indisponível.'
 g.members.push(p.id);p.guild=g.name;return 'Você entrou em '+g.name+'.'
 }
 if(op==='leave'&&p.guild){
 const g=data.guilds.find(g=>g.name===p.guild)
 g.members=g.members.filter(id=>id!==p.id)
 if(!g.members.length){
 if(data.south){
 if(data.south.owner===g.name)data.south.owner=''
 data.south.scores=data.south.scores.filter(a=>a.guild!==g.name)
 }
 data.wars=data.wars.filter(w=>!w.includes(g.name));data.castles=data.castles.map(n=>n===g.name?'':n);data.guilds.splice(data.guilds.indexOf(g),1);if(data.owner===g.name)data.owner=''}
 p.guild='';return 'Você saiu da guilda.'
 }
 if(op==='travel'&&[0,1,2].includes(room)){
 if(rules.zone(p))return 'Saia da zona PvP primeiro.'
 p.room=room;p.x=room?-190:0;p.y=0;stop(p)
 return room?'Elimine os três sentinelas para quebrar o escudo.':'De volta ao bosque.'
 }
 }
 function tick(t){
 const sides=new Set([...players.values()].filter(p=>!p.down&&p.guild&&!p.room&&t-p.last<2500&&Math.hypot(p.x-fort.x,p.y)<60).map(p=>p.guild))
 const side=sides.size===1?[...sides][0]:''
 fort.contested=sides.size>1
 if(!side||side===data.owner||side!==fort.side){fort.progress=0;fort.side=side;return}
 if(++fort.progress>=240){
 data.owner=side;fort.progress=0;data.conquests++
 messages.push('⚔ '+side+' conquistou o Forte do Sol!')
 persist()
 }
 }
 function loot(a,t){
 a.respawn=t+(a.cooldown|| (a.room?45:90))*1000
 for(let p of players.values()){
 if(p.down||p.room!==a.room||t-(a.contributors?.[p.id]||0)>25000||Math.hypot(p.x-a.x,p.y-a.y)>240)continue
 p.bag[16]++;p.gold+=65;earn(p,125)
 const rare=Math.random()<.25
 if(rare)p.bag[a.relic]++
 messages.push(p.name+' derrotou '+a.name+'! +1 núcleo, +65 ouro'+(rare?', '+rules.items[a.relic]:''))
 }
 a.contributors={}
 }
 function view(){
 return {orders:data.orders,guilds:data.guilds.map(g=>({name:g.name,size:g.members.length})),owner:data.owner,fort,bosses:bosses.map(({x,y,name,h,max,respawn,room,disabled,cooldown})=>({x,y,name,h,max,respawn,room,disabled,cooldown}))}
 }
 return {persist,prepare,handle,tick,loot,view,data}
}
