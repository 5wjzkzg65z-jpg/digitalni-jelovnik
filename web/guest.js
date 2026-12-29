const $=s=>document.querySelector(s)
const root=document.documentElement,stage=$('#stage'),sheet=$('#sheet')
const toastEl=$('#toast')
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const ME='jelovnik-gost-'+Api.slug
let S={restaurant:{name:'',langs:['hr'],extras:{},color:'#e63a26',theme:'auto'},table:null,items:[],orders:[],calls:[]}
const own=navigator.language.slice(0,2)
let me={lang:LANGS.includes(own)?own:'en',theme:'',fav:[],cart:[],key:''}
try{Object.assign(me,JSON.parse(localStorage.getItem(ME))||{})}catch{}
const keep=()=>{try{localStorage.setItem(ME,JSON.stringify(me))}catch{}}

const li=()=>LANGS.indexOf(me.lang)
const T=k=>(SEATS[R().seat]?.[k]||UI[k])[li()]
const R=()=>S.restaurant
const tx=o=>typeof o==='string'?o:o?.[me.lang]||o?.hr||''
const ingName=k=>ING[k]?ING[k][li()]:k
const find=id=>S.items.find(i=>i.id===id)

let cat='pizza',idx=0,turn=0,split=false,view=null,q='',filters=new Set(),chat=[],draft=null
const catItems=c=>S.items.filter(i=>i.cat===c)
const current=()=>catItems(cat)[idx]
const catList=()=>catOrder(R().cats).filter(c=>catItems(c).length)
// Vrsta lokala određuje ponašanje (poklopci, ukrasi, „Iznenadi me”), a izgled samo crta. Osnovni izgled ima ime vrste.
const kind=()=>STYLES[R().style]?R().style:'classic'
const skin=()=>LOOKS[R().look]?R().look:kind()
const custom=k=>LOOKS[k].za!==k

// ---------- pozornica ----------
function renderStage(){
 const list=catItems(cat);idx=Math.min(idx,Math.max(0,list.length-1))
 split=false
 stage.className='c-'+cat
 $('#dishes').innerHTML=list.map((i,n)=>`<div class="dish ${flat(i)?'flat':'tall'}${canOrder(i)?'':' off'}" data-n="${n}" style="--k:${n};--dh:${i.hue??20}">${cat==='burger'?stacked(i):art(i)}</div>`).join('')
 scene();measure();place(0)
}
function place(dir){
 const list=catItems(cat),n=list.length,it=current();if(!it){$('#copy').innerHTML=$('#floats').innerHTML=$('#note').innerHTML='';return}
 stage.querySelectorAll('.dish').forEach((el,k)=>{
  let p=k-idx;if(n>2){if(p>n/2)p-=n;if(p<-n/2)p+=n}
  el.dataset.p=Math.max(-2,Math.min(2,p));el.classList.remove('zoom','open')
  el.classList.toggle('stack',cat==='burger'&&k===idx)
 })
 split=false;stage.classList.remove('split')
 $('.board').style.rotate=turn*-72+'deg'
 for(const [k,v] of [['--i',idx],['--n',n],['--turn',turn]])stage.style.setProperty(k,v)
 root.style.setProperty('--h',it.hue??20)
 stage.style.setProperty('--at',n>1?(idx/(n-1)).toFixed(2):0) // sunce na plaži tone kako gost lista
 stage.classList.toggle('flat',flat(it))
 stage.classList.toggle('hot',HOT.includes(cat)||WARM.includes(it.id))
 floats(it,dir);layers(it);copy(it,dir);notes(it,list);cover(it);change()
}
// Izgledi klasom .mijena pokrenu svoj prijelaz (škure, udarac pečata…) kod svakog novog jela.
function change(){stage.classList.remove('mijena');stage.offsetWidth;stage.classList.add('mijena')}
function notes(it,list){
 const l=LOOKS[skin()];if(!custom(skin())){$('#note').innerHTML='';return}
 const rest=[...list.slice(idx+1),...list.slice(0,idx)].map(i=>[tx(i.name),tx(i.desc)])
 $('#note').innerHTML=`<b class="rbr">${idx+1}<i>/${list.length}</i></b><b class="cijena">${priceHtml(it)}</b>${noteHtml(list.length,idx,it.ing.slice(0,4).map(ingName))}${l.plus?PLUS[l.plus](tx(it.name),idx,rest):''}`
}
const HOT=['pizza','burger','steak','grill','peka','pasta','main'],WARM=['omelette','espresso','kapucino','topla','caj','fondant','orada','skampi','dagnje','lignje']

// ---------- poklopac: peka u konobi, srebrno zvono u hotelu ----------
const lidOf=i=>{const l=LIDS[kind()];return l&&l.cats.includes(i.cat)&&flat(i)?l:null}
let lidTimer
function cover(it){
 const l=lidOf(it);clearTimeout(lidTimer)
 $('#lid').innerHTML=l?pic(l.art,''):''
 if(!l)return stage.classList.remove('covered')
 if(calm)return lid(false)
 // Jelo se otkrije samo od sebe; gost poslije može poklopac spuštati i dizati.
 lid(true);lidTimer=setTimeout(()=>lid(false),900)
}
function lid(on){stage.classList.toggle('covered',on);const b=$('#lidBtn');if(b)b.textContent=T(on?'lift':'cover')}

// ---------- „Iznenadi me”: brzo listanje koje stane na slučajnom piću ----------
const canShake=()=>kind()==='beach'&&['cocktail','smoothie'].includes(cat)
let spinning=false,shook=0
async function surprise(){
 const list=catItems(cat),n=list.length,free=list.map((i,k)=>k).filter(k=>k!==idx&&canOrder(list[k]))
 if(spinning||!free.length)return
 let left=(free[Math.floor(Math.random()*free.length)]-idx+n)%n
 if(calm)return step(left)
 spinning=true
 while(left<7)left+=n
 for(;left;left--){step(1);await new Promise(ok=>setTimeout(ok,70+Math.max(0,7-left)*45))}
 stage.classList.add('ta');navigator.vibrate?.(30);setTimeout(()=>stage.classList.remove('ta'),900)
 spinning=false
}
addEventListener('devicemotion',e=>{const a=e.accelerationIncludingGravity;if(!a||sheet.open||!canShake()||Math.hypot(a.x,a.y,a.z)<24||Date.now()-shook<2500)return;shook=Date.now();surprise()})

