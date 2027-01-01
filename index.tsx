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
import {LockKeyhole,ShieldCheck,Sparkles,KeyRound,Eye,EyeOff,Lock,PartyPopper,ChartColumn,Archive} from 'lucide-react'
const enc=new TextEncoder(),random=n=>crypto.getRandomValues(new Uint8Array(n))
const from=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const to=x=>{let s='';for(let i=0;i<x.length;i+=8192)s+=String.fromCharCode(...x.subarray(i,i+8192));return btoa(s)}
export const generate=()=>to(random(18)).replaceAll('/','-').replaceAll('+','_')
export const keyName='i-rock.ledger.v2'

export async function unlock(password,source){
const value=source?JSON.parse(source):null
if(source&&value?.format!=='IROCK2')throw Error()
const salt=value?from(value.salt):random(16)
const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey'])
const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
const rows=value?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from(value.iv)},key,from(value.data)))):[]
return rows}
function Scene(){
return <svg className="scene" aria-hidden="true" viewBox="0 0 600 560" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="sunset" x2="0" y2="1"><stop stopColor="#53349d"/><stop offset=".38" stopColor="#b56bd8"/><stop offset=".75" stopColor="#ff9579"/><stop offset="1" stopColor="#ffdb88"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stopColor="#fff7b7"/><stop offset="1" stopColor="#ffb762"/></linearGradient></defs>
<path fill="url(#sunset)" d="M0 0H600V560H0Z"/>
{Array.from({length:46},(_,i)=><path key={i} className="shine" style={{animationDelay:-i*.23+'s'}} transform={'translate('+i*173%597+' '+i*79%370+') scale('+(i%4+1)/5+')'} fill="#ffedad" d="M0-8Q1 0 7 0Q1 0 0 8Q-1 0-7 0Q-1 0 0-8"/>)}
<circle cx="390" cy="385" r="131" fill="#ffebaa" opacity=".13"/><circle cx="390" cy="385" r="108" fill="#ffebaa" opacity=".2"/><circle cx="390" cy="385" r="87" fill="url(#sun)"/>
<path d="M0 392Q110 341 217 398T460 399L600 358V560H0" fill="#db7799"/>
<path d="M0 407Q130 468 282 414T600 415V560H0" fill="#9956a1"/>
{[0,1,2].map(j=><g key={j} fill={['#814d9a','#563680','#2c205e'][j]}>{Array.from({length:19},(_,i)=>{const y=418+j*46-(i*97+j*17)%43;return <g key={i} transform={'translate('+i*33+' '+y+')'}><path d="M0 0h36v190H0Z M-2 -4h40v6H-2Z"/>{(i+j)%5===0&&<path d="M3-4V-24Q3-36 17-47V-68L34-62L18-55V-47Q32-36 32-24V-4Z"/>}{[7,20].map(x=><path key={x} fill="#ffd08a" opacity={(x+i)%3?'.92':'.22'} d={'M'+x+' 17v-5a4 4 0 018 0v5Z'}/>)}</g>})}</g>)}
<g stroke="#fff3cd" fill="none" strokeWidth="1.5"><path d="M0 308Q250 495 600 221"/><path d="M0 230Q325 511 600 306"/></g>
{Array.from({length:21},(_,i)=>{const t=i/20;return <path key={i} transform={'translate('+(500*t+100*t*t)+' '+(308+374*t-461*t*t)+') rotate('+(34-77*t)+')'} d="M0 0h18L8 23Z" fill={['#ffbc45','#fff1ac','#fa557d','#54d6bf'][i%4]}/>})}
{[[423,163,1.05,-18],[145,295,.5,19],[545,290,.36,-14],[267,258,.32,12]].map(([x,y,s,r],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+s+') rotate('+r+')'}><g className="kite" style={{animationDelay:-i+'s'}}><path stroke="#fff6d2" strokeWidth="2" fill="none" d="M0 56C77 147-103 112-56 217"/><path d="M0-76L-69-8 0 78 69-8Z" fill={i%2?'#50dfc3':'#ffd45b'}/><path d="M0-76L69-8 0 78Z" fill={i%2?'#16a6b9':'#ff9754'}/><path d="M-69-8L0 23 69-8 0 78Z" fill="#f34a79"/><path d="M0 23L69-8 0 78Z" fill="#ce2e71"/><path d="M-69-8Q0-44 69-8M0-76V78" stroke="#fff4c4" strokeWidth="2" fill="none"/><path d="M0 72l-19 24 36-4Z M12 114l-6-14 27 13-20 10Z M-36 134l-12-10 9 26 12-19Z" fill="#ffcf4d"/></g></g>)}
</svg>}
async function api(payload?,cursor=0){
 const r=await fetch('/api/ledger?after='+cursor,{redirect:'error',cache:'no-store',...(payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})})
 if(!r.ok)throw Error(r.status===409?'This record has changed. Refresh before retrying.':r.status===400?'Check the entry details and dates.':'Check connection and sign-in. Verify the entry before retrying.')
 return r.json()
}
function Gate(){
 const [cloud,set]=useState(null),[offline,fail]=useState(false)
 useEffect(()=>{
 let dead=false,running=false,seq=0,items=new Map(),history=[],last=Date.now()
 function lock(){dead=true;set(null);location.replace('/cdn-cgi/access/logout')}
 function touch(){if(Date.now()-last>=300000)lock();else last=Date.now()}
 async function sync(){
 if(dead||running)return
 if(Date.now()-last>=300000){lock();return}
 running=true
 try{
 let page
 do{
 page=await api(null,seq)
 if(dead)return
 for(const event of page.events){
 items.set(event.entry.id,event.entry);history.unshift(event);seq=event.seq
 }
 }while(page.events.length===100)
 set({role:page.role,items:[...items.values()].reverse(),history:history.slice(0,100),sync,lock})
 fail(false)
 }catch{fail(true)}finally{running=false}
 }
 const timer=setInterval(()=>{if(!document.hidden)sync()},15000)
 const idle=setInterval(()=>{if(Date.now()-last>=300000)lock()},3000)
 const events=['pointerdown','keydown','touchstart','scroll']
 events.forEach(e=>window.addEventListener(e,touch))
 window.addEventListener('focus',sync);sync()
 return ()=>{dead=true;clearInterval(timer);clearInterval(idle);events.forEach(e=>window.removeEventListener(e,touch));window.removeEventListener('focus',sync)}
 },[])
 return cloud?<Page vault={cloud} lock={cloud.lock} offline={offline}/>:<div className="welcome"><section className="portal"><div className="vista"><Scene/><div className="intro"><strong><Sparkles/>I ROCK</strong><h1>Daily Ledger</h1></div></div><div className="gate"><h2>{offline?'Could not connect':'Opening shared ledger…'}</h2>{offline&&<button className="primary" onClick={()=>location.reload()}>Reconnect</button>}</div></section></div>
}
function Suggest({name,rows,Icon,placeholder}){
const [query,set]=useState(''),[open,toggle]=useState(false),[idx,highlight]=useState(-1)
const matches=[...new Map(rows.map(e=>{const v=name==='amount'?String(e.amount/100):e[name];return [v.toLowerCase(),v]})).entries()].filter(([k])=>k&&k.startsWith(query.trim().toLowerCase())).map(([,v])=>v)
function pick(v){set(v);toggle(false);highlight(-1)}
return <span className="suggest"><Icon/><input required name={name} pattern={name==='amount'?'[0-9]+([.][0-9]{1,2})?':'.*\\S.*'} inputMode={name==='amount'?'decimal':'text'} value={query} autoComplete="off" maxLength={150} placeholder={placeholder} onChange={e=>{set(e.target.value);toggle(true);highlight(-1)}} onFocus={()=>toggle(true)} onBlur={()=>toggle(false)} onKeyDown={e=>{if(!open)return;if(e.key==='Escape')toggle(false);if(e.key==='Enter'&&idx>=0&&matches[idx]){e.preventDefault();pick(matches[idx])}if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();let i=Math.max(0,Math.min(matches.length-1,idx+(e.key==='ArrowDown'?1:-1)));highlight(i);e.currentTarget.nextElementSibling?.children[i]?.scrollIntoView({block:'nearest'})}}}/>
{open&&matches.length>0&&<span className="options">{matches.map((v,i)=><button type="button" key={v} className={idx===i?'active':''} onMouseDown={e=>e.preventDefault()} onPointerDown={ev=>{if(ev.pointerType==="touch")ev.preventDefault()}} onClick={ev=>{ev.preventDefault();pick(v)}}>{name==='amount'?'₹'+v:v}</button>)}</span>}</span>}
function Insights({rows,month,now}){
const [day,pick]=useState(''),year=+month.slice(0,4),count=year<+now.slice(0,4)?12:year>+now.slice(0,4)?3:Math.max(3,+now.slice(5,7))
const income=rows.filter(e=>e.kind!=='Purchase').flatMap(e=>e.payments),cost=rows.filter(e=>e.kind==='Purchase')
const daily=new Map()
for(const p of income)daily.set(p.date,(daily.get(p.date)||0)+p.amount)
const high=Math.max(1,...[...daily].filter(([k])=>k.startsWith(String(year))).map(([,v])=>v))
const weeks=[1,8,15,22,29].filter(i=>i<=new Date(year,+month.slice(5),0).getDate()).map(i=>{let f=p=>p.date.startsWith(month)&&+p.date.slice(8)>=i&&+p.date.slice(8)<i+7;return [i,sum(income.filter(f)),sum(cost.filter(f))]})
const ceiling=Math.max(1,...weeks.flatMap(w=>w.slice(1))),paid=income.filter(p=>p.date.startsWith(month)),g=sum(paid.filter(p=>p.method==='Google Pay')),cash=sum(paid)-g
return <section className="insights"><div className="graphs"><div className="panel"><h2><ChartColumn/>Weekly totals</h2><p><i/>Received　<i className="pink"/>Spent</p>{weeks.map(([d,a,b])=><div className="week" key={d}><small>{d}–{Math.min(d+6,new Date(year,+month.slice(5),0).getDate())}</small><div><u style={{width:a/ceiling*100+'%'}}/><u style={{width:b/ceiling*100+'%'}}/></div><small>{rupee(a)} / {rupee(b)}</small></div>)}</div>
<div className="panel"><h2><Wallet/>Payment split</h2><div className="split"><div className="ring" style={{background:cash+g?'conic-gradient(#6743cc '+100*g/(g+cash)+'%,#ff966e 0)':'#efecf7'}}><b>{rupee(g+cash)}</b></div><div><p><i/>Google Pay</p><strong>{rupee(g)}</strong><p><i className="pink"/>Cash</p><strong>{rupee(cash)}</strong></div></div></div></div>
<div className="panel"><div className="head"><h2><CalendarDays/>Income calendar · {year}</h2></div><p>{day&&day.startsWith(String(year))?fmt(day)+' · '+rupee(daily.get(day)||0)+' received':'Select a day to see money received. Darker squares mean higher income.'}</p>
<div className="months">{Array.from({length:count},(_,m)=><div key={m}><strong>{new Date(year,m,1).toLocaleDateString('en-IN',{month:'long'})}</strong><div className="days">{'MTWTFSS'.split('').map((d,i)=><small key={i}>{d}</small>)}{Array.from({length:new Date(year,m+1,0).getDate()},(_,d)=>{
const date=year+'-'+String(m+1).padStart(2,'0')+'-'+String(d+1).padStart(2,'0'),v=daily.get(date)||0
return <button key={d} style={{gridColumnStart:d?undefined:1+(new Date(year,m,1).getDay()+6)%7,background:v?['#dfd4fc','#b59af1','#8559dc','#5126a4'][Math.ceil(4*v/high)-1]:date>now?'#faf9fc':'#edeaf5',color:v>high/2?'white':'#514963'}} title={fmt(date)+' · '+rupee(v)} aria-label={fmt(date)+' '+rupee(v)} aria-pressed={date===day} onClick={()=>pick(date)}>{d+1}</button>})}</div></div>)}</div></div></section>}
function celebrate(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
for(let i=0;i<84;i++){
const el=document.createElement('div'),x=Math.random()*innerWidth
el.className='confetti';el.style.left=x+'px';el.style.background=['#ffb443','#8956eb','#fb5281','#19cdb1','#6283ff'][i%5];document.body.append(el)
const dx=Math.random()*340-170
el.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+dx+'px,105vh) rotate('+720*(i%2?1:-1)+'deg)',opacity:0.35}],{duration:1300+Math.random()*1500,delay:Math.random()*400,easing:'ease-in'}).onfinish=()=>el.remove()
}}
function Page({vault,lock,offline}){
const rows=vault.items.filter(e=>!e.deleted),admin=vault.role==='admin'
const [importFile,choose]=useState(null),[password,pw]=useState('')
const [draft,id]=useState(()=>crypto.randomUUID())
const [now,tick]=useState(today()),[revision,bump]=useState(0)
useEffect(()=>{const id=setInterval(()=>tick(today()),15000);return ()=>clearInterval(id)},[])
const [month,setMonth]=useState(today().slice(0,7)),[kind,K]=useState("Sale"),[mode,M]=useState("Paid"),[method,P]=useState("Google Pay"),[tab,T]=useState("All entries"),[q,Q]=useState(""),[selected,S]=useState<Entry|null>(null),[busy,B]=useState(false),ready=!offline,[error,E]=useState(""),[note,N]=useState(""),[payMethod,PM]=useState("Google Pay"),[amount,A]=useState(""),[action,H]=useState("")
useEffect(()=>{if(note){const t=setTimeout(()=>N(""),2800);return ()=>clearTimeout(t)}},[note])
async function save(e:Entry,remove=false){
B(true);E("")
try{
const op=remove?'delete':!e.version?'create':e.closed?'default':selected?.closed?'reopen':'payment'
await api({entry:e,op});await vault.sync();S(null)
if(!remove&&!e.closed&&(!e.version||e.payments.length>selected?.payments.length))try{celebrate()}catch{}
N(remove?"Entry deleted":e.closed?"Balance defaulted":"Saved successfully");return true
}catch(err){E(err.message||'Check connection and reload before retrying.');S(null);await vault.sync();return false}finally{B(false)}}
const purchase=kind==="Purchase",paid=purchase||mode!=="Yet to pay"
async function create(form:HTMLFormElement){
const f=new FormData(form),get=(k:string)=>String(f.get(k)||"").trim(),date=get("date"),amount=cents(f.get("amount"))
if(!get("location")||!amount||amount>99999999999){E("Enter a village and a positive amount up to ₹99,99,99,999.99.");return}
if(!get("name")||!get("product")){E("Enter a name and description.");return}
const partial=cents(f.get("partial"))
if(!purchase&&mode==="Part paid"&&partial>=amount){E("Part payment must be less than the total.");return}
if(await save({id:draft,version:0,date,name:get("name"),product:get("product"),location:get("location"),kind,amount,closed:false,payments:paid?[{amount:partial||amount,date,method}]:[]})){
id(crypto.randomUUID());form.reset();bump(n=>n+1);M("Paid");P("Google Pay");T("All entries");Q("");setMonth(date.slice(0,7))}}
const inMonth=(x:{date:string})=>x.date.startsWith(month)
const current=rows.filter(inMonth),sales=current.filter(x=>x.kind!=="Purchase"),spent=sum(current.filter(x=>x.kind==="Purchase")),received=sum(rows.filter(x=>x.kind!=="Purchase").flatMap(x=>x.payments).filter(inMonth))
const open=rows.filter(x=>!x.closed&&due(x)>0),pending=open.reduce((v,x)=>v+due(x),0)
const list=(tab==="Pending"?open:tab==="Purchases"?current.filter(x=>x.kind==="Purchase"):tab==="Defaulted"?rows.filter(x=>x.closed):current).filter(e=>[e.name,e.product,e.location,e.kind,state(e),...e.payments.map(p=>p.method)].join(" ").toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date))
function shift(n:number){const d=new Date(month+"-01T12:00");d.setMonth(d.getMonth()+n);setMonth(d.getFullYear()+"-"+String(1+d.getMonth()).padStart(2,"0"))}
async function importOld(file){
try{
const data=await file.text(),parsed=JSON.parse(data)
const old=Array.isArray(parsed)?parsed:await unlock(password,data)
const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))
const valid=n=>Number.isSafeInteger(n)&&n>0
if(!Array.isArray(old)||!old.length||new Set(old.map(r=>r.id)).size!==old.length||!old.every(r=>[r.id,r.name,r.location,r.product].every(s=>typeof s==='string')&&valid(r.amount)&&validDate(r.date)&&['Purchase','Extra income','Sale'].includes(r.kind)&&typeof r.closed==='boolean'&&valid(r.version)&&Array.isArray(r.payments)&&r.payments.every(p=>valid(p.amount)&&validDate(p.date)&&p.date>=r.date&&['Cash','Google Pay'].includes(p.method))&&due(r)>=0&&(r.kind!=='Purchase'||!due(r))))throw Error()
const extra=old.filter(r=>!vault.items.some(e=>e.id===r.id))
if(!extra.length){E('All entries already exist.');return}
if(!confirm('Add '+extra.length+' entries from the old Daily Ledger backup? Existing entries will stay unchanged.'))return
B(true);let count=0
for(const entry of extra){await api({entry,op:'import'});count++}
choose(null);N('Imported '+count+' entries')
}catch{E('Import stopped. Check the file, password and connection. Retry to add remaining records.')}finally{pw('');B(false);await vault.sync()}
}
async function restore(entry){
try{B(true);await api({op:'restore',entry});N("Entry restored")}catch{E("Restore failed. Check recent changes.")}finally{B(false);await vault.sync()}
}
function exportData(){
const lines=[["Date","Type","Name","Product","Location","Total INR","Status","Balance INR","Payment date","Method","Payment INR"],...rows.flatMap(e=>[...[...e.payments,null].slice(0,e.payments.length||1)].map((p,i)=>[e.date,e.kind,e.name,e.product,e.location,i?"":e.amount/100,state(e),i?"":due(e)/100,p?.date,p?.method,p?p.amount/100:""]))]
const url=URL.createObjectURL(new Blob(["\ufeff"+lines.map(l=>l.map(v=>'"'+String(v??"").replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(",")).join("\r\n")],{type:"text/csv"}))
const a=document.createElement("a");a.href=url;a.download="Daily-Ledger-"+today()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
const e=selected
const warning=error&&<div role="alert">{error} <button onClick={()=>E("")}>Dismiss</button></div>
return <><header><nav><strong><b><Sparkles/></b>I ROCK</strong><span><CalendarDays/>{fmt(now)}</span><button onClick={vault.sync}><Archive/>{offline?"Retry":"Sync"}</button><button onClick={lock}><Lock/>Sign out</button></nav></header>
<main><section className="top"><div><h1>Daily Ledger</h1><p>{offline?"Offline · Showing last sync":(admin?"Admin":"Daily entries")+" · Shared ledger"}</p></div><div className="month"><button aria-label="Previous month" onClick={()=>shift(-1)}><ChevronLeft/></button><label><CalendarDays/>{new Date(month+"-01T12:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"})}<input type="month" value={month} onChange={ev=>ev.target.value&&setMonth(ev.target.value)} onClick={ev=>ev.currentTarget.showPicker?.()}/></label><button aria-label="Next month" onClick={()=>shift(1)}><ChevronRight/></button></div></section>
<div className="stats">{["Total income","Purchases","Pending","Net profit"].map((t,i)=>{const Icon=[Wallet,ShoppingBag,Clock3,TrendingUp][i];return <article key={t}><div><Icon/>{t}</div><strong className={rupee([received,spent,pending,received-spent][i]).length>7?"long":""}>{ready?rupee([received,spent,pending,received-spent][i]):"—"}</strong><small>{["Money received","Money spent",open.length+" unpaid · all months","Income − purchases"][i]}</small><Art i={i}/></article>})}</div>
{!e&&warning}
<div className="jump"><button onClick={()=>document.querySelector(".ledger")?.scrollIntoView()}>View entries <ChevronDown/></button><button onClick={()=>{T("Pending");Q("");document.querySelector(".ledger")?.scrollIntoView()}}>Pending ({open.length})</button></div><div className="columns"><form className="panel" onSubmit={ev=>{ev.preventDefault();create(ev.currentTarget)}}><h2><Plus/>New entry</h2>
<fieldset key={revision} disabled={busy||!ready}>
<div className="choices types">{["Sale","Purchase","Extra income"].map(k=><button type="button" key={k} aria-pressed={kind===k} onClick={()=>{K(k);M("Paid");E("")}}>{k}</button>)}</div>
{[["name",purchase?"Supplier name":kind==="Sale"?"Customer name":"Income source","Enter name",UserRound],["product",kind==="Extra income"?"Description":"Product",kind==="Extra income"?"What was this for?":"Enter product name",Package],["location","Village / location","Enter village name",MapPin]].map(([key,label,placeholder,Icon]:any,i)=><div key={key}>
{i===2&&<div className="pair"><label>Amount (₹)<Suggest name="amount" rows={rows} Icon={IndianRupee} placeholder="0.00"/></label><label>Date<input required type="date" name="date" key={now} max={now} defaultValue={now}/></label></div>}
<label>{label}<Suggest name={key} rows={rows} Icon={Icon} placeholder={placeholder}/></label></div>)}
{!purchase&&<><label>Payment status</label><div className="choices">{["Paid","Part paid","Yet to pay"].map(m=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>M(m)}>{m}</button>)}</div>{mode==="Part paid"&&<label>Amount received (₹)<input type="number" inputMode="decimal" step=".01" min=".01" name="partial" required/></label>}</>}
{paid&&<><label>Payment method</label><Payment method={method} setMethod={P}/></>}
<button className="primary"><Plus/>{busy?"Saving…":"Save entry"}</button></fieldset></form>
<section className="panel ledger"><div className="head"><h2><ReceiptText/>Entries</h2><span><Search/><input type="search" placeholder="Search entries" aria-label="Search entries" value={q} onChange={ev=>Q(ev.target.value)}/></span></div>
<div className="tabs">{["All entries","Pending","Purchases","Defaulted"].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{T(t);Q("")}}>{t}{t==="Pending"&&<em>{open.length}</em>}</button>)}</div>
{(tab==="Pending"||tab==="Defaulted")&&<p>Showing {tab.toLowerCase()} balances across all months.</p>}
{!list.length?<div className="empty"><img src="/ledger.svg" alt=""/><h3>{!ready?"Loading entries…":q?"No matching entries":tab==="All entries"?"No entries yet":"No "+tab.toLowerCase()+" entries"}</h3><p>{q?"Try another name, product or location.":tab==="All entries"?"Add a sale, purchase or extra income to get started.":"Entries will appear here automatically."}</p></div>:list.map(x=><button className="row" key={x.id} onClick={()=>{S(x);A((due(x)/100).toString());PM("Google Pay");H("");E("")}}><b>{x.name.slice(0,1).toUpperCase()}</b><div>{x.name}<small>{x.product} · {x.kind}</small><small>{fmt(x.date)}{x.location&&" · "+x.location}</small></div><div>{x.kind==="Purchase"?"−":""}{rupee(x.amount)}<small className={due(x)?"orange":"green"}>{state(x)}{due(x)>0&&" · "+rupee(due(x))}</small></div><ChevronRight/></button>)}
<footer>Sales & extra income logged <strong>{rupee(sum(sales))}</strong></footer></section></div><Insights rows={rows} month={month} now={now}/>{admin&&<><details className="panel"><summary>Recycle bin ({vault.items.filter(x=>x.deleted).length})</summary>{vault.items.filter(x=>x.deleted).map(x=><p key={x.id}>{x.name} · {fmt(x.date)} · {rupee(x.amount)}<button disabled={busy} onClick={()=>restore(x)}>Restore</button></p>)}</details>
<details className="panel"><summary>Latest changes</summary>{vault.history.map(x=><p key={x.seq}>{new Date(x.stamp).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} · {x.actor} · {x.action} · {x.entry.name} · {rupee(sum(x.entry.payments))} paid</p>)}</details>
<details className="panel"><summary>Move records from an older ledger</summary><p>Choose an I ROCK or Daily Ledger JSON backup. The old password stays in this browser. Only new records will be added.</p>
<input type="file" accept=".json" onChange={e=>choose(e.target.files?.[0])}/><label>Old password (encrypted files only)<input type="password" autoComplete="off" value={password} onChange={e=>pw(e.target.value)}/></label><button disabled={!importFile||busy||offline} onClick={()=>importOld(importFile)}>Import entries</button></details></>}
<footer><small>Cloudflare D1 · Updates every 15 seconds when open. Sign out on shared devices.</small>{admin&&<button onClick={()=>{if(confirm('CSV exports are unencrypted. Download all records?'))exportData()}}><Download/>Export CSV</button>}</footer></main>
{note&&<aside role="status"><Check/>{note}</aside>}
{e&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>S(null)}><div className="head"><h2>{e.name}</h2><button aria-label="Close" onClick={()=>S(null)}><X/></button></div>
<p>{e.kind} · {fmt(e.date)} · {e.product} {e.location&&" · "+e.location}</p>
<h3>{rupee(e.amount)} · {state(e)}</h3>
{e.payments.map((p,i)=><p key={i}>{fmt(p.date)} · {p.method} · {rupee(p.amount)}</p>)}
{!!due(e)&&<h3 className="orange">{e.closed?"Defaulted":"Remaining"} {rupee(due(e))}</h3>}
{warning}
<fieldset disabled={busy}>
{action?<><p>{action==="Delete"?"Move this entry and its payments to the recycle bin?":"Mark the remaining amount as defaulted? Previous payments will be kept."}</p><div className="choices"><button onClick={()=>H("")}>Cancel</button><button className="danger" onClick={()=>save({...e,closed:action==="Delete"?e.closed:true},action==="Delete")}>Confirm {action.toLowerCase()}</button></div></>:<>
{e.closed?<button onClick={()=>save({...e,closed:false})}>Reopen balance</button>:!!due(e)&&<form onSubmit={ev=>{ev.preventDefault();const date=String(new FormData(ev.currentTarget).get("received"));save({...e,payments:[...e.payments,{amount:Math.round(Number(amount)*100),method:payMethod,date}]})}}>
<label>Payment amount (₹)<input required type="number" inputMode="decimal" value={amount} onChange={ev=>A(ev.target.value)} min=".01" step=".01" max={due(e)/100}/></label>
<div className="choices"><button type="button" onClick={()=>A(String(Math.round(due(e)/2)/100))}>Half balance</button><button type="button" onClick={()=>A(String(due(e)/100))}>Full balance</button></div>
<label>Payment date<input name="received" type="date" required min={e.date} max={today()} defaultValue={today()}/></label><Payment method={payMethod} setMethod={PM}/>
<button className="primary">{Math.round(Number(amount)*100)===due(e)?"Mark as paid":"Record part payment"}</button><button type="button" onClick={()=>H("Default")}>Mark as defaulted</button></form>}
{admin&&<button className="danger" onClick={()=>H("Delete")}><Trash2/>Move to recycle bin</button>}</>}
</fieldset></dialog>}</>}
import {createRoot} from "react-dom/client"
createRoot(document.getElementById("root")!).render(<Gate/>)
