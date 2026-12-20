// Casts are server-owned, transient, and never written into character saves.
const jobs=new WeakMap(),notes=new WeakMap()
export const casting=p=>jobs.get(p)?.view??null
export function beginCast(p,skill,t,finish){
 if(jobs.has(p))return 'Já está conjurando.'
 if(p.root>t)return 'Imobilização impede a conjuração.'
 jobs.set(p,{view:{name:skill.name,start:t,end:t+skill.cast},room:p.room,match:p.match,x:p.x,y:p.y,finish})
}
export function breakCast(p,reason){
 if(!jobs.has(p))return
 jobs.delete(p)
 if(reason)notes.set(p,reason)
}
export function tickCast(p,t){
 const job=jobs.get(p)
 if(!job)return
 if(p.down||p.out||p.root>t||p.room!==job.room||p.match!==job.match||Math.hypot(p.x-job.x,p.y-job.y)>1){
   breakCast(p,'Conjuração interrompida.')
   return
 }
 if(t<job.view.end)return
 jobs.delete(p)
 const note=job.finish(t)
 if(note)notes.set(p,note)
}
export function castNote(p){
 const note=notes.get(p);notes.delete(p);return note
}
