// Naslovnica kataloga. Adresa #hotel, #grill… otvori stranicu već u izgledu tog lokala, pa se kupcu može poslati baš njegova.
// #konoba/kamen usto odabere i jedan od dvadeset izgleda (looks.js).
const $=s=>document.querySelector(s),root=document.documentElement,stage=$('#stage')
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:900px) and (min-aspect-ratio:1/1)')
const LOKALI={
 konoba:{mapa:'konoba',kod:[36.94,46.32,27.88],tema:'day',ime:'Konoba Zlatna Sipa',za:'konobu',kartica:'na stolu',broja:'stola',mjesta:'Broj stolova.',lete:['limunk','persin','skamp','dagnja','zmaslina','sol'],
  opis:'Riba pluta na moru, a peka se otkrije tek kad gost dođe do nje.',
  vidi:'Lista prstom, a tanjuri doplove jedan za drugim. Poklopac s peke digne se pred njim.',
  slozi:'Makne što ne jede i doda prilog. Alergeni su uz svako jelo.'},
 beach:{mapa:'beach-bar',kod:[36.09,45.77,27.12],tema:'night',ime:'Slana Limeta',za:'beach bar',kartica:'uz ležaljku',broja:'ležaljke',mjesta:'Broj stolova i ležaljki.',lete:['hibiskus','ananas','suncobran','menta','marakuja','kokos'],
  opis:'Sunce tone dok gost lista koktele. Naruči s ležaljke i ne hoda do šanka.',
  vidi:'Lista koktele prstom. Ako se ne može odlučiti, protrese mobitel i piće se odabere samo.',
  slozi:'Odabere količinu i makne što ne želi. Alergeni su uz svaki zalogaj.'},
 grill:{mapa:'grill',kod:[35.82,46.56,27.99],tema:'night',ime:'Kost i Žar',za:'grill',kartica:'na stolu',broja:'stola',mjesta:'Broj stolova.',lete:['zar','papar','glavica','ruzmarin','luk','zmaslac'],
  opis:'Žar gori iza odreska. Gost odabere pečenje, a kuhar ga ne može previdjeti.',
  vidi:'Odresci stoje na žaru, a burger se složi pred gostom, sloj po sloj.',
  slozi:'Bez odabranog pečenja narudžba ne ide dalje. Priloge doda jednim dodirom.'},
 cafe:{mapa:'slasticarnica',kod:[36.59,47.59,28.73],tema:'day',ime:'Vanilin Šećer',za:'slastičarnicu',kartica:'na stolu',broja:'stola',mjesta:'Broj stolova.',lete:['makaron','malina','pistacija','cokolada','jagoda','ljesnjak'],
  opis:'Gost sam složi sladoled: okus po okus, u kornet ili u čašicu.',
  vidi:'Kolači stoje na čipki ispod tende. Lista ih prstom kao vitrinu.',
  slozi:'Odabere do tri okusa i kuglice padnu na svoje mjesto. Cijena se odmah zbroji.'},
 hotel:{mapa:'hotel',kod:[35.42,46.99,29.2],tema:'night',ime:'Hotel Srebrni Čempres',za:'hotel',kartica:'u sobi',broja:'sobe',mjesta:'Broj soba.',lete:['viola','borovnica','timijan','tartuf','jagoda','vlasac'],
  opis:'Doručak, room service, masaža i prijevoz. Gost sve naruči iz sobe, bez zvanja recepcije.',
  vidi:'Srebrno zvono se digne i pokaže doručak, na jeziku gosta.',
  slozi:'Uz doručak naruči i masažu, prijevoz ili pranje rublja.'},
 classic:{mapa:'pizzerija',kod:[34.84,47.06,29.16],tema:'night',ime:'Forno Rosso',za:'pizzeriju',kartica:'na stolu',broja:'stola',mjesta:'Broj stolova.',lete:['g0','g1','g2','g3','g4','g5'],
  opis:'Pizza se okreće na dasci i rastavi na slojeve, pa gost vidi što je u njoj.',
  vidi:'Lista pizze prstom. Dodirom na slojeve vidi tijesto, umak, sir i dodatke.',
  slozi:'Makne sastojak ili doda još sira. Cijena se odmah zbroji.'}
}
const SPOTS=[[-22,3,24,30,0],[96,10,22,24,0],[88,74,29,40,0],[-26,68,20,18,1],[-12,38,13,10,1.8],[104,46,13,12,1.6]]
let sada='',izgled='',odabran=false

