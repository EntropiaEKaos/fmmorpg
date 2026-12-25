Object.assign(rules,{
 rarity:['Comum','Incomum','Raro','Épico','Lendário','Mítico'],
 palette:['#cdd3db','#79e38d','#6bbcff','#c399ff','#ffb94d','#ff7786'],
 slots:['Arma','Elmo','Peitoral','Luvas','Botas','Anel'],
 sets:['Orvalho','Brasa','Eclipse'],
 skills:['Espadas','Machados','Arcos','Escudos','Magia','Mineração','Pesca','Lenha','Alquimia'],
 branches:[['Bastião','Gladiador'],['Oráculo','Piromante'],['Batedor','Atirador'],['Fantasma','Duelista'],['Hospitalário','Inquisidor'],['Médium','Ceifador']],
 places:['Selva de Jade','Dunas de Sol','Tundra Azul','Pântano Violeta','Caldeira Rubra','Gruta I','Gruta II','Gruta III','Arena'],
 affixes:['Ataque','Vida','Mana'],
 zone:p=>rules.inWar(p)||p.room===10||(!p.room&&p.x>310),
 hostile:(p,a)=>rules.sameSpace(p,a)&&(rules.inWar(p)||rules.inWar(a)?rules.inWar(p)&&rules.inWar(a)&&p.banner!=null&&a.banner!=null&&p.banner!==a.banner:p.room===14?p.team!==a.team:rules.zone(p)&&rules.zone(a)&&(!p.squad||p.squad!==a.squad)&&(!p.guild||p.guild!==a.guild)),
 mastery:(p,i)=>Math.floor(Math.sqrt((p.practice?.[i]||0)/3))
})
rules.loadout=(p,alternative)=>{
 let v=[0,0,0],sets=[0,0,0],weapon=[0,4,2,0,1,4,4,4,4,1,2,4,0,0,2][p.job],equipped=[]
 for(let i=0;i<6;i++){
 const piece=alternative?.slot===i?alternative:p.pack?.find(o=>o.id===p.worn[i])
 if(!piece)continue
 equipped.push(piece)
 if(!i)weapon=piece.kind
 sets[piece.set]++
 let key=[0,2,1,0,1,2][i]
 v[key]+=(1+piece.rank+(rules.geo?.weight(piece.plus)??piece.plus))*(key?3:1)
 v[piece.affix]+=piece.roll
 if(piece.charm!=null)v[piece.charm]+=piece.charm?15:5
 for(const rune of piece.sockets)v[rune]+=rune?9:3
 }
 for(let n of sets){if(n>=2)v[1]+=25;if(n>=4)v[0]+=10;if(n===6)v[2]+=50}
 v[0]+=rules.mastery(p,weapon)
 v[1]+=rules.mastery(p,3)*2
 if(p.path===0)v[1]+=20+p.depth*8
 if(p.path===1)v[0]+=4+p.depth*2
 return {v,sets,weapon,equipped}
}
const baseStats=rules.stats,baseSkill=rules.skill
rules.stats=function(p){
 const s=baseStats.call(this,p),{v,weapon,equipped}=this.loadout(p)
 s.atk+=v[0];s.hp+=v[1];s.mp+=v[2];rules.geo?.fold(s,equipped)
 if(p.worn?.[0])s.range=[63,57,195,0,164][weapon]
 return s
}
rules.skill=function(p,k,t){
 let s=baseSkill(p,k,t)
 if(p.path===0&&k===3)s.heal+=10+p.job*2
 if(p.path===1&&k===(p.job%3)){s.power+=15+p.depth*3;s.damage=Math.round(s.base*(100+s.power)/100)}
 if(p.tech!=null&&rules.node(p,p.tech).key===k){
 if(p.tech===0)s.cd=Math.round(s.cd*.75)
 else{s.cost=Math.max(0,s.cost-5);s.power+=20;s.damage=Math.round(s.base*(100+s.power)/100)}
 }
 if(k===4)s.heal+=rules.mastery(p,8)*2
 if((k===3||k===7)&&![4,5,8,11].includes(p.job))s.heal=Math.min(35,Math.ceil(s.heal*(k===3?.5:.3)))
 return s
}
rules.techniques=[
 ['Muralha de aço','Contra-ataque'],
 ['Véu de éter','Combustão'],
 ['Passo da névoa','Flecha dupla'],
 ['Fumaça fria','Golpe de sombra'],
 ['Santuário','Veredito'],
 ['Névoa espectral','Colheita']
]
rules.node=(p,i)=>{
 const key=i===0?3:1+(p.job%2)
 return {key,name:rules.techniques[p.job][i],effect:i===0?'−25% de recarga':'−5 PM e +20% de dano'}
}
