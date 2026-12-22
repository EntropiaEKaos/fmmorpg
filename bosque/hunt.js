// Caderno do Caçador: estudo das espécies, marcas, presa do dia e baú da semana.
// Compartilhado entre servidor e navegador. Carregue depois de nature.js. Efeitos em hunt.mjs, tela em hunt-ui.js.
// Nada daqui vale em área PvP.
{
const DAY=86400000,WEEK=604800000
const marks=[
 {key:'gume',name:'Gume do Rastro',icon:'⚔',cost:6,text:'+12% de dano na espécie marcada.'},
 {key:'couro',name:'Couro Curtido',icon:'◈',cost:6,text:'−15% de dano dos golpes da espécie marcada.'},
 {key:'saber',name:'Olho Treinado',icon:'✦',cost:10,text:'+30% de XP da espécie marcada.'},
 {key:'bolsa',name:'Bolsa Funda',icon:'◉',cost:10,text:'+40% de ouro da espécie marcada.'},
 {key:'sangria',name:'Golpe Certeiro',icon:'✹',cost:16,text:'Cada quinto golpe na espécie marcada causa 60% a mais.'}
]
const boons=[
 {key:'dano',name:'Fúria',value:18,text:'+18% de dano nela'},{key:'defesa',name:'Cautela',value:18,text:'−18% de dano dos golpes dela'},
 {key:'xp',name:'Estudo',value:50,text:'+50% de XP dela'},{key:'ouro',name:'Colheita',value:60,text:'+60% de ouro dela'}
]
const tracks=[
 {key:'caca',name:'Caça',unit:'abates',steps:[40,120,250],prize:['150 ouro e 4 essências','320 ouro e 8 essências','600 ouro e 14 essências']},
 {key:'expedicao',name:'Expedições',unit:'vitórias',steps:[1,3,6],prize:['1 peça boa','1 peça ótima','2 peças ótimas']},
 {key:'oficio',name:'Ofício',unit:'coletas e fabricações',steps:[30,90,180],prize:['8 minérios, 8 madeiras e 1 runa','16 minérios, 16 madeiras e 2 runas','28 minérios, 28 madeiras e 4 runas']}
]
const H=rules.hunt={marks,boons,tracks,stages:[10,30,60],points:[1,2,3],goal:8,swap:80,cap:30,
 alpha:{first:12000,every:70000,time:75000,hp:4,power:1.25},
 day:t=>Math.floor(t/DAY),week:t=>Math.floor(t/WEEK),dayEnds:t=>(Math.floor(t/DAY)+1)*DAY,weekEnds:t=>(Math.floor(t/WEEK)+1)*WEEK,
 kills:(p,q)=>p.book?.[q.name]||0,
 stage(p,q){const n=H.kills(p,q);return H.stages.filter(v=>n>=v).length},
 earned(p){let n=Math.max(0,Math.floor(p.hunter?.extra)||0);for(const q of rules.wild.all)for(let i=H.stage(p,q);i--;)n+=H.points[i];return n},
 owned:p=>marks.filter(m=>p.hunter?.marks?.includes(m.key)),
 free:p=>H.earned(p)-H.owned(p).reduce((n,m)=>n+m.cost,0),
 on:(p,key)=>p.hunter?.on?.[key]||null,
 has:(p,key,sea)=>!!sea&&p.hunter?.on?.[key]===sea&&!!p.hunter.marks?.includes(key),
 // Presa escolhida hoje, ou nada.
 prey(p,t){const q=p.quarry;return q&&q.day===H.day(t)&&Number.isInteger(q.pick)?q:null},
 preyKey(p,t){const q=H.prey(p,t);return q?q.offer[q.pick].key:null},
 boon(p,t,sea,key){const q=H.prey(p,t),o=q&&q.offer[q.pick];return o&&o.key===sea&&o.boon===key?boons.find(b=>b.key===key).value:0},
 done:q=>q.n>=H.goal&&(!q.hard||q.alpha===true),
 level:q=>rules.tame.level({sea:q.key}),
 region:q=>q.home==='sul'?'sul:'+q.place:rules.realms.find(r=>r.key===q.home).room+':'+q.place,
 // Três espécies que o herói alcança, em regiões que não estão escassas. A mesma lista o dia todo.
 offer(p,t,ok=()=>true){
  const here=q=>q.season==null||!rules.seasons||rules.seasons.at(t)===q.season;let list=rules.wild.all.filter(q=>here(q)&&H.level(q)<=p.level&&ok(H.region(q)));const near=list.filter(q=>H.level(q)>=p.level-25);if(near.length>=12)list=near
  if(list.length<3)list=rules.wild.all.filter(here).sort((a,b)=>H.level(a)-H.level(b)).slice(0,12)
  let s=2166136261;for(const c of p.id+':'+H.day(t))s=Math.imul(s^c.charCodeAt(0),16777619)>>>0
  const roll=n=>{s=Math.imul(s^s>>>15,2246822519)>>>0;s=(s^s>>>13)>>>0;return s%n},out=[],kinds=boons.map(b=>b.key)
  while(out.length<3){const q=list.splice(roll(list.length),1)[0];out.push({key:q.key,boon:kinds.splice(roll(kinds.length),1)[0]})}
  return out
 },
 reward:(p,q)=>({gold:(80+6*Math.min(80,p.level))*(q.hard?2:1),xp:(90+10*Math.min(80,p.level))*(q.hard?2:1),points:q.hard?2:0}),
 counts:p=>[p.kills||0,p.runs||0,(p.gathers||0)+(p.crafts||0)],
 progress:p=>H.counts(p).map((n,i)=>Math.max(0,n-(p.weekly?.from?.[i]??n))),
 tiers:p=>H.progress(p).map((n,i)=>tracks[i].steps.filter(v=>n>=v).length)
}
}
