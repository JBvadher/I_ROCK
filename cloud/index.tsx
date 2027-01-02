"use client"
import {useState,useEffect} from "react"
import {BookOpen,Download,CalendarDays,ChevronLeft,ChevronRight,Plus,Search,MapPin,UserRound,Package,Banknote,Clock3,X,Check,ReceiptText,Wallet,ShoppingBag,TrendingUp,Trash2,Smartphone,IndianRupee,ChevronDown} from "lucide-react"
type Pay={amount:number,date:string,method:string}
type Entry={id:string,version:number,amount:number,kind:string,name:string,product:string,location:string,date:string,closed:boolean,payments:Pay[]}
const today=()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Kolkata"})
const rupee=(v:number)=>"₹"+(v/100).toLocaleString("en-IN",{maximumFractionDigits:2})
const fmt=(d:string)=>new Date(d+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})
const sum=(a:{amount:number}[])=>a.reduce((s,e)=>s+e.amount,0)
const due=(e:Entry)=>e.amount-sum(e.payments)
const state=(e:Entry)=>e.closed?"Defaulted":!due(e)?"Paid":e.payments.length?"Part paid":"Yet to pay"
const cents=(n:FormDataEntryValue|null)=>Math.round(Number(n)*100)
function Art({i}:{i:number}){
return <svg aria-hidden="true" viewBox="0 0 128 94" className="art" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
<ellipse cx="70" cy="84" rx="54" ry="6" fill="currentColor" opacity=".16" stroke="none"/>
<path d="M16 27h8m-4-4v8m83-19h10m-5-5v10M9 57h5m-2-2v4"/>
<g fill="var(--ink)">
{[<g key="a" transform="rotate(-9 65 52)"><rect x="27" y="29" rx="7" width="76" height="51"/><path fill="white" d="M33 35l49-22 10 22z"/><rect x="26" y="35" width="79" height="48" rx="7"/><path fill="white" d="M107 50H87a9 9 0 000 18h20z"/><circle cx="88" cy="59" r="2"/><path strokeDasharray="3 4" d="M34 43h60M34 75h60"/></g>,
<g key="b"><path d="M34 34h62l8 48H27z"/><path fill="white" d="M86 34l-5 48h23l-8-48z"/><path d="M47 42V27a12 12 0 0124 0v15" fill="none"/><path d="M47 58q11 13 22 0" fill="none"/></g>,
<g key="c"><circle cx="65" cy="50" r="35"/><circle cx="65" cy="50" r="28" fill="white"/><path d="M65 32v18l12 8" strokeWidth="4"/><circle cx="65" cy="50" r="2"/></g>,
<g key="d"><path d="M27 83V65h15v18zm25 0V53h15v30zm25 0V40h15v43z"/><path d="M23 52l25-20 12 6 29-26m-16 1l16-1-1 16" strokeWidth="4" fill="none"/></g>][i]}
<circle cx="101" cy="70" r="16" fill="white"/><text x="101" y="77" fontSize="21" textAnchor="middle" stroke="none" fill="currentColor" fontWeight="bold">₹</text></g></svg>}
function Payment({method,setMethod}:{method:string,setMethod:(v:string)=>void}){
return <div className="choices">{["Cash","Google Pay"].map((m,i)=><button type="button" key={m} aria-pressed={method===m} onClick={()=>setMethod(m)}>{i?<Smartphone/>:<Banknote/>}{m}</button>)}</div>}
import {LockKeyhole,ShieldCheck,Sparkles,KeyRound,Eye,EyeOff,Lock,PartyPopper,ChartColumn} from 'lucide-react'
import {Sky,season,SeasonPanel} from './seasons'
import {Bell,Heart,Smartphone as Phone,Gift,ChevronDown as Down} from 'lucide-react'
const offset=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
const dateMonth=(m,n)=>{const d=new Date(m+'-01T00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)}
const warm=['A brand-new day, Papa. Let’s take it one smile at a time.','You make the people around you feel safe. I hope you feel that too.','A good cup of chai and a little laughter. That’s my wish for you today.','Whatever the total, you’re already my favourite person.','One small step is plenty. I’m cheering for you, Papa.','Today has room for work, a little rest and one really good joke.','Papa, your smile is my favourite way to start the day.','You’ve taught me so much just by being yourself. Thank you.','Here’s to good people, easy conversations and a peaceful evening.','Take a deep breath. You’ve got time, and you’ve got me.']
const returns=['The calculator missed you. It tried counting the days on its own!','Welcome back! The numbers lined up early to say hello.','I kept your seat warm. The chai might need reheating, though.','Your ledger just did a little happy dance. So did I!']
function hello(){
 let last=0,i=0
 try{last=Number(localStorage.rockLast||0);i=Number(localStorage.rockCount||0);localStorage.rockCount=String(i+1);localStorage.rockLast=String(Date.now())}catch{}
 return (last&&Date.now()-last>2*86400000?returns[i%returns.length]+' ':'')+warm[i%warm.length]
}
let installPrompt
window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();installPrompt=ev;window.dispatchEvent(new Event('appready'))})
const registration='serviceWorker'in navigator?navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null)
import {flushSync} from 'react-dom'
const phoneSession=matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1
let pageKey=phoneSession?crypto.randomUUID():''
function pageHeaders(){return pageKey?{'X-Ledger-Page':pageKey}:{}}
async function call(path,body?){
 const r=await fetch('/api/'+path,{headers:pageHeaders(),cache:'no-store',redirect:'error',...(body?{method:'POST',headers:{...pageHeaders(),'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Please reconnect and try again.')
 return data
}
function Extras(){
 const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
 const [hide,setHide]=useState(installed()),[note,tell]=useState(''),[on,setOn]=useState(false),[busy,wait]=useState(false)
 async function subscribe(ask){
 if(!('Notification' in window)||!('PushManager'in window))throw Error('Use Chrome on Android or install on the iPhone Home Screen first.')
 const permit=ask?await Notification.requestPermission():Notification.permission
 if(permit!=='granted'){if(ask)tell('To receive the nightly note, allow notifications in site settings.');return}
 const reg=await registration
 if(!reg)throw Error('Open the app online in Chrome and try again.')
 const {key}=await call('push')
 const bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-key.length%4)%4)),c=>c.charCodeAt(0))
 const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes})
 await call('push',{endpoint:sub.endpoint});localStorage.rockNotes='on';setOn(true)
 if(ask)tell('A note from Jaydip will arrive at 10 PM India time on this device.')
 }
 useEffect(()=>{
 const done=()=>setHide(true);window.addEventListener('appinstalled',done)
 if(localStorage.rockNotes!=='off'&&window.Notification?.permission==='granted')subscribe(false).catch(()=>tell('Tap Evening notes to reconnect notifications.'))
 return ()=>window.removeEventListener('appinstalled',done)
 },[])
 async function toggle(){
 wait(true)
 try{if(!on)await subscribe(true)
 else{const sub=await (await registration)?.pushManager.getSubscription()
 if(sub){await call('push',{endpoint:sub.endpoint,remove:true});await sub.unsubscribe()}
 localStorage.rockNotes='off';setOn(false);tell('Evening notes are off on this device.')}}
 catch(e){tell(e.message)}finally{wait(false)}
 }
 return <section className="extras">{!hide&&<button onClick={async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else tell('Android Chrome: open ⋮ and choose Add to Home screen or Install app. On iPhone use Share, then Add to Home Screen.')}}><Phone/>Install app</button>}<button disabled={busy} onClick={toggle} aria-pressed={on}><Bell/>{busy?'Updating…':on?'10 PM notes on':'Enable 10 PM notes'}</button>{note&&<p role="status" onClick={()=>tell('')}>{note}</p>}</section>
}
function lastSeen(){try{return Number(localStorage.rockLast||0)}catch{return 0}}
function greeting(date=new Date()){
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'}).format(date))
 return [[4,'Good night, Papa'],[6,'Rise and shine, Papa'],[9,'Good morning, Papa'],[11,'A bright morning to you, Papa'],[12,'Happy chai break, Papa'],[14,'Good afternoon, Papa'],[16,'Have a lovely afternoon, Papa'],[18,'Hello, golden hour!'],[21,'Good evening, Papa'],[24,'Sweet dreams, Papa']].find(([end])=>hour<end)[1]
}
function Welcome(){
 const [day,setDay]=useState(today()),[state,change]=useState('loading'),[busy,wait]=useState(false),[error,fail]=useState(''),[message,say]=useState(''),[reveal,show]=useState(false)
 const [until,expire]=useState(0),[title,setTitle]=useState(()=>greeting())
 useEffect(()=>{
 const t=setInterval(()=>setTitle(greeting()),30000)
 return ()=>clearInterval(t)
 },[])
 useEffect(()=>{
 if(!until)return
 const check=()=>{if(Date.now()>=until){change('unlock');expire(0);say('');fail('');show(false)}}
 const t=setTimeout(check,Math.max(0,until-Date.now())+10)
 window.addEventListener('pageshow',check);document.addEventListener('visibilitychange',check)
 return ()=>{clearTimeout(t);window.removeEventListener('pageshow',check);document.removeEventListener('visibilitychange',check)}
 },[until])
 const theme=season(day)
 useEffect(()=>{const t=setInterval(()=>setDay(today()),30000);return ()=>clearInterval(t)},[])
 useEffect(()=>{for(let [i,k] of ['base','mid','light'].entries())document.body.style.setProperty('--'+k,'#'+theme[i+1])
 document.querySelector('meta[name=theme-color]')?.setAttribute('content','#'+theme[1])},[day])
 useEffect(()=>{
 const started=Date.now(),initialKey=pageKey
 function hide(){
 if(!phoneSession)return
 const previous=pageKey
 pageKey=crypto.randomUUID()
 flushSync(()=>{change('unlock');expire(0);say('');fail('');show(false);wait(false)})
 document.querySelector('form.gate')?.reset()
 fetch('/api/pin',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-Ledger-Page':previous,'X-Background':'1'},body:JSON.stringify({op:'lock'})}).catch(()=>{})
 }
 function visibility(){if(document.hidden)hide()}
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pagehide',hide)
 Promise.all([call('pin'),new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?0:1150))]).then(([r])=>{
 if(initialKey!==pageKey)return
 const valid=r.ok&&started+r.remaining>Date.now()
 change(valid?'open':'unlock')
 if(valid){expire(started+r.remaining);if(Date.now()-lastSeen()>86400000)say(hello())}
 }).catch(()=>{if(initialKey===pageKey)change('retry')})
 function ripple(evt){
 const btn=evt.target.closest('button')
 if(!btn||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const p=document.createElement('i');p.className='pulse';p.style.cssText='left:'+evt.clientX+'px;top:'+evt.clientY+'px';(btn.closest('dialog')||document.body).append(p);setTimeout(()=>p.remove(),640)
 }
 document.addEventListener('pointerdown',ripple);return ()=>{document.removeEventListener('pointerdown',ripple);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide)}
 },[])
 async function submit(e){
 e.preventDefault();if(busy)return
 const f=new FormData(e.currentTarget),pin=String(f.get('pin'));document.activeElement?.blur()

 wait(true)
 const loginKey=pageKey
 try{const start=Date.now(),r=await call('pin',{op:'unlock',pin});if(loginKey!==pageKey)return;expire(start+r.remaining);say(hello());change('open');show(!matchMedia('(prefers-reduced-motion: reduce)').matches)}
 catch(err){if(loginKey===pageKey)fail(err.message)}finally{if(loginKey===pageKey)wait(false)}
 }
 if(state==='loading')return <Launch label="Opening your ledger…" theme={null}/>
 if(state==='open')return <Gate message={message} close={()=>say('')} reveal={reveal} theme={theme}/>
 const field=(name,label)=><label>{label}<input type="password" inputMode="numeric" autoComplete="current-password" required name={name} maxLength={4} pattern="[0-9]{4}" placeholder="• • • •" onInput={e=>e.currentTarget.value=e.currentTarget.value.replace(/\D/g,'')}/></label>
 return <div className="welcome"><section className="portal"><div className="vista"><Sky theme={theme} id="cover"/><div className="intro"><strong><Brand/> I ROCK</strong><h1>{theme[0]}</h1><p>{theme[5]}</p></div></div><form className="gate" onSubmit={submit}><b><Heart/></b><h2>{state==='unlock'?title:state==='retry'?'Let’s reconnect':'Opening your ledger…'}</h2>
 {state==='retry'?<button className="primary" type="button" onClick={()=>location.reload()}>Try again</button>:state!=='loading'&&<><p>{theme[6]}</p>{field('pin','4-digit PIN')}{error&&<p className="danger">{error}</p>}<button className="primary" disabled={busy}><Sparkles/>{busy?'One moment…':'Open ledger'}</button></>}
 <small>❤️ from JAYDIP</small></form></section></div>
}
async function api(payload?,cursor=0){
 const requestKey=pageKey
 const r=await fetch('/api/ledger?after='+cursor,{headers:pageHeaders(),redirect:'error',cache:'no-store',...(payload?{method:'POST',headers:{...pageHeaders(),'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})})
 if(r.status===401&&requestKey===pageKey)location.reload();if(!r.ok)throw Error(r.status===409?'This record has changed. Refresh before retrying.':r.status===400?'Check the entry details and dates.':'Check connection and sign-in. Verify the entry before retrying.')
 return r.json()
}
const enc=new TextEncoder(),random=n=>crypto.getRandomValues(new Uint8Array(n))
const from=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const to=x=>{let s='';for(let i=0;i<x.length;i+=8192)s+=String.fromCharCode(...x.subarray(i,i+8192));return btoa(s)}
async function unlock(password,source){
const value=source?JSON.parse(source):null
if(source&&value?.format!=='IROCK2')throw Error()
const salt=value?from(value.salt):random(16)
const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey'])
const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
const rows=value?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from(value.iv)},key,from(value.data)))):[]
return {rows}
}
function Recover({vault}){
 const [raw,load]=useState(''),[rows,show]=useState([]),[note,tell]=useState(''),[busy,wait]=useState(false)
 useEffect(()=>{
 const origin='https://jbvadher.github.io'
 function receive(e){if(e.origin===origin&&e.source===window.opener&&typeof e.data?.legacy==='string')load(e.data.legacy)}
 window.addEventListener('message',receive)
 window.opener?.postMessage('ledger-ready',origin)
 return ()=>window.removeEventListener('message',receive)
 },[])
 async function preview(ev){
 ev.preventDefault()
 try{
 const pw=new FormData(ev.currentTarget).get('password')
 const list=raw.trim().startsWith('[')?JSON.parse(raw):(await unlock(pw,raw)).rows
 if(!Array.isArray(list)||!list.every(r=>r&&typeof r.id==='string'&&typeof r.name==='string'&&Number.isSafeInteger(r.amount)&&Array.isArray(r.payments)))throw Error()
 const ids=new Set(vault.items.map(item=>item.id))
 const missing=list.filter(r=>!ids.has(r.id)&&ids.add(r.id))
 show(missing);tell(missing.length+' new entries found. Existing records will stay unchanged.')
 }catch{show([]);tell('Check the original file and its old password. No entries added.')}
 }
 async function save(){
 wait(true)
 let n=0
 for(const entry of rows){
 try{await api({op:'recover',entry});n++}catch{break}
 }
 await vault.sync();show(rows.slice(n));wait(false)
 tell(n+' entries added.'+(rows.length>n?' Recovery paused. Preview again to check remaining records.':' Select All time in the ledger to see older dates.'))
 }
 return <main><section className="panel"><h2>Recover older entries</h2><p>Select the original I ROCK or Daily Ledger file if this browser didn’t send it automatically.</p>
 <input type="file" disabled={busy} onChange={async ev=>{const file=ev.target.files?.[0];if(file){show([]);tell('');load(await file.text())}}}/>
 {raw&&<form onSubmit={preview}><p>Saved data received</p>{!raw.trim().startsWith('[')&&<label>Old I ROCK password<input name="password" type="password" required autoComplete="off"/></label>}<button className="primary" disabled={busy}>Preview entries</button></form>}
 <p role="status">{note}</p>
 {rows.map(r=><p key={r.id}>{r.date} · {r.name} · {r.product} · {rupee(r.amount)}</p>)}
 {!!rows.length&&<button className="primary" disabled={busy} onClick={save}>{busy?'Saving…':'Add these entries to the shared ledger'}</button>}
 <p><a href="/">Return to ledger</a></p></section></main>
}

function Gate({message,close,reveal,theme}){
 const [entering,enter]=useState(reveal)
 useEffect(()=>{if(entering){window.scrollTo({top:0,behavior:'instant'});const t=setTimeout(()=>enter(false),2150);return ()=>clearTimeout(t)}},[entering])
 const [cloud,set]=useState(null),[offline,fail]=useState(false)
 useEffect(()=>{
 let dead=false,running=false,seq=0,items=new Map()
 async function lock(){try{await call('pin',{op:'lock'});location.reload()}catch{alert('Could not lock. Please reconnect and try again.')}}
async function sync(){
 if(dead||running)return
 
 running=true
 try{
 let page
 do{
 page=await api(null,seq)
 if(dead)return
 for(const event of page.events){
 items.set(event.entry.id,event.entry);seq=event.seq
 }
 }while(page.events.length===100)
 set({role:page.role,items:[...items.values()].reverse(),sync,lock})
 fail(false);return true
 }catch{fail(true);return false}finally{running=false}
 }
 const refresh=()=>{if(!document.hidden)sync()}
 const timer=setInterval(refresh,15000)
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('online',refresh)
 window.addEventListener('focus',sync);sync()
 return ()=>{dead=true;clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh);window.removeEventListener('focus',sync)}
 },[])
 if(!cloud&&offline)return <main><h2>Could not connect</h2><button className="primary" onClick={()=>location.reload()}>Reconnect</button></main>
 if(!cloud||entering)return <Launch label={reveal?'Welcome, Papa':'Opening shared ledger…'} theme={theme}/>
 if(location.pathname==='/recover')return <Recover vault={cloud}/>
 return <><Page vault={cloud} lock={cloud.lock} offline={offline}/>{message&&<GreetingNote message={message} close={close}/>}</>
}
function Suggest({name,rows,Icon,placeholder}){
const [query,set]=useState(''),[open,toggle]=useState(false),[idx,highlight]=useState(-1)
const matches=[...new Map(rows.map(e=>{const v=name==='amount'?String(e.amount/100):e[name];return [v.toLowerCase(),v]})).entries()].filter(([k])=>k&&k.startsWith(query.trim().toLowerCase())).map(([,v])=>v)
function pick(v){set(v);toggle(false);highlight(-1)}
return <span className="suggest"><Icon/><input required name={name} pattern={name==='amount'?'[0-9]+([.][0-9]{1,2})?':'.*\\S.*'} inputMode={name==='amount'?'decimal':'text'} value={query} autoComplete="off" maxLength={150} placeholder={placeholder} onChange={e=>{const v=e.target.value;if(name==="amount"&&!/^[0-9]*([.][0-9]{0,2})?$/.test(v))return;set(v);toggle(!!v.trim());highlight(-1)}} onFocus={()=>toggle(false)} onBlur={()=>toggle(false)} onKeyDown={e=>{if(!open)return;if(e.key==='Escape')toggle(false);if(e.key==='Enter'&&idx>=0&&matches[idx]){e.preventDefault();pick(matches[idx])}if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();let i=Math.max(0,Math.min(matches.length-1,idx+(e.key==='ArrowDown'?1:-1)));highlight(i);e.currentTarget.nextElementSibling?.children[i]?.scrollIntoView({block:'nearest'})}}}/>
{open&&query.trim().length>0&&matches.length>0&&<span className="options">{matches.map((v,i)=><button type="button" key={v} className={idx===i?'active':''} onMouseDown={e=>e.preventDefault()} onPointerDown={ev=>{if(ev.pointerType==="touch")ev.preventDefault()}} onClick={ev=>{ev.preventDefault();pick(v)}}>{name==='amount'?'₹'+v:v}</button>)}</span>}</span>}
function Insights({rows,month,now,inMonth}){
const [day,pick]=useState(''),year=+month.slice(0,4),count=year<+now.slice(0,4)?12:year>+now.slice(0,4)?3:Math.max(3,+now.slice(5,7))
const income=rows.filter(e=>e.kind!=='Purchase').flatMap(e=>e.payments),cost=rows.filter(e=>e.kind==='Purchase')
const daily=new Map()
for(const p of income)daily.set(p.date,(daily.get(p.date)||0)+p.amount)
const high=Math.max(1,...[...daily].filter(([k])=>k.startsWith(String(year))).map(([,v])=>v))
const rolling=Array.from({length:30},(_,i)=>offset(now,i-29)),max=Math.max(1,...rolling.map(d=>daily.get(d)||0))
const monthly=Array.from({length:6},(_,i)=>{
 const key=dateMonth(month,i-5),a=sum(income.filter(p=>p.date.startsWith(key))),b=sum(cost.filter(p=>p.date.startsWith(key)))
 return [key,a,b]
}).reverse()
const ceiling=Math.max(1,...monthly.flatMap(r=>r.slice(1).map(Math.abs))),paid=income.filter(inMonth),g=sum(paid.filter(p=>p.method==='Google Pay')),cash=sum(paid)-g
return <section className="insights"><div className="graphs"><Months key={month} monthly={monthly} ceiling={ceiling}/><div className="panel splitPanel"><h2><Wallet/>Payment split</h2><div className="split"><div className="ring" style={{background:cash+g?'conic-gradient(#6743cc '+100*g/(g+cash)+'%,#ff966e 0)':'#efecf7'}}><b>{rupee(g+cash)}</b></div><div><p><i/>Google Pay</p><strong>{rupee(g)}</strong><p><i className="pink"/>Cash</p><strong>{rupee(cash)}</strong></div></div></div></div>
<div className="panel mobileHeat"><h2><CalendarDays/>Last 30 days</h2><p>{day&&rolling.includes(day)?fmt(day)+' · '+rupee(daily.get(day)||0)+' received':fmt(rolling[0])+' – '+fmt(now)}</p><div className="days">{'MTWTFSS'.split('').map((s,i)=><small key={i}>{s}</small>)}{rolling.map((d,i)=>{const n=daily.get(d)||0
return <button key={d} aria-label={fmt(d)+' '+rupee(n)} aria-pressed={day===d} style={{gridColumnStart:i?undefined:1+(new Date(d+'T12:00').getDay()+6)%7,background:n?'color-mix(in srgb,var(--base) '+(25+75*n/max)+'%,white)':'#f1eff6',color:n>max*.42?'white':'#382e4a'}} onClick={()=>pick(d)}>{d.slice(-2)==='01'?fmt(d).slice(2,5):Number(d.slice(-2))}</button>})}</div><p>Tap a date to see receipts. Darker days earned more.</p></div>
<div className="panel wideHeat"><div className="head"><h2><CalendarDays/>Income calendar · {year}</h2></div><p>{day&&day.startsWith(String(year))?fmt(day)+' · '+rupee(daily.get(day)||0)+' received':'Select a day to see money received. Darker squares mean higher income.'}</p>
<div className="months">{Array.from({length:count},(_,m)=><div key={m}><strong>{new Date(year,m,1).toLocaleDateString('en-IN',{month:'long'})}</strong><div className="days">{'MTWTFSS'.split('').map((d,i)=><small key={i}>{d}</small>)}{Array.from({length:new Date(year,m+1,0).getDate()},(_,d)=>{
const date=year+'-'+String(m+1).padStart(2,'0')+'-'+String(d+1).padStart(2,'0'),v=daily.get(date)||0
return <button key={d} style={{gridColumnStart:d?undefined:1+(new Date(year,m,1).getDay()+6)%7,background:v?['#dfd4fc','#b59af1','#8559dc','#5126a4'][Math.ceil(4*v/high)-1]:date>now?'#faf9fc':'#edeaf5',color:v>high/2?'white':'#514963'}} title={fmt(date)+' · '+rupee(v)} aria-label={fmt(date)+' '+rupee(v)} aria-pressed={date===day} onClick={()=>pick(date)}>{d+1}</button>})}</div></div>)}</div></div></section>}
const brandSource=typeof document==='undefined'?'/icon512.png?v=3':document.getElementById('launchIcon')?.getAttribute('src')||'/icon512.png?v=3'
function Brand(){
 return <i className="brandGem" aria-hidden="true"><img src={brandSource} alt="" decoding="sync"/></i>
}
function Launch({label,theme}){
 return <div className="launch" role="status"><div className="halo"><Brand/></div><strong>I ROCK</strong><p>{label}</p>{theme&&<small>{theme[0]}</small>}</div>
}
function GreetingNote({message,close}){
 useEffect(()=>{
 let left=30000,last=Date.now(),timer
 function update(){
 clearTimeout(timer)
 if(last)left-=Date.now()-last
 last=document.hidden?0:Date.now()
 if(last)timer=setTimeout(close,Math.max(left,0))
 }
 update();document.addEventListener('visibilitychange',update)
 return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',update)}
 },[])
 return <section className="happy" role="status"><Heart/><div>{message}<small>With love, Jaydip</small></div><button aria-label="Dismiss welcome note" onClick={close}><X/></button></section>
}
function Months({monthly,ceiling}){
 const [choice,select]=useState('')
 const data=[...monthly].reverse(), selected=data.find(r=>r[0]===choice)||monthly[0]
 const labels=['Received','Spent']
 const monthName=(k,short=false)=>new Date(k+'-01T12:00').toLocaleDateString('en-IN',{month:short?'short':'long',year:short?'2-digit':'numeric'})
 const span=ceiling,zero=0
 return <section className="panel totals"><div className="totalsHead"><h2><ChartColumn/>Monthly totals</h2><small>6 months</small></div>
 <div className="summaryTile" aria-live="polite"><div>{monthName(selected[0])}</div>
 <div className="moneyGrid" key={selected[0]}>{labels.map((label,i)=><div key={label}><small><i/>{label}</small><strong className={selected[i+1]<0?'loss':''}>{rupee(selected[i+1])}</strong></div>)}</div></div>
 <div className="plot" role="group" aria-label="Choose a month">{data.map(([k,...vals])=><button type="button" key={k} aria-pressed={selected[0]===k} aria-label={monthName(k)+', '+vals.map((v,i)=>labels[i]+' '+rupee(v)).join(', ')} onClick={()=>select(k)}>
 <span className="sticks"><i className="axis" style={{bottom:zero+'%'}}/>{vals.map((v,i)=><span key={i} className={v<0?'loss':''} style={{height:Math.abs(v)*100/span+'%',bottom:(zero+Math.min(v,0)*100/span)+'%',minHeight:v?2:0}}/>)}</span>
 <span>{monthName(k,true).split(' ')[0]}</span><small>{k.slice(2,4)}</small></button>)}</div>
 <details><summary>Compare all six months</summary><div className="monthly"><strong>Month</strong>{labels.map(l=><strong key={l}>{l}</strong>)}{monthly.map(([k,...values])=><div className="mrow" key={k}><small>{monthName(k,true)}</small>{values.map((v,i)=><span key={i} className={v<0?'loss':''}>{rupee(v)}</span>)}</div>)}</div></details></section>
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const layer=document.createElement('div')
 layer.className='shower';layer.setAttribute('aria-hidden','true')
 document.querySelector('.shower')?.remove();document.body.append(layer)
 const palette=['#ffd35d','#9e79ff','#ff537c','#29ddc0','#ff995e','#55acff']
 for(let i=0;i<(innerWidth<700?48:82);i++){
 const el=document.createElement('i'),side=i%2?1:-1
 const dx=side*(8+Math.random()*72),peak=9+Math.random()*45
 el.style.background=palette[i%6]
 el.style.left=side>0?'5%':'95%'
 layer.append(el)
 const move=(x,y,r)=>'translate3d('+x+'vw,'+y+'vh,0) rotate('+r+'deg)'
 el.animate([
 {transform:move(0,90,0),opacity:0},
 {transform:move(dx*.11,68,68),opacity:1,offset:.09,easing:'cubic-bezier(.16,.65,.47,1)'},
 {transform:move(dx*.8,peak,225),offset:.37,easing:'ease-in'},
 {transform:move(dx,peak+20,330),offset:.61,opacity:1},
 {transform:move(dx-side*7,106,580),opacity:0}
 ],{duration:4100+Math.random()*1600,delay:Math.random()*820,fill:'both'})
 }
 setTimeout(()=>layer.remove(),6700)
}
const staples=['A to Z','NetLiv','Involon']
const standard=(name:string)=>staples.find(p=>p.toLowerCase()===name.trim().replace(/\s+/g,' ').toLowerCase())
function unitOf(name,unit){
 const known=standard(name)
 return known?known==='A to Z'?'KG':'L':unit==='KG'?'KG':'L'
}
function ProductFields({rows,entry}){
 const products=[...new Set(staples.concat([...(entry?[entry]:[]),...rows].filter(x=>x.kind!=='Extra income').map(x=>standard(x.product)||x.product)))]
 const [choice,choose]=useState(entry&&entry.kind!=='Extra income'?standard(entry.product)||entry.product:'')
 const [custom,writeName]=useState(''),[unit,select]=useState(unitOf(entry?.product||'',entry?.unit))
 const product=choice==='__add__'?custom:choice,known=standard(product)
 const measure=unitOf(product,unit)
 return <>
 <label>Product<select required className="productSelect" value={choice} onChange={ev=>{
 const p=ev.target.value;choose(p);select(unitOf(p,rows.find(r=>r.product===p)?.unit))
 }}><option value="" disabled>Select a product</option>{products.map(p=><option key={p} value={p}>{p}</option>)}<option value="__add__">+ New product</option></select></label>
 {choice==='__add__'&&<label>New product name<input required maxLength={150} value={custom} onChange={ev=>writeName(ev.target.value)}/></label>}
 <input type="hidden" name="product" value={known||product}/>
 {choice&&<div className={known?'':'pair'}><label>Quantity ({measure==='KG'?'KG · Kilograms':'L · Litres'})<input type="number" name="litres" inputMode="decimal" step=".001" min=".001" max="1000000" required={!entry||entry.litres!=null} defaultValue={entry?entry.litres??'':1}/></label>
 {known?<input type="hidden" name="unit" value={measure}/>:<label>Unit<select className="productSelect" name="unit" value={unit} onChange={ev=>select(ev.target.value)}><option value="L">L · Litres</option><option value="KG">KG · Kilograms</option></select></label>}</div>}
 </>
}
function movements(rows,inside){
 return rows.flatMap(e=>e.payments.filter(inside).map((p,i)=>({entry:e,payment:p,key:e.id+'-'+i}))).sort((a,b)=>b.payment.date.localeCompare(a.payment.date))
}
function EditEntry({entry:e,rows=[],cancel,submit}){
 const [kind,type]=useState(e.kind),[date,setDate]=useState(e.date),[value,total]=useState(String(e.amount/100))
 const [payments,set]=useState(()=>e.payments.map(p=>({...p,value:String(p.amount/100)})))
 const paid=payments.reduce((a,p)=>a+cents(p.value),0),balance=cents(value)-paid
 const update=(i,patch)=>set(ps=>ps.map((p,j)=>i===j?{...p,...patch}:p))
 const purchase=kind==='Purchase'
 function save(ev){
 ev.preventDefault()
 const data=new FormData(ev.currentTarget),get=k=>String(data.get(k)||'').trim()
 submit({...e,kind,date,name:get('name'),product:get('product'),location:get('location'),unit:kind==='Extra income'?null:get('unit'),litres:kind==='Extra income'||!get('litres')?null:Number(get('litres')),amount:cents(value),closed:e.closed&&balance>0,payments:payments.map(p=>({date:p.date,method:p.method,amount:cents(p.value)}))})
 }
 return <form className="edit" onSubmit={save}>
 <h3>Edit entry</h3>
 <label>Type<select value={kind} onChange={ev=>type(ev.target.value)}>{['Sale','Purchase','Extra income'].map(k=><option key={k}>{k}</option>)}</select></label>
 {['name','location'].map((key,i)=><label key={key}>{['Name','Village'][i]}<input required maxLength={150} name={key} defaultValue={e[key]}/></label>)}
 {kind==='Extra income'?<label>Description<input required name="product" defaultValue={e.product}/></label>:<ProductFields rows={rows} entry={e}/>}
 <label>Date<input type="date" required max={today()} value={date} onChange={ev=>{const d=ev.target.value;setDate(d);if(purchase)set(payments.map(p=>({...p,date:d})))}}/></label>
 <label>Total (₹)<input type="number" required min=".01" step=".01" value={value} onChange={ev=>total(ev.target.value)}/></label>
 {payments.map((p,i)=><section key={i}>
 <label>{purchase?'Amount paid':'Amount received'}{payments.length>1?' · '+(i+1):''} (₹)<input type="number" min=".01" step=".01" required value={p.value} onChange={ev=>update(i,{value:ev.target.value})}/></label>
 <label>Payment date<input type="date" min={date} max={purchase?date:today()} required value={p.date} onChange={ev=>update(i,{date:ev.target.value})}/></label>
 <Payment method={p.method} setMethod={method=>update(i,{method})}/>
 <button className="danger" type="button" onClick={()=>set(payments.filter((_,j)=>j!==i))}>Remove payment {i+1}</button></section>)}
 {balance>0&&<button type="button" onClick={()=>set([...payments,{value:String(balance/100),date:purchase?date:today(),method:'Google Pay'}])}>Add payment</button>}
 <p role="status">{balance<0?'Payments exceed the total.':purchase&&balance?'Payments must equal the purchase total.':(e.closed&&balance?'Defaulted amount ':'Remaining ')+rupee(balance)}</p>
 <button className="primary" disabled={balance<0||purchase&&balance!==0}>Save changes</button>
 <button type="button" onClick={cancel}>Cancel</button></form>
}

