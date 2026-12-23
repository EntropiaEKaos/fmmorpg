const main=document.querySelector('#main')
let tab=7, data, timer, busy=false
const labels={save:'Salvou',remove:'Removeu',warn:'Advertiu',ban:'Baniu',unban:'Revogou banimento',goto:'Teleportou',reply:'Respondeu',spawn:'Invocou',pause:'Suspendeu',config:'Configurou',grant:'Promoveu a GM',revoke:'Revogou GM',mute:'Silenciou',unmute:'Liberou o chat',announce:'Anunciou',bootstrap:'Ativou administração',worldConfig:'Alterou regras mundiais',worldReset:'Restaurou regras mundiais',habitatConfig:'Ajustou densidade regional',heroAdjust:'Acertou personagem',guildGate:'Moderou guilda',marketCancel:'Cancelou leilão',premiumGrant:'Ajustou premium',premiumAll:'Deu premium a todos'}
function notify(s){notice.textContent=s;clearTimeout(timer);timer=setTimeout(()=>notice.textContent='',3600)}
async function post(path,body){
 const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Valdora':'staff'},body:JSON.stringify(body)})
 return res.json()
}
function login(){
 identity.textContent='';logout.hidden=true;data=null
 main.innerHTML='<form><h2>Acesso da equipe</h2><p>Entre com sua conta de Valdora.</p><label>Usuário<input name="user" autocomplete="username" required></label><label>Senha<input name="pass" type="password" autocomplete="current-password" required></label><button class=primary>Entrar no painel</button></form>'
 main.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const form=new FormData(e.target)
 const a=await post('/account',{op:'login',name:form.get('user'),password:form.get('pass')})
 if(a.error)return notify(a.error)
 load()
 }
}
logout.onclick=async()=>{await post('/account',{op:'logout'});login()}
function setup(){
 main.innerHTML='<form><h2>Primeiro administrador</h2><p>Use a chave gerada no servidor para autorizar a conta conectada. Ela só pode ser usada uma vez.</p><label>Chave de instalação<input type=password name=key autocomplete=off required></label><button class=primary>Ativar nesta conta</button></form>'
 main.querySelector('form').onsubmit=e=>{e.preventDefault();load('bootstrap',{key:new FormData(e.target).get('key').trim()})}
}
async function load(op='read',params={}){
 if(busy)return
 busy=true
 try{
 const next=await post('/staff',{op,...params})
 if(next.error){
 if(next.error==='Entre na conta do jogo.')return login()
 logout.hidden=false
 if(next.setup)return setup()
 if(!data||next.error==='Sem permissão para o painel.'){
 data=null;identity.textContent='';main.innerHTML='<form><h2>Acesso restrito</h2><p>Peça ao administrador para conceder o cargo de mestre de jogo à sua conta.</p></form>'
 }else notify(next.error)
 return
 }
 if(data?.roster&&!next.roster)next.roster=data.roster
 if(data?.map&&!next.map&&!['worldReset','worldConfig','habitatConfig'].includes(op))next.map=data.map
 data=next;logout.hidden=false
 if(op==='save'||op==='remove')selectedId=''
 if(op!=='read'&&op!=='heroSearch'&&op!=='mapRead')notify('Ação registrada.')
 render()
 }catch{notify('Conexão indisponível. Tente novamente.')}
 finally{busy=false}
}
function button(text,fn,kind=''){
 let el=document.createElement('button');el.className=kind;el.textContent=text;el.onclick=fn;return el
}
function entry(parent,title,desc,btn){
 const el=document.createElement('div');el.className='line entry'
 const body=document.createElement('div'),sub=document.createElement('small')
 body.textContent=title;sub.textContent=desc;body.append(sub);el.append(body)
 if(btn)el.append(btn)
 parent.append(el)
}
function portrait(a,b){
 a.width=a.height=40
 const ctx=a.getContext('2d'),f=['#ffa548','#d598ff','#f65754','#84deff'][+b.id.slice(-1)]
 let g=ctx.createRadialGradient(19,23,1,20,21,26);g.addColorStop(0,f);g.addColorStop(1,'#081321');ctx.fillStyle=g;ctx.fillRect(0,0,40,40)
 const rows=['x             x','xx           xx','xox   xxx   xox','xooxxxoooxxxoox',' xooxxxxxxxoox ','  xxddooo ddxx '.replace('o ','oo'),'  xdddxxxdddx  ','  xxooxxxooxx  ','  xdxxdddx xdx '.replace('x x','xxx'),'   xdxwwwwxdx  ','    xdxwwxdx   ','     xddddx    ','      xxxx     ']
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!==' '){ctx.fillStyle=({x:'#0e1423',o:f,d:'#555574',w:'#fff1c9'})[v];ctx.fillRect(5+x*2,7+y*2,2,2)}}))
}
function render(){
 const admin=data.rank==='admin'
 identity.textContent=data.actor+' · '+(admin?'Administrador':'Mestre de jogo')
 const names=['Chefes','Jogadores','Avisos','Histórico','Atendimento',...(admin?['Equipe','Editor','Painel geral','Mundo e equilíbrio','Personagens','Economia e guildas']:[])]
 if(tab>=names.length)tab=0
 main.innerHTML='<div class=line><h1>Comando do reino</h1><span class=stat>'+data.players.length+' ONLINE</span></div><nav></nav><div id=bodyPanel></div>'
 const area=document.querySelector('#bodyPanel')
 names.forEach((name,i)=>main.querySelector('nav').append(button(name,()=>{tab=i;render()},i===tab?'active':'')))
 main.querySelector('nav').append(button('↻ Atualizar',()=>load()))
 if(tab===6)return studio(area)
 if(tab>=7)return manageCenter(area,tab)
 if(tab===0){
 area.className='grid'
 for(const m of data.bosses){
 const card=document.createElement('div');card.className='card'
 const status=m.disabled?'Suspenso':m.h>0?'Ativo':'Retorna em '+Math.max(0,Math.ceil((m.respawn-data.now)/1000))+' s'
 card.innerHTML='<div class=line><canvas></canvas><div><h2>'+m.name+'</h2><small>'+(['Bosque de Éldor','Fronteira PvP','Cripta das Cinzas','Salão Glacial'][+m.id.slice(-1)])+'</small></div><span class="stat '+(m.h<=0?'off':'')+'">'+status+'</span></div><hr><small>'+Math.max(0,m.h)+' / '+m.max+' PV</small><div class=meter><div style="width:'+Math.max(0,m.h/m.max*100)+'%"></div></div>'
 portrait(card.querySelector('canvas'),m)
 const fields=document.createElement('div');fields.className='params'
 for(const [label,v,min,max] of [['Vida máxima',m.max,200,100000],['Dano em área',m.power,5,200],['Retorno (s)',m.cooldown,15,3600]]){
 fields.insertAdjacentHTML('beforeend','<label>'+label+'<input type=number required min='+min+' max='+max+' value='+v+' '+(admin?'':'readonly')+'></label>')
 }
 card.append(fields)
 const actions=document.createElement('div');actions.className='line'
 if(admin)actions.append(button('Salvar ajustes',()=>{
 const [hp,damage,seconds]=[...fields.querySelectorAll('input')].map(input=>input.valueAsNumber)
 load('config',{id:m.id,hp,damage,seconds})
 },'primary'))
 actions.append(button(m.h>0?'Reiniciar':'Invocar',()=>{if(confirm('Invocar '+m.name+' com vida cheia e reiniciar o encontro?'))load('spawn',{id:m.id})}))
 if(!m.disabled)actions.append(button('Suspender',()=>{if(confirm('Remover '+m.name+' sem distribuir saque até a próxima invocação?'))load('pause',{id:m.id})},'warn'))
 card.append(actions);area.append(card)
 }
 }else{
 area.className='card'
 if(tab===1){
 if(!data.players.length)area.textContent='Não há jogadores conectados.'
 playerTools(area,admin)
 }
 if(tab===2){
 area.innerHTML='<h2>Aviso global</h2><p>A mensagem aparecerá no chat do reino com seu nome de conta.</p><input maxlength=160 placeholder="Mensagem para os jogadores">'
 area.append(button('Publicar aviso',()=>load('announce',{text:area.querySelector('input').value}),'primary'))
 }
 if(tab===3)for(const event of data.log)entry(area,(labels[event.op]||event.op)+' · '+event.detail,event.actor+' · '+new Date(event.at).toLocaleString('pt-BR'))
 if(tab===4)tickets(area,admin)
 if(tab===5){
 area.innerHTML='<h2>Mestres de jogo</h2><p>GMs podem iniciar e suspender encontros, publicar avisos, consultar o histórico e moderar o chat.</p><input placeholder="Usuário da conta cadastrada">'
 area.append(button('Conceder cargo',()=>load('grant',{id:area.querySelector('input').value.trim().toLowerCase()}),'primary'))
 for(const name of data.gms)entry(area,name,'Mestre de jogo',button('Revogar',()=>load('revoke',{id:name}),'warn'))
 }
 }
}
load()
setInterval(()=>{if(data&&tab<2&&!document.hidden&&!main.querySelector("select:focus")&&!main.querySelector('input:focus')&&![...main.querySelectorAll('input')].some(el=>el.value!==el.defaultValue))load()},5000)
