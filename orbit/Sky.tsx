export default function Sky(){return <svg aria-hidden="true" className="sky" viewBox="0 0 800 240" preserveAspectRatio="none">
<defs>
<linearGradient id="air" x2=".2" y2="1"><stop stopColor="#c2b7ff"/><stop offset=".75" stopColor="#ffe1dc"/></linearGradient>
<linearGradient id="fade"><stop stopColor="#ebe8ff"/><stop offset="1" stopColor="#ebe8ff" stopOpacity="0"/></linearGradient>
<path id="pine" d="M0 0l-5 17h2l-5 14h3l-6 13h22L5 31h3L3 17h2Z"/>
</defs>
<path fill="url(#air)" d="M0 0H800V240H0Z"/>
<circle cx="592" cy="139" r="63" fill="#fff4d8"/>
<g fill="white" opacity=".67"><path d="M660 87q10-10 24-8a24 24 0 0143 0q19-1 24 8M253 120q14-10 29-8a21 21 0 0140-4q22-1 31 12M519 103q7-6 18-5q15-24 35 0l30 5"/></g>
<path fill="#c2aaec" d="M80 219L300 134 363 157 441 121 466 134 487 129 562 155 650 113 672 119 735 85 800 108V240H0"/>
<path fill="#a18be1" d="M100 240L320 155 387 178 468 142 497 150 537 137 620 174 709 136 744 141 800 110V240"/>
<path fill="#8268cc" d="M159 240L373 168 447 177 500 166 635 206 800 136V240"/>
<path fill="#6248ae" d="M350 240Q540 206 606 190T800 134V240"/>
<path fill="#493390" d="M490 240Q681 212 800 164V240"/>
{Array.from({length:87},(_,i)=>{let x=521+i*3.4,h=(.17+.88*((i*37)%27)/27)*((x-500)/240);return <use key={i} href="#pine" fill="#493390" transform={'translate('+x+' '+(245-0.28*(x-521)-40*h)+') scale('+h+')'}/>})}
<path fill="url(#fade)" d="M0 0H425V240H0Z"/>
<path d="M195 72C360 109 392 14 356 44S350 154 514 74" fill="none" stroke="#8064cf" strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round"/>
<g transform="translate(483 26) rotate(-10 55 42)"><path fill="#fff" d="M0 26L113 2 67 82 41 49Z"/><path fill="#8062ea" d="M0 26L113 2 36 44Z"/><path fill="#5031b0" d="M36 44L113 2 47 51 35 69Z"/><path fill="#b4a2fb" d="M35 69L47 51 56 60Z"/></g>
{[[309,40],[445,91],[655,41],[746,61],[417,23],[621,67]].map(([x,y],i)=><path key={x} fill="white" transform={'translate('+x+' '+y+') scale('+(i%2?.6:1)+')'} d="M0-9Q1 0 8 0Q0 1 0 9Q-1 0-8 0Q0-1 0-9"/>)}
</svg>}