// ---------- pozadina po izgledu (scene.js) ----------
function scene(){
 const s=skin(),b=$('.board'),word=CATS[cat][li()]
 const [back,front='']=[].concat(custom(s)?EMPTY(word,R().name):SCENES[s](word))
 $('#scene').innerHTML=back;$('#front').innerHTML=front
 b.className='board'+(s==='classic'?' food':'')
 b.innerHTML=custom(s)?'':boardHtml(s)
}
const SPOTS=[[-14,2,24,34,0],[88,-4,20,26,0],[92,66,27,44,0],[-16,72,17,16,1.2],[40,-15,13,10,2],[74,96,14,12,1.6]]
function floats(it,dir){
 const decor=STYLES[kind()].decor
 let keys=[...new Set(it.ing.map(k=>SPRITES[k]).filter(Boolean))]
 if(cat==='wine')keys=['zmaslina','g5']
 else if(cat==='drink'&&!keys.length)keys=['bubble']
 else if(keys.length<3&&!['drink','coffee'].includes(cat))keys.push(...decor.filter(k=>!keys.includes(k)))
 const box=$('#floats')
 if(!keys.length){box.innerHTML='';return}
 box.innerHTML=SPOTS.map(([x,y,w,d,b],j)=>`<div class="f" style="--x:${x}%;--y:${y}%;--w:${w}%;--d:${d};--b:${b}px;--t:${2.6+j*.45}s;--r:${j*47}deg">${wrap(piece(keys[j%keys.length]))}</div>`).join('')
 if(dir&&!calm)[...box.children].forEach((f,j)=>f.animate([{opacity:0,translate:dir*110+'px 40px',scale:.4},{opacity:1,translate:'0 0',scale:1}],{duration:620,delay:90+j*60,easing:'cubic-bezier(.15,.8,.25,1)',fill:'backwards'}))
}
const wrap=h=>`<div>${h}</div>`
const TOP=[[37,14],[62,28],[56,62],[22,56],[36,38],[12,32]]
function layers(it){
 const box=$('#layers');box.innerHTML=''
 if(cat==='pizza'){
  const has=k=>it.ing.includes(k)
  const L=[[T('dough'),'dough','']]
  if(has('tomato'))L.push([ingName('tomato'),'sauce',''])
  if(has('mozz'))L.push([ingName('mozz'),'cheese',''])
  it.ing.filter(k=>!['tomato','mozz'].includes(k)).slice(0,5).forEach((k,j)=>{
   const p=piece(SPRITES[k]||'');if(p)L.push([ingName(k),'',TOP.map(([x,y],m)=>`<div class="t" style="left:${x}%;top:${y}%;rotate:${m*67+j*30}deg">${p}</div>`).join('')])
  })
  const gap=Math.min(96,box.clientWidth*.92/L.length)
  box.style.cssText=`--gap:${gap}px;--mid:${(L.length-1)/2}`
  box.innerHTML=L.map(([,c,h],i)=>`<div class="disc ${c}" style="--i:${i}">${h}</div>`).join('')+L.map(([n],i)=>`<span class="tag" style="--i:${i};--side:${i%2?-1:1}">${esc(n)}</span>`).join('')
 }else if(canSplit(it)){
  // visina oznake u postocima, izmjerena na fotografiji img/layers.webp
  const spots=[['bun',17],['lettuce',34],['onion',44],['tomato',52],['cheddar',60],['beef',69],['bun',90]]
  box.innerHTML=`<img class="exploded" src="${WEB}img/layers.webp" alt="">`+spots.map(([k,y],n)=>`<span class="tag at" style="--i:${n};--y:${y}%;--side:${n%2?-1:1}">${esc(ingName(k))}</span>`).join('')
 }
}
const canSplit=i=>i.cat==='pizza'&&i.ing.length>0||i.art==='classic'&&!i.photo
const heat=n=>n?`<span class="heat" role="img" aria-label="${T('spicy')} ${n}/3">${'●'.repeat(n)}<span style="opacity:.3">${'●'.repeat(3-n)}</span></span>`:''
const status=i=>i.sold?T('sold'):i.from&&!inHours(i)?`${T('avail')} ${i.from}–${i.to}`:''
// Cijena s obaveznim izborom počinje s „od”, npr. sladoled od jedne kuglice.
const priceHtml=i=>{const p=priceOf(i),f=fromPrice(i,R().extras);return(f>p?`<small class="od">${T('from')}</small> `:'')+money(f)+(p<i.price?`<s>${money(i.price+f-p)}</s>`:'')}
const copyHtml=it=>{
 const st=status(it),deal=priceOf(it)<it.price,name=tx(it.name)
 return`${st||deal||it.spicy?'<div class="znakovi">':''}${st?`<span class="badge">${esc(st)}</span>`:''}${deal?`<span class="badge deal">${T('deal')}</span>`:''}${it.spicy?`<span class="badge">${T('spicy')} ${it.spicy}/3</span>`:''}${st||deal||it.spicy?'</div>':''}
 <h2>${esc(name)}</h2><p>${esc(tx(it.desc))}</p>
 <div class="acts"><button class="round" data-a="step" data-n="-1" aria-label="${T('prev')}">←</button><button class="main" data-a="quick" data-id="${esc(it.id)}" ${canOrder(it)?'':'disabled'}>${T('add')} · <span>${priceHtml(it)}</span></button><button class="round" data-a="step" data-n="1" aria-label="${T('next')}">→</button></div>
 <div class="mini"><button data-a="dish" data-id="${esc(it.id)}">${T('details')}</button>${canSplit(it)?`<button data-a="split" id="splitBtn">${T('layers')}</button>`:''}${lidOf(it)?`<button data-a="lid" id="lidBtn">${T('cover')}</button>`:''}${canShake()?`<button data-a="surprise">${T('surprise')}</button>`:''}</div>`
}
// Dužina najduže riječi, da izgled s velikim slovima ne prelomi naziv.
const longest=(el,it)=>el.style.setProperty('--rijec',Math.max(5,...tx(it.name).split(/\s+/).map(w=>w.length)))
// Najviši opis u kategoriji određuje koliko mjesta ostaje jelu, pa se ništa ne preklapa ni u jednom jeziku (rasporedi.css).
function measure(){
 const list=catItems(cat);if(!list.length)return
 const box=$('#copy').cloneNode(),max={ch:0,gh:0,nh:0,ph:0};box.className='mjera';box.removeAttribute('style');stage.append(box)
 for(const it of list){
  longest(box,it);box.innerHTML=copyHtml(it);fit(box.querySelector('h2'))
  const p=box.querySelector('p'),now={ch:box.offsetHeight,gh:p.getBoundingClientRect().bottom-box.getBoundingClientRect().top,nh:box.querySelector('h2').offsetHeight,ph:p.offsetHeight}
  for(const k in max)max[k]=Math.max(max[k],Math.ceil(now[k]))
 }
 box.remove();for(const k in max)stage.style.setProperty('--'+k,max[k]+'px')
}
let width=innerWidth
const refit=()=>{measure();fitName();const h=$('#copy h2');if(h)fit(h)}
addEventListener('resize',()=>{if(innerWidth!==width){width=innerWidth;refit()}})
document.fonts?.addEventListener('loadingdone',refit)
// Naslov se smanjuje dok najduža riječ ne stane u širinu, a cijeli u dva retka (na dovoljno visokom računalu tri). Zbog redaka ne ide ispod 24 px.
const big=matchMedia('(min-width:900px) and (min-aspect-ratio:1/1)')
function fit(h){
 h.style.fontSize=''
 for(let n=0;n<14;n++){
  const c=getComputedStyle(h),size=parseFloat(c.fontSize),over=h.scrollWidth/h.clientWidth
  const lines=(h.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom))/parseFloat(c.lineHeight)
  if(over>1.004)h.style.fontSize=size*Math.max(.7,.995/over)+'px'
  else if(lines>(big.matches&&innerHeight>720?3.4:2.4)&&size>24)h.style.fontSize=Math.max(24,size*.93)+'px'
  else return
 }
}
// Naziv lokala u zaglavlju smanji se da stane cijeli; tek ispod 14 px dobije tri točke.
function fitName(){
 fit($('#iName'));const b=$('#brand');b.style.fontSize='';const k=b.clientWidth/b.scrollWidth
 if(k<1)b.style.fontSize=Math.max(14,parseFloat(getComputedStyle(b).fontSize)*k*.99)+'px'
}
function copy(it,dir){
 longest(stage,it);$('#copy').innerHTML=copyHtml(it);fit($('#copy h2'))
 if(dir&&!calm&&root.dataset.lay!=='plakat')$('#copy').animate([{opacity:0,transform:`translateX(${dir*24}px)`},{opacity:1,transform:'none'}],{duration:380})
}
function step(n){const c=catItems(cat).length;if(c<2)return;turn+=n;idx=(idx+n+c)%c;place(n)}

