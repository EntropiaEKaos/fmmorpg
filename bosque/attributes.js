// Shared by Valdora's authoritative server and the in-game tooltips.
// Existing heroes without a build use zero ranks: levels already earned grant unspent points.
rules.attributeCatalog=[
 ['Força','Aumenta dano físico. Pesa mais nos golpes fortes.'],
 ['Intelecto','Aumenta dano mágico e cura por habilidades.'],
 ['Agilidade','Reduz recarga e tempo de conjuração.'],
 ['Domínio','Acelera conjuração e fortalece certos efeitos, como imobilização, guarda e dreno.'],
 ['Foco','−1% de custo de mana por ponto. Com 5 de Foco e Intelecto, +5% de dano mágico.'],
 ['Expansão','+1% de raio por ponto em Q, Santuário, ataques em área e disparos de mira.'],
 ['Vitalidade','+4 PV e +40 ms de proteção na habilidade 4 por ponto.']
]
rules.attributeCap=20
rules.attributeRanks=p=>rules.attributeCatalog.map((_,i)=>{
 const n=p.attributes?.[i]
 return Number.isInteger(n)?Math.min(rules.attributeCap,Math.max(0,n)):0
})
// A maestria da subclasse tem grau próprio, mas consome o orçamento de atributos.
rules.specializationMasteryCap=10
rules.canUseSpecializationMastery=p=>Number.isInteger(p.job)&&p.job>=0&&p.job<rules.classes.length&&p.level>=2&&[0,1].includes(p.path)
// Sete classes veteranas: cada subclasse modifica apenas a sua assinatura (O).
// Percentuais por grau, multiplicativos após atributos, selo e talentos.
rules.specializationMasteryCatalog=[
 [['Muralha de impacto','radius',2.5],['Quebra-escudos','damage',2]],
 [['Fluxo oracular','cost',-2],['Erupção ardente','damage',2]],
 [['Trilha do vento','cast',-2],['Olho de falcão','reach',1.5]],
 [['Passo do eclipse','cast',-2],['Cadência letal','cd',-1]],
 [['Luz abundante','cost',-2.5],['Veredito solar','damage',2]],
 [['Véu do ocaso','radius',2],['Colheita sombria','damage',2]],
 [['Ossário expansivo','radius',2],['Legião incansável','cd',-1]]
]
const masteryFields={
 radius:['Raio',''],damage:['Dano',''],cost:['Mana',' PM'],
 cast:['Conjuração',' ms'],reach:['Alcance',''],cd:['Recarga',' ms']
}
const masteryPercent=n=>(n<0?'−':'+')+Math.abs(n).toLocaleString('pt-BR')+'%'
const masteryValue=(n,unit)=>unit===' ms'?(n/1000).toLocaleString('pt-BR',{maximumFractionDigits:3})+' s':n.toLocaleString('pt-BR')+unit
rules.specializationMasteryRank=p=>rules.canUseSpecializationMastery(p)&&Number.isInteger(p.specializationMastery)?
 Math.min(rules.specializationMasteryCap,Math.max(0,p.specializationMastery)):0
