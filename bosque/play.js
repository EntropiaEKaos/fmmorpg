rooms.push(...rules.places)
let accountName='',accountHeroes=[],journeyTab=0,selected,accountRequired=false,authBusy=false
const guestList=()=>{try{const list=JSON.parse(localStorage.heroes||'[]');return Array.isArray(list)?list:[]}catch{return []}}
function syncAccountGate(){
 const needs=accountRequired&&!accountName
 accountBtn.textContent=accountName||(needs?'Entrar / Cadastrar':'Minha conta')
 accountGate.hidden=!needs
 start.textContent=needs?'Entrar ou cadastrar →':'Entrar no mundo　➜'
 quickEnter.textContent=needs?'Entrar / cadastrar →':'Criar com esta classe →'
}
async function accountCall(op,extra={}){
 const res=await fetch('/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...extra})})
 if(!res.ok)throw Error('Servidor de contas temporariamente indisponível. Tente novamente.')
 const data=await res.json()
 if(!data.error){
 accountRequired=!!data.accountsOnly
 accountName=data.user||'';accountHeroes=Array.isArray(data.heroes)?data.heroes:[]
 archive=accountName?accountHeroes:guestList()
 if(accountRequired&&token&&(!accountName||!accountHeroes.some(h=>h.token===token))){token=null;localStorage.removeItem('valdora')}
 syncAccountGate()
 if(accountName)errorText.textContent=''
 roster()
 }
 return data
}
async function boot(){
 try{await accountCall('status')}catch{errorText.textContent='Não foi possível consultar a conta. Tente novamente em Minha conta.'}
 if(accountRequired&&!accountName){createScreen.hidden=false;showAccount()}
 sync();draw()
}
function showAccount(){
 popup.hidden=false;current=-2;popup.dataset.view='account'
 popup.innerHTML='<button type="button" onclick="closePanel()" aria-label="Fechar conta">✕</button><b>Conta de Valdora</b><hr>'
 if(accountName){
 const title=document.createElement('p');title.textContent='Conectado como '+accountName+'. Escolha um personagem ou crie um novo.';popup.append(title)
 const logout=document.createElement('button');logout.textContent='Sair da conta';logout.onclick=()=>authenticate('logout');popup.append(logout)
 if(!accountRequired)for(const h of guestList().filter(h=>!accountHeroes.some(o=>o.token===h.token))){
 const b=document.createElement('button');b.textContent='Vincular '+h.name
 b.onclick=async()=>{await accountCall('claim',{token:h.token});showAccount()};popup.append(b)
 }
 }else {
 popup.insertAdjacentHTML('beforeend', '<p class="accountIntro">Primeira vez? Cadastre uma conta nova do Valdora. A conta do FORGED não é compartilhada.</p><form id="accountForm"><label for="loginName">Usuário</label><input id="loginName" autocomplete="username" maxlength="24" placeholder="3 a 24 letras, números, _ ou -"><label for="loginPass">Senha</label><input type="password" id="loginPass" autocomplete="current-password" maxlength="128" placeholder="Mínimo de 10 caracteres"><div class="accountActions"><button type="submit">Entrar</button><button type="button" id="registerAccount" onclick="authenticate(\'register\')">Cadastrar nova conta</button></div><p id="loginError" role="status" aria-live="polite"></p><details><summary>Esqueci minha senha</summary><input id="loginCode" autocomplete="off" placeholder="Código de recuperação"><button type="button" onclick="authenticate(\'recover\')">Redefinir senha</button></details></form>')
 document.getElementById('accountForm').onsubmit=e=>{e.preventDefault();authenticate('login')}
 document.getElementById('loginName').focus()
 }
}
async function authenticate(op){
 if(authBusy)return
 authBusy=true
 const form=document.getElementById('accountForm'),label=document.getElementById('loginError')
 const buttons=form?[...form.querySelectorAll('button')]:[]
 for(const b of buttons)b.disabled=true
 if(label)label.textContent='Conectando…'
 try{
 const a=await accountCall(op,op==='logout'?{}:{name:document.getElementById('loginName')?.value,password:document.getElementById('loginPass')?.value,code:document.getElementById('loginCode')?.value})
 if(a.error){if(label)label.textContent=a.error;else tell(a.error);return}
 if(a.recovery){
 popup.innerHTML='<b>Conta criada ou recuperada com sucesso!</b><hr><p>Guarde o código de recuperação fora do jogo. Ele é necessário caso esqueça sua senha.</p><input id="recoveryCode" readonly><button type="button" onclick="closePanel()">Concluir e criar personagem</button>'
 document.getElementById('recoveryCode').value=a.recovery;document.getElementById('recoveryCode').onclick=function(){this.select()}
 }else if(op==='logout'&&accountRequired)showAccount()
 else closePanel()
 }catch(e){if(label)label.textContent=e.message||'Não foi possível autenticar. Tente novamente.';else tell('Não foi possível autenticar. Tente novamente.')}
 finally{authBusy=false;for(const b of buttons)b.disabled=false}
}
const weaponNames=['Espada','Machado','Arco','','Cajado']
const pieceName=o=>o.name||(o.slot?rules.slots[o.slot]:weaponNames[o.kind])+' de '+rules.sets[o.set]
const safePieceName=o=>pieceName(o).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function comparison(el){
 let o=p.pack.find(o=>o.id===el.dataset.piece)
 if(!o)return ''
 let old=rules.loadout(p),next=rules.loadout(p,o),worn=p.worn[o.slot]===o.id
 const maker=o.by?'<p>Feita por '+String(o.by).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</p>':''
 let text='<strong style="color:'+rules.palette[o.rank]+'">'+rules.rarity[o.rank].toUpperCase()+(worn?' · EQUIPADO':'')+'</strong><h3>'+safePieceName(o)+' +'+o.plus+'</h3>'
 text+=maker+'Atributo aleatório · +'+o.roll+' '+rules.affixes[o.affix]+'<br>Encanto · '+(rules.affixes[o.charm]||'nenhum')+'<br>Runas · '+(o.sockets.map(j=>rules.affixes[j]).join(', ')||'vazio')+' ('+o.sockets.length+'/'+(1+Math.floor(o.rank/2))+')'
 if(o.mix&&rules.geo.get(o.mix))text+='<br>Mistura · '+rules.geo.get(o.mix).name+' ('+rules.geo.get(o.mix).text+')'
 if(rules.legend.eligible(o))text+='<br>'+rules.legend.text(p,o)
 if(!o.slot)text+='<br>Alcance · '+[63,57,195,0,164][o.kind]
 if(!worn)text+='<div class=bond>Ao equipar<br>'+next.v.map((v,i)=>rules.affixes[i]+' '+(v-old.v[i]>=0?'+':'')+(v-old.v[i])).join(' · ')+'</div>'
 const previous=old.equipped.find(a=>a.slot===o.slot)
 if(previous&&previous.set!==o.set)text+='<p>'+rules.sets[previous.set]+' · '+old.sets[previous.set]+' → '+next.sets[previous.set]+' peças</p>'
 const n=next.sets[o.set]
 text+='<div class=bond>'+rules.sets[o.set]+' · '+old.sets[o.set]+' → '+n+' peças</div>'
 if(o.slot===2)text+='<div>Armadura física · '+(5+2*o.rank)+'%</div>'
 ;['+25 PV · '+['+5% de Égide','+5% de crítico','+5 pp de perfuração'][o.set],'+10 ataque','+50 PM'].forEach((v,i)=>text+='<div class="'+(n>=2*i+2?'met':'')+'">'+(2*i+2)+' peças · '+v+'</div>')
 return text
}
function invoke(op,i,id,n){cmd.action={op,i,id,n}}
function control(label,op,i,id,n){
 let b=document.createElement('button');b.textContent=label
 b.onclick=()=>invoke(op,i,id,n)
 return b
}
function journey(j=0){
 journeyTab=j;current=9;popup.hidden=false
 popup.innerHTML='<button onclick="closePanel()">✕</button><b>Jornada</b>　<em>'+p.gold+' moedas</em><hr>'
 ;['Arsenal','Treino','Atlas','Arena','Guerras','HUD','Evolução','Golpes','Visual','Asas','Espírito','Estrelas','Destino','Prova','Povos'].forEach((v,i)=>{
 if([3,4,6,7].includes(i)&&i!==j&&!rules.primer.shows(p,'abas'))return
 let b=document.createElement('button');b.textContent=v;b.onclick=()=>journey(i);if(i===j)b.className='on';popup.append(b)
 })
 const area=document.createElement('div');area.innerHTML='<hr>';popup.append(area)
 const add=html=>area.insertAdjacentHTML('beforeend',html)
 const f=state.front
 if(j===6)evolutionPanel(area)
 else if(j===7)strikesPanel(area)
 else if(j===8)wardrobePanel(area)
 else if(j===9)wingsPanel(area)
 else if(j===10)spiritPanel(area)
 else if(j===11)starsPanel(area)
 else if(j===12)fatePanel(area)
 else if(j===13)gradePanel(area)
 else if(j===14)racialRepPanel(area)
 else if(j===0){
 renderEquipped(area,{workshop:true})
 add('<hr><strong>FORJA DE CONJUNTOS</strong><p>Madeira '+p.stock[1]+'/2 · Peixe '+p.stock[0]+'/1 · Minério '+p.bag[0]+'/2</p><select id=slotPick>'+rules.slots.map(s=>'<option>'+s+'</option>').join('')+'</select>')
 rules.sets.forEach((s,n)=>{let b=control(s);b.onclick=()=>invoke('forge',slotPick.selectedIndex,null,n);area.append(b)})
 }else if(j===1){
 add('<strong>'+classes[p.job][0].toUpperCase()+' · NÍVEL '+p.level+'</strong><p>Escolha permanente no nível 2. Aprimore nos níveis 4, 6 e 8.</p>')
 rules.branches[p.job].forEach((name,i)=>{
 add('<div class=bond><strong>'+name+(p.path===i?' · ATIVA':'')+'</strong><br>'+(i?'Ataque +4 e '+rules.skillName(p,p.job%3)+' +15% de dano. Por grau, +2 ataque e +3%.':'Vida +20 e '+rules.skillName(p,3)+' +'+(10+p.job*2)+' de cura. Por grau, +8 PV.')+'</div>')
 add('<p>'+rules.specialties[p.job][i]+'</p>')
 if(p.path<0){const choose=control(p.level>=2?'Escolher '+name:'Libera no nível 2','branch',i);choose.disabled=p.level<2;area.append(choose)}
 else if(p.path===i)area.append(control('Aprimorar · '+p.depth+'/3','depth'))
 })
 if(p.path>=0){
 add('<hr><strong>TÉCNICA · NÍVEL 3</strong><p>Escolha permanente</p>')
 for(const i of [0,1]){
 const node=rules.node(p,i)
 if(p.tech==null||p.tech===i)add(row(node.name,rules.skillName(p,node.key)+' · '+node.effect,p.tech===i?'Ativa':'<button onclick="invoke(\'tech\','+i+')">Escolher</button>'))
 }
 }
 add('<hr><strong>PROGRESSÃO POR USO</strong>')
 rules.skills.forEach((v,i)=>add(row(v,'Grau '+rules.mastery(p,i)+' · '+p.practice[i]+' usos', '<progress value="'+p.practice[i]+'" max="'+(3*(rules.mastery(p,i)+1)**2)+'"></progress>')))
 }else if(j===2){
 add('<em>'+(rooms[p.room]??'Farol · Desafio')+' · '+Math.round(p.x)+', '+Math.round(p.y)+'</em><p>'+(f.raid?'Invasão nas cidades':'Próxima invasão')+' · '+f.remaining+' s</p><p>À noite, os monstros dos novos mapas dão XP extra. Pesque nos peixes, corte madeira nos troncos. Elimine todos os monstros da gruta para descer.</p>')
 area.append(control('Voltar ao bosque','road',0))
 rules.places.slice(0,8).forEach((v,i)=>{
 if(i===4)add('<hr><em>Alto risco · PvP e perda de 25% da essência, arredondada para cima. Saída pela borda oeste, x abaixo de −190.</em><br>')
 if(i===5)add('<hr>')
 area.append(control(v,'road',6+i))
 })
 }else if(j===3){
 add('<em>Temporada '+f.season+'</em><p>Elimine a equipe adversária em 3 minutos. Vitória +20 pontos, derrota −10. Desconexão por 6 s conta como eliminação.</p>')
 ;[1,2,5].forEach((v,i)=>area.append(control(v+'×'+v+' · '+f.queues[i]+'/'+2*v,'queue',v)))
 if(p.match)add('<p>Partida em curso · '+Math.ceil((f.end-state.now)/1000)+' s</p>')
 if(p.queue)area.append(control('Sair da fila','queue',0))
 add('<hr><strong>CLASSIFICAÇÃO</strong>')
 f.ranking.forEach((v,i)=>add(row((i+1)+' · '+v.name,v.wins+' vitórias',v.points+' pts')))
 }else if(j===4){
 const south=f.south
 if(south){
 add('<strong>⚑ Torre da Vigília · '+Math.ceil((south.end-state.now)/60000)+' min</strong>')
 add(row('Campos de Âmbar',south.owner||'Neutro',south.contested?'Disputa':south.attacker?south.attacker+' '+south.progress+'%':'450, 655'))
 add('<p>Domine a torre por 15 s sem rivais. Declare guerra para tomar uma torre ocupada. Torre sem disputa: +1 ponto a cada 30 s. Sem bônus de combate, coleta ou ouro.</p>')
 add('<strong>ROTAS DE SUPRIMENTO</strong><p>Retire uma carga em um posto e entregue no círculo da torre em 75 s: +2 pontos, mesmo sem controlar a torre. Uma guilda rival no círculo bloqueia a entrega. A carga se perde se você cair, sair da fronteira ou desconectar. A caravana PvE é separada.</p>')
 for(const route of south.routes||[]){
  const label=route.id==='north'?'A':'B'
  const waiting=Math.max(0,Math.ceil((route.readyAt-state.now)/1000))
  add(row(label+' · '+route.name,route.x+', '+route.y,route.occupied?'Em transporte':waiting?'Reposição em '+waiting+' s':'Disponível'))
  if(p.guild&&!south.load&&!route.occupied&&!waiting){
   const take=control('Retirar carga '+label,'southSupply',0,route.id)
   take.disabled=!!p.room||p.down||Math.hypot(route.x-p.x,route.y-p.y)>route.radius
   area.append(take)
  }
 }
 if(south.load){
  add('<p>Carga em mãos · '+Math.max(0,Math.ceil((south.load.expires-state.now)/1000))+' s restantes</p>')
  const give=control('Entregar na Torre','southSupply',0,'deliver')
  give.disabled=!!p.room||p.down||Math.hypot(450-p.x,655-p.y)>62
  area.append(give)
 }
 for(const a of south.scores)add(row(a.guild,'Campanha atual',a.points+' pts'))
 if(south.last)add('<p>Estandarte da última vitória · '+south.last+'</p>')
 const wins=state.realm.guilds.find(g=>g.name===p.guild)?.vigiliaWins
 if(wins)add('<p>⚑ Guilda Campeã · '+wins+' '+(wins===1?'vitória':'vitórias')+' da sua guilda. Distintivo visual junto ao nome dos membros.</p>')
 add('<hr>')
 }
 add('<p>Na Caldeira Rubra, permaneça 12 s sem rivais em um castelo. Declare guerra para tomar um castelo ocupado. A taxa é 5% das vendas, destinada ao fundador de um dos castelos por tipo de item.</p>')
 f.castles.forEach((s,i)=>add(row(i?'Baluarte Leste':'Baluarte Oeste',s||'Neutro',i?'110, 0':'−110, 0')))
 for(const g of state.realm.guilds)if(p.guild&&p.guild!==g.name){
 let war=f.wars.some(w=>w.includes(p.guild)&&w.includes(g.name))
 if(war)add('<p>⚔ Guerra com '+g.name+'</p>')
 else if(state.realm.guild?.leader)area.append(control('Declarar guerra a '+g.name,'war',0,g.name))
 }
 }else{
 add('<p>Escolha os painéis visíveis. Pressione I para reabrir.</p>')
 for(let [key,name] of [['footer','Chat'],['section','Missões'],['#map','Minimapa'],['#realmMenu','Atalhos'],['header','Local']]){
 let b=control(name);b.onclick=()=>{hud[key]=!hud[key];applyHud()};area.append(b)
 }
 add('<p>Escala da barra de habilidades</p><input id=barSize type=range min=65 max=125 value="'+(hud.scale||100)+'">')
 barSize.oninput=()=>{hud.scale=+barSize.value;applyHud()}
 const cameraOptions=document.createElement('div');cameraOptions.className='camera-options'
 const label=document.createElement('p');label.textContent='Câmera · roda do mouse sobre o mapa'
 cameraOptions.append(label)
 for(const zoom of cameraView.levels){
  const b=control(zoom===100?'Padrão (100%)':zoom+'%')
  b.type='button';b.dataset.cameraZoom=String(zoom)
  b.onclick=()=>setCameraZoom(zoom)
  cameraOptions.append(b)
 }
 area.append(cameraOptions);syncCameraOptions()
 }
}
const hud=JSON.parse(localStorage.hud||'{}')
function syncCameraOptions(){
 for(const b of document.querySelectorAll('[data-camera-zoom]')){
  const selected=+b.dataset.cameraZoom===cameraView.normalize(hud.cameraZoom)
  b.classList.toggle('on',selected);b.setAttribute('aria-pressed',String(selected))
 }
}
function setCameraZoom(zoom){
 const selected=cameraView.normalize(zoom)
 if(selected===cameraView.normalize(hud.cameraZoom))return false
 hud.cameraZoom=selected
 localStorage.hud=JSON.stringify(hud)
 syncCameraOptions()
 return true
}
function applyHud(){
 for(let key of ['footer','section','#map','#realmMenu','header'])document.querySelector(key).hidden=!!hud[key]
 north.hidden=!!hud['#map']
 bar.style.zoom=(hud.scale||100)/100;localStorage.hud=JSON.stringify(hud)
}
const terrain=[
 ['#235743','#3b8161','#91cf5f'],['#aa683b','#d99f5f','#ffe29a'],['#86bcd1','#b9e2f1','#faffff'],['#402850','#694178','#de87ef'],['#421f2c','#743f40','#ff6a24'],['#39414f','#59636a','#91eddf'],['#342841','#533567','#b376ff'],['#282230','#4a3549','#ffac4a'],['#24354c','#56647a','#c4bb9a']]
function wildFloor(i){
 const a=canvas(1500,1100),[low,mid,high]=terrain[i];c.translate(750,550)
 box(-750,-550,1500,1100,low)
 for(let y=-210;y<211;y+=6)for(let x=-360;x<361;x+=6){
 let edge=Math.abs(x)>225||Math.abs(y)>126
 box(x,y,6,6,edge?low:mid)
 if(!edge){
 box(x+R(4),y+R(5),R(4)+1,1,R(4)?low+'44':high+'99')
 if(i>=5){box(x,y,6,1,'#21142733');box(x,y,1,6,'#21142733')}
 }
 }
 for(let j=0;j<260;j++){
 let x=R(530)-265,y=R(345)-172
 if(Math.abs(x)<228&&Math.abs(y)<130)continue
 oval(x,y,8+R(9),5+R(5),'#0b152853');oval(x,y-3,8,5,mid)
 box(x-6,y-6,7,2,high)
 }
 if(i===8||i===4){
 for(let x of (i===8?[0]:[-110,110])){
 c.strokeStyle=high;c.lineWidth=2
 for(let n of [48,53]){c.beginPath();c.arc(x,0,n,0,7);c.stroke()}
 }
 }
 return a
}
function wildObjects(){
 const i=p.room-6,f=terrain[i][2]
 const decor=[]
 for(let x=-215;x<=220;x+=43)for(let y of [-132,132]){
 decor.push({x,y,paint(u,v){
 if(i===0||i===2){paintTree(u,v);if(i===2)glow(u,v-37,36,'#e9ffffbc')}
 else if(i===1){
 box(u-4,v-36,9,36,'#216347');box(u-11,v-16,24,5,'#327552');box(u-11,v-26,5,12,'#429759');box(u+9,v-24,5,12,'#379353')
 }else{
 for(let n=-10;n<=10;n+=10){let h=n===0?37:22;box(u+n-4,v-h,9,h,ink);box(u+n-2,v-h,5,h-5,f)}
 glow(u,v-20,26,f+'80')
 }
 }})
 }
 if(i===4)for(let flag of state.front.flags)decor.push({...flag,paint(u,v){
 box(u,v-53,4,53,gold);box(u+4,v-50,24,18,'#a12734')
 title(u,v-60,(state.front.castles[flag.i]||'Neutro')+' '+Math.floor(flag.ticks/2.4)+'%',gold)
 }})
 return decor
}
function adorn(a,pose=null,step=null,seated=false){
 if(a.race<2&&!pose&&a.facing<-.7&&a.facing> -2.5){
 box(-5,-19,11,8,rules.wardrobe.hue(a,'h')||rules.hair[a.hair]);box(-3,-13,7,2,'#211c38')
 }
 if(!a.pack)return
 for(const item of rules.loadout(a).equipped){
 const o=a.visual?.[item.slot]?{...item,...a.visual[item.slot]}:item
 if(o.hide)continue
 const color=rules.palette[o.rank],edge=['#38ceac','#fa713e','#ab74ff'][o.set]
 switch(o.slot){
 case 0:
 box(6,-21,7,13,'#00000000')
 if(o.kind===2){for(let j=0;j<16;j++)box(8+Math.round(Math.sin(j/5)*4),-20+j,1,1,color);box(8,-20,1,16,edge)}
 else {box(8,-21,2,15,color);box(7,-10,5,2,edge)
 if(o.kind===1)box(6,-19,7,5,edge)
 if(o.kind===4)oval(9,-21,3,3,edge)}
 if(o.plus>0)glow(9,-17,8,color+'aa');refineGlow(o.plus);legendGlow(a);break
 case 1:box(-6,-23,13,4,color);box(-7,-20,15,1,edge);box(0,-24,2,5,edge);break
 case 2:box(-4,-12,9,5,color);if(pose?.back){box(-3,-11,7,1,edge);box(0,-10,1,3,ink)}else{box(-3,-11,7,3,edge);box(0,-12,1,4,gold)}break
 case 3:for(let x of [-7,5])box(x,-9,3,3,color);break
 case 4:if(a.race===3&&!seated){box(-5,-5,2,2,color);box(4,-5,2,2,color);glow(0,-4,6,edge+'66');break}for(let [i,x] of [-5,2].entries()){const leg=step?.legs[i];box(x+Math.round((leg?.swing||0)*(pose?Math.abs(Math.cos(pose.facing)):1)),-3+Math.round((leg?.swing||0)*(pose?Math.sin(pose.facing)*.65:0))-(leg?.lift||0),4,2,color)}break
 case 5:if(!pose?.back){oval(-6,-7,1,1,edge);glow(-6,-7,4,color)}break
 }
 }

}
function beast(a,x,y,t){
 const f=terrain[a.room-6][2],body=terrain[a.room-6][0]
 oval(x,y,16,5,'#08122088')
 let jump=Math.round(Math.sin(t/130+a.x)*2)
 y+=jump
 if(a.room>=11){
 sentinel(a,x,y);return
 }
 for(const j of [-1,1]){
 let u=x+j*9
 box(u-4,y-12,8,11,ink);box(u-3,y-6+j*jump,6,4,body)
 if(a.room===7||a.room===10){
 for(let k=0;k<12;k++)box(u+j*k-3,y-18-k,6,10-k/2,ink)
 }else{
 for(let k=0;k<10;k++)box(u-4+Math.round(k*j/3),y-17-k,8-Math.floor(k/1.5),8,ink)
 }
 box(u-2,y-23,4,7,f)
 }
 oval(x,y-12,15,12,ink);oval(x,y-13,12,9,body)
 for(const j of [-1,1]){
 box(x+j*6-3,y-15,6,3,f);box(x+j*6,y-15,2,2,'white')
 box(x+j*3,y-7,2,3,'#ffd89b')
 }
 if(a.room===8)oval(x,y-9,4,3,'#7fb8cd')
 if(a.room===9)glow(x,y-12,21,'#de87ef99')
 box(x-14,y-34,28,4,ink);box(x-13,y-33,Math.ceil(26*a.h/a.max),2,'#ff6755')
}
