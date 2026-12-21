function vigiliaPanel(){
 popup.replaceChildren()
 const close=node(popup,'button','✕')
 close.type='button'
 close.setAttribute('aria-label','Fechar Vigília Viva')
 close.onclick=closePanel
 node(popup,'b','Vigília Viva')
 node(popup,'p','Três formas de participar dos acontecimentos de Éldor.')
 const activities=[
  ['Caravanas de Âmbar','PvE aberto · nível 3','Escolte o comboio ou ajude no resgate. A guerra de guildas não é obrigatória.',()=>panel(16)],
  ['Torre da Vigília','Guerra opcional','Uma torre e duas rotas. Sua guilda pode participar sem reunir um exército.',()=>{panel(9);journey(4)}],
  ['Farol em modo Desafio','PvE instanciado · solo ou até 3','Conclua a expedição normal e procure Lia. As regras do desafio mudam a cada semana.',()=>{panel(4);storyPanel(2)}]
 ]
 for(const [name,label,explain,go] of activities){
  const card=node(popup,'div',null,'codexCard')
  node(card,'strong',label)
  node(card,'h3',name)
  node(card,'p',explain)
  const button=node(card,'button','Abrir '+name,'story-action')
  button.type='button';button.onclick=go
 }
 const back=node(popup,'button','Voltar a Cidades','story-action')
 back.type='button';back.onclick=()=>panel(8)
}