// ---------- parallax: miš ili nagib mobitela ----------
let tx0=0,ty0=0,raf=0
const lean=(x,y)=>{if(calm)return;tx0=Math.max(-1,Math.min(1,x));ty0=Math.max(-1,Math.min(1,y));raf||=requestAnimationFrame(()=>{raf=0;stage.style.setProperty('--px',tx0.toFixed(3));stage.style.setProperty('--py',ty0.toFixed(3))})}
let down=null,moved=false
stage.addEventListener('pointerdown',e=>{down=e.clientX;moved=false})
addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();if(e.pointerType==='mouse'||down!==null)lean((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)})
addEventListener('pointerup',e=>{if(down!==null&&Math.abs(e.clientX-down)>40){moved=true;step(e.clientX<down?1:-1);setTimeout(()=>moved=false,300)}down=null})
addEventListener('pointercancel',()=>down=null)
let base=null
const tilt=e=>{if(e.gamma==null)return;base??=e.beta;lean(e.gamma/22,(e.beta-base)/22)}
const asksMotion=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'
if(!asksMotion)addEventListener('deviceorientation',tilt)
stage.addEventListener('click',e=>{
 const el=e.target.closest('.dish');if(!el||moved)return
 const n=+el.dataset.n
 if(n!==idx){step(el.dataset.p<0?-1:1);return}
 el.classList.add('zoom');setTimeout(()=>{el.classList.remove('zoom');openDish(current().id)},calm?0:330)
})
addEventListener('keydown',e=>{if(!sheet.open&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&/^Arrow(Left|Right)$/.test(e.key))step(e.key==='ArrowRight'?1:-1)})

// ---------- popis ----------
const haystack=i=>plain([tx(i.name),tx(i.desc),...i.ing.map(ingName),tx(CATS[i.cat].reduce((o,v,n)=>(o[LANGS[n]]=v,o),{}))].join(' '))
const row=i=>`<div class="row${canOrder(i)?'':' off'}"><button class="pick" data-a="dish" data-id="${esc(i.id)}"><span class="thumb">${art(i)}</span><span><strong>${esc(tx(i.name))}</strong> ${heat(i.spicy)}<small>${esc(status(i)||tx(i.desc))}</small></span></button><b>${priceHtml(i)}</b><button class="round" data-a="quick" data-id="${esc(i.id)}" aria-label="${T('add')} ${esc(tx(i.name))}" ${canOrder(i)?'':'disabled'}>+</button></div>`
function renderList(){
 const words=plain(q).split(/\s+/).filter(Boolean)
 const hit=i=>words.every(w=>haystack(i).includes(w))&&['veg','vegan','gf'].every(f=>!filters.has(f)||i.diet.includes(f))&&(!filters.has('fav')||me.fav.includes(i.id))&&(!filters.has('spicy')||i.spicy>0)
 $('#filters').innerHTML=[['veg','veg'],['vegan','vegan'],['gf','gf'],['spicy','spicy'],['fav','favs']].map(([f,k])=>`<button class="chip" data-a="filter" data-f="${f}" aria-pressed="${filters.has(f)}">${T(k)}</button>`).join('')
 const html=catList().map(c=>{const l=catItems(c).filter(hit);return l.length?`<h3>${CATS[c][li()]}</h3>`+l.map(row).join(''):''}).join('')
 $('#rows').innerHTML=(filters.has('gf')?`<p class="warn">${T('unconfirmed')}</p>`:'')+(html||`<p>${T('none')}</p><button class="ghost" data-a="clear">${T('clear')}</button>`)
}

// ---------- listovi ----------
const frame=(title,body)=>`<div class="top"><h2 id="sheetTitle">${title}</h2><button class="round" data-a="close" aria-label="${T('close')}">×</button></div><div class="in">${body}</div>`
function show(name,html){const same=view===name&&sheet.open,y=sheet.scrollTop;view=name;sheet.classList.toggle('again',same);sheet.innerHTML=html;if(!sheet.open)sheet.showModal();if(!toastEl.isConnected)seat();sheet.scrollTop=same?y:0}
sheet.addEventListener('close',()=>{view=null;seat()})
sheet.addEventListener('click',e=>{if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)sheet.close()})

