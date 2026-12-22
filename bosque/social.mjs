const week=7*86400000
const active=(a,t)=>a&&t-a.last<12000
const snapshot=p=>({id:p.id,name:p.name})
const title=s=>typeof s==='string'?s.normalize('NFD').replace(/\p{M}/gu,'').trim().toLocaleLowerCase('pt-BR'):''
export function social(data,players,same,limit){
 // Realm persistence keeps friendships with the characters, not with a browser.
 const links=data.social??={friends:{},requests:{},blocked:{}}
 const get=(field,id)=>links[field][id]||[]
 const set=(field,id,list)=>{if(list.length)links[field][id]=list;else delete links[field][id]}
 const has=(field,a,b)=>get(field,a).some(x=>x.id===b)
 const remove=(field,a,b)=>set(field,a,get(field,a).filter(x=>x.id!==b))
 const append=(field,a,b)=>set(field,a,[...get(field,a),b])
 const blocked=(a,b)=>has('blocked',a,b)||has('blocked',b,a)
 const byId=id=>typeof id==='string'&&id.length<=40?[...players.values()].find(x=>x.id===id):null
 const incoming=(id,t)=>get('requests',id).filter(x=>x.until>t)
 const chat=[]
 let sequence=0
 function action(p,a,t){
  const id=a?.id
  if(typeof id!=='string'||!/^[-a-f0-9]{36}$/.test(id)||id===p.id)return {note:'Selecione outro herói.'}
  if(!limit('social:'+p.id,8,12000))return {note:'Aguarde antes de enviar outro pedido.'}
  function done(note){return {note,changed:true}}
  function disconnect(){
   const had=has('friends',p.id,id)
   for(const [from,to] of [[p.id,id],[id,p.id]]){
    remove('friends',from,to);remove('requests',from,to)
   }
   return had
  }
  switch(a.op){
   case 'request':{
    const q=byId(id)
    if(!active(q,t)||blocked(p.id,id))return {note:'Convite indisponível.'}
    if(has('friends',p.id,id))return {note:'Vocês já são amigos.'}
    if(incoming(p.id,t).some(x=>x.id===id))return {note:'Esse herói já te convidou. Veja os pedidos recebidos.'}
    const list=incoming(id,t)
    if(list.some(x=>x.id===p.id))return {note:'Já existe um pedido pendente.'}
    if(list.length>=20||get('friends',p.id).length>=50)return {note:'Limite de amizades ou pedidos atingido.'}
    const sent=Object.values(links.requests).reduce((n,items)=>n+Number(items.some(x=>x.id===p.id&&x.until>t)),0)
    if(sent>=12)return {note:'Você já tem 12 pedidos pendentes.'}
    set('requests',id,[...list,{...snapshot(p),until:t+week}])
    return done('Pedido enviado a '+q.name+'.')
   }
   case 'accept':case 'decline':{
    const invitation=incoming(p.id,t).find(x=>x.id===id)
    if(!invitation||blocked(p.id,id))return {note:'Pedido indisponível.'}
    if(a.op==='accept'){
     if(get('friends',p.id).length>=50||get('friends',id).length>=50)return {note:'Limite de 50 amigos atingido.'}
     append('friends',p.id,{id,name:invitation.name})
     append('friends',id,snapshot(p))
     remove('requests',id,p.id)
    }
    remove('requests',p.id,id)
    return done(a.op==='accept'?'Amizade confirmada.':'Pedido recusado.')
   }
   case 'remove':
    if(!has('friends',p.id,id))return {note:'Amizade indisponível.'}
    disconnect();return done('Amigo removido.')
   case 'block':{
    const q=byId(id)||get('friends',p.id).find(x=>x.id===id)||incoming(p.id,t).find(x=>x.id===id)
    if(!q||has('blocked',p.id,id))return {note:'Herói indisponível.'}
    if(get('blocked',p.id).length>=50)return {note:'Limite de 50 bloqueios atingido.'}
    disconnect();append('blocked',p.id,snapshot(q))
    return done('Herói bloqueado.')
   }
   case 'unblock':
    if(!has('blocked',p.id,id))return {note:'Herói não está bloqueado.'}
    remove('blocked',p.id,id);return done('Bloqueio removido.')
   default:return {note:'Ação social indisponível.'}
  }
 }
 function send(p,req,t,staff,muted){
  const raw=typeof req==='string'?{channel:'global',text:req}:req
  const channel=raw?.channel
  if(!['global','local','guild','trade','private'].includes(channel)||typeof raw.text!=='string')return 'Canal inválido.'
  const text=raw.text.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,200)
  if(!text)return 'Escreva uma mensagem.'
  if(muted)return 'Chat suspenso temporariamente.'
  if(!limit('chat:'+p.id,5,4000))return 'Mensagens muito rápidas. Aguarde um instante.'
  if(channel==='guild'&&!p.guild)return 'Entre numa guilda para conversar neste canal.'
  const entry={id:++sequence,t,channel,text,staff:!!staff,from:snapshot(p)}
  let room, guild, audience
  if(channel==='guild'){guild=p.guild;audience=new Set([...players.values()].filter(a=>active(a,t)&&a.guild===guild).map(a=>a.id))}
  if(channel==='private'){
   const q=byId(raw.target)
   if(!active(q,t)||!has('friends',p.id,q.id)||blocked(p.id,q.id))return 'Sussurros só para amigos conectados.'
   entry.to=snapshot(q)
  }
  if(channel==='local')room={room:p.room,match:p.match,id:p.id,visiting:p.visiting,x:p.x,y:p.y}
  chat.push({entry,guild,room,audience})
  if(chat.length>300)chat.shift()
 }
 function view(p,t,find){
  const friends=get('friends',p.id).map(a=>({...a,online:!!active(byId(a.id),t)}))
  const requests=incoming(p.id,t).map(({id,name})=>({id,name}))
  const query=title(find).slice(0,16)
  const candidates=[...players.values()].filter(q=>q!==p&&active(q,t)&&!blocked(p.id,q.id)&&!has('friends',p.id,q.id)&&(query?title(q.name).includes(query):same(p,q)))
  return {friends,requests,blocked:get('blocked',p.id),people:candidates.slice(0,20).map(q=>({...snapshot(q),level:q.level,job:q.job,pending:incoming(q.id,t).some(x=>x.id===p.id)})),
   chat:chat.filter(({entry,guild,room,audience})=>!blocked(entry.from.id,p.id)&&(
    room?same(room,p)&&Math.hypot(room.x-p.x,room.y-p.y)<=240:
    guild?guild===p.guild&&audience.has(p.id):
    !entry.to||has('friends',p.id,p.id===entry.from.id?entry.to.id:entry.from.id)&&(p.id===entry.from.id||p.id===entry.to.id)
   )).slice(-65).map(({entry})=>entry)}
 }
 let nextClean=0
 function tick(t){
  if(t<nextClean)return
  nextClean=t+60000
  for(const id of Object.keys(links.requests))set('requests',id,incoming(id,t))
 }
 return {action,send,view,tick,blocked,friends:id=>get('friends',id),friend:(a,b)=>has('friends',a,b)}
}
