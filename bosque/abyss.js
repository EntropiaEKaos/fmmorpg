// Nhal'Veth: reino submarino separado. Dados geométricos comuns ao cliente e servidor.
{
const {segment,folkAt,DAY,edge,on,shore,EXPEDITION}=rules.realmTools
const ROOM=90,LEVEL=25
const rows=[
 ['Santuário da Maré Muda',0,0,250,210,0,2,'#163f51','#327b87','#b2fff1','laje','coral,arco,perola','',null],
 ['Jardim das Vozes',560,-40,245,215,6,2,'#214259','#376b83','#7affda','coral','coral,concha,perola','abyss_ray,abyss_crab',null],
 ['Biblioteca das Conchas',570,465,230,200,7,5,'#29405b','#5b7296','#dfc4ff','laje','coluna,arco,estatua','abyss_scribe,abyss_eel',null],
 ['Fossa do Último Suspiro',-10,490,250,215,9,4,'#202440','#424b74','#c68fff','escama','coral,coluna,rocha','abyss_guard,abyss_shark','abyss_leviathan']
]
const islands=rows.map(([name,x,y,rx,ry,tier,element,base,light,accent,ground,props,fauna,colossus],i)=>({i,name,x,y,rx,ry,tier,element,base,light,accent,ground,props:props.split(','),weather:'bolha',fauna:fauna?fauna.split(','):[],wildlife:[],colossus,seed:3+i*1.3}))
const bars=[[0,1],[1,2],[2,3],[3,0]].map(([a,b])=>[islands[a].x,islands[a].y,islands[b].x,islands[b].y,42])
const near=(x,y)=>islands.reduce((a,b)=>Math.hypot(x-a.x,y-a.y)<Math.hypot(x-b.x,y-b.y)?a:b)
const floor=(x,y)=>islands.some(z=>on(z,x,y,.95))||bars.some(b=>segment(x,y,b))
const creatures={
 abyss_ray:['Raia dos Ecos','wave',['#46699c','#72e1dd','#b5ffff'],0,130],
 abyss_crab:['Caranguejo de Marfim','cannoncrab',['#557c7b','#d4f2d4','#ffe8b0'],1,0],
 abyss_scribe:['Escriba afogado','triton',['#594371','#9ac6b9','#e7c1ff'],0,0],
 abyss_eel:['Enguia Ocular','eel',['#354875','#8ad9d2','#ffdf84'],0,140],
 abyss_guard:['Sentinela de Nácar','diver',['#57476e','#b8c5d8','#d59eff'],0,130],
 abyss_shark:['Tubarão do Silêncio','shark',['#324256','#bacbd8','#e3a0ff'],0,0]
}
const giants={abyss_leviathan:['Urr-Nhal, o Leviatã Sem Voz','seaking',['#29485e','#8666ba','#a6ffef'],0]}
// Lexemas recorrentes, não cifra do português. Cada grupo de glifos é uma palavra.
const folk=[
 {id:'abyss-guardian',name:'Uth-Vel, Guardião do Limiar',kind:'abyssfolk',k:0,day:[[-60,30],[-45,35]],night:[[-60,30]],say:'⟐7 · ∿2 · ⊙4',lines:['⟐7 · ∿2','⊙4 · ⟐7'],clue:['⟐7','viajante'],hint:'Ele aponta para você e repete ⟐7.'},
 {id:'abyss-chorus',name:'Ssil-Ka, Cantora do Recife',kind:'abyssfolk',k:1,day:[[490,-70],[505,-65]],night:[[490,-70]],say:'∿2 · ⌁9 · ⟐7',lines:['∿2 · ⌁9','⟐7 · ∿2'],clue:['∿2','escutar'],hint:'Ela leva a mão às membranas das orelhas ao dizer ∿2.'},
 {id:'abyss-librarian',name:'Orr-Meth, Arquivista das Conchas',kind:'abyssfolk',k:2,day:[[525,427],[535,437]],night:[[525,427]],say:'⌁9 · ⊙4 · ◇6',lines:['⌁9 · ◇6','⊙4 · ⌁9'],clue:['⌁9','memória'],hint:'Orr-Meth abre uma concha cheia de lembranças e sussurra ⌁9.'},
 {id:'abyss-oracle',name:'Vael-Ssur, Oráculo do Silêncio',kind:'abyssfolk',k:3,day:[[55,435],[65,440]],night:[[55,435]],say:'⊙4 · ◇6 · ∿2',lines:['⊙4 · ◇6','∿2 · ⊙4'],clue:['⊙4','maré'],hint:'A corrente se inverte quando o oráculo diz ⊙4.'},
 {id:'abyss-keeper',name:'Nhaari, a Voz das Pérolas',kind:'abyssfolk',k:4,day:[[75,-32],[60,-24]],night:[[75,-32]],say:'◇6 · ⌁9 · ⟐7',lines:['◇6 · ⌁9','⟐7 · ◇6'],clue:['◇6','guardar'],hint:'Nhaari fecha a pérola entre as mãos ao dizer ◇6.'}
]
const gate={i:0,name:'Fenda de Sal — Nhal’Veth',room:30,x:102,y:763,back:[102,763],exit:[0,-125],land:[0,-75],outside:'Ruínas de Atlan',level:LEVEL}
const R={index:6,key:'abyss',tag:'abyss',name:'Nhal’Veth',mark:'◉',room:ROOM,deck:91,expedition:EXPEDITION,level:LEVEL,strict:true,eternal:.56,dry:true,underwater:true,sky:'◉ REINO ABISSAL',W:900,H:900,
 islands,bars,buildings:[],creatures,giants,ferries:[],folk,folkAt,quests:[],treasures:[],ships:[],gates:{},halls:[],events:[],trades:[],day:DAY,passage:gate,
 dock:{x:gate.exit[0],y:gate.exit[1],reach:0,land:gate.land,guard:gate.exit[1]},port:{x:0,y:0},lairs:{abyss_leviathan:[-100,90]},
 haven:{i:'abyss',name:'Santuário da Maré Muda',x:0,y:0,radius:180},
 keeper:'',giver:'',merchant:'',save:{tale:'abyssTale',digs:'abyssDigs',buy:'abyssBuy',title:'abyssTitle'},title:'Intérprete das Marés',
 refuse:'A pressão da fenda é forte demais.',leave:'Retorne pela Fenda de Sal no Santuário da Maré Muda.',row:{lost:'Nhal’Veth é percorrido a pé pelas correntes de pedra.'},
 // Uns poucos círculos de fala protegidos pela ressonância das conchas: não há patrulhas sobre os interlocutores.
 salvageCoast:(x,y)=>folk.some(n=>n.day.concat(n.night).some(([u,v])=>Math.hypot(x-u,y-v)<105)),
 shore,edge,on,near,at:(x,y)=>floor(x,y)?near(x,y):null,open:floor,solid:floor,deckOpen:()=>false,
 dialect:{name:'Nhar-Ssil',inscription:'⟐7 · ∿2 · ⌁9',choices:['O viajante escuta a memória','A maré guarda o viajante','A memória escuta a maré'],speaker:'abyss-keeper',glyphs:folk.map(n=>n.clue[0]),battle:['∿2 · ⊙4','◇6 · ⌁9','⟐7 · ⊙4']}}
rules.abyss=R;rules.realms.push(R)
const ride=rules.riding;rules.riding=p=>p.room!==ROOM&&ride(p)
}
