// Online SQLite backup consistent with WAL, verified before exposing the resulting file.
// Copy the completed file to encrypted off-host storage; never serve it over HTTP.
import {DatabaseSync,backup} from 'node:sqlite'
import {chmodSync,existsSync,renameSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
const from=process.env.DB,to=process.argv[2]
if(!from||!to||resolve(from)===resolve(to)||existsSync(to))throw Error('Informe destino novo, distinto do banco ativo.')
process.umask(0o077)
const tmp=to+'.partial'
if(existsSync(tmp))throw Error('Backup parcial já existe; confira antes de remover.')
const source=new DatabaseSync(from,{readOnly:true})
try{
 await backup(source,tmp)
 chmodSync(tmp,0o600)
 const copy=new DatabaseSync(tmp,{readOnly:true})
 try{if(copy.prepare('PRAGMA quick_check').all().some(x=>x.quick_check!=='ok'))throw Error('Backup corrompido.')}finally{copy.close()}
 renameSync(tmp,to)
 console.log('Backup SQLite íntegro.')
}catch(err){rmSync(tmp,{force:true});throw err}finally{source.close()}
