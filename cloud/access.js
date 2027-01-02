const bytes=new TextEncoder()
const hex=ab=>Array.from(new Uint8Array(ab),n=>n.toString(16).padStart(2,'0')).join('')
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',bytes.encode(s)))
async function code(pin,salt){
 const k=await crypto.subtle.importKey('raw',bytes.encode(pin),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode(salt),iterations:100000,hash:'SHA-256'},k,256))
}
export async function tables(db){
 for(const sql of [
 'CREATE TABLE IF NOT EXISTS pins (owner TEXT PRIMARY KEY, salt TEXT, proof TEXT, tries INTEGER DEFAULT 0, reset INTEGER DEFAULT 0)',
 'CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, owner TEXT, expiry INTEGER)',
 'CREATE TABLE IF NOT EXISTS delivery (endpoint TEXT PRIMARY KEY, owner TEXT, last TEXT)',
 'CREATE TABLE IF NOT EXISTS settings (id TEXT PRIMARY KEY, value TEXT)'
 ])await db.prepare(sql).run()
}
export async function session(db,req){
 const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-rock10=([0-9a-f-]{72})(?:;|$)/)?.[1]
 // Mobile device cookies require an additional page-only value, discarded on background or close.
 const page=req.headers.get('X-Ledger-Page')||''
 if(page&&!/^[0-9a-f-]{36}$/.test(page))return new Response(null,{status:400})
 const id=token?await hash(token+page):'-'
 const now=Date.now()
 const device=token?await db.prepare('SELECT owner,expiry FROM devices WHERE id=? AND expiry>? AND expiry<=?').bind(id,now,now+600000).first():null
 const owner='admin',ok=device?.owner===owner
 const send=(data,status=200,cookie='')=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...(cookie?{'Set-Cookie':'__Host-rock10='+cookie+'; Secure; HttpOnly; Path=/; SameSite=Lax'}:{})}})
 const path=new URL(req.url).pathname
 if(path!='/api/pin')return ok?owner:send({locked:true},401)
 if(req.method==='GET')return send({ok,remaining:ok?device.expiry-now:0})
 const {pin,op}=await req.json()
 if(op==='lock'){
 await db.prepare('DELETE FROM devices WHERE id=?').bind(id).run()
 return send({ok:false},200,req.headers.get('X-Background')?'':'; Max-Age=0')
 }
 if(typeof pin!=='string'||!/^\d{4}$/.test(pin))return send({error:'Enter four digits.'},400)
 if(op!=='unlock')return send({error:'Use the shared PIN.'},403)
 const user=await db.prepare('SELECT * FROM pins WHERE owner=?').bind(owner).first()
 if(!user)return send({error:'PIN unavailable.'},403)
 const attempt=await db.prepare('UPDATE pins SET tries=CASE WHEN reset<=? THEN 1 ELSE tries+1 END, reset=CASE WHEN reset<=? THEN ? ELSE reset END WHERE owner=? AND (tries<5 OR reset<=?)').bind(now,now,now+1800000,owner,now).run()
 if(!attempt.meta.changes)return send({error:'Please wait 30 minutes before trying again.'},429)
 if(await code(pin,user.salt)!==user.proof)return send({error:'That PIN didn’t match. Try again.'},403)
 await db.prepare('UPDATE pins SET tries=0,reset=0 WHERE owner=?').bind(owner).run()
 const secret=crypto.randomUUID()+crypto.randomUUID()
 await db.prepare('DELETE FROM devices WHERE expiry<=?').bind(now).run()
 await db.prepare('INSERT INTO devices VALUES(?,?,?)').bind(await hash(secret+page),owner,now+600000).run()
 return send({ok:true,remaining:600000},200,secret+'; Max-Age=600')
}
