import {SignJWT,importJWK,base64url} from 'jose'
async function pair(db){
 const load=()=>db.prepare("SELECT value FROM settings WHERE id='vapid'").first()
 let r=await load()
 if(!r){
 const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify'])
 const priv=await crypto.subtle.exportKey('jwk',k.privateKey)
 const pub=base64url.encode(new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)))
 await db.prepare("INSERT OR IGNORE INTO settings VALUES('vapid',?)").bind(JSON.stringify({priv,pub})).run()
 r=await load()
 }
 return JSON.parse(r.value)
}
const approved=endpoint=>{
 try{
 const u=new URL(endpoint)
 return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','push.services.mozilla.com','push.apple.com'].includes(u.hostname)&&u.pathname.length>8&&endpoint.length<3000
 }catch{return false}
}
export async function subscription(db,owner,req){
 if(req.method==='GET')return Response.json({key:(await pair(db)).pub},{headers:{'Cache-Control':'no-store'}})
 const {endpoint,remove}=await req.json()
 if(!approved(endpoint))return new Response(null,{status:400})
 if(remove)await db.prepare('DELETE FROM delivery WHERE endpoint=?').bind(endpoint).run()
 else await db.prepare("INSERT INTO delivery VALUES(?,?,'') ON CONFLICT(endpoint) DO UPDATE SET owner=excluded.owner").bind(endpoint,owner).run()
 return Response.json({ok:true})
}
export async function notify(env,time){
 const db=env.DB,day=new Date(time+19800000).toISOString().slice(0,10)
 const {results}=await db.prepare('SELECT endpoint FROM delivery WHERE last<>?').bind(day).all()
 if(!results.length)return
 const {priv,pub}=await pair(db),key=await importJWK(priv,'ES256')
 for(const {endpoint} of results){
 if(!approved(endpoint))continue
 const token=await new SignJWT({}).setProtectedHeader({alg:'ES256',typ:'JWT'}).setSubject('https://i-rock-ledger.jaydipvadher111.workers.dev/').setAudience(new URL(endpoint).origin).setExpirationTime('1h').sign(key)
 const res=await fetch(endpoint,{method:'POST',redirect:'manual',headers:{Authorization:'vapid t='+token+', k='+pub,TTL:'3600',Urgency:'normal',Topic:'jaydip-night'},body:new Uint8Array()}).catch(()=>null)
 if(res?.ok)await db.prepare('UPDATE delivery SET last=? WHERE endpoint=?').bind(day,endpoint).run()
 else if([404,410].includes(res?.status))await db.prepare('DELETE FROM delivery WHERE endpoint=?').bind(endpoint).run()
 else console.warn('Push pending',res?.status)
 }
}
