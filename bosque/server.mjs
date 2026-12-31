import {martialHit,martialCost,martialSpend,martialDamage,martialWard,resetMartial} from './martial.mjs'
import {rememberNinjaKill,heldNinjaMob,releaseNinja,ninjaField} from './ninja.mjs'
import {cityGoal,clearStreet,cancelStreet,steerStreet} from './city-motion.mjs'
import {collectionView,collectionAction} from './collections.mjs'
import {execFileSync} from 'node:child_process'
import {lighthouseView,lighthouseAction,reachValley,lighthouseGuardian,strikeGuardian,winLighthouse,lighthousePulse} from './lighthouse.mjs'
import {farolChallenge} from './farol-challenge.mjs'
import {CRYPT_START,cryptRuns} from './crypt.mjs'
import {social} from './social.mjs'
import {isWorkOrder} from './work-orders.mjs'
import {caravans} from './caravan.mjs'
import {cityTrade} from './city-trade.mjs'
import {livingWorld} from './living-world.mjs'
import {legendaryHunts,isLegendHunt} from './legendary-hunts.mjs'
import {cross} from './crossings.mjs'
import {isMural} from './group-board.mjs'
import http from 'node:http'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import path from 'node:path'
import {db,account,checkpoint,flush,address,owner,user,bind,limit,durableLocal} from './storage.mjs'
import {views} from './hero-view.mjs'
import './delta.js'
import {prepare,drop,frontier} from './frontier.mjs'
import './rules.js'
import './awakening.js'
import './journal.js'
import './rites.js'
import './attributes.js'
import './evolution.js'
import './grimoire.js'
import './lands.js'
import './isles.js'
import './jade.js'
import './terra.js'
import './umbra.js'
import './mountains.js'
import './deep.js'
import './sky.js'
import './abyss.js'
import './wings.js'
import './inner.js'
import {wildlife} from './wild.mjs'
import {realmsWorld,isIsle} from './isles.mjs'
import {expeditions} from './expeditions.mjs'
import {wardDamage} from './grimoire.mjs'
import {elementalHit,clearMark,masteryEchoTarget} from './elements.mjs'
import {beginCast,breakCast,casting,castNote,tickCast} from './casting.mjs'
import {clearSpecialty,guardSpecialty,footSpeed,receivedDamage,outgoingDamage,specialtyHit,finishSpecialtyAttack} from './subclasses.mjs'
import {campaign,inside} from './campaign.mjs'
import {staff} from './staff.mjs'
import {encounters} from './encounters.mjs'
import {life,prepareLife,justice,duelReward} from './life.mjs'
import {walkerView,walkerAction} from './wanderers.mjs'
import {mountTravel,rideStep,mountContactDamage} from './mount-progress.mjs'
import {realm} from './realm.mjs'
import {wings,isWings} from './wings.mjs'
import {inner,isInner,innerStrike} from './inner.mjs'
import {tower as towerOf} from './tower.mjs'
import {taming,isTaming} from './taming.mjs'
import {nature} from './nature.mjs'
import {seasons as seasonsOf,isFest} from './seasons.mjs'
import {legion as legionOf} from './legion.mjs'
import {works as worksOf,isWork} from './works.mjs'
import {masters as mastersOf,isMaster} from './masters.mjs'
import {riddles as riddlesOf,isRiddle} from './riddles.mjs'
import {livingLibrary,isLibrary} from './library-world.mjs'
import './ties.js'
import {ties as tiesOf,isTie} from './ties.mjs'
import './feud.js'
import {feud as feudOf,isFeud} from './feud.mjs'
import {yard as yardOf,isYard} from './yard.mjs'
import './captures.js'
import './rifts.js'
import './destiny.js'
import {destiny,isDestiny,fateStrike} from './destiny.mjs'
import {primer,isPrimer} from './primer.mjs'
import './geodes.js'
import {geodes,isGeo,geoStrike,geoLeech} from './geodes.mjs'
import './bellara.js'
import {bellara,isBella} from './bellara.mjs'
import {hourly} from './hourly.mjs'
import './folk.js'
import {racialReputation,isRacialRep} from './racial-reputation.mjs'
import {folk,isFolk,gradeStrike} from './folk.mjs'
import {stands,isStand} from './stands.mjs'
import {recoverTraining} from './instance-return.mjs'
import {wardrobe,isWardrobe} from './wardrobe.mjs'
import {homes as homesOf,isHome} from './home.mjs'
import {captures,isCapture,strikeBoost} from './captures.mjs'
import {together,walkOut} from './together.mjs'
import {hunting,isHunt,huntStrike} from './hunt.mjs'
import {evolution,isEvolution,strikeBonus,killBonus,stormReady} from './evolution.mjs'
import {storyView,finishStory,surveyView,discoverLandmark,finishSurvey} from './story.mjs'
import {eldorCampaign,isEldorStory} from './eldor-campaign.mjs'
import {immortals,isImmortal} from './immortals.mjs'
const {classes,recipes,runes,zone}=rules

