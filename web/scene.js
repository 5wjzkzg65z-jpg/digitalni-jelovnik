// Pozadine pozornice po izgledu (boje i pokret su u skins.css). Koriste ih jelovnik i naslovnica kataloga.
// Vraćaju HTML iza jela ili [iza, ispred]. Učitava se nakon art.js.
const swell=(k,h)=>`<svg class="swell s${k}" viewBox="0 0 1200 ${h}" preserveAspectRatio="none"><path d="M0 ${h/2}q50 -${h/2} 100 0${'t100 0'.repeat(11)}V${h}H0z"/></svg>`
const cypress='<svg class="cypress" viewBox="0 0 60 300" preserveAspectRatio="xMidYMax meet"><path d="M30 4C44 60 54 130 50 210c-2 40-10 62-18 68v18h-4v-18c-8-6-16-28-18-68C6 130 16 60 30 4z"/><path class="vein" d="M30 40v236M30 90c8 20 12 44 13 70M30 90c-8 20-12 44-13 70M30 150c7 18 10 38 11 60M30 150c-7 18-10 38-11 60"/></svg>'
const corner='<svg class="corner" viewBox="0 0 60 60"><path d="M0 58A58 58 0 0058 0M0 44A44 44 0 0044 0M0 30A30 30 0 0030 0M0 16A16 16 0 0016 0"/></svg>'
// Izgledi iz mape izgledi/ crtaju pozadinu samo CSS-om, pa svi dobiju iste prazne elemente: a1–a8 iza jela, b1–b4 ispred podloge.
const EMPTY=(word,name)=>[`<b class="rijec" style="--len:${Math.max(4,word.length)}">${esc(word)}</b>${[1,2,3,4,5,6,7,8].map(n=>`<i class="a${n}"></i>`).join('')}${ring(name)}`,[1,2,3,4].map(n=>`<i class="b${n}"></i>`).join('')]
// Ime lokala ispisano u krug oko jela.
const ring=name=>{const t=(name+' · ').toUpperCase(),k=Math.max(1,Math.round(44/t.length));return`<svg class="prsten" viewBox="0 0 200 200"><path id="krug" fill="none" d="M100 10a90 90 0 010 180 90 90 0 010-180"/><text><textPath href="#krug" textLength="560" lengthAdjust="spacing">${esc(t.repeat(k))}</textPath></text></svg>`}
const SCENES={
 classic:()=>'',
 // Valovi su ispred podloge pa tanjur izgleda kao da pluta.
 konoba:()=>[`<svg class="isles" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice"><path d="M0 160V96c70-26 130-40 210-34 60 5 90-30 160-34 90-5 130 44 220 50 70 5 110-22 180-20 90 3 150 46 240 40 70-5 120-34 190-30V160z"/><path d="M0 160v-30c90-20 160-6 250-22 110-20 190-58 300-44 100 13 150 54 260 56 140 3 240-50 390-32V160z"/></svg>`,`<div class="sea">${swell(1,60)}${swell(2,60)}${swell(3,60)}</div>`],
 beach:()=>`<i class="sun"></i><div class="sea">${swell(1,40)}${swell(2,40)}${swell(3,40)}</div><i class="sand"></i>${pic('b-palma','palm a')}${pic('b-palma','palm b')}`,
 grill:word=>`<b class="huge" style="--len:${Math.max(6,word.length)}">${esc(word)}</b><i class="glow"></i><i class="sparks"></i>`,
 cafe:()=>'<i class="awning"></i><i class="sugar"></i>',
 hotel:()=>`<div class="grove">${cypress.repeat(5)}</div><div class="frame">${corner.repeat(4)}</div>`
}
// Papirnata čipka ispod kolača, nacrtana jednom.
const doily=(()=>{
 const ring=(n,r,s,f)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return`<circle cx="${(100+Math.cos(a)*r).toFixed(1)}" cy="${(100+Math.sin(a)*r).toFixed(1)}" r="${s}" fill="${f}"/>`}).join('')
 return`<svg viewBox="0 0 200 200"><mask id="lace"><circle cx="100" cy="100" r="84" fill="#fff"/>${ring(28,84,10.5,'#fff')}${ring(28,86,4.2,'#000')}${ring(28,73,3,'#000')}${ring(56,66,1.3,'#000')}</mask><circle cx="100" cy="100" r="99" fill="currentColor" mask="url(#lace)"/><circle cx="100" cy="100" r="60" fill="none" stroke="#0001" stroke-width="1.500"/></svg>`
})()
// Točke za položaj u kategoriji i sastojci uz jelo. Vidi ih samo izgled koji ih uključi.
const noteHtml=(n,i,names)=>`<div class="tocke">${Array.from({length:n},(_,k)=>`<i${k===i?' class="on"':''}></i>`).join('')}</div><ul class="oznake">${names.map((x,k)=>`<li class="o${k+1}">${esc(x)}</li>`).join('')}</ul>`
// Međunarodne signalne zastavice, crtane na 6x6. Prva boja je podloga.
const FLAG={A:'wM0 0h3v6H0z|bM3 0h3L4.5 3 6 6H3z',B:'rM0 0h6L4.5 3 6 6H0z',C:'bM0 0h6v6H0z|wM0 1.2h6v3.6H0z|rM0 2.4h6v1.2H0z',D:'yM0 0h6v6H0z|bM0 1.5h6v3H0z',E:'bM0 0h6v3H0z|rM0 3h6v3H0z',F:'wM0 0h6v6H0z|rM3 0l3 3-3 3-3-3z',G:'yM0 0h6v6H0z|bM1 0h1v6H1zM3 0h1v6H3zM5 0h1v6H5z',H:'wM0 0h3v6H0z|rM3 0h3v6H3z',I:'yM0 0h6v6H0z|kM3 1.6a1.4 1.4 0 010 2.800 1.400 1.400 0 010-2.800',J:'bM0 0h6v6H0z|wM0 2h6v2H0z',K:'yM0 0h3v6H0z|bM3 0h3v6H3z',L:'yM0 0h6v6H0z|kM3 0h3v3H3zM0 3h3v3H0z',M:'bM0 0h6v6H0z|wM0 0h1l5 5v1H5L0 1zM5 0h1v1L1 6H0V5z',N:'wM0 0h6v6H0z|bM0 0h1.500v1.500H0zM3 0h1.500v1.500H3zM1.500 1.500H3V3H1.500zM4.500 1.500H6V3H4.500zM0 3h1.500v1.500H0zM3 3h1.500v1.500H3zM1.500 4.500H3V6H1.500zM4.500 4.500H6V6H4.500z',O:'yM0 0h6v6H0z|rM0 0h6v6z',P:'bM0 0h6v6H0z|wM1.700 1.700h2.600v2.600H1.700z',Q:'yM0 0h6v6H0z',R:'rM0 0h6v6H0z|yM2.300 0h1.400v2.300H6v1.400H3.700V6H2.300V3.700H0V2.300h2.300z',S:'wM0 0h6v6H0z|bM1.700 1.700h2.600v2.600H1.700z',T:'rM0 0h2v6H0z|wM2 0h2v6H2z|bM4 0h2v6H4z',U:'wM0 0h6v6H0z|rM0 0h3v3H0zM3 3h3v3H3z',V:'wM0 0h6v6H0z|rM0 0h1l5 5v1H5L0 1zM5 0h1v1L1 6H0V5z',W:'bM0 0h6v6H0z|wM1 1h4v4H1z|rM2 2h2v2H2z',X:'wM0 0h6v6H0z|bM2.300 0h1.400v2.300H6v1.400H3.700V6H2.300V3.700H0V2.300h2.300z',Y:'yM0 0h6v6H0z|rM1.200 0h1.200L0 2.400V1.200zM3.600 0h1.200L0 4.800V3.600zM6 0L0 6h1.200L6 1.200zM6 2.400L2.400 6h1.200L6 3.600zM6 4.800L4.800 6H6z',Z:'yM0 0h6L3 3z|bM6 0v6L3 3z|rM6 6H0l3-3z|kM0 6V0l3 3z'}
const FLAG_COLOR={b:'#1b4fa0',r:'#d3232f',y:'#ffcf21',w:'#fff',k:'#14171c'}
const flag=c=>`<svg viewBox="0 0 6 6" preserveAspectRatio="none">${FLAG[c].split('|').map(p=>`<path fill="${FLAG_COLOR[p[0]]}" d="${p.slice(1)}"/>`).join('')}</svg>`
// Dodaci koje izgled traži poljem plus u looks.js: (naziv, redni broj, ostala jela iste kategorije).
const PLUS={
 zastave:name=>{const l=[...plain(name).toUpperCase().replace(/[^A-Z ]/g,'').trim().split(' ')[0]].slice(0,8);return`<div class="zastave" style="--k:${l.length}">${l.map((c,k)=>`<span style="--j:${k}">${flag(c)}</span>`).join('')}</div>`},
 vijesti:(name,i,rest)=>`<div class="vijesti">${rest.slice(0,4).map(([n,t])=>`<div><b>${esc(n)}</b><p>${esc(t)}</p></div>`).join('')}</div>`,
 // Zviježđe je za svako jelo drugačije, ali uvijek isto za isto jelo.
 zvijezde:(name,i)=>{let s=i*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647,p=Array.from({length:11},(_,k)=>{const a=(k/11+r()*.05)*Math.PI*2,d=57+r()*15;return[(50+Math.cos(a)*d).toFixed(1),(50+Math.sin(a)*d).toFixed(1),(.5+r()*.9).toFixed(2)]}),cut=2+Math.floor(r()*6)
  return`<svg class="zvijezde" viewBox="0 0 100 100"><path pathLength="1" d="M${p.slice(0,cut+1).map(q=>q[0]+' '+q[1]).join('L')}"/><path pathLength="1" d="M${p.slice(cut+1).map(q=>q[0]+' '+q[1]).join('L')}"/>${p.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('')}</svg>`}
}
const boardHtml=s=>BOARDS[s]?pic(BOARDS[s],''):s==='cafe'?doily:''
