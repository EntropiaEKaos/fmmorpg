// Shared by Valdora's authoritative server and the in-game tooltips.
// Existing heroes without a build use four zeros: levels already earned grant unspent points.
rules.attributeCatalog=[
 ['Força','Aumenta dano físico. Pesa mais nos golpes fortes.'],
 ['Intelecto','Aumenta dano mágico e cura por habilidades.'],
 ['Agilidade','Reduz recarga e tempo de conjuração.'],
 ['Domínio','Acelera conjuração e fortalece certos efeitos, como imobilização, guarda e dreno.']
]
rules.attributeCap=20
rules.attributeRanks=p=>rules.attributeCatalog.map((_,i)=>{
 const n=p.attributes?.[i]
 return Number.isInteger(n)?Math.min(rules.attributeCap,Math.max(0,n)):0
})
rules.attributePoints=p=>Math.max(0,2*(p.level-1)-rules.attributeRanks(p).reduce((sum,n)=>sum+n,0))
rules.investAttribute=(p,i)=>{
 if(!Number.isInteger(i)||i<0||i>=rules.attributeCatalog.length)return 'Atributo inválido.'
 if(!rules.attributePoints(p))return 'Sem pontos de atributo disponíveis.'
 const ranks=rules.attributeRanks(p)
 if(ranks[i]>=rules.attributeCap)return 'Este atributo já chegou ao limite.'
 ranks[i]++
 p.attributes=ranks
 return rules.attributeCatalog[i][0]+' +1'
}
const baseAttributeSkill=rules.skill,baseAttributeRites=rules.rites
function attributeProfile(p,base,config,details){
 const [str,int,agi,mastery]=rules.attributeRanks(p)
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
 if(base.damage>0){
   skill.damage=ms(base.damage,1+pct/100)
   const key=config.physical?0:1
   row('Dano',base.damage,skill.damage,'',rules.attributeCatalog[key][0]+' '+investment+' × '+coeff(rate)+'%')
 }
 if(base.heal>0&&!config.fixed&&!config.fixedHeal){
   skill.heal=ms(base.heal,1+int*.014)
   if(config.healCap)skill.heal=Math.min(config.healCap,skill.heal)
   row('Cura',base.heal,skill.heal,' PV','Intelecto '+int+' × 1,4%'+(config.healCap?' · limite '+config.healCap+' PV':''))
 }else if(base.heal>0)row('Cura',base.heal,base.heal,' PV','Cura fixa · não escala')
 row('Conjuração',cast,skill.cast,' ms',cast?'Agilidade '+agi+' × 0,85% + Domínio '+mastery+' × 0,4% de redução':'Instantânea')
 row('Recarga',base.cd,skill.cd,' ms',config.fixed?'Consumível · não escala':'Agilidade '+agi+' × 0,75% de redução')
 for(const [prop,label,value,coefficient,unit] of config.effects||[]){
   skill[prop]=unit==='%'?Math.round((value+mastery*coefficient)*10)/10:Math.round(value+mastery*coefficient)
   row(label,value,skill[prop],unit,'Domínio '+mastery+' × '+coeff(coefficient)+(unit==='%'?' ponto percentual':unit))
 }
 return skill
}
rules.skill=(p,k,t,details=false)=>{
 const base=baseAttributeSkill(p,k,t)
 const magical=[1,5,6].includes(p.job)
 const physical=k===0?rules.loadout(p).weapon!==4:k<3&&!magical
 const effects=[]
 if(k===3)effects.push(['guardMs','Proteção',p.job===0?5500:3200,p.job===0?27.5:16,' ms'])
 if(k===6||k===1&&p.job===2)effects.push(['rootMs','Imobilização (PvE)',2000,25,' ms'],['rootPvpMs','Imobilização (PvP)',2000,10,' ms'])
 if(k===1&&p.job===6)effects.push(['leechPct','Dreno de vida',30,.5,'%'])
 if([8,10].includes(k)||k===1&&p.job===5||k===2&&p.job===4)effects.push(['restoreHit','Cura por acerto',18,.4,' PV'])
 return attributeProfile(p,base,{name:rules.skillName(p,k),physical,heavy:k===1||k===2,cast:k===2&&magical?500:k===1&&p.job===1?400:0,fixed:k===4,
   healCap:(k===3||k===7)&&!rules.support(p)?35:0,effects},details)
}
rules.rites=(p,details=false)=>baseAttributeRites(p).map((s,i)=>{
 const effects=[]
 if(i===4)effects.push(['guard','Proteção ao levantar',s.guard,15,' ms'])
 if(i===5)effects.push(['leechPct','Dreno do servo',25,.25,'%'])
 return attributeProfile(p,s,{name:s.name,heavy:i===0||i===5,cast:i===0?500:i===4?800:0,fixedHeal:i===1&&!rules.support(p),effects},details)
})
rules.aimedSkill=(p,s,details=false)=>attributeProfile(p,{...s,damage:Math.round(rules.stats(p).atk*s.power/100)},
 {name:s.name,heavy:true,cast:s.shape?650:350},details)
