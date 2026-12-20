// A campaign lasts half an hour, measured by the server clock.
export function southernFront(data,messages){
 let attacker='',started=0,contested=false
 data.south??={round:-1,owner:'',scores:[],last:''}
 const s=data.south
 function tick(players,t){
 const round=Math.floor(t/1800000)
 const exists=name=>data.guilds.some(g=>g.name===name)
 s.scores=s.scores.filter(a=>exists(a.guild))
 if(s.round!==round){
 const [first,second]=s.scores
 s.last=first&&first.points!==second?.points?first.guild:''
 if(s.last)messages.push(s.last+' venceu a campanha da Vigília!')
 Object.assign(s,{round,owner:'',scores:[],next:t+30000})
 attacker=''
 }
 if(!exists(s.owner))s.owner=''
 const sides=new Set(players.filter(p=>!p.room&&!p.down&&!p.out&&p.hp>0&&p.guild&&t-p.last<2500&&Math.hypot(p.x-450,p.y-655)<=62).map(p=>p.guild))
 contested=sides.size>1
 const side=contested?'':[...sides][0]
 const canTake=side&&side!==s.owner&&exists(side)&&(!s.owner||data.wars.some(pair=>pair.includes(side)&&pair.includes(s.owner)))
 if(!canTake)attacker=''
 else if(attacker!==side){attacker=side;started=t}
 else if(t-started>=15000){
 s.owner=side;attacker='';s.next=t+30000
 messages.push(side+' tomou a Torre da Vigília!')
 }
 if(t>=s.next){
 s.next=t+30000
 if(s.owner&&!contested){
 let row=s.scores.find(a=>a.guild===s.owner)
 if(!row){row={guild:s.owner,points:0};s.scores.push(row)}
 row.points+=1+data.castles.filter(a=>a===s.owner).length
 s.scores.sort((a,b)=>b.points-a.points)
 }
 }
 }
 return {tick,view:t=>({...s,attacker,contested,progress:attacker?Math.floor((t-started)/150):0,end:(s.round+1)*1800000})}
}
