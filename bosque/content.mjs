import './codex.js'
import {randomUUID} from 'node:crypto'
export const templates=()=>({
 seal:[
 {id:'ember',name:'Brasa viva',effect:0,value:15,set:1,bonus:5,rune:0,qty:1,essence:2,wolves:0},
 {id:'frost',name:'Lua glacial',effect:1,value:30,set:0,bonus:10,rune:1,qty:2,essence:4,wolves:3},
 {id:'veil',name:'Véu do vazio',effect:2,value:20,set:2,bonus:10,rune:3,qty:1,essence:2,wolves:0}],
 item:[{id:'echo',name:'Anel do último sino',slot:5,kind:0,set:2,rank:3,affix:2,roll:16}],
 beast:[],
 mystery:[
 {id:'bell',name:'O sino sem torre',start:'Na Vila do Cedro, Íris ouve algo onde os pássaros calam. Pergunte pelo SINO.',npc:'Íris',town:0,word:'sino',clue:'Na estrada do bosque, procure as pedras ao sul da casa, junto à cerca. Leia só as iniciais: Entre Cinzas Ouço.',room:0,x:-142,y:-13,riddle:'Tenho voz, mas não tenho boca. Repito o que recebo. Quem sou?',answer:'eco',gold:90,xp:145,item:'echo'},
 {id:'salt',name:'Cartas sem remetente',start:'O barqueiro Nilo, no Porto da Lua, procura uma CARTA que nunca chegou.',npc:'Nilo',town:1,word:'carta',clue:'Na Tundra Azul, desça ao sul do primeiro pesqueiro. Três marcas apontam o sudeste da sala. O nome procurado começa com M.',room:3,x:92,y:82,riddle:'A lua me chama, a praia me mede. Avanço e recuo sem pés.',answer:'maré',gold:140,xp:180,item:''}],
 event:[],
 raid:[{id:'r10',name:'A Vigília de Nox',size:0,min:2,hp:3200,power:34,xp:350,gold:180,item:'echo'},{id:'r20',name:'O Devorador do Sol',size:1,min:2,hp:7200,power:48,xp:700,gold:360,item:'echo'}],
 shot:[{id:'bolt',name:'Lança prismática',shape:0,cost:14,cd:3000,delay:340,radius:15,reach:208,power:185},{id:'meteor',name:'Chuva estelar',shape:1,cost:25,cd:6500,delay:1000,radius:61,reach:175,power:225}]
})
export function edit(catalog,{kind,id,record,op}){
 if(!Object.hasOwn(codex,kind))throw Error('Categoria inválida.')
 if(kind==='balance'&&(!id||op==='remove'))throw Error('Escolha uma classe existente.')
 const list=catalog[kind],index=list.findIndex(v=>v.id===id)
 if(id&&index<0)throw Error('Registro inexistente.')
 if(op==='remove'){
 if(index<0)throw Error('Escolha um registro.')
 if(Object.values(catalog).flat().some(r=>r.item===id||r.beast===id))throw Error('Remova o vínculo em outros registros primeiro.')
 list.splice(index,1);return id
 }
 if(!record||index<0&&list.length>=60)throw Error('Limite atingido ou dados ausentes.')
 const out={id:id||randomUUID()}
 for(const [key,[label,a,b]] of Object.entries(codex[kind][1])){
 const v=record[key]
 const valid=Array.isArray(a)?Number.isInteger(v)&&v>=0&&v<a.length:
 a==='date'?Number.isSafeInteger(v)&&v>0&&v<8640000000000000:
 typeof a==='string'?v===''||catalog[a].some(r=>r.id===v):
 b!=null?Number.isInteger(v)&&v>=a&&v<=b:
 typeof v==='string'&&v.trim().length&&v.length<=a&&!/[<>&"'\u0000-\u001f]/.test(v)
 if(!valid)throw Error('Confira o campo '+label+'.')
 out[key]=typeof v==='string'?v.trim():v
 }
 if(kind==='balance')out.name=list[index].name
 if(Object.hasOwn(Object.prototype,out.name))throw Error('Nome reservado.')
 if(kind==='raid'&&out.min>[10,20][out.size])throw Error('Mínimo acima da capacidade.')
 if(kind==='beast'&&!out.room&&((out.x< -119&&out.y< -36)||out.x>154))throw Error('No bosque, escolha um local fora da casa e a oeste do rio.')
 if(index<0)list.push(out);else list[index]=out
 return out.name
}
export function running(e,t){
 const age=t-e.start
 return age>=0&&age%([Infinity,86400000,604800000][e.repeat])<e.duration*60000
}
export function prize(p,item){
 if(!item)return
 if(p.pack.length>=rules.packRoom(p)){p.gold+=6;return}
 p.pack.push({...item,id:randomUUID(),kind:[0,1,2,4][item.kind],plus:0,sockets:[]})
}
