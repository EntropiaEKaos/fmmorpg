import {randomBytes,timingSafeEqual} from 'node:crypto'
import {writeFileSync,readFileSync,unlinkSync} from 'node:fs'
import {user,limit,checkpoint,db,owner} from './storage.mjs'
export function staff(world,mobs,players,messages,adventures){
 const ops=world.data.staff??={admin:null,gms:[],settings:{},log:[],silence:{}}
 const bosses=mobs.filter(m=>m.name)
 const keyfile=process.env.ADMIN_FILE||((process.env.DB||'valdora.sqlite')+'.admin-key')
 if(!ops.admin){
 try{writeFileSync(keyfile,randomBytes(24).toString('hex'),{mode:0o600,flag:'wx'})}
 catch(e){if(e.code!=='EEXIST')throw e}
 console.log('Primeiro acesso em /admin. Chave local em '+keyfile)
 }
 for(const m of bosses){
 Object.assign(m,{power:32,cooldown:m.room?45:90,disabled:false},ops.settings[m.id])
 m.h=m.disabled?0:m.max
 }
 const role=name=>!name?'':name===ops.admin?'admin':ops.gms.includes(name)?'gm':''
 const muted=p=>ops.silence[p.id]>Date.now()
 function reset(m){
 m.h=m.disabled?0:m.max;m.contributors={};m.blast=null;m.nextBlast=0;m.root=0;m.respawn=null
 if(m.room&&!m.disabled)for(const n of mobs)if(n.room===m.room)n.h=n.max
 }
 async function endpoint(req,res){
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store')
 const reply=(data,status=200)=>{res.writeHead(status);res.end(JSON.stringify(data))}
 const fail=(error,status=400)=>reply({error},status)
 if(req.method!=='POST'||req.headers['x-valdora']!=='staff')return fail('Requisição inválida.',403)
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>8000)return fail('Pedido grande demais.')}
 const {op,id,text,key,hp,damage,seconds}=JSON.parse(body)
 const actor=user(req)
 if(!actor)return fail('Entre na conta do jogo.',401)
 if(!limit('staff'+actor,80,60000))return fail('Aguarde um minuto.',429)
 if(op==='bootstrap'&&!ops.admin){
 if(!limit('setup',8,60000))return fail('Aguarde um minuto.',429)
 const expected=readFileSync(keyfile,'utf8').trim()
 if(typeof key!=='string'||expected.length!==48||!/^[a-f0-9]{48}$/.test(key)||!timingSafeEqual(Buffer.from(expected),Buffer.from(key)))return fail('Chave inválida.',403)
 ops.admin=actor
 }
 const rank=role(actor)
 if(!rank)return reply({setup:!ops.admin,error:'Sem permissão para o painel.'},403)
 let detail=''
 if(['grant','revoke','config'].includes(op)&&rank!=='admin')return fail('Apenas administrador.',403)
 if(['save','remove','reply','unban','ban','warn','goto'].includes(op)){
 try{detail=adventures.manage(JSON.parse(body),actor,rank,role)}catch(e){return fail(e.message)}
 }else if(op==='grant'||op==='revoke'){
 if(typeof id!=='string'||id===ops.admin||!db.prepare('SELECT name FROM accounts WHERE name=?').get(id))return fail('Conta inválida.')
 ops.gms=ops.gms.filter(n=>n!==id)
 if(op==='grant')ops.gms.push(id)
 detail=id
 }else if(['spawn','pause','config'].includes(op)){
 const m=bosses.find(m=>m.id===id)
 if(!m)return fail('Chefe desconhecido.')
 detail=m.name
 if(op==='config'){
 if(![hp,damage,seconds].every(Number.isInteger)||hp<200||hp>100000||damage<5||damage>200||seconds<15||seconds>3600)return fail('Confira os limites dos parâmetros.')
 if(m.h>0)m.h=Math.ceil(hp*m.h/m.max)
 Object.assign(m,{max:hp,power:damage,cooldown:seconds})
 detail+=' · '+hp+' PV, '+damage+' dano, '+seconds+' s'
 }else{
 m.disabled=op==='pause';reset(m)
 messages.push('[Evento] '+m.name+(m.disabled?' foi suspenso.':' está disponível!'))
 }
 ops.settings[m.id]={max:m.max,power:m.power,cooldown:m.cooldown,disabled:m.disabled}
 }else if(op==='announce'){
 if(typeof text!=='string'||!text.trim()||text.length>160)return fail('Escreva até 160 caracteres.')
 detail=text.trim();messages.push('[GM · '+actor+'] '+detail)
 }else if(['mute','unmute'].includes(op)){
 const record=[...players].find(([,p])=>p.id===id)
 if(!record||role(owner(record[0])))return fail('Personagem indisponível ou membro da equipe.')
 detail=record[1].name
 if(op==='mute')ops.silence[id]=Date.now()+300000
 else delete ops.silence[id]
 }else if(op!=='read'&&op!=='bootstrap')return fail('Comando inválido.')
 if(op!=='read'){
 ops.log.unshift({actor,op,detail,at:Date.now()});ops.log.length=Math.min(ops.log.length,100)
 world.persist();await checkpoint()
 if(op==='bootstrap')try{unlinkSync(keyfile)}catch{}
 }
 reply({actor,rank,...adventures.staffView(actor,rank),gms:ops.gms,log:ops.log,now:Date.now(),
 bosses:bosses.map(({id,name,h,max,power,cooldown,room,disabled,respawn})=>({id,name,h,max,power,cooldown,room,disabled,respawn})),
 players:[...players].map(([token,p])=>({name:p.name,id:p.id,x:Math.round(p.x),y:Math.round(p.y),hp:p.hp,mp:p.mp,level:p.level,room:p.room,muted:muted(p),role:role(owner(token))}))})
 }
 return {endpoint,role,muted}
}