function kod(tekst){
 const q=new QRLib(0,0);q.addData(tekst);q.make()
 const n=q.getModuleCount();let d=''
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`
 return`<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#111" d="${d}"/></svg>`
}
const adresa=l=>new URL(l.mapa+'/',location.href).href
const ogled=x=>LOKALI[sada].mapa+'/index.html?izgled='+kratko(x)+'&tema='+temaZa(x)
// Na fotografiji kartice mjesto za kod je prazno. Pravi kod se crta preko njega, pa se može skenirati i sa zaslona.
function koraci(k){
 const l=LOKALI[k],[x,y,w]=l.kod||[]
 $('#koraci').innerHTML=[
  ['Skenira kod',`Kartica stoji ${l.kartica}. Jelovnik se otvori u pregledniku, bez aplikacije.`,'Kartica s kodom u izgledu jelovnika'],
  ['Vidi jelo',l.vidi,'Jelo na zaslonu mobitela'],
  ['Složi po svom',l.slozi,'Prilagodba jela na mobitelu'],
  ['Osoblje dobije narudžbu',`Zazvoni na mobitelu ili tabletu, s brojem ${l.broja} i napomenama. Gost vidi dokle je narudžba stigla.`,'Narudžba na mobitelu osoblja']
 ].map(([n,t,alt],i)=>`<li><div class="foto"><img src="web/slike/${l.mapa}-${i+1}.webp" width="390" height="700" loading="lazy" alt="${alt}">${!i&&w?`<i style="left:${x}%;top:${y}%;width:${w}%">${kod(adresa(l))}</i>`:''}</div><h3>${n}</h3><p>${t}</p></li>`).join('')
 $('.osoblje source').srcset=`web/slike/${l.mapa}-6.webp`;$('.osoblje img').src=`web/slike/${l.mapa}-5.webp`
}
// Na računalu radi pravi jelovnik u okviru mobitela, a na mobitelu se vidi glavno jelo i gumb.
function jelovnik(k){
 const l=LOKALI[k],s=STYLES[k],put=ogled(izgled)
 if(wide.matches){
  const f=$('.ekran iframe')
  if(f?.dataset.k!==k){$('.ekran').innerHTML='';const n=document.createElement('iframe');n.title='Ogledni jelovnik, '+l.ime;n.dataset.k=k;n.src=put;n.onload=obuci;$('.ekran').append(n)}
 }else{
  const a=$('#jelo'),jelo={art:s.art,name:s.label,photo:''}
  a.href=put;a.className='dish '+(flat(jelo)?'flat':'tall');a.innerHTML=art(jelo)
  $('#lid').innerHTML=k==='hotel'?pic(LIDS.hotel.art,''):''
  if(k==='hotel'&&!calm){stage.classList.add('covered');setTimeout(()=>stage.classList.remove('covered'),1100)}
 }
}
function nacrtaj(k){
 const l=LOKALI[k],s=STYLES[k]
 root.dataset.style=k;root.classList.toggle('day',l.tema==='day')
 root.style.setProperty('--red',s.color);root.style.setProperty('--h',{classic:20,cafe:345}[k]??20)
 stage.className=(k==='classic'?'c-pizza':'')+(BOARDS[k]||k==='classic'?' flat':'')
 const [iza,ispred='']=[].concat(SCENES[k](''))
 $('#scene').innerHTML=iza;$('#front').innerHTML=ispred
 const b=$('.board');b.className='board'+(k==='classic'?' food':'');b.innerHTML=boardHtml(k)
 $('#floats').innerHTML=wide.matches?SPOTS.map(([x,y,w,d,m],j)=>`<div class="f" style="--x:${x}%;--y:${y}%;--w:${w}%;--d:${d};--b:${m}px;--t:${2.6+j*.45}s;--r:${j*47}deg"><div>${piece(l.lete[j])}</div></div>`).join(''):''
 document.querySelectorAll('#izgledi a').forEach(a=>a.dataset.k===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
 $('#mjesta').textContent=l.mjesta
 const javno=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[)/.test(location.hostname)
 $('#kod').hidden=!javno;if(javno)$('#kod i').innerHTML=kod(adresa(l))
 $('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim()
 koraci(k);jelovnik(k)
 $('#hDeset').textContent='Dvadeset izgleda za '+VRSTE[k]
 $('#deset').innerHTML=looksFor(k).map(x=>`<li><a href="${ogled(x)}" data-x="${x}"><img src="web/izgledi/${x}.webp" width="360" height="702" loading="lazy" alt=""><strong>${esc(LOOKS[x].ime)}</strong><span>${esc(LOOKS[x].opis)}</span></a></li>`).join('')
 $('#deset').scrollLeft=0;natpisi()
}
// Ime izgleda na pločici ispod mobitela, u galeriji, u poveznicama i u poruci kupca.
function natpisi(){
 $('#mijenjaj p').innerHTML=`<strong>${esc(LOOKS[izgled].ime)}</strong> ${redni(izgled)}`
 $('#opis').textContent=odabran?LOOKS[izgled].opis:LOKALI[sada].opis;$('#otvori').href=ogled(izgled)
 document.querySelectorAll('#deset a').forEach(a=>a.dataset.x===izgled?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
 kontakt()
}
// Mobitel na naslovnici dobije poruku pa se jelovnik presvuče bez ponovnog učitavanja (ogled.js).
const obuci=()=>$('.ekran iframe')?.contentWindow.postMessage({izgled,tema:temaZa(izgled)},'*')
function biraj(x){
 if(x===izgled&&odabran)return
 izgled=x;odabran=true;natpisi();obuci()
 history.replaceState(null,'','#'+LOKALI[sada].mapa+'/'+kratko(x))
}
function kontakt(){
 const K=typeof KONTAKT==='object'?KONTAKT:{},tel=String(K.telefon||'').replace(/[^\d+]/g,''),href=javise(sada,odabran&&izgled)
 document.querySelectorAll('[data-kontakt]').forEach(a=>{a.hidden=!href;if(href)a.href=href})
 $('#brojevi').innerHTML=[K.naziv&&esc(K.naziv),tel&&`<a href="tel:${esc(tel)}">${esc(K.telefon)}</a>`,K.email&&`<a href="mailto:${esc(K.email)}">${esc(K.email)}</a>`].filter(Boolean).join('<br>')
}
function pokazi(k,x=''){
 if(k===sada)return x&&biraj(x)
 const prvi=!sada;sada=k;izgled=x||k;odabran=!!x
 if(prvi||calm||!document.startViewTransition)return nacrtaj(k)
 // brzi dodiri: novi prijelaz prekine stari, a to nije greška
 document.startViewTransition(()=>nacrtaj(k)).ready.catch(()=>{})
}
const izAdrese=()=>{const [m,ime]=location.hash.slice(1).split('/'),k=Object.keys(LOKALI).find(k=>LOKALI[k].mapa===m)||'konoba',x=ime&&lookKey(k,ime);return[k,LOOKS[x]?.za===k?x:'']}
$('#izgledi').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();history.replaceState(null,'',a.getAttribute('href'));pokazi(a.dataset.k)})
addEventListener('hashchange',()=>pokazi(...izAdrese()))
$('#mijenjaj').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=looksFor(sada);biraj(s[(s.indexOf(izgled)+Number(b.dataset.i)+s.length)%s.length])})
for(const b of document.querySelectorAll('#mijenjaj button'))b.innerHTML=strelica(+b.dataset.i)
const doGalerije=()=>$('.izlog').scrollIntoView({behavior:calm?'auto':'smooth'})
$('.svih').addEventListener('click',e=>{e.preventDefault();doGalerije()})
// Na računalu se odabrani izgled pokaže na mobitelu gore, a na mobitelu se otvori cijeli ogled.
$('#deset').addEventListener('click',e=>{const a=e.target.closest('a');if(!a||!wide.matches||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();biraj(a.dataset.x);stage.scrollIntoView({behavior:calm?'auto':'smooth'})})
const mjere=()=>{
 const vrh=$('#izgledi').offsetTop+$('#izgledi').offsetHeight,slobodno=$('.poziv').offsetTop-vrh
 root.style.setProperty('--sredina',vrh+slobodno/2+'px')
 root.style.setProperty('--jelo',Math.max(150,Math.min(innerWidth*.68,slobodno/1.3))+'px')
 root.style.setProperty('--z',$('.ekran').clientWidth/390)
}
const paznja=new ResizeObserver(mjere);for(const q of ['#izgledi','.uvod','.poziv','.ekran'])paznja.observe($(q))
wide.addEventListener('change',()=>nacrtaj(sada))
pokazi(...izAdrese())
