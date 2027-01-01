import {useEffect,useState} from 'react'
const collection=[
['First light','453095','f78374','ffe58c','sun','The first sun of the year rises over quiet hills.','Papa, a fresh start can be as small as a cup of tea.'],
['Uttarayan','2159ae','42bfc9','ffba51','kite','Kites dance over the terraces of Gujarat.','A little wind and a steady hand can lift a whole sky.'],
['Colours of India','075760','159172','ffae51','wheel','A wheel of indigo turns between saffron and green.','Every honest day of work is part of a bigger story.'],
['Shivratri moon','37308e','6672cc','bdf8ff','moon','A silver crescent rests above the mountains.','There is strength in taking a quiet moment for yourself.'],
['Holi in bloom','9e215c','ff796f','ffda38','powder','Bursts of gulal turn the sky into a playground.','May the brightest colour today be your smile.'],
['Rakhi threads','972862','ef6b88','ffdf87','thread','Gold and coral threads weave a little circle of love.','Distance is no match for the people who hold us close.'],
['Janmashtami','075d67','32ac92','e6cf54','feather','A peacock feather sways in the evening breeze.','May a little mischief make you laugh today.'],
['Ganesh Chaturthi','983b24','ed8440','ffe485','lotus','Marigold petals open with the morning sun.','Let the next small step be a happy beginning.'],
['Onam garden','236245','72ae52','ffdb53','petals','A pookalam grows one ring of flowers at a time.','The best part of a feast is the people around it.'],
['Navratri nights','832077','e25182','ffd54e','dance','Dandiya sticks meet and part in a circle of colour.','One beat at a time, the whole courtyard comes alive.'],
['Dussehra sky','78312a','e36032','ffce72','sun','Golden rays cross the hills for Vijayadashami.','Give yourself credit for the quiet victories too.'],
['Diwali glow','432579','a84783','ffcd55','lamp','A diya lights the first step home.','Thank you for being that light for me, Papa.'],
['Christmas wishes','13605a','3b9986','ffdaae','star','A bright star shines over a ribbon of green hills.','The warmest gifts are the hours we share.'],
['Salt desert','324992','7b96ce','ffebc7','moon','Moonlight spills across the white Rann of Kutch.','A quiet evening is a little holiday of its own.'],
['Monsoon window','125682','49aabc','acfff0','rain','Raindrops draw silver lines over the fields.','Imagine the smell of wet earth and a hot cup of chai.'],
['Sunflower trail','735425','dda148','fff678','petals','A field of gold turns to follow the sun.','Find one thing that makes your face light up today.'],
['Ocean crossing','0c5279','1099af','e8feab','sail','A white sail glides over the Arabian Sea.','Even on a calm day, a boat can move forward.'],
['Lotus pond','87305b','e4739e','fce5ab','lotus','Rose petals unfold on still water.','Good things open in their own time.'],
['Night train','282b69','5c62bc','ffe6ab','star','A trail of stars travels over midnight hills.','There is always a light on for you at home.'],
['Bandhani','90224c','ef6c57','ffd996','thread','Tiny knots make a pattern inspired by Gujarati cloth.','Your little acts of care make our family whole.'],
['Gir morning','346033','9cb549','ffdb7e','sun','Warm sunlight filters over the forests of Gir.','Even the lion takes a long afternoon nap.'],
['Paper skies','5633a7','9879db','ffbf9d','kite','Paper diamonds drift above lavender rooftops.','Look up for a second. The sky is yours too.'],
['Copper orbit','833936','ce755e','ffdc94','wheel','Copper rings turn like planets around a little sun.','The world can spin while you take a breather.'],
['Sea glass','14645e','43af91','f6ed9d','feather','Turquoise ripples fan out like a feather.','May today feel lighter than yesterday.'],
['Firefly lane','354487','7788ce','f9ff91','powder','Little sparks gather above the fields after sunset.','One tiny light can change the whole view.'],
['Evening chai','794535','c77961','ffe1ac','lamp','A warm flame glows as dusk settles in.','Let the accounts rest while the tea is hot.']
]
const festivals={'01-01':0,'01-14':1,'01-26':2,'08-15':2,'12-25':12,'2027-03-06':3,'2027-03-22':4,'2027-08-17':5,'2027-08-25':6,'2027-09-04':7,'2027-09-12':8,'2027-09-30':9,'2027-10-09':10,'2027-10-29':11}
const iso=d=>new Date(d).toISOString().slice(0,10)
export function season(day){
 const w=Math.floor((Date.parse(day)-Date.UTC(2027,0,1))/604800000)
 let pick=13+((w*5+Math.floor(w/13)*7)%13+13)%13
 for(let i=0;i<7;i++){let d=iso(Date.UTC(2027,0,1)+w*604800000+i*86400000);if(festivals[d]!==undefined||festivals[d.slice(5)]!==undefined){pick=festivals[d]??festivals[d.slice(5)];break}}
 return collection[pick]
}
export function Sky({theme,id}){
 const [name,a,b,c,kind]=theme, gradient='url(#'+id+')',orbit=Array.from({length:12},(_,i)=>i)
 return <svg viewBox="0 0 600 350" className="sky" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id={id} x2=".18" y2="1"><stop stopColor={'#'+a}/><stop offset=".72" stopColor={'#'+b}/><stop offset="1" stopColor={'#'+c}/></linearGradient></defs>
 <rect width="600" height="350" fill={gradient}/>
 {Array.from({length:55},(_,i)=><path key={i} className="shine" style={{animationDelay:-i*.37+'s'}} transform={'translate('+(i*143%599)+' '+(i*83%270)+') scale('+(i%5+1)/7+')'} fill="white" d="M-7 0Q0 0 0-10Q0 0 7 0Q0 0 0 10Q0 0-7 0"/>)}
 <g transform="translate(406 162)" fill={'#'+c}>
 {[117,95,71].map(r=><circle key={r} r={r} opacity=".12"/>)}
 <g className={'motif '+kind}>
 {kind==='lamp'?<><path d="M-87 0Q0 126 87 0Q0 24-87 0"/><ellipse cy="1" rx="84" ry="12" fill="#ffab36"/><path d="M0 3Q-38-10 6-87Q1-55 19-34Q34-7 0 3" fill="#fffad1"/><path d="M0 2Q-16-6 2-38Q19-7 0 2" fill="#ff832b"/></>:kind==='kite'?<><path d="M0 57Q-9 98-86 74T-222 129" fill="none" stroke="white" strokeWidth="2"/><path d="M0-94L-72-14 0 63 72-14Z"/><path d="M0-94L72-14 0 63Z" fill="#ff6156"/><path d="M-72-14Q0-57 72-14M0-94V63" fill="none" stroke="#fff" strokeWidth="2"/><path d="M0 51l-18 28 35-6Z" fill="#ff478a"/></>:kind==='moon'?<path d="M27-77A80 80 0 1 0 79 33A69 69 0 0 1 27-77"/>:kind==='sail'?<path d="M-95 40H95L54 70H-50ZM-10-106L-13 31H-92ZM2-91Q78-30 78 30H2Z"/>:kind==='star'?<path d="M0-113L22-27 98-55 36 9 90 76 15 37 0 107-16 34-91 72-34 4-99-52-22-26Z"/>:kind==='feather'?<><path d="M-53 101Q-24 20 12 0" stroke="#ffdc78" fill="none" strokeWidth="5"/>{[70,53,39,25].map((r,i)=><ellipse key={r} rx={r*.79} ry={r} cy={-20+i*6} transform="rotate(25)" fill={['#72d39e','#f9dc56','#17c8e5','#263293'][i]}/>)}</>:kind==='lotus'?[-65,-34,0,34,65].map(i=><path key={i} transform={'translate(0 52) rotate('+i+')'} d="M0 0Q-58-56 0-128Q58-56 0 0" stroke="#fff" strokeWidth="2" fill={i===0?'#fff9d9':'#'+c} opacity=".88"/>):kind==='rain'?orbit.map(i=><path key={i} className="drop" style={{animationDelay:-i*.21+'s'}} transform={'translate('+(i*35%186-85)+' '+(i*67%138-94)+')'} d="M0-25Q-22 7 0 8Q18 7 0-25"/>):<>
 {orbit.map(i=><g key={i} transform={'rotate('+i*30+')'}>{kind==='powder'?<><circle cy="-70" r={7+i%5*3} fill={['#fead33','#ffedc0','#67ecd6','#ec63ab'][i%4]}/><circle cx="16" cy="-100" r="5"/></>:kind==='dance'?<path d="M-23-25L18-99" stroke={i%2?'white':'#ffbf49'} strokeWidth="10" strokeLinecap="round" strokeDasharray="35 7 22 7 6"/>:kind==='thread'?<ellipse rx="33" ry="82" stroke={i%2?'white':'#'+c} fill="none" strokeWidth="2"/>:kind==='petals'?<ellipse cy="-55" rx="17" ry="39" fill={i%2?'#fff6c5':'#'+c}/>:<path d="M0-20V-90" stroke={'#'+c} strokeWidth={kind==='wheel'?4:10} strokeLinecap="round"/>}</g>)}
 <circle r={kind==='sun'?59:29} fill="#fff4b1"/>{kind==='wheel'&&<circle r="90" fill="none" stroke="white" strokeWidth="5"/>}</>}
 </g></g>
 {[0,1,2].map(i=><path key={i} transform={'translate(0 '+i*31+')'} fill={'#'+a} opacity={.34+i*.26} d={i===1?'M0 251 Q140 182 282 251T600 212V360H0Z':'M0 218 Q107 290 308 227 T600 251V360H0Z'}/>)}
 <g stroke="#fff7ce" fill="none" strokeLinecap="round" strokeWidth="3">{[0,1,2].map(i=><path className="bird" key={i} transform={'translate('+(106+48*i)+' '+(180-i%2*27)+')'} d="M0 0q13-4 20 9Q24-3 41-4"/>)}</g></svg>
}
export function SeasonPanel({theme}){
 return <section className="seasonEnd"><Sky theme={theme} id="ending"/><div><h2>{theme[0]}</h2><p>{theme[5]}<br/>{theme[6]}</p><strong>❤️ from JAYDIP</strong></div></section>
}
