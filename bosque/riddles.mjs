// Mistérios no servidor. A semente de cada reino decide lugares, ordens, palavras e oferendas.
// Nada daqui vai para o navegador além do que está perto do herói e do que ele já leu.
import './rules.js'
import './realmlife.js'
import './riddles.js'
import {randomInt} from 'node:crypto'
import {archaeology} from './exploration.mjs'
const R=rules.riddles,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),plain=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const pitches=['um ronco de caverna','um sopro grave','uma nota morna','uma voz de menino','um assobio','um grito fino'],syllables=['ma','ru','le','so','ni','va','to','qui','be','lam','dor','fe','gui','zo','pra','nel']
const gifts=[['bag',0,'Nasce no escuro e sonha em ser lâmina.'],['bag',1,'Verde que cala a febre.'],['bag',2,'O que sobra quando a vida escorre.'],['bag',3,'Já foi rocha, já foi rio de fogo. Agora obedece.'],['bag',4,'Veste a parede e a palavra.'],['bag',5,'O rio levou mil anos para fazer carinho nela.'],['bag',6,'O último gole de quem quase não voltou.'],['stock',0,'Nunca fechou os olhos, nem para dormir.'],['stock',1,'Contava os anos em anéis.']]
export function riddles({data,players,messages,earn,save,persist}){
 const S=data.riddles=plain(data.riddles);if(!Number.isInteger(S.seed)||S.seed<1)S.seed=randomInt(1,2147483646)
 S.first=Object.fromEntries(Object.entries(plain(S.first)).filter(([k,q])=>R.list.some(o=>o.key===k)&&q&&typeof q.name==='string').map(([k,q])=>[k,{name:q.name}]));S.count=Object.fromEntries(R.list.map(q=>[q.key,Number.isInteger(S.count?.[q.key])?S.count[q.key]:0]))
 let s=S.seed;const roll=n=>{s=s*48271%2147483647;return s%n},mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=roll(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 // ---- Lugares: regiões do sul diferentes entre si, longe de vilas, montanhas, bocas e bichos parados.
 const doors=[...rules.routes.flatMap(r=>[r.from===0&&[r.x,r.y],r.to===0&&[r.u,r.v]]).filter(Boolean),...rules.realms.flatMap(r=>rules.doors(r)).filter(g=>!g.room).map(g=>[g.x,g.y]),...rules.works.list.flatMap(w=>w.gates||[w]).map(g=>[g.x,g.y])]
 const zones=mix(rules.lands.filter(z=>z.tier<=4&&!z.village));function place(room=60){
  while(zones.length){const z=zones.pop(),[gx,gy]=rules.landSpawns(z)[0];for(let k=0;k<70;k++){const a=roll(628)/100,r=200+roll(240),x=Math.round(z.x+r*Math.cos(a)),y=Math.round(z.y+r*Math.sin(a));if(rules.province(x,y)===z&&Math.hypot(gx-x,gy-y)>room+200&&[[0,0],[room,0],[-room,0],[0,room],[0,-room]].every(([u,v])=>!rules.peakAt(x+u,y+v,30)&&rules.inSouth(x+u,y+v))&&d(z.monument,{x,y})>room+70&&doors.every(q=>Math.hypot(q[0]-x,q[1]-y)>room+110))return {x,y,z}}}
  throw Error('Sem lugar para os mistérios.')
 }
 const things=[],put=(id,art,x,y,o={})=>things.push({id,art,x:Math.round(x),y:Math.round(y),...o})
 const choir=place(130),order=mix([0,1,2,3,4,5]);order.forEach((n,i)=>put('pedra'+i,'pedra',choir.x+112*Math.cos(i*1.047),choir.y+84*Math.sin(i*1.047),{n,q:'pedras'}));put('laje','laje',choir.x,choir.y,{q:'pedras',say:'Gravado na laje: “Primeiro quem dorme mais fundo. Por último quem acorda o céu.”'})
 const word=mix(syllables).slice(0,4);word.forEach((w,i)=>{const at=place();put('lapide'+i,'lapide',at.x,at.y,{q:'palavra',say:'A pedra guarda uma sílaba: “'+w.toUpperCase()+'”. Embaixo, '+['um traço','dois traços','três traços','quatro traços'][i]+'.'})});const well=place();put('poco','poco',well.x,well.y,{q:'palavra',say:'Água parada. Sua voz volta do fundo, como se alguém a estivesse provando.'})
 const dial=place();put('relogio','relogio',dial.x,dial.y,{q:'sombra',say:'Gravado no obelisco: “Quem tem pressa não me lê. Quem tem sol, também não.”'})
 const three=mix(gifts).slice(0,3),altar=place(90);three.forEach((g,i)=>put('tigela'+i,'tigela',altar.x+(i-1)*62,altar.y+(i%2?26:0),{q:'oferta',gift:g,say:'Na borda da tigela: “'+g[2]+'”'}))
 const table=place(110);for(let i=0;i<3;i++)put('vento'+i,'vento',table.x+78*Math.cos(i*2.094),table.y+62*Math.sin(i*2.094),{q:'ventos',say:'Um círculo de pedra treme quando você pisa. Gravado: “Um vento só é brisa.”'})
 // O cervo passa a cada 20 minutos e segue sempre o mesmo caminho neste reino.
 const CYCLE=20*60000,WALK=80000,glade=place(100),shift=roll(CYCLE),trail=[[glade.x,glade.y]];for(let i=0,a=roll(628)/100;i<7;i++){for(let k=0;k<30;k++){const w=a+(k%2?1:-1)*k*.22,x=trail.at(-1)[0]+130*Math.cos(w),y=trail.at(-1)[1]+130*Math.sin(w);if(rules.inSouth(x,y)&&!rules.peakAt(x,y,34)){trail.push([Math.round(x),Math.round(y)]);a=w+(roll(100)-50)/100;break}}}
 function deer(t){const into=((t+shift)%CYCLE+CYCLE)%CYCLE;if(into>=WALK)return null;const k=into/WALK*(trail.length-1),i=Math.min(trail.length-2,Math.floor(k)),f=k-i;return {id:'cervo',art:'cervo',q:'cervo',into,x:Math.round((trail[i][0]+(trail[i+1][0]-trail[i][0])*f)*10)/10,y:Math.round((trail[i][1]+(trail[i+1][1]-trail[i][1])*f)*10)/10}}
 const expeditions=archaeology({seed:S.seed,avoid:things,earn,save})
 // ---- Progresso: fica na memória. Só o resultado vai para o herói.
 const mind=new WeakMap(),state=p=>{let m=mind.get(p);if(!m)mind.set(p,m={song:[],still:0,given:new Set(),deer:0});return m}
 const free=p=>!p.room&&!p.aloft&&!p.match&&!p.down&&!p.out&&!rules.inWar(p),note=(p,text,t)=>{p.riddleNote={text,at:t}}
 function solve(p,key,t){
  if(R.done(p).includes(key))return false
  p.riddles=[...R.done(p),key];p.gold+=R.gold;earn(p,R.xp);const q=R.list.find(q=>q.key===key),fresh=!S.first[key];S.count[key]++;if(fresh)S.first[key]={name:p.name};note(p,'“'+q.title+'” · mistério resolvido. +'+R.gold+' ouro e +'+R.xp+' XP',t)
  messages.push(fresh?'❔ '+p.name+' foi a primeira pessoa a resolver um mistério antigo. Ninguém sabe dizer qual.':'❔ '+p.name+' resolveu um mistério antigo.');save(p);persist();return true
 }
 function touch(p,id,t,x){
  if(typeof id==='string'&&id.startsWith('exp-'))return expeditions.touch(p,id,x)
  const o=things.find(o=>o.id===id);if(!o||!free(p)||d(p,o)>R.range)return 'Não há nada aqui.'
  const m=state(p),done=R.done(p).includes(o.q)
  if(o.art==='pedra'){
   p.riddleTone={n:o.n,at:t};const says='A pedra responde com '+pitches[o.n]+'.';if(done)return says
   if(o.n===m.song.length){m.song.push(o.n);if(m.song.length===6){m.song=[];solve(p,'pedras',t);return 'As seis pedras cantam juntas.'}}else m.song=o.n===0?[0]:[]
   return says+(m.song.length?'':' O coro se cala.')
  }
  if(o.art==='tigela'){
   if(x==null)return o.say
   const g=gifts.findIndex(g=>g[0]+g[1]===x);if(g<0)return 'A tigela não aceita isso.'
   const [where,i]=gifts[g];if(done)return 'As tigelas já estão cheias.'
   if(m.given.has(o.id))return 'Esta tigela já aceitou a sua oferenda.'
   if(!(p[where]?.[i]>0))return 'Você não tem isso.'
   p[where][i]--;save(p);if(o.gift!==gifts[g])return 'A oferenda vira pó. Não era isso.'
   m.given.add(o.id);if(m.given.size===3){m.given=new Set();solve(p,'oferta',t);return 'As três tigelas se acendem.'}return 'A tigela se acende.'
  }
  return o.say
 }
 // Palavra dita no canal local, perto do poço.
 function heard(p,text,t){if(!free(p)||R.done(p).includes('palavra')||d(p,well)>90)return;const said=fold(text).replace(/[^a-z]/g,'');if(said===word.join(''))solve(p,'palavra',t);else if(said.length>2&&word.some(w=>said.includes(w)))note(p,'A água treme, mas não basta.',t)}
 let last=0;const plates=things.filter(o=>o.art==='vento');let wind=0,windTeam=""
 function tick(t){
  if(t-last<200)return
  const step=last?Math.min(1000,t-last):0;last=t;const all=[...players.values()],people=all.filter(free);for(const p of all){const m=mind.get(p);if(m&&(!free(p)||d(p,dial)>R.range)){m.still=0;delete m.x;delete m.y}if(m&&!free(p))m.deer=0}if(!people.length){wind=0;windTeam="";return}
  // Sombra: à noite, parado, a pé.
  const dark=Math.sin(t/90000)<-.12
  for(const p of people)if(d(p,dial)<=R.range&&!R.done(p).includes('sombra')){const m=state(p),calm=dark&&Math.hypot(p.x-(m.x??1e9),p.y-(m.y??1e9))<1&&t-(p.at||0)>20000&&!rules.riding(p);m.x=p.x;m.y=p.y;m.still=calm?m.still+step:0;if(m.still>=20000){m.still=0;solve(p,'sombra',t)}else if(calm&&m.still>=9000&&m.still-step<9000)note(p,'A sombra do obelisco se mexe sozinha.',t)}
  // Ventos: três heróis diferentes, um em cada círculo, por cinco segundos.
  const on=plates.map(o=>people.filter(p=>d(p,o)<=24).sort((a,b)=>a.id.localeCompare(b.id))),full=on.every(l=>l.length)&&new Set(on.map(l=>l[0].id)).size===3,team=full?JSON.stringify(on.map(l=>l.map(p=>p.id))):"";wind=full&&team===windTeam?wind+step:0;windTeam=team;if(wind>=5000){wind=0;for(const l of on)for(const p of l)solve(p,'ventos',t)}
  // Cervo: acompanhar do começo ao fim, sem correr montado e sem golpear.
  const a=deer(t);for(const p of people){const m=mind.get(p);if(!a){if(m)m.deer=0;continue}if(R.done(p).includes('cervo'))continue
   const n=d(p,a);if(n>520){if(m)m.deer=0;continue}const s=state(p)
   if(n>170||t-(p.at||0)<3000||rules.riding(p)){if(s.deer>4000)note(p,'O cervo se desfaz em névoa.',t);s.deer=0}else if(s.deer||a.into<14000)s.deer+=step
   if(a.into>WALK-1500&&s.deer>WALK*.72){s.deer=0;solve(p,'cervo',t)}}
 }
 // Só o que está perto, sem dizer a que mistério pertence.
 function view(p,t){if(!free(p))return [];const a=deer(t),m=mind.get(p);return [...things.filter(o=>d(p,o)<=R.sight).map(o=>({id:o.id,art:o.art,x:o.x,y:o.y,...(o.art==='tigela'&&(m?.given.has(o.id)||R.done(p).includes('oferta'))||o.art==='pedra'&&m?.song.includes(o.n)?{lit:true}:{})})),...(a&&d(p,a)<=R.sight?[{id:a.id,art:a.art,x:a.x,y:a.y}]:[]),...expeditions.view(p)]}
 // Livro: nomes só do que já resolveu. Por semana, um rumor com uma região.
 const spots={pedras:choir,palavra:well,sombra:dial,oferta:altar,ventos:table,cervo:glade}
 function book(p,t){const mine=R.done(p),i=Math.floor(t/604800000)%R.list.length,open=R.list[(i+R.list.length)%R.list.length];return {list:R.list.map(q=>({title:mine.includes(q.key)?q.title:null,n:S.count[q.key],first:S.first[q.key]?.name||null})),rumor:spots[open.key].z.name,expeditions:expeditions.book(p)}}
 const checked=new WeakSet()
 return {touch,heard,tick,view,book,prepare(p){if(checked.has(p))return;checked.add(p);expeditions.prepare(p);if(p.riddles!==undefined)p.riddles=R.done(p)},secret:{things,word,well,three,dial,table,trail,deer,choir,WALK,expeditions:expeditions.sites}}
}
export const isRiddle=op=>op==='riddle'