function openDish(id){if(!find(id))return;draft={id,rem:[],add:[],q:1};Api.view(id);dishSheet()}
const unit=l=>unitPrice(find(l.id),l.add,R().extras)
function dishSheet(){
 const i=find(draft.id);if(!i)return sheet.close()
 const pk=pickOf(i,R().extras),ex=Object.entries(R().extras[i.cat]||{}).filter(([k])=>!pk?.keys.includes(k)),p=i.pair&&find(i.pair),st=status(i),ready=pickOk(i,draft.add,R().extras)
 const price=k=>{const c=R().extras[i.cat][k];return c?`<small>+${money(c)}</small>`:''}
 const fresh=draft.fresh?' fresh':'';delete draft.fresh
 show('dish',frame(esc(tx(i.name)),`<div class="hero${fresh}">${isCone(i)?cone(i.art,draft.add.filter(k=>SCOOPS.includes(k))):art(i)}</div>
 ${st?`<p class="warn">${esc(st)}</p>`:''}<p>${esc(tx(i.desc))} ${heat(i.spicy)}</p>
 <p class="muted">${i.diet.map(x=>T(x)).join(' · ')}</p>
 ${pk?`<h3 id="pickTitle">${pk.title[li()]}</h3><div class="picks ${i.cat}" id="picks" role="group" aria-labelledby="pickTitle">${pk.keys.map(k=>`<button data-a="pickOne" data-k="${esc(k)}" aria-pressed="${draft.add.includes(k)}">${SCOOPS.includes(k)&&i.cat==='icecream'?pic('c-kugla-'+k,''):`<i class="done ${esc(k)}"></i>`}<span>${esc(ingName(k))}${price(k)}</span></button>`).join('')}</div>`:''}
 <button class="chip" data-a="fav" data-id="${esc(i.id)}" aria-pressed="${me.fav.includes(i.id)}">${T('fav')}</button>
 ${i.ing.length?`<h3>${T('ingredients')}</h3><p class="muted">${T('tapRemove')}</p><div class="chips">${i.ing.map(k=>`<button class="chip no" data-a="rem" data-k="${esc(k)}" aria-pressed="${draft.rem.includes(k)}">${esc(ingName(k))}</button>`).join('')}</div>`:''}
 ${ex.length?`<h3>${T('extras')}</h3><div class="chips">${ex.map(([k,c])=>`<button class="chip" data-a="ext" data-k="${esc(k)}" aria-pressed="${draft.add.includes(k)}">${esc(ingName(k))} +${money(c)}</button>`).join('')}</div>`:''}
 ${i.cat==='service'?'':`<h3>${T('allergens')}</h3><p>${i.al.map(a=>ALLERGENS[a]?.[li()]||esc(a)).join(', ')||T('noAllergens')}</p>
 <p class="${i.ok?'muted':'warn'}">${T(i.ok?'confirmed':'unconfirmed')}</p>`}
 ${p&&canOrder(p)?`<h3>${T('pairs')}</h3>${row(p)}`:''}
 <div class="bar"><div class="qty"><button class="round" data-a="dq" data-n="-1" aria-label="${T('less')}">−</button><span>${draft.q}</span><button class="round" data-a="dq" data-n="1" aria-label="${T('more')}">+</button></div><button class="main" data-a="addDraft" ${canOrder(i)?'':'disabled'}>${ready?`${T('add')} · ${money(unit(draft)*draft.q)}`:T('pickFirst')}</button></div>`))
}
const same=(a,b)=>a.id===b.id&&a.rem.join()===b.rem.join()&&a.add.join()===b.add.join()
function put(l){const e=me.cart.find(c=>same(c,l));e?e.q=Math.min(20,e.q+l.q):me.cart.push(l);me.key='';keep();dock();toast(`${tx(find(l.id).name)} · ${T('add').toLowerCase()} +${l.q}`)}
const note=l=>{const p=pickOf(find(l.id),R().extras);return[...l.add.filter(k=>p?.keys.includes(k)).map(k=>ingName(k).toLowerCase()),...l.rem.map(k=>T('without')+' '+ingName(k).toLowerCase()),...l.add.filter(k=>!p?.keys.includes(k)).map(k=>'+ '+ingName(k).toLowerCase())].join(', ')}
const myOrders=()=>S.orders
const owed=()=>myOrders().reduce((a,o)=>a+o.lines.reduce((b,l)=>b+lineTotal(l),0),0)
// Košarica se čisti od obrisanih jela i dodataka koje restoran više nema.
const cleanCart=()=>{me.cart=me.cart.filter(l=>find(l.id));for(const l of me.cart){const i=find(l.id);l.rem=l.rem.filter(k=>i.ing.includes(k));l.add=l.add.filter(k=>R().extras[i.cat]?.[k]!=null)}
 me.cart=me.cart.filter(l=>pickOk(find(l.id),l.add,R().extras))}
