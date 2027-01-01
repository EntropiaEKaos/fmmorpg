const collectionCheck=done=>done?'✓':'◇'
function collectionPanel(){
 const a=state.collection
 if(!a)return closePanel()
 popup.replaceChildren()
 const close=node(popup,'button','✕');close.type='button';close.setAttribute('aria-label','Fechar Coleções');close.onclick=closePanel
 node(popup,'b','Coleções de Éldor')
 node(popup,'p','O álbum aproveita seus registros do mapa e do bestiário. Os troféus são cosméticos e ficam no seu herói.')
 function card(title,checks,reward,label,go){
  const card=node(popup,'div',null,'codexCard')
  node(card,'h3',title)
  checks.forEach(text=>node(card,'p',text))
  node(card,'p',reward)
  if(label){const b=node(card,'button',label,'story-action');b.type='button';b.onclick=go}
 }
 card('Cartógrafo de Éldor',[
  collectionCheck(a.landmarks)+' Entregue Marcos de Éldor à Maia',
  ...a.hunt.map(h=>collectionCheck(h.count>=h.goal)+' '+h.name+' · '+h.count+' / '+h.goal)
 ],(a.corcel?'Desbloqueado':'Recompensa')+': Manto do Cartógrafo, um visual do Corcel.','Abrir Estábulo',()=>{panel(8);city(4)})
 card('Luzes do Farol',[
  collectionCheck(a.farol[0])+' Vença Tempestade de Aster no Desafio normal',
  collectionCheck(a.farol[1])+' Vença Focos da Vigília no Desafio normal'
 ],(a.lantern?'Desbloqueada':'Recompensa')+': Lanterna Azul do Farol, disponível em qualquer pedestal livre da sua galeria.','Abrir Imóveis',()=>{panel(8);city(6)})
 card('Diário de desafio',[
  collectionCheck(a.veteran[0])+' Vença Ritual da Centelha no Veterano',
  collectionCheck(a.veteran[1])+' Vença Focos Errantes no Veterano',
  collectionCheck(a.mountRank===4)+' Vínculo com o Corcel · '+a.mountRank+' / 4',
  collectionCheck(a.crypt)+' Vença a Cripta e obtenha Vigia das Raízes'
 ],'As marcas acima enfeitam o álbum; não dão bônus adicionais.')
 const postal=state.library?.postcards
 if(postal)card('Caderneta de Postais',[postal.items.length+'/6 capitais carimbadas'],postal.title?'Título Mensageiro de Éldor conquistado.':'Visite postos de correio nas capitais. Título exclusivamente cosmético.','Abrir caderneta',()=>libraryJournal())
 const back=node(popup,'button','Voltar ao Diário','story-action');back.type='button';back.onclick=()=>panel(10)
}
