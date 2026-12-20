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

const landmarks=Object.freeze([
 Object.freeze({id:'cedar',name:'Marco do Cedro',hint:'Na trilha ao sul da cabana, longe da margem.',x:-153,y:93}),
 Object.freeze({id:'mist',name:'Clareira da Bruma',hint:'No caminho ao norte do ponto de partida.',x:72,y:-154}),
 Object.freeze({id:'bridge',name:'Cabeceira da Ponte',hint:'Na entrada oeste da ponte, antes de cruzar o rio.',x:207,y:0}),
])
const surveyReward=Object.freeze({gold:120,xp:105,title:'Cartógrafo de Éldor'})
const surveyTitle='Marcos de Éldor'
const surveyed=(p,id)=>Object.hasOwn(p.surveyEldor?.visits||{},id)

export function surveyView(p){
 const unlocked=Boolean(p.storyEldor?.completedAt)
 const points=unlocked?landmarks.map(({x,y,...landmark})=>({
  ...landmark,visited:surveyed(p,landmark.id),...(inForest(p)?{x,y}:{})
 })):[]
 const complete=unlocked&&Boolean(p.surveyEldor?.completedAt)
 const visited=points.filter(a=>a.visited).length
 return {title:surveyTitle,unlocked,complete,visited,total:landmarks.length,points,
  near:nearby(p),ready:unlocked&&!complete&&visited===landmarks.length,reward:surveyReward}
}

export function discoverLandmark(p,t){
 if(!p.storyEldor?.completedAt||p.surveyEldor?.completedAt||!inForest(p)||p.down)return null
 const point=landmarks.find(a=>!surveyed(p,a.id)&&Math.hypot(p.x-a.x,p.y-a.y)<=28)
 if(!point)return null
 p.surveyEldor??={visits:{}}
 p.surveyEldor.visits??={}
 p.surveyEldor.visits[point.id]=t
 return point.name
}

export function finishSurvey(p,t,earn){
 if(!p.storyEldor?.completedAt)return 'Conclua primeiro Sinais na trilha.'
 if(p.surveyEldor?.completedAt)return 'Expedição já concluída.'
 if(!landmarks.every(a=>surveyed(p,a.id)))return 'Visite os três marcos do bosque.'
 if(!nearby(p))return 'Entregue as anotações a Maia no bosque.'
 p.surveyEldor.completedAt=t
 p.gold+=surveyReward.gold
 earn(p,surveyReward.xp)
 return 'Título: Cartógrafo de Éldor · +120 ouro · +105 XP'
}