rules.attributePoints=p=>Math.max(0,2*(p.level-1)-rules.attributeRanks(p).reduce((sum,n)=>sum+n,0)-rules.specializationMasteryRank(p))
rules.investSpecializationMastery=p=>{
 if(!rules.canUseSpecializationMastery(p))return 'Escolha sua subclasse no nível 2.'
 const rank=rules.specializationMasteryRank(p)
 if(rank>=rules.specializationMasteryCap)return 'Maestria já está no limite.'
 if(!rules.attributePoints(p))return 'Sem pontos de atributo disponíveis.'
 p.specializationMastery=rank+1
 return 'Maestria de Especialização +1'
}
rules.specializationMasteryEffect=(p,skill)=>{
 if(!rules.canUseSpecializationMastery(p)||!skill.signature||skill.id!=='class-'+p.job)return null
 const rank=rules.specializationMasteryRank(p)
 const spec=rules.specializationMasteryCatalog[p.job]?.[p.path]
 if(spec){
  const [name,field,step]=spec,[label,unit]=masteryFields[field]
  const from=skill[field],pct=step*rank
  return {rank,path:p.path,modifier:true,name,field,step,label:field==='radius'&&!skill.shape?'Meia largura':label,unit,pct,from,value:Math.max(1,Math.round(from*(1+pct/100)))}
 }
 if(p.job>=8)return {rank,custom:true,path:p.path}
 return p.path===0?{path:0,rank,markedPct:rank*2,markedDamage:Math.round(skill.damage*(1+rank*.02))}:
 {path:1,rank,echoRange:rank?48+rank*4:0,echoDamage:rank?Math.max(1,Math.round(skill.damage*.35)):0}
}
rules.specializationMasteryText=m=>!m?'':m.modifier?
 m.name+' · Maestria '+m.rank+' · '+m.label+' '+masteryPercent(m.step)+' por grau (até '+masteryPercent(m.step*rules.specializationMasteryCap)+'). '+
 (m.rank?'Atual: '+masteryPercent(m.pct)+' · '+masteryValue(m.from,m.unit)+' → '+masteryValue(m.value,m.unit)+'. ':'Grau 0: sem bônus. ')+
 'Apenas assinatura (O), em PvE e PvP com as reduções normais.':m.custom?'Maestria '+m.rank+' · '+(m.path?'−'+m.rank+'% de recarga da assinatura':'+'+m.rank*2+'% de dano da assinatura'):m.path===0?
 'Maestria '+m.rank+' · Alvo com marca de Raio ativa: +'+m.markedPct+'% ('+m.markedDamage+' de dano antes de mitigação e crítico). Só PvE.':
 m.rank?'Maestria '+m.rank+' · 1 salto para outro inimigo fora da linha, até '+m.echoRange+' de distância do primeiro alvo atingido: '+m.echoDamage+' de dano antes de mitigação. Sem crítico nem reação. Só PvE.':
 'Maestria 0 · O primeiro ponto libera um salto de alcance 52 e 35% do dano. Só PvE.'
