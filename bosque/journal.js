Object.assign(rules,{
 daily:[['Caçada','kills',8,70],['Coleta','gathers',6,45],['Oficina','crafts',4,35]],
 species(a){
 if(a.label)return a.label
 if(a.name)return a.name
 if(a.raid)return 'Invasor'
 if(a.room>=6)return ['Fera de jade','Escorpião solar','Lobo glacial','Espectro do brejo','Cão de lava','Sentinela de quartzo','Sentinela violeta','Sentinela solar'][a.room-6]
 if(a.room)return a.room===1?'Guarda das cinzas':'Guarda glacial'
 return ['','Limo verde','Limo azul','Limo rubro'][a.tier]
 },
 resetDaily(p,t){
 p.book??={}
 const day=Math.floor(t/86400000)
 if(p.day?.key!==day)p.day={key:day,initial:rules.daily.map(([,key])=>p[key]),claimed:[]}
 },
 claim(p,i,t,earn){
 this.resetDaily(p,t)
 if(!Number.isInteger(i)||!this.daily[i])return 'Objetivo inválido.'
 const [,key,goal,reward]=this.daily[i]
 if(p.day.claimed.includes(i))return 'Já resgatado.'
 if(p[key]-p.day.initial[i]<goal)return 'Objetivo em andamento.'
 p.day.claimed.push(i);p.gold+=reward;earn(p,reward)
 return '+'+reward+' ouro · +'+reward+' XP'
 },
 creditKill(p,a,t){
 this.resetDaily(p,t)
 const k=this.species(a)
 p.book[k]=(p.book[k]||0)+1
 p.chain=t<p.chainEnd?Math.min(10,p.chain+1):1
 p.chainEnd=t+15000
 const bonus=(p.chain-1)*2+(a.elite?15:0)
 p.gold+=bonus
 return bonus
 }
})
