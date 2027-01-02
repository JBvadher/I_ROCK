const schema="CREATE TABLE IF NOT EXISTS events (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL, version INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, stamp TEXT NOT NULL, data TEXT NOT NULL, UNIQUE(id,version))"
const amount=n=>Number.isSafeInteger(n)&&n>0&&n<=99999999999
const date=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)&&s<=new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Kolkata"})
const valid=s=>typeof s==='string'&&s.trim()&&s.length<=150
function checked(e,legacy){
 if(!e||!valid(e.id)||!/^[-a-f0-9]{36}$/i.test(e.id)||!valid(e.name)||!valid(e.product)||(!valid(e.location)&&!(legacy&&e.location===""))||!amount(e.amount)||!date(e.date)||!['Sale','Purchase','Extra income'].includes(e.kind)||typeof e.closed!=='boolean'||!Array.isArray(e.payments))return null
 let total=0
 for(const p of e.payments){
  if(!p||!amount(p.amount)||!date(p.date)||p.date<e.date||!['Cash','Google Pay'].includes(p.method)||e.kind==='Purchase'&&p.date!==e.date)return null
  total+=p.amount
 }
 if(total>e.amount||e.closed&&total===e.amount||e.kind==='Purchase'&&total!==e.amount)return null
 const {id,name,product,location,amount:price,kind,date:day,closed}=e
 if(e.litres!=null&&(!Number.isFinite(e.litres)||e.litres<=0||e.litres>1000000))return null
 if(e.unit!=null&&!['L','KG'].includes(e.unit))return null
 const label=product.trim().replace(/\s+/g,' ').toLowerCase()
 const unit=kind==='Extra income'?null:label==='a to z'?'KG':['netliv','involon'].includes(label)?'L':e.unit||'L'
 return {id,name,product,location,unit,litres:e.litres??null,amount:price,kind,date:day,closed,payments:e.payments.map(({date,amount,method})=>({date,amount,method}))}
}
export async function init(db){await db.prepare(schema).run()}
export async function write(db,role,{op,entry}){
 const admin=role==='admin'||role==='editor'
 if(!admin||op==='import')return 403
 if(!['create','recover','delete','restore','edit','payment','default','reopen'].includes(op))return 400
 const e=checked(entry,op!=='create')
 if(!e)return 400
 let next=e,version=1
 if(op!=='recover'&&op!=='create'){
  const old=await db.prepare('SELECT data FROM events WHERE id=? ORDER BY version DESC LIMIT 1').bind(e.id).first()
  if(!old)return 409
  const prev=JSON.parse(old.data)
  if(prev.version!==entry.version||!!prev.deleted!==(op==='restore'))return 409
  version=prev.version+1
  next={...prev}
  if(op==='delete'||op==='restore')next.deleted=op==='delete'
  else if(op==='edit')next=e
  else if(op==='payment'){
   if(prev.closed||e.payments.length!==prev.payments.length+1)return 400
   next.payments=[...prev.payments,e.payments.at(-1)]
  }else{
   if(prev.closed!==(op==='reopen'))return 400
   next.closed=op==='default'
  }
  if(!checked(next,true))return 400
 }else if(op==='create'&&e.closed)return 400
 const r=await db.prepare('INSERT OR IGNORE INTO events(id,version,actor,action,stamp,data) VALUES (?,?,?,?,?,?)')
 .bind(e.id,version,role,op,new Date().toISOString(),JSON.stringify({...next,version})).run()
 return r.meta.changes?200:409
}
export async function list(db,role,after){
 const {results}=await db.prepare('SELECT * FROM events WHERE seq>? ORDER BY seq LIMIT 100').bind(after).all()
 return {role,events:results.map(({seq,actor,action,stamp,data})=>({seq,actor,action,stamp,entry:JSON.parse(data)}))}
}
export async function archive({DB,ARCHIVE}){
 await init(DB);await init(ARCHIVE)
 const last=await ARCHIVE.prepare('SELECT MAX(seq) AS n FROM events').first()
 let cursor=last.n||0
 for(let batch=0;batch<20;batch++){
  const {results}=await DB.prepare('SELECT * FROM events WHERE seq>? ORDER BY seq LIMIT 40').bind(cursor).all()
  if(!results.length)break
  await ARCHIVE.batch(results.map(r=>ARCHIVE.prepare('INSERT OR IGNORE INTO events(seq,id,version,actor,action,stamp,data) VALUES(?,?,?,?,?,?,?)').bind(r.seq,r.id,r.version,r.actor,r.action,r.stamp,r.data)))
  cursor=results.at(-1).seq
 }
}
