// Asas: quem voa, onde, por quanto tempo e quem alcança quem. Compartilhado entre servidor e navegador.
// Carregue depois de sky.js e mountains.js. Passo a passo em wings.mjs, tela e desenho em wings-ui.js.
// p.wings = {use, air, nests}: privado. p.aloft = asa em uso enquanto o herói está no ar: público.
{
// speed: passos por ciclo (o Corcel faz 6). time: segundos de voo com o fôlego cheio.
const list=[
 {key:'pano',name:'Planador de pano',speed:7.2,time:12,color:['#e8d8b0','#c8583a'],how:'Alísia dá o seu na chegada ao Porto das Nuvens.',perk:'Leve e honesto.'},
 {key:'corsaria',name:'Vela corsária',speed:8.4,time:11,color:['#b83a3a','#ffd86a'],realm:0,perk:'A mais rápida entre as primeiras.'},
 {key:'grou',name:'Asas de grou',speed:7.4,time:18,color:['#f4f4f8','#d04040'],realm:1,perk:'A que fica mais tempo no ar.'},
 {key:'ptero',name:'Asa de pterossauro',speed:8.8,time:12,color:['#b0603c','#f0c890'],realm:2,perk:'Rápida e pesada.'},
 {key:'corvo',name:'Manto de corvo',speed:7.8,time:14,rush:true,color:['#2c2840','#8a78c8'],realm:3,perk:'Decola até no meio de uma briga.'},
 {key:'besouro',name:'Casco de besouro',speed:7.4,time:14,shell:20,color:['#2a6a6a','#7affc8'],realm:4,perk:'−20% de dano recebido no ar.'},
 {key:'eldor',name:'Asas de Éldor',speed:9,time:18,color:['#c8e8ff','#ffe9a0'],realm:5,need:6,perk:'Tecidas com o Primeiro Vento.'},
 {key:'roca',name:'Plumas da Roca',speed:8.2,time:15,swift:2,color:['#c89040','#fff0c8'],nests:10,perk:'O fôlego volta duas vezes mais rápido no chão.'}
]
// Um ninho no alto de cada serra. Só chega quem voa.
const nests=rules.mountains.map((r,i)=>{const q=r.peaks[0];return {i,x:q.x,y:q.y,peak:q.id,name:r.name}})
const get=key=>list.find(w=>w.key===key),NEED=3,LOW=25
const found=p=>Array.isArray(p.wings?.nests)?p.wings.nests:[]
const told=(p,w)=>Math.min(w.need||NEED,p[rules.realms[w.realm]?.save.tale]?.n||0)
const W=rules.wings={list,nests,get,found,told,NEED,LOW,full:100,rest:9,wait:5000,ring:46,nest:{range:60,gold:90,xp:350},
 owns(p,w){return !!p.wings&&(w.nests?found(p).length>=w.nests:w.realm==null||told(p,w)>=(w.need||NEED))},
 // A asa escolhida, ou o planador se ela ainda não foi conquistada.
 active(p){const w=get(p.wings?.use);return !p.wings?null:w&&W.owns(p,w)?w:list[0]},
 high:p=>!!p.aloft,
 // No mundo aberto o voo serve para viajar: quem está no ar não luta com o chão.
 over:p=>!!p.aloft&&!p.room,
 free(x,y){return !rules.zone({x,y})&&(rules.inSouth(x,y)||x> -7060&&x<160&&y>(x< -1060?-4490:-2690)&&y<910)},
 sky(p,x,y){return p.room===rules.sky.room?rules.sky.air(x,y):!p.room&&W.free(x,y)},
 may:p=>!!p.wings&&!p.match&&!p.down&&!p.out&&!p.rowing&&!rules.inWar(p)&&(p.room===rules.sky.room||!p.room&&W.free(p.x,p.y)),
 // Duas camadas: ar e chão. Cada uma só alcança a si mesma.
 reach:(p,a)=>(a.tier?!!a.air:!!a.aloft)===!!p.aloft}
// As curas, proteção de aliado e efeitos de grupo respeitam a mesma camada.
const friend=rules.friend
if(friend)rules.friend=(p,a)=>W.reach(p,a)&&friend(p,a)
const riding=rules.riding
rules.riding=p=>!p.aloft&&riding(p)
}
