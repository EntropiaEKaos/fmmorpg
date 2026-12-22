// Espinha do Mundo (masmorra) e Gaia (raid). expeditions.mjs cuida da sala, do prêmio e da saída.
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const terraKinds={
 espinha:{name:'Espinha do Mundo',min:1,max:5,gold:480,xp:2700,rank:7,realm:2,limit:20*60000},
 gaia:{name:'Gaia, a Titã Partida',min:2,max:12,gold:1050,xp:5800,rank:9,realm:2,need:'espinha',needText:'Alguém do grupo precisa ter vencido a Espinha do Mundo.',limit:20*60000}
}
const pillars=()=>[[-105,-62],[105,-62],[105,62],[-105,62]].map(([x,y])=>({x,y,kind:'pilar',on:true}))
export const terraScripts={
 espinha:{
  stage(r,n,t,{spawn,gather}){
   gather(r)
   if(n===0){r.wave=0;r.text='O teto despenca em placas. Leia o chão enquanto luta.'}
   if(n===1){r.boss=spawn(r,'rex',95,0,{hp:24000,power:60,element:0,soft:.3});r.props=pillars();r.text='A couraça do Tirano segura quase tudo. Faça-o bater num pilar.'}
   if(n===2){r.props=[[-150,-40],[0,-92],[150,40],[0,92]].map(([x,y])=>({x,y,kind:'cristal',on:true}));r.crystals=r.props.map(q=>spawn(r,'prismal',q.x,q.y,{hp:3400,power:40,element:5,still:true,crystal:true,label:'Cristal cantante',reach:20}));r.boss=spawn(r,'coracao',0,0,{hp:7500,power:50,element:5,reach:34});r.boss.shield=true;r.angle=0;r.text='Os feixes giram. Quebre os quatro cristais para calar o Coração.'}
   if(n===3){r.boss=spawn(r,'rainha',90,0,{hp:18000,power:62,element:4});r.text='A Rainha põe ovos. Ovo que não quebra vira larva em 9 s.'}
  },
  tick(r,t,group,api){
   const {spawn,crew,hazard,pick,chase,random,open}=api,foes=crew(r)
   if(r.stage===0){
    // Metade das placas cai por vez; as outras são o caminho.
    if(t>=r.next){r.turn++;const keep=r.turn%2;for(let i=0;i<6;i++)for(let j=0;j<3;j++)if((i+j)%2===keep)hazard(r,t,2100,{shape:'box',x:-200+i*80,y:-78+j*78,w:39,h:38,element:0,damage:60});r.next=t+3700}
    if(!foes.length){if(r.wave===3)return 'next';r.wave++;const list=[['raptor','raptor','dilo'],['pedrego','dilo','raptor','raptor'],['alfa','alfa','rasante','rasante']][r.wave-1];list.forEach((k,i)=>spawn(r,k,120+i%2*60,-75+i*50,{hp:1300,power:52,element:0}));r.text='Leva '+r.wave+' de 3 · O teto despenca em placas.'}
   }
   if(r.stage===1){
    const b=r.boss
    if(b.h<=0)return 'next'
    if(r.dash&&t>=r.dash.at){
     b.x=r.dash.x;b.y=r.dash.y;const hit=r.dash.pillar;r.dash=null
     if(hit!=null){r.props[hit].on=false;r.stun=t+7000;b.soft=2.4;r.text='Ele bateu no pilar! Ataque agora.'}
     else hazard(r,t,650,{x:b.x,y:b.y,radius:62,element:0,damage:52,of:b.id})
    }
    if(r.stun&&t>r.stun){r.stun=0;b.soft=.3;r.text='O Tirano se levantou. Leve-o a outro pilar.';if(!r.props.some(q=>q.on)){r.props=pillars();r.text='O teto baixou novos pilares.'}}
    if(r.stun)return
    if(!r.dash)chase(r,b,group,1.3)
    if(t>=r.next&&group.length){
     r.turn++;const low=b.h<b.max*.4
     if(r.turn%3){
      const q=[...group].sort((a,c)=>d(c,b)-d(a,b))[0],n=d(q,b)||1;let x=b.x,y=b.y,pillar=null
      for(let s=8;s<=470;s+=8){const u=b.x+(q.x-b.x)/n*s,v=b.y+(q.y-b.y)/n*s;if(!open(r,u,v))break;x=u;y=v;const k=r.props.findIndex(o=>o.on&&Math.hypot(o.x-u,o.y-v)<34);if(k>=0&&s>30){pillar=k;break}}
      hazard(r,t,1500,{shape:'line',x:b.x,y:b.y,u:x,v:y,radius:30,element:0,damage:76,of:b.id});r.dash={at:t+1500,x:Math.round(x),y:Math.round(y),pillar}
     }else{hazard(r,t,1500,{shape:'ring',x:b.x,y:b.y,inner:70,radius:150,element:0,damage:58,of:b.id});hazard(r,t,2600,{x:b.x,y:b.y,radius:70,element:0,damage:58,of:b.id})}
     r.next=t+(low?3000:3900)
    }
   }
   if(r.stage===2){
    const b=r.boss,left=r.crystals.filter(m=>m.h>0)
    r.props.forEach((q,i)=>q.on=r.crystals[i].h>0)
    if(b.shield&&!left.length){b.shield=false;b.soft=1.5;r.text='O Coração ficou mudo. Quebre-o!'}
    if(b.h<=0)return 'next'
    // Dois feixes opostos giram; cada cristal quebrado acelera.
    if(t>=r.next){
     r.turn++;const speed=.36+.07*(4-left.length)
     for(let i=0;i<5;i++)for(const s of [0,Math.PI]){const a=r.angle+i*speed+s;hazard(r,t,1100+i*430,{shape:'line',x:0,y:0,u:270*Math.cos(a),v:270*Math.sin(a),radius:14,element:5,damage:58,of:b.id})}
     r.angle+=5*speed;if(r.turn%2)for(const q of pick(group,2))hazard(r,t,1700,{x:q.x,y:q.y,radius:36,element:2,damage:48})
     r.next=t+2200
    }
   }
   if(r.stage===3){
    const b=r.boss,low=b.h<b.max*.4
    if(b.h<=0)return 'win'
    for(const m of foes)if(m.sea==='ovo'&&t>=m.hatch){m.h=0;m.gone=true;spawn(r,'larva',m.x,m.y,{hp:700,power:54,element:4})}
    if(r.burrow){
     // Debaixo da terra ela persegue: cada marca cai onde alguém estava.
     if(t>=r.trail&&t<r.burrow-1500){const q=pick(group,1)[0];if(q)hazard(r,t,900,{x:q.x,y:q.y,radius:34,element:0,damage:46});r.trail=t+620}
     if(t>=r.burrow){r.burrow=0;b.shield=false;r.extra=null;b.soft=1.7;r.tired=t+6000;r.text='Ela subiu sem fôlego! Ataque agora.';r.next=t+2200}
     else if(!r.out&&t>=r.burrow-1500){const q=pick(group,1)[0]||{x:0,y:0};r.out=true;b.x=Math.round(q.x);b.y=Math.round(q.y);if(!open(r,b.x,b.y)){b.x=0;b.y=0}hazard(r,t,1500,{x:b.x,y:b.y,radius:92,element:4,damage:84,of:b.id})}
     return
    }
    if(r.tired&&t>r.tired){r.tired=0;b.soft=1;r.text='Cuidado com os ovos: quebre antes que virem larvas.'}
    chase(r,b,group,1.3)
    if(t>=r.next){
     r.turn++
     if(r.turn%4===0){r.burrow=t+6500;r.trail=t+700;r.out=false;b.shield=true;r.extra={under:true};r.text='Ela cavou. Não pare de andar.';return}
     if(r.turn%4===1){for(let i=0;i<(low?3:2)+(r.count>2?1:0);i++){const a=random()*6.283,q=70+random()*70,x=Math.round(q*1.4*Math.cos(a)),y=Math.round(q*.8*Math.sin(a));if(open(r,x,y))spawn(r,'ovo',x,y,{hp:420,power:0,element:4,still:true,reach:0,strike:null,hatch:t+9000})}}
     else if(r.turn%4===2)for(let i=0;i<9;i++){const a=i*.698+r.turn;hazard(r,t,1500+i%3*250,{x:b.x+(60+i%3*48)*Math.cos(a),y:b.y+(60+i%3*48)*Math.sin(a),radius:30,element:4,damage:52,of:b.id})}
     else for(const q of pick(group,3)){const a=Math.atan2(q.y-b.y,q.x-b.x);for(const s of [-.32,0,.32])hazard(r,t,1500,{shape:'line',x:b.x,y:b.y,u:b.x+300*Math.cos(a+s),v:b.y+300*Math.sin(a+s),radius:14,element:4,damage:54,of:b.id})}
     r.next=t+(low?2700:3500)
    }
   }
  }
 },
 gaia:{
  stage(r,n,t,{spawn,party,place}){
   r.hall=4;r.boss=spawn(r,'gaia',0,-124,{hp:62000,power:70,reach:36,element:0});r.boss.shield=true;r.round=0;this.hands(r,spawn,1);r.text='Os punhos protegem Gaia. Derrube os dois.'
   party(r).forEach((p,i)=>place(p,(i%6-2.5)*34,70+Math.floor(i/6)*26))
  },
  hands(r,spawn,k){r.fists=[-1,1].map(s=>spawn(r,'punho',s*205,20,{hp:Math.round(9000*k),power:60,element:0,still:true,reach:46,label:s<0?'Punho esquerdo':'Punho direito'}));r.pair=r.fists},
  tick(r,t,group,api){
   const {hazard,pick,random,spawn,open,place}=api,b=r.boss,k=b.h/b.max,alive=r.fists.filter(m=>m.h>0)
   if(b.h<=0)return 'win'
   if(b.shield&&!alive.length){b.shield=false;b.soft=1.35;r.pair=null;r.core=t+32000;r.phase=2;r.next=t+1500;r.text='O núcleo está aberto! Ataque Gaia.'}
   if(r.phase===2&&k<.35){r.phase=4;b.soft=1;r.text='Gaia puxa tudo para si. Fuja do centro!';r.next=t+1500;r.core=0}
   if(r.phase===2&&r.core&&t>r.core){r.round++;r.phase=1;b.shield=true;this.hands(r,spawn,.7);r.next=t+1500;r.text='Os punhos se refizeram.'}
   // Na fúria, o centro puxa quem está perto.
   if(r.phase===4)for(const p of group){const n=Math.hypot(p.x,p.y-20)||1,x=p.x-p.x/n*.95,y=p.y-(p.y-20)/n*.95;if(n>22&&open(r,x,y)){p.x=x;p.y=y}}
   if(t<r.next||!group.length)return
   r.turn++
   if(r.phase===1){
    const both=alive.length>1
    if(r.turn%3===1&&alive.length){const m=pick(alive,1)[0],s=Math.sign(m.x);hazard(r,t,2300,{shape:'box',x:s*172,y:30,w:172,h:175,element:0,damage:88,of:m.id})}
    else if(r.turn%3===2)for(const q of pick(group,4))hazard(r,t,1600,{x:q.x,y:q.y,radius:46,element:0,damage:64})
    else for(let i=0;i<4;i++)hazard(r,t,1500+i*520,{shape:'ring',x:0,y:-124,inner:40+i*72,radius:112+i*72,element:0,damage:62,of:b.id})
    r.next=t+(r.turn%3===0?5200:both?4200:3300)
   }else if(r.phase===2){
    if(r.turn%2)for(let i=0;i<7;i++)hazard(r,t,1500+i*160,{shape:'line',x:-300+i*100,y:-140,u:-300+i*100+(random()*80-40),v:210,radius:19,element:1,damage:62,of:b.id})
    else for(const q of pick(group,5))hazard(r,t,1500,{x:q.x,y:q.y,radius:40,element:1,damage:60,of:b.id})
    r.next=t+3700
   }else{
    if(r.turn%3===1){hazard(r,t,2400,{x:0,y:20,radius:120,element:0,damage:96,of:b.id});for(let i=0;i<8;i++){const a=i*.785;hazard(r,t,3300,{x:210*Math.cos(a),y:20+130*Math.sin(a),radius:38,element:1,damage:60})}}
    else if(r.turn%3===2)for(let i=0;i<4;i++)hazard(r,t,1400+i*480,{shape:'ring',x:0,y:20,inner:220-i*62,radius:292-i*62,element:0,damage:66,of:b.id})
    else for(const q of pick(group,6))hazard(r,t,1500,{x:q.x,y:q.y,radius:42,element:0,damage:62,of:b.id})
    r.next=t+4300
   }
  }
 }
}
