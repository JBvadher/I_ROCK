import {createRemoteJWKSet,jwtVerify} from 'jose'
import {list,init,write,archive} from './ledger.js'
import html from './ledger.html'
import {tables,session} from './access.js'
import {asset} from './install.js'
import {subscription,notify} from './push.js'
const keys=new Map()
async function identity(request,env){
 const issuer=env.ACCESS_ISSUER
 const token=request.headers.get('Cf-Access-Jwt-Assertion')
 if(!token||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!env.ACCESS_AUD||!env.ADMIN_EMAIL||!env.EDITOR_EMAIL)return
 if(!keys.has(issuer))keys.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs')))
 const {payload}=await jwtVerify(token,keys.get(issuer),{issuer,audience:env.ACCESS_AUD,algorithms:['RS256'],requiredClaims:['exp','sub','email']})
 const email=payload.email.toLowerCase()
 if(email===env.ADMIN_EMAIL.trim().toLowerCase())return 'admin'
 if(email===env.EDITOR_EMAIL.trim().toLowerCase())return 'editor'
}
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"frame-ancestors 'none'"}
const fail=status=>new Response('Access or request denied',{status,headers})
let database
export default {
 async scheduled(event,env){if(event.cron==='15 * * * *')return archive(env);await tables(env.DB);await notify(env,event.scheduledTime)},
 async fetch(req,env){
  const role=await identity(req,env).catch(()=>null)
  if(!role)return fail(403)
  const url=new URL(req.url)
  if(url.pathname==='/'&&req.method==='GET')return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
  if(req.method==='GET'){const resource=asset(url.pathname);if(resource)return resource}
  if(!['/api/ledger','/api/pin','/api/push'].includes(url.pathname))return fail(404)
  if(req.method!=='GET'&&(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json'))return fail(403)
  try{
   if(database!==env.DB){await init(env.DB);await tables(env.DB);database=env.DB}
   const resultPin=await session(env.DB,role,req)
   if(resultPin)return resultPin
   if(url.pathname==='/api/push')return await subscription(env.DB,role,req)
   if(req.method==='GET'){
    const after=Number(url.searchParams.get('after'))
    if(!Number.isSafeInteger(after)||after<0)return fail(400)
    return Response.json(await list(env.DB,role,after),{headers})
   }
   if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json')return fail(403)
   const raw=await req.text()
   if(raw.length>64000)return fail(413)
   const result=await write(env.DB,role,JSON.parse(raw))
   return result===200?Response.json({saved:true},{headers}):fail(result)
  }catch{return fail(503)}
 }
}
