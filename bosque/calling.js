// Caminho: segunda classe no mesmo herói e padrinho de novatos. Regras compartilhadas entre servidor e navegador.
// Carregue depois de folk.js, trove.js e agenda.js. Servidor em calling.mjs, tela em calling-ui.js.
{
const num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
// O que pertence a cada classe. O resto do herói (ouro, bolsa, casa, ofício, coleção, missões) é um só.
const fields=['level','xp','talents','attributes','specializationMastery','path','depth','tech','discipline','evolve','stars','grade','gradeTask','grimoire','worn']
const S=rules.second={fields,level:30,start:10,cost:800,rest:5*60000,boost:50,gap:5,
 other:p=>{const k=Object.keys(obj(p.classes))[0];return k===undefined?null:{job:+k,...p.classes[k]}},
 has:p=>!!S.other(p),top:p=>Math.max(p.level,num(S.other(p)?.level)),
 // A classe mais nova recupera o atraso.
 bonus:p=>{const o=S.other(p);return o&&p.level<=num(o.level)-S.gap?S.boost:0},
 place:p=>!p.match&&!p.down&&!p.out&&(rules.isTown(p.room)||p.room===5||!p.room&&!!rules.villageAt?.(p))}
const T=rules.tutor={mentor:40,pupil:20,end:30,most:3,range:160,ask:60000,near:900,xp:20,close:10,steps:[10,15,20,25,30],
 prize:{mentor:{10:[100,[1,1]],15:[160,[2,1]],20:[240,[3,1]],25:[340,[4,1]],30:[600,[5,2]]},pupil:{10:[60,[0,2]],15:[90,[1,1]],20:[130,[1,2]],25:[180,[2,1]],30:[300,[3,2]]}},
 done:p=>num(p.tutored),titles:[[0,'Amigo dos novatos'],[1,'Padrinho'],[3,'Mestre-escola'],[10,'Guia do Reino']],title:p=>T.titles.findLast(([n])=>T.done(p)>=n)[1],
 bonus:p=>p.tutor&&p.level<T.end?T.xp+(p.tutor.near?T.close:0):0}
rules.agenda.add((p,s,t)=>{const v=s.calling;if(!v)return;const out=[];if(v.ask)out.push({when:'agora',icon:'✿',name:v.ask.name+(v.ask.pupil?' quer ser seu aprendiz':' quer ser seu padrinho'),text:'Responda em até 1 minuto.',ready:true,go:{book:['caminho',1]}});if(p.tutor)out.push({when:'hoje',icon:'✿',name:'Padrinho: '+p.tutor.name,text:'+'+T.bonus(p)+'% de XP. Próximo presente no nível '+T.steps.find(n=>n>p.level)+'.',go:{book:['caminho',1]}});else if(p.level<=T.pupil&&!S.has(p))out.push({when:'hoje',icon:'✿',name:'Ache um padrinho',text:'Um veterano por perto dá +'+T.xp+'% de XP e presentes.',go:{book:['caminho',1]}});if(p.level>=S.level&&!S.has(p))out.push({when:'hoje',icon:'⇄',name:'Segunda classe',text:'Seu herói já pode aprender outra.',go:{book:['caminho',0]}});return out})
}
