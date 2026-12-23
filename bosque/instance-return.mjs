// Treinos PvE isolados não podem restaurar gratuitamente a vida, mana ou recargas do mundo exterior.
import {breakCast} from './casting.mjs'
export function enterTraining(p){
 breakCast(p,'Conjuração interrompida.')
 p.trainingReturn={room:p.room||0,x:p.x,y:p.y,hp:p.hp,mp:p.mp,guard:p.guard||0,root:p.root||0,lock:p.lock||0,cd:[...(p.cd||[])],cool:[...(p.cool||[])]}
 return p.trainingReturn
}
export function leaveTraining(p){
 const q=p.trainingReturn
 if(!q||!['room','x','y','hp','mp'].every(k=>Number.isFinite(q[k]))||!Array.isArray(q.cd)||!Array.isArray(q.cool))return false
 breakCast(p,'Conjuração interrompida.')
 delete p.trainingReturn
 const s=rules.stats({...p,match:null,room:q.room,x:q.x,y:q.y})
 Object.assign(p,{match:null,out:false,down:0,room:q.room,x:q.x,y:q.y,hot:null,summon:null,root:q.root||0,guard:q.guard||0,lock:q.lock||0,hp:Math.min(s.hp,Math.max(1,q.hp)),mp:Math.min(s.mp,Math.max(0,q.mp)),cd:q.cd.slice(),cool:q.cool.slice()})
 p.target=null;p.auto=null;p.gx=p.x;p.gy=p.y
 return true
}
export const recoverTraining=p=>typeof p.match==='string'&&/^(bella|mestre|capuz|esconde)-/.test(p.match)&&leaveTraining(p)
