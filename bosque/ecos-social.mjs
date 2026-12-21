const factions=['Coroa de Althar','Pacto de Sylvar','Domínio de Varkhan']
const crafts=['Alquimia','Encantamento','Joalheria','Engenharia','Culinária','Ferraria','Inscrição','Curtume']
const week=604800000
export function society({p,e,t,add,world,data,heroes,peace,field,init,names}){
 const nearby=heroes().filter(q=>q!==p&&Math.hypot(q.x-p.x,q.y-p.y)<110)
 add('Herói','Ateliê','Pinte o manto ou escolha o brilho da arma sem alterar atributos.',[
  ...['Rubi','Ametista','Jade','Safira','Ouro','Rosa'].map((l,i)=>['dye'+i,l,peace,()=>{p.dye=i}]),
  ...['Original','Gelo','Fogo'].map((l,i)=>['skin'+i,l,peace&&(!i||e.seals.length>=i),()=>{p.look=i}])
 ])
 e.wardrobe??=[]
 for(const o of p.pack){
  if(!e.wardrobe.some(b=>b.slot===o.slot&&b.rank===o.rank&&b.set===o.set&&b.kind===o.kind)){
   e.wardrobe.push({slot:o.slot,rank:o.rank,set:o.set,kind:o.kind})
  }
 }
 for(const [slot,id] of p.worn.entries())if(id){
  const buttons=[['clear'+slot,'Restaurar',peace,()=>{if(p.visual)delete p.visual[slot]}]]
  e.wardrobe.forEach((o,i)=>{
   if(o.slot===slot)buttons.push(['style'+i,rules.rarity[o.rank]+' '+rules.sets[o.set]+(!slot?' '+rules.skills[o.kind]:''),peace,()=>{p.visual??={};p.visual[slot]={...o}}])
  })
  add('Herói',rules.slots[slot],'Aparências descobertas · somente visual',buttons)
 }
 add('Companhia','Mentoria',e.mentor?'Dano base limitado a 14 · vença eventos com um aprendiz':'A partir do nível 3, acompanhe um herói de nível 1 ou 2.',[
  ['mentor',e.mentor?'Encerrar':'Ensinar',peace&&p.level>=3,()=>{e.mentor=!e.mentor}]
 ])
 for(const i of e.pets)add('Companhia',names[i],p.familiar===i?'Acompanhando':'Domado',[
  ['pet'+i,'Chamar',peace,()=>{p.familiar=i}]
 ])
 const duel=e.duel
 add('Companhia','Arena de mascotes',duel?'Você '+duel.hp+' · Rival '+duel.enemy+' · Intenção rival: '+['golpe','guarda','finta'][duel.move]:'Dome uma fera com até metade da vida. Golpe vence finta, finta vence guarda, guarda vence golpe. Vitórias '+(e.duels||0),[
  ['duel','Desafiar',peace&&e.pets.length&&!duel,()=>{e.duel={hp:3,enemy:3,move:0}}],
  ...['Golpe','Guarda','Finta'].map((l,i)=>['move'+i,l,peace&&duel,()=>{
   if((i+2)%3===duel.move)duel.enemy--
   else if(i!==duel.move)duel.hp--
   duel.move=Math.floor(Math.random()*3)
   if(!duel.hp||!duel.enemy){delete e.duel;if(!duel.enemy)e.duels=(e.duels||0)+1;return duel.hp?'Vitória!':'Derrota'}
  }])
 ])
 const home=p.house&&p.room===5&&!p.visiting
 add('Oficina','Quintal da residência',!home?'Entre na sua casa.':e.crop?'Colheita em '+Math.max(0,Math.ceil((e.crop-t)/1000))+' s':'Plante por 5 ouro ou crie galinhas por 50.',[
  ['plant','Plantar',home&&!e.crop&&p.gold>=5,()=>{p.gold-=5;e.crop=t+120000}],
  ['hen','Criar galinhas',home&&!e.hen&&p.gold>=50,()=>{p.gold-=50;e.hen=true}],
  ['crop','Colher',home&&e.crop&&e.crop<=t,()=>{delete e.crop;p.bag[1]+=e.hen?3:2}]
 ])
 add('Oficina','Especialização · '+(crafts[e.job]||'livre'),'Troca por 20 ouro. Converta um fragmento em um produto para a bolsa.',[
  ...crafts.map((l,i)=>['trade'+i,l,peace&&e.job!==i&&(e.job==null||p.gold>=20),()=>{if(e.job!=null)p.gold-=20;e.job=i}]),
  ['make','Produzir '+(rules.items[[6,7,8,9,0,1,10,2][e.job]]||''),e.job!=null&&e.shards>0&&(peace||home),()=>{e.shards--;p.bag[[6,7,8,9,0,1,10,2][e.job]]++}]
 ])
 const g=data.guilds.find(a=>a.name===p.guild&&a.members.includes(p.id))
 if(g){
  const f=g.hall??={bank:0,level:0,relations:[]}
  const leader=g.members[0]===p.id
  add('Companhia','Sede · '+g.name,'Cofre '+f.bank+' ouro · nível '+f.level+' · +'+f.level+' ouro por vitória de evento. Meta semanal 5 vitórias.',[
   ['give','Depositar 25',peace&&p.gold>=25,()=>{p.gold-=25;f.bank+=25}],
   ['take','Sacar 25',leader&&peace&&f.bank>=25,()=>{p.gold+=25;f.bank-=25}],
   ['build','Ampliar · 100',leader&&peace&&f.bank>=100&&f.level<5,()=>{f.bank-=100;f.level++}],
   ['mission','Entregar · 50 para a sede',peace&&e.week===Math.floor(t/week)&&e.count>=5&&!e.paid,()=>{e.paid=true;f.bank+=50;f.trophies=(f.trophies||0)+1}]
  ])
  if(f.level){
   add('Companhia','Salão de troféus · '+(f.trophies||0)+' insígnias','Estandarte '+(['de Rubi','de Jade','de Ouro'][f.flag??0])+' · Melhorias da sede exigem níveis 1 a 5.',[
    ['banner','Mudar bandeira',leader&&peace,()=>{f.flag=((f.flag??0)+1)%3}],
    ['smith','Ferreiro · 2 minérios',peace&&p.bag[0]>=2,()=>{p.bag[0]-=2;p.bag[3]++}],
    ['training','Treinar · 10 ouro',peace&&f.level>=2&&p.gold>=10&&!(e.training>t),()=>{p.gold-=10;e.training=t+300000}],
    ['stable','Estábulo · iniciar circuito',peace&&f.level>=3&&rules.riding(p)&&Math.hypot(p.x,p.y)<40,()=>{e.race={start:t,idx:1}}],
    ['portal','Portal para o Cedro',peace&&f.level>=4&&!(p.root>t)&&!e.race&&!(e.portal>t),()=>{p.x=p.y=p.gx=p.gy=0;e.portal=t+300000}],
    ['gift','Partilhar 1 fragmento',peace&&f.level>=5&&e.shards>0,()=>{e.shards--;f.stock=(f.stock||0)+1}],
    ['claim','Retirar · '+(f.stock||0),peace&&f.level>=5&&f.stock>0,()=>{e.shards++;f.stock--}]
   ])
  }
  if(leader)for(const other of data.guilds.filter(a=>a!==g)){
   const reciprocal=other.hall?.relations.find(a=>a.name===g.name)
   const stance=f.relations.find(a=>a.name===other.name)
   add('Companhia',other.name,stance?.side===1&&reciprocal?.side===1?'Aliança firmada':stance?.side===1?'Convite enviado':stance?.side===2?'Rival':'Neutra',['Aliar','Rivalizar','Neutralidade'].map((l,i)=>['rel'+i+other.name,l,peace,()=>{
    f.relations=f.relations.filter(a=>a.name!==other.name)
    if(i<2)f.relations.push({name:other.name,side:i+1})
   }]))
  }
 }else add('Companhia','Fortaleza','Entre em uma guilda para acessar a sede.')
 const season=Math.floor(t/week)
 if(world.season!==season){
  world.previous=world.war?.scores;world.season=season
  world.war={scores:[0,0,0],supply:[0,0,0],points:['Acampamento','Torre','Castelo'].map(name=>({name,h:12}))}
  world.board=[]
 }
 const w=world.war
 const side=e.season===season?e.side:null
 add('Reinos','Campanha semanal · '+w.scores.join(' / '),'Escolha uma bandeira até a próxima semana. Vitória anterior rende 3 fragmentos.',[
  ['prize','Resgatar',peace&&e.season===season-1&&world.previous?.[e.side]>0&&world.previous[e.side]===Math.max(...world.previous),()=>{e.shards+=3;e.season=null}],
  ...factions.map((l,i)=>['flag'+i,l,side==null&&peace,()=>{e.season=season;e.side=i}])
 ])
 if(side!=null){
  const ready=(peace||rules.inWar(p))&&!(e.warTime>t) && !(p.root>t)
  add('Reinos',factions[side],'Comandante '+(w.commanders?.[side]||'—')+' · '+w.supply[side]+' suprimentos · uma ordem a cada 30 s. Entregue um fragmento por comboio.',[
   ['supply','Enviar caravana',ready&&e.shards>0,()=>{e.shards--;w.supply[side]+=4+(w.points[0].owner===side?2:0);e.warTime=t+30000}]
  ])
  w.points.forEach((a,i)=>add('Reinos',a.name+' · '+(factions[a.owner]||'Neutro'),'Portão '+a.h+'/12 · captura vale '+(i+1)+' pontos',[
   ...['Aríete','Catapulta'].map((l,j)=>['siege'+i+j,l+' · '+(j?3:1),ready&&a.owner!==side&&w.supply[side]>=(j?3:1),()=>{
    const [x,y]=rules.camps[side], [tx,ty]=rules.keeps[i]
    const max=j?230:165
    w.armies??=[]
    if(w.armies.length>=36)return 'As estradas estão ocupadas.'
    w.armies.push({siege:true,label:j?'Catapulta':'Aríete',id:'march-'+p.id+'-'+t,leader:p.name,side,index:i,engine:j,
     x,y,fromX:x,fromY:y,start:t,duration:Math.ceil(Math.hypot(x-tx,y-ty)*32),
     h:max,max,tier:2,power:(j?7:2)+(w.points[1].owner===side?1:0)})
    e.warTime=t+30000;w.supply[side]-=j?3:1
    return 'Coluna em marcha para '+a.name
   }]),
   ['repair'+i,'Reparar · 1',ready&&a.owner===side&&a.h<12&&w.supply[side]>0,()=>{w.supply[side]--;a.h=Math.min(12,a.h+3);e.warTime=t+30000}]
  ]))
 }
 const run=e.run
 const level=e.key||1
 add('Abismo','Chave +'+level,'Combate por turnos · '+world.board.map(a=>a.name+' +'+a.level).join(' · '),[
  ['start','Entrar · 1 fragmento',peace&&!run&&e.shards>0,()=>{e.shards--;e.run={life:40,h:24+level*4,turn:0,start:t}}],
  ['quit','Abandonar',!!run,()=>{delete e.run}]
 ])
 if(run){
  const pulse=run.turn%3===2
  add('Abismo',level===10?'O Oculto':'Guardião da Chave','Você '+run.life+' · Inimigo '+run.h+' · '+(pulse?'Explosão':'Ataque')+' · Poça a partir de +3. Fúria em +4.',['Atacar','Defender','Saltar'].map((l,i)=>['abyss'+i,l,peace,()=>{
   run.turn++
   run.h-=i===0?10+e.stage:i===1?3:6
   if(run.h<=0){
    delete e.run;e.key=Math.min(10,level+1);p.gold+=10*level
    world.board.push({name:p.name,level,time:t-run.start})
    world.board.sort((a,b)=>b.level-a.level||a.time-b.time);world.board.length=Math.min(10,world.board.length)
    p.abyssTitle=level;return 'Chave vencida!'
   }
   run.life-=(i===1?0:pulse&&level>=2?18:4)+(level>=3&&i!==2&&!pulse?2:0)+(level>=4&&run.h<20?1:0)
   if(level>=5&&pulse)run.h+=2
   if(run.life<=0){delete e.run;return 'A Chave se rompeu.'}
  }]))
 }
 if(world.raid?.end<=t)delete world.raid
 const raid=world.raid
 const team=raid?.ids||[]
 const local=[p,...nearby].filter(q=>q.hp>0&&!q.down&&!q.out&&!q.match&&!q.room&&Math.hypot(q.x,q.y)<50)
 const member=team.includes(p.id)
 const full=team.length===10&&local.filter(q=>team.includes(q.id)).length===10
 add('Abismo','Incursão · Coração de Pedra',team.length+'/10 na Vila do Cedro · '+(raid?.h??600)+' PV · '+(raid?.h<=300?'Dividam-se entre os dois selos':'Ataquem juntos')+' · limite 5 min',[
  ['raid','Reunir',peace&&local.includes(p)&&!member&&team.length<10,()=>{world.raid??={ids:[],end:t+300000,h:600};world.raid.ids.push(p.id)}],
  ['leave','Sair',member,()=>{raid.ids=team.filter(id=>id!==p.id)}],
  ...['Sol','Lua'].map((l,i)=>['strike'+i,l,peace&&full&&member&&!(e.raidTime>t),()=>{
   e.raidTime=t+3000
   if(raid.h<=300&&team.indexOf(p.id)%2!==i)return 'Use o outro selo.'
   if(raid.h<=300&&raid.last===i)return 'Aguarde o selo oposto.'
   raid.last=i;raid.h-=10
   if(!raid.h){for(const q of local)if(team.includes(q.id)){init(q).shards+=5;q.gold+=100;q.stoneHeart=true}delete world.raid;return 'Coração derrotado!'}
  }])
 ])
}
