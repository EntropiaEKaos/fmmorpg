// Expedições arqueológicas: vestígios reais no chão, progresso e recompensas por herói.
// A semente do reino determina os sítios; o navegador recebe apenas rumores,
// objetos descobertos/próximos e inscrições já lidas, nunca a solução do servidor.
const range=46,sight=460,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
const directions=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?'leste':'oeste':dy>0?'sul':'norte'
const cfg=[
 {id:'amber',title:'Ruínas dos Três Ecos',tier:2,level:8,kind:'order',gold:180,xp:520,
  glyphs:['Raiz','Rio','Estrela'],offsets:[[-100,-40],[82,-68],[-45,120]],cache:[116,75]},
 {id:'atlas',title:'Sepulcro do Cartógrafo',tier:3,level:15,kind:'word',gold:300,xp:880,
  glyphs:['Primeiro fragmento','Segundo fragmento','Terceiro fragmento'],offsets:[[-150,-24],[84,-124],[116,116]],cache:[-72,120]},
 {id:'crown',title:'Trilha da Coroa Perdida',tier:4,level:25,kind:'trail',gold:440,xp:1300,
  glyphs:['Marco partido','Selo do viajante','Cristal da coroa'],offsets:[[-110,-24],[-20,-146],[134,22]],cache:[55,138]}
]
const words=[['LU','MI','NA'],['CA','DE','RA'],['VE','LA','RI'],['A','RA','NA']]
export function archaeology({seed,avoid=[],earn,save}){
 let n=(seed%2147483646)||1
 const roll=m=>(n=n*48271%2147483647)%m,mix=list=>{list=[...list];for(let i=list.length-1;i>0;i--){let j=roll(i+1);[list[i],list[j]]=[list[j],list[i]]}return list}
 // Acessibilidade: cada objeto está na mesma região, em terreno firme, fora
 // das portas, monumentos, outros enigmas e do alcance inicial dos colossos.
 const doors=[...rules.routes.flatMap(r=>[r.from===0&&[r.x,r.y],r.to===0&&[r.u,r.v]]).filter(Boolean),...rules.realms.flatMap(r=>rules.doors(r)).filter(g=>!g.room).map(g=>[g.x,g.y]),...rules.works.list.flatMap(w=>w.gates||[w]).map(g=>[g.x,g.y])].map(([x,y])=>({x,y}))
 const reserved=[...avoid,...doors]
 function site(c){
  const zones=mix(rules.lands.filter(z=>z.tier===c.tier&&!z.village))
  for(const z of zones){
   const spawns=rules.landSpawns(z).map(([x,y])=>({x,y}))
   // Busca determinística de centros, sem depender da ordem dos outros sistemas.
   const angles=mix(Array.from({length:36},(_,i)=>i*Math.PI/18))
   for(const radius of [60,110,160,210,260,310,360,400])for(const a of angles){
    const x=Math.round(z.x+radius*Math.cos(a)),y=Math.round(z.y+radius*Math.sin(a))
    const off=[[0,0],...c.offsets,c.cache],spots=off.map(([u,v])=>({x:x+u,y:y+v}))
    if(!spots.every(p=>[[0,0],[26,0],[-26,0],[0,26],[0,-26]].every(([u,v])=>rules.province(p.x+u,p.y+v)===z&&!rules.peakAt(p.x+u,p.y+v,30))&&
      dist(p,z.monument)>78&&(!spawns[0]||dist(p,spawns[0])>210)&&reserved.every(q=>dist(p,q)>95)))continue
    reserved.push(...spots)
    const [entrance,...rest]=spots,cache=rest.pop(),stones=rest.map((p,i)=>({...p,i,id:'exp-'+c.id+'-'+i,art:c.kind==='word'?'expTablet':c.kind==='trail'?'expTrail':'expPillar',label:c.glyphs[i]}))
    const order=mix([0,1,2]),syllables=words[roll(words.length)],options=mix([syllables.join(''),[syllables[1],syllables[0],syllables[2]].join(''),[syllables[0],syllables[2],syllables[1]].join('')])
    return {...c,z,order,syllables,options,entrance:{...entrance,id:'exp-'+c.id+'-entry',art:'expArch',label:c.title},stones,cache:{...cache,id:'exp-'+c.id+'-cache',art:'expCache',label:'Relicário oculto'}}
   }
  }
  // Um novo mapa não deve derrubar o servidor se mudar o terreno.
  return null
 }
 const sites=cfg.map(site).filter(Boolean)
 const checked=new WeakSet()
 function prepare(p){
  if(checked.has(p))return
  checked.add(p)
  const s=plain(p.exploration),out={}
  for(const c of sites){const v=plain(s[c.id]);if(v.started!==true)continue
   const seen=(Array.isArray(v.seen)?v.seen:[]).filter((i,j,a)=>Number.isInteger(i)&&i>=0&&i<3&&a.indexOf(i)===j)
   const step=Number.isInteger(v.step)?Math.max(0,Math.min(3,v.step)):0
   const solved=v.claimed===true||((c.kind==='word'?seen.length===3:step===3)&&v.solved===true)
   out[c.id]={started:true,step,seen,solved,claimed:solved&&v.claimed===true}
  }
  if(Object.keys(out).length||p.exploration!==undefined)p.exploration=out
 }
 function progress(p,c){return plain(p.exploration?.[c.id])}
 const free=p=>!p.room&&!p.aloft&&!p.match&&!p.down&&!p.out&&!rules.inWar(p)
 const known=(c,s)=>c.kind==='word'?s.seen?.length||0:s.step||0
 const trailHint=c=>s=>{const i=s.step||0;if(i>=3)return 'Procure o relicário revelado.';const prev=i?c.stones[i-1]:c.entrance,spot=c.stones[i];return 'A próxima marca está ao '+directions(spot.x-prev.x,spot.y-prev.y)+' do '+(i?'último vestígio.':'arco.')}
 function inscription(c,s){
  if(s.claimed)return 'Relicário recuperado. A expedição está registrada no seu diário.'
  if(s.solved)return 'Um relicário oculto emerge entre as pedras. Encontre-o e recolha a descoberta!'
  if(c.kind==='order')return 'Inscrição: “Toque os ecos nesta ordem: '+c.order.map(i=>c.glyphs[i]).join(' → ')+'”.'
  if(c.kind==='word')return (s.seen?.length===3?'Recomponha a palavra na ordem dos três fragmentos e escolha a resposta correta.':'Leia os três fragmentos espalhados perto do arco e volte com a palavra.')
  return trailHint(c)(s)
 }
 function noteSave(p,msg){save(p);return msg}
 function touch(p,id,item){
  const c=sites.find(s=>id===s.entrance.id||id===s.cache.id||s.stones.some(o=>o.id===id))
  if(!c)return 'Vestígio desconhecido.'
  const o=id===c.entrance.id?c.entrance:id===c.cache.id?c.cache:c.stones.find(o=>o.id===id)
  if(!free(p)||rules.riding(p)||dist(p,o)>range)return 'Aproxime-se a pé do vestígio, fora da guerra e de instâncias.'
  if(p.level<c.level)return 'Expedição disponível a partir do nível '+c.level+'.'
  prepare(p)
  let s=progress(p,c)
  if(o===c.entrance){
   if(!s.started){s={started:true,step:0,seen:[],solved:false,claimed:false};(p.exploration??={})[c.id]=s;return noteSave(p,c.title+' descoberta. '+inscription(c,s))}
   if(c.kind==='word'&&!s.solved&&s.seen.length===3&&typeof item==='string'){
    if(!c.options.includes(item)||item!==c.syllables.join(''))return 'A passagem não reconhece esta palavra. Leia os fragmentos no diário e tente outra vez.'
    s.solved=true;return noteSave(p,'Palavra aceita! '+inscription(c,s))
   }
   return inscription(c,s)
  }
  if(!s.started)return 'Procure o arco da expedição e leia a inscrição primeiro.'
  if(o===c.cache){
   if(!s.solved)return 'O relicário ainda está selado.'
   if(s.claimed)return 'Relicário já recuperado neste herói.'
   s.claimed=true;p.gold+=c.gold;earn(p,c.xp)
   return noteSave(p,'Relicário recuperado! +'+c.gold+' ouro · +'+c.xp+' XP · '+c.title+'. Veja suas conquistas em Reino → Enigmas.')
  }
  if(s.solved)return inscription(c,s)
  if(c.kind==='word'){
   if(!s.seen.includes(o.i)){s.seen.push(o.i);return noteSave(p,o.label+': “'+c.syllables[o.i]+'”. '+s.seen.length+'/3 fragmentos.')}
   return o.label+': “'+c.syllables[o.i]+'”. '+s.seen.length+'/3 fragmentos.'
  }
  const order=c.kind==='trail'?[0,1,2]:c.order
  if(order.slice(0,s.step).includes(o.i))return 'Este vestígio já foi registrado. '+(c.kind==='trail'?trailHint(c)(s):s.step+'/3 ecos.')
  if(o.i!==order[s.step]){
   if(c.kind==='trail')return 'Essa marca ainda não foi localizada. Siga a pista anterior.'
   s.step=0;return noteSave(p,'A ordem falhou: os ecos se apagam. Volte à inscrição ou tente novamente.')
  }
  s.step++
  if(s.step===3){s.solved=true;return noteSave(p,'3/3 vestígios. '+inscription(c,s))}
  return noteSave(p,(c.kind==='trail'?'Vestígio localizado. ':'Eco aceso. ')+s.step+'/3. '+(c.kind==='trail'?trailHint(c)(s):'Siga a inscrição.'))
 }
 function view(p){
  if(!free(p))return []
  const list=[]
  for(const c of sites){
   const s=progress(p,c),lit=o=>c.kind==='word'?s.seen?.includes(o.i):(c.kind==='trail'?[0,1,2]:c.order).slice(0,s.step||0).includes(o.i)
   const stones=c.kind==='trail'?s.started?c.stones.filter(o=>o.i<=(s.step||0)):[]:c.stones
   const objects=[c.entrance,...stones,...(s.solved?[c.cache]:[])]
   for(const o of objects)if(dist(p,o)<=sight)list.push({id:o.id,x:o.x,y:o.y,art:o.art,label:o.label,...(o===c.cache?{lit:!s.claimed,claimed:!!s.claimed}:o===c.entrance?{lit:!!s.started}:{lit:!!lit(o)})})
  }
  return list
 }
 function book(p){
  return sites.map(c=>{
   const s=progress(p,c),started=!!s.started
   return {id:c.id,title:c.title,level:c.level,region:c.z.name,rumor:'Ao '+directions(c.entrance.x-c.z.x,c.entrance.y-c.z.y)+' do centro de '+c.z.name+'.',gold:c.gold,xp:c.xp,started,solved:!!s.solved,claimed:!!s.claimed,step:known(c,s),
    ...(started?{clue:inscription(c,s)}:{}),
    ...(c.kind==='word'&&started?{fragments:[0,1,2].map(i=>s.seen?.includes(i)?c.syllables[i]:null),...(s.seen?.length===3&&!s.solved?{options:c.options}: {})}:{})}
  })
 }
 return {prepare,touch,view,book,sites}
}
