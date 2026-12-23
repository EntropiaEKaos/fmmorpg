// Golpes de chefe (captura da essência) e Caminhar Junto (nível ajustado). Regras compartilhadas entre servidor e navegador.
// Carregue depois de evolution.js e dos reinos. Efeitos em captures.mjs e together.mjs, tela em captures-ui.js.
// Nada daqui vale contra outros heróis nem em área PvP.
{
// alvo: 'eu' (em volta do herói), 'alvo' (em volta do alvo) ou nada (efeito no herói e no grupo).
const list=[
 {key:'pisada',name:'Pisada de Titã',icon:'⛰',color:'#d8b888',at:'eu',radius:125,power:190,element:0,rootMs:1200,text:'190% do ataque em volta de você e prende por 1,2 s.'},
 {key:'sopro',name:'Sopro de Dragão',icon:'♨',color:'#ff8a3a',at:'alvo',radius:90,power:270,element:1,text:'270% do ataque em fogo em volta do alvo.'},
 {key:'mare',name:'Abraço da Maré',icon:'≈',color:'#6ad0ff',at:'alvo',radius:115,power:200,element:2,rootMs:1500,text:'200% do ataque em gelo em volta do alvo e prende por 1,5 s.'},
 {key:'ferroada',name:'Ferroada da Rainha',icon:'✶',color:'#d0e04a',at:'alvo',radius:48,power:360,element:4,text:'360% do ataque em uma área pequena no alvo.'},
 {key:'fenix',name:'Asa de Fênix',icon:'❂',color:'#ffc04a',at:'eu',radius:105,power:130,element:1,heal:25,text:'130% do ataque em volta de você e recupera 25% da sua vida.'},
 {key:'seiva',name:'Seiva Antiga',icon:'❧',color:'#9ae06a',group:true,radius:170,heal:20,text:'Você e o grupo por perto recuperam 20% da vida.'},
 {key:'dreno',name:'Olhar do Lich',icon:'◉',color:'#c08aff',at:'alvo',radius:70,power:210,element:4,mana:25,text:'210% do ataque em volta do alvo e recupera 25% da mana.'},
 {key:'carapaca',name:'Carapaça',icon:'◈',color:'#9ad8c8',ms:6000,guard:35,text:'−35% de dano de monstros por 6 s.'},
 {key:'brado',name:'Brado do Senhor',icon:'⚑',color:'#ff7a7a',group:true,radius:170,ms:7000,boost:15,text:'Você e o grupo por perto causam +15% de dano em monstros por 7 s.'},
 {key:'prisma',name:'Coração de Cristal',icon:'✧',color:'#f0b8ff',charges:3,ms:10000,boost:60,text:'Seus próximos 3 golpes em monstros causam +60%. Dura até 10 s.'}
]
// Corpo do colosso do sul → golpe. Chefe de reino → golpe. As quatro raids finais ficam com os poderes de reino.
const bodies={lich:'dreno',titan:'pisada',leviathan:'mare',toad:'seiva',brood:'ferroada',phoenix:'fenix',treant:'seiva',mammoth:'pisada',crab:'carapaca',kraken:'mare',turtle:'carapaca',scorpion:'ferroada',worm:'pisada',dragon:'sopro',hydra:'sopro',watcher:'dreno',warlord:'brado'}
const giants={
 tambu:'pisada',ignar:'carapaca',atlan:'prisma',onda:'mare',cobre:'brado',contramestre:'brado',carpideira:'mare',vazio:'dreno',
 anciao:'seiva',general:'brado',carpa:'mare',reioni:'pisada',sombra:'ferroada',leao:'pisada',yin:'dreno',yang:'fenix',raposa:'fenix',
 montanha:'pisada',prisma:'prisma',vulkar:'sopro',bocarra:'seiva',arauto:'dreno',rex:'pisada',coracao:'prisma',rainha:'ferroada',
 velhono:'seiva',ferrao:'ferroada',morana:'mare',serpentario:'sopro',cobrador:'dreno',cerbero:'sopro',ceifador:'dreno',minos:'brado',
 micelia:'seiva',leviata:'mare',teceloa:'ferroada',quitina:'ferroada',drusa:'prisma',martelo:'pisada',minhocamae:'pisada',tita:'pisada',barao:'brado',breu:'carapaca',
 furacao:'prisma',roca:'fenix',almirante:'brado',vigia_sol:'sopro'
}
const C=rules.captures={list,bodies,giants,cooldown:40000,window:45000,cost:4,top:3,
 get:key=>list.find(q=>q.key===key),
 // De quem é o corpo: uma chave por chefe e o golpe que ele ensina.
 of(m){
  if(!m)return null
  if(m.hourly)return null
  if(m.atlas!=null&&m.colossus){const c=rules.colossi[rules.provinces[m.atlas]?.colossus];return c?{boss:'sul:'+c.key,name:c.name,key:bodies[c.body]}:null}
  return m.sea&&Object.hasOwn(giants,m.sea)?{boss:m.sea,name:m.label,key:giants[m.sea]}:null
 },
 bosses:key=>[...rules.colossi.filter(c=>bodies[c.body]===key).map(c=>({boss:'sul:'+c.key,name:c.name})),...Object.keys(giants).filter(k=>giants[k]===key).map(k=>({boss:k,name:rules.realms.find(r=>r.giants[k])?.giants[k][0]||k}))],
 // Capturar o mesmo golpe de chefes diferentes aumenta o grau, até 3.
 taken:p=>Array.isArray(p.essences)?p.essences:[],
 rank:(p,key)=>Math.min(C.top,C.bosses(key).filter(b=>C.taken(p).includes(b.boss)).length),
 force:(p,key)=>1+.15*Math.max(0,C.rank(p,key)-1),
 equipped(p){const q=C.get(p.strike);return q&&C.rank(p,q.key)?q:null}
}
// ---- Caminhar Junto.
const W=rules.together={gap:8,reach:900,bonus:25,most:4,
 // O companheiro de grupo mais fraco por perto, se a diferença for grande.
 mate(p,others){
  if(!p.walk||!p.squad||p.down||p.out||rules.evolution.pvp(p))return null
  let low=null;for(const a of others)if(a!==p&&a.squad===p.squad&&!a.down&&!a.out&&rules.sameSpace(p,a)&&Math.hypot(a.x-p.x,a.y-p.y)<=W.reach&&a.level<=p.level-W.gap&&(!low||a.level<low.level))low=a
  return low
 },
 // Força parecida com a de quem acompanha, um pouco acima.
 scale(p,a){const m=rules.stats(p),o=rules.stats(a);return {level:a.level,out:Math.max(.15,Math.min(1,o.atk*1.25/m.atk)),in:Math.max(1,Math.min(5,m.hp/(o.hp*1.2))),xp:Math.max(1,Math.min(W.most,p.level/Math.max(1,a.level)))}}
}
}