// Preporuka uz ono što je već u košarici: samo što je restoran sam povezao i što je sada dostupno.
const upsells=()=>{
 if(!R().upsell)return[]
 const have=new Set([...me.cart,...myOrders().flatMap(o=>o.lines)].map(l=>l.id)),out=[]
 for(const l of me.cart){const i=find(l.id),p=i.pair&&find(i.pair);if(p&&canOrder(p)&&!have.has(p.id)&&!pickOf(p,R().extras)){have.add(p.id);out.push([i,p])}}
 return out.slice(0,2)
}
const upHtml=()=>upsells().map(([i,p])=>`<div class="up"><small>${esc(T('upsell').replace('{x}',()=>tx(i.name)))}</small><div class="row"><button class="pick" data-a="dish" data-id="${esc(p.id)}"><span class="thumb">${art(p)}</span><span><strong>${esc(tx(p.name))}</strong><small>${esc(tx(p.desc))}</small></span></button><b>${money(priceOf(p))}</b><button class="round" data-a="up" data-id="${esc(p.id)}" aria-label="${T('add')} ${esc(tx(p.name))}">+</button></div></div>`).join('')
let sending=false
function cartSheet(){
 cleanCart();const tot=me.cart.reduce((a,l)=>a+unit(l)*l.q,0),bad=me.cart.some(l=>!canOrder(find(l.id)))
 show('cart',frame(T('cart'),`${me.cart.length?me.cart.map((l,n)=>`<div class="row"><span style="flex:1"><strong>${esc(tx(find(l.id).name))}</strong><small>${esc(status(find(l.id))||note(l))}</small><small>${money(unit(l)*l.q)}</small></span><div class="qty"><button class="round" data-a="cq" data-i="${n}" data-n="-1" aria-label="${T('less')}">−</button><span>${l.q}</span><button class="round" data-a="cq" data-i="${n}" data-n="1" aria-label="${T('more')}">+</button></div></div>`).join('')+upHtml()+`<div class="sum"><span>${T('total')}</span><span>${money(tot)}</span></div>${S.table?`<button class="main wide" data-a="send" ${bad||sending?'disabled':''}>${T(sending?'sending':'send')}</button>`:`<p class="warn">${T(S.badToken?'badToken':'noTable')}</p>`}`:`<p>${T('empty')}</p>`}
 ${myOrders().length?`<h3>${T('orders')} ${S.table}</h3>${ordersHtml()}`:''}`))
}
const ordersHtml=()=>myOrders().map(o=>`<div class="row"><span style="flex:1">${o.lines.map(l=>`${l.q} × ${esc(tx(l.name))}`).join('<br>')}<small>${T('s_'+o.status)}</small></span><b>${money(o.lines.reduce((a,l)=>a+lineTotal(l),0))}</b></div>`).join('')
function serviceSheet(){
 if(!S.table)return show('service',frame(T('service'),`<p class="warn">${T(S.badToken?'badToken':'noTable')}</p>`))
 const open=t=>S.calls.some(c=>c.type===t&&!c.done)
 show('service',frame(`${T('table')} ${S.table}`,`<div class="grid"><button class="main" data-a="call" ${open('call')?'disabled':''}>${T(open('call')?'called':'call')}</button>
 ${myOrders().length?`<h3>${T('orders')} ${S.table}</h3>${ordersHtml()}<div class="sum" style="margin:4px 0"><span>${T('total')}</span><span>${money(owed())}</span></div><p class="muted" style="margin:0">${T('info')}</p>
 ${open('bill')?`<button class="ghost" disabled>${T('billed')}</button>`:`<h3 style="margin-bottom:0">${T('bill')}</h3><div class="grid2"><button class="ghost" data-a="bill" data-p="cash">${T('cash')}</button><button class="ghost" data-a="bill" data-p="card">${T('card')}</button></div>`}
 <button class="ghost" data-a="splitBill">${T('split')}</button>`:''}
 <button class="ghost" data-a="review">${T('review')}</button></div>`))
}
let people=2,thinking=false
function splitSheet(){
 const cents=Math.round(owed()*100),low=Math.floor(cents/people),extra=cents-low*people
 show('split',frame(T('split'),`<div class="sum"><span>${T('total')}</span><span>${money(cents/100)}</span></div><div class="sum"><span>${T('people')}</span><div class="qty"><button class="round" data-a="pp" data-n="-1" aria-label="${T('less')}">−</button><span>${people}</span><button class="round" data-a="pp" data-n="1" aria-label="${T('more')}">+</button></div></div>
 <div class="sum"><span>${T('each')}</span><span>${extra?`${extra} × ${money((low+1)/100)}<br>${people-extra} × ${money(low/100)}`:money(low/100)}</span></div><p class="muted">${T('info')}</p>`))
}
let stars=5
const reviewSheet=()=>{const t=$('#rv')?.value||'';show('review',frame(T('review'),`<div class="stars">${[1,2,3,4,5].map(n=>`<button data-a="star" data-n="${n}" class="${n<=stars?'on':''}" aria-label="${n}/5" aria-pressed="${n===stars}">★</button>`).join('')}</div><textarea id="rv" rows="4" maxlength="500" placeholder="${T('reviewText')}" aria-label="${T('reviewText')}">${esc(t)}</textarea><button class="main wide" style="margin-top:12px" data-a="sendReview">${T('submit')}</button>`))}

