// Tribunal dos Mortos (masmorra) e Nihil (raid). expeditions.mjs cuida da sala, do prêmio e da saída.
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const umbraKinds={
 tribunal:{name:'Tribunal dos Mortos',min:1,max:5,gold:700,xp:4300,rank:9,realm:3,limit:20*60000},
 nihil:{name:'Nihil, o Senhor do Fim',min:2,max:12,gold:1600,xp:9500,rank:12,realm:3,need:'tribunal',needText:'Alguém do grupo precisa ter vencido o Tribunal dos Mortos.',limit:20*60000}
}
// Sentença: quem se mexe quando devia ficar parado (ou o contrário) é atingido.
function decree(r,t,mode){r.verdict={mode,start:t,watch:t+1700,at:t+3000,mark:null};r.extra={...r.extra,verdict:{mode,start:t,watch:t+1700,at:t+3000}}}
function judge(r,t,group,api,damage){
 const v=r.verdict;if(!v)return
 if(!v.mark&&t>=v.watch){v.mark={};for(const p of group)v.mark[p.id]={x:p.x,y:p.y,far:0}}
 if(v.mark)for(const p of group){const m=v.mark[p.id];if(m)m.far=Math.max(m.far,d(m,p))}
 if(t>=v.at){for(const p of group){const m=v.mark?.[p.id];if(m&&(v.mode==='parado'?m.far>16:m.far<45))api.damage(p,damage,t,5)}r.verdict=null;r.extra={...r.extra,verdict:null}}
}
// Luz que anda: o único lugar seguro quando a escuridão fecha.
export const glide=(r,t)=>{const k=(t-r.begin)/9000;return {x:Math.round(150*Math.sin(k)),y:Math.round(62*Math.sin(k*1.7+1))}}
export const umbraScripts={
 tribunal:{
  stage(r,n,t,{spawn,gather}){
   gather(r);r.verdict=null
   if(n===0){r.boss=spawn(r,'cerbero',90,0,{hp:25000,power:72,element:1});r.heads=3;r.text='Três cabeças: fogo, gelo e sombra. Cada uma que cai deixa as outras mais bravas.'}
   if(n===1){r.good=0;r.wrong=0;r.souls=[];r.extra={good:0,wrong:0,goal:14};r.text='Deixe as almas azuis chegarem à balança. Derrube as vermelhas antes.'}
   if(n===2){r.boss=spawn(r,'ceifador',90,0,{hp:22000,power:74,element:4});r.extra={lamp:t};r.text='Só a lanterna que anda afasta a foice. Fique perto dela quando a escuridão fechar.'}
   if(n===3){r.boss=spawn(r,'minos',90,0,{hp:29000,power:74,element:5});r.text='Ouça a sentença: PARADO, não se mexa; CORRA, não pare.'}
  },
  tick(r,t,group,api){
   const {spawn,crew,hazard,pick,chase,random}=api,b=r.boss
   if(r.stage===0){
    if(b.h<=0)return 'next'
    const heads=Math.ceil(b.h/b.max*3);if(heads<r.heads){r.heads=heads;r.text=heads===2?'Uma cabeça caiu. Restam gelo e sombra.':'Só resta a sombra, e ela está furiosa.';for(let i=0;i<10;i++){const a=i*.628;hazard(r,t,1500,{x:b.x+95*Math.cos(a),y:b.y+95*Math.sin(a),radius:30,element:4,damage:66,of:b.id})}}
    chase(r,b,group,1.4+.25*(3-r.heads))
    if(t>=r.next&&group.length){
     r.turn++;const q=pick(group,1)[0],a=Math.atan2(q.y-b.y,q.x-b.x),kind=r.heads===3?r.turn%3:r.heads===2?1+r.turn%2:2
     if(kind===0)for(let i=0;i<5;i++)hazard(r,t,1300+i*170,{shape:'line',x:b.x,y:b.y,u:b.x+330*Math.cos(a+(i-2)*.26),v:b.y+330*Math.sin(a+(i-2)*.26),radius:18,element:1,damage:70,of:b.id})
     if(kind===1)for(const g of pick(group,3))for(let i=0;i<3;i++)hazard(r,t,1400+i*450,{x:g.x+(random()*90-45),y:g.y+(random()*90-45),radius:38,element:2,damage:62,of:b.id})
     if(kind===2)for(let i=0;i<3;i++)hazard(r,t,1400+i*520,{shape:'ring',x:b.x,y:b.y,inner:34+i*66,radius:100+i*66,element:4,damage:70,of:b.id})
     r.next=t+2600+r.heads*450
    }
   }
   if(r.stage===1){
    if(t>=r.next){
     r.turn++;const a=random()*6.283,bad=random()<.55,x=Math.round(205*Math.cos(a)),y=Math.round(112*Math.sin(a)),m=spawn(r,bad?'manchada':'justa',x,y,{hp:bad?620:2200,power:0,element:bad?4:5,still:true,strike:null,reach:0});m.pace=bad?.75:.95;r.souls.push(m)
     r.next=t+Math.max(1500,2700-r.good*70)
    }
    for(const m of r.souls){
     if(m.done)continue
     const bad=m.sea==='manchada',n=Math.hypot(m.x,m.y)||1
     if(m.h<=0){m.done=true;bad?r.good++:r.wrong++}
     else if(n<20){m.done=true;m.h=0;m.gone=true;bad?r.wrong++:r.good++}
     else{m.x=Math.round((m.x-m.x/n*m.pace)*10)/10;m.y=Math.round((m.y-m.y/n*m.pace)*10)/10}
    }
    r.souls=r.souls.filter(m=>!m.done)
    if(r.wrong>=4){r.wrong=0;r.good=0;for(const m of r.souls){m.h=0;m.gone=true}r.souls=[];for(const p of group)for(let i=0;i<2;i++)hazard(r,t,1300+i*900,{x:p.x,y:p.y,radius:52,element:4,damage:74});r.next=t+4000;r.text='A balança pendeu. A pesagem recomeça.'}
    r.extra={good:r.good,wrong:r.wrong,goal:14}
    if(r.good>=14){for(const m of r.souls){m.h=0;m.gone=true}return 'next'}
   }
   if(r.stage===2){
    if(b.h<=0)return 'next'
    chase(r,b,group,1.35)
    if(t>=(r.dark||r.begin+5000)){const s=glide(r,t+3000);hazard(r,t,3000,{shape:'storm',x:0,y:0,radius:0,safe:[{...s,radius:58}],element:4,damage:112});r.dark=t+7000}
    if(t>=r.next&&group.length){
     r.turn++;const q=pick(group,1)[0],a=Math.atan2(q.y-b.y,q.x-b.x),low=b.h<b.max*.4
     if(r.turn%2)for(let i=0;i<(low?9:7);i++){const w=a-1.2+i*2.4/(low?8:6);hazard(r,t,1300+i*70,{x:b.x+96*Math.cos(w),y:b.y+96*Math.sin(w),radius:28,element:4,damage:66,of:b.id})}
     else for(const s of [-1,1])hazard(r,t,1500,{shape:'line',x:q.x-190*Math.cos(a+s*.8),y:q.y-190*Math.sin(a+s*.8),u:q.x+190*Math.cos(a+s*.8),v:q.y+190*Math.sin(a+s*.8),radius:15,element:4,damage:66,of:b.id})
     r.next=t+(low?3000:3900)
    }
   }
   if(r.stage===3){
    if(b.h<=0)return 'win'
    judge(r,t,group,api,96)
    if(!r.verdict)chase(r,b,group,1.2)
    if(t>=r.next&&group.length){
     r.turn++;const low=b.h<b.max*.45
     if(r.turn%3===1){const mode=random()<.5?'parado':'corra';decree(r,t,mode);r.text='Sentença: '+(mode==='parado'?'PARADO!':'CORRA!');if(mode==='corra'||low){const list=mode==='corra'?pick(group,2):[];for(const q of list)hazard(r,t,2400,{x:q.x,y:q.y,radius:46,element:5,damage:66})}r.next=t+3900;return}
     r.text='Ouça a próxima sentença.'
     if(r.turn%3===2){for(let i=0;i<6;i++){const a=i*1.047+r.turn;hazard(r,t,1500,{shape:'line',x:b.x,y:b.y,u:b.x+320*Math.cos(a),v:b.y+320*Math.sin(a),radius:16,element:5,damage:66,of:b.id})}if(low)hazard(r,t,2300,{x:b.x,y:b.y,radius:90,element:5,damage:70,of:b.id})}
     else for(const q of pick(group,3)){hazard(r,t,1500,{x:q.x,y:q.y,radius:40,element:5,damage:64,of:b.id});hazard(r,t,2300,{shape:'ring',x:q.x,y:q.y,inner:44,radius:104,element:4,damage:60})}
     r.next=t+(low?3100:3900)
    }
   }
  }
 },
 nihil:{
  stage(r,n,t,{spawn,party,place}){
   r.hall=4;r.verdict=null;r.boss=spawn(r,'nihil',0,-128,{hp:118000,power:82,reach:36,element:4});r.text='Ele já esteve em todos os fins. Este ainda não aconteceu.'
   party(r).forEach((p,i)=>place(p,(i%6-2.5)*34,70+Math.floor(i/6)*26))
  },
  tick(r,t,group,api){
   const {hazard,pick,random,spawn,crew,open}=api,b=r.boss,k=b.h/b.max
   if(b.h<=0)return 'win'
   judge(r,t,group,api,100)
   if(r.phase===1&&k<.7){r.phase=2;b.shield=true;r.verdict=null;r.extra={void:true};for(const [x,y] of [[-170,10],[170,10],[-90,120],[90,120]])spawn(r,'filho',x,y,{hp:2600,power:60,element:4});r.next=t+1500;r.text='Ele apagou o céu. Derrube os Filhos do vazio e corra para a luz.'}
   if(r.phase===2&&!crew(r).some(m=>m!==b)){r.phase=3;b.shield=false;r.verdict=null;r.extra=null;r.next=t+1800;r.text='O escudo caiu. O chão some pela metade: mude de lado.'}
   if(r.phase===3&&k<.28){r.phase=4;r.edge=205;r.next=t+1500;r.text='O fim se fecha. Fique perto do centro.'}
   if(t<r.next||!group.length)return
   r.turn++
   if(r.phase===1){
    const kind=r.turn%4
    if(kind===1)for(let i=0;i<4;i++)hazard(r,t,1500+i*540,{shape:'ring',x:0,y:-128,inner:44+i*72,radius:116+i*72,element:4,damage:74,of:b.id})
    else if(kind===2)decree(r,t,random()<.5?'parado':'corra')
    else if(kind===3)for(let i=0;i<5;i++)for(const s of [-1,1])hazard(r,t,1500+i*210,{shape:'line',x:s*(-300+i*72),y:-140,u:s*(-300+i*72)+s*170,v:210,radius:17,element:4,damage:72,of:b.id})
    else for(const q of pick(group,5))hazard(r,t,1600,{x:q.x,y:q.y,radius:46,element:3,damage:70,of:b.id})
    r.next=t+(kind===1?5000:kind===2?3900:4100)
   }else if(r.phase===2){
    const safe=[];for(let i=0;i<60&&safe.length<(group.length>4?3:2);i++){const x=Math.round(random()*440-220),y=Math.round(random()*180-40);if(open(r,x,y)&&!safe.some(s=>d(s,{x,y})<140))safe.push({x,y,radius:54})}
    if(!safe.length)safe.push({x:0,y:40,radius:54})
    hazard(r,t,3400,{shape:'storm',x:0,y:0,radius:0,safe,element:4,damage:125});r.next=t+6200
   }else if(r.phase===3){
    const kind=r.turn%3
    if(kind===1){const s=random()<.5?-1:1;hazard(r,t,2200,{shape:'box',x:s*174,y:30,w:174,h:178,element:4,damage:98,of:b.id});hazard(r,t,4300,{shape:'box',x:-s*174,y:30,w:174,h:178,element:4,damage:98,of:b.id})}
    else if(kind===2)decree(r,t,random()<.5?'parado':'corra')
    else for(const q of pick(group,4)){hazard(r,t,1500,{x:q.x,y:q.y,radius:42,element:3,damage:68,of:b.id});hazard(r,t,2400,{shape:'ring',x:q.x,y:q.y,inner:46,radius:112,element:4,damage:66})}
    r.next=t+(kind===1?5400:3900)
   }else{
    // A borda avança: o que estiver fora do anel some a cada volta.
    hazard(r,t,2300,{shape:'ring',x:0,y:30,inner:r.edge,radius:460,element:4,damage:110,of:b.id});r.edge=Math.max(112,r.edge-9)
    if(r.turn%3===1)decree(r,t+300,random()<.5?'parado':'corra')
    else for(const q of pick(group,3))hazard(r,t,1600,{x:q.x,y:q.y,radius:32,element:3,damage:66,of:b.id})
    r.next=t+4000
   }
  }
 }
}
