const guide = Object.freeze({name:'Maia, batedora de Éldor',x:-37,y:35,range:54})
const title = 'Sinais na trilha'
const reward = Object.freeze({gold:75,xp:70})
const goals = [
 {id:'hunt',label:'Derrote limos verdes',tip:'Clique nos limos verdes do bosque para atacar.',goal:3,read:p=>p.book?.['Limo verde']},
 {id:'gather',label:'Faça coletas',tip:'Clique em cristais ou ervas e espere a coleta terminar.',goal:2,read:p=>p.gathers},
 {id:'craft',label:'Fabrique um item',tip:'Abra a Oficina (C). Um lingote, por exemplo, usa dois minérios.',goal:1,read:p=>p.crafts},
]
const inForest = p => p.room === 0 && !p.match && !p.out
const nearby = p => inForest(p) && !p.down && Math.hypot(p.x-guide.x,p.y-guide.y)<=guide.range

export function storyView(p){
 const objectives=goals.map(({read, ...goal})=>{
 const n=read(p)
 return {...goal,count:Number.isSafeInteger(n)?Math.min(goal.goal,Math.max(0,n)):0}
 })
 const complete=Boolean(p.storyEldor?.completedAt)
 return {title,objectives,complete,ready:!complete&&objectives.every(a=>a.count>=a.goal),near:nearby(p),
  guide:inForest(p)?guide:null,reward}
}

export function finishStory(p,t,earn){
 if(p.storyEldor?.completedAt)return 'Capítulo já concluído.'
 const story=storyView(p)
 if(!story.ready)return 'Conclua os objetivos de Sinais na trilha.'
 if(!story.near)return 'Aproxime-se de Maia no Bosque de Éldor.'
 p.storyEldor={completedAt:t}
 p.gold+=reward.gold
 earn(p,reward.xp)
 return 'Capítulo concluído · +75 ouro · +70 XP'
}