// ---------- digitalni konobar: AI kad ga restoran ima, inače pravila nad stvarnom ponudom ----------
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
const example=()=>STYLES[kind()].ask?.[li()]||T('aiTry')
function aiSheet(){
 show('ai',frame(T('waiter'),`<div class="msg">${T('aiHello')}</div>${chat.map(m=>m.me?`<div class="msg me">${esc(m.me)}</div>`:`<div class="msg">${m.key?T(m.key):esc(m.text).replace(/\n+/g,'<br>')}</div>${m.ids.map(find).filter(Boolean).map(row).join('')}`).join('')}
 ${thinking?`<div class="msg think">${T('aiThink')}</div>`:''}${chat.length?'':`<button class="chip" data-a="try" style="text-align:left">${example()}</button>`}
 <form class="ask" id="ask"><input class="field" id="wish" maxlength="200" autocomplete="off" placeholder="${T('aiWrite')}" aria-label="${T('aiWrite')}">${Speech?`<button type="button" class="ghost" data-a="speak">${T('speak')}</button>`:''}<button class="main" ${thinking?'disabled':''}>${T('submit')}</button></form><p class="muted">${T('aiNote')}</p>`))
 if(chat.length)sheet.scrollTop=sheet.scrollHeight
}
function answer(text){
 const t=' '+plain(text)+' ',has=r=>r.test(t)
 const w={}
 const m=t.match(/(\d+(?:[.,]\d+)?)\s*(?:€|e\b|eur)/)||t.match(/(?:do|under|up to|bis|unter|fino a|jusqu.a|moins de|hasta|menos de|max\w*)\s*(\d+(?:[.,]\d+)?)/)
 if(m)w.max=parseFloat(m[1].replace(',','.'))
 if(has(/[vw]egan|vegetalien/))w.vegan=1
 else if(has(/bez mesa|bez miesa|sans viande|sin carne|[vw]egetar|without meat|no meat|meatless|ohne fleisch|fleischlos|senza carne/))w.veg=1
 if(has(/bez gluten|gluten.?free|without gluten|glutenfrei|ohne gluten|senza glutine|sans gluten|sin gluten|celija|celia|celiak|coeliac|coeliaque|zoliak/))w.gf=1
 const {allergy,avoid,text:said0}=allergyIn(text)
 if(has(/\b(ne|nije|nista|bez|not|no|nicht|ohne|non|senza|pas|sans|sin|nie|nic)\s+(previse\s+|too\s+|zu\s+|troppo\s+|trop\s+|muy\s+|demasiado\s+|zbyt\s+)?(ljut|pikant|spic|hot|scharf|picc|piqu|epice|pican|ostr)/))w.heat=0
 else if(has(/ljut|pikant|spic|chil|\bhot\b|scharf|picc|cili|piquant|epice|pican|\bostr/))w.heat=has(/malo|blago|little|mild|slight|leicht|etwas scharf|bisschen|un po|poco|un peu|legere|troche|lekko/)?1:3
 const noAlc=has(/bezalkohol|bez alkohol|alcohol.?free|without alcohol|alkoholfrei|ohne alkohol|analcol|senza alcol|sans alcool|sin alcohol/)
 const sea=i=>i.al.some(a=>['fish','crustaceans','molluscs'].includes(a)),wet=['cocktail','smoothie','wine','drink','coffee'],sweet=['dessert','cake','icecream'],here=catList()
 // Riječ gosta → kategorije u kojima to može biti. Vrijede samo one koje restoran ima.
 const kinds=[[/pizz/,'pizza'],[/burger|hamburgues/,'burger'],[/salat|salad|insalat|ensalad/,'salad','starter'],
  [/steak|odrez|odresk|bistec|bistek|biftek|entrecot|ribeye|tomahawk|\bstek/,'steak'],[/rostilj|\bgrill|cevap|\brebr|raznjic|parrill|griglia|grillad/,'grill','steak'],
  [/\bpek[aeiu]\b|cripnj/,'peka'],[/\bpast[aey]|tjesten|rizot|risott|njok|gnoc|tagliatel|nudel|makaron|\bpates\b/,'pasta','main'],
  [/tort[aeiu]\b|kolac|\bcakes?\b|kuchen|gateau|pastel|\bciast/,'cake','dessert'],[/sladoled|ice.?cream|\beis\b|gelat|\bglaces?\b|helado|\blod(y|ow)\b/,'icecream','dessert'],
  [/desert|dessert|slatk|sweet|suss|dolc|postre|dulce|sucre|deser|slodk/,...sweet],
  [/koktel|cocktail|coctel|koktajl/,'cocktail'],[/smoothie|\bsok\b|\bsokov|juice|\bsaft|succo|\bjus\b|zumo|frullat|batido/,'smoothie','drink'],[/\bvin[aoe]?\b|\bwines?\b|\bwein|\bwin[oa]\b|pjenus|spumant/,'wine','drink'],
  [/kav[aeu]\b|coffee|kaffee|caffe|\bcafe|\bkaw[aey]\b|\bcaj|\btea\b|\btee\b|herbat/,'coffee','drink'],
  [/\bpic[ea]|popi|drink|trink|getrank|bevand|\bbere\b|\bpiv|beer|\bbier|birra|boisson|\bboire|bebida|\bbeber|cervez|napoj|napic|osvjezav|refreshing|erfrisch|\bfresco|\bfrais|refresc|orzezw/,...wet],
  [/dorucak|breakfast|fruhstuck|colazion|petit.dejeuner|desayun|sniadani/,'breakfast'],[/predjel|starter|vorspeis|antipast|\bentrees?\b|entrante|przystawk/,'starter','salad'],
  [/masaz|massag|masaj|prijevoz|transfer|traslad|izlet|excursi|ausflug|\brejs|rublj|laundry|wasche|lavander|pranie/,'service']
 ].filter(([r])=>has(r)).map(([,...c])=>c.filter(k=>here.includes(k)))
 const fishy=has(/\brib[aeiou]|\bfish|\bfisch|pesce|poisson|pescad|\bryb|plodov\w* mora|seafood|meeresfr|frutti di mare|fruits de mer|marisc|owoce morza/)
 const asked=[...new Set(kinds.flat())],meals=here.filter(c=>!wet.includes(c)&&!sweet.includes(c)&&!['side','service'].includes(c))
 const food=asked.length?asked:noAlc?here.filter(c=>wet.includes(c)):kind()==='cafe'?[...sweet,...meals]:meals.length?meals:here
 // Riječi iz naziva jela („ćevapi”, „rublje”, „za dvoje”), po prvim slovima zbog padeža. Opće riječi već pokrivaju kategorije.
 const words=t.split(/[^a-z\d]+/).filter(x=>x.length>3&&!/^(rib[aeiou]$|with|under|alla|sotto|bajo|para|sous|pour|i?spod|avec|unter|pizz|burg|sala|insa|ensa|stea|odre|kola|tort|cake|kuch|slad|gela|glac|hela|lod|kav|coff|kaff|caff|cafe|kaw|vin[aou]|win|wein|dess|dese|post|dolc|slat|swee|kokt|cock|smoo|sokov|juic|saft|succ|doru|brea|fruh|colaz|desa|snia|bier|beer|birr|cerv|piv)/.test(x)).map(x=>x.slice(0,Math.max(4,x.length-2)))
 const named=i=>{const n=plain([tx(i.name),i.name.hr,i.name.en].join(' ')).split(/[^a-z\d]+/);return words.some(x=>n.some(y=>y.startsWith(x)))}
 // Sastojci spomenuti u upitu: željeni i oni iza „bez”.
 const said=Object.keys(ING).map(k=>[k,plain(ingName(k))]).filter(([,n])=>n.length>3&&t.includes(n.slice(0,Math.max(4,n.length-1))))
 const not=said.filter(([,n])=>new RegExp('\\b(bez|without|no|ohne|senza|sans|pas de|sin)\\s+'+n.slice(0,4)).test(t)).map(([k])=>k),wishes=said.map(([k])=>k).filter(k=>!not.includes(k))
 const keep=i=>canOrder(i)&&!(noAlc&&i.alc)&&(!w.vegan||i.diet.includes('vegan'))&&(!w.veg||i.diet.includes('veg'))&&!not.some(k=>i.ing.includes(k))&&(!(allergy||avoid.length)||safeFor(i,avoid,said0))
 let pool=S.items.filter(i=>keep(i)&&(asked.length?asked.includes(i.cat):named(i)||(fishy?sea(i):food.includes(i.cat))))
 // Ako među glavnim jelima nema ničega, pogledaj priloge i deserte.
 if(!pool.length&&!asked.length&&!fishy)pool=S.items.filter(i=>keep(i)&&!wet.includes(i.cat)&&i.cat!=='service')
 // Alergije: samo podaci koje je restoran potvrdio.
 if((allergy||avoid.length)&&(!pool.length||allergy&&!avoid.length&&!w.gf))return{key:'aiAllergy',ids:[]}
 const exact=pool.filter(named);if(exact.length)pool=exact
 const understood=exact.length||Object.keys(w).length||kinds.length||fishy||said.length||noAlc||avoid.length||has(/preporu|predloz|najbolj|gladan|gladna|recommend|suggest|hungry|best|empfehl|hunger|consigl|fame|conseil|recommand|\bfaim|recomien|sugi|hambre|polec|glodn|propon/)
 if(!understood)return{key:'aiNone',ids:[]}
 const cost=i=>fromPrice(i,R().extras),holds=(i,k)=>i.ing.includes(k)||pickOf(i,R().extras)?.keys.includes(k)
 const score=i=>(w.max==null||cost(i)<=w.max?6:w.max-cost(i))+(w.heat==null?0:w.heat===0?(i.spicy?-6:2):i.spicy?6-Math.abs(i.spicy-w.heat):-2)+wishes.filter(k=>holds(i,k)).length*3
 const full=i=>(w.max==null||cost(i)<=w.max)&&(w.heat==null||(w.heat===0?!i.spicy:i.spicy>0))&&wishes.every(k=>holds(i,k))
 pool.sort((a,b)=>score(b)-score(a))
 const ok=pool.filter(full)
 if(ok.length)return{key:allergy||avoid.length?'aiSafe':'aiFound',ids:ok.slice(0,3).map(i=>i.id)}
 return pool.length?{key:allergy||avoid.length?'aiSafe':'aiClose',ids:pool.slice(0,3).map(i=>i.id)}:{key:'aiNone',ids:[]}
}
async function ask(text){
 text=text.trim();if(!text||thinking)return
 chat.push({me:text})
 let reply=null
 if(R().aiEnabled){
  thinking=true;aiSheet()
  let m=chat.slice(-11).map(c=>c.me?{role:'user',content:c.me}:{role:'assistant',content:(c.key?T(c.key):c.text).slice(0,400)})
  while(m[0].role!=='user')m=m.slice(1)
  try{const r=await Api.ask(me.lang,m);if(r.text)reply={text:r.text,ids:r.ids||[]}}catch{}
  thinking=false
 }
 // Bez AI-ja, ili kad ne odgovori, gost svejedno dobije prijedlog po pravilima.
 chat.push(reply||answer(text))
 if(view==='ai'&&sheet.open)aiSheet()
}
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='ask')ask($('#wish').value)})

