import {society} from './ecos-social.mjs'
const names=['Aranha Matriarca','Rei dos Mortos','Dragão Ancestral','Guardião da Floresta','Lobo Alfa','Senhor das Tempestades']
const skills=['Prisão de Teias','Legião Espectral','Sopro Infernal','Raízes Protetoras','Chamado da Alcateia','Tempestade Elétrica']
const effects=['Imobiliza por 5 s','Rouba 8 de vida','Queima por 6 s','Cura aliados próximos','Fortalece aliados por 8 s','Interrompe e causa +20']
const weather=['Neblina','Tempestade','Nevasca']
const race=[[0,0],[-280,180],[30,160],[0,0]]
const sites=[[-98,70],[146,-67],[30,160]]
const near=(p,[x,y])=>!p.room&&Math.hypot(p.x-x,p.y-y)<40
const init=p=>p.ecos??={shards:0,stage:0,seals:[],pets:[],builds:[],dig:0,trail:0}
const active=p=>!p.down&&!p.out&&!p.match&&p.hp>0
const heal=(p,n)=>p.hp=Math.min(rules.stats(p).hp,p.hp+n)
const cycle=600000
export function createEcos(data,players){
 const world=data.ecos??={}
 let mobs=[],round=-1,phase='',last=0
 const heroes=()=>[...players.values()].filter(p=>active(p)&&!p.room)
 function spawn(i,x,y,max,kind){
  mobs.push({id:'eco-'+round+'-'+kind,name:names[i],index:i,x,y,max,h:max,kind,tier:3,room:0,eco:true,contributors:{}})
 }
 function tick(t){
  const r=Math.floor(t/cycle)
  if(round!==r){
   round=r;mobs=[]
   phase=world.round===r?world.phase:'Invasão'
   world.round=r;world.phase=phase
   if(world.rare!==r)spawn(4,-280,180,240,'raro')
   if(phase==='Invasão')spawn(r%2,-155,90,450,'batedor')
   if(phase==='Cerco')spawn(2+r%2,-310,110,1000,'chefe')
   if(phase==='Ocupação')spawn(5,-100,95,700,'retomada')
  }
  for(const p of players.values())if(p.ecos?.race&&(!rules.riding(p)||p.room||!active(p)||t-p.ecos.race.start>180000))delete p.ecos.race
  if(t-last<1000)return
  last=t
  if(phase==='Invasão'&&t%cycle>=240000){
   mobs=mobs.filter(a=>a.kind!=='batedor')
   world.phase=phase='Ocupação';spawn(5,-100,95,700,'retomada')
  }
  for(const a of mobs){
   if(a.root>t){a.cast=0;continue}
   const targets=heroes().filter(p=>Math.hypot(p.x-a.x,p.y-a.y)<[84,115,98][r%3])
   a.radius=[84,115,98][r%3]
   if(!targets.length){a.cast=0;continue}
   if(!a.cast){a.cast=t+6000;continue}
   if(t<a.cast)continue
   for(const p of targets){
    p.hp-=p.guard>t?3:r%3===1?15:10
   }
   a.cast=0
  }
 }
 function hit(p,a,t,n){
  if(n<=0)return
  a.contributors[p.id]=t
  if(a.h>0)return
  mobs=mobs.filter(b=>b!==a)
  for(const q of heroes()){
   if(!(a.contributors[q.id]>=t-30000)||Math.hypot(q.x-a.x,q.y-a.y)>230)continue
   const e=init(q)
   e.pending=a.index;e.shards+=a.kind==='raro'?1:2
   e.wins=(e.wins||0)+1
   const week=Math.floor(t/604800000)
   if(e.week!==week){e.week=week;e.count=0;e.paid=false}
   e.count++
   const guild=data.guilds.find(g=>g.name===q.guild)
   q.gold+=25+(guild?.hall?.level||0)
   const ally=heroes().some(h=>h.guild&&h.guild!==q.guild&&a.contributors[h.id]>=t-30000&&guild?.hall?.relations.some(rel=>rel.name===h.guild&&rel.side===1)&&data.guilds.find(g=>g.name===h.guild)?.hall?.relations.some(rel=>rel.name===q.guild&&rel.side===1))
   if(ally)q.gold+=5
   if(heroes().some(h=>h!==q&&a.contributors[h.id]>=t-30000&&((e.mentor&&h.level<3)||(h.ecos?.mentor&&q.level<3))))q.gold+=10
   if(a.kind==='chefe')e.boss=true
  }
  if(a.kind==='raro')world.rare=round
  else if(a.kind==='batedor'){
   world.phase=phase='Cerco';spawn(2+round%2,-310,110,1000,'chefe')
  }else world.phase=phase='Libertação'
 }
 function damage(p,a,t,n){
  if(!a.tier||!n||rules.zone(a)||rules.zone(p)||p.room||a.caravan||a.design)return n
  const e=init(p)
  e.combat=t+6000
  if(e.mentor&&p.level>2)n=Math.min(n,14)
  if(e.secondary===1)heal(p,1)
  n+=(e.training>t?1:0)+e.stage*2+(e.secondary===0?2:0)+(e.pack>t?4:0)
  if(a.fire>t)n+=a.source===p.id?3:9
  if(e.ready>t&&a.eco){
   e.ready=0
   switch(e.equipped){
    case 0:a.root=t+5000;break
    case 1:heal(p,8);n+=8;break
    case 2:a.fire=t+6000;a.source=p.id;break
    case 3:for(const q of heroes())if(Math.hypot(q.x-p.x,q.y-p.y)<100)heal(q,12);break
    case 4:for(const q of heroes())if(Math.hypot(q.x-p.x,q.y-p.y)<100)init(q).pack=t+8000;break
    case 5:a.cast=0;n+=20
   }
  }
  return n
 }
 function menu(p,t,key){
  const e=init(p),cards=[]
  let note='Escolha uma ação disponível.'
  const add=(tab,title,desc,buttons=[])=>{
   const options=[]
   for(const [id,label,ok,run] of buttons){
    if(ok&&key===id&&active(p)&&!(e.next>t)){
     e.next=t+300;note=run()||'Concluído.'
    }
    options.push({id,label,ok:!!ok})
   }
   cards.push({tab,title,desc,options})
  }
  const field=!p.room,peace=field&&!rules.zone(p)&&!(e.combat>t)&&!p.auto
  const safe=peace&&!p.queue&&t-Math.max(p.at||0,p.flash||0,p.grimContact||0)>=8000
  const left=Math.ceil((cycle-t%cycle)/1000)
  add('Mundo',phase+' · '+weather[round%3],'Próximo ciclo em '+left+' s · Você em '+Math.round(p.x)+', '+Math.round(p.y)+'. Derrote o batedor nos primeiros 4 min ou reconquiste o posto.')
  for(const a of mobs)add('Mundo',a.name+' · '+a.kind,a.x+', '+a.y+' · '+a.h+'/'+a.max+' PV'+(a.cast?' · Pulso em '+Math.max(0,Math.ceil((a.cast-t)/1000))+' s':''),[
   ['interrupt'+a.kind,'Interromper',a.cast&&near(p,[a.x,a.y])&&!(e.interrupt>t),()=>{a.cast=0;e.interrupt=t+18000}],
   ['tame'+a.kind,'Domesticar',near(p,[a.x,a.y])&&a.h<=a.max/2&&!e.pets.includes(a.index),()=>{e.pets.push(a.index);p.familiar=a.index}]
  ])
  add('Herói','Selo de Absorção',e.pending!=null?'Última essência · '+names[e.pending]:'Participe de uma vitória no evento e absorva antes da próxima.',[
   ['seal','Absorver',field&&e.pending!=null,()=>{if(!e.seals.includes(e.pending))e.seals.push(e.pending);e.equipped=e.pending;delete e.pending}]
  ])
  for(const i of e.seals)add('Herói',skills[i],effects[i]+' no próximo golpe de evento.',[
   ['equip'+i,'Equipar',peace&&e.equipped!==i,()=>{e.equipped=i;e.ready=0}],
   ['fire'+i,'Preparar · 12 s',field&&e.equipped===i&&!(e.cool>t),()=>{e.ready=t+12000;e.cool=t+30000}]
  ])
  add('Herói','Aurora de Éldor · '+e.stage+'/3',e.shards+' fragmentos · +2 de dano por etapa em campo PvE. '+(['Reúna 2 fragmentos e fabrique uma receita','Complete a escavação e reúna 4 fragmentos','Vença o chefe do Cerco e reúna 6 fragmentos','Aurora completa'][e.stage]),[
   ['forge','Forjar',peace&&e.shards>=2*(1+e.stage)&&[p.crafts>0,e.relic,e.boss][e.stage],()=>{e.stage++;e.shards-=2*e.stage;p.aurora=e.stage}]
  ])
  add('Herói','Disciplina secundária','Batedor +2 de dano ou Curandeiro +1 PV por golpe em campo PvE.', ['Batedor','Curandeiro'].map((label,i)=>['spec'+i,label,peace&&e.secondary!==i,()=>{e.secondary=i}]))
  for(let i=0;i<2;i++)add('Herói','Conjunto '+(i+1),e.builds[i]?'Equipamento, elite, disciplina e visual salvos':'Vazio',[
   ['save'+i,'Salvar',safe,()=>{e.builds[i]={worn:[...p.worn],visual:structuredClone(p.visual??{}),secondary:e.secondary??null,equipped:e.equipped??null,dye:p.dye??null,look:p.look??null}}],
   ['load'+i,'Usar',safe&&e.builds[i],()=>{const b=e.builds[i]
    if(b.worn.some((id,j)=>id&&!p.pack.some(o=>o.id===id&&o.slot===j)))return 'Uma peça saiu da mochila.'
    p.worn=[...b.worn];p.visual=structuredClone(b.visual)
    const stats=rules.stats(p);p.hp=Math.min(stats.hp,p.hp);p.mp=Math.min(stats.mp,p.mp)
    Object.assign(e,{secondary:b.secondary,equipped:b.equipped,ready:0});p.dye=b.dye;p.look=b.look}]
  ])
  const site=sites[e.dig]
  add('Trilhas','Arqueologia · '+e.dig+'/3',site?'Escave perto de '+site.join(', '):'Relíquia restaurada · Antes do Farol, três fogueiras guiavam os barcos.',[
   ['dig','Escavar',site&&near(p,site),()=>{if(++e.dig===3){e.relic=true;e.shards+=2}}]
  ])
  const path=[[-260,35],[-310,-65],[-380,-150]]
  const step=path[e.trail]
  add('Trilhas','Ruínas do poente',step?'Procure a laje em '+step.join(', ')+' · escolha a runa '+['solar','lunar','solar'][e.trail]+'. Erros reiniciam a trilha.':'Baú aberto · 3 fragmentos',['Solar','Lunar'].map((l,i)=>['tile'+i,l,step&&near(p,step),()=>{if(e.trail%2!==i){e.trail=0;return 'Armadilha! Volte à entrada.'}if(++e.trail===3)e.shards+=3}]))
  const idx=e.race?.idx||0
  add('Trilhas','Circuito montado','Portão '+(idx+1)+' em '+race[idx].join(', ')+' · recorde '+(world.record?world.record.name+' '+world.record.ms/1000+' s':'—'),[
   ['gate','Marcar passagem',rules.riding(p)&&near(p,race[idx]),()=>{
    if(!idx)e.race={start:t,idx:1}
    else if(++e.race.idx===4){const ms=t-e.race.start;delete e.race;if(!world.record||ms<world.record.ms)world.record={name:p.name,ms};return ms/1000+' segundos'}
   }],
   ['jump','Saltar o rio em 180, 0',peace&&rules.riding(p)&&near(p,[180,0]),()=>{p.x=p.gx=300;p.y=p.gy=0;delete e.race}]
  ])
  society({p,e,t,add,world,data,heroes,peace,field,init,skills,names})
  return {cards,note}
 }
 function markers(p){
  if(p.room||p.match)return
  const e=p.ecos
  return {weather:round%3,site:sites[e?.dig??0],gate:rules.riding(p)?race[e?.race?.idx||0]:null}
 }
 return {tick,hit,damage,menu,markers,visible:()=>mobs}
}