rules.investAttribute=(p,i)=>{
 if(!Number.isInteger(i)||i<0||i>=rules.attributeCatalog.length)return 'Atributo inválido.'
 if(!rules.attributePoints(p))return 'Sem pontos de atributo disponíveis.'
 const ranks=rules.attributeRanks(p)
 if(ranks[i]>=rules.attributeCap)return 'Este atributo já chegou ao limite.'
 ranks[i]++
 p.attributes=ranks
 return rules.attributeCatalog[i][0]+' +1'
}
const originalStats=rules.stats
rules.stats=function(p){
 const s=originalStats.call(this,p)
 s.hp+=4*rules.attributeRanks(p)[6]
 return s
}
const baseAttributeSkill=rules.skill,baseAttributeRites=rules.rites
function attributeProfile(p,base,config,details){
 const [str,int,agi,mastery,focus,area,vit]=rules.attributeRanks(p)
 const rate=config.physical?(config.heavy?1.5:1):(config.heavy?1.6:1.2)
 const investment=config.physical?str:int
 const pct=investment*rate
 const cast=config.cast||0, reductions=cast?{agi:agi*.85,mastery:mastery*.4}:null
 const cdPct=config.fixed?0:agi*.75
 const ms=(n,f)=>Math.round(n*f)
 const skill={...base,name:config.name,cast:cast?ms(cast,1-(reductions.agi+reductions.mastery)/100):0,
   cd:ms(base.cd,1-cdPct/100),scaling:[]}
 const row=(label,from,value,unit,source)=>{if(details)skill.scaling.push({label,from,value,unit,source})}
 const coeff=n=>String(n).replace('.',',')
 if(base.cost>0){
   skill.cost=Math.max(1,ms(base.cost,1-focus*.01))
   row('Mana',base.cost,skill.cost,' PM','Foco '+focus+' × 1% de redução')
 }
 if(base.radius){
   skill.radius=ms(base.radius,1+area*.01)
   row('Raio',base.radius,skill.radius,'','Expansão '+area+' × 1%')
 }
 if(base.damage>0){
   skill.damage=ms(base.damage,1+pct/100)
   const key=config.physical?0:1
   row('Dano',base.damage,skill.damage,'',rules.attributeCatalog[key][0]+' '+investment+' × '+coeff(rate)+'%')
 }
 if(base.damage>0&&!config.physical&&focus>=5&&int>=5){
   const before=skill.damage
   skill.damage=ms(before,1.05)
   row('Sintonia arcana',before,skill.damage,'','Intelecto e Foco ≥ 5 · +5% de dano mágico')
 }
 if(base.heal>0&&!config.fixed&&!config.fixedHeal){
   skill.heal=ms(base.heal,1+int*.014)
   if(config.healCap)skill.heal=Math.min(config.healCap,skill.heal)
   row('Cura',base.heal,skill.heal,' PV','Intelecto '+int+' × 1,4%'+(config.healCap?' · limite '+config.healCap+' PV':''))
 }else if(base.heal>0)row('Cura',base.heal,base.heal,' PV','Cura fixa · não escala')
 row('Conjuração',cast,skill.cast,' ms',cast?'Agilidade '+agi+' × 0,85% + Domínio '+mastery+' × 0,4% de redução':'Instantânea')
 const racialCast=rules.raceCombat(p).cast
 if(skill.cast>0&&racialCast){
   const from=skill.cast
   skill.cast=ms(from,1-racialCast/100)
   row('Conjuração racial',from,skill.cast,' ms',rules.raceInfo(p.race).name+' · −'+racialCast+'% depois dos atributos')
 }
 row('Recarga',base.cd,skill.cd,' ms',config.fixed?'Consumível · não escala':'Agilidade '+agi+' × 0,75% de redução')
 for(const [prop,label,value,coefficient,unit] of config.effects||[]){
   skill[prop]=unit==='%'?Math.round((value+mastery*coefficient)*10)/10:Math.round(value+mastery*coefficient)
   row(label,value,skill[prop],unit,'Domínio '+mastery+' × '+coeff(coefficient)+(unit==='%'?' ponto percentual':unit))
 }
 if(skill.guardMs&&vit){
   const guard=skill.guardMs
   skill.guardMs+=40*vit
   row('Guarda reforçada',guard,skill.guardMs,' ms','Vitalidade '+vit+' × 40 ms')
 }
 return skill
}
rules.skill=(p,k,t,details=false)=>{
 const base=baseAttributeSkill(p,k,t)
 if(k===2)base.radius=115
 if(k===5||k===10)base.radius=195
 const magical=[1,5,6,7,8,11].includes(p.job)
 const physical=k===0?rules.loadout(p).weapon!==4:k<3&&!magical&&!(p.job===14&&k>=1)
 const effects=[]
 if(k===3)effects.push(['guardMs','Proteção',p.job===0?5500:3200,p.job===0?27.5:16,' ms'])
 if(k===6||k===1&&[2,8,10].includes(p.job)||p.job===14&&k===2)effects.push(['rootMs','Imobilização (PvE)',2000,25,' ms'],['rootPvpMs','Imobilização (PvP)',2000,10,' ms'])
 if(k===1&&[6,9].includes(p.job))effects.push(['leechPct','Dreno de vida',30,.5,'%'])
 if([8,10].includes(k)||k===1&&p.job===5||k===2&&[4,11].includes(p.job))effects.push(['restoreHit','Cura por acerto',18,.4,' PV'])
 return attributeProfile(p,base,{name:rules.skillName(p,k),physical,heavy:k===1||k===2,cast:k===2&&magical?500:k===1&&p.job===1?400:0,fixed:k===4,
   healCap:(k===3||k===7)&&!rules.support(p)?35:0,effects},details)
}
rules.rites=(p,details=false)=>baseAttributeRites(p).map((s,i)=>{
 const effects=[]
 if(p.job===13&&i===2)effects.push(['guardMs','Proteção',s.guardMs,25,' ms'])
 if(p.job<12&&i===4)effects.push(['guard','Proteção ao levantar',s.guard,15,' ms'])
 if(p.job<12&&i===5)effects.push(['leechPct','Dreno do servo',25,.25,'%'])
 return attributeProfile(p,s,{name:s.name,physical:p.job===13&&i===0,heavy:i===0||i===5,cast:i===0&&p.job!==13?500:i===4&&p.job<12?800:0,fixedHeal:i===1&&!rules.support(p),effects},details)
})
rules.aimedSkill=(p,s,details=false)=>{
 const skill=attributeProfile(p,{...s,damage:Math.round(rules.stats(p).atk*s.power/100)},
 {name:s.name,physical:(s.grimoire||p.job===13&&s.signature)&&s.element===0,heavy:true,cast:s.shape?650:350},details)
 if(p.job===7){
 const boost=(field,label,n,unit,source)=>{
 const from=skill[field]
 skill[field]=Math.round(from*n)
 if(details)skill.scaling.push({label,from,value:skill[field],unit,source})
 }
 boost('cast','Conjuração',.8,' ms','Tempestário · −20%')
 if(p.level>=2&&p.path===0&&!s.shape)boost('damage','Dano em linha',1.2,'','Fulminante · +20%')
 if(p.level>=2&&p.path===1&&s.shape)boost('radius','Raio',1.25,'','Tecelão dos ventos · +25%')
 }
 if(p.job>=8&&p.level>=2&&[0,1].includes(p.path)){
  const [field,scale]=[
   [['radius',1.25],['cast',.7]],[['damage',1.18],['cost',.65]],
   [['reach',1.2],['cd',.8]],[['damage',1.15],['radius',1.3]],[['cd',.8],['damage',1.15]],[['damage',1.18],['cd',.8]],[['reach',1.15],['cost',.8]]
  ][p.job-8][p.path]
  const change=(key,n,source)=>{
   const from=skill[key]
   skill[key]=Math.round(from*n)
   if(details)skill.scaling.push({label:key,from,value:skill[key],unit:['cd','cast'].includes(key)?' ms':'',source})
  }
  change(field,scale,rules.branches[p.job][p.path])
  if(s.signature){
   const rank=rules.specializationMasteryRank(p)
   change(p.path?'cd':'damage',p.path?1-rank*.01:1+rank*.02,'Maestria')
  }
 }
 if(s.signature)for(const [tier,i] of (p.discipline||[]).entries()){
 const [key,label,mult]=rules.paths[i][tier],from=skill[key]
 skill[key]=Math.round(from*mult)
 if(details)skill.scaling.push({label,from,value:skill[key],unit:['cast','cd'].includes(key)?' ms':'',source:rules.disciplines[p.job][i]+' · '+Math.round((mult-1)*100)+'%'})
 }
 const mastery=rules.specializationMasteryEffect(p,skill)
 if(mastery?.modifier&&mastery.rank){
   skill[mastery.field]=mastery.value
   if(details)skill.scaling.push({label:mastery.label,from:mastery.from,value:mastery.value,unit:mastery.unit,source:mastery.name+' · '+masteryPercent(mastery.pct)+' (Maestria '+mastery.rank+')'})
 }
 if(mastery)skill.classMastery=mastery
 return skill
}