// ---------- radnje ----------
const trouble=e=>toast(T(e.status===429?'slow':e.code==='offline'?'offline':'fail'))
const pushCall=async(type,pay,msg)=>{try{await Api.call(type,pay);toast(T(msg));await load()}catch(e){trouble(e)}}
const toggle=(a,k)=>{const n=a.indexOf(k);n<0?a.push(k):a.splice(n,1)}
const A={
 enter(){$('#intro').classList.add('gone');setTimeout(change,calm?0:150);setTimeout(()=>$('#intro').hidden=true,!calm&&$('.cloche')?1300:650);if(asksMotion)DeviceOrientationEvent.requestPermission().then(r=>r==='granted'&&addEventListener('deviceorientation',tilt)).catch(()=>{})},
 theme(){me.theme=root.classList.contains('day')?'night':'day';keep();theme()},
 cat(d){cat=d.c;idx=0;q='';$('#q').value='';renderCats();renderStage();renderList();scrollTo({top:0,behavior:calm?'auto':'smooth'})},
 step(d){step(+d.n)},
 split(){split=!split;stage.classList.toggle('split',split);$('#splitBtn').textContent=T(split?'assemble':'layers')},
 quick(d){const i=find(d.id);if(!i||!canOrder(i))return;pickOf(i,R().extras)?openDish(i.id):put({id:i.id,rem:[],add:[],q:1})},
 lid(){clearTimeout(lidTimer);lid(!stage.classList.contains('covered'))},
 surprise,
 // Kad je popunjeno, novi izbor zamijeni najstariji.
 pickOne(d){const {keys,max}=pickOf(find(draft.id),R().extras),mine=draft.add.filter(k=>keys.includes(k));if(mine.includes(d.k))toggle(draft.add,d.k);else{if(mine.length>=max)toggle(draft.add,mine[0]);draft.add.push(d.k);draft.fresh=true}dishSheet();$(`#picks [data-k="${d.k}"]`)?.focus({preventScroll:true})},
 up(d){const i=find(d.id);if(i&&canOrder(i)){put({id:i.id,rem:[],add:[],q:1,up:true});cartSheet()}},
 dish(d){openDish(d.id)},
 fav(d){toggle(me.fav,d.id);keep();dishSheet();renderList()},
 rem(d){toggle(draft.rem,d.k);dishSheet()},ext(d){toggle(draft.add,d.k);dishSheet()},
 dq(d){draft.q=Math.max(1,Math.min(20,draft.q+ +d.n));dishSheet()},
 addDraft(){
  if(!pickOk(find(draft.id),draft.add,R().extras)){const b=$('#picks');b.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});b.classList.remove('look');b.offsetWidth;b.classList.add('look');return}
  draft.rem.sort();draft.add.sort();put(draft);sheet.close()
 },
 cq(d){const l=me.cart[d.i];l.q+=+d.n;if(l.q<1)me.cart.splice(d.i,1);if(l.q>20)l.q=20;me.key='';keep();dock();cartSheet()},
 async send(){
  if(sending)return
  cleanCart();if(!S.table||!me.cart.length||me.cart.some(l=>!canOrder(find(l.id))))return cartSheet()
  // Isti ključ kod ponovnog slanja: narudžba se ne može udvostručiti ako veza pukne.
  me.key||=uid();keep();sending=true;cartSheet()
  try{
   await Api.order(me.key,me.cart.map(({id,rem,add,q,up})=>({id,rem,add,q,up:!!up})))
   me.cart=[];me.key='';keep();dock();toast(T('sent'));await load()
  }catch(e){if(e.code==='unavailable'){await load();toast(T('gone'))}else trouble(e)}
  finally{sending=false;if(view==='cart'&&sheet.open)cartSheet()}
 },
 call(){pushCall('call',null,'called')},bill(d){pushCall('bill',d.p,'billed')},
 splitBill:splitSheet,pp(d){people=Math.max(1,Math.min(20,people+ +d.n));splitSheet()},
 review(){reviewSheet()},star(d){stars=+d.n;reviewSheet()},
 async sendReview(){try{await Api.review(stars,$('#rv').value.trim());sheet.close();toast(T('thanks'))}catch(e){trouble(e)}},
 filter(d){filters.has(d.f)?filters.delete(d.f):filters.add(d.f);renderList()},
 clear(){filters.clear();q='';$('#q').value='';renderList()},
 close(){sheet.close()},cart:cartSheet,service:serviceSheet,ai:aiSheet,
 home(){$('#list').scrollIntoView({behavior:calm?'auto':'smooth'})},
 try(){ask(example())},
 speak(){const r=new Speech();r.lang={hr:'hr-HR',en:'en-GB',de:'de-DE',it:'it-IT',fr:'fr-FR',es:'es-ES',pl:'pl-PL'}[me.lang];r.onresult=e=>ask(e.results[0][0].transcript);r.onerror=()=>toast(T('aiWrite'));try{r.start()}catch{}}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&!(moved&&stage.contains(b)))A[b.dataset.a]?.(b.dataset)})