const headlines=[
 'Proud of you, Papa!',
 'Small wins count.',
 'Time for a smile!',
 'You’ve got this, Papa.',
 'One step at a time.',
 'You make us proud.',
 'Chai tastes better with you.',
 'Here’s to a good day!',
 'Keep shining, Papa!',
 'A little rest counts too.',
 'You’re my hero, Papa.',
 'Let’s enjoy today.',
 'Your smile is a gift.',
 'I’m cheering for you!',
 'Take it easy, Papa.',
 'Love you, Papa! ❤️'
]
let previousHeadline=''
function nextHeadline(){
 let last=previousHeadline
 try{last=localStorage.getItem('rockHeadline')||last}catch{}
 return headlines[(headlines.indexOf(last)+1)%headlines.length]
}
function Page({vault,lock,offline}){
const [headline]=useState(nextHeadline)
useEffect(()=>{
 previousHeadline=headline
 try{localStorage.setItem('rockHeadline',headline)}catch{}
},[headline])
const rows=vault.items.filter(e=>!e.deleted)
const [draft,id]=useState(()=>crypto.randomUUID())
const [now,tick]=useState(today()),[revision,bump]=useState(0)
useEffect(()=>{const id=setInterval(()=>tick(today()),15000);return ()=>clearInterval(id)},[])
const [month,setMonth]=useState(today().slice(0,7)),[kind,K]=useState("Sale"),[mode,M]=useState("Paid"),[method,P]=useState("Google Pay"),[tab,T]=useState("All entries"),[q,Q]=useState(""),[selected,S]=useState<Entry|null>(null),[busy,B]=useState(false),ready=!offline,[error,E]=useState(""),[note,N]=useState(""),[payMethod,PM]=useState("Google Pay"),[amount,A]=useState(""),[action,H]=useState("")
useEffect(()=>{if(note){const t=setTimeout(()=>N(""),5200);return ()=>clearTimeout(t)}},[note])
async function save(e:Entry,remove=false,edit=false){
B(true);E("")
try{
const op=edit?'edit':remove?'delete':!e.version?'create':e.closed?'default':selected?.closed?'reopen':'payment'
await api({entry:e,op});await vault.sync();S(null)
if(!remove&&!e.closed&&(!e.version||e.payments.length>selected?.payments.length))try{celebrate()}catch{}
N(edit?"Changes saved":remove?"Entry removed":e.closed?"Balance defaulted":e.version?"Payment record updated":"Saved! Another little win ❤️");return true
}catch(err){E(err.message||'Check connection and reload before retrying.');if(!edit)S(null);await vault.sync();return false}finally{B(false)}}
const purchase=kind==="Purchase",paid=purchase||mode!=="Yet to pay"
async function create(form:HTMLFormElement){
const f=new FormData(form),get=(k:string)=>String(f.get(k)||"").trim(),date=get("date"),amount=cents(f.get("amount"))
if(!get("location")||!amount||amount>99999999999){E("Enter a village and a positive amount up to ₹99,99,99,999.99.");return}
if(!get("name")||!get("product")){E("Enter a name and description.");return}
const partial=cents(f.get("partial"))
if(!purchase&&mode==="Part paid"&&partial>=amount){E("Part payment must be less than the total.");return}
if(await save({id:draft,version:0,date,unit:kind==="Extra income"?null:get("unit"),litres:kind==="Extra income"?null:Number(get("litres")),name:get("name"),product:get("product"),location:get("location"),kind,amount,closed:false,payments:paid?[{amount:partial||amount,date,method}]:[]})){
id(crypto.randomUUID());form.reset();bump(n=>n+1);M("Paid");P("Google Pay");T("All entries");Q("");if(!inMonth({date}))rangeSet("All time")}}
const [range,rangeSet]=useState("All time"),[from,start]=useState(today()),[to,end]=useState(today())
const bounds=range==="Today"?[now,now]:range==='Yesterday'?[offset(now,-1),offset(now,-1)]:range==='Last 7 days'?[offset(now,-6),now]:range==='Last 30 days'?[offset(now,-29),now]:range==='This year'?[now.slice(0,4)+'-01-01',now]:range==='Custom'?[from,to]:range==='All time'?['0001','9999']:[month+'-01',offset(dateMonth(month,1)+'-01',-1)]
const inMonth=(x:{date:string})=>x.date>=bounds[0]&&x.date<=bounds[1]
const reportMonth=range==='All time'?now.slice(0,7):bounds[1].slice(0,7)
const current=rows.filter(inMonth),sales=current.filter(x=>x.kind!=="Purchase"),spent=sum(current.filter(x=>x.kind==="Purchase")),received=sum(rows.filter(x=>x.kind!=="Purchase").flatMap(x=>x.payments).filter(inMonth))
const open=rows.filter(x=>!x.closed&&due(x)>0),pending=open.reduce((v,x)=>v+due(x),0)
const cashView=tab==='Received'||tab==='Net cash flow'
const matches=e=>[e.name,e.product,e.location,e.kind,state(e),...e.payments.map(p=>p.method)].join(" ").toLowerCase().includes(q.trim().toLowerCase())
const flow=cashView?movements(rows.filter(x=>matches(x)&&(tab!=='Received'||x.kind!=='Purchase')),inMonth):[]
const list=cashView?flow.map(r=>r.entry):(tab==="Pending"?open:tab==="Purchases"?current.filter(x=>x.kind==="Purchase"):tab==="Defaulted"?rows.filter(x=>x.closed):current).filter(matches).sort((a,b)=>b.date.localeCompare(a.date))
function jump(t){
 T(t);Q('')
 requestAnimationFrame(()=>{
 const ledger=document.querySelector('.ledger')
 ledger?.scrollTo(0,0);ledger?.focus({preventScroll:true});ledger?.scrollIntoView({block:'start'})
 })
}
function shift(n:number){const d=new Date(month+"-01T12:00");d.setMonth(d.getMonth()+n);setMonth(d.getFullYear()+"-"+String(1+d.getMonth()).padStart(2,"0"))}
const e=selected
const warning=error&&<div role="alert">{error} <button onClick={()=>E("")}>Dismiss</button></div>
return <><header><nav><strong><Brand/>I ROCK</strong><span><CalendarDays/>{fmt(now)}</span><button onClick={lock}><Lock/>Lock</button></nav></header>
<main><section className="top dashboardTitle">
<h1>{headline}</h1>
<div className="range quickDate"><select aria-label="Date range" value={range} onChange={ev=>{const r=ev.target.value;if(r==='This month'||r==='Last month'){setMonth(dateMonth(now.slice(0,7),r==='Last month'?-1:0));rangeSet('Month')}else rangeSet(r)}}>{['Month','Today','Yesterday','Last 7 days','Last 30 days','This month','Last month','This year','All time','Custom'].map(r=><option key={r}>{r}</option>)}</select></div>
<p>{offline?"Offline · Showing last sync":"Shared ledger · "+season(now)[0]}</p>
</section>
{range!=="All time"&&<section className="range dateDetail">{range==="Month"&&<div className="month"><button aria-label="Previous month" onClick={()=>shift(-1)}><ChevronLeft/></button><label><CalendarDays/>{new Date(month+"-01T12:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"})}<input type="month" value={month} onChange={ev=>ev.target.value&&setMonth(ev.target.value)} onClick={ev=>ev.currentTarget.showPicker?.()}/></label><button aria-label="Next month" onClick={()=>shift(1)}><ChevronRight/></button></div>}{range!=="Month"&&<>{range==='Custom'?<div className="pair"><label>From<input type="date" value={from} max={to} onChange={e=>e.target.value&&start(e.target.value>to?to:e.target.value)}/></label><label>To<input type="date" min={from} max={now} value={to} onChange={e=>e.target.value&&end(e.target.value<from?from:e.target.value)}/></label></div>:range!=='All time'&&<small>{fmt(bounds[0])}{bounds[1]!==bounds[0]&&' – '+fmt(bounds[1])}</small>}</>}</section>}

