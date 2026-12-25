// Definitions shared by server and browser.
rules.classes.push(['Necromante',105,155,155,23,'Dardo fúnebre','Ceifar','Epidemia','Véu de ossos'])
rules.colors.push('#4de1b1')
rules.talents.push(['Entropia','Ossatura','Canalização'])
rules.branches.push(['Guardião das almas','Senhor dos mortos'])
rules.techniques.push(['Véu espectral','Colapso'])
rules.colors.push('#4bcdff')
rules.classes.push(['Tempestário',110,150,173,22,'Faísca','Arco voltaico','Ciclone','Manto de vento'])
rules.talents.push(['Condutor','Casca de nuvem','Corrente'])
rules.branches.push(['Fulminante','Tecelão dos ventos'])
rules.techniques.push(['Olho do ciclone','Sobrecarga'])
rules.classes.push(
 ['Druida',127,145,150,21,'Espinho','Cipó glacial','Floração','Casca viva'],
 ['Berserker',166,85,60,29,'Machadada','Mordida','Vendaval','Pele de ferro'],
 ['Artífice',112,120,198,24,'Virote','Âncora','Mina térmica','Armadura de cobre'],
 ['Oráculo',103,178,170,20,'Orbe','Oráculo solar','Constelação','Véu astral'])
rules.colors.push('#8ee676','#ff6847','#ffd06b','#e79aff')
rules.talents.push(['Seiva','Cerne','Orvalho'],['Ímpeto','Tenacidade','Brado'],['Calibre','Chapa','Bateria'],['Presságio','Destino','Infinito'])
rules.branches.push(['Silvestre','Raiz ancestral'],['Predador','Colosso'],['Artilheiro','Sabotador'],['Astrólogo','Vidente'])
rules.techniques.push(['Casca perene','Espinheiro'],['Aço rubro','Redemoinho'],['Couraça','Cabo de aço'],['Véu duplo','Firmamento'])
rules.classes.push(['Ninja',106,132,80,30,'Punhal do Vento','Corte Relâmpago','Leque de Lâminas','Véu da Bruma'])
rules.colors.push('#e8bd54')
rules.talents.push(['Fio veloz','Espírito firme','Concentração'])
rules.branches.push(['Corredor do Véu','Tecelão de Selos'])
rules.techniques.push(['Passo silencioso','Punhal gravado'])
rules.classes.push(
 ['Monge',136,105,66,26,'Punho da Aurora','Palma Celeste','Roda dos Ventos','Postura do Lótus'],
 ['Caçador de Criaturas Sombrias',118,118,169,24,'Virote do Alvorecer','Estaca Consagrada','Rede de Luz','Manto da Vigília'])
