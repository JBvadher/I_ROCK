import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {createElement as h} from 'react'
const src=fs.readFileSync('index.tsx','utf8').split('import {createRoot}')[0]+'\nexport {Page,Welcome,Gate,season,EditEntry,greeting}'
await build({stdin:{contents:src,loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,platform:'node',packages:'external',format:'esm',outfile:'server.mjs'})
global.window={addEventListener(){}}
global.matchMedia=()=>({matches:false})
const {Page,Welcome,Gate,season,EditEntry,greeting}=await import('./server.mjs')
const d=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
let sale={id:'1',version:1,name:'Test',product:'Drink',location:'Dakor',kind:'Sale',amount:12000,date:d,litres:2,closed:false,payments:[{amount:6000,date:d,method:'Google Pay'}]}
let buy={...sale,id:'2',kind:'Purchase',amount:2000,payments:[{amount:2000,date:d,method:'Cash'}]}
for(let role of ['editor','admin']){
const p=render(h(Page,{vault:{role,items:[sale,buy],history:[]}}))
assert(!p.includes('>Sync<') && p.includes('>Lock<'))
assert(p.includes('Dakor')&&p.includes('₹40')&&p.includes('2 L')&&p.includes('Monthly totals'))
assert(!/Latest changes|Recycle bin|Weekly totals|Export CSV|Import entries|Backup|class="options"/.test(p))
assert.equal(p.split('mobileHeat')[1].split('wideHeat')[0].match(/<button/g).length,30)
}
assert(render(h(Gate)).includes('Opening shared ledger'))
assert(render(h(Welcome)).includes('Opening your ledger'))
assert.equal(season('2027-01-14')[0],'Uttarayan')
assert.equal(season('2027-10-29')[0],'Diwali glow')
console.log('Rendered both user views, month totals, mobile heatmap and theme dates')

assert(render(h(EditEntry,{entry:sale})).includes('Save changes'))
assert.equal(new Set(Array.from({length:24},(_,i)=>greeting(new Date(Date.UTC(2027,0,1,i))))).size,10)
const loss=render(h(Page,{vault:{items:[buy]}}))
assert(loss.includes('class="loss"')&&loss.includes('Profit ₹-20'))
assert.equal(loss.split('class="plot"')[1].split('</details>')[0].match(/aria-pressed=/g).length,6)
const none=render(h(Page,{vault:{items:[]}}))
assert(!none.includes('NaN')&&!none.includes('Infinity'))
assert(render(h(Gate,{reveal:true,theme:season(d)})).includes('Welcome, Papa'))
assert(render(h(Welcome)).includes('/icon512.png?v=3'))
console.log('Six months, loss, empty chart, branded launch and reveal passed')
