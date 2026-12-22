// Primeira hora: heróis antigos intocados, ordem, presentes únicos, pular, escolha final, dados estranhos e servidor de verdade.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
for(const f of ['rules','awakening','rites','attributes','evolution','journal','lands','isles','jade','terra','umbra','mountains','deep','sky','wings','wild','taming','nature','hunt','primer'])await import('./'+f+'.js')
const {primer}=await import('./primer.mjs'),G=rules.primer
const make=(o={})=>({id:'a',name:'Nova',job:0,race:0,level:1,room:0,x:0,y:0,gold:0,xp:0,kills:0,gathers:0,crafts:0,bag:Array(22).fill(0),pack:[],worn:[],practice:Array(9).fill(0),completed:0,...o})
let saves=0;const w=primer({save(){saves++},earn:(p,n)=>p.xp+=n})
assert.equal(new Set(G.steps.map(s=>s.key)).size,G.steps.length);for(const s of G.steps){assert(s.say.length<150&&s.hint.length<90,s.key);assert(s.count?s.goal>0:typeof s.done==='function')}for(const n of Object.values(G.reveals))assert(n<G.steps.length)
// Herói antigo: nada muda, tudo aparece.
{const p=make();w.prepare(p);assert.equal(w.step(p),null);assert(!('primer' in p));for(const k of Object.keys(G.reveals))assert(G.shows(p,k));assert.equal(G.gift(p),null);assert.match(w.action(p,{op:'primerGift'}),/conhece/)}
// Caminho inteiro, na ordem.
{
 const p=make();w.fresh(p);w.prepare(p);assert(!G.shows(p,'guildas'));assert.equal(w.step(p),null);const at=()=>G.step(p)?.key,go=(o,next)=>{Object.assign(p,o);assert.match(w.step(p)||'',/./,'não saiu de '+at());assert.equal(at(),next)}
 go({x:-37,y:40},'golpe');go({kills:1},'magia');p.cd=[0,5];go({},'colheita');assert.equal(G.gift(p),null);go({gathers:2},'oficina');assert(G.shows(p,'oficina'));assert.equal(G.gift(p).key,'colheita');assert.match(w.action(p,{op:'primerGift'}),/bolsa/);assert.equal(p.bag[0],3);assert.match(w.action(p,{op:'primerGift'}),/Nenhum/);assert.equal(p.bag[0],3)
 go({crafts:1},'peca');p.pack=Array(36).fill({});assert.match(w.action(p,{op:'primerGift'}),/espaço/);p.pack=[];w.action(p,{op:'primerGift'});assert.equal(p.pack.length,1);go({worn:[p.pack[0].id]},'maia');go({storyEldor:{completedAt:1}},'vila');go({room:3},'contrato');go({quest:{i:0,start:0}},'montaria');assert.equal(G.progress(p,G.step(p)),1);go({level:3},'sul');assert.equal(G.gift(p).key,'montaria');w.action(p,{op:'primerGift'});assert.equal(p.gold,60)
 go({room:0,villages:[36]},'bichos');go({fauna:'7'},'caderno');p.quarry={pick:1};assert.match(w.step(p),/Escolha um caminho/);assert(G.choosing(p));assert.match(w.action(p,{op:'primerPath',id:'x'}),/desconhecido/);assert.match(w.action(p,{op:'primerPath',id:'constructor'}),/desconhecido/);const gold=p.gold;assert.match(w.action(p,{op:'primerPath',id:'artesao'}),/Criar/);assert.equal(p.gold,gold+80);assert.match(w.action(p,{op:'primerPath',id:'artesao'}),/já terminou/);assert(!G.on(p));assert(G.shows(p,'guildas'));assert(saves>10)
}
// Escolher antes da hora não vale; pular abre tudo e não tira o presente já ganho.
{const p=make({kills:9,gathers:9,x:-37,y:35,cd:[0,1]});w.fresh(p);w.step(p);assert.equal(G.step(p).key,'oficina','quem já fez passa direto');assert.match(w.action(p,{op:'primerPath',id:'cacador'}),/Termine/);w.action(p,{op:'primerSkip'});assert(!G.on(p));assert(G.shows(p,'guildas'));assert.match(w.action(p,{op:'primerGift'}),/bolsa/);assert.match(w.action(p,{op:'primerSkip'}),/já terminou/)}
for(const bad of [5,null,{},{n:-1},{n:'2'},{n:1e9},{n:2,got:'x',end:{}}]){const p=make({primer:bad}),z=primer({save(){},earn(){}});z.prepare(p);z.step(p);G.gift(p);assert(!p.primer||p.primer.n<=G.steps.length)}
// Toda parte da tela citada existe.
{const html=readFileSync(new URL('index.html',import.meta.url),'utf8'),ui=readFileSync(new URL('primer-ui.js',import.meta.url),'utf8');for(const k of Object.keys(G.reveals))if(k!=='abas')assert(new RegExp('[{,]'+k+':\\[').test(ui),k);for(const q of ['diary','awaken','chronicle','realmMenu','chatDock','menus'])assert(html.includes('id='+q)||html.includes('id="'+q),q)}
// A estrada de luz leva até o sul, sem atravessar o rio nem voltar atrás.
{const river=y=>243+37*Math.sin(y/72),p={x:-20,y:60};let steps=0;for(;steps<4000;steps++){const g=G.onward(p);if(!g)break;const n=Math.hypot(g.x-p.x,g.y-p.y);p.x+=(g.x-p.x)/n*4;p.y+=(g.y-p.y)/n*4;assert(p.x>-1060&&p.y>-405&&Math.abs(p.x-river(p.y))>45);assert(!(p.x>-230&&p.x<-119&&p.y>-140&&p.y<-36),'na parede da cabana')}assert(steps<800&&p.y>940,'não chegou: '+p.y)}
// ---- Servidor de verdade.
const dir=mkdtempSync(join(tmpdir(),'hora-')),DB=join(dir,'t.sqlite'),PORT=3966,wait=ms=>new Promise(r=>setTimeout(r,ms));let child
const url='http://127.0.0.1:'+PORT,boot=async()=>{child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT,DB,DATABASE_URL:''},stdio:'ignore'});for(let i=0;i<80;i++){try{await fetch(url);return}catch{await wait(100)}}throw Error('servidor não abriu')}
const down=async()=>{const end=new Promise(r=>child.once('exit',r));child.kill('SIGTERM');await end},post=async b=>(await fetch(url+'/sync',{method:'POST',body:JSON.stringify(b)})).json(),me=d=>d.players.find(p=>p.id===d.id)
try{
 await boot();for(const f of ['primer.js','primer-ui.js'])assert.equal((await fetch(url+'/'+f)).status,200);const {token}=await post({token:null,create:{name:'Novata',job:1,race:0,skin:0,hair:0,color:0}});let r
 for(let i=0;i<60;i++){r=await post({token,x:-37,y:38});if(me(r).primer.n)break;await wait(60)}assert.equal(me(r).primer.n,1);await down();await boot();r=await post({token});assert.equal(me(r).primer.n,1);r=await post({token,action:{op:'primerSkip'}});assert.match(r.note,/Boa viagem/);const o=await post({token:null,create:{name:'Outra',job:1,race:0,skin:0,hair:0,color:0}});r=await post({token:o.token});assert(!('primer' in (r.players.find(p=>p.name==='Novata')||{})))
}finally{child?.kill();await wait(200);rmSync(dir,{recursive:true,force:true})}
console.log('Primeira hora: '+G.steps.length+' passos, presentes, pular, três caminhos, heróis antigos intocados e reinício OK')