// Indices 0–6 stay stable for legacy builds. Defenses are percentages.
rules.attributeCatalog.push(
 ['Precisão','+1% de chance de crítico por ponto. Críticos causam +50% no PvE e +25% no PvP.'],
 ['Perfuração','Penetra 1 ponto percentual de armadura por ponto nos golpes físicos.'],
 ['Égide','+1% de resistência a todos os elementos por ponto.']
)
rules.elementNames=['Físico','Fogo','Gelo','Raio','Sombra','Luz']
rules.elementColors=['#ffe5c5','#ff9460','#8ef2ff','#cbb4ff','#e6a1ff','#ffe473']
rules.reactions=[
 [1,2,'Choque térmico'],[2,3,'Tempestade'],[4,5,'Crepúsculo'],[0,3,'Aço condutor']
]
rules.damageType=(p,k,s={})=>{
 if(k===13)return s.element??(s.shape?1:3)
 if(k===12)return 4
 if(k>=5&&k<=10)return [1,2,0,4,3,5][k-5]
 if(p.job>=8)return [[2,2,5,2],[0,0,1,1],[0,3,1,3],[5,5,4,5],[0,0,3,3],[0,0,0,0],[0,5,5,5]][p.job-8][k===11?3:k]??0
 if(p.job===7)return 3
 if(k===0)return rules.loadout(p).weapon===4?4:0
 if(k===11)return [0,1,2,4,5,4,4][p.job]
 return [0,1,0,0,5,4,4][p.job]
}
rules.battleStats=p=>{
 const [,,,,,,,crit,pen,ward]=rules.attributeRanks(p)
 const {sets,equipped}=rules.loadout(p)
 const plate=equipped.find(o=>o.slot===2),racial=rules.raceCombat(p)
 return {crit:crit+(sets[1]>=2?5:0)+racial.crit,pen:pen+(sets[2]>=2?5:0),
 armor:(plate?5+2*plate.rank:0)+(p.bag?.[12]?5:0)+racial.armor,ward:ward+(sets[0]>=2?5:0)+racial.ward}
}
rules.affinity=m=>m.atlas!=null?rules.provinces[m.atlas].affinity:m.west?3:({1:1,2:2,6:3,7:1,8:2,9:4,10:1,11:3,12:4,13:5,15:4,16:5})[m.room>=100&&m.room<1000?15+m.room%2:m.room]||0
rules.defenses=m=>{
 if(!m.tier)return m.defense?.armor!=null?m.defense:rules.battleStats(m)
 const type=rules.affinity(m)
 return {armor:Math.min(30,(m.tier-1)*4+(m.name?10:0)),ward:0,type,weak:[0,2,1,4,5,4][type]}
}
rules.mitigation=(def,type,pen=0)=>!type?Math.max(0,def.armor-pen):
 def.type===type?25:def.weak===type?-20:def.ward
