// A common entry point; each destination reads its own authoritative game state.
function companhiasPanel(){
 popup.replaceChildren()
 const close=node(popup,'button','✕')
 close.type='button'
 close.setAttribute('aria-label','Fechar Companhias de Éldor')
 close.onclick=closePanel
 node(popup,'b','Companhias de Éldor')
 node(popup,'p','Encontre companhia, explore a Cripta e guarde suas conquistas.')
 for(const [id,label,name,detail] of [
  [19,'SOCIAL','Mural de grupos','Abra um grupo para o Farol ou a Cripta. Combine quem vai e confirme o preparo.'],
  [20,'EXPEDIÇÃO','Cripta das Raízes','Enfrente dois guardiões. Aprenda a rota solo ou leve até dois aliados.'],
  [21,'ÁLBUM DO HERÓI','Coleções e conquistas','Veja os marcos de Éldor e os troféus cosméticos que seu herói já encontrou.']
 ]){
  const card=node(popup,'div',null,'codexCard')
  node(card,'strong',label)
  node(card,'h3',name)
  node(card,'p',detail)
  const button=node(card,'button','Abrir '+name,'story-action')
  button.type='button'
  button.onclick=()=>panel(id)
 }
 const back=node(popup,'button','Voltar a Cidades','story-action')
 back.type='button'
 back.onclick=()=>panel(8)
}
