import {deflateSync} from 'node:zlib'
import fs from 'node:fs'
function int(n){const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(type,b){let data=Buffer.concat([Buffer.from(type),b]),c=-1
for(let v of data){c^=v;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}
return Buffer.concat([int(b.length),data,int(~c)])}
function icon(n){
const b=Buffer.alloc(n*(3*n+1))
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
const a=x/n-.5,h=y/n-.48,t=(a+h+1)/2
let col=[41+94*t,24+40*t,104+109*t]
if(Math.abs(a)<.268&&h>-.20+Math.abs(Math.abs(a)-.135)*.38&&h<.24-Math.abs(a)*.25)col=[255,192,81]
if(Math.abs(a)<.268&&h>-.24+Math.abs(Math.abs(a)-.135)*.38&&h<.20-Math.abs(a)*.25&&Math.abs(a)>.012)col=[255,249,229]
if(Math.abs(a)<.127&&h<.06-Math.abs(a)*.92||Math.hypot(Math.abs(a)-.06,h+.074)<.079){if(h>-.08||Math.hypot(Math.abs(a)-.06,h+.074)<.079)col=[246,72,112]}
if(Math.sqrt(Math.abs(a-.193))+Math.sqrt(Math.abs(h+.278))<.30)col=[255,214,103]
b.set(col,y*(n*3+1)+1+x*3)
}
return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(n),int(n),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(b)),chunk('IEND',Buffer.alloc(0))]).toString('base64')}
fs.writeFileSync('images.js','export default '+JSON.stringify(Object.fromEntries([32,180,192,512].map(n=>['/icon'+n+'.png',icon(n)]))))