rules.colors.push('#e5a75a','#8e72d8')
rules.talents.push(['Punhos de jade','Respiração','Equilíbrio'],['Olho da vigília','Manto de prata','Rito de luz'])
rules.branches.push(['Punho do Vendaval','Guardião da Serenidade'],['Exorcista da Alvorada','Vigia do Crepúsculo'])
rules.techniques.push(['Serenidade profunda','Palma fulgurante'],['Manto reforçado','Virote de prata'])
rules.classPvE=p=>!p.match&&!p.down&&!p.out&&!p.rowing&&!p.aloft&&!rules.zone(p)
rules.chi=p=>Math.max(0,Math.min(5,Number.isInteger(p.chi)?p.chi:0))
rules.support=p=>[4,5,8,11].includes(p.job)
rules.allowed=(p,i)=>p.job===12?Number.isInteger(i)&&i>=0&&i<=5:[13,14].includes(p.job)?Number.isInteger(i)&&i>=0&&i<=3:i===4||i===5?p.job===6:i===2||i===3?rules.support(p):i===0||i===1
rules.rites=p=>{
 const bonus=p.job===4?1.45:p.job===5?1.25:p.job===11?1.4:p.job===8?1.15:1
 const heal=n=>Math.round((n+p.level*2+rules.mastery(p,4))*bonus)
 const atk=rules.stats(p).atk
 const soul=p.job===6&&p.level>=2&&p.path===0
 const voracious=p.job===6&&p.level>=2&&p.path===1
 return [
 {key:'Q',name:['Círculo de aço','Chuva de brasas','Salva silvestre','Dança das lâminas','Juízo solar','Eclipse das almas','Erupção de ossos','Anel do trovão','Bosque súbito','Ruptura vulcânica','Bombardeio','Chuva de estrelas','Tempestade de selos','Roda dos Cinco Ventos','Coroa do Alvorecer'][p.job],cost:20,cd:5000,radius:125,damage:Math.round(atk*(p.job===6?1.9:1.6)),icon:'✹',color:['#6edaff','#ff792d','#67ff91','#ff3869','#ffcf52','#c886ff','#49ffce','#83daff','#8ee676','#ff6847','#ffd06b','#e79aff','#f7d365','#f4c071','#caa8ff'][p.job],...(p.job===13?{chi:2,description:'Roda marcial em área. Em PvE consome 2 Chi (gerados por golpes básicos que acertam monstros); em PvP usa somente PM.'}:{})},
 {key:'E',name:rules.support(p)?'Cura maior':'Primeiros socorros',cost:12,cd:rules.support(p)?2200:5000,heal:rules.support(p)?heal(40):18,icon:'✚',color:'#64f0a1'},
 p.job===13?{key:'R',name:'Postura da Garça',cost:8,chi:2,cd:8000,guardMs:2500,icon:'❖',color:'#f5c478',description:'Consome 2 Chi para reduzir dano com guarda por 2,5 s. Só PvE.'}:p.job===14?{key:'R',name:'Marca do Exorcista',cost:12,cd:9000,reach:180,icon:'☀',color:'#f4d890',description:'Marca uma criatura selecionada a até 180 passos por 8 s. Seu dano aumenta 15%, ou 25% contra criatura de Sombra. Só PvE.'}:p.job===12?{key:'R',name:'Passo do Véu',cost:18,cd:8000,icon:'ϟ',color:'#f7d365',description:'Teleporta até 36 passos antes do inimigo selecionado (alcance 150). Grava ponto de retorno por 8 s. Somente caça aberta, sem atravessar obstáculos.'}:{key:'R',name:'Renovação',cost:18,cd:8500,heal:heal(10),immediate:p.job===5&&p.level>=2&&p.path===0,icon:'❧',color:'#83ecce'},
 p.job===13?{key:'F',name:'Meditação do Lótus',cost:8,chi:3,cd:13000,heal:heal(28),icon:'✿',color:'#a6f0b6',description:'Consome 3 Chi; cura a si mesmo e recupera 15 PM. Só PvE.'}:p.job===14?{key:'F',name:'Círculo Purificador',cost:24,cd:13000,heal:heal(17),icon:'✥',color:'#d8c6ff',description:'Purifica o corpo: cura a si mesmo e reduz em 30% dano de Sombra de monstros por 5 s. Só PvE.'}:p.job===12?{key:'F',name:'Selo de Retorno',cost:10,cd:10000,icon:'◇',color:'#f7d365',description:'Retorna ao selo criado por R dentro de 8 s, até 150 passos, sem atravessar obstáculos.'}:{key:'F',name:'Santuário',radius:120,cost:30,cd:10500,heal:heal(42),icon:'✥',color:'#ffdc76'},
 p.job===12?{key:'X',name:'Eco do Caído',cost:30,cd:26000,damage:Math.round(atk*.60),interval:1500,icon:'✧',color:'#f0bb76',description:'Reanima a última criatura comum abatida por você (12 s após o abate) como eco aliado por 12 s. Só PvE aberto.'}:{key:'X',name:'Ressurreição',cost:40,cd:30000,percent:soul?85:70,guard:soul?4500:3000,icon:'☥',color:'#a3ddff'},
 ...(p.job===12?[{key:'Z',name:'Selo de Dominação',cost:34,cd:26000,damage:Math.round(atk*.65),interval:1500,icon:'◆',color:'#f7d365',description:'Domina uma criatura comum selecionada com até 40% PV, a 100 passos, por 12 s. Um aliado por vez; chefes e elites imunes. Só PvE aberto.'}]:p.job===6?[{key:'Z',name:'Servo espectral',cost:28,cd:18000,damage:Math.round(atk*.72),interval:voracious?1200:1500,icon:'☠',color:'#bb95ff'}]:[])
 ]
}
rules.friend=(p,a)=>rules.sameSpace(p,a)&&!a.out&&(p.id===a.id||(rules.inWar(p)||rules.inWar(a)?rules.inWar(p)&&rules.inWar(a)&&p.banner===a.banner:p.room===14?p.match===a.match&&p.team===a.team:(!rules.zone(p)&&!rules.zone(a))||!!p.squad&&p.squad===a.squad||!!p.guild&&p.guild===a.guild))

// The preview and the authoritative cast use the same equipment check.
rules.sealInfo=(p,s)=>{
 const linked=rules.loadout(p).sets[s.set]>0
 const value=s.value+(linked?s.bonus:0)
 const effect=['dano','raio','economia de mana'][s.effect]
 const set=rules.sets[s.set]
 return {linked,value,text:'+'+value+'% de '+effect+' · '+set+' '+(linked?'ativo':'inativo')+' (+'+s.bonus+'%)',color:['#ff9557','#79e4ff','#cda2ff'][s.effect]}
}
rules.imbue=(p,spell,s)=>{
 if(!s)return spell
 const {value,color,text}=rules.sealInfo(p,s)
 const field=['power','radius','cost'][s.effect]
 const amount=spell[field]*(1+(s.effect===2?-1:1)*value/100)
 return {...spell,[field]:Math.round(amount),color,seal:s.name+' · '+text}
}
