import './rules.js'
const targets=Object.freeze(['Limo verde','Limo azul','Limo rubro'])
export function collectionView(p){
 const hunt=targets.map(name=>({name,count:Math.max(0,Math.min(3,p.book?.[name]||0)),goal:3}))
 const landmarks=!!p.surveyEldor?.completedAt
 const farol=[0,1].map(i=>Number.isFinite(p.farolRecord?.best?.[i]))
 const veteran=[0,1].map(i=>Number.isFinite(p.farolRecord?.veteranBest?.[i]))
 return {hunt,landmarks,farol,veteran,corcel:landmarks&&hunt.every(a=>a.count===a.goal),lantern:farol.every(Boolean),corcelEquipped:p.cartographerCape===true,crypt:p.cryptRecord?.title==='Vigia das Raízes',mountRank:rules.mountProgress(p,0).rank}
}
export function collectionAction(p,action){
 if(action.op!=='corcelCosmetic')return
 if(!rules.isTown(p.room)||p.down||p.out||p.match)return 'Visite um estábulo na cidade para trocar o manto.'
 if(!collectionView(p).corcel||!p.owned?.includes(0))return 'Conclua a coleção de Éldor e obtenha o Corcel.'
 p.cartographerCape=!p.cartographerCape
 return p.cartographerCape?'Manto do Cartógrafo equipado.':'Manto do Cartógrafo guardado.'
}
export const TROPHY_LANTERN='farol-lantern'
export function placeCollectionTrophy(p,slot,id){
 if(id!==TROPHY_LANTERN||!collectionView(p).lantern)return 'Troféu indisponível.'
 if(p.gallery.some(a=>a?.trophy===id))return 'Esta lanterna já está em um pedestal.'
 p.gallery[slot]={trophy:id}
 return 'Lanterna do Farol em exposição.'
}
