// Torre de Jade (masmorra) e Tianlong (raid). expeditions.mjs cuida da sala, do prêmio e da saída.
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const jadeKinds={
 torre:{name:'Torre de Jade',min:1,max:5,gold:320,xp:1500,rank:6,realm:1,limit:20*60000},
 tianlong:{name:'Tianlong, o Dragão Celeste',min:2,max:12,gold:700,xp:3400,rank:8,realm:1,need:'torre',needText:'Alguém do grupo precisa ter vencido a Torre de Jade.'}
}
const lampSpots=[[-120,-58,'#ff5a4a','vermelha'],[120,-58,'#ffd84a','dourada'],[120,58,'#5ad0ff','azul'],[-120,58,'#8af07a','verde']]
// Jardim dos Espelhos: mostra a sequência; o grupo repete pisando nas lanternas.
function sequence(r,t,api){
 const list=[];while(list.length<3+r.round){const n=Math.floor(api.random()*4);if(n!==list.at(-1))list.push(n);else list.push((n+1)%4)}
 r.order=list;r.done=0;r.standing={};for(const q of r.lamps)q.on=false
 r.show={start:t+900,step:800,order:list};r.ready=t+900+list.length*800;r.text='Rodada '+(r.round+1)+' de 3 · Memorize a ordem das luzes.'
}
const fan=(r,t,api,b,delay=230)=>{const flip=r.turn%2?1:-1;for(let i=0;i<6;i++){const a=Math.PI/2+flip*(i-2.5)*.42;api.hazard(r,t,1500+i*delay,{shape:'line',x:b.x,y:b.y,u:b.x+460*Math.cos(a),v:b.y+460*Math.sin(a),radius:24,element:1,damage:66,of:b.id})}}
function storm(r,t,api,eyes){
 const safe=[]
 for(let i=0;i<60&&safe.length<eyes;i++){const x=Math.round(api.random()*460-230),y=Math.round(api.random()*190-50);if(api.open(r,x,y)&&!safe.some(s=>d(s,{x,y})<150))safe.push({x,y,radius:52})}
 if(!safe.length)safe.push({x:0,y:40,radius:52})
 api.hazard(r,t,3600,{shape:'storm',x:0,y:0,radius:0,safe,element:3,damage:120})
}
export const jadeScripts={
 torre:{
  stage(r,n,t,api){
   const {spawn,gather}=api
   gather(r)
   if(n===0){for(let i=0;i<6;i++)spawn(r,i%2?'guarda':'terracota',30+i*30,(i%3-1)*66,{hp:620,power:44,element:0});r.text='Os guerreiros despertaram. Abra caminho.'}
   if(n===1){r.lamps=lampSpots.map(([x,y,hue,name])=>({x,y,hue,name,on:false}));r.round=0;sequence(r,t+1500,api)}
   if(n===2){
    r.pair=[spawn(r,'yin',70,-46,{hp:8000,power:46,element:4}),spawn(r,'yang',70,46,{hp:8000,power:46,element:5})]
    r.boss=r.pair[0];r.text='Yin e Yang se levantam um ao outro. Derrube os dois em até 10 s.'
   }
   if(n===3){r.boss=spawn(r,'raposa',95,0,{hp:19000,power:52,element:1});r.split=.75;r.text='A Raposa de Nove Caudas sorri.'}
  },
  tick(r,t,group,api){
   const {spawn,crew,hazard,pick,chase,random,open}=api
   if(r.stage===0){
    if(!r.boss){if(!crew(r).length){r.boss=spawn(r,'leao',95,0,{hp:12000,power:50,element:0});r.next=t+2500;r.text='O Leão de Jade investe em linha reta. Saia da frente.'}return}
    const b=r.boss
    if(b.h<=0)return 'next'
    // A investida leva o leão até o fim da linha.
    if(r.dash&&t>=r.dash.at){b.x=r.dash.x;b.y=r.dash.y;r.dash=null;hazard(r,t,700,{x:b.x,y:b.y,radius:58,element:0,damage:44,of:b.id})}
    if(!r.dash)chase(r,b,group,1.4)
    if(t>=r.next&&group.length){
     r.turn++;const q=pick(group,1)[0],low=b.h<b.max*.45
     if(r.turn%3){
      const n=d(q,b)||1;let x=b.x,y=b.y;for(let s=10;s<=420;s+=10){const u=b.x+(q.x-b.x)/n*s,v=b.y+(q.y-b.y)/n*s;if(!open(r,u,v))break;x=u;y=v}
      hazard(r,t,1300,{shape:'line',x:b.x,y:b.y,u:x,v:y,radius:26,element:0,damage:62,of:b.id});r.dash={at:t+1300,x:Math.round(x),y:Math.round(y)}
     }else for(let i=0;i<(low?10:7);i++)hazard(r,t,1200+i*110,{x:random()*420-210,y:random()*200-100,radius:34,element:0,damage:44,of:b.id})
     r.next=t+(low?2700:3600)
    }
   }
   if(r.stage===1){
    if(t<r.ready)return
    if(r.show){r.show=null;for(const p of group)r.standing[p.id]=r.lamps.findIndex(q=>d(p,q)<=30);r.text='Agora acenda na mesma ordem: 0 de '+r.order.length+'.'}
    for(const p of group){
     const n=r.lamps.findIndex(q=>d(p,q)<=30),old=r.standing[p.id]??-1
     r.standing[p.id]=n
     if(n<0||n===old)continue
     if(n===r.order[r.done]){
      r.done++;r.lamps.forEach((q,i)=>q.on=i===n);r.text='Agora acenda na mesma ordem: '+r.done+' de '+r.order.length+'.'
      if(r.done===r.order.length){if(++r.round===3)return 'next';sequence(r,t+900,api);return}
     }else{
      for(const q of group)hazard(r,t,1100,{x:q.x,y:q.y,radius:46,element:4,damage:48})
      if(crew(r).length<6)for(const y of [-70,70])spawn(r,'reflexo',0,y,{hp:420,power:40})
      sequence(r,t+1400,api);r.text='Ordem errada. Olhe de novo.';return
     }
    }
    if(t>=r.next){r.turn++;for(const q of pick(group,2))hazard(r,t,1500,{x:q.x,y:q.y,radius:34,element:2,damage:36});r.next=t+3800}
   }
   if(r.stage===2){
    const alive=r.pair.filter(m=>m.h>0),dead=r.pair.find(m=>m.h<=0)
    if(!alive.length)return 'next'
    r.boss=alive[0]
    if(dead){
     r.fell??=t;const left=Math.ceil((r.fell+10000-t)/1000)
     r.text=dead.label.split(',')[0]+' volta em '+Math.max(0,left)+' s. Derrube '+alive[0].label.split(',')[0]+'!'
     if(t>=r.fell+10000){dead.h=Math.ceil(dead.max*.45);const a=alive[0],spot=[[30,0],[-30,0],[0,30],[0,-30],[0,0]].map(([x,y])=>[a.x+x,a.y+y]).find(([x,y])=>open(r,x,y))||[0,0];[dead.x,dead.y]=spot;dead.respawn=Infinity;r.fell=null;r.text='Um levantou o outro. Mantenha a vida dos dois parecida.'}
    }else r.fell=null
    for(const m of alive)chase(r,m,group,1.25)
    if(t>=r.next){
     r.turn++;const [yin,yang]=r.pair
     if(r.turn%4===0){const s=random()<.5?-1:1;hazard(r,t,2200,{shape:'line',x:s*122,y:-150,u:s*122,v:150,radius:118,element:s<0?4:5,damage:70})}
     else{
      if(yin.h>0)for(const q of pick(group,2))hazard(r,t,1500,{x:q.x,y:q.y,radius:42,element:4,damage:50,of:yin.id})
      if(yang.h>0)for(const a of [0,Math.PI/2])hazard(r,t,1700,{shape:'line',x:yang.x-320*Math.cos(a+r.turn*.4),y:yang.y-320*Math.sin(a+r.turn*.4),u:yang.x+320*Math.cos(a+r.turn*.4),v:yang.y+320*Math.sin(a+r.turn*.4),radius:15,element:5,damage:50,of:yang.id})
     }
     r.next=t+(alive.length<2?2700:3500)
    }
   }
   if(r.stage===3){
    const b=r.boss
    if(b.h<=0)return 'win'
    const fakes=crew(r).filter(m=>m.decoy)
    for(const m of r.fakes||[])if(m.h<=0&&!m.burst){m.burst=true;hazard(r,t,900,{x:m.x,y:m.y,radius:86,element:1,damage:64});b.h=Math.min(b.max,b.h+Math.ceil(b.max*.03))}
    if(r.mirage&&(t>r.mirage||b.h<=r.goal)){r.mirage=0;for(const m of fakes){m.h=0;m.burst=true;m.gone=true}r.fakes=[];r.text='A ilusão se desfez.'}
    if(!r.mirage&&r.split&&b.h<b.max*r.split){
     // Só a verdadeira tem sombra. O navegador recebe a marca decoy e desenha sem ela.
     const seats=[[-140,-84],[140,-84],[140,84],[-140,84]].sort(()=>random()-.5);[b.x,b.y]=seats[0]
     r.fakes=seats.slice(1).map(([x,y])=>spawn(r,'raposa',x,y,{hp:900,power:40,element:1,decoy:true,reach:0}))
     r.mirage=t+15000;r.goal=b.h-b.max*.07;r.split=r.split===.75?.5:r.split===.5?.25:0;r.text='Quatro raposas, uma só sombra. Ataque a verdadeira.'
    }
    if(!r.mirage)chase(r,b,group,1.6)
    if(t>=r.next){
     r.turn++;const low=b.h<b.max*.3
     if(r.turn%3===1){const spin=random()*6.283;for(let i=0;i<9;i++){const a=spin+i*.7,k=46+i*17;hazard(r,t,1200+i*110,{x:b.x+k*Math.cos(a),y:b.y+k*Math.sin(a),radius:30,element:1,damage:50,of:b.id})}}
     else if(r.turn%3===2)for(const q of pick(group,3)){hazard(r,t,1400,{x:q.x,y:q.y,radius:38,element:1,damage:54,of:b.id});hazard(r,t,2200,{x:q.x,y:q.y,radius:62,element:4,damage:44})}
     else for(let i=0;i<9;i++){const a=i*.698+r.turn;hazard(r,t,1700,{shape:'line',x:b.x,y:b.y,u:b.x+300*Math.cos(a),v:b.y+300*Math.sin(a),radius:11,element:4,damage:52,of:b.id})}
     r.next=t+(low?2700:3600)
    }
   }
  }
 },
 tianlong:{
  stage(r,n,t,{spawn,party,place}){
   r.hall=4;r.boss=spawn(r,'tianlong',0,-126,{hp:100000,power:60,reach:36,element:3});r.text='O sopro varre a arena em leque. Acompanhe o vão.'
   party(r).forEach((p,i)=>place(p,(i%6-2.5)*34,70+Math.floor(i/6)*26))
  },
  tick(r,t,group,api){
   const {hazard,pick,random,spawn}=api,b=r.boss,k=b.h/b.max
   if(b.h<=0)return 'win'
   if(r.phase===1&&k<.7){r.phase=2;r.fly=true;b.shield=true;r.storms=0;r.next=t+1500;for(const m of [-1,1])spawn(r,'filhote',m*150,30,{hp:1500,power:46,element:3});r.text='Ele subiu! Corra para o olho da tempestade.'}
   if(r.phase===2&&r.storms>=3&&!r.hazards.some(h=>h.shape==='storm')){r.phase=3;r.fly=false;b.shield=false;r.next=t+2500;r.text='Tianlong pousou. Gire junto com os raios.'}
   if(r.phase===3&&k<.3){r.phase=4;r.next=t+1500;r.text='Fúria celeste! Tudo ao mesmo tempo.'}
   if(t<r.next||!group.length)return
   r.turn++
   if(r.phase===1){
    if(r.turn%3===1)fan(r,t,api,b)
    else if(r.turn%3===2)for(const q of pick(group,4))hazard(r,t,1700,{x:q.x,y:q.y,radius:46,element:2,damage:60,of:b.id})
    else hazard(r,t,1800,{x:0,y:-126,radius:128,element:0,damage:70,of:b.id})
    r.next=t+(r.turn%3===1?5200:3900)
   }else if(r.phase===2){storm(r,t,api,group.length>4?3:2);r.storms++;for(const q of pick(group,2))hazard(r,t+700,1500,{x:q.x,y:q.y,radius:30,element:3,damage:44});r.next=t+5600}
   else if(r.phase===3){
    if(r.turn%2)for(let i=0;i<7;i++)for(const s of [0,Math.PI]){const a=r.turn+i*.3+s;hazard(r,t,1300+i*420,{shape:'line',x:0,y:20,u:360*Math.cos(a),v:20+360*Math.sin(a),radius:20,element:3,damage:62,of:b.id})}
    else for(const q of pick(group,5)){hazard(r,t,1500,{x:q.x,y:q.y,radius:42,element:2,damage:56,of:b.id})}
    r.next=t+(r.turn%2?5600:3600)
   }else{
    if(r.turn%3===1){storm(r,t,api,group.length>5?2:1);r.next=t+5000}
    else{fan(r,t,api,b,170);for(const q of pick(group,3))hazard(r,t,2100,{x:q.x+random()*50-25,y:q.y+random()*50-25,radius:34,element:3,damage:50});r.next=t+4300}
   }
  }
 }
}
