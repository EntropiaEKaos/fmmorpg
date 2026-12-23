// Agenda do dia: junta em uma lista o que acontece agora, o que falta hoje e o que vem logo. Só lê o que o jogador já recebe.
// Carregue depois de todas as regras. Tela em agenda-ui.js. Sistema novo: rules.agenda.add((p,s,t)=>[itens]).
{
const sources=[],MIN=60000
// Item: when 'agora' | 'hoje' | 'breve'; go diz para onde o botão leva (ver agendaGo em agenda-ui.js).
const A=rules.agenda={sources,add:fn=>sources.push(fn),
 list(p,s,t){
  const out=[];for(const fn of sources){let q;try{q=fn(p,s,t)}catch{q=null}for(const o of q||[])if(o)out.push(o)}
  const rank={agora:0,hoje:1,breve:2};return out.sort((a,b)=>rank[a.when]-rank[b.when]||!!a.done-!!b.done||(a.at||0)-(b.at||0))
 }}
const mins=A.mins=ms=>Math.max(1,Math.ceil(ms/MIN))+' min'
// ---- Agora e logo mais.
A.add((p,s,t)=>{
 const v=s.legion;if(v?.phase!=='cerco')return;const z=rules.provinces[v.target];return [{when:'agora',icon:'⚑',name:'General cerca '+z.village.name,text:'Termina em '+mins(v.end-t)+'.',go:{xy:[z.village.x,z.village.y+90]}}]
})
A.add((p,s,t)=>{
 const H=rules.hourly,v=s.hourly?.live;if(v){const b=H.bosses[v.i];return [{when:'agora',icon:'☠',name:b.name,text:rules.provinces[b.place].name+' · nível sugerido '+b.level+'+ · vai embora em '+mins(v.end-t)+'.',go:{xy:[b.x,b.y+70]}}]}
 const b=H.bosses.map(b=>({b,at:H.next(b,t)})).sort((a,z)=>a.at-z.at)[0];return [{when:'breve',icon:'☠',name:b.b.name,text:rules.provinces[b.b.place].name+' · chega em '+mins(b.at-t)+'.',at:b.at,go:{realm:6}}]
})
A.add((p,s,t)=>{
 const B=rules.bella;if(p.level<B.level)return;const day=Math.floor(t/86400000),n=p.bellaDay?.day===day?p.bellaDay.n:0,at=B.start(t),open=B.open(t)
 return [{when:open?'agora':'breve',icon:'◈',name:'Coliseu de Bellara',text:(open?'Inscrições abertas. Começa em ':'Próxima partida em ')+mins(at-t)+'. Prêmios de hoje: '+n+'/'+B.paid+'.',at,go:{realm:7}}]
})
// ---- Hoje.
A.add(p=>rules.daily.map(([name,key,goal],i)=>{const n=Math.min(goal,p[key]-(p.day?.initial?.[i]??p[key])),done=!!p.day?.claimed?.includes(i);return {when:'hoje',icon:'✦',name:'Diário: '+name,text:done?'Recebido.':n>=goal?'Pronto! Receba o prêmio.':n+' de '+goal+'.',n,of:goal,ready:!done&&n>=goal,done,go:{journal:0}}}))
A.add((p,s,t)=>{const H=rules.hunt,q=H.prey(p,t),o=q&&q.offer[q.pick];return [{when:'hoje',icon:'◎',name:'Presa do dia',text:!q?'Escolha uma entre três.':q.paid?'Recebida.':rules.wild.get(o.key).name+': '+(H.done(q)?'pronta! Receba o prêmio.':q.n+' de '+H.goal+'.'),n:q?q.n:0,of:H.goal,ready:!!q&&!q.paid&&H.done(q),done:!!q?.paid,go:{journal:5}}]})
A.add((p,s,t)=>{const F=rules.folk;if(p.level<F.level)return;if(!p.folk)return [{when:'hoje',icon:'⚒',name:'Escolha uma casa',text:'Têmpera ou Luar: disputa semanal sem PvP.',go:{realm:8}}];const n=s.folk?.left??F.gifts;return [{when:'hoje',icon:F.of(p).icon,name:'Entregas da '+F.of(p).name,text:n?'Ainda valem '+n+' pontos hoje.':'Completas.',n:F.gifts-n,of:F.gifts,done:n<=0,go:{realm:8}}]})
A.add((p,s,t)=>{const H=rules.hunt;if(!p.weekly)return;const n=H.tiers(p).reduce((a,b)=>a+b,0);return [{when:'hoje',icon:'▣',name:'Baú da semana',text:p.weekly.kept?'O da semana passada espera você.':n+' de 9 degraus.',n,of:9,ready:!!p.weekly.kept,go:{journal:5}}]})
A.add((p,s,t)=>{const S=rules.seasons,f=p.fest?.week===S.week(t)?p.fest.earned:0;return [{when:'hoje',icon:S.list[S.at(t)].icon,name:'Lembranças do festival',text:f+' de '+S.cap+' nesta semana.',n:f,of:S.cap,done:f>=S.cap,go:{realm:0}}]})
A.add(p=>{const G=rules.grades,n=G.next(p);return n!=null&&p.level>=G.levels[n]?[{when:'hoje',icon:'✪',name:'Prova de '+G.titles[n+1],text:G.ready(p)?'Tarefas prontas. Chame '+G.masters[p.job]+'.':'Faça as tarefas da sua função.',ready:G.ready(p),go:{journey:13}}]:null})
A.add(p=>{const n=rules.attributePoints(p);return n>0?[{when:'hoje',icon:'▲',name:'Pontos para gastar',text:n+' de atributo no Personagem.',ready:true,go:{panel:1}}]:null})
// ---- Coleção.
A.add((p,s)=>{const q=s.trail;return q?[{when:'hoje',icon:'✕',name:'Tesouro '+rules.trail.grades[q.tier].name,text:'Etapa '+(q.n+1)+' de '+q.total+'.',n:q.n,of:q.total,go:{book:['colecao',1]}}]:null})
A.add(p=>{const L=rules.ledger,m=L.marks[L.got(p)];return m&&L.score(p)>=m.n?[{when:'hoje',icon:'❖',name:'Prêmio do diário de coleção',text:m.n+' registros.',ready:true,go:{book:['colecao',2]}}]:null})
}
