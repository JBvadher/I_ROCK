import {list,init,write,archive} from './ledger.js'
import html from './ledger.html'
import {tables,session} from './access.js'
import {asset} from './install.js'
import {subscription,notify} from './push.js'
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"frame-ancestors 'none'"}
const fail=status=>new Response('Access or request denied',{status,headers})
let database
export default {
 async scheduled(event,env){if(event.cron==='15 * * * *')return archive(env);await tables(env.DB);await notify(env,event.scheduledTime)},
 async fetch(req,env){
  const url=new URL(req.url)
  if(['/','/recover'].includes(url.pathname)&&req.method==='GET')return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
  if(req.method==='GET'){const resource=asset(url.pathname);if(resource)return resource}
  if(!['/api/ledger','/api/pin','/api/push'].includes(url.pathname))return fail(404)
  if(req.method!=='GET'&&(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json'))return fail(403)
  try{
   if(database!==env.DB){await init(env.DB);await tables(env.DB);database=env.DB}
   const role=await session(env.DB,req)
   if(role instanceof Response)return role
   if(role!=="admin"&&role!=="editor")return fail(401)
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