<div className="stats">{["Received","Purchases","Pending","Net cash flow"].map((t,i)=>{const Icon=[Wallet,ShoppingBag,Clock3,TrendingUp][i];return <article key={t}><button type="button" className="cardLink" aria-label={'View '+t+' entries'} onClick={()=>jump(t)}></button><div><Icon/>{t}</div><strong className={rupee([received,spent,pending,received-spent][i]).length>7?"long":""}>{ready?rupee([received,spent,pending,received-spent][i]):"—"}</strong><small>{["Money received","Money spent",open.length+" unpaid · all months","Received − spent"][i]}</small><Art i={i}/></article>})}</div>
{!e&&warning}
<div className="jump"><button onClick={()=>jump('All entries')}>View entries <ChevronDown/></button><button onClick={()=>jump('Pending')}>Pending ({open.length})</button></div><div className="columns"><form className="panel" onSubmit={ev=>{ev.preventDefault();create(ev.currentTarget)}}><h2><Plus/>New entry</h2>
<fieldset key={revision} disabled={busy||!ready}>
<div className="choices types">{["Sale","Purchase","Extra income"].map(k=><button type="button" key={k} aria-pressed={kind===k} onClick={()=>{K(k);M("Paid");E("")}}>{k}</button>)}</div>
<label>{purchase?"Supplier name":kind==="Sale"?"Customer name":"Income source"}<Suggest name="name" rows={rows} Icon={UserRound} placeholder="Enter name"/></label>
<label>Village / location<Suggest name="location" rows={rows} Icon={MapPin} placeholder="Enter village name"/></label>
{kind==="Extra income"?<label>Description<Suggest name="product" rows={rows} Icon={Package} placeholder="What was this for?"/></label>:<ProductFields rows={rows} entry={null}/>}
<div className="pair"><label>Total (₹)<Suggest name="amount" rows={rows} Icon={IndianRupee} placeholder="0.00"/></label><label>Date<input required type="date" name="date" key={now} max={now} defaultValue={now}/></label></div>
{!purchase&&<><label>Payment status</label><div className="choices">{["Paid","Part paid","Yet to pay"].map(m=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>M(m)}>{m}</button>)}</div>{mode==="Part paid"&&<label>Amount received (₹)<input type="number" inputMode="decimal" step=".01" min=".01" name="partial" required/></label>}</>}
{paid&&<><label>Payment method</label><Payment method={method} setMethod={P}/></>}
<button className="primary"><Plus/>{busy?"Saving…":"Save entry"}</button></fieldset></form>
<section className="panel ledger" tabIndex={-1}><div className="head"><h2><ReceiptText/>{cashView?tab:"Entries"}</h2><span><Search/><input type="search" placeholder="Search entries" aria-label="Search entries" value={q} onChange={ev=>Q(ev.target.value)}/></span></div>
<div className="tabs">{["All entries","Pending","Purchases","Defaulted",...(cashView?[tab]:[])].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{T(t);Q("")}}>{t}{t==="Pending"&&<em>{open.length}</em>}</button>)}</div>
{(tab==="Pending"||tab==="Defaulted")&&<p>Showing {tab.toLowerCase()} balances across all months.</p>}
{cashView&&<p>Each payment appears on the day it was {tab==='Received'?'received':'received or spent'}. Tap a payment to see the full entry.</p>}
{!list.length?<div className="empty"><img src="/ledger.svg" alt=""/><h3>{!ready?"Loading entries…":q?"No matching entries":tab==="All entries"?"No entries yet":"No "+tab.toLowerCase()+" entries"}</h3><p>{q?"Try another name, product or location.":tab==="All entries"?"Add a sale, purchase or extra income to get started.":"Entries will appear here automatically."}</p></div>:list.map((x,i)=><button className="row" key={cashView?flow[i].key:x.id} onClick={()=>{S(x);A((due(x)/100).toString());PM("Google Pay");H("");E("")}}><b>{x.name.slice(0,1).toUpperCase()}</b><div>{x.name}<small>{x.product}{x.litres?" · "+x.litres+" "+unitOf(x.product,x.unit):""} · {x.kind}</small><small>{fmt(cashView?flow[i].payment.date:x.date)}{x.location&&" · "+x.location}</small></div><div>{x.kind==="Purchase"?"−":""}{rupee(cashView?flow[i].payment.amount:tab==="Pending"?due(x):x.amount)}{cashView?<small>{flow[i].payment.method}</small>:<small className={due(x)?"orange":"green"}>{state(x)}{tab!=="Pending"&&due(x)>0&&" · "+rupee(due(x))}</small>}</div><ChevronRight/></button>)}
<footer>{cashView?tab:tab==='All entries'?'Sales & extra income logged':tab} <strong>{rupee(cashView?flow.reduce((n,r)=>n+(r.entry.kind==='Purchase'?-1:1)*r.payment.amount,0):tab==='Pending'||tab==='Defaulted'?list.reduce((n,r)=>n+due(r),0):sum(list.filter(r=>tab==='Purchases'||r.kind!=='Purchase')))}</strong></footer></section></div><Insights rows={rows} month={reportMonth} now={now} inMonth={inMonth}/><Extras/><SeasonPanel theme={season(now)}/><button className="signout" onClick={lock}>Sign out of this device</button></main>
{note&&<aside role="status"><Check/>{note}</aside>}
{e&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>S(null)}><div className="head"><h2>{e.name}</h2><button aria-label="Close" onClick={()=>S(null)}><X/></button></div>
<p>{e.kind} · {fmt(e.date)} · {e.product}{e.litres?" · "+e.litres+" "+unitOf(e.product,e.unit):""} {e.location&&" · "+e.location}</p>
<h3>{rupee(e.amount)} · {state(e)}</h3>
{e.payments.map((p,i)=><p key={i}>{fmt(p.date)} · {p.method} · {rupee(p.amount)}</p>)}
{!!due(e)&&<h3 className="orange">{e.closed?"Defaulted":"Remaining"} {rupee(due(e))}</h3>}
{warning}
<fieldset disabled={busy}>
{action==='Edit'?<EditEntry rows={rows} entry={e} cancel={()=>{H('');E('')}} submit={async next=>{if(await save(next,false,true)){T('All entries');Q('');if(!inMonth(next))rangeSet('All time')}}}/>:action?<><p>{action==="Delete"?"Remove this entry and its payments from the ledger?":"Mark the remaining amount as defaulted? Previous payments will be kept."}</p><div className="choices"><button onClick={()=>H("")}>Cancel</button><button className="danger" onClick={()=>save({...e,closed:action==="Delete"?e.closed:true},action==="Delete")}>Confirm {action.toLowerCase()}</button></div></>:<>
<button className="primary" onClick={()=>H("Edit")}>Edit entry</button>{e.closed?<button onClick={()=>save({...e,closed:false})}>Reopen balance</button>:!!due(e)&&<form onSubmit={ev=>{ev.preventDefault();const date=String(new FormData(ev.currentTarget).get("received"));save({...e,payments:[...e.payments,{amount:Math.round(Number(amount)*100),method:payMethod,date}]})}}>
<label>Payment amount (₹)<input required type="number" inputMode="decimal" value={amount} onChange={ev=>A(ev.target.value)} min=".01" step=".01" max={due(e)/100}/></label>
<div className="choices"><button type="button" onClick={()=>A(String(Math.round(due(e)/2)/100))}>Half balance</button><button type="button" onClick={()=>A(String(due(e)/100))}>Full balance</button></div>
<label>Payment date<input name="received" type="date" required min={e.date} max={today()} defaultValue={today()}/></label><Payment method={payMethod} setMethod={PM}/>
<button className="primary">{Math.round(Number(amount)*100)===due(e)?"Mark as paid":"Record part payment"}</button><button type="button" onClick={()=>H("Default")}>Mark as defaulted</button></form>}
{<button className="danger" onClick={()=>H("Delete")}><Trash2/>Delete entry</button>}</>}
</fieldset></dialog>}</>}
import {Component} from 'react'
class Recovery extends Component {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<main><h2>Let’s reopen your ledger</h2><button className="primary" onClick={()=>location.reload()}>Try again</button></main>:this.props.children}
}
import {createRoot} from "react-dom/client"
createRoot(document.getElementById("root")!).render(<Recovery><Welcome/></Recovery>)