db.exec('CREATE TABLE IF NOT EXISTS heroes(token TEXT PRIMARY KEY,data TEXT)')
const save=db.prepare('INSERT OR REPLACE INTO heroes VALUES (?,?)')
const players=new Map(), messages=[]
const sight=views(),bases=new WeakMap()
const HERO_SIGHT=1000,FAR=640
// Registra a falha sem encher o log quando ela se repete a cada ciclo.
const reported=new Map()
function report(where,error){
 const key=where+error?.message,t=Date.now()
 if(t-(reported.get(key)||0)<10000)return
 if(reported.size>200)reported.clear()
 reported.set(key,t)
 console.error('Falha em '+where+':',error)
}
// A primeira resposta é completa. Depois, só o que mudou desde a última confirmada.
// Diário, histórias e coleções mudam devagar: sem comando novo, valem por meio segundo.
const settled=new WeakMap(),SETTLE=500
function steady(p,seen,t,acted){
 const old=bases.get(p),raid=p.room===14||p.room>=15&&!rules.isCapital(p.room)&&!rules.atSea(p.room)
 if(!acted&&!raid&&old&&old.rev===seen&&t<(settled.get(p)||0))return true
 settled.set(p,t+SETTLE);return false
}
function reply(res,p,data,seen){
 if(!Number.isInteger(seen))return res.end(JSON.stringify(data))
 const old=bases.get(p),fresh=!old||old.rev!==seen,turn=(old?.rev||0)%4
 // Quem está fora da tela muda uma vez a cada quatro respostas. Alvo, grupo e golpe marcado não esperam.
 const calm=row=>row.id!==p.target&&!row.blast&&!(row.squad&&row.squad===p.squad)&&(Math.abs(row.x-p.x)>FAR||Math.abs(row.y-p.y)>FAR)
 const base=stateDelta.snapshot(data,row=>{
  if(row===p)return stateDelta.keys(p)
  if(!fresh&&turn&&row.type==null&&calm(row)){const kept=old.lists.mobs?.get(row.id)??old.lists.players?.get(row.id);if(kept)return kept}
  return sight.text(row)
 },old)
 if(!base.unique){bases.delete(p);return res.end(JSON.stringify(data))}
 base.rev=(old?.rev||Math.floor(Math.random()*1e9))+1
 bases.set(p,base)
 if(fresh)return res.end(JSON.stringify({...data,rev:base.rev}))
 res.end('{"id":'+JSON.stringify(p.id)+',"rev":'+base.rev+',"patch":'+stateDelta.encode(old,base,data)+'}')
}
const heroTokens=new WeakMap(), mountDirty=new Set()
function saveMountProgress(){for(const p of mountDirty)saveHero(p);mountDirty.clear()}
function saveHero(p){const token=heroTokens.get(p);if(token)save.run(token,JSON.stringify(p))}
const mobs=Array.from({length:55},(_,i)=>{
 const [x,y]=[[90,36],[-98,70],[146,-67],[-32,-108],[340,40],[-220,140],[30,160],[400,-140]][i]||[-510+i*173%1050,(i%2?1:-1)*(160+i*73%210)]
 let tier=x>310?3:Math.abs(y)>240?2:1
 return {x,y,tier,h:tier*75,max:tier*75,id:'m'+i}
})
const nodes=Array.from({length:62},(_,i)=>{
 let [x,y]=[[49,-42],[-62,10],[109,66],[-100,-57]][i]||[-500+i*157%1000,-370+i*103%740]
 return {x,y,type:i%2,id:'n'+i,ready:0}
})
const dist=(p,m)=>Math.hypot(p.x-m.x,p.y-m.y)
const river=y=>243+37*Math.sin(y/72)
function walk(x,y){return x> -1060&&x<580&&y> -405&&y<910&&(Math.abs(x-river(y))>42||Math.abs(y)<21||Math.abs(y-655)<24)&&!(x>-230&&x<-119&&y>-140&&y<-36)}
// Preserve starter encounters and keep the rest separated in projected space.
const placed=[{x:0,y:0},{x:-380,y:-150},{x:485,y:235}]
for(const [i,a] of [...mobs,...nodes].entries()){
 const radius=a.tier?65:34
 for(let k=0;k<700;k++){
 if((!a.tier||i<8||Math.hypot(a.x,a.y)>140)&&walk(a.x,a.y)&&placed.every(b=>dist(a,b)>radius))break
 const n=i*787+k*53
 a.x=Math.round(Math.sin(n*47.133)*537)
 a.y=Math.round(Math.cos(n*19.372)*376)
 }
 if(a.tier){a.tier=a.x>310?3:Math.abs(a.y)>240?2:1;a.max=a.h=a.tier*75}
 placed.push(a)
}
// West of the old boundary. Keep existing IDs, roads and spawns unchanged.
for(let i=0;i<20;i++){
 const x=-637-(i%4)*115,y=[-337,-194,i%2?87:-87,212,345][Math.floor(i/4)]+(i%2?9:-9)
 const elite=i===11||i===3,h=elite?620:245
 mobs.push({x,y,id:'west'+i,west:true,label:elite?'Vigia do trovão':'Fagulha errante',tier:3,elite,h,max:h})
 nodes.push({x:x-38,y:y+52,type:i%2,id:'oreWest'+i,ready:0})
}
for(let i=0;i<12;i++){
 const x=-930+i*127,y=i%2?805:513,h=x>310?525:310
 mobs.push({id:'south'+i,x,y,h,max:h,tier:3,native:true,elite:x>310,label:'Vespa do âmbar'})
 nodes.push({id:'amber'+i,x:x-32,y:y+36,type:i%2,ready:0})
}
import {atlas,populate} from './atlas.mjs'
import {fillForest,fillRegions} from './habitat.mjs'
fillForest(mobs,nodes,walk)
import {createEcos} from "./ecos.mjs"
const world=realm(db,players,mobs,messages,earn,stop,save,craft,p=>owner(heroTokens.get(p)))
const localTrade=cityTrade(world.data)
const living=livingWorld({onOutcome:(room,won,t)=>localTrade.effect(room,'defense',won?'win':'lose',t),data:world.data,players,earn,persist:()=>world.persist(),announce:line=>messages.push(line),damage(p,n,t){
 p.hp-=wardDamage(p,receivedDamage(p,Math.ceil(n*(p.guard>t?.35:1)),t,players.values()),t);p.flash=t;if(p.hp<=0)battle.down(p,t)
}})
const eldorStory=eldorCampaign({players,earn,save:saveHero,damage(p,n,t){
 p.hp-=wardDamage(p,receivedDamage(p,rules.resisted(Math.ceil(n*(p.guard>t?.35:1)),rules.battleStats(p),3),t,players.values()),t);p.flash=t;if(p.hp<=0)battle.down(p,t)
}})
const chronicle=immortals({players,earn,save:saveHero,open:(p,x,y)=>firmGround(p,x,y),canFight:(p,t)=>!bond.calm(p,t)&&!eldorStory.view(p,t).active&&!rareHunts.view(p,t).boss,damage(p,n,t){
 p.hp-=wardDamage(p,receivedDamage(p,rules.resisted(Math.ceil(n*(p.guard>t?.35:1)),rules.battleStats(p),3),t,players.values()),t);p.flash=t;if(p.hp<=0)battle.down(p,t)
}})
const rareHunts=legendaryHunts({players,earn,save:saveHero,open:(p,x,y)=>firmGround(p,x,y),canFight:(p,t)=>!bond.calm(p,t),notice:(p,text,t)=>{p.rareHuntNotice={text,at:t}},damage(p,n,t){
 p.hp-=wardDamage(p,receivedDamage(p,rules.resisted(Math.ceil(rules.challenge.damage(p,n)*(p.guard>t?.35:1)),rules.battleStats(p),0),t,players.values()),t);p.flash=t;if(p.hp<=0)battle.down(p,t)
}})
const caravan=caravans({onOutcome:(outcome,t)=>{localTrade.effect(3,'caravan',outcome,t);world.persist()},players,earn,saveHero,onDelivery:living.escorted,announce:line=>messages.push(line),damage(p,n,t){
 p.hp-=wardDamage(p,receivedDamage(p,Math.ceil(n*(p.guard>t?.35:1)),t,players.values()),t)
 p.flash=t
 if(p.hp<=0)battle.down(p,t)
}})
const expansion=frontier(players,mobs,nodes,world,messages,stop,home,earn)
for(const m of mobs)if(m.id==='m2'||/^wild(6|7|8|9|10|11|12|13)-3$/.test(m.id)){
 m.elite=true;m.max*=2;m.h=m.max
}
const ecos=createEcos(world.data,players)
const lands=atlas(world.data,players,stop)
const patrol=populate(mobs,nodes)
fillRegions(mobs)
const quest=expeditions({onWin:(p,boss,t)=>strikes.offer(p,boss,t),onFloor:(p,n,t)=>climb.floor(p,n,t),players,mobs,stop,save:saveHero,earn,messages,leader:p=>adventures.groupLeader(p),damage(p,amount,t,element){
 p.hp-=wardDamage(p,receivedDamage(p,martialWard(p,rules.resisted(Math.ceil(amount*(p.guard>t?.35:1)),rules.battleStats(p),element??0),element??0,t),t,players.values()),t)
 p.flash=t
 if(p.hp<=0)battle.down(p,t)
}})
const isles=realmsWorld({players,mobs,nodes,messages,stop,save:saveHero,earn,expeditions:quest})
const fauna=wildlife({players,mobs,earn})
const pals=taming({players,mobs,act:(...a)=>act(...a),stop,earn,save:saveHero,messages,fauna})
// Bichos do Atlas nunca mudam de região. Separá-los evita varrer o mundo a cada pedido.
const herds=Map.groupBy(mobs.filter(m=>m.atlas!=null),m=>m.atlas),veins=Map.groupBy(nodes.filter(n=>n.atlas!=null),n=>n.atlas)
const freeNodes=nodes.filter(n=>n.atlas==null&&n.isle==null),isleNodes=nodes.filter(n=>n.isle!=null)
const wilds=nature({data:world.data,players,mobs,herds,fauna,messages,earn,save:saveHero})
const hunts=hunting({players,mobs,herds,fauna,earn,save:saveHero,messages,open:(p,x,y)=>open(p,x,y)})
const looks=wardrobe({save:saveHero}),homes=homesOf({data:world.data,players,messages,stop:p=>stop(p),save:saveHero,persist:()=>world.persist()})
const fest=seasonsOf({data:world.data,players,messages,save:saveHero,persist:()=>world.persist()})
const builds=worksOf({data:world.data,nodes,veins,messages,earn,save:saveHero,persist:()=>world.persist(),stop:p=>stop(p)})
const legion=legionOf({data:world.data,players,mobs,herds,messages,earn,save:saveHero,persist:()=>world.persist(),works:builds.ready})
const guildhall=mastersOf({data:world.data,players,messages,earn,save:saveHero,persist:()=>world.persist()})
const enigmas=riddlesOf({data:world.data,players,messages,earn,save:saveHero,persist:()=>world.persist()})
const library=livingLibrary({data:world.data,earn,save:saveHero,stop:p=>stop(p),players,account:p=>owner(heroTokens.get(p)),persist:()=>world.persist()})
const guide=primer({save:saveHero,earn})
const climb=towerOf({data:world.data,earn,save:saveHero,messages,persist:()=>world.persist()})
const air=wings({save:saveHero,earn,messages,stop:p=>stop(p),ground:(p,x,y)=>firmGround(p,x,y)})
const walks=together({players,earn,save:saveHero})
const strikes=captures({players,act:(...a)=>act(...a),save:saveHero})
const core=inner({players,act:(...a)=>act(...a),save:saveHero})
core.target((p,id)=>{const a=enemies(p).filter(a=>a.tier&&!a.shield&&dist(a,p)<195);return id?a.find(a=>a.id===id):a.find(a=>a.id===p.target)||a.sort((x,y)=>dist(p,x)-dist(p,y))[0]})
strikes.target(p=>{const a=enemies(p).filter(a=>a.tier&&!a.shield&&dist(a,p)<195);return a.find(a=>a.id===p.target)||a.sort((x,y)=>dist(p,x)-dist(p,y))[0]})
let roamers=null,dwellers=null
const nearby=(p,herd)=>p.room||p.match?[]:rules.provinces.filter(z=>Math.abs(z.x-p.x)<1500&&Math.abs(z.y-p.y)<1450).flatMap(z=>herd.get(z.i)||[]).filter(a=>dist(a,p)<900)
const same=rules.sameSpace
const community=social(world.data,players,same,limit)
const bond=tiesOf({data:world.data,players,messages,community,earn,stop:p=>stop(p),save:saveHero,persist:()=>world.persist(),limit})
const clans=feudOf({data:world.data,players,mobs,messages,earn,stop:p=>stop(p),save:saveHero,persist:()=>world.persist(),down:(p,t)=>battle.down(p,t)})
const ground=yardOf({data:world.data,players,mobs,matches:expansion.matches,messages,persist:()=>world.persist(),down:(p,t)=>battle.down(p,t)})
const stones=geodes({data:world.data,messages,earn,save:saveHero,persist:()=>world.persist()})
const clockwork=hourly({data:world.data,players,mobs,herds,messages,earn,save:saveHero,persist:()=>world.persist()})
const coliseum=bellara({data:world.data,players,mobs,messages,earn,stop:p=>stop(p),save:saveHero,persist:()=>world.persist(),down:(p,t)=>battle.down(p,t)})
const kinship=folk({data:world.data,players,mobs,messages,earn,stop:p=>stop(p),save:saveHero,persist:()=>world.persist(),down:(p,t)=>battle.down(p,t)})
const racialRep=racialReputation({save:saveHero})
const plaza=stands({players,stop:p=>stop(p),persist:()=>world.persist()})
const omens=destiny({players,messages,earn,save:saveHero})
let marketTick=0
const open=(p,x,y)=>clans.inField(p)?clans.passes(p,x,y):p.aloft?rules.wings.sky(p,x,y):footed(p,x,y)
const footed=(p,x,y)=>rules.atSea(p.room)?isles.open(p,x,y):rules.isCapital(p.room)?rules.capital(p.room).open(x,y):p.room?Math.abs(x)<225&&Math.abs(y)<127:rules.inWar(p)?lands.passable(p,x,y,now()):rules.inSouth(x,y)?!rules.peakAt(x,y)||!!rules.peakAt(p.x,p.y):x< -1060||y< -405?x> -7060&&x<160&&y>(x< -1060?-4490:-2690)&&y<910:walk(x,y)
const firmGround=(p,x,y)=>p.room===rules.sky.room?rules.sky.solid(x,y):footed(p,x,y)&&(!!p.room||!rules.peakAt(x,y))
const adventures=campaign({players,mobs,world,messages,earn,home,stop,act,same,limit,canFight:(p,t)=>!bond.racing(p,t)})
const team=staff(world,mobs,players,messages,adventures)
const battle=encounters({players,mobs,stop,home,same,enemies,act,messages,onHeal:caravan.heal,onDown:saveHero,calm:(p,t)=>bond.calm(p,t),open})
const hero=evolution({players,act,save:saveHero})
const farol=farolChallenge({players,stop,hub:home,save:saveHero,damage(p,amount,t){
 p.hp-=wardDamage(p,receivedDamage(p,rules.resisted(Math.ceil(amount*(p.guard>t?.35:1)),rules.battleStats(p),3),t,players.values()),t)
 p.flash=t
 if(p.hp<=0)battle.down(p,t)
}})
const crypt=cryptRuns({players,stop,hub:home,save:saveHero,damage(p,amount,t){
 p.hp-=wardDamage(p,receivedDamage(p,Math.ceil(amount*(p.guard>t?.35:1)),t,players.values()),t)
 p.flash=t
 if(p.hp<=0)battle.down(p,t)
}})
const now=()=>Date.now()
function stop(p){cancelStreet(p);p.auto=null;p.gx=p.x;p.gy=p.y}
function home(p){releaseNinja(p,now());resetMartial(p);delete p.aloft;if(p.ecos)delete p.ecos.race;rideStep(p,now(),0);delete p.grimWard;clearMark(p);breakCast(p,'Conjuração interrompida.');clearSpecialty(p);p.down=0;delete p.deathLoss;p.hot=null;p.summon=null;if(rules.atSea(p.room))isles.wake(p);else{p.room=0;p.x=0;p.y=0}stop(p);p.hp=rules.stats(p).hp;p.root=0}
function earn(p,xp){
 if(rules.progression.gain(p,Math.round(fest.xp(xp,now())*rules.adminTuning.xpRate/100)))p.hp=rules.stats(p).hp
}
function craft(p,i){
 if(!Number.isInteger(i)||!recipes[i])return
 let [id,q,cost,lvl]=recipes[i]
 if(rules.craftLevel(p)<lvl)return 'Ofício insuficiente'
 let mult=[11,12,13].includes(id)?p.bag[id]+1:1
 if(Object.keys(cost).some(k=>p.bag[k]<cost[k]*mult))return 'Faltam materiais'
 for(let k in cost)p.bag[k]-=cost[k]*mult
 if([4,6].includes(id))p.practice[8]++;q=rules.yield(p,id,q);p.bag[id]+=q;p.crafts++;earn(p,6);chronicle.crafted(p)
 return '+'+q+' '+rules.items[id]
}
function localMobs(p){
 const list=[...(roamers??=mobs.filter(a=>a.atlas==null&&a.isle==null)).filter(a=>same(p,a)),...(rules.inRealm(p.room)?((dwellers??=Map.groupBy(mobs.filter(a=>a.isle!=null),a=>a.room)).get(p.room)||[]).filter(a=>dist(a,p)<900):[]),...nearby(p,herds),...lands.visible(p),...caravan.visible(p),...living.visible(p),...eldorStory.visible(p,now()),...chronicle.visible(p,now()),...rareHunts.visible(p,now())],guardian=farol.boss(p)??lighthouseGuardian(p)
 if(guardian)list.push(guardian)
 const rootBoss=crypt.boss(p);if(rootBoss)list.push(rootBoss)
 if(!p.room&&!p.match)list.push(...ecos.visible())
 return list
}
// Voando, só se enfrenta quem voa. "any" devolve também quem está na outra camada.
function enemies(p,any=false){
 const all=[...localMobs(p).filter(a=>a.h>0&&!heldNinjaMob(a,now())&&!(a.fort&&a.fort.team===p.team)&&(!a.caravan||caravan.enemies(p,now()).includes(a))&&(!a.livingWorld||living.enemies(p,now()).includes(a))),...[...players.values()].filter(a=>a!==p&&!a.down&&!a.out&&same(p,a)&&rules.hostile(p,a))]
 return any?all:all.filter(a=>rules.wings.reach(p,a))
}
function act(p,k,extra,finished=false){
 const t=now(),s=rules.stats(p)
 const servant=k===12,shot=k===13
 if(servant&&p.summon?.ninja&&!ninjaField(p))return
 if(!quest.canStrike(p,t)||p.out||p.down||!Number.isInteger(k)||k<0||k>13||k>=11&&!extra||p.cd[k]>t||!shot&&!servant&&p.lock>t)return
 if(bond.racing(p,t))return "Termine a corrida primeiro."
 if(!servant){bond.fight(p,t);ground.halt(p);plaza.shut(p,'Sua loja fechou.')}
 if(!shot&&!servant&&casting(p))return 'Já está conjurando.'
 const skill=extra||rules.skill(p,k,t),cost=skill.cost||0
 if(!shot&&p.mp<cost)return 'Mana insuficiente'
 if(!martialCost(p,skill,t))return 'Chi insuficiente. Acerte monstros com o golpe básico (1).'
 const item=k===4?6:runes[k-5]
 if(item&&!p.bag[item])return 'Crie mais na oficina'
 const area=[2,5,10,11,13].includes(k)
 let targets=enemies(p).filter(a=>(!skill.grimoire||a.tier)&&!a.shield&&(shot?inside(extra,a):(!servant||a.tier&&(!p.summon?.ninja||!a.name&&!a.elite&&!a.scripted))&&dist(a,p)<(k===0?s.range:skill.radius||195)))
 .sort((a,b)=>(b.id===p.target)-(a.id===p.target)||dist(p,a)-dist(p,b))
 if([1,2].includes(p.room)&&targets.some(a=>a.name)&&mobs.some(a=>same(p,a)&&!a.name&&a.h>0))targets=targets.filter(a=>!a.name)
 const heal=k===3||k===4||k===7
 if(!heal&&!targets.length)return rules.wings.over(p)?'Pouse para lutar: Shift + Espaço.':'Sem alvo ao alcance'
 if(!finished&&!shot&&!servant&&skill.cast){
   if(p.root>t)return 'Imobilização impede a conjuração.'
   stop(p)
   return beginCast(p,skill,t,()=>act(p,k,k===11?rules.rites(p)[0]:undefined,true))
 }
 if(!martialSpend(p,skill,t))return 'Chi insuficiente.'
 if(k===11){p.cool[0]=t+skill.cd;p.rite={i:0,t,x:p.x,y:p.y}}
 else if(!servant&&!shot)p.cd[k]=t+skill.cd
 if(!servant){if(!shot){p.lock=t+260;p.mp-=cost}p.fx=shot?11:k;p.at=t;p.strikes=[]}
 if(item)p.bag[item]--
 const restore=n=>p.hp=Math.min(s.hp,p.hp+n)
 if(heal){
 if(k===3){p.guard=t+skill.guardMs;guardSpecialty(p,t)}
 const before=p.hp;restore(skill.heal);if(k===3&&p.hp>before)kinship.healed(p,t);return
 }
 if(!servant&&!targets[0].dummy){p.hits++;p.practice[k===0?rules.loadout(p).weapon:4]++}
 let appliedHits=0
 const protectedBoss=a=>a.tier&&a.name&&!a.design&&!a.runBoss&&a.room&&mobs.some(m=>same(p,m)&&!m.name&&m.h>0)
 const direct=targets.slice(0,area?12:1)
 const echo=shot&&skill.classMastery?.echoRange?masteryEchoTarget(skill.classMastery,direct.find(a=>a.tier&&!a.farolGuardian&&!protectedBoss(a)),targets,enemies(p).filter(a=>!a.farolGuardian&&!protectedBoss(a))):null
 const hitTargets=echo?[...direct,echo]:direct
 for(let a of hitTargets){
 // A população pode colapsar no meio do golpe em área: a presa que sumiu não é outro abate.
 if(a.tier&&a.h<=0||protectedBoss(a))continue
 const echoHit=a===echo
 const strike=echoHit?{...skill,element:3,masteryEcho:true}:skill
 const result=elementalHit(p,a,k,strike,martialDamage(p,a,outgoingDamage(p,a,k,echoHit?skill.classMastery.echoDamage:skill.damage,t),t),t)
 let damage=a.cryptBoss&&a.barrier?0:a.challenge?farol.strike(p,a,k,result,t):a.farolGuardian?strikeGuardian(a,k,result,t):result.damage
 damage=ecos.damage(p,a,t,damage)
 if(a.tier){damage=walkOut(p,geoStrike(p,a,gradeStrike(p,fateStrike(p,a,innerStrike(p,strikeBoost(p,huntStrike(p,a,strikeBonus(p,a,damage,t),t),t),t),t)),t));strikes.hit(p,a,t);if(a.legion)damage=legion.strike(p,a,damage,result.type,t)}
 if(a.fort)damage=clans.strike(p,a,damage)
 if(a.dummy){p.tx=a.x;p.ty=a.y;if(!servant)p.strikes.push([a.x,a.y,damage,false,result]);ground.hit(p,a,damage,t);continue}
 // Chefes de expedição: couraça (menos de 1) ou atordoado (mais de 1).
 if(a.soft)damage=Math.max(1,Math.round(damage*a.soft))
 if(a.farolGuardian&&!a.barrier)clearMark(a)
 if(k===6)p.iceUntil=t+4000
 if(k===1)p.iceUntil=0
 if(skill.rootMs&&(!skill.grimoire||!a.name&&!a.farolGuardian))a.root=Math.max(a.root||0,t+(a.tier?skill.rootMs:skill.rootPvpMs))
 if(skill.restoreHit)restore(skill.restoreHit)
 if(servant){
 p.summon.tx=a.x;p.summon.ty=a.y;p.summon.hit=t;restore(Math.ceil(damage*(skill.leechPct??25)/100))
 }else{p.tx=a.x;p.ty=a.y}
 if(!servant&&skill.leechPct)restore(Math.ceil(damage*skill.leechPct/100))
 a.flash=t
 if(a.tier){
 if(a.name&&!a.design&&!a.runBoss){
 a.contributors??={};a.contributors[p.id]=t
 }
 if(a.runBoss&&a.phase===1&&a.h-damage<=a.max*.7){damage=a.h-Math.floor(a.max*.7);a.shield=true}
 if(!servant)p.strikes.push([a.x,a.y,damage,a.h<=damage,result]);const applied=Math.max(0,Math.min(a.h,damage));a.h-=damage;if(a.air)air.hit(p,a)
 if(applied>0){quest.mythicHit(p,a,applied);appliedHits++;geoLeech(p,a,applied);martialHit(p,a,k,applied,t)}specialtyHit(p,a,k,applied,t)
 if(a.hourly){clockwork.hit(p,a,applied);continue}
 if(a.siege||a.fort||a.mimic||a.bella!=null||a.master!=null)continue
 if(a.eco){ecos.hit(p,a,t,applied);continue}
 if(a.cryptBoss){crypt.hit(p,a,t);continue}
 if(a.caravan){caravan.hit(p,a,t,applied);continue}
 if(a.livingWorld){living.hit(p,a,t,applied);continue}
 if(a.immortalBoss){chronicle.hit(p,a,t,applied,servant);continue}
 if(a.eldorStoryBoss){eldorStory.hit(p,a,t);continue}
 if(a.rareHunt){rareHunts.hit(p,a,t,applied);continue}
 if(a.farolGuardian){
 if(a.challenge)farol.win(p,a,t)
 else if(winLighthouse(p,a))saveHero(p)
 continue
 }
 if(a.h<=0&&a.cooperative){clearMark(a);a.respawn=Infinity;continue}
 if(a.h<=0){if(!servant)rememberNinjaKill(p,a,t);clearMark(a);rules.creditKill(p,a,t);a.respawn=t+rules.respawn.base(a);p.kills++
 adventures.distribute(p,a);killBonus(p,t);pals.killed(p);wilds.killed(p,a,t);hunts.killed(p,a,t);strikes.killed(a,t);core.killed(p,a);bond.killed(p,a);omens.killed(p,a,t);stones.killed(p,a,t);kinship.killed(p,a,t);walks.killed(p,a);guildhall.killed(p,a)
 if(Number.isInteger(a.atlas)&&(a.elite||Math.random()<.12)){
  let id=a.atlas*20+Math.floor(Math.random()*20)
  if(rules.sundries[id].atk&&p.supplies?.[id])id+=6
  rules.awardSupply(p,id)
 }
 if(a.x0!=null){a.x=a.x0;a.y=a.y0;a.respawn=t+rules.respawn.region(a)}
 if(a.x0!=null&&Math.sin(t/90000)<0)earn(p,10*a.tier)
 if(p.guild&&world.data.owner===p.guild)p.gold+=5
 if(a.design)a.respawn=t+a.seconds*1000
 else if(a.runBoss||a.ward)a.respawn=Infinity
 else if(a.name)world.loot(a,t)
 else if(a.room&&a.x0==null)a.respawn=Infinity
 if(p.kills%3===0){p.gold+=30;p.bag[6]++}
 racialRep.killed(p,a,t);if(!servant){living.killed(p,a,t);eldorStory.killed(p,a);chronicle.killed(p,a)}}
 }else{
 if(!(p.defense?.[a.id]>t)){
 a.defense??={};a.defense[p.id]=t+30000
 }
 damage=ground.vex(a,receivedDamage(a,Math.ceil(damage*(a.guard>t?.22:.57)),t,players.values()),t);p.strikes.push([a.x,a.y,damage,false,result]);const applied=Math.max(0,Math.min(a.hp,damage));a.hp-=damage
 if(applied>0)appliedHits++;specialtyHit(p,a,k,applied,t)
 a.practice[3]++
 if(a.hp<=0)clearMark(a)
 if(a.hp<=0&&p.match){battle.down(a,t);continue}
 if(a.hp<=0){if(p.room===10){const loss=Math.ceil(a.bag[2]/4);p.bag[2]+=loss;a.bag[2]-=loss}
 if(rules.inWar(p)){battle.down(a,t);p.honor++;continue}
 justice(p,a,t,messages);battle.down(a,t,true);if(duelReward(p,a,t)){p.honor++;p.gold+=25;earn(p,45)}messages.push(p.name+' venceu '+a.name+' na fronteira.')}
 }
 }
 finishSpecialtyAttack(p,k,appliedHits,t)
 if(!servant&&direct[0]?.tier&&!direct[0].dummy)core.gain(p,appliedHits,t)
 if(!servant&&stormReady(p,hitTargets.filter(a=>a.tier).length))hero.storm(p,t)
}
let alphaEpoch=0,alphaSaved=-1,alphaFailed=false
const worldTimer=setInterval(()=>{
 alphaEpoch++
 try{tickWorld(now())}catch(error){report('ciclo do mundo',error)}
 sight.touch();roamers=dwellers=null
},50)
function tickWorld(t){
 patrol(t);lands.tick(t);ecos.tick(t)
 if(t>=marketTick){marketTick=t+1000;const marketExpired=world.market.expire(t),workExpired=world.orders.expire(t);if(marketExpired||workExpired)world.persist()}
 community.tick(t);world.tick(t);expansion.tick(t);adventures.tick(t);battle.tickMobs(t);caravan.tick(t);living.tick(t);eldorStory.tick(t);chronicle.tick(t);rareHunts.tick(t);farol.tick(t);crypt.tick(t);isles.tick(t);fauna.tick(t);wilds.tick(t);hunts.tick(t);walks.tick(t);homes.tick(t);fest.tick(t);climb.tick(t);legion.tick(t);guildhall.tick(t);enigmas.tick(t);bond.tick(t);clans.tick(t);clockwork.tick(t);coliseum.tick(t);kinship.tick(t);plaza.tick(t);ground.tick(t)
 for(const m of mobs)if(m.sigil?.until<=t)clearMark(m)
 for(let m of mobs)if(!m.disabled&&m.h<=0&&t>m.respawn){
 m.h=m.max
 if(!m.design&&m.room&&m.name)for(let n of mobs)if(n.room===m.room)n.h=n.max
 }
 // Um herói com dados ruins não pode parar o reino dos outros.
 for(const [token,p] of players)try{stepHero(token,p,t)}catch(error){report('herói '+p.id,error)}
}
function stepHero(token,p,t){
 if(p.sigil?.until<=t)clearMark(p)
 if(t-p.last>12000){releaseNinja(p,t);resetMartial(p);adventures.leave(p);save.run(token,JSON.stringify(p));mountDirty.delete(p);players.delete(token);return}
 if(p.hp<=0&&!p.down&&!p.out){battle.down(p,t);return}
 tickCast(p,t)
 if(isles.step(p,t)){rideStep(p,t,0);return}
 if(p.out||battle.tickHero(p,t)){rideStep(p,t,0);return}
 if(p.auto){
 let a=[...nodes,...enemies(p,true)].find(a=>same(p,a)&&a.id===p.auto)
 if(!a||a.ready>t)stop(p)
 else if(dist(p,a)<(a.type!=null?42:rules.stats(p).range-2)){
 p.gx=p.x;p.gy=p.y
 // Clicou em algo do chão enquanto voava: chega e pousa.
 if(p.aloft&&!a.air){if(firmGround(p,p.x,p.y))air.land(p,t);else{p.gx=a.x;p.gy=a.y}}
 else if(!p.aloft&&a.air){stop(p);p.wingNote={text:'Está no ar. Voe para alcançar: Shift + Espaço.',at:t}}
 else if(a.type!=null){let j=[5,8,6,7][a.type];if(a.type!==1)p.practice[j]++
 if(a.type>=2)p.stock[a.type-2]+=1+rules.mastery(p,j)
 else p.bag[a.type]+=3+(a.type===0?rules.mastery(p,j):0)+(p.pet===2?1:0)+Math.floor(Math.sqrt(p.gathers/10))
 if(Math.random()*100<rules.evolution.bonus(p,4)+rules.tame.bonus(p,'m')+rules.zodiac.bonus(p,'coleta')){if(a.type>=2)p.stock[a.type-2]++;else p.bag[a.type]++}
 if(fest.gather(a.type,t)){if(a.type>=2)p.stock[a.type-2]++;else p.bag[a.type]++}
 p.gathers++;a.ready=t+(a.garden?7500:15000);earn(p,4);stop(p);racialRep.gathered(p,a,t);eldorStory.gathered(p,a);chronicle.gathered(p,a)}
 else act(p,0)
 }else{p.gx=a.x;p.gy=a.y}
 }
 air.step(p,t);core.step(p,t);bond.step(p,t);omens.step(p,t);stones.step(p,t);plaza.step(p)
 const [goalX,goalY]=cityGoal(p)
 let dx=goalX-p.x,dy=goalY-p.y,speed=air.speed(p,t)??bond.speed(p,t)??mountTravel(p,t)??(rules.tame.riding(p)?rules.tame.speed(p.pal):4*footSpeed(p,t)*omens.pace(p)),s=speed/Math.max(speed,Math.hypot(dx,dy))
 const beforeX=p.x,beforeY=p.y
 if(!(p.root>t)){
 const city=rules.capital(p.room)
 if(city&&clearStreet(city,p.x,p.y,p.x+dx*s,p.y+dy*s)){p.x+=dx*s;p.y+=dy*s}
 else{
 // Montanha no caminho: contorna pela base.
 const wall=!p.room&&!p.match&&!p.aloft&&(dx||dy)&&!rules.peakAt(p.x,p.y)&&rules.peakAt(p.x+dx*s,p.y+dy*s)
 if(wall){const [u,v]=rules.peakSlide(wall,p.x,p.y,goalX,goalY);dx=u*speed;dy=v*speed;s=1}
 if(open(p,p.x+dx*s,p.y))p.x+=dx*s
 if(open(p,p.x,p.y+dy*s))p.y+=dy*s
 }
 }
 const movedX=p.x-beforeX,movedY=p.y-beforeY
 if(Math.hypot(movedX,movedY)>.01)p.facing=Math.atan2(.42*movedX+.65*movedY,.84*movedX-.54*movedY)
 pals.step(p,t)
 if(rideStep(p,t,Math.hypot(p.x-beforeX,p.y-beforeY),beforeX))mountDirty.add(p)
 const pulse=lighthousePulse(p,t)
 if(pulse){p.hp-=wardDamage(p,receivedDamage(p,rules.resisted(pulse,rules.battleStats(p),3),t,players.values()),t);if(p.hp<=0){battle.down(p,t);return}}
 if(t-(p.regen||0)>=1000){p.regen=t
 let stats=rules.stats(p)
 p.mp=Math.min(stats.mp,p.mp+rules.challenge.mana(p)+(p.pet===3?2:0)+p.talents[2]*([1,5].includes(p.job)?2:1))
 let n=bond.calm(p,t)?0:mobs.reduce((v,m)=>v+(same(p,m)&&m.h>0&&!heldNinjaMob(m,t)&&rules.wings.reach(p,m)&&!(m.root>t)&&dist(p,m)<(m.reach??(m.name?196:m.west?54:m.x0!=null?41:42+25*m.tier))?(m.name?2:m.tier):0),0)
 if(n){p.practice[3]++;p.grimContact=t}
 if(n){
 const contact=receivedDamage(p,rules.resisted(mountContactDamage(p,Math.max(1,rules.challenge.damage(p,n*(p.guard>t?3:9))-rules.mastery(p,3))),rules.battleStats(p),0),t,players.values())
 p.hp-=wardDamage(p,caravan.sheltered(p,t)?Math.min(contact,3):contact,t)
 }
 else p.hp=Math.min(stats.hp,p.hp+rules.challenge.life(p)+rules.raceRest(p)+(p.mount===1&&rules.riding(p)?2:0))
 if(p.hp<=0){if(p.room===10)p.bag[2]-=Math.ceil(p.bag[2]/4);battle.down(p,t)}}
}
function persistAll(){saveMountProgress();world.persist()}
// No alpha em disco, grave todo o reino uma vez por ciclo antes de responder.
// Comandos que alteram estado exigem uma nova transação antes do sucesso.
function alphaCommit(force=false){
 if(!durableLocal)return
 if(alphaFailed)throw Error('Gravação local indisponível')
 if(!force&&alphaSaved===alphaEpoch)return
 try{persistAll();alphaSaved=alphaEpoch}catch(error){alphaFailed=true;report('persistência alpha',error);setTimeout(()=>process.exit(1),50);throw error}
}
const saveTimer=setInterval(()=>{try{if(durableLocal)alphaCommit(true);else persistAll()}catch(error){report('gravação',error)}checkpoint()},2000)
// Desligamento: recusa pedidos novos, para o mundo, espera os pedidos já aceitos e
// só então grava. Assim, nada confirmado ao jogador fica de fora da última cópia.
const SHUTDOWN_LIMIT=8000
let closing=false,working=0,idle=()=>{}
async function shutdown(){
 if(closing)return
 closing=true
 // Vale para tudo, inclusive uma consulta presa. O Docker mata o processo em 10 s.
 setTimeout(()=>{
 console.error('Prazo de desligamento esgotado. As últimas alterações podem não ter sido gravadas.')
 process.exit(1)
 },SHUTDOWN_LIMIT)
 clearInterval(worldTimer);clearInterval(saveTimer)
 if(working)await new Promise(done=>{idle=done})
 let saved=true
 try{persistAll()}catch(error){saved=false;report('gravação final',error)}
 await flush()
 // Tempo para as últimas respostas saírem pela rede.
 setTimeout(()=>process.exit(saved?0:1),100)
}
// O corpo é lido antes de contar o pedido: um envio lento não segura o desligamento.
async function accept(req,res,where,limit,work){
 try{
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>limit)throw new SyntaxError('Pedido grande demais')}
 if(closing)return unavailable(res)
 working++
 try{await work(body)}finally{if(!--working)idle()}
 }catch(error){fail(res,where,error)}
}
function unavailable(res){res.writeHead(503,{'Retry-After':'5',Connection:'close'});res.end()}
process.on('SIGTERM',shutdown)
process.on('SIGINT',shutdown)
const root=import.meta.dirname
let revision=/^[a-f0-9]{7,40}$/.test(process.env.VALDORA_RELEASE_SHA||'')?process.env.VALDORA_RELEASE_SHA:null
try{if(!revision)revision=execFileSync('git',['rev-parse','--short','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{}
function parse(body){
 const data=JSON.parse(body)
 if(!data||typeof data!=='object')throw new SyntaxError('Pedido inválido')
 return data
}
// Pedido malformado é culpa de quem envia. O resto é defeito nosso e vai para o log.
function fail(res,where,error){
 const client=error instanceof SyntaxError||error?.code==='ECONNRESET'
 if(!client)report(where,error)
 if(!res.headersSent)res.writeHead(client?400:500)
 res.end()
}
async function syncHero(req,res,body){
 let {seen,ecoView,cancelCast,shot,rite,ally,release,focus,action,token,x,y,walk,k,msg,auto,create,recipe,recall,talent,community:communityRequest,market}=parse(body),p=players.get(token),note,libraryRead
 const did=!!(action||talent!=null),newlyLoaded=!p
 const login=user(req),owns=owner(token)
 if(owns&&owns!==login)return res.end(JSON.stringify({note:'Entre na conta do personagem.'}))
 if(process.env.ACCOUNTS_ONLY==='1'&&!login)return res.end(JSON.stringify({note:'Entre ou cadastre uma conta do Valdora antes de criar seu personagem.',loginRequired:true}))
 if(process.env.ACCOUNTS_ONLY==='1'&&token&&!owns)return res.end(JSON.stringify({note:'Personagem não pertence a esta conta. Escolha outro ou crie um novo.'}))
 const ban=adventures.banned(p,token)
 if(ban||login&&world.data.desk.bans.some(a=>a.account===login&&a.until>Date.now()))return res.end(JSON.stringify({note:'Acesso suspenso pela equipe.'}))
 if(!p&&typeof token==='string'){
 const row=db.prepare('SELECT data FROM heroes WHERE token=?').get(token)
 if(row){p=JSON.parse(row.data);resetMartial(p);p.gender=p.gender===1?1:0;if(!Number.isInteger(p.race)||p.race<0||p.race>=rules.races.length)p.race=0;if(adventures.banned(p,token))return res.end(JSON.stringify({note:'Acesso suspenso pela equipe.'}));p.queue=0;if(p.match&&!recoverTraining(p)){p.match=null;p.out=false;home(p)}p.talents??=[0,0,0];stop(p);clearMark(p);players.set(token,p)}
 }
 if(!p){
 if(!create)return res.end('{}')
 if(!limit("create"+address(req),24,60000))return res.end(JSON.stringify({note:"Aguarde antes de criar outro personagem."}))
 let {job,race,skin,hair,color,name,gender=0}=create
 if(gender!==0&&gender!==1)return res.end(JSON.stringify({note:"Aparência inválida. Escolha masculino ou feminino."}))
 if(![job,race,skin,hair,color].every((v,i)=>Number.isInteger(v)&&v>=0&&v<[rules.classes.length,rules.races.length,rules.skin.length,rules.hair.length,rules.colors.length][i])||typeof name!=='string'||!/^[-\p{L}0-9 ]{2,16}$/u.test(name.trim()))return res.end(JSON.stringify({note:'Use um nome de 2 a 16 letras ou números.'}))
 if(!rules.raceAllows(race,job))return res.end(JSON.stringify({note:'Esta classe não está disponível para '+rules.raceInfo(race).name+'. Escolha uma classe compatível.'}))
 token=randomUUID();p={id:randomUUID(),name:name.trim(),job,race,gender,skin,hair,color,level:1,xp:0,gold:0,kills:0,honor:0,gathers:0,crafts:0,hits:0,talents:[0,0,0],bag:[5,5,4,0,0,0,3,2,2,2,1,0,0,0,0,0],cd:Array(11).fill(0)}
 guide.fresh(p);bind(token,login);home(p)
 const spawn=[[0,0],[-25,-11],[0,26],[22,-25]][players.size%4]
 p.x=p.gx=spawn[0];p.y=p.gy=spawn[1];p.mp=rules.stats(p).mp;players.set(token,p);save.run(token,JSON.stringify(p))
 }
 heroTokens.set(p,token)
 p.cool??=Array(6).fill(0);farol.recover(p);crypt.recover(p);quest.recover(p);note=world.prepare(p);prepareLife(p);prepare(p);adventures.init(p);p.last=now();pals.prepare(p);hunts.prepare(p,p.last);rareHunts.prepare(p,p.last);strikes.prepare(p);looks.prepare(p);homes.prepare(p);walks.prepare(p);guide.prepare(p);air.prepare(p);core.prepare(p);bond.prepare(p);omens.prepare(p);stones.prepare(p);clockwork.prepare(p);coliseum.prepare(p);kinship.prepare(p);racialRep.prepare(p,p.last);plaza.prepare(p);clans.prepare(p);ground.prepare(p);fest.prepare(p,p.last);note=guildhall.prepare(p)||note;enigmas.prepare(p);rules.resetDaily(p,p.last)
 if(!limit('sync'+token,60,1000)){res.writeHead(429);return res.end()}
 // Saídas explícitas são as únicas ações de instância aceitas também para nocauteados.
 if(p.match&&((action?.op==='bellaLeave'&&coliseum.playing(p))||(action?.op==='duelLeave'&&kinship.live(p,p.last)))){
  breakCast(p,'Conjuração cancelada.');note=action.op==='bellaLeave'?coliseum.action(p,action,p.last):kinship.action(p,action,p.last)
  action=null;x=y=walk=focus=recipe=rite=k=talent=shot=null;recall=false
 }
 if(p.down||p.out){
 if(release===true&&p.down&&!p.match){if(rules.atSea(p.room))home(p);else if(p.room>=CRYPT_START)crypt.action(p,'cryptLeave',p.last);else if(p.room>=1000)farol.action(p,'farolLeave',p.last);else home(p)}
 x=y=walk=action=focus=recipe=rite=k=talent=null;recall=false
 }
 if((action||recipe!=null||talent!=null||recall)&&!limit('act'+token,15,1000)){action=null;recipe=talent=null;recall=false;note='Aguarde um instante.'}
 if(action&&isIsle(action.op)){
  note=casting(p)&&action.op!=='expLeave'?'Aguarde a conjuração.':isles.action(p,action,p.last)
  if(['isleWreck','isleSalvage'].includes(action.op)||p.room===rules.abyss.room&&['isleDecode','isleTalk','passage'].includes(action.op))await checkpoint()
  action=null;sight.touch();roamers=dwellers=null
 }
 if(rules.atSea(p.room)){
  if(recall||action&&['queue','road','travel','visit','atlas','launch','cross'].includes(action.op)){recall=false;action=null;note=(rules.realm(p.room)||rules.isles).leave}
 }else if(p.room>=CRYPT_START){
  if(recall||action&&!['cryptLeave','cryptRoot'].includes(action.op)){action=null;note='Saia pelo painel da Cripta antes de viajar ou interagir.'}
  recall=false;recipe=null
 }else if(p.room>=1000){
  if(recall||action&&!['farolLeave','farolIce','farolLightning','farolAppearance','farolInterrupt'].includes(action.op)) {action=null;note='Saia pelo painel do Farol antes de viajar ou interagir.'}
  recall=false;recipe=null
 }
 if(p.room>=15&&!rules.isCapital(p.room)&&!rules.atSea(p.room)&&action&&['queue','road','travel','visit'].includes(action.op)){action=null;note='Saia da raid pelo painel N.'}
 if(isYard(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':action.op==='chestOpen'?ground.open(p,p.last):ground.start(p,p.last);action=null}
 if(isFeud(action?.op)&&(!p.match||action.op==='warLeave')){note=casting(p)?'Aguarde o fim da conjuração.':clans.action(p,action,p.last);action=null;sight.touch();roamers=dwellers=null}
 if(p.match){recall=false;action=null;recipe=null;talent=null}
 if(isImmortal(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':chronicle.action(p,action,p.last);await checkpoint();action=null}
 if(isEldorStory(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':eldorStory.action(p,action,p.last);await checkpoint();action=null}
 if(action?.op==='joinCedroDefense'){note=casting(p)?'Aguarde o fim da conjuração.':living.join(p,p.last);action=null}
 if(action&&['joinCaravan','repairCaravan','recoverCaravan','cedarRecipe','amberBanner'].includes(action.op)){
  note=casting(p)?'Aguarde o fim da conjuração.':caravan.action(p,action,p.last)
  if((action.op==='repairCaravan'&&note.startsWith('Consertando'))||(action.op==='recoverCaravan'&&note.startsWith('Recuperando')))stop(p)
  action=null
 }
 if(action&&(isMural(action.op)||action.op==='declineInvite')){
  note=adventures.action(p,action,p.last);action=null
 }
 if(action?.op==='atlas'){
  note=casting(p)?'Aguarde a conjuração.':lands.travel(p,action.i,p.last)
  action=null
 }
 if(action?.op==='ecos'){
  note=casting(p)?'Aguarde a conjuração.':typeof action.key==='string'?ecos.menu(p,p.last,action.key).note:'Ação inválida.'
  action=null;ecoView=true
 }
 if(action?.op==='southSupply'){
  note=casting(p)?'Aguarde o fim da conjuração.':expansion.act(p,action,p.last)
  world.persist();await checkpoint()
  action=null
 }
 if(action?.op==='corcelCosmetic'){
  note=collectionAction(p,action);saveHero(p);await checkpoint();action=null
 }
 if(action?.op==='mastery'){
  note=casting(p)?'Aguarde o fim da conjuração.':rules.investSpecializationMastery(p)
  if(note.endsWith(' +1'))save.run(token,JSON.stringify(p))
  action=null
 }
 p.talents??=[0,0,0]
 if(Number.isInteger(talent)&&talent>=0&&talent<3&&rules.points(p)>0)p.talents[talent]++
 if(cancelCast===true)breakCast(p,'Conjuração cancelada.')
 // Teclado: direção em eixos da tela, não um destino baseado em uma posição antiga.
 // O limite de 28 unidades impede seguir andando indefinidamente se a conexão cair.
 if(Array.isArray(walk)&&walk.length===2&&walk.every(v=>Number.isInteger(v)&&Math.abs(v)<=1)){
  const [u,v]=walk,dx=(.65*u+.54*v)/.7728,dy=(-.42*u+.84*v)/.7728,n=Math.hypot(dx,dy)
  if(n){x=p.x+28*dx/n;y=p.y+28*dy/n;auto=null}
  else{stop(p);x=y=null;auto=null}
 }
 if(Number.isFinite(x)&&Number.isFinite(y)){bond.moved(p);if(Math.hypot(x-p.x,y-p.y)>1||auto)breakCast(p,'Conjuração interrompida ao se mover.');cancelStreet(p);if(Array.isArray(walk)&&walk.length===2&&walk.every(v=>Number.isInteger(v)&&Math.abs(v)<=1))steerStreet(p);p.gx=rules.isCapital(p.room)?Math.max(-619,Math.min(x,619)):rules.atSea(p.room)?Math.max(-1799,Math.min(x,1799)):Math.max(-9499,Math.min(x,579));p.gy=Math.max(-4489,Math.min(rules.south.end-1,y));p.target=p.auto=typeof auto==='string'?auto:null}
 if(msg!=null){note=community.send(p,msg,p.last,team.role(owns),team.muted(p));if(!note&&msg?.channel==='local')enigmas.heard(p,msg.text,p.last)}
 if(communityRequest?.action){
 const result=community.action(p,communityRequest.action,p.last)
 note=result.note
 if(result.changed){world.persist();await checkpoint()}
 }
 if(messages.length>20)messages.splice(0,messages.length-20)
 if(recall){if(zone(p))note='Saia da fronteira para retornar';else home(p)}
 if(recipe!=null)note=craft(p,recipe)
 if(typeof focus==='string'&&enemies(p).some(a=>a.id===focus&&dist(a,p)<235)){stop(p);p.target=focus}
 if(Number.isInteger(k)&&k>=0&&k<=10)note=act(p,k)
 if(shot&&typeof shot==='object'){const held=bond.fight(p,p.last);if(held)note=held;else{ground.halt(p);note=adventures.fire(p,shot,p.last)}}
 if(rite!=null){const held=bond.fight(p,p.last);if(held)note=held;else{ground.halt(p);note=battle.cast(p,rite,ally,now())}}
 if(action&&['acceptWanderer','claimWanderer'].includes(action.op)){
  const result=walkerAction(p,action.op,action.id,p.last,earn)
  if(result.changed){saveHero(p);await checkpoint()}
  note=result.note;action=null
 }
 if(action&&['cryptStart','cryptLeave','cryptRoot','cryptForge','cryptLook'].includes(action.op)){
  note=casting(p)&&action.op!=='cryptLeave'?'Aguarde a conjuração.':crypt.action(p,action.op,p.last,action.i);action=null
 }
 if(action&&['farolStart','farolVeteran','farolLeave','farolIce','farolLightning','farolAppearance','farolInterrupt'].includes(action.op)){
  note=casting(p)?'Aguarde a conjuração.':farol.action(p,action.op,p.last);action=null
 }
 if(action&&['startLighthouse','finishLighthouse'].includes(action.op)){
  const before=p.lighthouse?.stage
  note=lighthouseAction(p,action.op,p.last,earn)
  if(before!==p.lighthouse?.stage)saveHero(p)
  action=null
 }
 if(isEvolution(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':hero.action(p,action,p.last);action=null}
 if(isWings(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':air.action(p,action,p.last);action=null}
 if(isTie(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':bond.action(p,action,p.last,team.muted(p));if(action.op.startsWith('post'))await checkpoint();action=null}
 if(isBella(action?.op)&&(!p.match||action.op==='bellaLeave')){note=casting(p)?'Aguarde o fim da conjuração.':coliseum.action(p,action,p.last);action=null}
 if(isFolk(action?.op)&&(!p.match||action.op==='duelLeave')){note=casting(p)?'Aguarde o fim da conjuração.':kinship.action(p,action,p.last);action=null}
 if(isRacialRep(action?.op)){
  if(casting(p))note='Aguarde o fim da conjuração.'
  else{const result=racialRep.action(p,action,p.last);note=result.note;if(result.changed)await checkpoint()}
  action=null
 }
 if(isStand(action?.op)&&!p.match){note=casting(p)?'Aguarde o fim da conjuração.':plaza.action(p,action,p.last,team.muted(p));if(action.op==='standBuy')await checkpoint();action=null}
 if(isGeo(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':p.match?'Termine a partida.':stones.action(p,action,p.last);if(action.op!=='orbUse')await checkpoint();action=null}
 if(isDestiny(action?.op)){note=action.op==="fateUse"&&bond.racing(p,p.last)?"Termine a corrida primeiro.":casting(p)?'Aguarde o fim da conjuração.':omens.action(p,action,p.last);action=null}
 if(isInner(action?.op)){note=action.op!=="spiritPick"&&bond.racing(p,p.last)?"Termine a corrida primeiro.":casting(p)?'Aguarde o fim da conjuração.':core.action(p,action,p.last);action=null}
 if(isCapture(action?.op)){note=bond.racing(p,p.last)?"Termine a corrida primeiro.":casting(p)?'Aguarde o fim da conjuração.':strikes.action(p,action,p.last);action=null}
 if(action?.op==='walkTogether'){note=walks.action(p);action=null}
 if(isFest(action?.op)){note=fest.action(p,action,p.last);action=null}
 if(isWork(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':builds.action(p,action,p.last);action=null}
 if(isMaster(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':guildhall.action(p,action,p.last);if(['plazaSell','plazaBuy','plazaCancel'].includes(action.op))await checkpoint();action=null}
 if(isLibrary(action?.op)){libraryRead=casting(p)?{note:'Aguarde a conjuração.'}:library.action(p,action,p.last);note=libraryRead.note||note;await checkpoint();action=null}
 if(isRiddle(action?.op)){note=enigmas.touch(p,action.id,p.last,action.item);action=null}
 if(isPrimer(action?.op)){note=guide.action(p,action);action=null}
 if(isWardrobe(action?.op)){note=looks.action(p,action);action=null}
 if(isHome(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':homes.action(p,action,p.last);homes.sync(p);action=null}
 looks.collect(p)
 if(isLegendHunt(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':rareHunts.action(p,action,p.last);action=null}
 if(isHunt(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':hunts.action(p,action,p.last);action=null}
 if(isTaming(action?.op)){note=casting(p)?'Aguarde o fim da conjuração.':pals.action(p,action,p.last);action=null}
 if(isWorkOrder(action?.op)){
  note=casting(p)?'Aguarde o fim da conjuração.':world.orders.handle(p,action,p.last)
  world.persist();await checkpoint()
  action=null
 }
 if(action){note=action.op==='learn'?(casting(p)?'Aguarde a conjuração.':rules.learnPath(p,action.i)):action.op==='cross'?(casting(p)?'Aguarde a conjuração.':cross(p,action.id,mobs,p.last,stop)):action.op==='attribute'?(casting(p)?'Aguarde o fim da conjuração.':rules.investAttribute(p,action.i)):action.op==='finishSurvey'?finishSurvey(p,p.last,earn):action.op==='finishStory'?finishStory(p,p.last,earn):['craftTome','equipTome','seal','squad','invite','accept','leaveGroup','launch','exitRaid','mystery','report'].includes(action.op)?adventures.action(p,action,p.last):action.op==='daily'?rules.claim(p,action.i,p.last,earn):['queue','war','road','branch','tech','depth','forge','equip','recycle','refine','enchant','socket'].includes(action.op)?expansion.act(p,action):['sell','buy','cancel','bid','join','leave','found','travel','guildKick','guildLead','guildLock'].includes(action.op)?world.handle(p,action,p.last):['shop','supplyBuy'].includes(action.op)&&(wilds.closed(p,p.last)||legion.shut(p))||life(p,action,earn,stop,players.values(),localTrade.local(p.room,p.last).pct);world.persist();if(['sell','buy','cancel','bid'].includes(action.op))await checkpoint();if(['display','house','publicHome','animal'].includes(action.op))save.run(token,JSON.stringify(p));if(action.op==='attribute'&&note?.endsWith(' +1'))save.run(token,JSON.stringify(p))}
 if(p.aloft&&p.aloft.room!==(p.room||0))delete p.aloft
 looks.collect(p);if(action&&['publicHome','house','display','animal'].includes(action.op))homes.sync(p);walks.refresh(p)
 const hosts=[...players.values()].filter(a=>a.house&&a.publicHome&&a!==p)
 if(p.room!==5)p.visiting=null
 const host=p.visiting?hosts.find(a=>a.id===p.visiting)||homes.ghost(p,p.visiting):p
 if(!host){p.room=3;p.visiting=null;p.x=p.y=0;stop(p);note='A visita terminou.'}
 const estate={list:rules.isTown(p.room)?hosts.map(a=>({id:a.id,name:a.name,town:a.house,count:a.gallery.filter(Boolean).length})):[]}
 if(p.room===5){estate.name=host.name;estate.gallery=host.gallery;estate.garden=host.ecos?.crop;estate.hen=host.ecos?.hen;estate.home=homes.look(host)}
 if(reachValley(p)){saveHero(p);note=note||'Vale dos Raios encontrado · Siga até as ruínas.'}
 const found=discoverLandmark(p,p.last)
 if(found){save.run(token,JSON.stringify(p));note=note||'Descoberta: '+found}
 note=guide.step(p)||note
 const castingNote=castNote(p)
 // Um comando muda o mundo no meio do ciclo. Só andar pode reaproveitar a vista.
 const acted=!!(create||shot||rite!=null||k!=null||did||recipe!=null||talent!=null||release||recall||communityRequest||note)
 if(acted||!bases.has(p)){sight.touch();roamers=dwellers=null}
 alphaCommit(acted||newlyLoaded)
 const calm=steady(p,seen,p.last,acted),slow=make=>calm?stateDelta.keep:make()
 reply(res,p,{token,id:p.id,war:lands.view(p),echoMap:ecos.markers(p),ecos:ecoView===true?ecos.menu(p,p.last).cards:undefined,estate,collection:slow(()=>collectionView(p)),note:note||castingNote,casting:casting(p),walkers:walkerView(p,p.last),immortals:chronicle.view(p,p.last),story:slow(()=>storyView(p)),survey:slow(()=>surveyView(p)),lighthouse:slow(()=>lighthouseView(p)),crypt:crypt.view(p,p.last),isle:isles.view(p,p.last),nature:wilds.view(p,p.last),ward:slow(()=>homes.view(p)),season:slow(()=>fest.view(p.last)),legion:legion.view(),works:slow(()=>builds.view(p)),plaza:slow(()=>guildhall.view(p,p.last)),library:library.view(p),libraryRead,odd:enigmas.view(p,p.last),tie:bond.live(p,p.last),ties:slow(()=>bond.view(p,p.last)),siege:clans.live(p,p.last),call:clans.calls(p,p.last),feud:slow(()=>clans.view(p,p.last)),yard:ground.view(p,p.last),geo:slow(()=>stones.view(p)),hourly:clockwork.view(),hall:coliseum.live(p,p.last),sign:coliseum.mine(p),duel:kinship.live(p,p.last),folk:slow(()=>kinship.view(p)),stands:plaza.view(p),bella:slow(()=>coliseum.view(p,p.last)),tower:p.room===rules.sky.room?slow(()=>climb.view(p)):undefined,enigmas:slow(()=>enigmas.book(p,p.last)),farol:farol.view(p,p.last),caravan:caravan.view(p,p.last),livingWorld:living.view(p,p.last),cityTrade:localTrade.view(p,p.last),eldorStory:eldorStory.view(p,p.last),rareHunts:rareHunts.view(p,p.last),adventure:slow(()=>adventures.view(p,p.last)),wanted:slow(()=>[...players.values()].filter(a=>a.bounty).map(a=>[a.name,a.bounty])),players:[...players.values()].filter(a=>a===p||same(p,a)&&(p.room||dist(p,a)<HERO_SIGHT||p.squad&&a.squad===p.squad)).map(a=>a===p?a:sight.hero(a,p.last)).concat(quest.allies(p).map(a=>({...sight.hero(a,p.last),maxHp:a.full,ally:a.role}))),front:slow(()=>expansion.view(p,now())),nodes:[...(rules.inRealm(p.room)?isleNodes.filter(a=>same(p,a)&&dist(a,p)<900):freeNodes.filter(a=>same(p,a))),...nearby(p,veins)],mobs:localMobs(p),messages,now:now(),realm:world.view(p,p.last,market!==false),...(communityRequest||msg!=null?{community:community.view(p,p.last,communityRequest?.find)}:{})},seen)
}
http.createServer(async(req,res)=>{
 if(closing||alphaFailed)return unavailable(res)
 const url=req.url.split('?')[0]
 if(url==='/ready'){if(durableLocal)try{alphaCommit(true)}catch{return unavailable(res)};res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({ready:true}))}
 if(url==='/version'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({build:'playtest-integrado-1',revision,classes:rules.classes.length,routes:rules.routes.length/2}))}
 if(req.method==='POST'&&req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403);return res.end()}
 if(url==='/staff')return accept(req,res,url,8000,body=>team.endpoint(req,res,body))
 if(url==='/account'&&req.method==='POST')return accept(req,res,url,3000,body=>account(req,res,body))
 if(url==='/sync'&&req.method==='POST')return accept(req,res,url,2048,body=>syncHero(req,res,body))
 let file={'/library-ui.js':'library-ui.js','/delta.js':'delta.js','/walk-motion.js':'walk-motion.js','/lands.js':'lands.js','/lands-art.js':'lands-art.js','/lands-scene.js':'lands-scene.js','/lands-draw.js':'lands-draw.js','/isles.js':'isles.js','/jade.js':'jade.js','/jade-art.js':'jade-art.js','/jade-draw.js':'jade-draw.js','/terra.js':'terra.js','/terra-art.js':'terra-art.js','/terra-draw.js':'terra-draw.js','/umbra.js':'umbra.js','/umbra-art.js':'umbra-art.js','/umbra-draw.js':'umbra-draw.js','/mountains.js':'mountains.js','/cartography.js':'cartography.js','/world-map.js':'world-map.js','/mobile-controls.js':'mobile-controls.js','/mobile-controls.css':'mobile-controls.css','/mountains-art.js':'mountains-art.js','/deep.js':'deep.js','/deep-art.js':'deep-art.js','/deep-draw.js':'deep-draw.js','/sky.js':'sky.js','/abyss.js':'abyss.js','/abyss-draw.js':'abyss-draw.js','/sky-art.js':'sky-art.js','/sky-draw.js':'sky-draw.js','/wings.js':'wings.js','/wings-ui.js':'wings-ui.js','/inner.js':'inner.js','/ties.js':'ties.js','/feud.js':'feud.js','/destiny.js':'destiny.js','/geodes.js':'geodes.js','/bellara.js':'bellara.js','/folk.js':'folk.js','/racial-reputation.js':'racial-reputation.js','/racial-reputation-ui.js':'racial-reputation-ui.js','/folk-ui.js':'folk-ui.js','/bellara-ui.js':'bellara-ui.js','/geodes-ui.js':'geodes-ui.js','/destiny-ui.js':'destiny-ui.js','/feud-ui.js':'feud-ui.js','/ties-ui.js':'ties-ui.js','/inner-ui.js':'inner-ui.js','/wild.js':'wild.js','/evolution.js':'evolution.js','/taming.js':'taming.js','/nature.js':'nature.js','/nature-ui.js':'nature-ui.js','/hunt.js':'hunt.js','/legendary-hunts.js':'legendary-hunts.js','/legendary-hunts-ui.js':'legendary-hunts-ui.js','/masters.js':'masters.js','/masters-ui.js':'masters-ui.js','/riddles.js':'riddles.js','/realmlife.js':'realmlife.js','/realmlife-ui.js':'realmlife-ui.js','/primer.js':'primer.js','/primer-ui.js':'primer-ui.js','/wardrobe.js':'wardrobe.js','/wardrobe-ui.js':'wardrobe-ui.js','/home.js':'home.js','/home-ui.js':'home-ui.js','/captures.js':'captures.js','/captures-ui.js':'captures-ui.js','/rifts.js':'rifts.js','/rifts-ui.js':'rifts-ui.js','/fortaleza.js':'fortaleza.js','/fortaleza-ui.js':'fortaleza-ui.js','/hunt-ui.js':'hunt-ui.js','/taming-ui.js':'taming-ui.js','/evolution-ui.js':'evolution-ui.js','/wild-art.js':'wild-art.js','/wild-draw.js':'wild-draw.js','/isles-art.js':'isles-art.js','/isles-draw.js':'isles-draw.js','/capitals.js':'capitals.js','/atlas.js':'atlas.js','/crypt-ui.js':'crypt-ui.js','/vigilia-ui.js':'vigilia-ui.js','/caravan-ui.js':'caravan-ui.js','/wanderers.js':'wanderers.js','/immortals.js':'immortals.js','/immortals-ui.js':'immortals-ui.js','/ride-motion.js':'ride-motion.js','/inventory-ui.js':'inventory-ui.js','/inventory.css':'inventory.css','/grimoire.js':'grimoire.js','/grimoire-ui.js':'grimoire-ui.js','/grimoire.css':'grimoire.css','/community.js':'community.js','/community.css':'community.css','/mounts.png':'mounts.png','/mounts.js':'mounts.js','/camera.js':'camera.js','/story.js':'story.js','/eldor-campaign-ui.js':'eldor-campaign-ui.js','/adventure.js':'adventure.js','/codex.js':'codex.js','/studio.js':'studio.js','/admin':'admin.html','/admin.js':'admin.js','/rites.js':'rites.js','/attributes.js':'attributes.js','/subclasses.js':'subclasses.js','/support.js':'support.js','/support.css':'support.css','/journal.js':'journal.js','/finish.js':'finish.js','/finish.css':'finish.css','/awakening.js':'awakening.js','/play.js':'play.js','/life.js':'life.js','/realm.js':'realm.js','/':'index.html','/game.js':'game.js','/rules.js':'rules.js','/ui.css':'ui.css','/companhias-ui.js':'companhias-ui.js','/collections-ui.js':'collections-ui.js','/mural-ui.js':'mural-ui.js'}[url]
 if(!file){res.writeHead(404);res.end();return}
 res.setHeader('Cache-Control','no-cache');res.setHeader('Content-Type',file.endsWith('png')?'image/png':file.endsWith('js')?'text/javascript':file.endsWith('css')?'text/css':'text/html; charset=utf-8');fs.createReadStream(path.join(root,file)).on('error',error=>{report('arquivo '+file,error);if(!res.headersSent)res.writeHead(500);res.end()}).pipe(res)
}).listen(Number(process.env.PORT)||3000)