$('#q').addEventListener('input',e=>{q=e.target.value;renderList()})
$('#lang').addEventListener('change',e=>{me.lang=e.target.value;keep();all()})
// Obavijest mora biti unutar otvorenog lista, inače je list prekrije.
const seat=()=>(sheet.open?sheet:document.body).append(toastEl)
let tt;const toast=m=>{const t=toastEl;t.textContent=m;seat();t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}

// ---------- okvir stranice ----------
const icon=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`
function dock(){
 const n=me.cart.reduce((a,l)=>a+l.q,0)
 $('#dock').innerHTML=[['home','menu','M5 4h14v16H5zM9 9h6M9 13h6'],['ai','waiter','M4 5h16v11H10l-5 4v-4H4z'],['cart','order','M4 8h16l-1.500 12h-13zM9 8a3 3 0 016 0'],['service','service','M4 17h16M6 17a6 6 0 0112 0M12 11V8']].map(([a,k,p])=>`<button data-a="${a}" class="${a}">${icon(p)}${T(k)}${a==='cart'&&n?`<em>${n}</em>`:''}</button>`).join('')
}
const renderCats=()=>{$('#cats').innerHTML=catList().map(c=>`<button data-a="cat" data-c="${c}" aria-current="${c===cat}">${CATS[c][li()]}</button>`).join('');const b=$('#cats [aria-current=true]');if(b)$('#cats').scrollLeft=b.offsetLeft-($('#cats').clientWidth-b.offsetWidth)/2}
function theme(){const h=new Date().getHours(),only=LOOKS[skin()].tema,t=only||me.theme||(R().theme==='auto'?'':R().theme);$('#themeBtn').hidden=!!only;root.classList.toggle('day',t?t==='day':h>=7&&h<18);$('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim()}
// Tekst na boji restorana je bijel ili taman, ovisno što se bolje čita.
function brand(){
 const c=/^#[0-9a-f]{6}$/i.test(R().color)?R().color:'#e63a26'
 const [r,g,b]=[1,3,5].map(n=>{const v=parseInt(c.slice(n,n+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4}),L=.2126*r+.7152*g+.0722*b
 root.style.setProperty('--red',c);root.style.setProperty('--on',1.05/(L+.05)>=(L+.05)/.0604?'#fff':'#1d1a17')
 const s=kind(),hero=S.items.find(i=>i.art===STYLES[s].art&&!i.photo)||S.items.find(i=>i.photo||i.art)
 const top=s==='hotel'&&hero&&flat(hero)?pic(LIDS.hotel.art,'cloche'):''
 $('#intro').dataset.kind=hero&&flat(hero)?'flat':'up'
 $('#iArt').innerHTML=R().logo?`<img class="logo" src="${esc(R().logo)}" alt="">`:hero?art(hero)+top:''
}
function all(){
 if(!R().langs.includes(me.lang))me.lang=R().langs.includes('en')?'en':'hr'
 root.dataset.style=skin();custom(skin())?root.dataset.lay=LOOKS[skin()].lay:delete root.dataset.lay;root.lang=me.lang;$('#lang').innerHTML=R().langs.map(l=>`<option value="${l}" aria-label="${LANG_NAMES[l]}">${l.toUpperCase()}</option>`).join('');$('#lang').value=me.lang;$('#lang').hidden=R().langs.length<2
 brand()
 const h=new Date().getHours()
 $('#brand').textContent=$('#iName').textContent=R().name;document.title=R().name+' · '+T('menu')
 $('#tableTag').textContent=S.table?`${T('table')} ${S.table}`:'';$('#tableTag').hidden=!S.table
 $('#iWelcome').textContent=T('welcome');$('#iTable').textContent=`${S.table?`${T('table')} ${S.table} · `:''}${T(h<11?'morning':h<18?'day':'evening')}`;$('#iOpen').textContent=T('open')
 $('#q').placeholder=T('search');$('#q').ariaLabel=T('search');$('#lang').ariaLabel=T('lang');$('#themeBtn').ariaLabel=T('theme');$('#demo').textContent=R().demo?T('demo'):'';$('#offline').textContent=T('offline')
 if(!catItems(cat).length)cat=catList()[0]||'pizza'
 cleanCart();theme();renderCats();renderStage();renderList();dock();fitName()
}
// Izgled ima svoju datoteku izgledi/<ključ>.css. Stara vrijedi dok se nova ne učita, da gost ne vidi goli zaslon.
let worn=''
const dress=()=>new Promise(ok=>{
 const k=skin(),old=$('#izgled');if(k===worn)return ok()
 worn=k;if(!custom(k)){old?.remove();return ok()}
 const l=document.createElement('link');l.rel='stylesheet';l.href=`${WEB}izgledi/${k}.css`
 l.onload=l.onerror=e=>{old?.remove();l.id='izgled';if(e.type==='error')worn='';ok()}
 document.head.append(l)
})
// ?izgled=ime pokaže drugi izgled samo u ovom pregledniku; restoranu se ništa ne mijenja.
let wanted=new URLSearchParams(location.search).get('izgled')
const tryOn=r=>{const k=wanted&&lookKey(STYLES[r.style]?r.style:'classic',wanted);if(k){r.look=k;r.color=LOOKS[k].boja}}
const tryLook=k=>{wanted=k;return load()}
// Stanje uvijek dolazi s poslužitelja; ponovno se crta samo ono što se promijenilo.
let loading=null,again=false
function load(){
 if(loading){again=true;return loading}
 return loading=(async()=>{
  do{
   again=false
   const n=await Api.state(),before=JSON.stringify([S.items,S.restaurant,S.table]);tryOn(n.restaurant);S=n
   if(JSON.stringify([n.items,n.restaurant,n.table])!==before){await dress();all()}
   if(sheet.open)({cart:cartSheet,service:serviceSheet,dish:dishSheet,split:splitSheet})[view]?.()
  }while(again)
 })().finally(()=>loading=null)
}
const connection=on=>{$('#offline').hidden=on}
async function start(){
 $('#iOpen').hidden=true;$('#offline').textContent=T('offline')
 try{await load();$('#iOpen').hidden=false;connection(true);if(S.badToken)toast(T('badToken'));Api.listen(()=>load().then(()=>connection(true),()=>{}),connection)}
 catch(e){
  if(e.status===404){$('#iWelcome').textContent='';$('#iName').textContent=T('closed');return}
  connection(false);setTimeout(start,4000)
 }
}
start()