rules.resisted=(damage,def,type,pen=0)=>Math.max(1,Math.round(damage*(100-rules.mitigation(def,type,pen))/100))

// Three earned choices, separate from existing specialization points.
rules.disciplines=[
 ['Muralha partida','Guarda ágil'],['Caldeira','Fluxo astral'],['Inverno longo','Vento norte'],['Lua de sangue','Passo sombrio'],
 ['Sol nascente','Vigília'],['Abismo','Eco noturno'],['Ossuário','Almas errantes'],['Sobrecarga','Vento livre'],['Espinhos','Primavera'],['Devastação','Fôlego'],['Pólvora','Engrenagens'],['Zodíaco','Órbita'],['Vento cortante','Selos do Véu'],['Pulso de jade','Lótus eterno'],['Alvorada de prata','Vigília lunar']
]
rules.paths=[
 [['damage','Dano',1.12],['radius','Área',1.18],['damage','Dano',1.16]],
 [['cost','Mana',.85],['cast','Conjuração',.8],['cd','Recarga',.8]]
]
rules.learnPath=(p,i)=>{
 const choices=p.discipline??=[]
 if(![0,1].includes(i)||choices.length>=3||p.level<[3,6,10][choices.length])return 'Talento indisponível.'
 if(choices.length===2&&choices[0]!==i&&choices[1]!==i)return 'Aprenda um talento desse ramo primeiro.'
 choices.push(i)
 return 'Talento aprendido · '+rules.disciplines[p.job][i]
}
