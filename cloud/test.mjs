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
await push('delete',403,'guest')
await push('delete',200,'editor')
e.version++
await push('restore',200,'admin')
e.version++
e.payments.push(pay)
await push('payment')
await push('import',403)
await push('import',403,'admin')
await archive({DB,ARCHIVE})
await archive({DB,ARCHIVE})
const a=await list(ARCHIVE,'admin',0)
assert.deepEqual(a,await list(DB,'admin',0))
assert.equal(a.events.length,7)
assert.equal(a.events.at(-1).entry.deleted,false)
assert.equal(a.events.at(-1).entry.payments.length,2)
console.log('Passed: payment conflicts, balances, roles, default, reopen, trash, restore, import, incremental archive')
import {tables,session} from './access.js'
await tables(DB)
const request=(body,token='',owner='admin',path='/api/pin')=>session(DB,new Request('https://example.com'+path,{headers:{Cookie:token},...(body?{method:'POST',body:JSON.stringify({owner,...body})}:{})}))
assert.equal((await request(null,'','editor','/api/ledger')).status,401)
assert.equal((await request({op:'create',pin:'111'})).status,400)
assert.equal((await request({op:'create',pin:'0432'})).status,403)
const salt=crypto.randomUUID(),bytes=new TextEncoder()
const k=await crypto.subtle.importKey('raw',bytes.encode('0432'),'PBKDF2',false,['deriveBits'])
const proof=Buffer.from(await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode(salt),iterations:100000,hash:'SHA-256'},k,256)).toString('hex')
await DB.prepare('INSERT INTO pins(owner,salt,proof) VALUES(?,?,?)').bind('admin',salt,proof).run()
const login=await request({op:'unlock',pin:'0432'})
const cookie=login.headers.get('Set-Cookie').split(';')[0]
assert.equal(await request(null,cookie,'admin','/api/ledger'),'admin')
assert.equal(await request(null,cookie,'editor','/api/ledger'),'admin')
assert.equal((await request({op:'create',pin:'7654'},cookie,'editor')).status,403)
assert(login.headers.get('Set-Cookie').includes('Max-Age=600;'))
const clock=Date.now
Date.now=()=>clock()+600001
assert.equal((await request(null,cookie,'admin','/api/ledger')).status,401)
Date.now=clock
assert((await (await request(null,cookie)).json()).ok)
await request({op:'lock'},cookie)
assert.equal((await request(null,cookie,'admin','/api/ledger')).status,401)
assert.equal((await request({op:'unlock',pin:'0432'})).status,200)
for(let i=0;i<5;i++)assert.equal((await request({pin:'9876',op:'unlock'})).status,403)
assert.equal((await request({pin:'9876',op:'unlock'})).status,429)
const fresh={...e,id:crypto.randomUUID(),litres:2.25,version:0}
await push('create',200,'editor',fresh)
assert.equal((await list(DB,'admin',0)).events.at(-1).entry.litres,2.25)
console.log('PIN, cookie, lock, retry and litre tests passed')

const edit={...fresh,version:1,location:'Updated',amount:13000}
await push('edit',200,'admin',edit)
await push('edit',409,'admin',edit)
await push('edit',400,'admin',{...edit,version:2,amount:1})
const latest=(await list(DB,'admin',0)).events.at(-1).entry
assert.equal(latest.location,'Updated')
assert.deepEqual(latest.payments,fresh.payments)
console.log('Session expiry, edit, conflict and payment tests passed')
const legacy={...fresh,id:crypto.randomUUID(),closed:true,amount:12000,location:''}
await push('recover',200,'admin',legacy)
await push('recover',409,'admin',legacy)
// Two independent device sessions use the same incremental event stream.
const family=db()
await init(family)
await tables(family)
await family.prepare('INSERT INTO pins(owner,salt,proof) VALUES(?,?,?)').bind('admin',salt,proof).run()
async function device(){
 const result=await session(family,new Request('https://example.com/api/pin',{method:'POST',body:JSON.stringify({op:'unlock',pin:'0432'})}))
 const Cookie=result.headers.get('Set-Cookie').split(';')[0]
 return new Request('https://example.com/api/ledger',{headers:{Cookie}})
}
const phone=await device(),laptop=await device()
assert.notEqual(phone.headers.get('Cookie'),laptop.headers.get('Cookie'))
const reader=await session(family,laptop)
assert.equal((await list(family,reader,0)).events.length,0)
assert.equal(await write(family,await session(family,phone),{op:'create',entry:fresh}),200)
const first=(await list(family,reader,0)).events[0]
assert.equal(first.entry.id,fresh.id)
assert.equal(await write(family,await session(family,phone),{op:'edit',entry:edit}),200)
assert.equal((await list(family,reader,first.seq)).events[0].entry.location,'Updated')
console.log('Two signed-in devices see the same new and edited entry')
const mobileKey=crypto.randomUUID()
const mobileLogin=await session(family,new Request('https://example.com/api/pin',{method:'POST',headers:{'X-Ledger-Page':mobileKey},body:JSON.stringify({op:'unlock',pin:'0432'})}))
const mobileCookie=mobileLogin.headers.get('Set-Cookie').split(';')[0]
const mobileRead=key=>session(family,new Request('https://example.com/api/ledger',{headers:{Cookie:mobileCookie,'X-Ledger-Page':key}}))
assert.equal(await mobileRead(mobileKey),'admin')
assert.equal((await mobileRead(crypto.randomUUID())).status,401)
assert.equal((await mobileRead('')).status,401)
assert.equal(await session(family,laptop),'admin')
for(const [product,unit,expected] of [['A to Z','L','KG'],['Involon','KG','L'],['NetLiv','KG','L'],['New item','KG','KG']]){
 const item={...fresh,id:crypto.randomUUID(),product,unit}
 assert.equal(await write(family,'admin',{op:'create',entry:item}),200)
 assert.equal((await list(family,reader,0)).events.at(-1).entry.unit,expected)
}
console.log('Locked reopened mobile sessions, independent laptop, KG and L persistence passed')
