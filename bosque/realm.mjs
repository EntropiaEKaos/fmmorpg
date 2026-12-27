import {auction} from './auction.mjs'
import {workOrders} from './work-orders.mjs'
export function realm(db,players,mobs,messages,earn,stop,save,craft,account=()=>null){
 db.exec('CREATE TABLE IF NOT EXISTS realm(id INTEGER PRIMARY KEY,data TEXT)')
 const write=db.prepare('INSERT OR REPLACE INTO realm VALUES (1,?)')
 const data=JSON.parse(db.prepare('SELECT data FROM realm WHERE id=1').get()?.data||'null')||
 {orders:[],guilds:[],credit:{},owner:'',conquests:0}
 const market=auction(data,rules.items,clamp)
 // Only historical orders need an offline account lookup.
 const historicalAccount=id=>{if(!id)return null;for(const p of players.values())if(p.id===id)return account(p);return db.prepare("SELECT o.name FROM owners o JOIN heroes h ON o.token=h.token WHERE json_extract(h.data,'$.id')=?").get(id)?.name||null}
 const orders=workOrders(data,rules,craft,{account,lookup:historicalAccount})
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
 if(p.guild){
 const g=data.guilds.find(g=>g.name===p.guild)
 // Expulso enquanto estava desconectado, ou a guilda acabou.
 if(!g?.members.includes(p.id))p.guild=''
 else if(g.names?.[p.id]!==p.name)(g.names??={})[p.id]=p.name
 }
 while(p.bag.length<rules.items.length)p.bag.push(0)
 const delivery=[market.collect(p),orders.collect(p)].filter(Boolean).join(' · ')
 if(delivery)persist()
 return delivery||null
 }
 function clamp(p){
 const s=rules.stats(p);p.hp=Math.min(p.hp,s.hp);p.mp=Math.min(p.mp,s.mp)
 }
 // O líder é o primeiro membro. É a mesma regra que a sede e os impostos já usam.
 function manageGuild(p,op,id,t){
 const g=data.guilds.find(g=>g.name===p.guild)
 if(!g||g.members[0]!==p.id)return 'Só o líder da guilda pode fazer isso.'
 if(op==='guildLock'){g.closed=!g.closed;return g.closed?'Guilda fechada para novos membros.':'Guilda aberta para novos membros.'}
 if(typeof id!=='string'||id===p.id||!g.members.includes(id))return 'Escolha outro membro da guilda.'
 const name=g.names?.[id]||'O membro'
 g.members=g.members.filter(m=>m!==id)
 if(op==='guildLead'){g.members.unshift(id);return name+' agora lidera a guilda.'}
 if(g.names)delete g.names[id]
 g.barred=Object.fromEntries([...Object.entries(g.barred||{}).filter(([,until])=>until>t),[id,t+86400000]])
 const online=[...players.values()].find(a=>a.id===id)
 if(online)online.guild=''
 return name+' foi expulso da guilda.'
 }
 function ownGuild(p){
 const g=p.guild&&data.guilds.find(g=>g.name===p.guild)
 if(!g)return null
 return {leader:g.members[0]===p.id,closed:!!g.closed,members:g.members.map((id,i)=>({id,name:g.names?.[id]||null,leader:!i}))}
 }
 function handle(p,action,t){
 const {op,name,room,id}=action
 if(['guildKick','guildLead','guildLock'].includes(op))return manageGuild(p,op,id,t)
 if(['sell','buy','cancel','bid'].includes(op))return market.handle(p,action,t)
 if(op==='found'){
 if(p.guild||typeof name!=='string'||!/^[-\p{L}0-9 ]{3,18}$/u.test(name.trim())||data.guilds.some(g=>g.name.toLowerCase()===name.trim().toLowerCase()))return 'Escolha outro nome de 3 a 18 caracteres.'
 p.guild=name.trim();data.guilds.push({name:p.guild,members:[p.id],names:{[p.id]:p.name}})
 return 'Guilda fundada.'
 }
 if(op==='join'&&!p.guild){
 const g=data.guilds.find(g=>g.name===name)
 if(!g)return 'Guilda indisponível.'
 if(g.closed)return 'Esta guilda está fechada para novos membros.'
 if(g.barred?.[p.id]>t)return 'Você foi expulso desta guilda há pouco tempo.'
 g.members.push(p.id);(g.names??={})[p.id]=p.name;p.guild=g.name;return 'Você entrou em '+g.name+'.'
 }
 if(op==='leave'&&p.guild){
 const g=data.guilds.find(g=>g.name===p.guild)
 g.members=g.members.filter(id=>id!==p.id)
 if(g.names)delete g.names[p.id]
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
 a.respawn=t+(a.cooldown||rules.respawn.boss(a))*1000
 for(let p of players.values()){
 if(p.down||p.room!==a.room||t-(a.contributors?.[p.id]||0)>25000||Math.hypot(p.x-a.x,p.y-a.y)>240)continue
 p.bag[16]++;p.gold+=65;earn(p,125)
 const rare=Math.random()<.25
 if(rare)p.bag[a.relic]++
 messages.push(p.name+' derrotou '+a.name+'! +1 núcleo, +65 ouro'+(rare?', '+rules.items[a.relic]:''))
 }
 a.contributors={}
 }
 function view(p,t,withMarket){
 return {...(withMarket?{orders:market.view(p,t),workOrders:orders.view(p,t),workProfile:orders.summary(p,t)}:{}),guilds:data.guilds.map(g=>({name:g.name,size:g.members.length,closed:!!g.closed,vigiliaWins:g.vigiliaWins??0})),guild:ownGuild(p),owner:data.owner,fort,bosses:bosses.map(({x,y,name,h,max,respawn,room,disabled,cooldown})=>({x,y,name,h,max,respawn,room,disabled,cooldown}))}
 }
 return {persist,prepare,handle,tick,loot,view,data,market,orders}
}
