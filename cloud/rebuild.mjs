import images from './images.js'
const logo='data:image/png;base64,'+images['/icon512.png']
import {build} from 'esbuild'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=f=>fs.readFileSync(f,'utf8')
const js=(await build({entryPoints:['index.tsx'],bundle:true,minify:true,jsx:'automatic',write:false})).outputFiles[0].text.replace('/ledger.svg','data:image/svg+xml;base64,'+Buffer.from(read('ledger.svg')).toString('base64'))
const hash=createHash('sha256').update(js).digest('base64')
fs.writeFileSync('ledger.html',`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';connect-src 'self';manifest-src 'self';worker-src 'self';script-src 'sha256-${hash}';style-src 'unsafe-inline';img-src 'self' data:;form-action 'none';base-uri 'none'"><meta name="theme-color" content="#19103d"><link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials"><link rel="icon" type="image/png" href="/icon32.png?v=3"><link rel="apple-touch-icon" href="/icon180.png?v=3"><meta name="apple-mobile-web-app-capable" content="yes"><title>I ROCK · Daily Ledger</title><style>${read('globals.css')+read('theme.css')}</style></head><body><div id="root"><div class="launch"><div class="halo"><i class="brandGem"><img id="launchIcon" src="${logo}" alt=""></i></div><strong>I ROCK</strong><p>Opening your ledger…</p></div></div><script>${js}</script></body></html>`)
