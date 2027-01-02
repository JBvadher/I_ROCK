import {deflateSync} from 'node:zlib'
import fs from 'node:fs'
function int(n){const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(type,b){let data=Buffer.concat([Buffer.from(type),b]),c=-1
for(let v of data){c^=v;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}
return Buffer.concat([int(b.length),data,int(~c)])}
// Coordinates in a 100-unit square. Four samples per axis for clean small edges.
const rgb=s=>s.match(/../g).map(n=>parseInt(n,16))
function icon(n){
const w=n*4,buf=new Uint8ClampedArray(w*w*3)
const mix=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*Math.min(1,Math.max(t,0)))
const navy=rgb('110b35'),blue=rgb('5832b1'),glow=rgb('9a4ac9')
for(let y=0;y<w;y++)for(let x=0;x<w;x++){
 const a=x/w,b=y/w
 const c=mix(navy,blue,1.08-Math.hypot(a-.32,b-.22)*1.28)
 buf.set(mix(c,glow,.54*Math.exp(-18*((a-.56)**2+(b-.35)**2))),3*(y*w+x))
}
function shape(top,bottom,...commands){
 const points=[]
 for(const cmd of commands){
 if(cmd.length===2){points.push(cmd);continue}
 const [x,y]=points.at(-1),[a,b,c,d,e,f]=cmd
 for(let i=1;i<=42;i++){const t=i/42,u=1-t
 points.push([x*u**3+3*a*u*u*t+3*c*u*t*t+e*t**3,y*u**3+3*b*u*u*t+3*d*u*t*t+f*t**3])}
 }
 const lo=Math.min(...points.map(p=>p[1])),hi=Math.max(...points.map(p=>p[1]))
 for(let j=0;j<w;j++){
 const y=(j+.5)*100/w
 if(y<lo||y>hi)continue
 const xs=[]
 points.forEach(([x1,y1],i)=>{const [x2,y2]=points.at(i-1)
 if((y1>y)!==(y2>y))xs.push((x1+(x2-x1)*(y-y1)/(y2-y1))*w/100)})
 xs.sort((a,b)=>a-b)
 const color=mix(rgb(top),rgb(bottom),(y-lo)/(hi-lo))
 for(let i=0;i<xs.length;i+=2)for(let x=Math.ceil(xs[i]-.5);x<xs[i+1]-.5;x++)buf.set(color,3*(j*w+x))
 }
}
for(const side of [1,-1]){
 const wing=(a,b,...args)=>shape(a,b,...args.map(p=>p.map((v,i)=>i%2||side===1?v:100-v)))
 wing('b896ff','6443f2',[15,59],[30,59,41,65,50,73],[50,82],[39,74,26,71,19,71])
 wing('e9e4ff','967bff',[13,50],[27,50,44,60,50,70],[50,78],[39,69,28,64,16,64])
 wing(side===1?'fdffff':'abfff8',side===1?'69eeff':'15b4ed',[15,42],[30,44,44,54,50,64],[50,74],[40,64,29,58,19,57])
}
shape('ffb384','fd276b',[50,60],[46,55,29,44,29,33],[29,20,43,16,50,26],[57,16,71,20,71,33],[71,44,54,55,50,60])
shape('ffe49e','ff6682',[30,34],[30,22,43,17,50,26],[44,24,36,28,30,34])
shape('ff537c','c81680',[50,60],[63,45,65,33,63,24],[82,37,59,50,50,60])
function star(x,y,r){let path=[];for(let i=0;i<32;i++){const t=i*Math.PI/16;path.push([x+r*Math.cos(t)**3,y+r*Math.sin(t)**3])}shape('fffed9','ffcd69',...path)}
star(73,20,8);star(23,30,4);star(81,35,2.8)
const b=Buffer.alloc(n*(3*n+1))
for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let k=0;k<3;k++){
 let c=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++)c+=buf[((4*y+j)*w+4*x+i)*3+k]
 b[y*(n*3+1)+1+x*3+k]=Math.round(c/16)
}
return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(n),int(n),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(b,{level:9})),chunk('IEND',Buffer.alloc(0))]).toString('base64')}
fs.writeFileSync('images.js','export default '+JSON.stringify(Object.fromEntries([32,180,192,512].map(n=>['/icon'+n+'.png',icon(n)]))))
