let muralForm={activity:'crypt',role:0,first:true,offer:0},muralKey='',muralRenderedKey=''
function muralButton(parent,label,op,extra={}){
 const b=node(parent,'button',label,'story-action')
 b.type='button';b.onclick=()=>send(op,extra)
 return b
}
function muralSelect(parent,label,options,value,update){
 const wrap=node(parent,'div',null,'row')
 const l=node(wrap,'span',label)
 const s=node(wrap,'select')
 s.setAttribute('aria-label',l.textContent)
 for(const [id,name,disabled] of options){
  const o=node(s,'option',name);o.value=id;o.disabled=!!disabled
 }
 s.value=value;s.onchange=()=>update(s.value)
 return s
}
function muralGroupControls(parent,info,{showInvite=true}={}){
 const v=info.mural
 if(!v)return
 if(showInvite&&v.invite&&!p.squad){
  const div=node(parent,'div',null,'codexCard')
  node(div,'p','Convite de '+v.invite+' para entrar no grupo.')
  muralButton(div,'Aceitar convite de '+v.invite,'accept')
  muralButton(div,'Recusar convite','declineInvite')
 }
 if(v.ready){
  const div=node(parent,'div',null,'codexCard')
  const ready=v.ready.members.every(m=>m.status==='yes')
  node(div,'em',ready?'Todos estão prontos':'Confirmação de prontidão')
  node(div,'p',v.ready.members.map(m=>m.name+': '+(m.status==='yes'?'pronto':m.status==='no'?'ainda não':'aguardando')).join(' · '))
  if(v.ready.members.find(m=>m.id===p.id)?.status===null){
   muralButton(div,'Estou pronto','muralReady',{id:'yes'})
   muralButton(div,'Ainda não','muralReady',{id:'no'})
  }
 }else if(info.leader===p.id&&info.party.length>=2&&info.party.length<=3&&v.available){
  muralButton(parent,'Conferir se todos estão prontos','muralReadyStart')
 }
}
function muralPanel(){
 const info=state.adventure,v=info.mural
 if(!v)return
 current=19;popup.hidden=false;popup.dataset.view='19'
 const pos=popup.scrollTop
 muralRenderedKey=JSON.stringify(v)
 popup.replaceChildren()
 const close=node(popup,'button','✕');close.type='button';close.setAttribute('aria-label','Fechar mural');close.onclick=closePanel
 node(popup,'b','Mural de Grupos')
 node(popup,'p','Convites voluntários para grupos de até três. Papel é preferência, nunca requisito.')
 if(!v.available)node(popup,'p','Para participar, saia da fila, da instância ou da área PvP.')
 muralGroupControls(popup,info)
 const currentPost=v.posts.find(a=>a.mine)
 if(!currentPost&&v.available&&(!p.squad||info.leader===p.id)&&info.party.length<3){
  const form=node(popup,'div',null,'codexCard')
  node(form,'em','Publicar um anúncio')
  const usable=v.activities.filter(a=>a.available)
  if(!usable.length){
   node(form,'p','A Cripta libera no nível 3. Para o Farol, conclua a expedição normal.')
  }else{
   if(!usable.some(a=>a.id===muralForm.activity))muralForm.activity=usable[0].id
   muralSelect(form,'Atividade',v.activities.map(a=>[a.id,a.name+(!a.available?' (bloqueado)':''),!a.available]),muralForm.activity,x=>muralForm.activity=x)
   muralSelect(form,'Papel procurado',v.roles.map((r,i)=>[i,r]),muralForm.role,x=>muralForm.role=+x)
   const first=node(form,'div',null,'row')
   const label=node(first,'span','Primeira vez é bem-vinda')
   const check=node(first,'input');check.type='checkbox';check.checked=muralForm.first;check.setAttribute('aria-label',label.textContent);check.onchange=()=>muralForm.first=check.checked
   const b=node(form,'button','Publicar anúncio','story-action');b.type='button';b.onclick=()=>send('muralPost',{id:muralForm.activity,i:muralForm.role,first:muralForm.first})
  }
 }
 if(!p.squad&&v.posts.length>0)muralSelect(popup,'Meu papel preferido',v.roles.map((r,i)=>[i,r]),muralForm.offer,x=>muralForm.offer=+x)
 if(!v.posts.length)node(popup,'p','Nenhum anúncio disponível no momento.')
 for(const post of v.posts){
  const c=node(popup,'div',null,'codexCard')
  node(c,'em',v.activities.find(a=>a.id===post.activity)?.name)
  node(c,'p',post.host+' · '+post.slots+(post.slots===1?' vaga':' vagas')+' · '+v.roles[post.role]+(post.first?' · Primeira vez é bem-vinda':''))
  if(post.mine){
   if(info.leader===p.id){
    muralButton(c,'Encerrar anúncio','muralClose')
    if(!v.requests.length)node(c,'p','Aguardando pedidos de vaga.')
    for(const r of v.requests){
     node(c,'p',r.name+' · '+v.roles[r.role])
     muralButton(c,'Convidar '+r.name,'muralInvite',{id:r.id})
     muralButton(c,'Recusar pedido de '+r.name,'muralDecline',{id:r.id})
    }
   }else node(c,'p','Anúncio do seu grupo.')
  }else if(post.pending)muralButton(c,'Cancelar pedido','muralCancel',{id:post.id})
  else if(post.canApply&&post.slots){
   const b=node(c,'button','Pedir vaga','story-action');b.type='button';b.onclick=()=>send('muralApply',{id:post.id,i:muralForm.offer})
  }
 }
 const back=node(popup,'button','Abrir meu grupo','story-action');back.type='button';back.onclick=()=>{panel(11);adventure(0)}
 popup.scrollTop=pos
}
function syncMural(info,request){
 const key=JSON.stringify(info.mural)
 const changed=key!==muralKey
 muralKey=key
 if(current===19&&(key!==muralRenderedKey||request.action?.op?.startsWith('mural'))&&(!['SELECT','INPUT'].includes(document.activeElement?.tagName)||request.action))muralPanel()
 return changed
}
