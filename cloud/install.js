import images from './images.js'
import sw from './sw.txt'
const manifest={name:'I ROCK · Daily Ledger',short_name:'I ROCK',id:'/',scope:'/',start_url:'/',display:'standalone',background_color:'#19103d',theme_color:'#19103d',icons:[192,512].map(n=>({src:'/icon'+n+'.png?v=3',sizes:n+'x'+n,type:'image/png',purpose:'any maskable'}))}
export function asset(path){
 const reply=(s,m)=>new Response(s,{headers:{'Cache-Control':'private, no-cache','Content-Type':m}})
 if(path==='/manifest.webmanifest')return reply(JSON.stringify(manifest),'application/manifest+json')
 if(path==='/sw.js')return reply(sw,'application/javascript; charset=utf-8')
 if(path==='/favicon.ico')path='/icon32.png'
 if(Object.hasOwn(images,path))return reply(Uint8Array.from(atob(images[path]),c=>c.charCodeAt(0)),'image/png')
}
