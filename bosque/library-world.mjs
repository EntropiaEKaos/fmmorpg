// Biblioteca Viva: textos, lugares e respostas são autoridade do servidor.
// Apenas livros próximos e metadados de exemplares descobertos chegam ao cliente.
import {createHash} from 'node:crypto'
export const RANGE=62,SIGHT=520
const fold=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/[^\p{L}\d]+/gu,' ').trim()
const ink=['âmbar','cobre','marfim','cedro','vidro','basalto','safira','prata']
const terms=['viajante','escutar','memória','maré','guardar']
const glyphs=['⟐7','∿2','⌁9','⊙4','◇6']
const choose=(seed,key,list)=>list[createHash('sha256').update(seed+':'+key).digest().readUInt32BE(0)%list.length]
const book=(id,room,x,y,place,title,author,kind,pages)=>({id,room,x,y,place,title,author,kind,pages})
const B=[
 book('aur-1',17,-65,54,'Aurévia · Praça do Sol','O juramento das seis cidades','Cartógrafa Lídia','Crônica',[
  'Quando os antigos portões ruíram, seis cidades ergueram lanternas em suas praças. Cada povo guardou um ofício e prometeu não fechar seus caminhos aos viajantes. Aurévia guardou a moeda e o juramento, Lunargenta a memória, Karn-Dhur o ferro, Ondália a maré, Arborália a semente e Nimbária o céu.',
  'Uma página foi arrancada do tratado. Na margem resta o selo do Sol: {sol}. Dizem que o restante foi dividido entre a forja e as raízes; procure o catálogo da Biblioteca Perdida.']),
 book('aur-2',17,65,54,'Aurévia · Praça do Sol','Pão, ouro e a ponte','Mestre Olavo','Crônica',[
  'A primeira ponte de Aurévia não foi paga em moedas, mas em sacos de farinha, tábuas e horas de trabalho. Quem a atravessava devia deixar uma história ao pedreiro.',
  'Hoje os mercadores pesam o ouro; os bibliotecários pesam histórias. Nenhuma balança mede a saudade de quem partiu.']),
 book('lua-1',18,-65,54,'Lunargenta · Praça da Lua','A astronomia da água','Sábia Elune','Tratado',[
  'O lago de Lunargenta parece imóvel, mas cada estrela nele se desloca quando o vento muda. Os observadores das nuvens juram que a lua também pode ser uma bússola.',
  'Não confunda o reflexo com a estrela. O reflexo ensina onde você está; a estrela ensina para onde ir.']),
 book('lua-2',18,65,54,'Lunargenta · Praça da Lua','As cartas de Aelwyn','Copista do Observatório','Crônica',[
  'A Última Oráculo não profetizava datas. Dizia que existem decisões que deixam cicatrizes no mundo, e decisões que apagam cicatrizes.',
  'Seu maior receio era que os reis confundissem conhecimento com direito de possuir o futuro. Nesta biblioteca, sua carta é lida em voz alta a cada eclipse.']),
 book('for-1',19,-65,54,'Karn-Dhur · Pátio da Bigorna','O terceiro golpe','Aprendiz de Durgan','Grimório',[
  'Durgan ensina que o primeiro golpe dá forma e o segundo dá força. O terceiro não toca o ferro: é o silêncio que revela se a lâmina está pronta.',
  'No verso do velho tratado, o selo da Forja responde por {forja}. As páginas do juramento foram divididas para impedir que uma única cidade controlasse o arquivo.']),
 book('for-2',19,65,54,'Karn-Dhur · Pátio da Bigorna','Canções da pedra','Mineira Bruni','Diário',[
  'A mina cantou três noites antes do desabamento. Não era um monstro: eram as vigas pedindo descanso. Agora os mineiros conhecem a diferença entre o gemido da madeira e o suspiro de uma caverna.',
  'Os túneis de Éldor preservam vozes mais velhas que as cidades. Escute antes de bater.']),
 book('mar-1',20,-65,54,'Ondália · Ilha do Farol','As três vozes do mar','Capitão Coral','Diário',[
  'A primeira voz foi encontrada inscrita na madeira de um navio sem tripulação. O escriba tentou traduzi-la para nossa língua: {mar}.',
  'A segunda voz repousa em Atlan, a terceira entre as conchas de um povo que guarda palavras dentro de pérolas. A maré nunca repete exatamente o que escuta.']),
 book('mar-2',20,65,54,'Ondália · Ilha do Farol','A carta que não chegou','Marinheira Joana','Crônica',[
  'Um mensageiro saiu para cumprir a última travessia da estação. A carta chegou seca, dentro de uma concha; do mensageiro não houve sinal.',
  'Na concha lia-se apenas: não procure aquele que se perdeu; procure o caminho que ele deixou.']),
 book('raiz-1',21,-65,54,'Arborália · Coração do Carvalho','Raízes do tratado','Guardião do Carvalho','Crônica',[
  'A árvore nunca pediu uma muralha. Seus guardiões prometeram cuidar dos caminhos e só cortar os galhos que a tormenta derrubasse.',
  'Na raiz mais antiga repousa o selo das Raízes: {raiz}. O juramento só permanece inteiro quando o Sol, o Ferro e a Semente se encontram.']),
 book('raiz-2',21,65,54,'Arborália · Coração do Carvalho','Herbário das despedidas','Druida Íria','Tratado',[
  'As folhas prateadas recolhidas após o anoitecer guardam menos seiva, mas mais perfume. Os druidas as entregam a quem parte para que o caminho de volta conserve um cheiro familiar.',
  'Não arranque a planta inteira. Um bosque inteiro termina quando cada viajante leva uma raiz.']),
 book('ceu-1',22,-65,54,'Nimbária · Terraço do Planetário','O céu em pedaços','Ilyon, o Astrônomo','Tratado',[
  'O mundo não termina na última nuvem: as pedras suspensas seguem correntes que os mapas antigos não desenham. Meça o vento, observe a sombra e tenha paciência.',
  'Vi uma estrela cair para cima. Até hoje, não sei se ela voltou para casa ou encontrou outra lei.']),
 book('ceu-2',22,65,54,'Nimbária · Terraço do Planetário','Vigília dos que esperam','Escriba de Orvalho','Crônica',[
  'Quando Vaelkor apareceu aos viajantes, ninguém sabia se o primeiro guardião voltara para reparar uma dívida ou cobrar uma promessa.',
  'As estrelas não respondem a essa pergunta. Mesmo assim, todas as noites alguém sobe ao terraço e espera.']),
 book('bosque',0,75,126,'Bosque de Éldor','Manual de um viajante','Kael, o Sem Destino','Diário',[
  'Não confie em mapas que nunca foram molhados. Se a estrada sumir, observe o musgo, a subida e as pegadas. Trate os desconhecidos como quem pode indicar o caminho.',
  'Não é preciso ser escolhido por um rei para deixar uma história em Éldor. Basta voltar e contá-la.']),
 book('perdida-1',0,-620,7712,'Biblioteca Perdida · Marca-Página','Catálogo dos três selos','Irmã Vírgula','Grimório',[
  'Um leitor fiel acompanha a ordem em que amanhece o mundo: SOL, FORJA, RAÍZES. Cada guardião escreveu uma palavra distinta na cópia de seu tratado.',
  'Há uma estante de pedra perto da vila Marca-Página. Quem reuniu as três palavras pode sussurrá-las na ordem indicada. O arquivo ouvirá quem leu as páginas, não quem apenas adivinhou.']),
 book('perdida-2',0,-500,7712,'Biblioteca Perdida · Marca-Página','O livro que morde','Ponto','Diário',[
  'Encontrei um volume que fugiu de sua estante. As dobradiças eram dentes; a capa respirava. Fiquei três horas procurando a última página antes de perceber que ela me procurava.',
  'Se alguém perguntar, o livro escapou sozinho. Não conte à Irmã Vírgula.', 'O volume encontrou uma parede falsa nas ruínas da Biblioteca Perdida. Depois de abrir a Estante dos Três Selos, procure a inscrição de pedra ao lado da antiga estante. Ela indica a palavra da passagem.']),
 book('centeio',0,-620,1412,'Campos de Centeio · Espiga Alta','Calendário de Firmina','Dona Firmina','Tratado',[
  'As chuvas e a lua dividem nossas colheitas. Quando os campos se enchem de espantalhos, deixamos um pão junto à janela em memória dos que nunca regressaram.',
  'O espantalho com chapéu azul não estava ali ontem. Talvez o Tio Zeca tenha razão.']),
 book('bambu',0,-3620,1412,'Floresta de Bambu · Nó-de-Bambu','A cortesia da espada','Ancião do Nó','Tratado',[
  'O bambu dobra antes de romper. Quem aprende a lutar sem escutar o inimigo conhece apenas metade da arte.',
  'Os viajantes que procuram mestres devem deixar a pressa na primeira ponte.']),
 book('lotus',0,-5620,1412,'Lago dos Nenúfares · Vila-Lótus','O jardim sem dono','Jardineira Mei','Crônica',[
  'Houve uma disputa pelas flores do lago até que o jardineiro de ambos os lados pediu que ninguém colhesse a primeira flor da estação.',
  'Ainda hoje ela nasce livre. A vila celebra um acordo que não precisava de assinatura.']),
 book('atlan',30,220,755,'Ruínas de Atlan','O diário salgado','Explorador sem nome','Diário',[
  'A cidade de Atlan afundou antes da memória de nossos avós. Nas pedras encontrei uma fenda que não enche de água a boca do mergulhador.',
  'A segunda voz tem sentido de {atlan}. Abaixo dos arcos, os habitantes do abismo anotam o resto em glifos.']),
 book('deep',70,65,-1052,'Profundezas · Vila Candeia','Livro das escoras','Capataz Candeia','Diário',[
  'A vila dorme perto de uma pedra que brilha sem brasa. Os primeiros exploradores seguiram raízes impossíveis até um lago onde o sol nunca chegou.',
  'Hoje contamos cada escora ao entrar e cada companheiro ao sair. Nada nas profundezas vale uma vida.']),
 book('umbra',60,610,-390,'Submundo · Biblioteca dos Nomes','Registro dos esquecidos','Escrivão sem rosto','Grimório',[
  'Um nome não é a pessoa que o carrega. É a marca que permite aos vivos chamar de volta uma lembrança. O Tribunal pesará aqueles que tentam comprar um nome com ouro.',
  'Nos intervalos entre as procissões, os tomos guardam nomes que a tinta não sabe escrever.']),
 book('abyss-1',90,-115,65,'Nhal’Veth · Santuário','Regra da terceira voz','Nhaari','Manuscrito',[
  'A primeira voz vem da superfície. A segunda, das ruínas. A última, da biblioteca das conchas. Compare as traduções dos três registros; diga-as juntas ao relicário do Santuário.',
  'Não se deve arrancar a memória de uma pérola. A língua Nhar-Ssil não pertence a quem coleciona seus signos, mas a quem aprende a escutar.']),
 book('abyss-2',90,585,455,'Nhal’Veth · Biblioteca das Conchas','Fragmento de pérola','Orr-Meth','Manuscrito',[
  '⌁9 · ◇6 · ⊙4. Leitura: {line1}.',
  'Terceira voz: {glyph}. Leitura parcial: {partial}. Esta pérola só pode ser lida de verdade por quem aprendeu seus signos.']),
 book('abyss-3',90,10,395,'Nhal’Veth · Fossa do Último Suspiro','O eco sem rosto','Vael-Ssur','Manuscrito',[
  '⊙4 · ◇6 · ⌁9. Leitura: {line2}.',
  'O Leviatã Sem Voz guarda o silêncio. Não é possível saber se ele escuta a maré ou se a maré escuta seu coração.'])
]
const puzzles=[
 {id:'selo',room:0,x:-560,y:7580,place:'Biblioteca Perdida · Marca-Página',title:'Estante dos Três Selos',kind:'Relicário',need:['aur-1','for-1','raiz-1','perdida-1'],hints:'Reúna as páginas do juramento e o catálogo. Diga três palavras na ordem ensinada.',reward:[400,1000]},
 {id:'mares',room:90,x:-80,y:-95,place:'Nhal’Veth · Santuário',title:'Relicário das Três Vozes',kind:'Relicário',need:['mar-1','atlan','abyss-1','abyss-2'],hints:'As palavras estão em Ondália, Atlan e Nhal’Veth. Aprenda todos os cinco signos e leia os registros.',reward:[500,1400],language:true}
]
export const placements=[...B,...puzzles].map(({id,room,x,y,place,kind})=>({id,room,x,y,place,kind}))
const byId=new Map(B.map(b=>[b.id,b])),byPuzzle=new Map(puzzles.map(b=>[b.id,b]))
// Aurora de Éldor: a rota percorre livros reais e fogos de memória, renovada às segundas UTC.
const WEEK=604800000
export const auroraWeek=t=>Math.floor((t+3*86400000)/WEEK)
const auroraSites=['bosque','centeio','bambu','lotus'].map((bookId,i)=>{
 const b=byId.get(bookId)
 return {id:'aurora-light-'+i,bookId,room:b.room,x:b.x+94,y:b.y,place:b.place,title:b.title,kind:'Aurora'}
})
export const auroraGuide={id:'aurora-guide',room:0,x:75,y:220,kind:'Aurora',title:'Lanterna da Aurora'}
export const auroraPlacements=[auroraGuide,...auroraSites]
export const auroraRoute=t=>Array.from({length:3},(_,i)=>auroraSites[((auroraWeek(t)%4)+4+i)%4])
const auroraStatus=(p,t)=>{
 const week=auroraWeek(t),old=p.auroraJourney||{},same=old.week===week
 const route=auroraRoute(t),n=same?Math.min(3,Math.max(0,Number.isInteger(old.n)?old.n:0)):0
 const complete=Math.max(0,Number.isInteger(old.complete)?old.complete:0)
 return {week,route,n,started:same&&old.started===true,claimed:same&&old.claimed===true,complete,title:complete>=3}
}
// Caderneta de Postais: seis estações físicas permanentes, sem prêmio econômico.
export const postcardPlacements=[
 ['sol',17,0,132,'Aurévia','☀','#dcb765','Pontes douradas','Nas pontes de Aurévia, cada arco guarda a memória de um viajante.'],
 ['lua',18,0,132,'Lunargenta','☾','#aeb9ec','Reflexo lunar','A lua pinta de prata as águas tranquilas antes de cada partida.'],
 ['forja',19,0,132,'Karn-Dhur','⚒','#ec956d','Coração de ferro','As bigornas cantam e as pedras ecoam os nomes de antigos artesãos.'],
 ['mar',20,0,132,'Ondália','≈','#67c3d1','Vento salgado','Os navegadores deixam uma promessa junto ao farol antes de cruzar o mar.'],
 ['raiz',21,0,132,'Arborália','❧','#83c99c','Folha eterna','Sob o carvalho, raízes lembram passos mesmo depois que a trilha some.'],
 ['ceu',22,-130,-80,'Nimbária','✧','#c0a6ef','Acima das nuvens','O céu guarda pequenas ilhas de pedra, onde cada amanhecer parece um primeiro voo.']
].map(([id,room,x,y,place,icon,color,title,story])=>({id:'postal-'+id,room,x,y,place,icon,color,title,story,kind:'Postal'}))
const postcardInfo=({id,place,icon,color,title,story})=>({id,place,icon,color,title,story})
const postcardIds=p=>new Set((Array.isArray(p.postcardAlbum)?p.postcardAlbum:[]).filter(id=>postcardPlacements.some(o=>o.id===id)))
// Chamber is intentionally absent from public atlas and accessible only through the authenticated gate.
export const ARCHIVE_ROOM=23
export const archivePlacements=[
 {id:'archive-inscription',room:0,x:-485,y:7580,kind:'Inscrição',title:'Inscrição das Ruínas'},
 {id:'archive-gate',room:0,x:-680,y:7580,kind:'Passagem',title:'Passagem do Arquivo'},
 {id:'archive-exit',room:ARCHIVE_ROOM,x:-165,y:0,kind:'Passagem',title:'Voltar às ruínas'},
 {id:'archive-relic',room:ARCHIVE_ROOM,x:0,y:-72,kind:'Relíquia',title:'Lanterna das Memórias'},
 {id:'archive-west',room:ARCHIVE_ROOM,x:-110,y:57,kind:'Selo',title:'Selo do Sol'},
 {id:'archive-east',room:ARCHIVE_ROOM,x:110,y:57,kind:'Selo',title:'Selo das Raízes'}
]
const archive=Object.fromEntries(archivePlacements.map(o=>[o.id,o]))
export const libraryAccess=p=>Array.isArray(p.library?.solved)&&p.library.solved.includes('selo')&&p.libraryChain?.gate===true
export const isLibrary=op=>['libraryOpen','libraryRecall','librarySolve'].includes(op)
export function livingLibrary({data,earn,save,stop=()=>{},players=new Map(),account=()=>null,persist}){
 const seed=String(data.riddles?.seed??'eldor')
 const sol=choose(seed,'sol',ink),forja=choose(seed,'forja',ink.filter(w=>w!==sol))
 const words={sol,forja,raiz:choose(seed,'raiz',ink.filter(w=>w!==sol&&w!==forja)),mar:choose(seed,'mar',terms),atlan:choose(seed,'atlan',terms)}
 const third=choose(seed,'third',glyphs);words.glyph=third
 const answers={selo:[words.sol,words.forja,words.raiz].map(fold).join(' '),mares:[words.mar,words.atlan,terms[glyphs.indexOf(third)]].map(fold).join(' ')}
 const attempts=new WeakMap(),seals=new Map()
 const gateWord=choose(seed,'archive-gate',ink)
 const progress=p=>({read:[...new Set((Array.isArray(p.library?.read)?p.library.read:[]).filter(id=>byId.has(id)))],solved:[...new Set((Array.isArray(p.library?.solved)?p.library.solved:[]).filter(id=>byPuzzle.has(id)))]})
 const known=(p,g)=>Array.isArray(p.abyssWords?.heard)&&p.abyssWords.heard.includes(g)
 const fluent=p=>glyphs.every(g=>known(p,g))
 const free=p=>!p.down&&!p.out&&!p.match&&!p.aloft&&!p.rowing&&p.hp>0
 const close=(p,b,range)=>free(p)&&p.room===b.room&&Math.hypot(p.x-b.x,p.y-b.y)<=range
 const metadata=({id,title,author,kind,place})=>({id,title,author,kind,place})
 const render=(p,b)=>({...metadata(b),pages:b.pages.map(s=>s.replace(/\{(\w+)\}/g,(_,key)=>key==='partial'?known(p,third)?terms[glyphs.indexOf(third)]:'???':key==='line1'||key==='line2'?(key==='line1'?[2,4,3]:[3,4,2]).map(i=>known(p,glyphs[i])?terms[i]:'???').join(' · '):words[key]||'???')),language:b.id.startsWith('abyss-')})
 const chain=p=>({inscription:p.libraryChain?.inscription===true,gate:libraryAccess(p),relic:p.libraryChain?.relic===true,twin:p.libraryChain?.twin===true})
 const begun=p=>progress(p).solved.includes('selo')&&progress(p).read.includes('perdida-2')
 const sealActive=(id,t)=>{const seat=seals.get(id);return seat&&seat.until>t&&playersHas(seat.hero)&&seat.hero.last>=t-4000&&close(seat.hero,archive[id],RANGE)&&libraryAccess(seat.hero)&&chain(seat.hero).relic?seat:null}
 const playersHas=p=>[...players.values()].includes(p)
 const award=(p,key,g,xp)=>{if(chain(p)[key])return false;(p.libraryChain??={})[key]=true;p.gold+=g;earn(p,xp);return true}
 function archiveAction(p,a,t){
  const o=Object.hasOwn(archive,a.id)?archive[a.id]:null
  if(!o||!close(p,o,RANGE))return {note:'Aproxime-se do objeto.'}
  const z=chain(p)
  if(o.id==='archive-inscription'){
   if(!begun(p))return {note:'A estante e o relato perdido ainda guardam a chave.'}
   ;(p.libraryChain??={}).inscription=true;save(p);stop(p)
   return {book:{id:o.id,title:o.title,kind:o.kind,place:'Biblioteca Perdida',author:'Guardião sem nome',pages:['A parede falsa está a oeste. A palavra selada é '+gateWord+'.','No arquivo, uma luz espera por quem chegou. Depois dela, dois leitores devem ativar selos opostos e permanecer juntos na câmara.']}}
  }
  if(o.id==='archive-gate'){
   if(!begun(p)||!z.inscription)return {note:'Leia o relato e a inscrição antes de procurar a passagem.'}
   if(a.op==='librarySolve'&&!z.gate){
    if(typeof a.answer!=='string'||a.answer.length>96)return {note:'Digite a palavra da inscrição.'}
    if(t-(attempts.get(p)??-Infinity)<5000)return {note:'A passagem pede silêncio por cinco segundos.'}
    attempts.set(p,t);if(fold(a.answer)!==fold(gateWord))return {note:'A pedra permanece imóvel.'}
    ;(p.libraryChain??={}).gate=true
   }
   if(libraryAccess(p)){p.room=ARCHIVE_ROOM;p.x=-145;p.y=0;p.queue=0;p.hot=null;p.summon=null;p.target=null;stop(p);save(p);return {note:'O Arquivo Velado abriu suas portas.',close:true}}
   return {altar:{id:o.id,title:o.title,hints:'Diga a palavra encontrada na inscrição de pedra.',solved:false,ready:true,read:1,total:1,reward:[0,0],gate:true}}
  }
  if(o.id==='archive-exit'){
   p.room=0;p.x=archive['archive-gate'].x+40;p.y=archive['archive-gate'].y;stop(p);save(p);return {note:'Você voltou às ruínas.',close:true}
  }
  if(!z.gate)return {note:'O arquivo não reconhece este leitor.'}
  if(o.id==='archive-relic'){
   stop(p)
   if(!award(p,'relic',300,750))return {note:'A Lanterna das Memórias já faz parte da sua coleção.'}
   save(p);return {note:'Lanterna das Memórias · relíquia única conquistada! +300 ouro · +750 XP.'}
  }
  if(!z.relic)return {note:'Encontre a Lanterna das Memórias antes de tocar os selos.'}
  stop(p);seals.set(o.id,{hero:p,until:t+20000})
  const other=sealActive(o.id==='archive-west'?'archive-east':'archive-west',t)
  if(!other||other.hero.id===p.id||account(p)&&account(p)===account(other.hero))return {note:'Selo aceso por 20 segundos. Um segundo leitor, em outra conta/sessão, deve tocar o outro selo enquanto você permanece aqui.'}
  const first=award(p,'twin',450,1000),second=award(other.hero,'twin',450,1000)
  seals.clear()
  if(first||second){if(persist)persist();else{save(p);save(other.hero)}}
  return {note:first?'Selo da Concórdia · relíquia dupla! +450 ouro · +1000 XP.':second?'Você ajudou seu companheiro a conquistar o Selo da Concórdia.':'Os dois leitores já possuem a relíquia.'}
 }
 function postcardAction(p,a){
  if(a.op!=='libraryOpen')return {note:'Visite o posto de correio para carimbar o postal.'}
  const o=postcardPlacements.find(v=>v.id===a.id)
  if(!o||!close(p,o,RANGE))return {note:'Aproxime-se do posto de correio.'}
  const ids=postcardIds(p);stop(p)
  if(!ids.has(o.id)){ids.add(o.id);p.postcardAlbum=[...ids];if(ids.size===postcardPlacements.length)p.postcardTitle=true;save(p)}
  return {postcard:postcardInfo(o),note:ids.size===postcardPlacements.length?'Caderneta completa! Título: Mensageiro de Éldor.':'Postal carimbado · '+ids.size+'/6'}
 }
 function auroraAction(p,a,t){
  if(a.op!=='libraryOpen')return {note:'Toque ou pressione P junto à lanterna.'}
  const site=auroraPlacements.find(z=>z.id===a.id)
  if(!site||!close(p,site,RANGE))return {note:'Aproxime-se da lanterna da Aurora.'}
  const v=auroraStatus(p,t)
  const update=(extra)=>{p.auroraJourney={week:v.week,n:v.n,started:v.started,claimed:v.claimed,complete:v.complete,...extra};save(p)}
  stop(p)
  if(site.id==='aurora-guide'){
   if(!v.started){update({started:true});return {note:'Aurora de Éldor iniciada! Abra o Diário de leitura para descobrir a primeira pista.'}}
   if(v.claimed)return {note:'A Aurora desta semana já foi celebrada. Volte na segunda-feira UTC.'}
   return {note:'Aurora: '+v.n+'/3 chamas. Veja a pista no Diário de leitura.'}
  }
  if(!v.started)return {note:'Acenda primeiro a Lanterna da Aurora no Bosque de Éldor.'}
  if(v.claimed)return {note:'Você já completou a Aurora desta semana.'}
  if(v.route[v.n]?.id!==site.id)return {note:'Siga a pista atual no Diário de leitura.'}
  if(!progress(p).read.includes(site.bookId))return {note:'Leia o livro próximo ao fogo para conhecer a sua memória.'}
  const n=v.n+1
  if(n<3){update({n});return {note:'Chama da memória acesa! '+n+'/3. Uma nova pista apareceu no diário.'}}
  const complete=v.complete+1
  // Registro e recompensa são persistidos juntos; somente a primeira conclusão semanal.
  p.gold+=120;earn(p,250);if(complete>=3)p.auroraTitle=true;update({n,claimed:true,complete})
  return {note:'Aurora concluída! +120 ouro · +250 XP.'+(complete===3?' Título: Portador da Aurora!':'')}
 }
 function view(p){
  const s=progress(p)
  const z=chain(p),t=p.last??0
  const extra=archivePlacements.filter(o=>close(p,o,SIGHT)&&(o.id==='archive-inscription'?begun(p):o.id==='archive-gate'?begun(p)&&z.inscription:o.id==='archive-exit'||z.gate)).map(({id,x,y,kind})=>({id,x,y,kind,solved:id==='archive-relic'?z.relic:id==='archive-inscription'?z.inscription:id==='archive-gate'?z.gate:z.twin,on:!!sealActive(id,t)}))
  const au=auroraStatus(p,t),next=au.route[au.n]
  const lights=auroraPlacements.filter(o=>close(p,o,SIGHT)&&(o===auroraGuide||au.started&&!au.claimed&&next?.id===o.id)).map(({id,x,y,kind})=>({id,x,y,kind,solved:au.claimed}))
  const postals=postcardIds(p),posts=postcardPlacements.filter(o=>close(p,o,SIGHT)).map(({id,x,y,kind})=>({id,x,y,kind,solved:postals.has(id)}))
  return {postcards:{total:6,title:postals.size===6,items:postcardPlacements.filter(o=>postals.has(o.id)).map(postcardInfo)},aurora:{started:au.started,n:au.n,claimed:au.claimed,complete:au.complete,title:au.title,ends:(au.week+1)*WEEK-3*86400000,next:au.started&&!au.claimed&&next?{place:next.place,title:next.title}:null},chain:z,near:free(p)?placements.filter(b=>close(p,b,SIGHT)).map(({id,x,y,kind})=>({id,x,y,kind,read:s.read.includes(id),solved:s.solved.includes(id)})).concat(extra,lights,posts):[],read:s.read.map(id=>metadata(byId.get(id))),total:B.length,solved:s.solved.length,mysteries:puzzles.length}
 }
 function action(p,a,t){
  if(!free(p))return {note:'Não é possível ler neste momento.'}
  if(typeof a.id==='string'&&a.id.startsWith('postal-'))return postcardAction(p,a)
  if(typeof a.id==='string'&&a.id.startsWith('aurora-'))return auroraAction(p,a,t)
  if(typeof a.id==='string'&&Object.hasOwn(archive,a.id)&&a.op!=='libraryRecall')return archiveAction(p,a,t)
  const s=progress(p),b=byId.get(a.id),q=byPuzzle.get(a.id)
  if(a.op==='libraryRecall'){
   if(!b||!s.read.includes(b.id))return {note:'Você ainda não encontrou esse livro.'}
   return {book:render(p,b)}
  }
  if(a.op==='libraryOpen'){
   if(b&&close(p,b,RANGE)){
    stop(p);if(!s.read.includes(b.id)){s.read.push(b.id);p.library=s;save(p)}
    return {book:render(p,b)}
   }
   if(q&&close(p,q,RANGE)){
    stop(p);return {altar:{...metadata(q),hints:q.hints,solved:s.solved.includes(q.id),ready:q.need.every(id=>s.read.includes(id))&&(!q.language||fluent(p)),read:q.need.filter(id=>s.read.includes(id)).length,total:q.need.length,language:q.language&&!fluent(p),reward:q.reward}}
   }
   return {note:'Aproxime-se do livro ou relicário.'}
  }
  if(a.op==='librarySolve'){
   if(!q||!close(p,q,RANGE))return {note:'Aproxime-se do relicário.'}
   if(s.solved.includes(q.id))return {note:'Você já abriu este relicário.'}
   if(!q.need.every(id=>s.read.includes(id))||q.language&&!fluent(p))return {note:'Ainda faltam registros ou traduções.'}
   if(typeof a.answer!=='string'||a.answer.length>96)return {note:'Digite as três palavras.'}
   if(t-(attempts.get(p)??-Infinity)<5000)return {note:'O relicário pede silêncio por cinco segundos.'}
   attempts.set(p,t)
   if(fold(a.answer)!==answers[q.id])return {note:'As páginas estremecem, mas o relicário não se abre.'}
   s.solved.push(q.id);p.library=s;p.gold+=q.reward[0];earn(p,q.reward[1]);if(s.solved.length===puzzles.length)p.libraryTitle=true;save(p)
   return {note:'Relicário aberto! +'+q.reward[0]+' ouro e +'+q.reward[1]+' XP'+(p.libraryTitle?' · Guardião das Páginas':'')+'.',altar:{...metadata(q),hints:q.hints,solved:true,ready:false,read:q.need.length,total:q.need.length,reward:q.reward}}
  }
  return {note:'Ação desconhecida.'}
 }
 return {view,action}
}
