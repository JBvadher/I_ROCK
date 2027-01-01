import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {init,write,list,archive} from './ledger.js'
function db(){
 const db=new DatabaseSync(':memory:')
 return {prepare(sql){
 const r=db.prepare(sql)
 const bind=(...args)=>({first:()=>r.get(...args),run:()=>({meta:r.run(...args)}),all:()=>({results:r.all(...args)})})
 return {...bind(),bind}
 },batch:actions=>actions.map(a=>a.run())}
}
const DB=db(),ARCHIVE=db()
await init(DB)
let e={id:crypto.randomUUID(),version:0,kind:'Sale',name:'Test',location:'Test',product:'Test',amount:10000,closed:false,date:'2025-01-01',payments:[]}
const push=async(op,status=200,role='editor',entry=e)=>assert.equal(await write(DB,role,{op,entry}),status,op)
await push('create',400,'editor',{...e,location:''})
await push('create')
await push('create',409)
e.version=1
const pay={amount:5000,date:'2025-02-01',method:'Google Pay'}
e.payments.push(pay)
await Promise.all([push('payment'),push('payment',409)])
e.version++
await push('payment',400,'editor',{...e,payments:[pay,{...pay,amount:5001}]})
await push('default')
e.version++
await push('reopen')
e.version++
await push('delete',403)
await push('delete',200,'admin')
e.version++
await push('restore',200,'admin')
e.version++
e.payments.push(pay)
await push('payment')
await push('import',403)
await push('import',409,'admin')
await archive({DB,ARCHIVE})
await archive({DB,ARCHIVE})
const a=await list(ARCHIVE,'admin',0)
assert.deepEqual(a,await list(DB,'admin',0))
assert.equal(a.events.length,7)
assert.equal(a.events.at(-1).entry.deleted,false)
assert.equal(a.events.at(-1).entry.payments.length,2)
console.log('Passed: payment conflicts, balances, roles, default, reopen, trash, restore, import, incremental archive')
